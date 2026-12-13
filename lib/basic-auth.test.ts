import { test } from "node:test"
import assert from "node:assert/strict"
import { parseBasicAuth, safeEqual } from "./basic-auth.ts"

const basic = (raw: string) => `Basic ${Buffer.from(raw, "utf8").toString("base64")}`

test("parses user and password from an Authorization header", () => {
  assert.deepEqual(parseBasicAuth(basic("admin:s3cret")), { user: "admin", pass: "s3cret" })
})

test("splits on the first colon only, so the password can contain colons", () => {
  assert.deepEqual(parseBasicAuth(basic("admin:pa:ss:")), { user: "admin", pass: "pa:ss:" })
})

test("decodes UTF-8 credentials", () => {
  assert.deepEqual(parseBasicAuth(basic("admín:päss")), { user: "admín", pass: "päss" })
})

test("rejects missing, non-Basic, malformed or colon-less headers", () => {
  assert.equal(parseBasicAuth(null), null)
  assert.equal(parseBasicAuth(""), null)
  assert.equal(parseBasicAuth("Bearer abc"), null)
  assert.equal(parseBasicAuth("Basic !!!not-base64"), null)
  assert.equal(parseBasicAuth(basic("nocolon")), null)
})

test("safeEqual matches equal strings and rejects different ones", async () => {
  assert.equal(await safeEqual("admin", "admin"), true)
  assert.equal(await safeEqual("admin", "admin2"), false)
  assert.equal(await safeEqual("admin", "Admin"), false)
  assert.equal(await safeEqual("", ""), true)
  assert.equal(await safeEqual("", "x"), false)
})
