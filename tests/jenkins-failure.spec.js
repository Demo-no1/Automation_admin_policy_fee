
const { test, expect } = require('@playwright/test');

test('Jenkins failure demonstration', async ({ page }) => {
    await page.goto('https://example.com');

    await expect(page).toHaveTitle('Incorrect Title');
});
