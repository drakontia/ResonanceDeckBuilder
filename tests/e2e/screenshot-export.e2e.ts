import { test } from "@e2e-dev/web"
import { expect } from "e2e"

const TINY_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO6M5x8AAAAASUVORK5CYII="

test.describe("screenshot export", () => {
  test("exports the deck as a downloadable PNG", async ({ app, browser }) => {
    await browser.route("https://patchwiki.biligame.com/images/resonance/**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "image/png",
        headers: {
          "access-control-allow-origin": "*",
          "cache-control": "no-store",
        },
        body: Buffer.from(TINY_PNG_BASE64, "base64"),
      })
    })
    await app.open("/jp")
    await browser.locator(".capture-content").waitFor()

    const download = await browser.waitForDownload(() => browser.locator("button.screenshot-button").click())

    expect(download.suggestedFilename).toMatch(/^deck-builder-screenshot-.*\.png$/)
  })
})
