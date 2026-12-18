// EMBERFALL — Duel of the Ashen Court.
// An original two-hero card battler: spend ember, build a board, break
// through Guards, and bring Morvain the Ashen Warden to zero Life.
// Plain ES modules, no library, no network. Sounds are synthesized.

import { CARD_BY_ID, buildDeckRecipe, glyphSvg, cardArtStyle, KEYWORD_TEXT } from './cards.js';
import { sfx, setMuted, isMuted } from './audio.js';

// ---------------------------------------------------------------- utils
const $ = (sel) => document.querySelector(sel);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const params = new URLSearchParams(location.search);
let rngState = (Number(params.get('seed')) || (Date.now() % 2147483647)) >>> 0;
function rand() {
  rngState |= 0; rngState = (rngState + 0x6D2B79F5) | 0;
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
let uidSeq = 1;
const nextUid = () => uidSeq++;

// ---------------------------------------------------------------- faces
function faceSvg(who) {
  if (who === 'kael') {
    return `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#5a2c10"/>
      <circle cx="50" cy="46" r="30" fill="#f0c08a"/>
      <path d="M20 44 C18 16 40 6 52 8 C72 10 84 26 80 48 C74 30 62 24 50 24 C36 24 26 32 20 44Z" fill="#2e1a0c"/>
      <path d="M50 6 L58 22 L42 22Z" fill="#ffc14e"/>
      <circle cx="39" cy="46" r="3.4" fill="#2e1a0c"/><circle cx="61" cy="46" r="3.4" fill="#2e1a0c"/>
      <path d="M40 62 C46 67 54 67 60 62" stroke="#8a4d1e" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M14 100 C22 78 78 78 86 100Z" fill="#8a3d12"/>
      <path d="M50 80 L58 92 L42 92Z" fill="#ffc14e"/></svg>`;
  }
  return `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#241243"/>
    <path d="M22 96 C20 44 30 16 50 12 C70 16 80 44 78 96 L64 96 C66 58 62 38 50 36 C38 38 34 58 36 96Z" fill="#3a2364"/>
    <ellipse cx="50" cy="54" rx="17" ry="21" fill="#cdbcf2"/>
    <circle cx="43" cy="52" r="3.2" fill="#7a2fd0"/><circle cx="57" cy="52" r="3.2" fill="#7a2fd0"/>
    <path d="M43 68 C47 65 53 65 57 68" stroke="#5d448f" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M50 12 L56 26 L44 26Z" fill="#b18cff"/>
    <circle cx="50" cy="86" r="5" fill="#b18cff"/></svg>`;
}
document.querySelectorAll('[data-face]').forEach((el) => { el.innerHTML = faceSvg(el.dataset.face); });

// ------------------------------------------------------------- ember sky
(function emberSky() {
  const canvas = $('#embers');
  const ctx = canvas.getContext('2d');
  let w = 0; let h = 0; const motes = [];
  function resize() {
    w = canvas.width = innerWidth; h = canvas.height = innerHeight;
  }
  resize(); addEventListener('resize', resize);
  for (let i = 0; i < 70; i++) {
    motes.push({
      x: Math.random(), y: Math.random(), r: 0.5 + Math.random() * 1.5,
      speed: 0.00016 + Math.random() * 0.0005, drift: Math.random() * Math.PI * 2,
    });
  }
  (function frame(t) {
    ctx.clearRect(0, 0, w, h);
    for (const m of motes) {
      m.y -= m.speed; if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
      const x = (m.x + Math.sin(t / 1600 + m.drift) * 0.008) * w;
      const y = m.y * h;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, m.r * 5);
      glow.addColorStop(0, 'rgba(255,193,78,.85)');
      glow.addColorStop(1, 'rgba(255,122,38,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, y, m.r * 5, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(frame);
  })(0);
})();

// ---------------------------------------------------------------- state
const DIFFICULTY = {
  squire: { wardenLife: 26, sharp: 0.55, label: 'Squire' },
  knight: { wardenLife: 30, sharp: 0.85, label: 'Knight' },
  warden: { wardenLife: 36, sharp: 1, label: 'Warden' },
};
let difficulty = 'knight';
let G = null;

function makeSide(name, life) {
  return {
    name, life, maxLife: life, ember: 0, maxEmber: 0,
    deck: [], hand: [], board: [], fatigue: 0, powerUsed: false,
  };
}
function makeMinion(cardId) {
  const card = CARD_BY_ID[cardId];
  return {
    uid: nextUid(), cardId, atk: card.attack, hp: card.health, maxHp: card.health,
    keywords: [...card.keywords], wardUp: card.keywords.includes('ward'),
    canAttack: card.keywords.includes('rush'), summonedTurn: G ? G.turnCount : 0,
  };
}
function newGame() {
  const diff = DIFFICULTY[difficulty];
  G = {
    turn: 'player', turnCount: 0, busy: false, over: false,
    player: makeSide('Kael', 30),
    enemy: makeSide('Morvain', diff.wardenLife),
    selection: null, // {kind:'hand'|'minion'|'power', uid}
    stats: { cardsPlayed: 0, damageDealt: 0, minionsSlain: 0, turns: 0 },
  };
  G.player.deck = shuffle(buildDeckRecipe('kael').map((id) => ({ uid: nextUid(), cardId: id })));
  G.enemy.deck = shuffle(buildDeckRecipe('warden').map((id) => ({ uid: nextUid(), cardId: id })));
  for (let i = 0; i < 4; i++) { drawCard(G.player, true); drawCard(G.enemy, true); }
  startTurn('player', true);
}

function opponentOf(side) { return side === G.player ? G.enemy : G.player; }
function sideOfMinion(minion) {
  return G.player.board.includes(minion) ? G.player : G.enemy;
}
function findMinion(uid) {
  return G.player.board.find((m) => m.uid === uid)
    || G.enemy.board.find((m) => m.uid === uid) || null;
}

function drawCard(side, silent = false) {
  if (side.deck.length === 0) {
    side.fatigue += 1;
    damageHero(side, side.fatigue, 'fatigue');
    log(`${side.name}'s deck is ash — fatigue bites for ${side.fatigue}.`);
    return;
  }
  const card = side.deck.pop();
  if (side.hand.length >= 8) {
    log(`${side.name}'s hand is full — ${CARD_BY_ID[card.cardId].name} burns away.`);
    return;
  }
  side.hand.push(card);
  if (!silent && side === G.player) sfx.draw();
}

// ------------------------------------------------------------------ log
function log(text) { $('#log').textContent = text; }
function hint(text) { $('#hint-bar').textContent = text || ''; }
function banner(text) {
  const el = document.createElement('div');
  el.className = 'big-banner'; el.textContent = text;
  $('#fx-layer').appendChild(el);
  setTimeout(() => el.remove(), 1550);
}

// ------------------------------------------------------------------- fx
function fxAt(el, text, cls) {
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const stage = $('#stage').getBoundingClientRect();
  const node = document.createElement('div');
  node.className = `float-num ${cls}`;
  node.textContent = text;
  node.style.left = `${rect.left - stage.left + rect.width / 2}px`;
  node.style.top = `${rect.top - stage.top + rect.height / 2}px`;
  $('#fx-layer').appendChild(node);
  setTimeout(() => node.remove(), 1100);
}
function burstAt(el, colour = '#ffc14e', count = 16) {
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const stage = $('#stage').getBoundingClientRect();
  const cx = rect.left - stage.left + rect.width / 2;
  const cy = rect.top - stage.top + rect.height / 2;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'burst';
    p.style.background = colour;
    p.style.left = `${cx}px`; p.style.top = `${cy}px`;
    p.style.boxShadow = `0 0 8px ${colour}`;
    $('#fx-layer').appendChild(p);
    const angle = (i / count) * Math.PI * 2 + rand() * 0.5;
    const dist = 42 + rand() * 58;
    p.animate([
      { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
      { transform: `translate(${Math.cos(angle) * dist - 4}px, ${Math.sin(angle) * dist - 4}px) scale(.2)`, opacity: 0 },
    ], { duration: 520 + rand() * 260, easing: 'cubic-bezier(.1,.8,.3,1)' })
      .onfinish = () => p.remove();
  }
}
function minionEl(uid) { return document.querySelector(`.minion[data-uid="${uid}"]`); }
function plateEl(side) { return side === G.player ? $('#plate-player') : $('#plate-enemy'); }

// --------------------------------------------------------------- damage
function damageHero(side, amount, source = '') {
  if (amount <= 0 || G.over) return;
  side.life -= amount;
  if (side === G.enemy && source !== 'fatigue') G.stats.damageDealt += amount;
  const plate = plateEl(side);
  plate.classList.remove('hurt'); void plate.offsetWidth; plate.classList.add('hurt');
  fxAt(plate, `-${amount}`, 'dmg');
  sfx.hurt();
  checkEnd();
}
function healHero(side, amount) {
  const healed = Math.min(amount, side.maxLife - side.life);
  if (healed <= 0) return;
  side.life += healed;
  fxAt(plateEl(side), `+${healed}`, 'heal');
  sfx.heal();
}
// Returns true if the minion died. Venom kills through any health total,
// but a Ward still eats the hit first.
function damageMinion(minion, amount, { venom = false } = {}) {
  if (amount <= 0 && !venom) return false;
  const el = minionEl(minion.uid);
  if (minion.wardUp) {
    minion.wardUp = false;
    fxAt(el, 'WARD', 'ward');
    sfx.wardBreak();
    return false;
  }
  minion.hp -= amount;
  fxAt(el, `-${amount}`, 'dmg');
  if (venom) minion.hp = Math.min(minion.hp, 0);
  if (minion.hp <= 0) { killMinion(minion); return true; }
  return false;
}
function killMinion(minion) {
  const side = sideOfMinion(minion);
  const el = minionEl(minion.uid);
  burstAt(el, side === G.enemy ? '#b18cff' : '#ffc14e', 20);
  if (el) el.classList.add('dying');
  side.board = side.board.filter((m) => m !== minion);
  if (side === G.enemy) G.stats.minionsSlain += 1;
  sfx.death();
  log(`${CARD_BY_ID[minion.cardId].name} crumbles to ash.`);
}
function checkEnd() {
  if (G.over) return;
  if (G.enemy.life <= 0) endGame(true);
  else if (G.player.life <= 0) endGame(false);
}

// ------------------------------------------------------------- targeting
// What the current selection may legally target. Returns a Set of keys:
// 'hero-player' | 'hero-enemy' | minion uid (number).
function legalTargets() {
  const sel = G.selection;
  const targets = new Set();
  if (!sel) return targets;
  const guards = G.enemy.board.filter((m) => m.keywords.includes('guard'));
  if (sel.kind === 'minion') { // attacking
    if (guards.length) guards.forEach((m) => targets.add(m.uid));
    else {
      G.enemy.board.forEach((m) => targets.add(m.uid));
      targets.add('hero-enemy');
    }
  } else if (sel.kind === 'power' || sel.effect?.target === 'any') {
    G.player.board.forEach((m) => targets.add(m.uid));
    G.enemy.board.forEach((m) => targets.add(m.uid));
    targets.add('hero-player'); targets.add('hero-enemy');
  } else if (sel.effect?.target === 'minion') {
    G.player.board.forEach((m) => targets.add(m.uid));
    G.enemy.board.forEach((m) => targets.add(m.uid));
  } else if (sel.effect?.target === 'friendly-minion') {
    G.player.board.forEach((m) => targets.add(m.uid));
  }
  return targets;
}
function needsTarget(card) {
  return card.effect && ['any', 'minion', 'friendly-minion'].includes(card.effect.target);
}

// -------------------------------------------------------------- playing
async function playHandCard(handUid, targetKey = null) {
  const side = G.player;
  const idx = side.hand.findIndex((c) => c.uid === handUid);
  if (idx < 0) return;
  const card = CARD_BY_ID[side.hand[idx].cardId];
  if (card.cost > side.ember) { sfx.error(); hint('Not enough ember for that card.'); return; }
  if (card.kind === 'minion' && side.board.length >= 6) {
    sfx.error(); hint('Your board is full — six minions at most.'); return;
  }
  if (needsTarget(card) && targetKey === null && card.kind === 'spell') {
    G.selection = { kind: 'hand', uid: handUid, effect: card.effect };
    sfx.select();
    hint(`Choose a target for ${card.name}. Esc to cancel.`);
    render();
    return;
  }
  side.hand.splice(idx, 1);
  side.ember -= card.cost;
  G.selection = null;
  G.stats.cardsPlayed += 1;
  log(`Kael plays ${card.name}.`);
  if (card.kind === 'minion') {
    const minion = makeMinion(card.id);
    side.board.push(minion);
    sfx.play();
    render();
    burstAt(minionEl(minion.uid), '#ffc14e', 12);
    if (card.effect) await resolveEffect(side, card.effect, targetKey, minion);
  } else {
    sfx.spell();
    flash();
    render();
    await resolveEffect(side, card.effect, targetKey, null);
  }
  hint('');
  render();
  checkEnd();
}

function flash() {
  const el = document.createElement('div');
  el.className = 'spell-flash';
  $('#fx-layer').appendChild(el);
  setTimeout(() => el.remove(), 600);
}

async function resolveEffect(side, effect, targetKey, sourceMinion) {
  if (!effect) return;
  const foe = opponentOf(side);
  switch (effect.type) {
    case 'damage': {
      if (effect.target === 'enemy-minions') {
        for (const m of [...foe.board]) damageMinion(m, effect.amount);
        sfx.attack();
      } else if (targetKey === 'hero-player' || targetKey === 'hero-enemy') {
        damageHero(targetKey === 'hero-player' ? G.player : G.enemy, effect.amount);
      } else if (typeof targetKey === 'number') {
        const m = findMinion(targetKey);
        if (m) damageMinion(m, effect.amount);
      } else if (side === G.player) {
        // Battlecry with no target chosen yet: ask for one.
        G.selection = { kind: 'battlecry', uid: sourceMinion.uid, effect };
        hint('Choose a target for the battlecry.');
        render();
        return;
      }
      break;
    }
    case 'heal-hero':
      healHero(side, effect.amount);
      for (let i = 0; i < (effect.draw || 0); i++) drawCard(side);
      break;
    case 'buff': {
      const m = findMinion(targetKey);
      if (m) {
        m.atk += effect.attack; m.hp += effect.health; m.maxHp += effect.health;
        fxAt(minionEl(m.uid), `+${effect.attack}/+${effect.health}`, 'heal');
        burstAt(minionEl(m.uid), '#7ee08a', 14);
        sfx.heal();
      }
      break;
    }
    case 'destroy': {
      const m = findMinion(targetKey);
      if (m) { burstAt(minionEl(m.uid), '#c98cff', 26); killMinion(m); }
      break;
    }
    case 'summon': {
      for (let i = 0; i < effect.count && side.board.length < 6; i++) {
        side.board.push(makeMinion(effect.token));
      }
      sfx.play();
      break;
    }
    case 'draw':
      for (let i = 0; i < effect.amount; i++) drawCard(side);
      break;
    default: break;
  }
  await sleep(240);
  render();
}

// -------------------------------------------------------------- combat
async function attack(attacker, targetKey) {
  const side = sideOfMinion(attacker);
  const foe = opponentOf(side);
  attacker.canAttack = false;
  const el = minionEl(attacker.uid);
  const targetEl = typeof targetKey === 'number'
    ? minionEl(targetKey)
    : plateEl(targetKey === 'hero-enemy' ? G.enemy : G.player);
  if (el && targetEl) {
    const a = el.getBoundingClientRect();
    const b = targetEl.getBoundingClientRect();
    const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    el.classList.add('lunging');
    el.style.transform = `translate(${dx * 0.72}px, ${dy * 0.72}px) scale(1.12)`;
    await sleep(170);
    el.style.transform = '';
    el.classList.remove('lunging');
  }
  sfx.attack();
  burstAt(targetEl, '#ff8a3c', 12);
  const venom = attacker.keywords.includes('venom');
  const drain = attacker.keywords.includes('drain');
  if (typeof targetKey === 'number') {
    const defender = findMinion(targetKey);
    if (defender) {
      const defenderAtk = defender.atk;
      const defenderVenom = defender.keywords.includes('venom');
      damageMinion(defender, attacker.atk, { venom });
      if (sideOfMinion(attacker) === side && attacker.hp > 0) {
        damageMinion(attacker, defenderAtk, { venom: defenderVenom });
      }
      log(`${CARD_BY_ID[attacker.cardId].name} strikes ${CARD_BY_ID[defender.cardId].name}.`);
    }
  } else {
    damageHero(foe, attacker.atk);
    log(`${CARD_BY_ID[attacker.cardId].name} hits ${foe.name} for ${attacker.atk}.`);
  }
  if (drain && attacker.atk > 0) healHero(side, attacker.atk);
  await sleep(200);
  render();
  checkEnd();
}

// ---------------------------------------------------------------- turns
function startTurn(who, first = false) {
  G.turn = who;
  G.selection = null;
  const side = who === 'player' ? G.player : G.enemy;
  if (who === 'player') { G.turnCount += 1; G.stats.turns = G.turnCount; }
  side.maxEmber = Math.min(10, side.maxEmber + 1);
  side.ember = side.maxEmber;
  side.powerUsed = false;
  for (const m of side.board) m.canAttack = true;
  if (!first) drawCard(side);
  $('#turn-banner').textContent = who === 'player' ? 'Your Turn' : "Warden's Turn";
  if (!first) {
    banner(who === 'player' ? 'Your Turn' : "Warden's Turn");
    sfx.turn();
  }
  log(who === 'player'
    ? `Turn ${G.turnCount} — Kael gathers ${side.maxEmber} ember.`
    : 'Morvain broods over the ashes…');
  hint(who === 'player' ? 'Play cards, attack with glowing minions, then End Turn.' : '');
  render();
  checkEnd();
}

async function endPlayerTurn() {
  if (G.busy || G.over || G.turn !== 'player') return;
  G.busy = true;
  G.selection = null;
  render();
  await sleep(420);
  startTurn('enemy');
  await sleep(760);
  await wardenTurn();
  if (!G.over) {
    await sleep(420);
    startTurn('player');
  }
  G.busy = false;
  render();
}

// ------------------------------------------------------------ warden AI
function cardValue(card) {
  if (card.kind === 'minion') {
    let v = card.attack * 1.15 + card.health;
    if (card.keywords.includes('guard')) v += 1.2;
    if (card.keywords.includes('ward')) v += 1.6;
    if (card.keywords.includes('rush')) v += 1.1;
    if (card.keywords.includes('venom')) v += 1.4;
    if (card.keywords.includes('drain')) v += 1.2;
    if (card.effect) v += 1.4;
    return v;
  }
  return card.cost * 1.7 + 1;
}

async function wardenPlayCard(handCard, targetKey = null) {
  const side = G.enemy;
  const card = CARD_BY_ID[handCard.cardId];
  side.hand = side.hand.filter((c) => c !== handCard);
  side.ember -= card.cost;
  log(`Morvain plays ${card.name}.`);
  if (card.kind === 'minion') {
    const minion = makeMinion(card.id);
    side.board.push(minion);
    sfx.play();
    render();
    burstAt(minionEl(minion.uid), '#b18cff', 12);
    if (card.effect) {
      let target = targetKey;
      if (card.effect.target === 'any' && target === null) {
        target = pickDamageTarget(card.effect.amount);
      }
      await resolveEffect(side, card.effect, target, minion);
    }
  } else {
    sfx.spell(); flash(); render();
    await resolveEffect(side, card.effect, targetKey, null);
  }
  render();
  await sleep(520);
}

function pickDamageTarget(amount) {
  // Prefer killing the most threatening player minion; else go face.
  const killable = G.player.board
    .filter((m) => !m.wardUp && m.hp <= amount)
    .sort((a, b) => b.atk - a.atk);
  if (killable.length && killable[0].atk >= 3) return killable[0].uid;
  if (G.player.life <= amount + 4) return 'hero-player';
  const wounded = [...G.player.board].sort((a, b) => b.atk - a.atk);
  if (wounded.length && rand() < DIFFICULTY[difficulty].sharp) return wounded[0].uid;
  return 'hero-player';
}

async function wardenTurn() {
  const side = G.enemy;
  const sharp = DIFFICULTY[difficulty].sharp;
  // Play cards: best value first, spells when they earn their ember.
  let guard = 0;
  while (!G.over && guard++ < 12) {
    const playable = side.hand
      .map((hc) => ({ hc, card: CARD_BY_ID[hc.cardId] }))
      .filter(({ card }) => card.cost <= side.ember)
      .filter(({ card }) => card.kind !== 'minion' || side.board.length < 6)
      .sort((a, b) => (cardValue(b.card) / Math.max(1, b.card.cost))
        - (cardValue(a.card) / Math.max(1, a.card.cost)));
    if (!playable.length) break;
    const { hc, card } = playable[0];
    if (rand() > sharp && card.cost <= 2 && side.ember >= 5) {
      // A careless Warden sometimes holds a small card for later.
      const bigger = playable.find((p) => p.card.cost > 2);
      if (!bigger) break;
      await wardenPlayCard(bigger.hc, aiSpellTarget(bigger.card));
      continue;
    }
    const target = aiSpellTarget(card);
    if (target === 'hold') break;
    await wardenPlayCard(hc, target);
  }
  // Hero power: Grave Chill, 1 damage, when ember remains.
  if (!G.over && !side.powerUsed && side.ember >= 2) {
    side.ember -= 2; side.powerUsed = true;
    log('Morvain casts Grave Chill.');
    sfx.spell(); flash(); render();
    await sleep(360);
    const target = pickDamageTarget(1);
    if (target === 'hero-player') damageHero(G.player, 1);
    else { const m = findMinion(target); if (m) damageMinion(m, 1); }
    render();
    await sleep(420);
  }
  // Attacks.
  for (const minion of [...side.board]) {
    if (G.over) break;
    if (!side.board.includes(minion) || !minion.canAttack || minion.atk <= 0) continue;
    const target = aiAttackTarget(minion);
    if (target !== null) {
      await attack(minion, target);
      await sleep(300);
    }
  }
  render();
}

function aiSpellTarget(card) {
  if (!card.effect) return null;
  const e = card.effect;
  if (e.type === 'damage' && e.target === 'enemy-minions') {
    const hits = G.player.board.filter((m) => !m.wardUp && m.hp <= e.amount);
    return (G.player.board.length >= 2 && hits.length >= 1) || hits.length >= 2 ? null : 'hold';
  }
  if (e.type === 'damage' && e.target === 'any') return pickDamageTarget(e.amount);
  if (e.type === 'destroy') {
    const threats = [...G.player.board].sort((a, b) => (b.atk + b.hp) - (a.atk + a.hp));
    return threats.length && threats[0].atk >= 4 ? threats[0].uid : 'hold';
  }
  if (e.type === 'heal-hero') return G.enemy.life <= G.enemy.maxLife - 5 ? null : 'hold';
  if (e.type === 'buff') {
    const mine = [...G.enemy.board].sort((a, b) => b.hp - a.hp);
    return mine.length ? mine[0].uid : 'hold';
  }
  return null; // summon and friends always fine
}

function aiAttackTarget(minion) {
  const guards = G.player.board.filter((m) => m.keywords.includes('guard'));
  const pool = guards.length ? guards : G.player.board;
  // Lethal: everything goes face.
  const readyDamage = G.enemy.board
    .filter((m) => m.canAttack).reduce((sum, m) => sum + m.atk, 0);
  if (!guards.length && readyDamage >= G.player.life) return 'hero-player';
  // Favourable trades: kill something dangerous and live, or venom up.
  const trades = pool.filter((m) => {
    const kills = minion.keywords.includes('venom') || m.hp <= minion.atk || m.wardUp;
    const survives = minion.wardUp || m.atk < minion.hp;
    return kills && (survives || m.atk >= minion.atk + 2) && m.atk >= 3;
  }).sort((a, b) => b.atk - a.atk);
  if (trades.length && rand() < DIFFICULTY[difficulty].sharp + 0.25) return trades[0].uid;
  if (guards.length) {
    return [...guards].sort((a, b) => a.hp - b.hp)[0].uid;
  }
  // Otherwise pressure the hero, unless a huge threat must die.
  const huge = pool.filter((m) => m.atk >= 6 && m.hp <= minion.atk);
  if (huge.length) return huge[0].uid;
  return 'hero-player';
}

// --------------------------------------------------------------- render
function rarityMark(card) {
  return { common: '◆', rare: '◆', epic: '◆', legendary: '★', token: '' }[card.rarity] || '';
}

function minionHtml(minion, side) {
  const card = CARD_BY_ID[minion.cardId];
  const targets = legalTargets();
  const classes = ['minion'];
  const mine = side === G.player;
  const sleeping = mine && !minion.canAttack && G.turn === 'player'
    && minion.summonedTurn === G.turnCount && !minion.keywords.includes('rush');
  if (mine && minion.canAttack && G.turn === 'player' && !G.busy && !G.over) classes.push('ready');
  if (sleeping) classes.push('sleeping');
  if (G.selection?.kind === 'minion' && G.selection.uid === minion.uid) classes.push('selected');
  if (targets.has(minion.uid)) {
    classes.push(mine ? 'friendly-target' : 'targetable');
  }
  const kw = minion.keywords.map((k) => KEYWORD_TEXT[k]).join(' · ');
  return `<div class="${classes.join(' ')}" data-uid="${minion.uid}" data-side="${mine ? 'player' : 'enemy'}"
      title="${card.name} — ${card.text || 'No special text.'}">
    <div class="art" style="${cardArtStyle(card)}">${glyphSvg(card)}</div>
    ${minion.wardUp ? '<div class="ward-bubble"></div>' : ''}
    <div class="m-name">${card.name}</div>
    ${sleeping ? '<div class="sleep-z">z</div>' : ''}
    ${kw ? `<div class="m-kw">${kw}</div>` : ''}
    <div class="stat atk${minion.atk > card.attack ? ' buffed' : ''}">${minion.atk}</div>
    <div class="stat hp${minion.hp < minion.maxHp ? ' damaged' : ''}${minion.maxHp > card.health ? ' buffed' : ''}">${minion.hp}</div>
  </div>`;
}

function handCardHtml(handCard) {
  const card = CARD_BY_ID[handCard.cardId];
  const affordable = card.cost <= G.player.ember && G.turn === 'player' && !G.busy;
  const classes = ['hand-card', affordable ? 'affordable' : 'unaffordable'];
  if (G.selection?.kind === 'hand' && G.selection.uid === handCard.uid) classes.push('selected');
  const stats = card.kind === 'minion'
    ? `<div class="stat atk">${card.attack}</div><div class="stat hp">${card.health}</div>` : '';
  return `<div class="${classes.join(' ')}" data-hand-uid="${handCard.uid}"
      title="${card.name} — ${card.text || ''}">
    <div class="art" style="${cardArtStyle(card)}">${glyphSvg(card)}</div>
    <div class="cost">${card.cost}</div>
    <div class="rarity rarity-${card.rarity}">${rarityMark(card)}</div>
    <div class="c-name">${card.name}</div>
    <div class="c-text">${card.text}</div>
    ${card.text.length <= 26 && card.name.length <= 16
      ? `<div class="c-flavour">${card.flavour}</div>` : ''}
    <div class="kind-tag">${card.kind}</div>
    ${stats}
  </div>`;
}

function render() {
  if (!G) return;
  const targets = legalTargets();
  // Plates
  for (const [side, plate] of [[G.player, $('#plate-player')], [G.enemy, $('#plate-enemy')]]) {
    plate.querySelector('.life-num').textContent = Math.max(0, side.life);
    plate.querySelector('.life-fill').style.width
      = `${Math.max(0, Math.min(100, (side.life / side.maxLife) * 100))}%`;
    plate.querySelector('.hero-sub').textContent
      = `${side.hand.length} cards in hand · ${side.board.length} on board`;
    const key = side === G.player ? 'hero-player' : 'hero-enemy';
    plate.classList.toggle('targetable', targets.has(key));
  }
  $('#deck-player .deck-count').textContent = G.player.deck.length;
  $('#deck-enemy .deck-count').textContent = G.enemy.deck.length;
  $('#enemy-hand').innerHTML = G.enemy.hand.map(() => '<div class="card-back"></div>').join('');
  // Boards
  $('#board-enemy').innerHTML = G.enemy.board.length
    ? G.enemy.board.map((m) => minionHtml(m, G.enemy)).join('')
    : '<div class="board-empty">The Warden\'s side of the court is empty.</div>';
  $('#board-player').innerHTML = G.player.board.length
    ? G.player.board.map((m) => minionHtml(m, G.player)).join('')
    : '<div class="board-empty">Your court awaits its first champion.</div>';
  // Hand
  $('#hand').innerHTML = G.player.hand.map(handCardHtml).join('');
  // Ember
  const tray = $('#ember-tray');
  tray.innerHTML = Array.from({ length: G.player.maxEmber }, (_, i) =>
    `<div class="ember-gem${i < G.player.ember ? '' : ' spent'}"></div>`).join('')
    + `<span class="ember-label">${G.player.ember} / ${G.player.maxEmber} ember</span>`;
  // Hero power + end turn
  const power = $('#hero-power');
  const powerReady = G.turn === 'player' && !G.busy && !G.over
    && !G.player.powerUsed && G.player.ember >= 2;
  power.classList.toggle('ready', powerReady);
  power.classList.toggle('used', G.player.powerUsed);
  power.classList.toggle('selected', G.selection?.kind === 'power');
  const endBtn = $('#btn-end-turn');
  endBtn.disabled = G.turn !== 'player' || G.busy || G.over;
  endBtn.textContent = G.turn === 'player' ? 'End Turn' : "Warden's Turn…";
  const nothingToDo = G.turn === 'player' && !G.busy
    && !G.player.hand.some((hc) => CARD_BY_ID[hc.cardId].cost <= G.player.ember)
    && !G.player.board.some((m) => m.canAttack && m.atk > 0)
    && !powerReady;
  endBtn.classList.toggle('pulse', nothingToDo);
  bindBoardEvents();
}

// --------------------------------------------------------------- input
function bindBoardEvents() {
  document.querySelectorAll('.hand-card').forEach((el) => {
    el.addEventListener('click', () => onHandClick(Number(el.dataset.handUid)));
  });
  document.querySelectorAll('.minion').forEach((el) => {
    el.addEventListener('click', () => onMinionClick(Number(el.dataset.uid)));
  });
}

async function onHandClick(handUid) {
  if (!G || G.busy || G.over || G.turn !== 'player') return;
  sfx.unlock();
  if (G.selection?.kind === 'hand' && G.selection.uid === handUid) {
    G.selection = null; hint(''); render(); return;
  }
  if (G.selection && G.selection.kind !== 'hand') return;
  await playHandCard(handUid);
}

async function onMinionClick(uid) {
  if (!G || G.busy || G.over || G.turn !== 'player') return;
  sfx.unlock();
  const minion = findMinion(uid);
  if (!minion) return;
  const targets = legalTargets();
  if (G.selection && targets.has(uid)) {
    const sel = G.selection;
    G.selection = null;
    if (sel.kind === 'minion') {
      const attacker = findMinion(sel.uid);
      if (attacker) await attack(attacker, uid);
    } else if (sel.kind === 'hand') {
      await playHandCard(sel.uid, uid);
    } else if (sel.kind === 'power') {
      await useHeroPower(uid);
    } else if (sel.kind === 'battlecry') {
      await resolveEffect(G.player, sel.effect, uid, findMinion(sel.uid));
      hint('');
    }
    render();
    return;
  }
  // Select one of your ready minions to attack with.
  if (G.player.board.includes(minion) && minion.canAttack && minion.atk > 0) {
    G.selection = { kind: 'minion', uid };
    sfx.select();
    const guards = G.enemy.board.some((m) => m.keywords.includes('guard'));
    hint(guards
      ? `${CARD_BY_ID[minion.cardId].name} must strike a Guard first.`
      : `Choose ${CARD_BY_ID[minion.cardId].name}'s target — a minion or Morvain himself.`);
    render();
  } else if (G.player.board.includes(minion)) {
    hint(minion.atk <= 0
      ? `${CARD_BY_ID[minion.cardId].name} has no attack.`
      : `${CARD_BY_ID[minion.cardId].name} is gathering strength — it can attack next turn.`);
  }
}

async function onHeroClick(which) {
  if (!G || G.busy || G.over || G.turn !== 'player' || !G.selection) return;
  const key = which === 'player' ? 'hero-player' : 'hero-enemy';
  if (!legalTargets().has(key)) return;
  const sel = G.selection;
  G.selection = null;
  if (sel.kind === 'minion') {
    const attacker = findMinion(sel.uid);
    if (attacker) await attack(attacker, key);
  } else if (sel.kind === 'hand') {
    await playHandCard(sel.uid, key);
  } else if (sel.kind === 'power') {
    await useHeroPower(key);
  } else if (sel.kind === 'battlecry') {
    await resolveEffect(G.player, sel.effect, key, findMinion(sel.uid));
    hint('');
  }
  render();
}

async function useHeroPower(targetKey) {
  const side = G.player;
  if (side.powerUsed || side.ember < 2) return;
  side.ember -= 2;
  side.powerUsed = true;
  log('Kael kindles a spark — 1 damage.');
  sfx.spell(); flash(); render();
  await sleep(280);
  if (targetKey === 'hero-player') damageHero(G.player, 1);
  else if (targetKey === 'hero-enemy') damageHero(G.enemy, 1);
  else { const m = findMinion(targetKey); if (m) damageMinion(m, 1); }
  hint('');
  render();
  checkEnd();
}

// -------------------------------------------------------------- screens
function showScreen(name) {
  for (const id of ['title', 'battle', 'end']) {
    $(`#screen-${id}`).classList.toggle('hidden', id !== name);
  }
}
function startDuel() {
  sfx.unlock();
  newGame();
  showScreen('battle');
  banner('The Duel Begins');
  render();
}
function endGame(won, conceded = false) {
  if (G.over) return;
  G.over = true;
  G.selection = null;
  render();
  setTimeout(() => {
    const end = $('#screen-end');
    end.classList.toggle('defeat', !won);
    $('#end-kicker').textContent = won ? 'THE COURT DECIDES' : 'THE ASHES SETTLE';
    $('#end-title').textContent = won ? 'Victory' : 'Defeat';
    $('#end-sub').textContent = won
      ? 'Morvain\'s crown of ash cracks and falls. The court kneels to the Ember Knight, and somewhere above the smoke, a ninth bell begins to ring.'
      : conceded
        ? 'Kael lowers his blade and yields the court — this time. The Warden keeps his throne of ash, but embers remember.'
        : 'The last ember gutters out. Morvain gathers the ashes of the court and waits, patient as winter, for the next challenger.';
    $('#end-stats').innerHTML = [
      [G.stats.turns, 'Turns'], [G.stats.cardsPlayed, 'Cards played'],
      [G.stats.damageDealt, 'Damage to Warden'], [G.stats.minionsSlain, 'Minions slain'],
      [Math.max(0, G.player.life), 'Life remaining'],
    ].map(([n, label]) => `<div class="stat-card"><b>${n}</b><span>${label}</span></div>`).join('');
    showScreen('end');
    if (won) sfx.victory(); else sfx.defeat();
  }, 900);
}

// ------------------------------------------------------------ wire up
document.querySelectorAll('.diff-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    difficulty = btn.dataset.diff;
    document.querySelectorAll('.diff-btn').forEach((b) => {
      b.classList.toggle('selected', b === btn);
      b.setAttribute('aria-checked', b === btn ? 'true' : 'false');
    });
    sfx.select();
  });
});
$('#btn-play').addEventListener('click', startDuel);
$('#btn-rematch').addEventListener('click', startDuel);
$('#btn-to-title').addEventListener('click', () => showScreen('title'));
$('#btn-how').addEventListener('click', () => $('#overlay-help').classList.remove('hidden'));
$('#btn-close-help').addEventListener('click', () => $('#overlay-help').classList.add('hidden'));
$('#btn-menu').addEventListener('click', () => $('#overlay-menu').classList.remove('hidden'));
$('#btn-resume').addEventListener('click', () => $('#overlay-menu').classList.add('hidden'));
$('#btn-menu-how').addEventListener('click', () => {
  $('#overlay-menu').classList.add('hidden');
  $('#overlay-help').classList.remove('hidden');
});
$('#btn-concede').addEventListener('click', () => {
  $('#overlay-menu').classList.add('hidden');
  if (G && !G.over) endGame(false, true);
});
$('#btn-end-turn').addEventListener('click', endPlayerTurn);
$('#hero-power').addEventListener('click', () => {
  if (!G || G.busy || G.over || G.turn !== 'player') return;
  if (G.player.powerUsed) { hint('Kindle is spent for this turn.'); return; }
  if (G.player.ember < 2) { sfx.error(); hint('Kindle costs 2 ember.'); return; }
  G.selection = G.selection?.kind === 'power'
    ? null
    : { kind: 'power', effect: { type: 'damage', amount: 1, target: 'any' } };
  sfx.select();
  hint(G.selection ? 'Kindle: choose any target for 1 damage.' : '');
  render();
});
$('#plate-enemy').addEventListener('click', () => onHeroClick('enemy'));
$('#plate-player').addEventListener('click', () => onHeroClick('player'));
$('#btn-mute').addEventListener('click', toggleMute);
function toggleMute() {
  setMuted(!isMuted());
  $('#btn-mute').classList.toggle('off', isMuted());
}
document.addEventListener('keydown', (ev) => {
  const helpOpen = !$('#overlay-help').classList.contains('hidden');
  const menuOpen = !$('#overlay-menu').classList.contains('hidden');
  if (ev.key === 'Escape') {
    if (helpOpen) $('#overlay-help').classList.add('hidden');
    else if (menuOpen) $('#overlay-menu').classList.add('hidden');
    else if (G?.selection) { G.selection = null; hint(''); render(); }
    else if (G && !$('#screen-battle').classList.contains('hidden')) {
      $('#overlay-menu').classList.remove('hidden');
    }
    return;
  }
  if (ev.key === 'm' || ev.key === 'M') { toggleMute(); return; }
  if (ev.key === 'h' || ev.key === 'H') {
    $('#overlay-help').classList.toggle('hidden');
    return;
  }
  if (!G || G.busy || G.over || G.turn !== 'player') return;
  if (ev.key === ' ' || ev.key === 'Enter') {
    if (!$('#screen-battle').classList.contains('hidden')) {
      ev.preventDefault();
      endPlayerTurn();
    }
  }
  const n = Number(ev.key);
  if (n >= 1 && n <= 8 && G.player.hand[n - 1]) onHandClick(G.player.hand[n - 1].uid);
});
document.addEventListener('contextmenu', (ev) => {
  if (G?.selection) { ev.preventDefault(); G.selection = null; hint(''); render(); }
});

// ------------------------------------------------------- screenshot rig
// ?shot=title|battle|victory|defeat stages a deterministic scene so the
// entry screenshots are real renders of this exact code.
function stageShot(kind) {
  if (kind === 'title') { showScreen('title'); return; }
  difficulty = 'knight';
  newGame();
  showScreen('battle');
  if (kind === 'battle') {
    G.turnCount = 6; G.stats.turns = 6;
    G.player.life = 24; G.enemy.life = 19;
    G.player.maxEmber = 7; G.player.ember = 6;
    G.enemy.hand = G.enemy.hand.slice(0, 4);
    G.player.board = ['thornback-boar', 'bloodpetal-witch', 'cinder-whelp']
      .map((id) => makeMinion(id));
    G.player.board[0].hp = 2; // battle-worn Guard
    G.player.board.forEach((m) => { m.summonedTurn = 1; });
    G.player.board[0].canAttack = false;
    G.player.board[1].canAttack = false;
    G.player.board[2].canAttack = true;
    G.enemy.board = ['ironroot-golem', 'grave-moth', 'obsidian-knight']
      .map((id) => makeMinion(id));
    G.player.hand = ['ninth-bell-phoenix', 'ember-bolt', 'storm-herald', 'second-dawn', 'ash-hound']
      .map((id) => ({ uid: nextUid(), cardId: id }));
    G.player.deck = G.player.deck.slice(0, 11);
    G.enemy.deck = G.enemy.deck.slice(0, 13);
    $('#turn-banner').textContent = 'Your Turn';
    log('Cinder Whelp dives — Morvain reels at 19 Life.');
    hint('Play cards, attack with glowing minions, then End Turn.');
    render();
  } else if (kind === 'victory' || kind === 'defeat') {
    G.stats = { turns: 11, cardsPlayed: 17, damageDealt: 30, minionsSlain: 9 };
    G.player.life = kind === 'victory' ? 14 : 0;
    G.enemy.life = kind === 'victory' ? 0 : 9;
    render();
    endGame(kind === 'victory');
  }
}
const shot = params.get('shot');
if (shot) stageShot(shot);
else showScreen('title');
