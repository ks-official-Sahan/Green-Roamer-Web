import { test } from "node:test"
import assert from "node:assert/strict"
import { DAILY_BUDGET, QuotaError, quotaDay, reserve, type Counter } from "./youtube-quota.ts"

const memory = (start = 0) => {
  const totals = new Map<string, number>()
  const counter: Counter = async (key, units) => {
    const next = (totals.get(key) ?? start) + units
    totals.set(key, next)
    return next
  }
  return { counter, totals }
}

const noon = new Date("2026-12-18T20:00:00Z")

test("allows calls up to the budget and blocks the first one past it", async () => {
  const { counter } = memory(DAILY_BUDGET - 2)
  await reserve(1, counter, noon)
  await reserve(1, counter, noon)
  await assert.rejects(reserve(1, counter, noon), QuotaError)
  await assert.rejects(reserve(1, counter, noon), QuotaError)
})

test("a call that would cross the budget is blocked even when part of it fits", async () => {
  await assert.rejects(reserve(5, memory(DAILY_BUDGET - 2).counter, noon), QuotaError)
})

test("fails closed when the store is missing, down or answers nonsense", async () => {
  const saved = process.env.UPSTASH_REDIS_REST_URL
  delete process.env.UPSTASH_REDIS_REST_URL
  try {
    await assert.rejects(reserve(1, undefined, noon), QuotaError)
  } finally {
    if (saved !== undefined) process.env.UPSTASH_REDIS_REST_URL = saved
  }
  await assert.rejects(reserve(1, async () => { throw new Error("ECONNRESET") }, noon), QuotaError)
  await assert.rejects(reserve(1, async () => Number.NaN, noon), QuotaError)
})

test("rejects a zero, negative or fractional unit count", async () => {
  for (const units of [0, -1, 0.5]) await assert.rejects(reserve(units, memory().counter, noon), QuotaError)
})

test("the day rolls over at midnight Pacific time, like Google's quota", async () => {
  assert.equal(quotaDay(new Date("2026-12-18T07:59:59Z")), "2026-12-17")
  assert.equal(quotaDay(new Date("2026-12-18T08:00:00Z")), "2026-12-18")
  assert.equal(quotaDay(new Date("2026-07-18T06:59:59Z")), "2026-07-17")
  assert.equal(quotaDay(new Date("2026-07-18T07:00:00Z")), "2026-07-18")
  const { counter, totals } = memory()
  await reserve(1, counter, new Date("2026-12-18T07:00:00Z"))
  await reserve(1, counter, new Date("2026-12-18T09:00:00Z"))
  assert.deepEqual([...totals.keys()], ["greenroamer:youtube-units:2026-12-17", "greenroamer:youtube-units:2026-12-18"])
})
