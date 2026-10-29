/**
 * BasePage containing common actions, waits, and assertions
 */
class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * Navigate to a URL path or absolute URL
   * @param {string} path
   */
  async navigate(path) {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  /**
   * Wait for locator to be visible
   * @param {import('@playwright/test').Locator|string} locator
   * @param {number} [timeout=10000]
   */
  async waitForVisible(locator, timeout = 10000) {
    const loc = typeof locator === 'string' ? this.page.locator(locator) : locator;
    await loc.waitFor({ state: 'visible', timeout });
    return loc;
  }

  /**
   * Safe click with wait
   * @param {import('@playwright/test').Locator|string} locator
   */
  async click(locator) {
    const loc = await this.waitForVisible(locator);
    await loc.click();
  }

  /**
   * Fill input field
   * @param {import('@playwright/test').Locator|string} locator
   * @param {string} value
   */
  async fill(locator, value) {
    const loc = await this.waitForVisible(locator);
    await loc.fill(value);
  }

  /**
   * Get trimmed inner text
   * @param {import('@playwright/test').Locator|string} locator
   * @returns {Promise<string>}
   */
  async getText(locator) {
    const loc = await this.waitForVisible(locator);
    return (await loc.innerText()).trim();
  }

  /**
   * Check if locator is visible without throwing timeout error
   * @param {import('@playwright/test').Locator|string} locator
   * @param {number} [timeout=2000]
   * @returns {Promise<boolean>}
   */
  async isVisible(locator, timeout = 2000) {
    try {
      const loc = typeof locator === 'string' ? this.page.locator(locator) : locator;
      await loc.waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Capture a full page screenshot
   * @param {string} path
   */
  async captureScreenshot(path) {
    await this.page.screenshot({ path, fullPage: true });
  }
}

module.exports = BasePage;
