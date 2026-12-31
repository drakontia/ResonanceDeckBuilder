import { expect, test, type Page } from "@playwright/test"
import { decodePreset, encodePreset } from "../../utils/presetCodec"

const TINY_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO6M5x8AAAAASUVORK5CYII="

async function mockImages(page: Page) {
  await page.route("https://patchwiki.biligame.com/images/resonance/**", async (route) => {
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

test.beforeEach(async ({ page }) => {
  await mockImages(page)
  await page.addInitScript(() => localStorage.clear())
})

test("loads the deck builder and switches locales", async ({ page }) => {
  await page.goto("/jp")

  await expect(page.locator(".capture-content")).toBeVisible()
  await expect(page).toHaveURL(/\/jp(?:\?|$)/)

  await page.getByRole("button", { name: "言語" }).click()
  await page.getByRole("button", { name: "EN", exact: true }).click()

  await expect(page).toHaveURL(/\/en(?:\?|$)/)
  await expect(page.locator(".capture-content")).toBeVisible()
})

test("opens and closes the help guide", async ({ page }) => {
  await page.goto("/jp")

  await page.getByRole("button", { name: "ガイド" }).click()
  await expect(page.getByText("ガイド", { exact: true }).last()).toBeVisible()
  await expect(page.getByText("ローカルブラウザにデッキプリセットを保存します。")).toBeVisible()

  await page.getByRole("button", { name: "Close", exact: true }).click()
  await expect(page.getByText("ガイド", { exact: true }).last()).not.toBeVisible()
})

test("updates hand retention and enemy card priority", async ({ page }) => {
  await page.goto("/jp")

  const control = page.locator(".hand-retention-control")
  await expect(control.locator(".hand-retention-display")).toHaveText("0")
  await control.locator(".hand-retention-button").last().click()
  await expect(control.locator(".hand-retention-display")).toHaveText("1")

  await page.locator("#otherCard").selectOption("2")
  await expect(page.locator("#otherCard")).toHaveValue("2")
})

test("saves a named deck and restores it after clearing", async ({ page }) => {
  await page.goto("/jp")
  await importGamePreset(page)

  await page.getByRole("button", { name: "保存" }).click()
  await expect(page.locator("#deck-selection")).toBeVisible()
  await page.locator("#deck-name").fill("E2Eデッキ")
  await page.locator("#modal-2").getByRole("button", { name: "保存", exact: true }).click()

  await expect(page.getByText("保存されました。")).toBeVisible()
  await page.getByRole("button", { name: "クリア" }).click()
  await expect(page.locator(".character-slot-filled")).toHaveCount(0)

  await page.getByRole("button", { name: "読み込む" }).click()
  await expect(page.getByText("E2Eデッキ", { exact: true })).toBeVisible()
  await page.getByText("E2Eデッキ", { exact: true }).click()
  await expect(page.getByRole("button", { name: "読込" })).toBeEnabled()
  await page.getByRole("button", { name: "読込" }).click()

  await expect(page.locator(".character-slot-filled")).toHaveCount(1)
  await expect(page.locator(".skill-card")).toHaveCount(7)
})

test("opens and closes the character search", async ({ page }) => {
  await page.goto("/jp")

  const emptySlots = page.locator(".capture-content").locator("div.cursor-pointer").filter({ has: page.locator("svg") })
  await emptySlots.first().click()

  await expect(page.getByText("キャラクター選択", { exact: true })).toBeVisible()
  await expect(page.getByPlaceholder("キャラクター検索")).toBeVisible()

  await page.getByRole("button", { name: "閉じる" }).click()
  await expect(page.getByPlaceholder("キャラクター検索")).not.toBeVisible()
})

test("clears the current deck and shows confirmation", async ({ page }) => {
  await page.goto("/jp")

  await page.getByRole("button", { name: "クリア" }).click()

  await expect(page.getByText("プリセットが初期化されました。")).toBeVisible()
  await expect(page.locator(".character-slot-filled")).toHaveCount(0)
})

test("selects a character and updates the character slot", async ({ page }) => {
  await page.goto("/jp")

  await page.locator(".capture-content").locator("div.cursor-pointer").filter({ has: page.locator("svg") }).first().click()
  await page.getByText("カタス", { exact: true }).click()

  await expect(page.locator(".character-slot-filled")).toHaveCount(1)
  await expect(page.getByText("カタス", { exact: true }).last()).toBeVisible()
})

test("switches between skill and deck statistics tabs", async ({ page }) => {
  await page.goto("/jp")

  await page.getByRole("button", { name: "統計", exact: true }).click()
  await expect(page.getByText("派生カードを含む", { exact: true })).toBeVisible()

  await page.getByRole("button", { name: "優先順位", exact: true }).click()
  await expect(page.getByText("スキルカードなし", { exact: true })).toBeVisible()
})

test("loads every supported locale", async ({ page }) => {
  for (const locale of ["jp", "en", "ko", "cn", "tw"]) {
    await page.goto(`/${locale}`)
    await expect(page).toHaveURL(new RegExp(`/${locale}(?:\\?|$)`))
    await expect(page.locator(".capture-content")).toBeVisible()
  }
})

test("shows battle settings on a mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/jp")

  await expect(page.locator(".capture-content")).toBeVisible()
  await expect(page.locator("#isLeaderCardOn")).toBeAttached()
  await expect(page.locator("#isSpCardOn")).toBeAttached()

  await page.locator("#isLeaderCardOn").check()
  await expect(page.locator("#isLeaderCardOn")).toBeChecked()

  await page.locator("#isSpCardOn").check()
  await expect(page.locator("#isSpCardOn")).toBeChecked()

  const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth)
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

async function importGamePreset(page: Page, preset = GAME_PRESET) {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
  await page.evaluate((code) => navigator.clipboard.writeText(code), encodePreset(preset))
  await page.getByRole("button", { name: "クリップボードからインポート" }).click()
  await expect(page.getByText("インポート成功！")).toBeVisible()
}

test("equips a weapon to a selected character", async ({ page }) => {
  await page.goto("/jp")

  await page.locator(".capture-content").locator("div.cursor-pointer").filter({ has: page.locator("svg") }).first().click()
  await page.getByRole("heading", { name: "カタス", exact: true }).click()
  await page.locator(".equipment-slot-empty").first().click()
  await page.getByText("ブルーイリュージョン", { exact: true }).last().click()

  await expect(page.locator('img[alt="ブルーイリュージョン"]')).toBeVisible()
  await expect(page.getByRole("heading", { name: "武器を選択", exact: true })).not.toBeVisible()
})

test("changes a card usage condition and its numeric option", async ({ page }) => {
  await page.goto("/jp")
  await importGamePreset(page)

  await page.locator(".skill-card").first().click()
  const condition = page.locator(".skill-option").nth(2)
  await condition.click()
  await expect(condition).toHaveClass(/skill-option-selected/)
  await condition.getByRole("button").last().click()
  await expect(condition).toContainText("1")

  await page.getByRole("button", { name: "閉じる", exact: true }).click()
  await expect(page.locator(".skill-card").first()).toContainText("手札数≤: 1")
})

test("reorders imported cards with drag and drop", async ({ page }) => {
  await page.goto("/jp")
  await importGamePreset(page)

  const sortableCards = page.locator('[aria-roledescription="sortable"]')
  const firstCard = sortableCards.nth(0)
  const secondCard = sortableCards.nth(1)
  await firstCard.scrollIntoViewIfNeeded()
  const firstBox = await firstCard.boundingBox()
  const secondBox = await secondCard.boundingBox()
  expect(firstBox).not.toBeNull()
  expect(secondBox).not.toBeNull()

  const before = await page.locator(".skill-card").allTextContents()
  await page.mouse.move(firstBox!.x + firstBox!.width / 2, firstBox!.y + firstBox!.height / 2)
  await page.mouse.down()
  await page.mouse.move(secondBox!.x + secondBox!.width / 2, secondBox!.y + secondBox!.height / 2, { steps: 10 })
  await page.mouse.up()

  await expect.poll(() => page.locator(".skill-card").allTextContents()).not.toEqual(before)
})

test("imports and exports a game preset through the clipboard", async ({ page }) => {
  await page.goto("/jp")
  await importGamePreset(page)
  await expect(page.locator(".character-slot-filled")).toHaveCount(1)
  await expect(page.locator(".skill-card")).toHaveCount(7)

  await page.getByRole("button", { name: "クリップボードへエクスポート" }).click()
  await expect(page.getByText("エクスポート成功！")).toBeVisible()
  const exportedCode = await page.evaluate(() => navigator.clipboard.readText())
  const exportedPreset = decodePreset<typeof GAME_PRESET>(exportedCode)

  expect(exportedPreset).not.toBeNull()
  expect(exportedPreset?.roleList[0]).toBe(10000004)
  expect(exportedPreset?.cardList.length).toBeGreaterThanOrEqual(2)
})

test("shares a deck URL and restores the deck when opened", async ({ page, context }) => {
  await page.goto("/jp")
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
  await importGamePreset(page)

  await page.locator(".share-button").click()
  await expect(page.getByText("共有リンクをクリップボードにコピーしました！")).toBeVisible()
  const shareUrl = await page.evaluate(() => navigator.clipboard.readText())
  expect(shareUrl).toMatch(/\/jp\?code=/)

  const sharedPage = await context.newPage()
  await mockImages(sharedPage)
  await sharedPage.goto(shareUrl)
  await expect(sharedPage.locator(".character-slot-filled")).toHaveCount(1)
  await expect(sharedPage.locator(".skill-card")).toHaveCount(7)
})

test("keeps the current deck unchanged when an invalid code is imported", async ({ page }) => {
  await page.goto("/jp")
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
  await importGamePreset(page)

  await page.evaluate(() => navigator.clipboard.writeText("not-a-valid-game-code"))
  await page.getByRole("button", { name: "クリップボードからインポート" }).click()

  await expect(page.getByText("インポート失敗！")).toBeVisible()
  await expect(page.locator(".character-slot-filled")).toHaveCount(1)
  await expect(page.locator(".skill-card")).toHaveCount(7)
})

test("equips and removes armor and an accessory", async ({ page }) => {
  await page.goto("/jp")
  await page.locator(".capture-content").locator("div.cursor-pointer").filter({ has: page.locator("svg") }).first().click()
  await page.getByRole("heading", { name: "カタス", exact: true }).click()

  const equipmentSlots = page.locator(".capture-content .grid.grid-cols-5 > div").first().locator(".grid.grid-cols-3 > div")
  for (const slotIndex of [1, 2]) {
    const slot = equipmentSlots.nth(slotIndex)
    await slot.click()
    await page.locator(".equipment-card").first().click()
    await expect(slot).not.toHaveClass(/equipment-slot-empty/)

    await slot.click()
    await page.locator(".grid.grid-cols-4 > div").first().click()
    await expect(slot).toHaveClass(/equipment-slot-empty/)
  }
})

test("changes the leader to another selected character", async ({ page }) => {
  await page.goto("/jp")
  await importGamePreset(page, TWO_CHARACTER_PRESET)
  await expect(page.locator(".character-slot-filled")).toHaveCount(2)

  const slots = page.locator(".character-slot-filled")
  await expect(slots.nth(0).getByRole("button", { name: "リーダーに設定" })).toHaveCount(0)
  await slots.nth(1).getByRole("button", { name: "リーダーに設定" }).click()

  await expect(slots.nth(0).getByRole("button", { name: "リーダーに設定" })).toBeVisible()
  await expect(slots.nth(1).getByRole("button", { name: "リーダーに設定" })).toHaveCount(0)
})

test("removes a character from its slot", async ({ page }) => {
  await page.goto("/jp")
  await importGamePreset(page)

  await page.locator(".character-slot-filled").first().click()
  await page.getByText("なし", { exact: true }).click()

  await expect(page.locator(".character-slot-filled")).toHaveCount(0)
})

test("sets a character awakening stage from character details", async ({ page }) => {
  await page.goto("/jp")
  await importGamePreset(page)

  await page.locator(".character-slot-filled").first().getByRole("button", { name: "キャラクター詳細" }).click()
  await page.getByRole("button", { name: "覚醒", exact: true }).click()
  await page.getByText("Lv. 1", { exact: true }).click()

  await expect(page.locator(".character-slot-filled").first().locator(".bg-purple-600").last()).toContainText("1")
})
