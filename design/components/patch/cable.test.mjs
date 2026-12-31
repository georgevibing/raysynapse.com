import assert from "node:assert/strict";
import {existsSync, readdirSync, statSync} from "node:fs";
import {test} from "node:test";
import {Cable} from "./cable.mjs";
import {code, source} from "./patch.mjs";
import {court} from "../viewport/viewport.mjs";
import {own} from "../../../paths.mjs";

const run = (cable, seconds, frame = 1 / 60) => { for (let t = 0; t < seconds; t += frame) cable.advance(frame); return cable; };
const from = [100, 0], jack = [120, 100];

test("a plug reaches its jack, stays there and the cable comes to rest", () => {
  const cable = new Cable(from, jack);
  let seated = 0;
  cable.seated = () => seated++;
  run(cable.plug(), .3);
  assert.equal(seated, 1);
  run(cable, 4);
  assert.deepEqual([cable.end.x, cable.end.y], jack);
  assert.ok(cable.asleep, "nothing is drawn while nothing moves");
  assert.equal(cable.advance(1 / 60), false);
});

test("a pulled cable hangs free above the words and comes to rest", () => {
  const cable = new Cable(from, jack);
  run(cable.plug(), 2);
  run(cable.pull(), 12);
  assert.ok(Math.abs(cable.end.x - from[0]) < 3, "it hangs straight down: " + cable.end.x);
  assert.ok(cable.end.y > 30 && cable.end.y < 65, "it is drawn up: " + cable.end.y);
  assert.ok(cable.asleep);
});

test("it stays whole at any frame rate and through a long pause", () => {
  for (const frame of [1 / 240, 1 / 60, 1 / 12, 3]) {
    const cable = new Cable(from, jack);
    for (let i = 0; i < 40; i++) { i % 2 ? cable.pull(i % 4 ? 1 : -1) : cable.plug(); cable.strum(110, 40, 90); run(cable, frame * 5, frame); }
    for (const point of cable.points) assert.ok(Number.isFinite(point.x) && Math.hypot(point.x - from[0], point.y - from[1]) < 260, `${frame}: ${point.x} ${point.y}`);
    assert.doesNotMatch(cable.path(), /NaN|Infinity/);
  }
});

test("there is a real frame for every choice of plugs, in two sizes and within its budget", () => {
  const every = court.parts.length, folder = own("media") + "/" + court.folder;
  assert.deepEqual(court.parts.map(([, digit]) => digit).sort(), [...Array(every).keys()]);
  for (let bits = 0; bits < 2 ** every; bits++) {
    const name = code(new Set([...Array(every).keys()].filter(digit => bits >> digit & 1)), every);
    const {src, srcset} = source(folder, name);
    assert.ok(srcset.includes(folder + "small/" + name + ".webp"));
    for (const [file, limit] of [[src, 92], [folder + "small/" + name + ".webp", 42]]) {
      assert.ok(existsSync(file), file);
      assert.ok(statSync(file).size <= limit * 1024, file + " is larger than " + limit + " KB");
    }
  }
  assert.equal(readdirSync(folder).filter(file => file.endsWith(".webp")).length, 2 ** every);
});
