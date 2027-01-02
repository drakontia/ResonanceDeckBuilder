import { test, type WebFixtures } from "@e2e-dev/web"
import { expect, type TestFixtures } from "e2e"
import { decodePreset, encodePreset } from "../../utils/presetCodec"

const TINY_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO6M5x8AAAAASUVORK5CYII="

async function mockImages(browser: WebFixtures["browser"]) {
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
}

test.beforeEach(async ({ browser }) => {
  await mockImages(browser)
})

test("loads the deck builder and switches locales", async ({ app, browser, screen }) => {
  await app.open("/jp")

  await expect(browser.locator(".capture-content")).toBeVisible()
  await expect(browser).toHaveURL(/\/jp(?:\?|$)/)

  await screen.getByRole("button", { name: "言語" }).click()
  await screen.getByRole("button", { name: "EN", exact: true }).click()

  await expect(browser).toHaveURL(/\/en(?:\?|$)/)
  await expect(browser.locator(".capture-content")).toBeVisible()
})

test("opens and closes the help guide", async ({ app, screen }) => {
  await app.open("/jp")

  await screen.getByRole("button", { name: "ガイド" }).click()
  await expect(screen.getByText("ガイド", { exact: true }).last()).toBeVisible()
  await expect(screen.getByText("ローカルブラウザにデッキプリセットを保存します。")).toBeVisible()

  await screen.getByRole("button", { name: "Close", exact: true }).click()
  await expect(screen.getByText("ガイド", { exact: true }).last()).not.toBeVisible()
})

test("updates hand retention and enemy card priority", async ({ app, browser }) => {
  await app.open("/jp")

  const display = browser.locator(".hand-retention-control .hand-retention-display")
  await expect(display).toHaveText("0")
  await browser.locator(".hand-retention-control .hand-retention-button").last().click()
  await expect(display).toHaveText("1")

  await browser.locator("#otherCard").selectOption({ value: "2" })
  await expect(browser.locator("#otherCard")).toHaveValue("2")
})

test("keeps hand retention within its allowed range", async ({ app, browser }) => {
  await app.open("/jp")
  const buttons = browser.locator(".hand-retention-control .hand-retention-button")
  const display = browser.locator(".hand-retention-control .hand-retention-display")
  await buttons.first().click()
  await expect(display).toHaveText("0")
  for (let count = 0; count < 6; count++) {
    await buttons.last().click()
  }
  await expect(display).toHaveText("5")
})

test("saves a named deck and restores it after clearing", async ({ app, browser, screen }) => {
  await app.open("/jp")
  await importGamePreset(browser, screen)

  await screen.getByRole("button", { name: "保存" }).click()
  await expect(browser.locator("#deck-selection")).toBeVisible()
  await browser.locator("#deck-name").fill("E2Eデッキ")
  await browser.locator(".neon-modal-backdrop").getByRole("button", { name: "保存", exact: true }).click()

  await expect(screen.getByText("保存されました。")).toBeVisible()
  await screen.getByRole("button", { name: "クリア" }).click()
  await expect(browser.locator(".character-slot-filled")).toHaveCount(0)

  await screen.getByRole("button", { name: "読み込む" }).click()
  await expect(screen.getByText("E2Eデッキ", { exact: true })).toBeVisible()
  await screen.getByText("E2Eデッキ", { exact: true }).click()
  await expect(screen.getByRole("button", { name: "読込" })).toBeEnabled()
  await screen.getByRole("button", { name: "読込" }).click()

  await expect(browser.locator(".character-slot-filled")).toHaveCount(1)
  await expect(browser.locator(".skill-card")).toHaveCount(7)
})

test("opens and closes the character search", async ({ app, browser, screen }) => {
  await app.open("/jp")

  const emptySlots = browser.locator(".capture-content div.cursor-pointer").filter({ has: browser.locator("svg") })
  await emptySlots.first().click()

  await expect(screen.getByText("キャラクター選択", { exact: true })).toBeVisible()
  await expect(screen.getByPlaceholder("キャラクター検索")).toBeVisible()

  await screen.getByRole("button", { name: "閉じる" }).click()
  await expect(screen.getByPlaceholder("キャラクター検索")).not.toBeVisible()
})

test("shows an empty result for an unmatched character search", async ({ app, browser, screen }) => {
  await app.open("/jp")
  await browser.locator(".capture-content div.cursor-pointer").filter({ has: browser.locator("svg") }).first().click()
  await screen.getByPlaceholder("キャラクター検索").fill("no-such-character-12345")

  await expect(screen.getByText("キャラクターが見つかりません")).toBeVisible()
})

test("retains a saved deck after reloading the page", async ({ app, browser, screen }) => {
  await app.open("/jp")
  await importGamePreset(browser, screen)
  await screen.getByRole("button", { name: "保存" }).click()
  await browser.locator("#deck-name").fill("Reload deck")
  await browser.locator(".neon-modal-backdrop").getByRole("button", { name: "保存", exact: true }).click()
  await screen.getByText("保存されました。").waitFor()
  await browser.reload()
  await screen.getByRole("button", { name: "読み込む" }).click()

  await expect(screen.getByText("Reload deck", { exact: true })).toBeVisible()
})

test("clears the current deck and shows confirmation", async ({ app, browser, screen }) => {
  await app.open("/jp")

  await screen.getByRole("button", { name: "クリア" }).click()

  await expect(screen.getByText("プリセットが初期化されました。")).toBeVisible()
  await expect(browser.locator(".character-slot-filled")).toHaveCount(0)
})

test("selects a character and updates the character slot", async ({ app, browser, screen }) => {
  await app.open("/jp")

  await browser.locator(".capture-content div.cursor-pointer").filter({ has: browser.locator("svg") }).first().click()
  await screen.getByText("カタス", { exact: true }).click()

  await expect(browser.locator(".character-slot-filled")).toHaveCount(1)
  await expect(screen.getByText("カタス", { exact: true }).last()).toBeVisible()
})

test("switches between skill and deck statistics tabs", async ({ app, screen }) => {
  await app.open("/jp")

  await screen.getByRole("button", { name: "統計", exact: true }).click()
  await expect(screen.getByText("派生カードを含む", { exact: true })).toBeVisible()

  await screen.getByRole("button", { name: "優先順位", exact: true }).click()
  await expect(screen.getByText("スキルカードなし", { exact: true })).toBeVisible()
})

test("shows battle settings on a mobile viewport", async ({ app, browser }) => {
  await browser.setViewport({ width: 390, height: 844 })
  await app.open("/jp")

  await expect(browser.locator(".capture-content")).toBeVisible()
  await expect(browser.locator("#isLeaderCardOn")).toBeAttached()
  await expect(browser.locator("#isSpCardOn")).toBeAttached()

  await browser.locator("#isLeaderCardOn").check()
  await expect(browser.locator("#isLeaderCardOn")).toBeChecked()

  await browser.locator("#isSpCardOn").check()
  await expect(browser.locator("#isSpCardOn")).toBeChecked()

  const documentWidth = await browser.evaluate(() => document.documentElement.scrollWidth)
  expect(documentWidth).toBeLessThanOrEqual(390)
})

const GAME_PRESET = {
  roleList: [10000004, -1, -1, -1, -1],
  header: 10000004,
  cardList: [
    { id: 10600034, useType: 1, useParam: -1, targetType: 0, equipIdList: [] },
    { id: 10600005, useType: 1, useParam: -1, targetType: 0, equipIdList: [] },
  ],
  cardIdMap: { "10600034": 1, "10600005": 1 },
  isLeaderCardOn: true,
  isSpCardOn: true,
  keepCardNum: 0,
  discardType: 1,
  otherCard: 0,
}

const TWO_CHARACTER_PRESET = {
  ...GAME_PRESET,
  roleList: [10000004, 10000025, -1, -1, -1],
}

async function importGamePreset(browser: WebFixtures["browser"], screen: TestFixtures["screen"], preset = GAME_PRESET) {
  await browser.evaluate(async (code) => { await navigator.clipboard.writeText(code); return null }, encodePreset(preset))
  await screen.getByRole("button", { name: "クリップボードからインポート" }).click()
  await expect(screen.getByText("インポート成功！")).toBeVisible()
}

test("equips a weapon to a selected character", async ({ app, browser, screen }) => {
  await app.open("/jp")

  await browser.locator(".capture-content div.cursor-pointer").filter({ has: browser.locator("svg") }).first().click()
  await screen.getByRole("heading", { name: "カタス", exact: true }).click()
  await browser.locator(".equipment-slot-empty").first().click()
  await screen.getByText("ブルーイリュージョン", { exact: true }).last().click()

  await expect(browser.locator('img[alt="ブルーイリュージョン"]')).toBeVisible()
  await expect(screen.getByRole("heading", { name: "武器を選択", exact: true })).not.toBeVisible()
})

test("changes a card usage condition and its numeric option", async ({ app, browser, screen }) => {
  await app.open("/jp")
  await importGamePreset(browser, screen)

  await browser.locator(".skill-card").first().click()
  const condition = browser.locator(".skill-option").nth(2)
  await condition.click()
  await expect(condition).toHaveAttribute("class", /skill-option-selected/)
  await condition.getByRole("button").last().click()
  await expect(condition).toContainText("1")

  await screen.getByRole("button", { name: "閉じる", exact: true }).click()
  await expect(browser.locator(".skill-card").first()).toContainText("手札数≤: 1")
})

test("reorders imported cards with drag and drop", async ({ app, browser, screen }) => {
  await app.open("/jp")
  await importGamePreset(browser, screen)

  const sortableCards = browser.locator('[aria-roledescription="sortable"]')
  const firstCard = sortableCards.nth(0)
  const secondCard = sortableCards.nth(1)
  await firstCard.scrollIntoView()
  const firstBox = await firstCard.boundingBox()
  const secondBox = await secondCard.boundingBox()
  expect(firstBox).not.toBeNull()
  expect(secondBox).not.toBeNull()

  const before = await browser.locator(".skill-card").allTextContents()
  await browser.mouse.move(firstBox!.x + firstBox!.width / 2, firstBox!.y + firstBox!.height / 2)
  await browser.mouse.down()
  for (let step = 1; step <= 10; step++) {
    const x = firstBox!.x + firstBox!.width / 2 + (secondBox!.x - firstBox!.x) * step / 10
    const y = firstBox!.y + firstBox!.height / 2 + (secondBox!.y - firstBox!.y) * step / 10
    await browser.mouse.move(x, y)
  }
  await browser.mouse.up()

  await expect.poll(() => browser.locator(".skill-card").allTextContents()).not.toEqual(before)
})

test("imports and exports a game preset through the clipboard", async ({ app, browser, screen }) => {
  await app.open("/jp")
  await importGamePreset(browser, screen)
  await expect(browser.locator(".character-slot-filled")).toHaveCount(1)
  await expect(browser.locator(".skill-card")).toHaveCount(7)

  await screen.getByRole("button", { name: "クリップボードへエクスポート" }).click()
  await expect(screen.getByText("エクスポート成功！")).toBeVisible()
  const exportedCode = await browser.evaluate(() => navigator.clipboard.readText())
  const exportedPreset = decodePreset<typeof GAME_PRESET>(exportedCode)

  expect(exportedPreset).not.toBeNull()
  expect(exportedPreset?.roleList[0]).toBe(10000004)
  expect(exportedPreset?.cardList.length).toBeGreaterThanOrEqual(2)
})

test("shares a deck URL and restores the deck when opened", async ({ app, browser, screen }) => {
  await app.open("/jp")
  await importGamePreset(browser, screen)

  await browser.locator(".share-button").click()
  await expect(screen.getByText("共有リンクをクリップボードにコピーしました！")).toBeVisible()
  const shareUrl = await browser.evaluate(() => navigator.clipboard.readText())
  expect(shareUrl).toMatch(/\/jp\?code=/)

  await browser.newTab()
  await app.open(shareUrl)
  await expect(browser.locator(".character-slot-filled")).toHaveCount(1)
  await expect(browser.locator(".skill-card")).toHaveCount(7)
})

test("keeps the current deck unchanged when an invalid code is imported", async ({ app, browser, screen }) => {
  await app.open("/jp")
  await importGamePreset(browser, screen)

  await browser.evaluate(async () => { await navigator.clipboard.writeText("not-a-valid-game-code"); return null })
  await screen.getByRole("button", { name: "クリップボードからインポート" }).click()

  await expect(screen.getByText("インポート失敗！")).toBeVisible()
  await expect(browser.locator(".character-slot-filled")).toHaveCount(1)
  await expect(browser.locator(".skill-card")).toHaveCount(7)
})

test("equips and removes armor and an accessory", async ({ app, browser, screen }) => {
  await app.open("/jp")
  await browser.locator(".capture-content div.cursor-pointer").filter({ has: browser.locator("svg") }).first().click()
  await screen.getByRole("heading", { name: "カタス", exact: true }).click()

  const equipmentSlots = browser.locator(".capture-content .grid.grid-cols-5 > div:first-child .grid.grid-cols-3 > div")
  for (const slotIndex of [1, 2]) {
    const slot = equipmentSlots.nth(slotIndex)
    await slot.click()
    await browser.locator(".equipment-card").first().click()
    await expect(slot).not.toHaveAttribute("class", /equipment-slot-empty/)

    await slot.click()
    await browser.locator(".grid.grid-cols-4 > div").first().click()
    await expect(slot).toHaveAttribute("class", /equipment-slot-empty/)
  }
})

test("changes the leader to another selected character", async ({ app, browser, screen }) => {
  await app.open("/jp")
  await importGamePreset(browser, screen, TWO_CHARACTER_PRESET)
  await expect(browser.locator(".character-slot-filled")).toHaveCount(2)

  const slots = browser.locator(".character-slot-filled")
  await expect(slots.nth(0).getByRole("button", { name: "リーダーに設定" })).toHaveCount(0)
  await slots.nth(1).getByRole("button", { name: "リーダーに設定" }).click()

  await expect(slots.nth(0).getByRole("button", { name: "リーダーに設定" })).toBeVisible()
  await expect(slots.nth(1).getByRole("button", { name: "リーダーに設定" })).toHaveCount(0)
})

test("removes a character from its slot", async ({ app, browser, screen }) => {
  await app.open("/jp")
  await importGamePreset(browser, screen)

  await browser.locator(".character-slot-filled").first().click()
  await screen.getByText("なし", { exact: true }).click()

  await expect(browser.locator(".character-slot-filled")).toHaveCount(0)
})

test("sets a character awakening stage from character details", async ({ app, browser, screen }) => {
  await app.open("/jp")
  await importGamePreset(browser, screen)

  await browser.locator(".character-slot-filled").first().getByRole("button", { name: "キャラクター詳細" }).click()
  await screen.getByRole("button", { name: "覚醒", exact: true }).click()
  await screen.getByText("Lv. 1", { exact: true }).click()

  await expect(browser.locator(".character-slot-filled .bg-purple-600").last()).toContainText("1")
})
