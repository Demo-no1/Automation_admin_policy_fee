const BasePage = require('./BasePage');

/**
 * Page object representing the VIPLI SSO Login Page
 */
class LoginPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    // SSO Login Selectors verified against identity server
    this.usernameInput = page.locator('#username');
    this.passwordInput = page.locator('#password');
    this.rememberMeCheckbox = page.locator('#rememberMe');
    this.loginButton = page.locator('button.btn-submit, button[type="submit"]');
    this.errorMessage = page.locator('.validation-summary-errors, .alert-danger, [ng-show="model.errorMessage"]');
    this.userProfileBadge = page.locator('.user-profile, .navbar-user, .user-name, [data-testid="user-profile"]');
  }

  /**
   * Performs login on SSO identity server
   * @param {string} username
   * @param {string} password
   */
  async login(username, password) {
    if (await this.isVisible(this.usernameInput, 4000)) {
      await this.fill(this.usernameInput, username);
      await this.fill(this.passwordInput, password);
      await this.click(this.loginButton);
      // Wait for navigation away from SSO
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Checks if user is authenticated
   * @returns {Promise<boolean>}
   */
  async isAuthenticated() {
    return (await this.isVisible(this.userProfileBadge, 3000)) ||
      (!this.page.url().includes('identity/login') && !this.page.url().includes('sso'));
  }
}

module.exports = LoginPage;
