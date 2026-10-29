const { test: base, expect } = require('@playwright/test');
const LoginPage = require('../pages/LoginPage');
const PolicyDetailsPage = require('../pages/PolicyDetailsPage');
const InvoiceModalPage = require('../pages/InvoiceModalPage');
const PlanConfigurationPage = require('../pages/PlanConfigurationPage');

/**
 * Custom Playwright test fixture extending base test with Page Objects
 */
const test = base.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  policyPage: async ({ page }, use) => {
    await use(new PolicyDetailsPage(page));
  },
  invoiceModal: async ({ page }, use) => {
    await use(new InvoiceModalPage(page));
  },
  planConfigPage: async ({ page }, use) => {
    await use(new PlanConfigurationPage(page));
  },
});

module.exports = { test, expect };
