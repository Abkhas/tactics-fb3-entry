// Every piece of content in SUNSHADE LEDGER as plain tables, so a count is a table's length and
// nothing is hidden in code: the classes you draft, their skills, relics, runes, foes, bosses,
// maps, terrains, edicts, medals, acts and difficulties. Counts: 14 classes, 63 skills, 36
// relics, 28 runes, 28 foes, 10 bosses, 24 maps, 18 terrains, 24 edicts, 20 medals, 3 acts,
// 6 difficulties.

// ---- terrain: what a hex of the board is made of -------------------------------------------
// cost: movement points a unit spends to enter; cover: extra HIT defence a unit standing there
// gets; height: terrace level; morale: change at end of turn for standing in the sun here;
// block: units cannot enter.
export const TERRAINS = [
  { id: 'sand', name: 'Open Sand', cost: 1, cover: 0, height: 0, morale: -1, block: false, tint: '#e8c383' },
  { id: 'dune', name: 'Dune', cost: 2, cover: 1, height: 1, morale: -1, block: false, tint: '#dcb06c' },
  { id: 'clay', name: 'Clay Pan', cost: 1, cover: 0, height: 0, morale: -2, block: false, tint: '#d9a069' },
  { id: 'terrace', name: 'Terrace Wall', cost: 2, cover: 2, height: 2, morale: -1, block: false, tint: '#c98d55' },
  { id: 'palm', name: 'Palm Grove', cost: 2, cover: 1, height: 1, morale: 0, block: false, tint: '#8fae5a' },
  { id: 'shrub', name: 'Salt Shrub', cost: 1, cover: 1, height: 0, morale: -1, block: false, tint: '#a8a45e' },
  { id: 'stone', name: 'Standing Stone', cost: 0, cover: 0, height: 1, morale: 0, block: true, tint: '#8d8377' },
  { id: 'pool', name: 'Oasis Pool', cost: 2, cover: 0, height: 0, morale: 1, block: false, tint: '#5fb3c7' },
  { id: 'crack', name: 'Dry Crack', cost: 1, cover: 0, height: 0, morale: -1, block: false, tint: '#c39a6b' },
  { id: 'ridge', name: 'Ridge', cost: 2, cover: 1, height: 2, morale: -1, block: false, tint: '#b5834f' },
  { id: 'salt', name: 'Salt Flat', cost: 1, cover: 0, height: 0, morale: -1, block: false, tint: '#efe3c8' },
  { id: 'reed', name: 'Reed Bank', cost: 1, cover: 1, height: 0, morale: 0, block: false, tint: '#7fa66a' },
  { id: 'brick', name: 'Brick Walk', cost: 1, cover: 0, height: 1, morale: -1, block: false, tint: '#cf9a6a' },
  { id: 'altar', name: 'Sun Altar', cost: 2, cover: 0, height: 1, morale: 1, block: false, tint: '#f2c14e' },
  { id: 'grave', name: 'Grave Posts', cost: 2, cover: 1, height: 0, morale: -1, block: false, tint: '#9c8a74' },
  { id: 'glass', name: 'Glass Sand', cost: 2, cover: 2, height: 0, morale: -2, block: false, tint: '#e6c9a0' },
  { id: 'tent', name: 'Camp Tent', cost: 0, cover: 0, height: 1, morale: 0, block: true, tint: '#b85c4a' },
  { id: 'ledge', name: 'Ledge', cost: 2, cover: 2, height: 2, morale: -1, block: false, tint: '#a87346' },
];

export const TERRAIN = Object.fromEntries(TERRAINS.map((t) => [t.id, t]));

// ---- classes: the units you draft ----------------------------------------------------------
// hp, mp (morale pool), mv (move), rng (range), atk, arm (armour); skills are skill ids.
export const CLASSES = [
  { id: 'sunblade', name: 'Sunblade', role: 'melee striker', hp: 26, mv: 4, rng: 1, atk: 7, arm: 2, skills: ['cleave', 'sunstep', 'brand'] },
  { id: 'shadestalker', name: 'Shadestalker', role: 'shadow assassin', hp: 20, mv: 5, rng: 1, atk: 8, arm: 1, skills: ['shadeblade', 'vanish', 'lunge'] },
  { id: 'lantern', name: 'Lantern Bearer', role: 'support', hp: 22, mv: 4, rng: 2, atk: 5, arm: 2, skills: ['warmlight', 'mend', 'flare'] },
  { id: 'mirage', name: 'Mirage', role: 'skirmisher', hp: 21, mv: 5, rng: 3, atk: 6, arm: 1, skills: ['heatwave', 'blink', 'dazzle'] },
  { id: 'stonepriest', name: 'Stone Priest', role: 'anchor', hp: 30, mv: 3, rng: 1, atk: 6, arm: 3, skills: ['stonewall', 'sunrise', 'quake'] },
  { id: 'caravan', name: 'Caravan Guard', role: 'bodyguard', hp: 28, mv: 4, rng: 1, atk: 6, arm: 3, skills: ['shieldbash', 'brace', 'taunt'] },
  { id: 'glassarcher', name: 'Glass Archer', role: 'ranged', hp: 18, mv: 4, rng: 4, atk: 8, arm: 1, skills: ['glassshot', 'pierce', 'mark', 'sunlance'] },
  { id: 'dunecaller', name: 'Dune Caller', role: 'controller', hp: 23, mv: 4, rng: 3, atk: 5, arm: 2, skills: ['sandveil', 'gust', 'sinkhole'] },
  { id: 'noonknight', name: 'Noon Knight', role: 'heavy striker', hp: 32, mv: 3, rng: 1, atk: 9, arm: 3, skills: ['sunder', 'bulwark', 'lunge'] },
  { id: 'emberwright', name: 'Emberwright', role: 'burner', hp: 24, mv: 4, rng: 2, atk: 7, arm: 2, skills: ['flare', 'heatwave', 'brand', 'ember'] },
  { id: 'reedwake', name: 'Reed Wake', role: 'healer', hp: 22, mv: 5, rng: 2, atk: 5, arm: 1, skills: ['mend', 'gust', 'warmlight', 'mendwake'] },
  { id: 'mirrorpriest', name: 'Mirror Priest', role: 'reflector', hp: 24, mv: 4, rng: 2, atk: 6, arm: 2, skills: ['dazzle', 'brace', 'sunrise', 'mirror'] },
  { id: 'saltwarden', name: 'Salt Warden', role: 'zoner', hp: 27, mv: 3, rng: 2, atk: 7, arm: 2, skills: ['sinkhole', 'stonewall', 'mark', 'zone'] },
  { id: 'daybreak', name: 'Daybreak', role: 'captain', hp: 25, mv: 4, rng: 2, atk: 7, arm: 2, skills: ['sunrise', 'taunt', 'cleave', 'dawn'] },
];

// ---- skills: 4 per class would be 56; each class names the ids it has -----------------------
// kind: strike (damage), hex (area), buff, heal, move, summon. cost: AP; morale: morale spent.
// hit: base hit; sun: hit added in sun or shade ('sun' | 'shade' | null).
export const SKILLS = [
  { id: 'cleave', name: 'Cleave', kind: 'strike', cost: 2, morale: 0, hit: 82, dmg: 9, rng: 1, sun: 'sun', text: '+1 damage per adjacent foe.' },
  { id: 'sunstep', name: 'Sunstep', kind: 'move', cost: 1, morale: 0, hit: 0, dmg: 0, rng: 0, sun: 'sun', text: 'Step to any shaded hex 3 away.' },
  { id: 'brand', name: 'Brand', kind: 'strike', cost: 2, morale: 0, hit: 80, dmg: 7, rng: 2, sun: null, text: 'Marks the foe: +10 HIT against it.' },
  { id: 'shadeblade', name: 'Shadeblade', kind: 'strike', cost: 2, morale: 0, hit: 78, dmg: 10, rng: 1, sun: 'shade', text: '+20 HIT from shade.' },
  { id: 'vanish', name: 'Vanish', kind: 'buff', cost: 1, morale: 0, hit: 0, dmg: 0, rng: 0, sun: 'shade', text: 'Untargetable until your next turn.' },
  { id: 'lunge', name: 'Lunge', kind: 'move', cost: 2, morale: 0, hit: 86, dmg: 6, rng: 2, sun: null, text: 'Close in and strike.' },
  { id: 'warmlight', name: 'Warm Light', kind: 'buff', cost: 1, morale: 0, hit: 0, dmg: 0, rng: 3, sun: 'shade', text: 'Ally in shade: +8 morale.' },
  { id: 'mend', name: 'Mend', kind: 'heal', cost: 2, morale: 0, hit: 100, dmg: -8, rng: 2, sun: 'shade', text: 'Heals 8 in shade, 5 in sun.' },
  { id: 'flare', name: 'Flare', kind: 'hex', cost: 2, morale: 1, hit: 88, dmg: 6, rng: 3, sun: 'sun', text: 'Lights a 1-radius area.' },
  { id: 'heatwave', name: 'Heat Wave', kind: 'hex', cost: 2, morale: 0, hit: 84, dmg: 7, rng: 3, sun: 'sun', text: 'Burns every enemy in the ring.' },
  { id: 'blink', name: 'Blink', kind: 'move', cost: 1, morale: 1, hit: 0, dmg: 0, rng: 4, sun: null, text: 'Shift to any hex 4 away.' },
  { id: 'dazzle', name: 'Dazzle', kind: 'hex', cost: 1, morale: 0, hit: 0, dmg: 0, rng: 3, sun: 'sun', text: 'Foe loses its next turn.' },
  { id: 'stonewall', name: 'Stonewall', kind: 'buff', cost: 1, morale: 0, hit: 0, dmg: 0, rng: 1, sun: null, text: '+4 armour this round.' },
  { id: 'sunrise', name: 'Sunrise', kind: 'heal', cost: 3, morale: 2, hit: 100, dmg: -10, rng: 3, sun: 'sun', text: 'All allies in sun heal 10.' },
  { id: 'quake', name: 'Quake', kind: 'hex', cost: 3, morale: 1, hit: 76, dmg: 11, rng: 1, sun: null, text: 'Shakes the ring around you.' },
  { id: 'shieldbash', name: 'Shield Bash', kind: 'strike', cost: 2, morale: 0, hit: 84, dmg: 7, rng: 1, sun: null, text: 'Stuns a foe at 4 or less.' },
  { id: 'brace', name: 'Brace', kind: 'buff', cost: 1, morale: 0, hit: 0, dmg: 0, rng: 0, sun: null, text: '+3 armour, +5 HIT.' },
  { id: 'taunt', name: 'Taunt', kind: 'buff', cost: 1, morale: 0, hit: 100, dmg: 0, rng: 3, sun: null, text: 'Foe must attack you.' },
  { id: 'glassshot', name: 'Glass Shot', kind: 'strike', cost: 2, morale: 0, hit: 80, dmg: 9, rng: 4, sun: 'sun', text: '+15 HIT at range 4.' },
  { id: 'pierce', name: 'Pierce', kind: 'strike', cost: 2, morale: 1, hit: 74, dmg: 12, rng: 3, sun: null, text: 'Ignores armour.' },
  { id: 'mark', name: 'Mark', kind: 'strike', cost: 1, morale: 0, hit: 90, dmg: 4, rng: 4, sun: 'shade', text: 'Foe takes +3 from all hits.' },
  { id: 'sandveil', name: 'Sand Veil', kind: 'buff', cost: 1, morale: 0, hit: 0, dmg: 0, rng: 2, sun: 'shade', text: 'Ally counts as in shade.' },
  { id: 'gust', name: 'Gust', kind: 'move', cost: 1, morale: 0, hit: 100, dmg: 0, rng: 3, sun: null, text: 'Pushes a foe 2 hexes.' },
  { id: 'sinkhole', name: 'Sinkhole', kind: 'hex', cost: 2, morale: 1, hit: 82, dmg: 8, rng: 3, sun: null, text: 'Foe falls 1 terrace.' },
  { id: 'sunder', name: 'Sunder', kind: 'strike', cost: 3, morale: 1, hit: 78, dmg: 14, rng: 1, sun: 'sun', text: 'Breaks armour for good.' },
  { id: 'bulwark', name: 'Bulwark', kind: 'buff', cost: 2, morale: 0, hit: 0, dmg: 0, rng: 0, sun: null, text: '+6 armour, cannot move.' },
  { id: 'ember', name: 'Ember', kind: 'strike', cost: 1, morale: 0, hit: 86, dmg: 5, rng: 2, sun: 'sun', text: 'Burns for 2 a round.' },
  { id: 'mendwake', name: 'Mend Wake', kind: 'heal', cost: 1, morale: 0, hit: 100, dmg: -6, rng: 3, sun: 'shade', text: 'Heals 6 and clears burns.' },
  { id: 'mirror', name: 'Mirror', kind: 'buff', cost: 2, morale: 1, hit: 0, dmg: 0, rng: 2, sun: 'sun', text: 'Reflects the next hit.' },
  { id: 'zone', name: 'Zone', kind: 'hex', cost: 2, morale: 0, hit: 78, dmg: 6, rng: 2, sun: null, text: 'Difficult ground in a ring.' },
  { id: 'dawn', name: 'Dawn', kind: 'buff', cost: 2, morale: 0, hit: 0, dmg: 0, rng: 4, sun: 'sun', text: 'Allies +3 damage.' },
  { id: 'sunlance', name: 'Sun Lance', kind: 'strike', cost: 2, morale: 0, hit: 84, dmg: 8, rng: 3, sun: 'sun', text: 'A lance of light, +1 per sun hex.' },

  // Foe skills.
  { id: 'spearthrust', name: 'Spear Thrust', kind: 'strike', cost: 2, morale: 0, hit: 80, dmg: 7, rng: 1, sun: null, text: 'A plain thrust.' },
  { id: 'sandslash', name: 'Sand Slash', kind: 'strike', cost: 2, morale: 0, hit: 78, dmg: 8, rng: 1, sun: 'sun', text: 'Slash in the sun.' },
  { id: 'scorpionsting', name: 'Scorpion Sting', kind: 'strike', cost: 1, morale: 0, hit: 84, dmg: 5, rng: 1, sun: null, text: 'Poison on 6+.' },
  { id: 'stonesling', name: 'Stone Sling', kind: 'strike', cost: 2, morale: 0, hit: 76, dmg: 6, rng: 3, sun: null, text: 'A flung stone.' },
  { id: 'dustcloud', name: 'Dust Cloud', kind: 'hex', cost: 2, morale: 0, hit: 70, dmg: 4, rng: 2, sun: null, text: 'Blinds a ring.' },
  { id: 'mirrorshard', name: 'Mirror Shard', kind: 'strike', cost: 2, morale: 0, hit: 82, dmg: 7, rng: 2, sun: 'sun', text: 'A shard of glass.' },
  { id: 'howl', name: 'Howl', kind: 'buff', cost: 1, morale: 0, hit: 0, dmg: 0, rng: 4, sun: null, text: 'Foes +2 damage.' },
  { id: 'glassbite', name: 'Glass Bite', kind: 'strike', cost: 2, morale: 0, hit: 80, dmg: 9, rng: 1, sun: null, text: 'Bites with glass teeth.' },
  { id: 'sunhammer', name: 'Sun Hammer', kind: 'strike', cost: 3, morale: 0, hit: 74, dmg: 12, rng: 2, sun: 'sun', text: 'A hammer of noon.' },
  { id: 'vulturedive', name: 'Vulture Dive', kind: 'move', cost: 2, morale: 0, hit: 82, dmg: 6, rng: 4, sun: null, text: 'Dives from afar.' },
  { id: 'brickthrow', name: 'Brick Throw', kind: 'strike', cost: 2, morale: 0, hit: 78, dmg: 7, rng: 2, sun: null, text: 'Throws a brick.' },
  { id: 'wispburn', name: 'Wisp Burn', kind: 'strike', cost: 1, morale: 0, hit: 86, dmg: 5, rng: 2, sun: 'shade', text: 'Burns in shade.' },
  { id: 'saltshove', name: 'Salt Shove', kind: 'move', cost: 1, morale: 0, hit: 84, dmg: 3, rng: 1, sun: null, text: 'Shoves and stings.' },
  { id: 'miragecut', name: 'Mirage Cut', kind: 'strike', cost: 2, morale: 0, hit: 80, dmg: 8, rng: 2, sun: 'sun', text: 'A cut from nowhere.' },
  { id: 'crackwhip', name: 'Crack Whip', kind: 'strike', cost: 2, morale: 0, hit: 78, dmg: 8, rng: 2, sun: null, text: 'A whip of dry earth.' },
  { id: 'reedlash', name: 'Reed Lash', kind: 'strike', cost: 1, morale: 0, hit: 82, dmg: 6, rng: 1, sun: 'shade', text: 'A lash from the reeds.' },
  { id: 'altarglow', name: 'Altar Glow', kind: 'heal', cost: 2, morale: 0, hit: 100, dmg: -7, rng: 3, sun: 'sun', text: 'Heals its own kin.' },
  { id: 'gravecall', name: 'Grave Call', kind: 'summon', cost: 2, morale: 0, hit: 0, dmg: 0, rng: 2, sun: 'shade', text: 'Calls a grave wisp.' },
  { id: 'glassshatter', name: 'Glass Shatter', kind: 'hex', cost: 2, morale: 0, hit: 76, dmg: 8, rng: 3, sun: 'sun', text: 'Shatters glass.' },
  { id: 'tentguard', name: 'Tent Guard', kind: 'buff', cost: 1, morale: 0, hit: 0, dmg: 0, rng: 3, sun: null, text: 'Guards the camp.' },
  { id: 'ledgestrike', name: 'Ledge Strike', kind: 'strike', cost: 2, morale: 0, hit: 80, dmg: 9, rng: 1, sun: null, text: 'Strikes from the ledge.' },

  // Boss skills.
  { id: 'sunbeamslam', name: 'Sunbeam Slam', kind: 'hex', cost: 3, morale: 0, hit: 92, dmg: 14, rng: 3, sun: 'sun', text: 'Telegraphed 2 rounds early: a beam at the marked hexes.' },
  { id: 'noonmantle', name: 'Noon Mantle', kind: 'buff', cost: 1, morale: 0, hit: 0, dmg: 0, rng: 0, sun: 'sun', text: 'The Warden gains armour in the sun.' },
  { id: 'glare', name: 'Glare', kind: 'hex', cost: 2, morale: 0, hit: 74, dmg: 6, rng: 4, sun: 'sun', text: 'A glare that burns morale.' },
  { id: 'terracefall', name: 'Terrace Fall', kind: 'hex', cost: 3, morale: 0, hit: 80, dmg: 12, rng: 2, sun: null, text: 'Falls a terrace onto you.' },
  { id: 'embercrown', name: 'Ember Crown', kind: 'buff', cost: 2, morale: 0, hit: 0, dmg: 0, rng: 0, sun: 'sun', text: 'Burns all who stand in sun.' },
  { id: 'saltveil', name: 'Salt Veil', kind: 'buff', cost: 1, morale: 0, hit: 0, dmg: 0, rng: 3, sun: 'shade', text: 'Hides in salt shade.' },
  { id: 'mirrorhall', name: 'Mirror Hall', kind: 'hex', cost: 2, morale: 0, hit: 78, dmg: 8, rng: 3, sun: 'sun', text: 'Mirrors make a hall of light.' },
  { id: 'gravehour', name: 'Grave Hour', kind: 'summon', cost: 2, morale: 0, hit: 0, dmg: 0, rng: 2, sun: 'shade', text: 'Raises two dust wisps.' },
  { id: 'glassjudgment', name: 'Glass Judgment', kind: 'hex', cost: 3, morale: 0, hit: 82, dmg: 13, rng: 4, sun: 'sun', text: 'Glass falls in a line.' },
  { id: 'duskclaim', name: 'Dusk Claim', kind: 'buff', cost: 3, morale: 0, hit: 0, dmg: 0, rng: 0, sun: 'shade', text: 'Claims the shade: all foes lose morale.' },
];

export const SKILL = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

// ---- relics: 36, drawn after a battle ------------------------------------------------------
export const RELICS = [
  { id: 'amberlens', name: 'Amber Lens', text: '+1 HIT per shade hex between you and the foe.' },
  { id: 'crackedmirror', name: 'Cracked Mirror', text: 'Once a battle, reflect a hit whole.' },
  { id: 'sunkey', name: 'Sun Key', text: '+1 morale at the start of each round.' },
  { id: 'shadecloak', name: 'Shade Cloak', text: 'In shade, +1 armour.' },
  { id: 'saltring', name: 'Salt Ring', text: 'Salt Flats cost 0 to enter.' },
  { id: 'reedflute', name: 'Reed Flute', text: 'Heals +3.' },
  { id: 'claytablet', name: 'Clay Tablet', text: 'Edicts cost 1 less morale.' },
  { id: 'brassastrolabe', name: 'Brass Astrolabe', text: 'The sun moves 1 hour slower.' },
  { id: 'glassdagger', name: 'Glass Dagger', text: '+2 damage from behind.' },
  { id: 'emberpot', name: 'Ember Pot', text: 'Burns last 1 round longer.' },
  { id: 'dunemap', name: 'Dune Map', text: 'You see the next map.' },
  { id: 'noonbell', name: 'Noon Bell', text: 'Boss telegraphs 3 rounds ahead.' },
  { id: 'gravecoin', name: 'Grave Coin', text: '+2 gold per foe.' },
  { id: 'poolstone', name: 'Pool Stone', text: 'Oasis Pool heals 2 a round.' },
  { id: 'tentribbon', name: 'Tent Ribbon', text: 'Camp drafts one more relic.' },
  { id: 'brickcharm', name: 'Brick Charm', text: 'Brick Walk +1 cover.' },
  { id: 'altarchip', name: 'Altar Chip', text: 'Sun Altars +2 morale.' },
  { id: 'ridgehook', name: 'Ridge Hook', text: 'Ridges cost 1 to enter.' },
  { id: 'ledgerpen', name: 'Ledger Pen', text: 'The HIT breakdown shows one more line.' },
  { id: 'cinderbead', name: 'Cinder Bead', text: 'Strikes +1 in sun.' },
  { id: 'mistbead', name: 'Mist Bead', text: 'Strikes +1 in shade.' },
  { id: 'vulturefeather', name: 'Vulture Feather', text: '+1 move.' },
  { id: 'scorpionplate', name: 'Scorpion Plate', text: 'Poison does 1 less.' },
  { id: 'wispjar', name: 'Wisp Jar', text: 'Summoned foes give 1 morale when killed.' },
  { id: 'mirrorshardrelic', name: 'Mirror Shard', text: 'Dazzle costs 0.' },
  { id: 'saltbrick', name: 'Salt Brick', text: 'Walls cost 1 less.' },
  { id: 'dawnbanner', name: 'Dawn Banner', text: 'Allies start +2 morale.' },
  { id: 'duskbanner', name: 'Dusk Banner', text: 'Foes start -2 morale.' },
  { id: 'glasslens', name: 'Glass Lens', text: 'Ranged skills +1 range.' },
  { id: 'stonerune', name: 'Stone Rune', cost: 0, text: '+2 max morale.' },
  { id: 'tombkey', name: 'Tomb Key', text: 'Grave Posts give +1 relic.' },
  { id: 'windchime', name: 'Wind Chime', text: 'Gust pushes 1 more.' },
  { id: 'sandglass', name: 'Sand Glass', text: 'One extra AP each round.' },
  { id: 'bronzebug', name: 'Bronze Bug', text: '+1 cover from Shrubs.' },
  { id: 'palmsap', name: 'Palm Sap', text: 'Palm Groves heal 1 a round.' },
  { id: 'ledgerstone', name: 'Ledger Stone', text: 'The victory ledger pays double.' },
];

// ---- runes: 28, socketed into a class ------------------------------------------------------
export const RUNES = [
  { id: 'runesun', name: 'Rune of Sun', text: '+1 damage in sun.' },
  { id: 'runeshade', name: 'Rune of Shade', text: '+1 damage in shade.' },
  { id: 'runestep', name: 'Rune of Step', text: '+1 move.' },
  { id: 'runeaim', name: 'Rune of Aim', text: '+5 HIT.' },
  { id: 'runeguard', name: 'Rune of Guard', text: '+1 armour.' },
  { id: 'runelife', name: 'Rune of Life', text: '+4 HP.' },
  { id: 'runemorale', name: 'Rune of Morale', text: '+2 morale at start.' },
  { id: 'runehaste', name: 'Rune of Haste', text: '+1 AP on your first round.' },
  { id: 'runeburn', name: 'Rune of Burn', text: 'Burns do +1.' },
  { id: 'runepierce', name: 'Rune of Pierce', text: 'Ignores 1 armour.' },
  { id: 'runeglass', name: 'Rune of Glass', text: '+2 damage on 90+ HIT.' },
  { id: 'runestone', name: 'Rune of Stone', text: 'Cover +1.' },
  { id: 'runewind', name: 'Rune of Wind', text: 'Push +1.' },
  { id: 'runeember', name: 'Rune of Ember', text: 'Ember skills +1.' },
  { id: 'runemirror', name: 'Rune of Mirror', text: 'Dazzle lasts 2 turns.' },
  { id: 'runegrave', name: 'Rune of Grave', text: 'Summons +1 HP.' },
  { id: 'runepool', name: 'Rune of Pool', text: 'Pool heals +1.' },
  { id: 'runepalm', name: 'Rune of Palm', text: 'Palm +1 cover.' },
  { id: 'runesalt', name: 'Rune of Salt', text: 'Salt gives +1 cover.' },
  { id: 'runealtar', name: 'Rune of Altar', text: 'Altar heals 1.' },
  { id: 'runetent', name: 'Rune of Tent', text: 'Camp heals fully.' },
  { id: 'runebrick', name: 'Rune of Brick', text: 'Brick +1 morale.' },
  { id: 'runeridge', name: 'Rune of Ridge', text: 'Ridges +1 cover.' },
  { id: 'runegravevault', name: 'Rune of Vault', text: 'Grave Posts +1 gold.' },
  { id: 'runeledger', name: 'Rune of Ledger', text: '+1 line in the ledger.' },
  { id: 'runedusk', name: 'Rune of Dusk', text: 'Foes -1 HIT.' },
  { id: 'runedawn', name: 'Rune of Dawn', text: 'Allies +1 HIT.' },
  { id: 'runeward', name: 'Rune of Ward', text: 'First hit each battle -2.' },
];

// ---- foes: 28 enemies of the zones ---------------------------------------------------------
// hp, atk, arm, mv, rng, skills, tier, glyph (drawn shape id).
export const FOES = [
  { id: 'spearsand', name: 'Sand Spear', hp: 12, atk: 5, arm: 1, mv: 3, rng: 1, skills: ['spearthrust'], tier: 1, glyph: 'spearman' },
  { id: 'scorpion', name: 'Glass Scorpion', hp: 10, atk: 4, arm: 2, mv: 4, rng: 1, skills: ['scorpionsting'], tier: 1, glyph: 'scorpion' },
  { id: 'slinger', name: 'Dust Slinger', hp: 9, atk: 4, arm: 0, mv: 3, rng: 3, skills: ['stonesling'], tier: 1, glyph: 'slinger' },
  { id: 'wisp', name: 'Dust Wisp', hp: 7, atk: 3, arm: 0, mv: 5, rng: 2, skills: ['wispburn'], tier: 1, glyph: 'wisp' },
  { id: 'vulture', name: 'Salt Vulture', hp: 11, atk: 5, arm: 0, mv: 5, rng: 3, skills: ['vulturedive'], tier: 1, glyph: 'vulture' },
  { id: 'brickhusk', name: 'Brick Husk', hp: 16, atk: 5, arm: 3, mv: 2, rng: 1, skills: ['brickthrow'], tier: 2, glyph: 'husk' },
  { id: 'mirrorwisp', name: 'Mirror Wisp', hp: 10, atk: 5, arm: 1, mv: 4, rng: 2, skills: ['mirrorshard'], tier: 2, glyph: 'wisp' },
  { id: 'reedlurker', name: 'Reed Lurker', hp: 13, atk: 6, arm: 1, mv: 4, rng: 1, skills: ['reedlash'], tier: 2, glyph: 'lurker' },
  { id: 'gravepost', name: 'Grave Post', hp: 15, atk: 4, arm: 2, mv: 1, rng: 2, skills: ['gravecall'], tier: 2, glyph: 'post' },
  { id: 'glasshound', name: 'Glass Hound', hp: 14, atk: 7, arm: 1, mv: 5, rng: 1, skills: ['glassbite'], tier: 2, glyph: 'hound' },
  { id: 'saltpriest', name: 'Salt Priest', hp: 12, atk: 4, arm: 1, mv: 3, rng: 3, skills: ['altarglow'], tier: 2, glyph: 'priest' },
  { id: 'ledgeguard', name: 'Ledge Guard', hp: 18, atk: 6, arm: 3, mv: 2, rng: 1, skills: ['ledgestrike'], tier: 3, glyph: 'guard' },
  { id: 'miragecutter', name: 'Mirage Cutter', hp: 13, atk: 7, arm: 1, mv: 5, rng: 2, skills: ['miragecut'], tier: 3, glyph: 'cutter' },
  { id: 'tentkeeper', name: 'Tent Keeper', hp: 17, atk: 5, arm: 2, mv: 3, rng: 1, skills: ['tentguard'], tier: 3, glyph: 'keeper' },
  { id: 'crackwhip', name: 'Crack Whip', hp: 14, atk: 7, arm: 1, mv: 3, rng: 2, skills: ['crackwhip'], tier: 3, glyph: 'whip' },
  { id: 'sandslash', name: 'Sand Slasher', hp: 16, atk: 8, arm: 2, mv: 4, rng: 1, skills: ['sandslash'], tier: 3, glyph: 'slicer' },
  { id: 'dustcloud', name: 'Dust Cloud', hp: 11, atk: 5, arm: 0, mv: 4, rng: 2, skills: ['dustcloud'], tier: 3, glyph: 'cloud' },
  { id: 'glassshatter', name: 'Glass Shatter', hp: 13, atk: 6, arm: 1, mv: 3, rng: 3, skills: ['glassshatter'], tier: 3, glyph: 'shard' },
  { id: 'howler', name: 'Howler', hp: 15, atk: 5, arm: 1, mv: 4, rng: 4, skills: ['howl'], tier: 3, glyph: 'howler' },
  { id: 'sunhammer', name: 'Sun Hammer', hp: 20, atk: 8, arm: 3, mv: 2, rng: 2, skills: ['sunhammer'], tier: 4, glyph: 'hammer' },
  { id: 'saltshove', name: 'Salt Shover', hp: 18, atk: 6, arm: 2, mv: 4, rng: 1, skills: ['saltshove'], tier: 4, glyph: 'shover' },
  { id: 'mirrorhallfoe', name: 'Hall Mirror', hp: 16, atk: 7, arm: 2, mv: 3, rng: 2, skills: ['mirrorshard', 'howl'], tier: 4, glyph: 'mirror' },
  { id: 'gravecaller', name: 'Grave Caller', hp: 15, atk: 5, arm: 1, mv: 3, rng: 2, skills: ['gravecall', 'altarglow'], tier: 4, glyph: 'caller' },
  { id: 'tombwarden', name: 'Tomb Warden', hp: 22, atk: 8, arm: 3, mv: 3, rng: 1, skills: ['ledgestrike', 'tentguard'], tier: 4, glyph: 'warden' },
  { id: 'noonherald', name: 'Noon Herald', hp: 19, atk: 8, arm: 2, mv: 4, rng: 3, skills: ['sunhammer', 'miragecut'], tier: 5, glyph: 'herald' },
  { id: 'duskscribe', name: 'Dusk Scribe', hp: 17, atk: 7, arm: 2, mv: 4, rng: 2, skills: ['wispburn', 'gravecall'], tier: 5, glyph: 'scribe' },
  { id: 'glasssaint', name: 'Glass Saint', hp: 18, atk: 6, arm: 4, mv: 3, rng: 2, skills: ['mirrorshard', 'altarglow'], tier: 5, glyph: 'saint' },
  { id: 'saltcolossus', name: 'Salt Colossus', hp: 26, atk: 9, arm: 4, mv: 2, rng: 1, skills: ['sunhammer'], tier: 5, glyph: 'colossus' },
];

// ---- bosses: 10, the last foe of a map ------------------------------------------------------
export const BOSSES = [
  { id: 'noonwarden', name: 'The Noon Warden', hp: 90, atk: 10, arm: 4, mv: 3, rng: 3, skills: ['sunbeamslam', 'noonmantle', 'glare'], act: 1, glyph: 'warden_boss' },
  { id: 'glassking', name: 'The Glass King', hp: 100, atk: 11, arm: 3, mv: 3, rng: 2, skills: ['mirrorhall', 'glassjudgment', 'noonmantle'], act: 1, glyph: 'glassking' },
  { id: 'saltmother', name: 'The Salt Mother', hp: 110, atk: 9, arm: 5, mv: 2, rng: 2, skills: ['saltveil', 'terracefall', 'altarglow'], act: 1, glyph: 'saltmother' },
  { id: 'embercrown_boss', name: 'Ember Crown', hp: 95, atk: 12, arm: 3, mv: 4, rng: 2, skills: ['embercrown', 'sunbeamslam'], act: 2, glyph: 'embercrown' },
  { id: 'gravehour_boss', name: 'The Grave Hour', hp: 105, atk: 10, arm: 4, mv: 3, rng: 3, skills: ['gravehour', 'duskclaim'], act: 2, glyph: 'gravehour' },
  { id: 'mirrorlord', name: 'The Mirror Lord', hp: 115, atk: 11, arm: 4, mv: 4, rng: 2, skills: ['mirrorhall', 'duskclaim'], act: 2, glyph: 'mirrorlord' },
  { id: 'duskqueen', name: 'The Dusk Queen', hp: 120, atk: 12, arm: 4, mv: 3, rng: 3, skills: ['duskclaim', 'gravehour'], act: 3, glyph: 'duskqueen' },
  { id: 'terracer', name: 'The Terracer', hp: 130, atk: 12, arm: 5, mv: 2, rng: 2, skills: ['terracefall', 'sunbeamslam'], act: 3, glyph: 'terracer' },
  { id: 'ledgerkeeper', name: 'The Ledger Keeper', hp: 125, atk: 11, arm: 5, mv: 3, rng: 3, skills: ['glare', 'duskclaim'], act: 3, glyph: 'ledgerkeeper' },
  { id: 'zenith', name: 'The Zenith', hp: 150, atk: 13, arm: 5, mv: 3, rng: 4, skills: ['sunbeamslam', 'glassjudgment', 'embercrown'], act: 3, glyph: 'zenith' },
];

// ---- maps: 24, 8 per act; each a terrace layout and its foes ---------------------------------
// w/h: board hex box; terraces: [{q, r, radius, height, terrain}]; foes: [foe id]; boss: boss id.
export const MAPS = [
  { id: 'palmgate', name: 'Palm Gate', act: 1, w: 9, h: 7, terraces: [{ q: 5, r: 4, radius: 4, height: 0, terrain: 'sand' }, { q: 2, r: 2, radius: 1, height: 1, terrain: 'dune' }, { q: 7, r: 2, radius: 1, height: 1, terrain: 'palm' }], foes: ['spearsand', 'spearsand', 'slinger'], boss: null },
  { id: 'saltpan', name: 'Salt Pan', act: 1, w: 10, h: 7, terraces: [{ q: 5, r: 4, radius: 4, height: 0, terrain: 'salt' }, { q: 3, r: 5, radius: 1, height: 1, terrain: 'ridge' }, { q: 7, r: 2, radius: 1, height: 1, terrain: 'stone' }], foes: ['scorpion', 'wisp', 'scorpion'], boss: null },
  { id: 'brickwalk', name: 'Brick Walk', act: 1, w: 10, h: 8, terraces: [{ q: 5, r: 4, radius: 4, height: 0, terrain: 'brick' }, { q: 4, r: 2, radius: 1, height: 2, terrain: 'terrace' }, { q: 7, r: 5, radius: 1, height: 1, terrain: 'shrub' }], foes: ['brickhusk', 'slinger', 'spearsand'], boss: null },
  { id: 'reedbank', name: 'Reed Bank', act: 1, w: 9, h: 7, terraces: [{ q: 4, r: 3, radius: 4, height: 0, terrain: 'reed' }, { q: 6, r: 4, radius: 1, height: 0, terrain: 'pool' }, { q: 2, r: 2, radius: 1, height: 1, terrain: 'palm' }], foes: ['reedlurker', 'vulture', 'wisp'], boss: null },
  { id: 'graveposts', name: 'Grave Posts', act: 1, w: 9, h: 8, terraces: [{ q: 4, r: 4, radius: 4, height: 0, terrain: 'grave' }, { q: 3, r: 3, radius: 1, height: 1, terrain: 'stone' }, { q: 6, r: 5, radius: 1, height: 1, terrain: 'dune' }], foes: ['gravepost', 'wisp', 'spearsand', 'slinger'], boss: null },
  { id: 'glassflat', name: 'Glass Flat', act: 1, w: 10, h: 8, terraces: [{ q: 5, r: 4, radius: 4, height: 0, terrain: 'glass' }, { q: 5, r: 2, radius: 1, height: 1, terrain: 'ridge' }, { q: 2, r: 5, radius: 1, height: 1, terrain: 'shrub' }], foes: ['glasshound', 'mirrorwisp', 'scorpion'], boss: null },
  { id: 'tentring', name: 'Tent Ring', act: 1, w: 9, h: 7, terraces: [{ q: 4, r: 3, radius: 4, height: 0, terrain: 'clay' }, { q: 4, r: 3, radius: 1, height: 1, terrain: 'tent' }, { q: 7, r: 5, radius: 1, height: 1, terrain: 'altar' }], foes: ['tentkeeper', 'spearsand', 'saltpriest'], boss: null },
  { id: 'noonterrace', name: 'Noon Terrace', act: 1, w: 10, h: 8, terraces: [{ q: 5, r: 4, radius: 4, height: 0, terrain: 'sand' }, { q: 5, r: 4, radius: 2, height: 1, terrain: 'terrace' }, { q: 5, r: 3, radius: 1, height: 2, terrain: 'altar' }], foes: ['ledgeguard', 'miragecutter', 'sandslash'], boss: 'noonwarden' },

  { id: 'crackfield', name: 'Crack Field', act: 2, w: 10, h: 8, terraces: [{ q: 5, r: 4, radius: 4, height: 0, terrain: 'crack' }, { q: 3, r: 2, radius: 1, height: 1, terrain: 'dune' }, { q: 8, r: 4, radius: 1, height: 2, terrain: 'ledge' }], foes: ['crackwhip', 'sandslash', 'vulture', 'wisp'], boss: null },
  { id: 'mirrorhall_map', name: 'Mirror Hall', act: 2, w: 10, h: 8, terraces: [{ q: 5, r: 4, radius: 4, height: 0, terrain: 'glass' }, { q: 5, r: 4, radius: 1, height: 2, terrain: 'altar' }, { q: 2, r: 3, radius: 1, height: 1, terrain: 'stone' }], foes: ['mirrorhallfoe', 'mirrorwisp', 'glassshatter'], boss: null },
  { id: 'saltmarsh', name: 'Salt Marsh', act: 2, w: 10, h: 8, terraces: [{ q: 5, r: 4, radius: 4, height: 0, terrain: 'salt' }, { q: 6, r: 5, radius: 1, height: 0, terrain: 'pool' }, { q: 3, r: 3, radius: 1, height: 1, terrain: 'reed' }], foes: ['saltpriest', 'saltshove', 'reedlurker', 'scorpion'], boss: null },
  { id: 'ridgewalk', name: 'Ridge Walk', act: 2, w: 10, h: 8, terraces: [{ q: 5, r: 4, radius: 4, height: 0, terrain: 'sand' }, { q: 5, r: 3, radius: 2, height: 2, terrain: 'ridge' }, { q: 2, r: 4, radius: 1, height: 1, terrain: 'dune' }], foes: ['ledgeguard', 'sunhammer', 'dustcloud'], boss: null },
  { id: 'howlerwind', name: 'Howler Wind', act: 2, w: 10, h: 8, terraces: [{ q: 5, r: 4, radius: 4, height: 0, terrain: 'dune' }, { q: 7, r: 3, radius: 1, height: 1, terrain: 'shrub' }, { q: 2, r: 5, radius: 1, height: 2, terrain: 'terrace' }], foes: ['howler', 'vulture', 'vulture', 'wisp'], boss: null },
  { id: 'gravecourt', name: 'Grave Court', act: 2, w: 10, h: 8, terraces: [{ q: 5, r: 4, radius: 4, height: 0, terrain: 'grave' }, { q: 5, r: 4, radius: 1, height: 1, terrain: 'altar' }, { q: 8, r: 5, radius: 1, height: 1, terrain: 'stone' }], foes: ['gravecaller', 'gravepost', 'tombwarden'], boss: null },
  { id: 'glassworks', name: 'Glassworks', act: 2, w: 10, h: 8, terraces: [{ q: 5, r: 4, radius: 4, height: 0, terrain: 'glass' }, { q: 4, r: 2, radius: 1, height: 1, terrain: 'brick' }, { q: 7, r: 6, radius: 1, height: 1, terrain: 'shrub' }], foes: ['glassshatter', 'glasshound', 'mirrorwisp', 'scorpion'], boss: null },
  { id: 'emberpan', name: 'Ember Pan', act: 2, w: 10, h: 8, terraces: [{ q: 5, r: 4, radius: 4, height: 0, terrain: 'clay' }, { q: 5, r: 4, radius: 1, height: 1, terrain: 'altar' }, { q: 2, r: 2, radius: 1, height: 1, terrain: 'palm' }], foes: ['sunhammer', 'dustcloud', 'howler'], boss: 'glassking' },

  { id: 'dusksteps', name: 'Dusk Steps', act: 3, w: 11, h: 9, terraces: [{ q: 5, r: 4, radius: 5, height: 0, terrain: 'sand' }, { q: 5, r: 4, radius: 3, height: 1, terrain: 'terrace' }, { q: 5, r: 3, radius: 1, height: 2, terrain: 'altar' }], foes: ['noonherald', 'duskscribe', 'glasssaint', 'saltcolossus'], boss: null },
  { id: 'glasssaintmap', name: 'Saint Terrace', act: 3, w: 11, h: 9, terraces: [{ q: 5, r: 4, radius: 5, height: 0, terrain: 'glass' }, { q: 3, r: 3, radius: 2, height: 2, terrain: 'ledge' }, { q: 8, r: 6, radius: 1, height: 0, terrain: 'pool' }], foes: ['glasssaint', 'mirrorhallfoe', 'duskscribe'], boss: null },
  { id: 'tombvault', name: 'Tomb Vault', act: 3, w: 11, h: 9, terraces: [{ q: 5, r: 4, radius: 5, height: 0, terrain: 'grave' }, { q: 5, r: 4, radius: 2, height: 1, terrain: 'stone' }, { q: 5, r: 4, radius: 1, height: 2, terrain: 'altar' }], foes: ['tombwarden', 'gravecaller', 'gravepost', 'duskscribe'], boss: null },
  { id: 'saltcolossusmap', name: 'Colossus Walk', act: 3, w: 11, h: 9, terraces: [{ q: 5, r: 4, radius: 5, height: 0, terrain: 'salt' }, { q: 4, r: 5, radius: 2, height: 1, terrain: 'ridge' }, { q: 8, r: 2, radius: 1, height: 1, terrain: 'stone' }], foes: ['saltcolossus', 'saltshove', 'sunhammer'], boss: null },
  { id: 'heraldwalk', name: 'Herald Walk', act: 3, w: 11, h: 9, terraces: [{ q: 5, r: 4, radius: 5, height: 0, terrain: 'brick' }, { q: 5, r: 4, radius: 2, height: 1, terrain: 'terrace' }, { q: 7, r: 6, radius: 1, height: 0, terrain: 'pool' }], foes: ['noonherald', 'noonherald', 'howler', 'glasshound'], boss: null },
  { id: 'mirrorcourt', name: 'Mirror Court', act: 3, w: 11, h: 9, terraces: [{ q: 5, r: 4, radius: 5, height: 0, terrain: 'glass' }, { q: 5, r: 4, radius: 2, height: 1, terrain: 'brick' }, { q: 2, r: 6, radius: 1, height: 1, terrain: 'palm' }], foes: ['mirrorhallfoe', 'glasssaint', 'mirrorwisp', 'duskscribe'], boss: null },
  { id: 'nooncrown', name: 'Noon Crown', act: 3, w: 11, h: 9, terraces: [{ q: 5, r: 4, radius: 5, height: 0, terrain: 'sand' }, { q: 5, r: 4, radius: 2, height: 2, terrain: 'terrace' }, { q: 5, r: 3, radius: 1, height: 2, terrain: 'altar' }], foes: ['noonherald', 'saltcolossus', 'glasssaint'], boss: 'duskqueen' },
  { id: 'zenithterrace', name: 'Zenith Terrace', act: 3, w: 11, h: 9, terraces: [{ q: 5, r: 4, radius: 5, height: 0, terrain: 'altar' }, { q: 5, r: 4, radius: 3, height: 1, terrain: 'brick' }, { q: 5, r: 4, radius: 1, height: 2, terrain: 'altar' }], foes: ['noonherald', 'duskscribe', 'glasssaint', 'saltcolossus'], boss: 'zenith' },
];

// ---- edicts: 24, one-off rules you play at camp --------------------------------------------
export const EDICTS = [
  { id: 'fastsun', name: 'Fast Sun', text: 'The sun moves 2 hours a round; +1 relic.' },
  { id: 'hoteconomy', name: 'Hot Economy', text: 'Shade gives +2 cover; sun costs 2 morale.' },
  { id: 'noonlaw', name: 'Noon Law', text: 'All strikes +10 HIT; all foes +2 HP.' },
  { id: 'duskfair', name: 'Dusk Fair', text: 'One more foe on every map; +2 gold.' },
  { id: 'glassyear', name: 'Glass Year', text: 'Glass terrain everywhere; +1 rare relic.' },
  { id: 'saltprice', name: 'Salt Price', text: 'Salt gives no morale; enemies -1 armour.' },
  { id: 'lowlight', name: 'Low Light', text: 'The sun never rises above 30 degrees.' },
  { id: 'highnoon', name: 'High Noon', text: 'The sun is at 75 degrees: almost no shade.' },
  { id: 'palmlaw', name: 'Palm Law', text: 'Palm Groves double: +2 cover, heal 1.' },
  { id: 'gravelevy', name: 'Grave Levy', text: 'Grave Posts give a rune.' },
  { id: 'bricktax', name: 'Brick Tax', text: 'Brick Walk +1 morale; +1 foe.' },
  { id: 'mirrorban', name: 'Mirror Ban', text: 'Dazzle is banned; +1 AP a round.' },
  { id: 'wispflood', name: 'Wisp Flood', text: 'Every map starts with a dust wisp.' },
  { id: 'stonegift', name: 'Stone Gift', text: 'Standing Stones give +1 cover.' },
  { id: 'poolright', name: 'Pool Right', text: 'Oasis Pools heal 3 a round.' },
  { id: 'tentlaw', name: 'Tent Law', text: 'Camp heals fully; no draft.' },
  { id: 'altardebt', name: 'Altar Debt', text: 'Altars cost 1 morale, give +2 AP.' },
  { id: 'ridgetoll', name: 'Ridge Toll', text: 'Ridges cost 3; +1 relic.' },
  { id: 'shrubprice', name: 'Shrub Price', text: 'Shrubs give +2 cover.' },
  { id: 'drywind', name: 'Dry Wind', text: 'Wind pushes 2; foes -1 HIT.' },
  { id: 'emberlaw', name: 'Ember Law', text: 'Burns do 3; all foes start burning.' },
  { id: 'dawnoath', name: 'Dawn Oath', text: 'Allies start +3 morale; foes +1 armour.' },
  { id: 'duskoath', name: 'Dusk Oath', text: 'Foes start -3 morale; allies -1 HP.' },
  { id: 'ledgerrule', name: 'Ledger Rule', text: 'The victory ledger pays 1.5x; +1 boss HP.' },
];

// ---- medals: 20, earned across a run -------------------------------------------------------
export const MEDALS = [
  { id: 'firstBlood', name: 'First Blood', text: 'Win a battle.' },
  { id: 'shadewise', name: 'Shade Wise', text: 'End 5 rounds in shade.' },
  { id: 'sunburn', name: 'Sun Burn', text: 'Lose 10 morale to the sun in one battle.' },
  { id: 'flawless', name: 'Flawless Board', text: 'Win a map without a unit falling.' },
  { id: 'bossbreak', name: 'Boss Break', text: 'Defeat a boss.' },
  { id: 'ledgerkeeper', name: 'Ledger Keeper', text: 'Kill 20 foes.' },
  { id: 'classcollector', name: 'Class Collector', text: 'Draft 6 classes in one run.' },
  { id: 'runesmith', name: 'Rune Smith', text: 'Socket 5 runes.' },
  { id: 'relicmuse', name: 'Relic Muse', text: 'Hold 8 relics.' },
  { id: 'edictmaker', name: 'Edict Maker', text: 'Play 3 edicts.' },
  { id: 'medalofnoon', name: 'Medal of Noon', text: 'Kill a foe in full sun.' },
  { id: 'medalofdusk', name: 'Medal of Dusk', text: 'Kill a foe in full shade.' },
  { id: 'hitshift', name: 'Hit Shift', text: 'Land a 95% HIT shot.' },
  { id: 'nearmiss', name: 'Near Miss', text: 'Miss at 80+ HIT and win anyway.' },
  { id: 'moralebank', name: 'Morale Bank', text: 'Hold 20 morale.' },
  { id: 'apmiser', name: 'AP Miser', text: 'End a round with 3 AP unspent.' },
  { id: 'bossduel', name: 'Boss Duel', text: 'Win a boss map with one unit left.' },
  { id: 'tierclimber', name: 'Tier Climber', text: 'Reach act 2.' },
  { id: 'zenithclimber', name: 'Zenith Climber', text: 'Reach act 3.' },
  { id: 'ledgerclosed', name: 'Ledger Closed', text: 'Close the run.' },
];

// ---- acts and difficulties ----------------------------------------------------------------
export const ACTS = [
  { id: 1, name: 'Act I: The Bright Terraces', maps: 8, text: 'The sun is high and the foes are few.' },
  { id: 2, name: 'Act II: The Glass Courtyard', maps: 8, text: 'Glass catches the light and throws it back.' },
  { id: 3, name: 'Act III: The Noon Crown', maps: 8, text: 'The Warden waits at the top terrace.' },
];

export const DIFFICULTIES = [
  { id: 'walk', name: 'Walk', morale: 12, foes: 0.8, text: 'A gentle walk.' },
  { id: 'drift', name: 'Drift', morale: 10, foes: 1.0, text: 'The standard ledger.' },
  { id: 'burn', name: 'Burn', morale: 8, foes: 1.15, text: 'The sun is meaner.' },
  { id: 'scorch', name: 'Scorch', morale: 6, foes: 1.3, text: 'Every foe hits harder.' },
  { id: 'noon', name: 'Noon', morale: 5, foes: 1.45, text: 'No shade for the careless.' },
  { id: 'zenith', name: 'Zenith', morale: 4, foes: 1.6, text: 'The final ledger.' },
];

export const SUN_HOURS = [
  { hour: 6, azimuth: 90, elevation: 10, name: 'Dawn' },
  { hour: 8, azimuth: 110, elevation: 28, name: 'Morning' },
  { hour: 10, azimuth: 135, elevation: 50, name: 'Late Morning' },
  { hour: 12, azimuth: 160, elevation: 70, name: 'Noon' },
  { hour: 14, azimuth: 200, elevation: 55, name: 'Afternoon' },
  { hour: 16, azimuth: 240, elevation: 30, name: 'Late Afternoon' },
  { hour: 18, azimuth: 270, elevation: 12, name: 'Dusk' },
];
