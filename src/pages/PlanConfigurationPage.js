const BasePage = require('./BasePage');
const CalculationUtils = require('../utils/calculations');

/**
 * Page object for Plan Configuration (updating Admin and Policy fees)
 */
class PlanConfigurationPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.adminFeeInput = page.locator('#AdminFee, [name="AdminFee"], [data-testid="input-admin-fee"]');
    this.policyFeeInput = page.locator('#PolicyFee, [name="PolicyFee"], [data-testid="input-policy-fee"]');
    this.saveButton = page.locator('button:has-text("Save"), button:has-text("Update Plan"), [data-testid="btn-save-plan"]');
    this.successNotification = page.locator('.alert-success, .toast-success, [data-testid="plan-update-success"]');
  }

  /**
   * Update configured fees for the plan
   * @param {number} adminFee
   * @param {number} policyFee
   */
  async updateFees(adminFee, policyFee) {
    await this.fill(this.adminFeeInput, adminFee.toString());
    await this.fill(this.policyFeeInput, policyFee.toString());
    await this.click(this.saveButton);
  }

  /**
   * Read current input values
   * @returns {Promise<{adminFee: number, policyFee: number}>}
   */
  async getCurrentValues() {
    const adminVal = await this.adminFeeInput.inputValue();
    const policyVal = await this.policyFeeInput.inputValue();
    return {
      adminFee: CalculationUtils.parseCurrency(adminVal),
      policyFee: CalculationUtils.parseCurrency(policyVal),
    };
  }
}

module.exports = PlanConfigurationPage;
