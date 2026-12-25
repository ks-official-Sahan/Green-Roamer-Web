import { test } from "node:test"
import assert from "node:assert/strict"
import { claimRefresh, GAP_SECONDS } from "./refresh-limit.ts"

// The module keeps its own clock state, so each test starts later than the last.
const at = (n: number) => n * 10 * GAP_SECONDS * 1000

test("one caller wins, then this instance waits without asking Redis", async () => {
  let calls = 0
  const free = async () => (calls++, [{ result: "OK" }, { result: GAP_SECONDS }])
  assert.equal(await claimRefresh(free, at(1)), 0)
  assert.equal(await claimRefresh(free, at(1) + 1000), GAP_SECONDS - 1)
  assert.equal(calls, 1)
  assert.equal(await claimRefresh(free, at(1) + GAP_SECONDS * 1000), 0)
})

test("a lock held by another instance refuses for its remaining time", async () => {
  const held = async () => [{ result: null }, { result: 40 }]
  assert.equal(await claimRefresh(held, at(2)), 40)
  assert.equal(await claimRefresh(held, at(2) + 39_000), 1)
})

test("a nonsense answer refuses", async () => {
  assert.equal(await claimRefresh(async () => [], at(3)), GAP_SECONDS)
})

test("without Redis the limit is per instance", async () => {
  const down = async () => { throw new Error("down") }
  assert.equal(await claimRefresh(down, at(4)), 0)
  assert.equal(await claimRefresh(down, at(4) + 1), GAP_SECONDS)
})

test("two calls at once in one instance: only one passes", async () => {
  const free = async () => [{ result: "OK" }, { result: GAP_SECONDS }]
  assert.deepEqual(await Promise.all([claimRefresh(free, at(5)), claimRefresh(free, at(5))]), [0, GAP_SECONDS])
})
