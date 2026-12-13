import { test } from "node:test"
import assert from "node:assert/strict"
import loader from "./image-loader.mjs"

test("Cloudinary uploads get a width transform at or above the ask", () => {
  const src = "https://res.cloudinary.com/demo/image/upload/v1/trip.jpg"
  assert.equal(loader({ src, width: 640 }), "https://res.cloudinary.com/demo/image/upload/w_768,q_auto,f_auto/v1/trip.jpg")
  assert.equal(loader({ src, width: 3840 }), "https://res.cloudinary.com/demo/image/upload/w_1920,q_auto,f_auto/v1/trip.jpg")
})

test("anything else goes out unchanged", () => {
  for (const src of ["https://i.ytimg.com/vi/x/hqdefault.jpg", "https://images.unsplash.com/a.jpg", "/placeholder.jpg", "/placeholder.svg"])
    assert.equal(loader({ src, width: 640 }), src)
})
