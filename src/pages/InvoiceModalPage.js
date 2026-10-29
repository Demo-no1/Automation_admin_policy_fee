const BasePage = require('./BasePage');
const CalculationUtils = require('../utils/calculations');

/**
 * Page object for the Invoice Generation Modal / Preview
 */
class InvoiceModalPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.modalContainer = page.locator('#invoice-modal, .modal-content, [role="dialog"]').first();
    this.modalTitle = page.locator('.modal-title, h3:has-text("Invoice")').first();

    // Line items table
    this.lineItemsTable = page.locator('#invoice-modal table, [data-testid="invoice-items"]').first();

    // Summary and buttons
    this.totalAmountText = page.locator('#invoice-modal .invoice-total-amount, [data-testid="invoice-total"]').first();
    this.generateButton = page.locator('#btn-confirm-generate, [data-testid="btn-submit-invoice"], button:has-text("Save & Generate")').first();
    this.cancelButton = page.locator('#btn-cancel-modal, [data-dismiss="modal"]').first();

    // Alerts
    this.errorAlert = page.locator('#invoice-modal .alert-danger, #invoice-modal .has-error').first();
    this.successAlert = page.locator('#invoice-modal .alert-success, [data-testid="invoice-success"]').first();
  }

  /**
   * Check if a specific line item exists in the invoice breakdown table
   * @param {string} lineItemName
   * @returns {Promise<boolean>}
   */
  async hasLineItem(lineItemName) {
    const itemLocator = this.modalContainer.locator('tr').filter({ hasText: lineItemName });
    return (await itemLocator.count()) > 0;
  }

  /**
   * Get the amount associated with a given line item from its row
   * @param {string} lineItemName
   * @returns {Promise<number>}
   */
  async getLineItemAmount(lineItemName) {
    const row = this.modalContainer.locator('tr').filter({ hasText: lineItemName }).first();
    const cells = row.locator('td');
    const cellCount = await cells.count();
    if (cellCount >= 2) {
      const text = await cells.nth(1).innerText();
      return CalculationUtils.parseCurrency(text);
    }
    const fullText = await row.innerText();
    return CalculationUtils.parseCurrency(fullText);
  }

  /**
   * Get total invoice amount
   * @returns {Promise<number>}
   */
  async getTotalAmount() {
    const text = await this.totalAmountText.innerText();
    return CalculationUtils.parseCurrency(text);
  }

  /**
   * Verifies that each charge is shown as a separate line item
   * @param {string[]} expectedChargeNames
   * @returns {Promise<{areSeparate: boolean, foundItems: string[]}>}
   */
  async verifyBreakdownShowsSeparateCharges(expectedChargeNames = ['Admin Fee', 'Policy Fee']) {
    const foundItems = [];
    for (const name of expectedChargeNames) {
      if (await this.hasLineItem(name)) {
        foundItems.push(name);
      }
    }
    return {
      areSeparate: foundItems.length === expectedChargeNames.length,
      foundItems
    };
  }

  /**
   * Check if any error alerts or validations were triggered
   * @returns {Promise<boolean>}
   */
  async hasErrors() {
    return await this.isVisible(this.errorAlert, 1000);
  }

  /**
   * Click Generate Invoice button
   */
  async confirmInvoiceGeneration() {
    await this.click(this.generateButton);
  }
}

module.exports = InvoiceModalPage;
