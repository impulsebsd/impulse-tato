// ============================================================================
// High-resolution sacred-geometry atlas baker for Impulse Tato.
// Sprites are vector-drawn at 192px (384px for floors, bosses, and major VFX)
// into a 4096 atlas so they stay crisp on devicePixelRatio displays.
// ============================================================================

import {
  CORE_STAT_KEYS,
  type AtlasRegion,
  type GameDataCatalog,
} from '../contracts/index';
import { drawSacredSprite, SACRED_CELL, SACRED_CELL_LARGE } from './SacredGeometryArt';

export const ATLAS_SIZE = 4096;
const PAD = 4;

export interface ProceduralAtlasBundle {
  canvas: HTMLCanvasElement;
  regions: Map<string, AtlasRegion>;
  ensureSprite(spriteId: string): AtlasRegion;
  ensureCatalogSprites(catalog: GameDataCatalog): boolean;
  getVersion(): number;
}

function createStubCanvas(): HTMLCanvasElement {
  return {
    width: ATLAS_SIZE,
    height: ATLAS_SIZE,
    getContext: () => null,
    toDataURL: () => '',
  } as unknown as HTMLCanvasElement;
}

export function createProceduralKrunkedAtlas(): ProceduralAtlasBundle {
  const hasDom = typeof document !== 'undefined';
  const canvas = hasDom ? document.createElement('canvas') : createStubCanvas();
  canvas.width = ATLAS_SIZE;
  canvas.height = ATLAS_SIZE;
  const ctx = hasDom ? canvas.getContext('2d', { alpha: true }) : null;
  if (ctx) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
  }

  const regions = new Map<string, AtlasRegion>();
  let cursorX = PAD;
  let cursorY = PAD;
  let rowHeight = 0;
  let version = 1;

  const allocateCell = (id: string, w: number, h: number): AtlasRegion => {
    const existing = regions.get(id);
    if (existing) return existing;

    if (cursorX + w + PAD > ATLAS_SIZE) {
      cursorX = PAD;
      cursorY += rowHeight + PAD;
      rowHeight = 0;
    }
    if (cursorY + h + PAD > ATLAS_SIZE) {
      return (
        regions.get('vfx_circle') ?? {
          id,
          x: 0,
          y: 0,
          w: SACRED_CELL,
          h: SACRED_CELL,
          u0: 0,
          v0: 0,
          u1: SACRED_CELL / ATLAS_SIZE,
          v1: SACRED_CELL / ATLAS_SIZE,
        }
      );
    }

    const x = cursorX;
    const y = cursorY;
    cursorX += w + PAD;
    if (h > rowHeight) rowHeight = h;

    const region: AtlasRegion = {
      id,
      x,
      y,
      w,
      h,
      u0: x / ATLAS_SIZE,
      v0: y / ATLAS_SIZE,
      u1: (x + w) / ATLAS_SIZE,
      v1: (y + h) / ATLAS_SIZE,
    };
    regions.set(id, region);
    return region;
  };

  const bakeSprite = (id: string, cellSize = SACRED_CELL): AtlasRegion => {
    const existing = regions.get(id);
    if (existing) return existing;
    const region = allocateCell(id, cellSize, cellSize);
    if (!ctx) return region;

    ctx.save();
    ctx.beginPath();
    ctx.rect(region.x, region.y, region.w, region.h);
    ctx.clip();
    ctx.translate(region.x, region.y);
    drawSacredSprite(ctx, id, cellSize);
    ctx.restore();
    return region;
  };

  const aliasRegion = (aliasId: string, targetId: string): void => {
    const target = regions.get(targetId);
    if (target && !regions.has(aliasId)) {
      regions.set(aliasId, { ...target, id: aliasId });
    }
  };

  const largeIds = [
    'tile_crash_0', 'tile_crash_1', 'tile_crash_2', 'tile_crash_3', 'tile_crash_4', 'tile_crash_5', 'tile_crash_6',
    'tile_abyss_0', 'tile_abyss_1', 'tile_abyss_2',
    'tile_jungle_0', 'tile_jungle_1', 'tile_jungle_2',
    'enemy_predator', 'enemy_invoker',
    'vfx_slash', 'vfx_explosion',
  ];
  for (const id of largeIds) bakeSprite(id, SACRED_CELL_LARGE);

  const coreVfxAndUi = [
    'vfx_white', 'vfx_circle', 'vfx_ring', 'vfx_shadow', 'vfx_spawn_x', 'vfx_spark',
    'vfx_splat', 'vfx_scorch', 'vfx_crater',
    'ui_crosshair', 'ui_manual_cursor', 'ui_warning_arrow',
    'ui_boss_icon', 'ui_elite_icon', 'ui_horde_icon',
  ];
  for (const id of coreVfxAndUi) bakeSprite(id, SACRED_CELL);
  aliasRegion('spawn_telegraph', 'vfx_spawn_x');

  bakeSprite('player_body', SACRED_CELL);
  bakeSprite('player_legs', SACRED_CELL);
  const initialChars = [
    'apprentice', 'archaeologist', 'arms_dealer', 'arsonist', 'artificer', 'baby',
    'beast_master', 'brawler', 'bull', 'caveman', 'chunky', 'crazy',
    'cryptid', 'cyborg', 'demon', 'doctor', 'droid', 'engineer',
    'entrepreneur', 'explorer', 'farmer', 'fisherman', 'generalist', 'ghost',
    'gladiator', 'glutton', 'golem', 'hunter', 'jack', 'king',
    'knight', 'lich', 'loud', 'lucky', 'mad_scientist', 'mage',
    'masochist', 'multitasker', 'mutant', 'old', 'one_arm', 'pacifist',
    'poacher', 'ranger', 'renegade', 'saver', 'sick', 'soldier',
    'speedy', 'streamer', 'survivor', 'technomage', 'time_shifter', 'vagabond',
    'vampire', 'variant', 'veteran', 'volt', 'well_rounded', 'wildling', 'wounded',
  ];
  for (const c of initialChars) bakeSprite(`char_${c}`, SACRED_CELL);
  aliasRegion('char_one_armed', 'char_one_arm');

  const initialWeapons = [
    'awl', 'bloody_vorpal', 'blowgun', 'boomerang', 'cacti_club', 'carbon_bow',
    'cestus', 'chain_gun', 'chopper', 'circular_saw', 'claw', 'combat_shotgun',
    'crossbow', 'crowbar', 'dagger', 'dextroyer', 'double_barrel_shotgun', 'drill',
    'excalibur', 'fighting_stick', 'fireball', 'fist', 'flail', 'flamethrower',
    'flaming_brass_knuckles', 'gatling_laser', 'ghost_axe', 'ghost_flint', 'ghost_scepter', 'hammer',
    'hand', 'hatchet', 'icicle', 'ion_repeater', 'jousting_lance', 'knife', 'knuckles',
    'laser_gun', 'light_saber', 'lightning_shiv', 'machinegun', 'meat_tenderizer', 'medical_gun',
    'minigun', 'molotov', 'nuclear_launcher', 'obliterator', 'pan_flute', 'particle_accelerator',
    'pistol', 'plank', 'plasma_sledgehammer', 'potato_thrower', 'power_fist', 'pruner',
    'rail_gun', 'revolver', 'rock', 'rocket_launcher', 'scissors', 'screwdriver',
    'scythe', 'sharp_tooth', 'shovel', 'shredder', 'shuriken', 'slingshot',
    'smg', 'sniper_gun', 'spear', 'spiky_shield', 'stick', 'sticky_grenade',
    'sword', 'taser', 'thunder_sword', 'torch', 'tranq_rifle', 'wand',
    'whip', 'wrench',
  ];
  for (const w of initialWeapons) bakeSprite(`weapon_${w}`, SACRED_CELL);
  aliasRegion('weapon_cactus_mace', 'weapon_cacti_club');
  aliasRegion('weapon_flaming_knuckles', 'weapon_flaming_brass_knuckles');
  aliasRegion('weapon_vorpal_sword', 'weapon_bloody_vorpal');

  const initialEnemies = [
    'baby_alien', 'bloated_spawner', 'bruiser', 'buffer', 'charger', 'chaser',
    'corrupted_buffer', 'dire_junkie', 'evil_mob', 'fin_alien', 'fly', 'healer',
    'helmet_alien', 'horned_bruiser', 'horned_charger', 'horned_fly', 'horned_spitter',
    'infected_slasher_egg', 'junkie', 'lamprey', 'looter', 'mad_slasher',
    'pursuer', 'slasher', 'slasher_egg', 'spawner', 'spitter', 'tentacle',
    'butcher', 'colossus', 'croc', 'gargoyle', 'mantis', 'mom', 'monk', 'rhino',
  ];
  for (const e of initialEnemies) bakeSprite(`enemy_${e}`, SACRED_CELL);
  aliasRegion('enemy_egg', 'enemy_slasher_egg');

  const envAndPickups = [
    'tree_0', 'tree_jungle',
    'structure_turret', 'structure_medical_turret', 'structure_laser_turret',
    'structure_explosive_turret', 'structure_flame_turret', 'structure_mine', 'structure_garden',
    'material_0', 'material_1', 'material_2', 'material_3', 'material_4', 'material_5',
    'material_6', 'material_7', 'material_8', 'material_9', 'material_10',
    'material_bag', 'material_ui',
    'fruit', 'fruit_jungle', 'crate', 'crate_legendary',
  ];
  for (const id of envAndPickups) bakeSprite(id, SACRED_CELL);
  aliasRegion('consumable_fruit', 'fruit');
  aliasRegion('crate_normal', 'crate');

  const projectiles = [
    'proj_bullet', 'proj_enemy', 'proj_enemy_long', 'proj_laser', 'proj_lightning',
    'proj_taser', 'proj_flame', 'proj_rocket', 'proj_nuclear', 'proj_fireball',
    'proj_icicle', 'proj_wand', 'proj_scepter', 'proj_slingshot', 'proj_shuriken',
    'proj_boomerang', 'proj_medical', 'proj_railgun', 'proj_shredder', 'proj_obliterator',
    'proj_potato', 'proj_molotov', 'proj_grenade', 'proj_blowgun', 'proj_flute',
    'proj_acid', 'proj_saw', 'proj_alien_eye',
  ];
  for (const p of projectiles) bakeSprite(p, SACRED_CELL);

  for (const statKey of CORE_STAT_KEYS) {
    bakeSprite(`upgrade_${statKey}`, SACRED_CELL);
  }

  const initialItems = [
    'lemonade', 'tree', 'coupon', 'bag', 'piggy_bank', 'scared_sausage', 'snake', 'bandana',
    'ricochet', 'turret', 'landmines', 'garden', 'medical_turret', 'cyberball', 'spicy_sauce',
    'adrenaline', 'tardigrade', 'glasses', 'sharp_bullet', 'alien_eyes', 'baby_with_a_beard',
    'hunting_trophy', 'crown', 'padding', 'rip_and_tear', 'blood_donation', 'lumberjack_shirt',
    'coffee', 'weird_food', 'cake', 'impulse_cell',
  ];
  for (const item of initialItems) bakeSprite(`item_${item}`, SACRED_CELL);

  const ensureSprite = (spriteId: string): AtlasRegion => {
    const found = regions.get(spriteId);
    if (found) return found;
    const created = bakeSprite(spriteId, SACRED_CELL);
    version++;
    return created;
  };

  const ensureCatalogSprites = (catalog: GameDataCatalog): boolean => {
    const before = version;
    for (const c of catalog.characters) ensureSprite(c.visual.spriteId || `char_${c.id}`);
    for (const w of catalog.weapons) {
      ensureSprite(w.spriteId || `weapon_${w.id}`);
      if (w.projectileSpriteId) ensureSprite(w.projectileSpriteId);
    }
    for (const it of catalog.items) ensureSprite(it.spriteId || `item_${it.id}`);
    for (const u of catalog.upgrades) ensureSprite(u.iconId || `upgrade_${u.statKey}`);
    for (const e of catalog.enemies) ensureSprite(e.spriteId || `enemy_${e.id}`);
    return version !== before;
  };

  return {
    canvas,
    regions,
    ensureSprite,
    ensureCatalogSprites,
    getVersion: () => version,
  };
}
