declare class ArkFilesData {
    constructor(arkServerDir: string, refreshInterval?: number);

    getPlayers(): ArkFilesData.Player[];
    getTribes(): ArkFilesData.Tribe[];
}

declare namespace ArkFilesData {
    interface Player {
        tribe: Tribe | null;
        playerName: string | null;
        level: number | null;
        totalEngramPoints: number | null;
        characterName: string | null;
        tribeId: number | null;
        steamId?: number;
        eosId?: string;
        playerId: number | null;
        fileCreated: string;
        fileUpdated: string;
    }

    interface Tribe {
        players: Player[];
        name: string | null;
        ownerId: number | null;
        id: number | null;
        tribeLogs: string[] | null;
        tribeMemberNames: string[] | null;
        fileCreated: string;
        fileUpdated: string;
    }
}

export = ArkFilesData;
