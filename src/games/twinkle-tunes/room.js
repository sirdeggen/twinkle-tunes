// The echo is a small wooden room: beads fall, bounce, and settle in grooves.
// One matter.js world from the shared kit. No loop of its own.

import Matter from 'matter-js';
import { createWorld } from '../../kit/physics.js';

const { Body, Sleeping } = Matter;

/** Matches bead() in the wood kit: box = radius * 2 + 28. Painted at --bead. */
export const BEAD_R = 20;
export const BEAD_BOX = BEAD_R * 2 + 28;

/**
 * A room `width` by `height` pixels. `slots` grooves keep each bead in its place
 * so the pattern stays readable while they still fall and bounce.
 */
export function createEchoRoom({ reduced = false } = {}) {
  let world = null;
  let width = 420;
  let height = 150;
  let slots = 0;
  const beads = new Map();

  function destroyWorld() {
    world?.destroy();
    world = null;
    beads.clear();
  }

  return {
    get width() {
      return width;
    },
    get height() {
      return height;
    },
    reset(nextWidth, nextHeight, nextSlots = 0) {
      destroyWorld();
      width = Math.max(80, Number(nextWidth) || 420);
      height = Math.max(64, Number(nextHeight) || 150);
      slots = Math.max(0, nextSlots | 0);
      if (reduced) return;
      world = createWorld({ width, height, gravity: 1.25 });
      world.addWall(-20, height / 2, 40, height + 40);
      world.addWall(width + 20, height / 2, 40, height + 40);
      if (slots > 1) {
        for (let i = 0; i <= slots; i += 1) {
          world.addWall((i / slots) * width, height * 0.5, 5, height + 8);
        }
      }
    },
    /** Drop bead `index` from the top of its groove. */
    drop(index, x) {
      const cx = Math.max(BEAD_R + 2, Math.min(width - BEAD_R - 2, Number(x) || width / 2));
      if (!world) {
        beads.set(index, { body: null, x: cx, y: height - BEAD_R - 1, angle: 0 });
        return;
      }
      const body = world.addBall(cx, BEAD_R + 6, BEAD_R, {
        restitution: 0.42,
        friction: 0.16,
        frictionAir: 0.008,
        density: 0.0018,
        label: `bead-${index}`,
      });
      Body.setVelocity(body, { x: 0, y: 1.2 });
      beads.set(index, { body, x: cx, y: BEAD_R + 6, angle: 0 });
    },
    /** A small hop, the bead answering a note that was already on the floor. */
    hop(index) {
      const bead = beads.get(index);
      if (!bead?.body) return;
      Sleeping.set(bead.body, false);
      Body.setVelocity(bead.body, { x: bead.body.velocity.x * 0.15, y: -6.5 });
    },
    step(ms) {
      if (!world) return 0;
      const steps = world.step(ms);
      for (const bead of beads.values()) {
        if (!bead.body) continue;
        const place = world.place(bead.body);
        bead.x = place.x;
        bead.y = place.y;
        bead.angle = place.angle;
      }
      return steps;
    },
    /** Places in index order: { x, y, angle }. */
    places() {
      const out = [];
      const keys = [...beads.keys()].sort((a, b) => a - b);
      for (const key of keys) {
        const bead = beads.get(key);
        out.push({ index: key, x: bead.x, y: bead.y, angle: bead.angle });
      }
      return out;
    },
    paint(container) {
      if (!container) return;
      const half = BEAD_BOX / 2;
      for (const [index, bead] of beads) {
        const el = container.children[index];
        if (!el) continue;
        el.style.transform = `translate(${(bead.x - half).toFixed(1)}px, ${(bead.y - half).toFixed(1)}px) rotate(${bead.angle.toFixed(3)}rad)`;
      }
    },
    clear() {
      destroyWorld();
    },
    destroy() {
      destroyWorld();
    },
  };
}
