// Screenshot scenes behind ?shot=cover|play|end|market. Each one deals a
// seeded round and plays real guesses through the game's own rules, so the
// frame is exactly what a player mid-hunt would see.

const HARBOR_SEED = 222586;
const MARKET_SEED = 2;
const LAKE_SEED = 428;

/** Stage the named screenshot scene through the staging surface from main.js. */
export function stageShot(name, staging) {
  if (name === 'play') {
    staging.startRound('harbor', 'normal', HARBOR_SEED);
    staging.guess('umbrellaColour');
    staging.guess('sailColour');
    staging.guess('sunCloud');
    staging.guess('hatColour');
    staging.guess('lanternOut');
    staging.missAt(560, 420);
    staging.hint('boatFlag');
    staging.setElapsed(96);
    staging.settleMarkers();
    return;
  }
  if (name === 'end') {
    staging.startRound('harbor', 'normal', HARBOR_SEED);
    staging.guess('umbrellaColour');
    staging.guess('sailColour');
    staging.guess('sunCloud');
    staging.guess('hatColour');
    staging.guess('lanternOut');
    staging.guess('buntingGap');
    staging.guess('windowDark');
    staging.missAt(560, 420);
    staging.setElapsed(132);
    staging.guess('boatFlag');
    staging.settleMarkers();
    staging.winNow();
    return;
  }
  if (name === 'lake') {
    staging.startRound('lake', 'normal', LAKE_SEED);
    staging.guess('kiteColour');
    staging.guess('snowCap');
    staging.guess('tentDoor');
    staging.guess('duckGone');
    staging.hint('fishGone');
    staging.setElapsed(74);
    staging.settleMarkers();
    return;
  }
  if (name === 'market') {
    staging.startRound('market', 'normal', MARKET_SEED);
    staging.guess('canopyColour');
    staging.guess('moonPhase');
    staging.guess('lanternColour');
    staging.hint('steamGone');
    staging.setElapsed(58);
    staging.settleMarkers();
    return;
  }
  staging.startRound('harbor', 'normal', HARBOR_SEED);
  staging.guess('umbrellaColour');
  staging.guess('sailColour');
  staging.guess('sunCloud');
  staging.guess('hatColour');
  staging.missAt(560, 420);
  staging.setElapsed(47);
  staging.settleMarkers();
}
