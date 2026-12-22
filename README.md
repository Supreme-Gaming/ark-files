# ark-files
Read and parse Ark player profile and tribe files. Supports both **ARK: Survival Evolved (ASE)** and **ARK: Survival Ascended (ASA)** formats.

Install:
`npm install --save ark-files`

## Usage

### ARK: Survival Evolved (ASE) — default
```js
const ArkFiles = require('ark-files');

let arkFiles = new ArkFiles('/path/to/my/ark/server/folder');

let players = arkFiles.getPlayers();
let tribes = arkFiles.getTribes();
```

### ARK: Survival Ascended (ASA)
```js
const { ArkFiles, ArkBinaryFormats } = require('ark-files');

let arkFiles = new ArkFiles('/path/to/my/ark/server/folder', null, ArkBinaryFormats.ASA);

let players = arkFiles.getPlayers();
let tribes = arkFiles.getTribes();
```

## Data Structures

### Players
```js
/**
 * [{
 *   tribe: Tribe|null,
 *   playerName: string|null,
 *   level: Number|null,
 *   totalEngramPoints: Number|null,
 *   characterName: string|null,
 *   tribeId: Number|null,
 *   steamId: string,          // ASE only, 17-digit Steam64 ID
 *   eosId: string,            // ASA only
 *   playerId: Number|null,
 *   fileCreated: string,
 *   fileUpdated: string
 * }]
 */
```

### Tribes
```js
/**
 * [{
 *   players: Player[],
 *   name: string|null,
 *   ownerId: Number|null,
 *   id: Number|null,
 *   tribeLogs: string[]|null,
 *   tribeMemberNames: string[]|null,
 *   fileCreated: string,
 *   fileUpdated: string
 * }]
 */
```

## Options

Players and tribes are cached in memory with a default valid period of 5 minutes.
You can pass overrides to the constructor:

```js
// Custom cache interval (in seconds)
new ArkFiles('/path/', (60 * 60)); // 1 hour

// ASA format with custom cache interval
const { ArkFiles, ArkBinaryFormats } = require('ark-files');
new ArkFiles('/path/', (60 * 60), ArkBinaryFormats.ASA);
```

By default the first argument is treated as an ARK **server root**, and files are read from `{serverRoot}/ShooterGame/Saved/SavedArks`.

To point at a SavedArks directory (or any other complete files path) directly, pass `absolutePath` as `true`:

```js
// Use the given path as-is instead of appending ShooterGame/Saved/SavedArks
new ArkFiles('/mnt/saves/SavedArks', undefined, undefined, true);

// Same with cache interval and format
const { ArkFiles, ArkBinaryFormats } = require('ark-files');
new ArkFiles('/mnt/saves/SavedArks', (60 * 60), ArkBinaryFormats.ASA, true);
```
