const path = require('path');
const ArkFiles = require('../src/ArkFilesData');
const arkFiles = new ArkFiles(path.join(__dirname, 'assets/ase'));
const chai = require('chai');
const expect = chai.expect;

const timestampRegex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;

describe('Players', () => {
    let players;

    before(() => {
        players = arkFiles.getPlayers();
    });

    it('gets players', () => {
        expect(players).to.have.lengthOf(1);
        expect(players[0].fileCreated).to.match(timestampRegex);
        expect(players[0].fileUpdated).to.match(timestampRegex);

        const { fileCreated, fileUpdated, ...playerData } = players[0];
        expect(playerData).to.deep.equal({
            tribe: null,
            playerName: 'TimmeY',
            level: 300,
            totalEngramPoints: 10000,
            characterName: 'Timmey',
            tribeId: null,
            steamId: '76561198123343267',
            playerId: 145285114,
        });
    });
});

describe('tribes', () => {
    let tribes;

    before(() => {
        tribes = arkFiles.getTribes();
    });

    it('finds all tribes', () => {
        expect(tribes).to.have.lengthOf(3);
    });

    it('parses tribe The Dino Police correctly', () => {
        const tribe = tribes.find(t => t.id === 1632026172);

        expect(tribe.fileCreated).to.match(timestampRegex);
        expect(tribe.fileUpdated).to.match(timestampRegex);

        const { fileCreated, fileUpdated, ...tribeData } = tribe;
        expect(tribeData).to.deep.equal({
            players: [],
            name: 'The Dino Police',
            ownerId: 529159650,
            id: 1632026172,
            tribeLogs: [
                'Day 93, 09:26:13: <RichColor Color="0, 1, 1, 1">Jarno was added to the Tribe!</>',
                'Day 93, 10:45:15: <RichColor Color="0, 1, 1, 1">Remco was added to the Tribe by Jarno!</>',
                'Day 93, 11:48:28: <RichColor Color="1, 0, 0, 1">Tribemember Remco - Lvl 26 was killed by a Raptor - Lvl 360!</>',
                'Day 93, 11:53:40: <RichColor Color="1, 0, 0, 1">Tribemember Jarno - Lvl 44 was killed by a Raptor - Lvl 360!</>',
                'Day 93, 16:23:49: <RichColor Color="0, 1, 0, 1">Jarno Tamed a Pteranodon - Lvl 149 (Pteranodon)!</>',
            ],
            tribeMemberNames: ['Jarno', 'Remco'],
        });
    });

    it('parses UTF-16 tribe Tribe of Nerón correctly', () => {
        const tribe = tribes.find(t => t.id === 1025759535);

        expect(tribe.name).to.equal('Tribe of Nerón');
        expect(tribe.ownerId).to.equal(747045347);
        expect(tribe.tribeMemberNames).to.deep.equal(['Nerón']);
        expect(tribe.tribeLogs).to.be.an('array').with.lengthOf(37);
        expect(tribe.tribeLogs[0]).to.equal(
            'Day 22, 06:17:52: <RichColor Color="0, 1, 1, 1">Nerón was added to the Tribe!</>'
        );
        expect(tribe.fileCreated).to.match(timestampRegex);
        expect(tribe.fileUpdated).to.match(timestampRegex);
    });

    it('uses scalar TribeId for Tribe of Agent Xer0', () => {
        const tribe = tribes.find(t => t.id === 1810672570);

        expect(tribe.id).to.be.a('number');
        expect(tribe.name).to.equal('Tribe of Agent Xer0');
        expect(tribe.ownerId).to.equal(499502473);
        expect(tribe.tribeMemberNames).to.deep.equal(['Agent Xer0']);
        expect(tribe.tribeLogs).to.be.an('array').with.lengthOf(45);
        expect(tribe.tribeLogs[0]).to.equal(
            'Day 14623, 16:32:46: <RichColor Color="0, 1, 1, 1">Agent Xer0 was added to the Tribe!</>'
        );
        expect(tribe.fileCreated).to.match(timestampRegex);
        expect(tribe.fileUpdated).to.match(timestampRegex);
    });
});
