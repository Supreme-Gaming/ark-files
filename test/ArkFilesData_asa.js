const path = require('path');
const ArkFiles = require('../src/ArkFilesData');
const ArkBinaryFormats = require('../src/ArkBinaryFormats');
const arkFiles = new ArkFiles(path.join(__dirname, 'assets/asa'), null, ArkBinaryFormats.ASA);
const chai = require('chai');
const expect = chai.expect;

const timestampRegex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;

describe('ASA Players', () => {
  let players;

  before(() => {
    players = arkFiles.getPlayers();
  });

  it('finds all players', () => {
    expect(players).to.have.lengthOf(4);
  });

  it('parses player 123/AJ correctly', () => {
    const player = players[0];
    expect(player.playerName).to.equal('123');
    expect(player.characterName).to.equal('AJ');
    expect(player.playerId).to.equal(190417982);
    expect(player.eosId).to.equal('0002139a631d4a019b676be7f393af88');
    expect(player.tribeId).to.equal(1643109637);
    expect(player.level).to.equal(210);
    expect(player.totalEngramPoints).to.equal(11534);
    expect(player.fileCreated).to.match(timestampRegex);
    expect(player.fileUpdated).to.match(timestampRegex);
  });

  it('parses player Dianstixen correctly', () => {
    const player = players[1];
    expect(player.playerName).to.equal('Dianstixen');
    expect(player.characterName).to.equal('Dianstixen');
    expect(player.playerId).to.equal(654163);
    expect(player.eosId).to.equal('00023325604148d694eeafc1922a4c60');
    expect(player.tribeId).to.equal(1190874127);
    expect(player.level).to.equal(141);
    expect(player.totalEngramPoints).to.equal(6274);
    expect(player.fileCreated).to.match(timestampRegex);
    expect(player.fileUpdated).to.match(timestampRegex);
  });

  it('parses player Pikmario correctly', () => {
    const player = players[2];
    expect(player.playerName).to.equal('Pikmario');
    expect(player.characterName).to.equal('Pikmario');
    expect(player.playerId).to.equal(275405509);
    expect(player.eosId).to.equal('00025dc8e77f44ce8ce68e79da44886a');
    expect(player.tribeId).to.equal(1353448466);
    expect(player.level).to.equal(210);
    expect(player.totalEngramPoints).to.equal(11534);
    expect(player.fileCreated).to.match(timestampRegex);
    expect(player.fileUpdated).to.match(timestampRegex);
  });

  it('parses player Chuck Finley/Giga correctly', () => {
    const player = players[3];
    expect(player.playerName).to.equal('Chuck Finley');
    expect(player.characterName).to.equal('Giga');
    expect(player.playerId).to.equal(161090715);
    expect(player.eosId).to.equal('00028acaa47a4fd886c64adf4ed87d48');
    expect(player.tribeId).to.equal(1168628130);
    expect(player.level).to.equal(195);
    expect(player.totalEngramPoints).to.equal(11534);
    expect(player.fileCreated).to.match(timestampRegex);
    expect(player.fileUpdated).to.match(timestampRegex);
  });
});

describe('ASA Tribes', () => {
  let tribes;

  before(() => {
    tribes = arkFiles.getTribes();
  });

  it('finds all tribes', () => {
    expect(tribes).to.have.lengthOf(4);
  });

  // Tribe 0: Sexy Solicitors (1168628130)
  it('parses tribe Sexy Solicitors correctly', () => {
    const tribe = tribes[0];
    expect(tribe.name).to.equal('Sexy Solicitors');
    expect(tribe.id).to.equal(1168628130);
    expect(tribe.ownerId).to.equal(161090715);
    expect(tribe.tribeMemberNames).to.deep.equal(['Giga', 'Bob Ross']);
    expect(tribe.tribeLogs).to.be.an('array').with.lengthOf(400);
    expect(tribe.fileCreated).to.match(timestampRegex);
    expect(tribe.fileUpdated).to.match(timestampRegex);
  });

  // Tribe 1: Vardania (1190874127)
  it('parses tribe Vardania correctly', () => {
    const tribe = tribes[1];
    expect(tribe.name).to.equal('Vardania');
    expect(tribe.id).to.equal(1190874127);
    expect(tribe.ownerId).to.equal(654163);
    expect(tribe.tribeMemberNames).to.deep.equal(['Dianstixen']);
    expect(tribe.tribeLogs).to.be.an('array').with.lengthOf(400);
    expect(tribe.fileCreated).to.match(timestampRegex);
    expect(tribe.fileUpdated).to.match(timestampRegex);
  });

  // Tribe 2: Nemesis (1353448466)
  it('parses tribe Nemesis correctly', () => {
    const tribe = tribes[2];
    expect(tribe.name).to.equal('Nemesis');
    expect(tribe.id).to.equal(1353448466);
    expect(tribe.ownerId).to.equal(81917032);
    expect(tribe.tribeMemberNames).to.deep.equal(['Orbis', 'SupremeBean', 'Pikmario']);
    expect(tribe.tribeLogs).to.be.an('array').with.lengthOf(400);
    expect(tribe.fileCreated).to.match(timestampRegex);
    expect(tribe.fileUpdated).to.match(timestampRegex);
  });

  // Tribe 3: Cockatiels (1643109637)
  it('parses tribe Cockatiels correctly', () => {
    const tribe = tribes[3];
    expect(tribe.name).to.equal('Cockatiels');
    expect(tribe.id).to.equal(1643109637);
    expect(tribe.ownerId).to.equal(190417982);
    expect(tribe.tribeMemberNames).to.deep.equal(['AJ', 'TheOne', 'onrsub']);
    expect(tribe.tribeLogs).to.be.an('array').with.lengthOf(400);
    expect(tribe.fileCreated).to.match(timestampRegex);
    expect(tribe.fileUpdated).to.match(timestampRegex);
  });
});
