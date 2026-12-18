/**
 * Imports
 */
const util = require('./util');
const fs = require('fs');
const path = require('path');
const ArkBinaryParser = require('./ArkBinaryParser');
const ArkBinaryFormats = require('./ArkBinaryFormats');

function isString(value) {
    return typeof value === 'string';
}

function isNumber(value) {
    return typeof value === 'number';
}

function isArray(value) {
    return Array.isArray(value);
}

// A falsy reader value of the wrong type is empty. 0 and '' stay.
function missingAsNull(value, isExpectedType) {
    if (!value && !isExpectedType(value)) {
        return null;
    }

    return value;
}

function readLevel(extraLevel) {
    if (typeof extraLevel === 'number') {
        return extraLevel + 1;
    }

    return missingAsNull(extraLevel, isNumber);
}

/**
 * ArkFilesData class
 */
class ArkFilesData {

    constructor(arkServerDir, refreshInterval = (60 * 5), format = ArkBinaryFormats.ASE, absolutePath = false) {
        this.arkFilesDir = absolutePath
            ? arkServerDir
            : path.join(arkServerDir, "ShooterGame", "Saved", "SavedArks");
        this.refreshInterval = refreshInterval;
        this.format = format;
        this.cache = {};
        this.cacheTime = 0;
    }

    /**
     * Returns an array of players
     * @returns {player[]}
     */
    getPlayers() {
        this._validateCache();
        return this.cache.players;
    }

    /**
     * Returns an array of tribes
     * @returns {tribe[]}
     */
    getTribes() {
        this._validateCache();
        return this.cache.tribes;
    }

    /**
     * Attach players to the tribe
     * @param tribe
     * @param players[]
     * @returns {tribe}
     * @private
     */
    _attachPlayersToTribe(tribe, players) {
        tribe.players = players.filter(player => (
            typeof player.tribeId === 'number' && player.tribeId === tribe.id
        ));

        return tribe;
    }

    /**
     * Attach a tribe to the player
     * @param player
     * @param tribes[]
     * @returns {player}
     * @private
     */
    _attachTribeToPlayer(player, tribes) {
        player.tribe = tribes.find(tribe => (
            typeof player.tribeId === 'number' && tribe.id === player.tribeId
        )) ?? null;

        return player;
    }

    /**
     * Checks if the cache is invalid and fetches new data if needed
     * @private
     */
    _validateCache() {
        if (this.cacheTime + this.refreshInterval < util.time()) {
            console.log('Fetching new player & tribe data from ark files');
            this.cacheTime = util.time();
            this.cache = this._fetch();
        }
    }

    /**
     * Handles the main process of getting all tribes and players
     * @returns {{players[], tribes[]}}
     * @private
     */
    _fetch() {
        const files = this._getFiles();

        // Deserialize player and tribe data, filtering out null entries (that result from parsing errors)
        const players = files.filter(ArkFilesData._filterArkProfiles).map(player => this._playerFactory(player)).filter(player => player !== null);
        const tribes = files.filter(ArkFilesData._filterArkTribes).map(tribe => this._tribeFactory(tribe)).filter(tribe => tribe !== null);
        
        return {
            players: players.map(player => this._attachTribeToPlayer(player, tribes)),
            tribes: tribes.map(tribe => this._attachPlayersToTribe(tribe, players))
        }
    }

    /**
     * Read the ark files dir and return an array of files
     * @returns []
     * @private
     */
    _getFiles() {
        return fs.readdirSync(this.arkFilesDir);
    }

    /**
     * Evaluates if a file is an arkprofile file
     * @param file
     * @returns {boolean}
     * @private
     */
    static _filterArkProfiles(file) {
        return new RegExp("^.*\\.arkprofile").test(file);
    }

    /**
     * Evaluates if a file is an arktribe file
     * @param file
     * @returns {boolean}
     * @private
     */
    static _filterArkTribes(file) {
        return new RegExp("^.*\\.arktribe").test(file);
    }

    /**
     * Read the contents of a file
     * @param file
     * @returns {Buffer}
     * @private
     */
    _readFile(file) {
        return fs.readFileSync(path.join(this.arkFilesDir, path.basename(file)));
    }

    /**
     * Create new Player object
     *
     * @param file
     * @returns {{
     * tribe: Tribe|null,
     * playerName: string|null,
     * level: Number|null,
     * totalEngramPoints: Number|null,
     * characterName: string|null,
     * tribeId: Number|null,
     * steamId?: Number,
     * eosId?: string,
     * playerId: Number|null,
     * fileCreated: string,
     * fileUpdated: string
     * }}
     * @private
     */
    _playerFactory(file) {
        try {
            const data = this._readFile(file);
            const fileData = fs.statSync(path.join(this.arkFilesDir, file));
            const binaryParser = new ArkBinaryParser(data, this.format);
            const extraLevel = binaryParser.getProperty('CharacterStatusComponent_ExtraCharacterLevel', this.format);

            const player = {
                tribe: null,
                playerName: missingAsNull(binaryParser.getProperty('PlayerName', this.format), isString),
                level: readLevel(extraLevel),
                totalEngramPoints: missingAsNull(
                    binaryParser.getProperty('PlayerState_TotalEngramPoints', this.format),
                    isNumber
                ),
                characterName: missingAsNull(binaryParser.getProperty('PlayerCharacterName', this.format), isString),
                playerId: missingAsNull(binaryParser.getProperty('PlayerDataID', this.format), isNumber),
                fileCreated: util.formatTime(fileData.birthtime),
                fileUpdated: util.formatTime(fileData.mtime)
            };

            // ASA and ASE use different property names for certain fields
            // or simply don't exist (SteamId and EosId)
            if (this.format === ArkBinaryFormats.ASA) {
                player.tribeId = missingAsNull(binaryParser.getProperty('TribeID', this.format), isNumber);
                player.eosId = binaryParser.getEosId();
            } else {
                player.tribeId = missingAsNull(binaryParser.getProperty('TribeId', this.format), isNumber);
                player.steamId = binaryParser.getSteamId();
            }

            // Drop empty or encrypted profiles that have no identity fields
            if (typeof player.playerId !== 'number' && !player.playerName) {
                return null;
            }

            return player;
        } catch (error) {
            console.error(`Error processing player file ${file}:`, error);
            return null;
        }
    }

    /**
     * Create new tribe object
     *
     * @param file
     * @returns {{
     * players: Array,
     * name: string|null,
     * ownerId: Number|null,
     * id: Number|null,
     * tribeLogs: string[]|null,
     * tribeMemberNames: string[]|null,
     * fileCreated: string,
     * fileUpdated: string
     * }}
     * @private
     */
    _tribeFactory(file) {
        try {
            const data = this._readFile(file);
            const fileData = fs.statSync(path.join(this.arkFilesDir, file));
            const binaryParser = new ArkBinaryParser(data, this.format);
            const logs = binaryParser.getProperty('TribeLog', this.format);
            const ownerIdName = this.format === ArkBinaryFormats.ASA ? 'OwnerPlayerDataId' : 'OwnerPlayerDataID';

            const tribe = {
                players: [],
                name: missingAsNull(binaryParser.getProperty('TribeName', this.format), isString),
                ownerId: missingAsNull(binaryParser.getProperty(ownerIdName, this.format), isNumber),
                tribeLogs: missingAsNull(logs, isArray),
                tribeMemberNames: missingAsNull(
                    binaryParser.getProperty('MembersPlayerName', this.format),
                    isArray
                ),
                fileCreated: util.formatTime(fileData.birthtime),
                fileUpdated: util.formatTime(fileData.mtime)
            };

            // ASE uses TribeId (IntProperty). Some files also have TribeID as a
            // UInt32 array (allied IDs). Prefer the scalar so we don't treat that
            // array as this tribe's id. ASA uses TribeID as the scalar.
            const tribeIdNames = this.format === ArkBinaryFormats.ASA
                ? ['TribeID', 'TribeId']
                : ['TribeId', 'TribeID'];

            tribe.id = null;

            for (const name of tribeIdNames) {
                const value = binaryParser.getProperty(name, this.format);

                if (typeof value === 'number') {
                    tribe.id = value;
                    break;
                }
            }

            // Drop zeroed or otherwise unreadable tribe files
            if (typeof tribe.id !== 'number' && !tribe.name) {
                return null;
            }

            return tribe;
        } catch (error) {
            console.error(`Error processing tribe file ${file}:`, error);
            return null;
        }
    }
}

/**
 * Export
 * @type {ArkFilesData}
 */
module.exports = ArkFilesData;
module.exports.ArkFiles = ArkFilesData;
module.exports.ArkBinaryFormats = ArkBinaryFormats;