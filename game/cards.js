// EMBERFALL — card pool. Every name, glyph and line of flavour is original.
// A card definition is plain data; the engine in game.js interprets it.
//
// kind:      'minion' | 'spell'
// keywords:  guard  — enemies must attack this minion first
//            rush   — may attack the turn it is played
//            ward   — ignores the first damage it would take
//            venom  — any minion it damages is destroyed
//            drain  — damage it deals also heals its hero
// effect:    battlecry / spell payload, resolved by the engine:
//            { type:'damage', amount, target:'any'|'enemy-minions' }
//            { type:'heal-hero', amount, draw }
//            { type:'buff', attack, health, target:'friendly-minion' }
//            { type:'destroy', target:'minion' }
//            { type:'summon', token, count }
//            { type:'draw', amount }

export const KEYWORD_TEXT = {
  guard: 'Guard',
  rush: 'Rush',
  ward: 'Ward',
  venom: 'Venom',
  drain: 'Drain',
};

export const CARDS = [
  {
    id: 'ember-imp', name: 'Ember Imp', kind: 'minion', cost: 1,
    attack: 2, health: 1, keywords: ['rush'], rarity: 'common', hue: 18,
    glyph: 'imp', text: 'Rush', flavour: 'It giggles first. It burns second.',
  },
  {
    id: 'cinder-squire', name: 'Cinder Squire', kind: 'minion', cost: 1,
    attack: 1, health: 3, keywords: [], rarity: 'common', hue: 32,
    glyph: 'shield', text: '', flavour: 'His shield has survived three knights.',
  },
  {
    id: 'ash-hound', name: 'Ash Hound', kind: 'minion', cost: 2,
    attack: 3, health: 2, keywords: [], rarity: 'common', hue: 8,
    glyph: 'hound', text: '', flavour: 'It fetches. Mostly bones. Mostly.',
  },
  {
    id: 'lantern-keeper', name: 'Lantern Keeper', kind: 'minion', cost: 2,
    attack: 2, health: 3, keywords: [], rarity: 'common', hue: 46,
    glyph: 'lantern', text: 'Battlecry: restore 3 Health to your hero.',
    effect: { type: 'heal-hero', amount: 3 },
    flavour: 'Every road home is lit by somebody patient.',
  },
  {
    id: 'thornback-boar', name: 'Thornback Boar', kind: 'minion', cost: 3,
    attack: 3, health: 4, keywords: ['guard'], rarity: 'common', hue: 96,
    glyph: 'boar', text: 'Guard', flavour: 'The forest grew its own fence.',
  },
  {
    id: 'pyre-archer', name: 'Pyre Archer', kind: 'minion', cost: 3,
    attack: 4, health: 2, keywords: [], rarity: 'rare', hue: 24,
    glyph: 'bow', text: 'Battlecry: deal 1 damage.',
    effect: { type: 'damage', amount: 1, target: 'any' },
    flavour: 'She aims at the spark, not the fire.',
  },
  {
    id: 'grave-moth', name: 'Grave Moth', kind: 'minion', cost: 3,
    attack: 2, health: 4, keywords: ['venom'], rarity: 'rare', hue: 268,
    glyph: 'moth', text: 'Venom', flavour: 'Its wings dust the names off tombstones.',
  },
  {
    id: 'ironroot-golem', name: 'Ironroot Golem', kind: 'minion', cost: 4,
    attack: 3, health: 7, keywords: ['guard'], rarity: 'rare', hue: 140,
    glyph: 'golem', text: 'Guard', flavour: 'Planted in anger. Harvested in war.',
  },
  {
    id: 'storm-herald', name: 'Storm Herald', kind: 'minion', cost: 4,
    attack: 5, health: 4, keywords: [], rarity: 'rare', hue: 205,
    glyph: 'storm', text: '', flavour: 'Thunder is just his way of knocking.',
  },
  {
    id: 'bloodpetal-witch', name: 'Bloodpetal Witch', kind: 'minion', cost: 4,
    attack: 4, health: 5, keywords: ['drain'], rarity: 'rare', hue: 332,
    glyph: 'witch', text: 'Drain', flavour: 'Her garden drinks before she does.',
  },
  {
    id: 'obsidian-knight', name: 'Obsidian Knight', kind: 'minion', cost: 5,
    attack: 5, health: 6, keywords: ['ward'], rarity: 'epic', hue: 252,
    glyph: 'knight', text: 'Ward', flavour: 'The first blow is always a rumour.',
  },
  {
    id: 'cinder-whelp', name: 'Cinder Whelp', kind: 'minion', cost: 5,
    attack: 5, health: 5, keywords: ['rush'], rarity: 'epic', hue: 14,
    glyph: 'dragon', text: 'Rush', flavour: 'Small dragon. Large opinions.',
  },
  {
    id: 'ashen-colossus', name: 'Ashen Colossus', kind: 'minion', cost: 7,
    attack: 8, health: 8, keywords: ['guard'], rarity: 'epic', hue: 28,
    glyph: 'colossus', text: 'Guard', flavour: 'A statue that objected to being finished.',
  },
  {
    id: 'ninth-bell-phoenix', name: 'Phoenix of the Ninth Bell', kind: 'minion', cost: 8,
    attack: 7, health: 7, keywords: ['ward', 'rush'], rarity: 'legendary', hue: 42,
    glyph: 'phoenix', text: 'Ward, Rush',
    flavour: 'Eight bells mourn. The ninth one answers.',
  },
  {
    id: 'ember-bolt', name: 'Ember Bolt', kind: 'spell', cost: 2,
    keywords: [], rarity: 'common', hue: 20, glyph: 'bolt',
    text: 'Deal 3 damage.',
    effect: { type: 'damage', amount: 3, target: 'any' },
    flavour: 'A short argument, delivered hot.',
  },
  {
    id: 'second-dawn', name: 'Second Dawn', kind: 'spell', cost: 3,
    keywords: [], rarity: 'common', hue: 48, glyph: 'dawn',
    text: 'Restore 6 Health to your hero. Draw a card.',
    effect: { type: 'heal-hero', amount: 6, draw: 1 },
    flavour: 'Morning, again, on purpose.',
  },
  {
    id: 'war-banner', name: 'War Banner', kind: 'spell', cost: 2,
    keywords: [], rarity: 'common', hue: 356, glyph: 'banner',
    text: 'Give a friendly minion +2/+2.',
    effect: { type: 'buff', attack: 2, health: 2, target: 'friendly-minion' },
    flavour: 'Cloth, pole, and unreasonable confidence.',
  },
  {
    id: 'rally-ashes', name: 'Rally the Ashes', kind: 'spell', cost: 4,
    keywords: [], rarity: 'rare', hue: 30, glyph: 'rally',
    text: 'Summon two 2/2 Ash Soldiers.',
    effect: { type: 'summon', token: 'ash-soldier', count: 2 },
    flavour: 'They remember the shape of standing.',
  },
  {
    id: 'wildfire-nova', name: 'Wildfire Nova', kind: 'spell', cost: 5,
    keywords: [], rarity: 'epic', hue: 12, glyph: 'nova',
    text: 'Deal 2 damage to all enemy minions.',
    effect: { type: 'damage', amount: 2, target: 'enemy-minions' },
    flavour: 'The horizon files a complaint.',
  },
  {
    id: 'unmaking', name: 'The Unmaking', kind: 'spell', cost: 5,
    keywords: [], rarity: 'epic', hue: 276, glyph: 'unmaking',
    text: 'Destroy a minion.',
    effect: { type: 'destroy', target: 'minion' },
    flavour: 'Not death. Editing.',
  },
  {
    id: 'ash-soldier', name: 'Ash Soldier', kind: 'minion', cost: 2,
    attack: 2, health: 2, keywords: [], rarity: 'token', hue: 36,
    glyph: 'soldier', text: '', flavour: 'Still at his post.',
  },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// A 26-card deck: two copies of the commons and rares, one of each
// epic and the legendary. The Warden swaps two cards for heavier ones.
export function buildDeckRecipe(side) {
  const recipe = [
    ['ember-imp', 2], ['cinder-squire', 2], ['ash-hound', 2],
    ['lantern-keeper', 2], ['thornback-boar', 2], ['pyre-archer', 2],
    ['grave-moth', 1], ['ironroot-golem', 2], ['storm-herald', 1],
    ['bloodpetal-witch', 1], ['obsidian-knight', 1], ['cinder-whelp', 1],
    ['ember-bolt', 2], ['second-dawn', 1], ['war-banner', 1],
    ['rally-ashes', 1],
  ];
  if (side === 'warden') {
    recipe.push(['wildfire-nova', 1], ['ashen-colossus', 1]);
  } else {
    recipe.push(['unmaking', 1], ['ninth-bell-phoenix', 1]);
  }
  const ids = [];
  for (const [id, n] of recipe) for (let i = 0; i < n; i++) ids.push(id);
  return ids; // 26 cards
}

// --- Original glyph art -------------------------------------------------
// Each glyph is a small set of SVG shapes drawn in a 100x100 box, tinted
// by the card's hue. Silhouettes and geometry only — no borrowed art.

const GLYPHS = {
  imp: '<path d="M50 18 L62 44 L86 30 L72 58 L84 84 L50 70 L16 84 L28 58 L14 30 L38 44 Z"/><circle cx="42" cy="54" r="4" fill="#fff7e0"/><circle cx="58" cy="54" r="4" fill="#fff7e0"/>',
  shield: '<path d="M50 10 L84 22 V50 C84 72 68 86 50 94 C32 86 16 72 16 50 V22 Z"/><path d="M50 24 L70 31 V50 C70 64 61 74 50 80 C39 74 30 64 30 50 V31 Z" fill="rgba(0,0,0,.35)"/>',
  hound: '<path d="M14 66 L30 38 L52 30 L74 18 L84 34 L70 44 L78 66 L64 66 L58 52 L38 54 L32 70 L18 72 Z"/><circle cx="72" cy="30" r="3.5" fill="#fff7e0"/>',
  lantern: '<rect x="34" y="26" width="32" height="48" rx="8"/><path d="M42 26 C42 14 58 14 58 26" fill="none" stroke-width="6"/><circle cx="50" cy="50" r="11" fill="#fff3c4"/><path d="M34 40 H66 M34 62 H66" stroke="rgba(0,0,0,.4)" stroke-width="4"/>',
  boar: '<ellipse cx="48" cy="56" rx="34" ry="24"/><path d="M74 44 L92 52 L80 64 L66 62 Z"/><path d="M30 36 L40 20 L48 34 M46 32 L58 18 L62 34" /><circle cx="76" cy="50" r="3.5" fill="#fff7e0"/><path d="M28 76 V88 M64 76 V88" stroke-width="7"/>',
  bow: '<path d="M30 8 C66 30 66 70 30 92" fill="none" stroke-width="7"/><path d="M30 8 L30 92" stroke-width="3"/><path d="M30 50 H88 M76 38 L90 50 L76 62" fill="none" stroke-width="6"/>',
  moth: '<ellipse cx="30" cy="42" rx="24" ry="15" transform="rotate(-28 30 42)"/><ellipse cx="70" cy="42" rx="24" ry="15" transform="rotate(28 70 42)"/><ellipse cx="34" cy="66" rx="18" ry="11" transform="rotate(24 34 66)"/><ellipse cx="66" cy="66" rx="18" ry="11" transform="rotate(-24 66 66)"/><rect x="45" y="26" width="10" height="52" rx="5" fill="rgba(0,0,0,.45)"/><circle cx="50" cy="24" r="7"/>',
  golem: '<path d="M32 30 L68 30 L78 52 L68 88 L32 88 L22 52 Z"/><path d="M22 52 L6 70 L20 78 L30 62 M78 52 L94 70 L80 78 L70 62"/><circle cx="41" cy="46" r="4" fill="#d8ffd0"/><circle cx="59" cy="46" r="4" fill="#d8ffd0"/><path d="M38 68 H62" stroke="rgba(0,0,0,.45)" stroke-width="5"/>',
  storm: '<path d="M56 6 L24 54 H46 L38 94 L78 40 H54 Z"/>',
  witch: '<path d="M50 8 L76 44 H24 Z"/><rect x="16" y="44" width="68" height="8" rx="4"/><circle cx="50" cy="68" r="17"/><circle cx="44" cy="66" r="3" fill="#ffe9f2"/><circle cx="56" cy="66" r="3" fill="#ffe9f2"/>',
  knight: '<path d="M50 8 L78 20 V48 C78 70 65 84 50 92 C35 84 22 70 22 48 V20 Z"/><path d="M50 20 V80 M34 38 H66" stroke="rgba(0,0,0,.45)" stroke-width="7"/><path d="M50 8 L62 -2" stroke-width="6"/>',
  dragon: '<path d="M22 74 C30 44 52 26 84 22 L72 40 L88 44 L64 56 C58 74 42 84 22 74 Z"/><path d="M40 40 L26 16 L52 30 M58 32 L52 10 L72 26"/><circle cx="76" cy="34" r="3.5" fill="#fff7e0"/>',
  colossus: '<rect x="34" y="26" width="32" height="40" rx="6"/><circle cx="50" cy="16" r="10"/><path d="M34 34 L14 58 L26 66 L36 50 M66 34 L86 58 L74 66 L64 50"/><path d="M38 66 L36 90 M62 66 L64 90" stroke-width="11"/><circle cx="44" cy="15" r="2.6" fill="#ffe9c4"/><circle cx="56" cy="15" r="2.6" fill="#ffe9c4"/>',
  phoenix: '<path d="M50 88 C34 66 30 44 42 22 C46 36 50 40 54 30 C58 18 66 10 78 8 C70 20 72 30 80 40 C66 44 62 58 64 74 C60 82 55 86 50 88 Z"/><path d="M50 88 C42 76 22 74 10 82 C24 88 34 92 44 94 M50 88 C58 76 78 74 90 82 C76 88 66 92 56 94"/><circle cx="66" cy="24" r="3" fill="#fff7e0"/>',
  bolt: '<path d="M58 4 L22 56 H44 L34 96 L80 38 H56 Z"/><circle cx="50" cy="50" r="44" fill="none" stroke-width="3" opacity=".5"/>',
  dawn: '<path d="M16 74 A34 34 0 0 1 84 74 Z"/><path d="M50 22 V8 M26 34 L16 24 M74 34 L84 24" stroke-width="6"/><rect x="10" y="78" width="80" height="6" rx="3"/>',
  banner: '<rect x="26" y="8" width="7" height="86"/><path d="M33 12 H86 L72 30 L86 48 H33 Z"/><circle cx="56" cy="30" r="8" fill="rgba(0,0,0,.35)"/>',
  rally: '<circle cx="32" cy="34" r="11"/><circle cx="68" cy="34" r="11"/><path d="M16 88 C16 62 48 62 48 88 M52 88 C52 62 84 62 84 88"/><path d="M32 48 V70 M68 48 V70" stroke="rgba(0,0,0,.4)" stroke-width="5"/>',
  nova: '<circle cx="50" cy="50" r="16"/><path d="M50 4 L58 34 L84 16 L66 42 L96 44 L68 56 L88 78 L60 66 L52 96 L42 66 L14 80 L32 56 L4 46 L34 40 L18 16 L44 32 Z" opacity=".85"/>',
  unmaking: '<circle cx="50" cy="50" r="30" fill="none" stroke-width="8"/><path d="M28 28 L72 72 M72 28 L28 72" stroke-width="8"/>',
  soldier: '<path d="M50 12 L70 26 V44 H30 V26 Z"/><rect x="38" y="48" width="24" height="30" rx="4"/><path d="M78 20 V86 M78 20 L88 34 L78 44" stroke-width="5" fill="none"/><circle cx="44" cy="34" r="3" fill="#fff7e0"/><circle cx="56" cy="34" r="3" fill="#fff7e0"/>',
};

export function glyphSvg(card, sizeClass = '') {
  const body = GLYPHS[card.glyph] || GLYPHS.bolt;
  return `<svg class="glyph ${sizeClass}" viewBox="0 0 100 100" aria-hidden="true">`
    + `<g fill="hsl(${card.hue} 78% 66%)" stroke="hsl(${card.hue} 78% 66%)" `
    + `stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
}

export function cardArtStyle(card) {
  const h = card.hue;
  return `background:`
    + `radial-gradient(120% 90% at 50% 0%, hsl(${h} 85% 62% / .85), transparent 60%),`
    + `radial-gradient(90% 70% at 80% 100%, hsl(${(h + 40) % 360} 80% 45% / .7), transparent 65%),`
    + `linear-gradient(160deg, hsl(${h} 55% 30%), hsl(${(h + 24) % 360} 60% 14%));`;
}
