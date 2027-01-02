import { test } from "@e2e-dev/web"
import { expect } from "e2e"

test("loads every supported locale", async ({ app, browser }) => {
  for (const locale of ["jp", "en", "ko", "cn", "tw"]) {
    await app.open(`/${locale}`)
    await expect(browser).toHaveURL(new RegExp(`/${locale}(?:\\?|$)`))
    await expect(browser.locator(".capture-content")).toBeVisible()
  }
})
