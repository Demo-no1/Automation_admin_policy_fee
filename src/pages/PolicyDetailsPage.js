const BasePage = require('./BasePage');
const CalculationUtils = require('../utils/calculations');

/**
 * Page object representing the VIPLI Life Policy Details Page (/LifePolicies/View?id={id})
 */
class PolicyDetailsPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    // Header & Info locators
    this.policyNumberHeader = page.locator('.policy-number, [data-testid="policy-number"]').first();
    this.policyStatusBadge = page.locator('.policy-status, .badge-status, [data-testid="policy-status"]').first();
    this.planNameText = page.locator('.plan-name, [data-testid="plan-name"]').first();

    // Plan Configuration & Fee Locators
    this.planDetailsTab = page.locator('#tab-plan-btn, [data-testid="tab-plan"], a:has-text("Plan")').first();
    this.adminFeeConfigValue = page.locator('#plan-section [data-testid="plan-admin-fee"], #plan-section .admin-fee-value').first();
    this.policyFeeConfigValue = page.locator('#plan-section [data-testid="plan-policy-fee"], #plan-section .policy-fee-value').first();

    // Invoices / Billing Locators
    this.invoicesTab = page.locator('#tab-invoices-btn, [data-testid="tab-invoices"], a:has-text("Invoices")').first();
    this.createInvoiceButton = page.locator('#btn-create-invoice, [data-testid="btn-create-invoice"], button:has-text("Create Invoice")').first();
  }

  /**
   * Navigate to policy view by id
   * @param {number|string} [policyId=99]
   */
  async openPolicy(policyId = 99) {
    await this.navigate(`/LifePolicies/View?id=${policyId}`);
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Get policy status text
   * @returns {Promise<string>}
   */
  async getPolicyStatus() {
    return await this.getText(this.policyStatusBadge);
  }

  /**
   * Open Plan Details tab
   */
  async openPlanTab() {
    if (await this.isVisible(this.planDetailsTab)) {
      await this.click(this.planDetailsTab);
    }
  }

  /**
   * Read configured Admin and Policy fees from the plan section
   * @returns {Promise<{adminFee: number, policyFee: number}>}
   */
  async getConfiguredPlanFees() {
    await this.openPlanTab();
    const adminText = (await this.isVisible(this.adminFeeConfigValue))
      ? await this.adminFeeConfigValue.innerText()
      : '0';
    const policyText = (await this.isVisible(this.policyFeeConfigValue))
      ? await this.policyFeeConfigValue.innerText()
      : '0';

    return {
      adminFee: CalculationUtils.parseCurrency(adminText),
      policyFee: CalculationUtils.parseCurrency(policyText),
    };
  }

  /**
   * Open Invoice creation flow
   */
  async clickCreateInvoice() {
    await this.click(this.createInvoiceButton);
  }
}

module.exports = PolicyDetailsPage;
