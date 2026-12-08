import { expect, test } from '@playwright/test'

// Credentials come from the environment so no password is committed.
const EMAIL = process.env.E2E_EMAIL
const PASSWORD = process.env.E2E_PASSWORD

test.describe('login to dashboard', () => {
  test.skip(!EMAIL || !PASSWORD, 'Set E2E_EMAIL and E2E_PASSWORD to run this test')

  test('logs in, lands on the Today dashboard, then logs out', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()

    await page.getByRole('textbox', { name: 'Email' }).fill(EMAIL!)
    await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD!)
    await page.getByRole('button', { name: 'Log in' }).click()

    // First-run accounts are routed through onboarding by the router guard.
    const skip = page.getByText('Skip for now')
    await expect(skip.or(page.getByRole('region', { name: 'Daily summary' }))).toBeVisible({
      timeout: 15_000,
    })
    if (await skip.isVisible()) await skip.click()

    // Dashboard confirmed
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('region', { name: 'Daily summary' })).toBeVisible()
    await expect(page.getByRole('progressbar', { name: 'Calories toward daily goal' })).toBeVisible()
    for (const meal of ['Breakfast', 'Lunch', 'Dinner', 'Snacks']) {
      await expect(page.getByRole('region', { name: meal })).toBeVisible()
    }
    const nav = page.getByRole('navigation', { name: 'Main' })
    for (const tab of ['Today', 'History', 'Foods', 'Settings']) {
      await expect(nav.getByRole('link', { name: tab })).toBeVisible()
    }
    await expect(page.getByText('Incorrect email or password.')).toHaveCount(0)

    await page.screenshot({ path: 'test-results/dashboard-after-login.png', fullPage: true })

    // Log out via Settings (not "Delete account")
    await page.goto('/profile')
    await page.getByRole('button', { name: 'Log out' }).click()
    await expect(page).toHaveURL(/\/login/)
  })

  test('rejects a wrong password and stays on the login page', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('textbox', { name: 'Email' }).fill(EMAIL!)
    await page.getByRole('textbox', { name: 'Password' }).fill(`${PASSWORD!}-wrong`)
    await page.getByRole('button', { name: 'Log in' }).click()

    await expect(page.getByText('Incorrect email or password.')).toBeVisible()
    await expect(page).toHaveURL(/\/login/)
  })
})
