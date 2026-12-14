// Every unit is a big drawn figure, never a letter: each class and foe has its own silhouette
// (a shape family plus its own palette and crest) painted on the isometric board. drawUnit takes
// the screen point of the unit's hex and draws at that size, so the board reads as a board of
// beings, not of tokens.

const SHAPES = {
  // Allies: a standing figure with a weapon and a crest.
  sunblade: { body: 'human', crest: 'blade', tone: '#f6b04a', trim: '#7a3b12' },
  shadestalker: { body: 'human', crest: 'hood', tone: '#5b5a78', trim: '#22213a' },
  lantern: { body: 'human', crest: 'lantern', tone: '#f4d06f', trim: '#8a5a12' },
  mirage: { body: 'robed', crest: 'veil', tone: '#f0938a', trim: '#7c2f2a' },
  stonepriest: { body: 'wide', crest: 'horn', tone: '#cfc4a8', trim: '#4f4636' },
  caravan: { body: 'wide', crest: 'shield', tone: '#c98d55', trim: '#4a2c14' },
  glassarcher: { body: 'human', crest: 'bow', tone: '#a8d8e8', trim: '#2f5d70' },
  dunecaller: { body: 'robed', crest: 'staff', tone: '#e0b97a', trim: '#6b4a1f' },
  noonknight: { body: 'wide', crest: 'sun', tone: '#e9a23b', trim: '#5b3212' },
  emberwright: { body: 'human', crest: 'flame', tone: '#e8794c', trim: '#6e2412' },
  reedwake: { body: 'robed', crest: 'leaf', tone: '#8fae5a', trim: '#2f4a1c' },
  mirrorpriest: { body: 'robed', crest: 'mirror', tone: '#c9d4e2', trim: '#3d4a5c' },
  saltwarden: { body: 'wide', crest: 'salt', tone: '#efe3c8', trim: '#6b6048' },
  daybreak: { body: 'human', crest: 'banner', tone: '#f2c14e', trim: '#7a4a10' },

  // Foes: beasts and husks, deliberately different families.
  spearman: { body: 'foeSpear', crest: 'spear', tone: '#8a5b3a', trim: '#3b2414' },
  scorpion: { body: 'beast', crest: 'sting', tone: '#6b5a4a', trim: '#2c2118' },
  slinger: { body: 'foeSpear', crest: 'sling', tone: '#a8794a', trim: '#4a3018' },
  wisp: { body: 'wisp', crest: 'spark', tone: '#f6e7a8', trim: '#a07c2a' },
  vulture: { body: 'bird', crest: 'beak', tone: '#5b4a3a', trim: '#241a12' },
  husk: { body: 'husk', crest: 'crack', tone: '#b0663f', trim: '#4a2412' },
  lurker: { body: 'beast', crest: 'reed', tone: '#6f8a4a', trim: '#2c3a1a' },
  post: { body: 'post', crest: 'grave', tone: '#9c8a74', trim: '#3d3428' },
  hound: { body: 'beast', crest: 'fang', tone: '#a8c4cc', trim: '#3a545c' },
  priest: { body: 'robed', crest: 'salt', tone: '#e6dcc0', trim: '#6b6048' },
  guard: { body: 'wide', crest: 'shield', tone: '#b5834f', trim: '#3f2814' },
  cutter: { body: 'human', crest: 'blade', tone: '#d98a6a', trim: '#5c2818' },
  keeper: { body: 'wide', crest: 'tent', tone: '#b85c4a', trim: '#4a1a12' },
  whip: { body: 'human', crest: 'whip', tone: '#c39a6b', trim: '#4f3418' },
  slicer: { body: 'foeSpear', crest: 'blade', tone: '#a86a44', trim: '#3d2010' },
  cloud: { body: 'wisp', crest: 'dust', tone: '#e6c9a0', trim: '#8a6a40' },
  shard: { body: 'shard', crest: 'spark', tone: '#cfe6ee', trim: '#4a6a78' },
  howler: { body: 'beast', crest: 'howl', tone: '#7a6a5a', trim: '#2c241c' },
  hammer: { body: 'wide', crest: 'hammer', tone: '#d9a24a', trim: '#5c3612' },
  shover: { body: 'foeSpear', crest: 'salt', tone: '#e6dcc0', trim: '#6b6048' },
  mirror: { body: 'shard', crest: 'mirror', tone: '#d8e2ea', trim: '#4a5a6a' },
  caller: { body: 'robed', crest: 'grave', tone: '#8a7a6a', trim: '#332a20' },
  warden: { body: 'wide', crest: 'grave', tone: '#8d8377', trim: '#332c24' },
  herald: { body: 'robed', crest: 'sun', tone: '#f2c14e', trim: '#7a4a10' },
  scribe: { body: 'robed', crest: 'quill', tone: '#7a6a8a', trim: '#2c2438' },
  saint: { body: 'robed', crest: 'mirror', tone: '#e2ecf2', trim: '#5a6a7a' },
  colossus: { body: 'wide', crest: 'salt', tone: '#efe8d8', trim: '#7a7058' },

  // Bosses: bigger, crowned.
  warden_boss: { body: 'boss', crest: 'sun', tone: '#e9a23b', trim: '#4a2a08' },
  glassking: { body: 'boss', crest: 'mirror', tone: '#cfe6ee', trim: '#3a5a6a' },
  saltmother: { body: 'boss', crest: 'salt', tone: '#efe8d8', trim: '#6a6048' },
  embercrown: { body: 'boss', crest: 'flame', tone: '#e8794c', trim: '#5a1c08' },
  gravehour: { body: 'boss', crest: 'grave', tone: '#8a7a6a', trim: '#2a2218' },
  mirrorlord: { body: 'boss', crest: 'mirror', tone: '#d8e2ea', trim: '#3a4a5a' },
  duskqueen: { body: 'boss', crest: 'veil', tone: '#7a6a8a', trim: '#241c30' },
  terracer: { body: 'boss', crest: 'hammer', tone: '#b5834f', trim: '#3f2814' },
  ledgerkeeper: { body: 'boss', crest: 'quill', tone: '#d9a24a', trim: '#4a3010' },
  zenith: { body: 'boss', crest: 'sun', tone: '#f6d06a', trim: '#6a3a08' },
};

// Elliptical shadow under a figure, then the figure's own body.
export function drawUnit(ctx, shapeId, x, y, size, opts = {}) {
  const s = SHAPES[shapeId] ?? SHAPES.spearman;
  const boss = s.body === 'boss' || opts.boss;
  const k = size * (boss ? 1.22 : 1);
  ctx.save();
  ctx.translate(x, y);

  // Ground shadow: an ellipse, offset away from the sun's side.
  ctx.fillStyle = 'rgba(60, 32, 8, 0.28)';
  ctx.beginPath();
  ctx.ellipse(k * 0.22, k * 0.02, k * 0.40, k * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Team ring on the ground: warm for allies, dark for foes.
  ctx.lineWidth = Math.max(1.5, k * 0.035);
  ctx.strokeStyle = opts.active ? '#fff6d0' : opts.side === 'ally' ? '#3f6b3a' : '#5a2418';
  ctx.beginPath();
  ctx.ellipse(0, 0, k * 0.34, k * 0.12, 0, 0, Math.PI * 2);
  ctx.stroke();

  const skin = '#e0a878';
  const tone = s.tone;
  const trim = s.trim;

  if (s.body === 'human' || s.body === 'robed' || s.body === 'wide' || s.body === 'boss') {
    const wide = s.body === 'wide' ? 1.22 : s.body === 'boss' ? 1.35 : 1;
    const robed = s.body === 'robed';
    // Legs (or a robe hem).
    if (robed) {
      ctx.fillStyle = trim;
      ctx.beginPath();
      ctx.moveTo(-k * 0.20 * wide, 0);
      ctx.lineTo(k * 0.20 * wide, 0);
      ctx.lineTo(k * 0.12 * wide, -k * 0.42);
      ctx.lineTo(-k * 0.12 * wide, -k * 0.42);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = trim;
      ctx.fillRect(-k * 0.13 * wide, -k * 0.32, k * 0.10 * wide, k * 0.32);
      ctx.fillRect(k * 0.03 * wide, -k * 0.32, k * 0.10 * wide, k * 0.32);
    }
    // Torso.
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.roundRect(-k * 0.19 * wide, -k * 0.72, k * 0.38 * wide, k * 0.42, k * 0.07);
    ctx.fill();
    ctx.strokeStyle = trim;
    ctx.lineWidth = Math.max(1, k * 0.02);
    ctx.stroke();
    // Shoulder plate.
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.ellipse(-k * 0.20 * wide, -k * 0.66, k * 0.09, k * 0.06, 0, 0, Math.PI * 2);
    ctx.ellipse(k * 0.20 * wide, -k * 0.66, k * 0.09, k * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head and a sunlit face.
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, -k * 0.84, k * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(-k * 0.04, -k * 0.88, k * 0.06, 0, Math.PI * 2);
    ctx.fill();
    if (boss) {
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 4;
        ctx.lineTo(Math.cos(a) * k * 0.20, -k * 0.96 + Math.sin(a) * k * 0.20);
        ctx.lineTo(Math.cos(a + 0.2) * k * 0.10, -k * 0.96 + Math.sin(a + 0.2) * k * 0.10);
      }
      ctx.closePath();
      ctx.fill();
    }
    drawCrest(ctx, s.crest, k, tone, trim, -k * 0.5, wide);
  } else if (s.body === 'beast') {
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.ellipse(0, -k * 0.26, k * 0.36, k * 0.20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = trim;
    ctx.lineWidth = Math.max(1, k * 0.02);
    ctx.stroke();
    // Four legs.
    ctx.fillStyle = trim;
    for (const dx of [-0.22, -0.08, 0.10, 0.24]) ctx.fillRect(k * dx, -k * 0.18, k * 0.06, k * 0.18);
    // Head, forward.
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.arc(k * 0.34, -k * 0.36, k * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a1a10';
    ctx.beginPath();
    ctx.arc(k * 0.38, -k * 0.40, k * 0.025, 0, Math.PI * 2);
    ctx.fill();
    // Tail or stinger.
    ctx.strokeStyle = trim;
    ctx.lineWidth = Math.max(1.5, k * 0.035);
    ctx.beginPath();
    ctx.moveTo(-k * 0.34, -k * 0.30);
    ctx.quadraticCurveTo(-k * 0.50, -k * 0.60, -k * 0.30, -k * 0.68);
    ctx.stroke();
    drawCrest(ctx, s.crest, k, tone, trim, -k * 0.3, 1);
  } else if (s.body === 'wisp') {
    const g = ctx.createRadialGradient(0, -k * 0.4, k * 0.02, 0, -k * 0.4, k * 0.32);
    g.addColorStop(0, '#fffbe0');
    g.addColorStop(0.5, tone);
    g.addColorStop(1, 'rgba(246, 231, 168, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -k * 0.4, k * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = trim;
    for (const a of [-0.5, 0.2, 0.9]) {
      ctx.beginPath();
      ctx.arc(Math.cos(a) * k * 0.18, -k * 0.4 + Math.sin(a) * k * 0.18, k * 0.03, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (s.body === 'bird') {
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.ellipse(0, -k * 0.32, k * 0.18, k * 0.30, -0.2, 0, Math.PI * 2);
    ctx.fill();
    // Wings.
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.moveTo(-k * 0.12, -k * 0.42);
    ctx.lineTo(-k * 0.46, -k * 0.56);
    ctx.lineTo(-k * 0.12, -k * 0.20);
    ctx.closePath();
    ctx.moveTo(k * 0.12, -k * 0.42);
    ctx.lineTo(k * 0.46, -k * 0.56);
    ctx.lineTo(k * 0.12, -k * 0.20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2d06a';
    ctx.beginPath();
    ctx.moveTo(k * 0.14, -k * 0.56);
    ctx.lineTo(k * 0.30, -k * 0.50);
    ctx.lineTo(k * 0.14, -k * 0.46);
    ctx.closePath();
    ctx.fill();
  } else if (s.body === 'husk' || s.body === 'shard' || s.body === 'post') {
    const w = s.body === 'post' ? 0.16 : 0.30;
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.moveTo(-k * w, 0);
    ctx.lineTo(k * w, 0);
    ctx.lineTo(k * w * 0.7, -k * 0.7);
    ctx.lineTo(-k * w * 0.7, -k * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = trim;
    ctx.lineWidth = Math.max(1, k * 0.02);
    ctx.stroke();
    if (s.body === 'husk') {
      ctx.strokeStyle = trim;
      ctx.beginPath();
      ctx.moveTo(-k * 0.1, -k * 0.1);
      ctx.lineTo(k * 0.08, -k * 0.34);
      ctx.lineTo(-k * 0.06, -k * 0.52);
      ctx.stroke();
    }
    if (s.body === 'shard') {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.moveTo(-k * 0.05, -k * 0.62);
      ctx.lineTo(k * 0.16, -k * 0.40);
      ctx.lineTo(-k * 0.02, -k * 0.30);
      ctx.closePath();
      ctx.fill();
    }
    if (s.body === 'post') {
      ctx.fillStyle = trim;
      ctx.fillRect(-k * 0.26, -k * 0.56, k * 0.52, k * 0.06);
    }
    drawCrest(ctx, s.crest, k, tone, trim, -k * 0.62, 1);
  } else {
    // foeSpear: a lean raider with a spear.
    ctx.fillStyle = trim;
    ctx.fillRect(-k * 0.10, -k * 0.30, k * 0.07, k * 0.30);
    ctx.fillRect(k * 0.03, -k * 0.30, k * 0.07, k * 0.30);
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.roundRect(-k * 0.16, -k * 0.66, k * 0.32, k * 0.38, k * 0.06);
    ctx.fill();
    ctx.fillStyle = '#d0a070';
    ctx.beginPath();
    ctx.arc(0, -k * 0.78, k * 0.11, 0, Math.PI * 2);
    ctx.fill();
    drawCrest(ctx, s.crest, k, tone, trim, -k * 0.4, 1);
  }

  // The HIT/turn ring for the active unit.
  if (opts.active) {
    ctx.strokeStyle = '#fffbe8';
    ctx.lineWidth = Math.max(1.5, k * 0.03);
    ctx.beginPath();
    ctx.ellipse(0, 0, k * 0.44, k * 0.16, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCrest(ctx, crest, k, tone, trim, y, wide) {
  ctx.save();
  ctx.translate(wide > 1 ? k * 0.24 : k * 0.20, y);
  ctx.lineWidth = Math.max(1.5, k * 0.035);
  ctx.strokeStyle = trim;
  ctx.fillStyle = tone;
  switch (crest) {
    case 'blade':
      ctx.beginPath();
      ctx.moveTo(0, k * 0.30);
      ctx.lineTo(k * 0.10, -k * 0.30);
      ctx.lineTo(0, -k * 0.40);
      ctx.lineTo(-k * 0.06, -k * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'hood':
      ctx.fillStyle = trim;
      ctx.beginPath();
      ctx.arc(0, 0, k * 0.14, Math.PI, Math.PI * 2);
      ctx.fill();
      break;
    case 'lantern':
      ctx.fillRect(-k * 0.08, -k * 0.18, k * 0.16, k * 0.22);
      ctx.strokeRect(-k * 0.08, -k * 0.18, k * 0.16, k * 0.22);
      ctx.fillStyle = '#ffe9a0';
      ctx.beginPath();
      ctx.arc(0, -k * 0.06, k * 0.05, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'veil':
      ctx.beginPath();
      ctx.moveTo(-k * 0.16, -k * 0.10);
      ctx.quadraticCurveTo(0, k * 0.14, k * 0.16, -k * 0.10);
      ctx.stroke();
      break;
    case 'horn':
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(k * 0.22, -k * 0.20, k * 0.10, -k * 0.34);
      ctx.stroke();
      break;
    case 'shield':
      ctx.beginPath();
      ctx.moveTo(0, -k * 0.16);
      ctx.lineTo(k * 0.14, -k * 0.08);
      ctx.lineTo(k * 0.10, k * 0.14);
      ctx.lineTo(0, k * 0.22);
      ctx.lineTo(-k * 0.10, k * 0.14);
      ctx.lineTo(-k * 0.14, -k * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'bow':
      ctx.beginPath();
      ctx.arc(0, 0, k * 0.18, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -k * 0.18);
      ctx.lineTo(0, k * 0.18);
      ctx.stroke();
      break;
    case 'staff':
      ctx.beginPath();
      ctx.moveTo(0, k * 0.22);
      ctx.lineTo(0, -k * 0.30);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -k * 0.34, k * 0.06, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'sun':
      ctx.fillStyle = '#ffd76a';
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * k * 0.08, Math.sin(a) * k * 0.08);
        ctx.lineTo(Math.cos(a) * k * 0.20, Math.sin(a) * k * 0.20);
        ctx.lineTo(Math.cos(a + 0.25) * k * 0.10, Math.sin(a + 0.25) * k * 0.10);
        ctx.closePath();
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, k * 0.09, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'flame':
      ctx.beginPath();
      ctx.moveTo(0, k * 0.18);
      ctx.quadraticCurveTo(k * 0.16, -k * 0.02, 0, -k * 0.30);
      ctx.quadraticCurveTo(-k * 0.16, -k * 0.02, 0, k * 0.18);
      ctx.fill();
      break;
    case 'leaf':
      ctx.beginPath();
      ctx.ellipse(0, 0, k * 0.08, k * 0.20, 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    case 'mirror':
      ctx.beginPath();
      ctx.moveTo(0, -k * 0.20);
      ctx.lineTo(k * 0.10, 0);
      ctx.lineTo(0, k * 0.20);
      ctx.lineTo(-k * 0.10, 0);
      ctx.closePath();
      ctx.fillStyle = '#eaf4fa';
      ctx.fill();
      ctx.stroke();
      break;
    case 'salt':
      ctx.fillStyle = '#fbf6ea';
      for (const [dx, dy] of [[0, -0.12], [-0.1, 0.06], [0.1, 0.06]]) {
        ctx.beginPath();
        ctx.moveTo(k * dx, k * dy - k * 0.06);
        ctx.lineTo(k * dx + k * 0.06, k * dy + k * 0.04);
        ctx.lineTo(k * dx - k * 0.06, k * dy + k * 0.04);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      break;
    case 'banner':
      ctx.fillRect(-k * 0.02, -k * 0.30, k * 0.04, k * 0.52);
      ctx.beginPath();
      ctx.moveTo(k * 0.02, -k * 0.30);
      ctx.lineTo(k * 0.22, -k * 0.22);
      ctx.lineTo(k * 0.02, -k * 0.12);
      ctx.closePath();
      ctx.fill();
      break;
    case 'spear':
      ctx.beginPath();
      ctx.moveTo(0, k * 0.32);
      ctx.lineTo(0, -k * 0.34);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-k * 0.05, -k * 0.22);
      ctx.lineTo(0, -k * 0.40);
      ctx.lineTo(k * 0.05, -k * 0.22);
      ctx.closePath();
      ctx.fill();
      break;
    case 'sting':
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(k * 0.10, -k * 0.16, -k * 0.02, -k * 0.26);
      ctx.stroke();
      ctx.fillStyle = '#3a2a1a';
      ctx.beginPath();
      ctx.arc(-k * 0.02, -k * 0.28, k * 0.04, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'sling':
      ctx.beginPath();
      ctx.arc(0, 0, k * 0.14, 0.4, Math.PI - 0.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-k * 0.10, k * 0.10);
      ctx.lineTo(k * 0.10, k * 0.10);
      ctx.stroke();
      break;
    case 'spark':
      ctx.fillStyle = '#fff3b0';
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * k * 0.16, Math.sin(a) * k * 0.16);
        ctx.lineWidth = Math.max(1, k * 0.025);
        ctx.stroke();
      }
      break;
    case 'beak':
      ctx.fillStyle = '#f2d06a';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(k * 0.16, k * 0.04);
      ctx.lineTo(0, k * 0.08);
      ctx.closePath();
      ctx.fill();
      break;
    case 'crack':
      ctx.beginPath();
      ctx.moveTo(-k * 0.12, -k * 0.12);
      ctx.lineTo(0, 0);
      ctx.lineTo(-k * 0.06, k * 0.14);
      ctx.lineTo(k * 0.08, k * 0.10);
      ctx.stroke();
      break;
    case 'reed':
      for (const dx of [-0.06, 0, 0.06]) {
        ctx.beginPath();
        ctx.moveTo(k * dx, k * 0.16);
        ctx.quadraticCurveTo(k * (dx + 0.05), -k * 0.10, k * dx, -k * 0.26);
        ctx.stroke();
      }
      break;
    case 'grave':
      ctx.fillStyle = trim;
      ctx.fillRect(-k * 0.10, -k * 0.12, k * 0.20, k * 0.06);
      ctx.fillRect(-k * 0.02, -k * 0.22, k * 0.04, k * 0.26);
      break;
    case 'fang':
      ctx.fillStyle = '#f2efe6';
      ctx.beginPath();
      ctx.moveTo(-k * 0.05, 0);
      ctx.lineTo(0, k * 0.14);
      ctx.lineTo(k * 0.05, 0);
      ctx.closePath();
      ctx.fill();
      break;
    case 'tent':
      ctx.beginPath();
      ctx.moveTo(-k * 0.16, k * 0.06);
      ctx.lineTo(0, -k * 0.16);
      ctx.lineTo(k * 0.16, k * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'whip':
      ctx.beginPath();
      ctx.moveTo(0, k * 0.16);
      ctx.quadraticCurveTo(k * 0.20, 0, k * 0.10, -k * 0.24);
      ctx.stroke();
      break;
    case 'dust':
      ctx.fillStyle = 'rgba(120, 90, 50, 0.5)';
      for (const a of [0, 2, 4]) {
        ctx.beginPath();
        ctx.arc(Math.cos(a) * k * 0.10, Math.sin(a) * k * 0.06, k * 0.06, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'howl':
      ctx.beginPath();
      ctx.arc(0, 0, k * 0.12, -0.5, 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, k * 0.20, -0.5, 0.5);
      ctx.stroke();
      break;
    case 'hammer':
      ctx.fillRect(-k * 0.02, -k * 0.10, k * 0.04, k * 0.30);
      ctx.fillRect(-k * 0.12, -k * 0.18, k * 0.24, k * 0.10);
      ctx.strokeRect(-k * 0.12, -k * 0.18, k * 0.24, k * 0.10);
      break;
    case 'quill':
      ctx.beginPath();
      ctx.moveTo(-k * 0.10, k * 0.16);
      ctx.quadraticCurveTo(k * 0.10, 0, k * 0.04, -k * 0.26);
      ctx.stroke();
      break;
    default:
      ctx.beginPath();
      ctx.arc(0, 0, k * 0.08, 0, Math.PI * 2);
      ctx.fill();
  }
  ctx.restore();
}

export function shapeOf(unit) {
  return unit.glyph;
}

// Every glyph the content tables name, for a check that no unit falls back to a default figure.
export const GLYPHS = Object.keys(SHAPES);
