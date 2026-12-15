import { test } from "node:test"
import assert from "node:assert/strict"
import { legendFor, isoDurationToSeconds, denomination, postmark, splitTitle, whatsappLink, compactCount, filmFromApi, isoDuration, summary, type ApiVideo } from "./film.ts"

test("legend picks the country from the title", () => {
  assert.equal(legendFor("Stunning views of Lake Como : Italy").country, "it")
  assert.equal(legendFor("The Beauty Of Grindelwald Village In SwitzerlandCH").country, "ch")
  assert.equal(legendFor("යමුද ඉතාලියේ අපි හිම පදින්න ඉගෙනගන්න : Skiing in Italy").country, "it")
  assert.equal(legendFor("කුඩුම්බිගල | Kudumbigala | Sri Lanka").country, "lk")
  assert.equal(legendFor("නිට්ටෑවන් සිටි ගල් ගුහාව මේකද?").country, "lk")
  assert.equal(legendFor("Sunset").country, "xx")
})

test("ISO 8601 durations become seconds and denominations", () => {
  assert.equal(isoDurationToSeconds("PT1H2M3S"), 3723)
  assert.equal(isoDurationToSeconds("PT45S"), 45)
  assert.equal(isoDurationToSeconds("P0D"), 0)
  assert.equal(isoDurationToSeconds("garbage"), 0)
  assert.equal(denomination(3723), "1:02:03")
  assert.equal(denomination(724), "12:04")
  assert.equal(denomination(45), "0:45")
})

test("postmark is stable across time zones", () => {
  // 23:30 UTC on 16 June is 17 June in Colombo, wherever this runs.
  assert.equal(postmark("2025-06-16T23:30:00Z"), "17 JUN 2025")
  assert.equal(postmark("not a date"), "")
})

test("bilingual titles split into Sinhala and English lines", () => {
  assert.deepEqual(splitTitle("කුඩුම්බිගල | Kudumbigala | Sri Lanka"), { primary: "කුඩුම්බිගල", secondary: "Kudumbigala · Sri Lanka" })
  assert.deepEqual(splitTitle("Livigno ( Italy ) Winter"), { primary: "Livigno ( Italy ) Winter", secondary: null })
})

test("whatsapp link prefills only filled fields", () => {
  const url = new URL(whatsappLink("Hello Green Roamer", { Name: "Ama", Email: " ", Message: "Hi" }))
  assert.equal(url.host, "wa.me")
  assert.equal(url.pathname, "/94762722174")
  assert.equal(url.searchParams.get("text"), "Hello Green Roamer\nName: Ama\nMessage: Hi")
})

test("counts compact", () => {
  assert.equal(compactCount("8270"), "8.3K")
  assert.equal(compactCount("abc"), "0")
})

test("filmFromApi maps a videos.list item and skips premieres", () => {
  const item: ApiVideo = {
    id: "abc123",
    snippet: {
      title: "Walking Lake Como",
      publishedAt: "2025-06-01T10:00:00Z",
      tags: ["italy"],
      thumbnails: { high: { url: "https://i.ytimg.com/vi/abc123/hqdefault.jpg" }, standard: { url: "https://i.ytimg.com/vi/abc123/sddefault.jpg" } },
    },
    contentDetails: { duration: "PT12M5S" },
    statistics: { viewCount: "1520" },
  }
  const film = filmFromApi(item)
  assert.ok(film)
  assert.equal(film.seconds, 725)
  assert.equal(film.views, 1520)
  assert.equal(film.short, false)
  assert.equal(film.legend.country, "it")
  assert.equal(film.thumbLarge, "https://i.ytimg.com/vi/abc123/sddefault.jpg")

  const short = filmFromApi({ ...item, contentDetails: { duration: "PT45S" }, statistics: {} })
  assert.equal(short?.short, true)
  assert.equal(short?.views, 0)

  assert.equal(filmFromApi({ ...item, snippet: { ...item.snippet, liveBroadcastContent: "upcoming" } }), null)
})

test("legend does not match place names inside other words", () => {
  assert.equal(legendFor("Colombo, the capital of Sri Lanka").country, "lk")
  assert.equal(legendFor("Romantic sunset at Ella, Sri Lanka").country, "lk")
  assert.equal(legendFor("Old locomotive to Badulla Sri Lanka").country, "lk")
  assert.equal(legendFor("Aroma of Ceylon tea Nuwara Eliya").country, "lk")
  assert.equal(legendFor("Hospital road walk Kandy").country, "lk")
  assert.equal(legendFor("Umbrella gallery walk").country, "xx")
  assert.equal(legendFor("A day in Rome").country, "it")
  assert.equal(legendFor("Walking Galle Fort").country, "lk")
})

test("splitTitle drops hashtags and emoji but never empties a title", () => {
  assert.equal(splitTitle("Galle Doutch Fort #Galle#Gallefort#☕🏰").primary, "Galle Doutch Fort")
  assert.equal(splitTitle("Sri Lanka #Sooriyakanda#Kurulugala# 😋").primary, "Sri Lanka")
  assert.equal(splitTitle("#shorts").primary, "#shorts")
  assert.equal(splitTitle("ATHAMALA FALL  MATARA-#SRI LANKA#   😘😘😘").primary, "ATHAMALA FALL MATARA")
  assert.equal(splitTitle("Lugano Switzerland #Lugano#Lugano Switzerland # 🥰🥰🥰").primary, "Lugano Switzerland")
  assert.equal(splitTitle("Walk 🇨🇭 day👍🏽two").primary, "Walk day two")
  assert.equal(splitTitle("Part #2 of the walk").primary, "Part #2 of the walk")
  assert.equal(splitTitle("ශ්‍රී පාදය | Adam's Peak").primary, "ශ්‍රී පාදය")
})

test("isoDuration and summary feed VideoObject and meta tags", () => {
  assert.equal(isoDuration(754), "PT12M34S")
  assert.equal(isoDuration(3600), "PT1H")
  assert.equal(isoDuration(45), "PT45S")
  assert.equal(isoDuration(0), "PT0S")
  assert.equal(summary("Walk to Ella 🥰 #srilanka https://x.y/z\n\nMore", "fb"), "Walk to Ella More")
  assert.equal(summary("  ", "fallback"), "fallback")
  assert.ok(summary("word ".repeat(80), "fb").length <= 160)
})
