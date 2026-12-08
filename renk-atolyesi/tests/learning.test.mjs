import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Session,
  defaults,
  standing,
  skillFor,
  pigment,
  colorKeys,
} from "../src/rules.ts";
import { Profiles } from "../src/profiles.ts";
const cfg = {
  ...defaults,
  count: 0,
  colors: ["kirmizi", "mor"],
  window: 2,
  criterion: 2,
};
test("Only the tested colour and skill advance; duplicate option counts are skipped", () => {
  const learner = {},
    session = new Session("find", cfg, learner),
    original = session.target;
  for (let i = 0; i < 12; i++) {
    if (session.target === original) session.finish();
    session.next();
    if (learner.find[original].level > 1) break;
  }
  assert.equal(learner.find[original].level, 4);
  assert.equal(learner.find[original === "mor" ? "kirmizi" : "mor"].level, 1);
  assert.equal(skillFor(learner, "match", original, 1).first, 0);
});
test("Correction is re-probed once and excluded from mastery and delayed evidence", () => {
  const s = new Session("find", cfg),
    c = s.target;
  s.miss();
  s.miss();
  s.finish();
  s.next();
  assert.equal(s.target, c);
  assert(s.correction);
  s.finish();
  assert.equal(s.skill.corrected, 1);
  assert.equal(s.skill.first, 0);
  assert.deepEqual(s.skill.recent, [false]);
  assert.equal(s.skill.assisted, 1);
  assert.equal(s.skill.delayed, 0);
  s.next();
  assert.notEqual(s.target, c);
  s.finish();
  s.next();
  while (s.target !== c) {
    s.finish();
    s.next();
  }
  assert(s.delayed);
  s.finish();
  assert.equal(s.skill.delayed, 1);
});
test("Introduction and fading guidance do not qualify as independent evidence", () => {
  const s = new Session("learn", { ...cfg, colors: ["mavi"] });
  s.explore();
  s.explore();
  assert.equal(s.step, 2);
  assert.equal(s.skill.attempts, 0);
  assert.equal(s.items.length, 2);
  s.finish();
  s.next();
  assert.equal(s.skill.guideWins, 1);
  s.finish();
  s.next();
  assert.equal(s.step, 3);
  const a = s.items.find((i) => i.color === s.target);
  s.miss();
  s.returnToGuide();
  assert.equal(s.step, 2);
  s.finish();
  s.next();
  s.finish();
  s.next();
  assert(s.correction);
  s.finish();
  s.next();
  assert.equal(s.step, 4);
  assert.notEqual(s.items.find((i) => i.color === s.target).shape, a.shape);
  s.finish();
  assert.equal(s.skill.general, 1);
  assert.equal(s.skill.corrected, 1);
  assert.equal(s.skill.first, 1);
  assert.equal(s.skill.delayed, 0);
});
test("A criterion requires recent independent, delayed and generalization evidence", () => {
  const s = new Session("find", cfg);
  const row = s.skill;
  row.lastTime = 1;
  row.recent = [true, true];
  row.first = 2;
  assert.notEqual(standing(row, cfg), "Belirlenen öğrenme ölçütü karşılandı");
  row.delayed = 1;
  row.general = 1;
  assert.equal(standing(row, cfg), "Belirlenen öğrenme ölçütü karşılandı");
  row.recent = [true];
  assert.notEqual(standing(row, cfg), "Belirlenen öğrenme ölçütü karşılandı");
});
test("A last guided correction can end without trapping the learner", () => {
  const s = new Session("find", { ...cfg, count: 1 });
  s.miss();
  s.finish();
  assert(!s.complete);
  s.next();
  s.miss();
  s.finish();
  assert(s.complete);
  const l = new Session("learn", { ...cfg, count: 1 });
  l.setStep(3);
  l.miss();
  l.returnToGuide();
  l.skip();
  assert(l.complete);
});
test("Finite tones, equal early models, different reference shape and retained basket batch", () => {
  for (const color of colorKeys)
    assert.equal(
      new Set([-1, 0, 1].map((shade) => pigment({ color, shade }))).size,
      3,
    );
  const s = new Session("match", cfg);
  assert(s.items.every((i) => i.shape === s.sample.shape && i.shade === 0));
  const b = new Session("basket", { ...cfg, level: 5 });
  const first = b.items.map((i) => i.color);
  b.finish();
  b.next();
  assert.deepEqual(
    b.items.map((i) => i.color),
    first,
  );
  assert.equal(b.basketContents.length, 1);
});
test("Legacy unassigned snapshot, guests, named profiles, rename and delete stay isolated", () => {
  const map = new Map();
  globalThis.localStorage = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => map.delete(k),
  };
  const legacy = { mor: { solo: 4, wrong: 1, help: 1, seen: 0, trials: 5 } };
  localStorage.setItem("renk-atolyesi.progress", JSON.stringify(legacy));
  const p = new Profiles();
  assert.deepEqual(p.legacy.total, legacy);
  assert.deepEqual(p.data().skills, {});
  p.create("07");
  const first = p.active;
  new Session("find", cfg, p.data().skills).finish();
  p.persist();
  p.create("08");
  assert.deepEqual(p.data().skills, {});
  p.choose(first);
  p.rename("Kedi");
  assert(Object.keys(p.data().skills.find).length);
  const again = new Profiles();
  assert.equal(again.active, first);
  assert(again.data().skills.find);
  p.remove();
  assert.equal(p.active, "guest");
  assert(!p.entries.some((e) => e.id === first));
  assert.deepEqual(
    JSON.parse(localStorage.getItem("renk-atolyesi.progress")),
    legacy,
  );
});

test("Guidance stays simple while advanced independent lessons use the available options", () => {
  const s = new Session("learn", { ...cfg, level: 4, colors: colorKeys });
  s.setStep(2);
  assert.equal(s.items.length, 2);
  s.setStep(3);
  assert.equal(s.items.length, 4);
  s.setStep(4);
  assert.equal(s.items.length, 4);
});
