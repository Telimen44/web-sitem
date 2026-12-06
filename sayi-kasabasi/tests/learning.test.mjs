import test from "node:test"
import assert from "node:assert/strict"
import {
  createLearner,
  nextTask,
  respond,
  help,
  pick,
  removeItem,
  skillStatus,
  goals,
  writing,
  recommend,
} from "../src/learning.ts"
const now = Date.UTC(2026, 11, 6)
function learner() {
  return createLearner("test", "Bahçe", 17)
}
function practice(p, score = () => true) {
  const t = nextTask(p, now)
  if (!score(t)) respond(p, false, "yanlış", now)
  respond(p, true, "", now)
  return t
}
function learned(p, skill) {
  return skillStatus(p, skill, now) === "Öğrenildi"
}
test("Tanışma turu önce modeli gösterir, sepetteki örneği bağımsız başarı saymaz", () => {
  const p = learner()
  assert.equal(practice(p).phase, "model")
  assert.equal(practice(p).phase, "guided")
  assert.equal(p.history.length, 0)
  assert.equal(nextTask(p, now).skill, "same")
})
test("Ön koşulları karşılayan çocuk 1'in tüm matematik becerilerine ve yazımına ulaşır", () => {
  const p = learner()
  for (let i = 0; i < 180 && !goals.every((g) => learned(p, g.id)); i++) {
    const t = nextTask(p, now)
    if (!t.welcome)
      for (const req of goals.find((g) => g.id === t.skill).requires)
        assert.ok(learned(p, req))
    practice(p)
  }
  assert.ok(goals.every((g) => learned(p, g.id)))
  assert.ok(
    p.history.every(
      (t) => typeof t.id === "number" && !["2", "6", "9"].includes(t.skill),
    ),
  )
})
test("Hakimiyet için bağımsız ilk yanıt ve farklı örnekler gerekir", () => {
  const p = learner()
  p.welcomeStep = 2
  for (let i = 0; i < 28; i++) {
    const t = nextTask(p, now)
    if (t.phase === "independent") help(t)
    practice(p)
  }
  assert.ok(!learned(p, "same"))
  assert.ok(p.history.every((t) => !t.independent))
  assert.equal(recommend(p, now).goal.id, "same")
})
test("Aynı yanlış cevabı ve teslimi iki kez kaydetmez", () => {
  const p = learner()
  p.welcomeStep = 2
  practice(p)
  practice(p)
  const t = nextTask(p, now)
  assert.equal(t.phase, "independent")
  assert.equal(respond(p, false, "seçim 1", now), "support")
  assert.equal(respond(p, false, "seçim 1", now), "repeat")
  respond(p, true, "", now)
  assert.equal(respond(p, true, "", now), "closed")
  const trial = p.history.at(-1)
  assert.deepEqual(trial.errors, ["seçim 1"])
  assert.equal(trial.first, false)
  assert.equal(trial.independent, false)
})
test("Bir nesnenin art arda seçimi sayıyı artırmaz, miktarı oluşturmak denemeyi bitirmez", () => {
  const p = learner(),
    t = nextTask(p, now)
  pick(t, 0)
  pick(t, 0)
  pick(t, 2)
  pick(t, 4)
  assert.deepEqual(t.selected, [0, 2])
  removeItem(t, 0)
  assert.deepEqual(t.selected, [2])
  assert.equal(p.history.length, 0)
  assert.ok(p.task)
})
test("Aynı tohum aynı sırayı üretir, konum değişir ve kesilen görev aynen sürer", () => {
  const a = learner(),
    b = learner(),
    positions = new Set()
  for (let i = 0; i < 20; i++) {
    const t = nextTask(a, now)
    assert.deepEqual(t, nextTask(b, now))
    positions.add(t.options[0])
    practice(a)
    practice(b)
  }
  assert.ok(positions.size > 1)
  const t = nextTask(a, now)
  t.held = 1
  t.selected = [0]
  help(t)
  t.strokes = [
    [
      [0.4, 0.1],
      [0.5, 0.3],
    ],
  ]
  assert.deepEqual(nextTask(JSON.parse(JSON.stringify(a)), now), t)
  assert.notDeepEqual(a.task, b.task)
})
test("Yazma güçlüğü ve eksik genelleme birbirinden bağımsız izlenir", () => {
  const p = learner()
  for (let i = 0; i < 180; i++)
    practice(p, (t) => !["write", "transfer"].includes(t.skill))
  assert.ok(learned(p, "symbol"))
  assert.ok(learned(p, "make"))
  assert.ok(!learned(p, "transfer"))
  assert.ok(!learned(p, "write"))
  p.settings.writing = false
  assert.notEqual(recommend(p, now).goal.id, "write")
})
test("Unutulan beceri bir model, rehberli alıştırma ve bağımsız kontrolle yeniden çalışılır", () => {
  const p = learner()
  while (!learned(p, "same")) practice(p)
  const future = now + 3 * 86400000
  const r = nextTask(p, future)
  assert.equal(r.skill, "same")
  assert.ok(r.review)
  respond(p, false, "yanlış", future)
  respond(p, true, "", future)
  assert.equal(skillStatus(p, "same", future), "Yeniden öğretim")
  for (const expected of ["model", "guided", "independent"]) {
    assert.equal(nextTask(p, future).phase, expected)
    respond(p, true, "", future)
  }
  assert.equal(skillStatus(p, "same", future), "Öğrenildi")
})
test("Öğretmen tanıtım yaptığında bilinmeyen hedefe bağımsız puan verilmez", () => {
  const p = learner()
  p.settings.mode = "teach"
  p.settings.target = "read"
  assert.equal(practice(p).phase, "model")
  assert.equal(practice(p).phase, "guided")
  assert.ok(p.history.every((t) => !t.independent))
})
test("Yazım örnekleri · 4 geçerli biçim ve 7 geçersiz iz", () => {
  const valid = [
    [
      [
        [0.51, 0.2],
        [0.51, 0.82],
      ],
    ],
    [
      [
        [0.39, 0.34],
        [0.54, 0.19],
        [0.54, 0.83],
      ],
    ],
    [
      [
        [0.4, 0.31],
        [0.52, 0.19],
      ],
      [
        [0.52, 0.19],
        [0.53, 0.81],
      ],
    ],
    [
      [
        [0.52, 0.2],
        [0.53, 0.4],
        [0.55, 0.62],
        [0.53, 0.81],
      ],
    ],
  ]
  const invalid = [
    [],
    [[[0.54, 0.2]]],
    [
      [
        [0.2, 0.5],
        [0.9, 0.5],
      ],
    ],
    [
      [
        [0.55, 0.8],
        [0.54, 0.2],
      ],
    ],
    [
      [
        [0.52, 0.4],
        [0.55, 0.54],
      ],
    ],
    [
      [
        [0.2, 0.2],
        [0.7, 0.4],
        [0.3, 0.5],
        [0.8, 0.8],
      ],
    ],
    [
      [
        [0.54, 0.19],
        [0.54, 0.35],
      ],
      [
        [0.54, 0.65],
        [0.54, 0.82],
      ],
    ],
  ]
  for (const x of valid)
    assert.equal(writing(x, 0.12, true), true, JSON.stringify(x))
  for (const x of invalid)
    assert.equal(writing(x, 0.12, true), false, JSON.stringify(x))
})
