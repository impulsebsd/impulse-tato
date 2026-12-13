import { describe, expect, it } from 'vitest';
import { DASH_SPEED, DASH_TICKS, IMPULSE_MAX, type InputFrame } from '../src/contracts/index';
import { GAME_CATALOG } from '../src/data/index';
import { damageEnemy } from '../src/sim/combat';
import { applySimCommand, createInitialSimState, startNewRun, stepSim } from '../src/sim/index';

function frame(partial: Partial<InputFrame> = {}): InputFrame {
  return {
    moveX: 0,
    moveY: 0,
    aimX: 0,
    aimY: 0,
    aimActive: false,
    aimWorldX: 0,
    aimWorldY: 0,
    hasWorldAim: false,
    toggleAutoAimPressed: false,
    pausePressed: false,
    statsHeld: false,
    activeInputMode: 'keyboard',
    dashPressed: false,
    surgePressed: false,
    ...partial,
  };
}

function boot(characterId = 'well_rounded') {
  const state = createInitialSimState(42);
  startNewRun(state, {
    type: 'start_run',
    characterId,
    weaponId: 'pistol',
    zoneId: 0,
    dangerLevel: 0,
    seed: 42,
  });
  return state;
}

describe('Impulse dash and surge', () => {
  it('dashes farther than walking and grants brief iframes', () => {
    const walking = boot();
    const dashing = boot();
    const ticks = DASH_TICKS;
    for (let i = 0; i < ticks; i++) {
      stepSim(walking, frame({ moveX: 1 }));
      stepSim(dashing, frame({ moveX: 1, dashPressed: i === 0 }));
    }
    const walked = walking.player.x - walking.player.prevX;
    expect(dashing.player.x).toBeGreaterThan(walking.player.x + 40);
    expect(dashing.player.iframesTicks).toBeGreaterThan(0);
    expect(Math.abs(walked)).toBeLessThan(DASH_SPEED);
  });

  it('gives Volt a shorter dash cooldown than a standard spud', () => {
    const plain = boot('well_rounded');
    const volt = boot('volt');
    stepSim(plain, frame({ moveX: 1, dashPressed: true }));
    stepSim(volt, frame({ moveX: 1, dashPressed: true }));
    expect(volt.player.characterId).toBe('volt');
    expect(volt.player.dashCooldownTicks).toBeGreaterThan(0);
    expect(volt.player.dashCooldownTicks).toBeLessThan(plain.player.dashCooldownTicks);
  });

  it('fills impulse on hits and only surges at a full meter', () => {
    const state = boot();
    applySimCommand(state, { type: 'debug_spawn_elite', eliteId: 'butcher' });
    const enemy = state.enemies[0];
    expect(enemy).toBeTruthy();
    enemy.x = state.player.x + 36;
    enemy.y = state.player.y;
    const before = enemy.hp;
    damageEnemy(state, GAME_CATALOG, enemy, 12, false, 0, 0, state.player.x, state.player.y);
    expect(state.player.impulse).toBeGreaterThan(0);
    expect(state.player.combo).toBe(1);

    state.player.impulse = 40;
    state.player.weapons = [];
    enemy.speed = 0;
    const hpMid = enemy.hp;
    stepSim(state, frame({ surgePressed: true }));
    expect(enemy.hp).toBe(hpMid);

    enemy.x = state.player.x + 36;
    enemy.y = state.player.y;
    state.player.impulse = IMPULSE_MAX;
    stepSim(state, frame({ surgePressed: true }));
    expect(enemy.hp).toBeLessThan(before);
    expect(state.player.impulse).toBeLessThan(IMPULSE_MAX);
    expect(state.events.some((e) => e.type === 'impulse_surge')).toBe(true);
  });
});
