// invoice-fees.spec.js
// Playwright (JavaScript) automation for:
// "Update Fees and Charges in Invoice" (Admin Fee, Policy Fee) - VIPLI
//
// Run:  npx playwright test invoice-fees.spec.js --headed
//
// Every action is followed by a 10-second pause (STEP_DELAY_MS).
// Selectors and URLs are PLACEHOLDERS: adjust them to your real VIPLI DOM.

const { test, expect } = require('@playwright/test');

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------
const STEP_DELAY_MS = 10_000; // 10 seconds per action

const CONFIG = {
  baseUrl: process.env.VIPLI_URL || 'https://vipli.example.com',
  username: process.env.VIPLI_USER || 'qa.user@example.com',
  password: process.env.VIPLI_PASS || 'changeme',

  // Test data (policies must be ACTIVE)
  policyWithFees: process.env.POLICY_WITH_FEES || 'POL-0001',
  policyWithoutFees: process.env.POLICY_NO_FEES || 'POL-0002',
  policyForPlanUpdate: process.env.POLICY_PLAN_UPDATE || 'POL-0003',

  // Expected values from the plan configuration
  expectedAdminFee: Number(process.env.ADMIN_FEE || 25),
  expectedPolicyFee: Number(process.env.POLICY_FEE || 15),
  updatedAdminFee: Number(process.env.NEW_ADMIN_FEE || 30),
  updatedPolicyFee: Number(process.env.NEW_POLICY_FEE || 20),
};

const SEL = {
  // Login
  loginUser: '[data-testid="login-username"]',
  loginPass: '[data-testid="login-password"]',
  loginBtn: '[data-testid="login-submit"]',

  // Navigation / policy
  menuPolicies: '[data-testid="menu-policies"]',
  policySearch: '[data-testid="policy-search"]',
  policyRow: (id) => `tr:has-text("${id}")`,
  policyStatus: '[data-testid="policy-status"]',
  tabInvoices: '[data-testid="tab-invoices"]',

  // Invoice creation
  createInvoiceBtn: '[data-testid="create-invoice"]',
  generateInvoiceBtn: '[data-testid="generate-invoice"]',
  errorMessage: '[data-testid="error-message"], .alert-danger',
  successMessage: '[data-testid="success-message"], .alert-success',

  // Invoice detail
  invoiceLineItems: '[data-testid="invoice-line-item"]',
  lineItemByName: (name) =>
    `[data-testid="invoice-line-item"]:has-text("${name}")`,
  lineItemAmount: '[data-testid="line-item-amount"]',
  invoicePremium: '[data-testid="invoice-premium"]',
  invoiceTotal: '[data-testid="invoice-total"]',

  // Plan configuration
  menuPlans: '[data-testid="menu-plans"]',
  planSearch: '[data-testid="plan-search"]',
  planRow: (name) => `tr:has-text("${name}")`,
  editPlanBtn: '[data-testid="edit-plan"]',
  planAdminFeeInput: '[data-testid="plan-admin-fee"]',
  planPolicyFeeInput: '[data-testid="plan-policy-fee"]',
  savePlanBtn: '[data-testid="save-plan"]',
  policyPlanName: '[data-testid="policy-plan-name"]',
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Runs one action, logs it, then waits 10 seconds.
 */
async function step(page, description, action) {
  console.log(`[STEP] ${description}`);
  const result = await action();
  await page.waitForTimeout(STEP_DELAY_MS);
  return result;
}

/** "$1,234.50" -> 1234.5 */
function parseMoney(text) {
  const cleaned = String(text).replace(/[^0-9.,-]/g, '').replace(/,/g, '');
  return Number.parseFloat(cleaned);
}

async function login(page) {
  await step(page, 'Open VIPLI login page', () =>
    page.goto(CONFIG.baseUrl, { waitUntil: 'domcontentloaded' })
  );
  await step(page, 'Type username', () =>
    page.fill(SEL.loginUser, CONFIG.username)
  );
  await step(page, 'Type password', () =>
    page.fill(SEL.loginPass, CONFIG.password)
  );
  await step(page, 'Click login', () => page.click(SEL.loginBtn));
}

async function openPolicy(page, policyId) {
  await step(page, 'Open Policies menu', () => page.click(SEL.menuPolicies));
  await step(page, `Search policy ${policyId}`, () =>
    page.fill(SEL.policySearch, policyId)
  );
  await step(page, `Open policy ${policyId}`, () =>
    page.click(SEL.policyRow(policyId))
  );
  await step(page, 'Verify policy is Active', () =>
    expect(page.locator(SEL.policyStatus)).toHaveText(/active/i)
  );
  await step(page, 'Open Invoices tab', () => page.click(SEL.tabInvoices));
}

async function createInvoice(page) {
  await step(page, 'Click "Create Invoice"', () =>
    page.click(SEL.createInvoiceBtn)
  );
  await step(page, 'Click "Generate Invoice"', () =>
    page.click(SEL.generateInvoiceBtn)
  );
}

async function readInvoiceAmounts(page) {
  const premium = await step(page, 'Read premium amount', async () =>
    parseMoney(await page.locator(SEL.invoicePremium).innerText())
  );
  const total = await step(page, 'Read invoice total', async () =>
    parseMoney(await page.locator(SEL.invoiceTotal).innerText())
  );
  return { premium, total };
}

async function readFeeLineItem(page, name) {
  const row = page.locator(SEL.lineItemByName(name));
  const count = await row.count();
  if (count === 0) return null;
  return parseMoney(await row.first().locator(SEL.lineItemAmount).innerText());
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
test.describe('Feature: Update Fees and Charges in Invoice', () => {
  // Each test has many 10s waits, so give it plenty of time.
  test.setTimeout(30 * 60 * 1000);

  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('Scenario 1: Inclusion of Admin Fee and Policy Fee in invoice creation', async ({ page }) => {
    // Given: active policy with a plan that has Admin Fee and Policy Fee
    await openPolicy(page, CONFIG.policyWithFees);

    // When: the system generates the invoice
    await createInvoice(page);

    // Then: line items for Admin Fee and Policy Fee with plan amounts
    await step(page, 'Verify Admin Fee line item exists', () =>
      expect(page.locator(SEL.lineItemByName('Admin Fee'))).toBeVisible()
    );
    await step(page, 'Verify Policy Fee line item exists', () =>
      expect(page.locator(SEL.lineItemByName('Policy Fee'))).toBeVisible()
    );

    const adminFee = await step(page, 'Read Admin Fee amount', () =>
      readFeeLineItem(page, 'Admin Fee')
    );
    const policyFee = await step(page, 'Read Policy Fee amount', () =>
      readFeeLineItem(page, 'Policy Fee')
    );

    await step(page, 'Assert Admin Fee equals plan configuration', async () =>
      expect(adminFee).toBeCloseTo(CONFIG.expectedAdminFee, 2)
    );
    await step(page, 'Assert Policy Fee equals plan configuration', async () =>
      expect(policyFee).toBeCloseTo(CONFIG.expectedPolicyFee, 2)
    );
  });

  test('Scenario 2: Invoice creation when the plan has no fees configured', async ({ page }) => {
    // Given: active policy whose plan has NO Admin Fee / Policy Fee
    await openPolicy(page, CONFIG.policyWithoutFees);

    // When: the system generates the invoice
    await createInvoice(page);

    // Then: no fee line items and no error
    await step(page, 'Verify no Admin Fee line item', () =>
      expect(page.locator(SEL.lineItemByName('Admin Fee'))).toHaveCount(0)
    );
    await step(page, 'Verify no Policy Fee line item', () =>
      expect(page.locator(SEL.lineItemByName('Policy Fee'))).toHaveCount(0)
    );
    await step(page, 'Verify no error message is displayed', () =>
      expect(page.locator(SEL.errorMessage)).toHaveCount(0)
    );
    await step(page, 'Verify invoice was created (premium line present)', () =>
      expect(page.locator(SEL.invoiceLineItems).first()).toBeVisible()
    );
  });

  test('Scenario 3: Correct reflection of fee amounts in the invoice total', async ({ page }) => {
    // Given: active policy with Admin Fee and Policy Fee configured
    await openPolicy(page, CONFIG.policyWithFees);

    // When: the system generates the invoice
    await createInvoice(page);

    // Then: total = premium + admin fee + policy fee
    const { premium, total } = await readInvoiceAmounts(page);
    const adminFee = await step(page, 'Read Admin Fee amount', () =>
      readFeeLineItem(page, 'Admin Fee')
    );
    const policyFee = await step(page, 'Read Policy Fee amount', () =>
      readFeeLineItem(page, 'Policy Fee')
    );

    await step(page, 'Assert total = premium + Admin Fee + Policy Fee', async () =>
      expect(total).toBeCloseTo(premium + adminFee + policyFee, 2)
    );

    // And: each charge is an independent line item
    await step(page, 'Assert Admin Fee and Policy Fee are separate line items', async () => {
      await expect(page.locator(SEL.lineItemByName('Admin Fee'))).toHaveCount(1);
      await expect(page.locator(SEL.lineItemByName('Policy Fee'))).toHaveCount(1);
    });
  });

  test('Scenario 4: Fee update when plan configuration is modified', async ({ page }) => {
    // Given: the plan associated with a policy gets new fee values
    await openPolicy(page, CONFIG.policyForPlanUpdate);

    const planName = await step(page, 'Read plan name from policy', async () =>
      (await page.locator(SEL.policyPlanName).innerText()).trim()
    );

    await step(page, 'Open Plans menu', () => page.click(SEL.menuPlans));
    await step(page, `Search plan "${planName}"`, () =>
      page.fill(SEL.planSearch, planName)
    );
    await step(page, 'Open plan', () => page.click(SEL.planRow(planName)));
    await step(page, 'Click Edit plan', () => page.click(SEL.editPlanBtn));
    await step(page, 'Set new Admin Fee', () =>
      page.fill(SEL.planAdminFeeInput, String(CONFIG.updatedAdminFee))
    );
    await step(page, 'Set new Policy Fee', () =>
      page.fill(SEL.planPolicyFeeInput, String(CONFIG.updatedPolicyFee))
    );
    await step(page, 'Save plan', () => page.click(SEL.savePlanBtn));
    await step(page, 'Verify plan saved successfully', () =>
      expect(page.locator(SEL.successMessage).first()).toBeVisible()
    );

    // When: a new invoice is generated for that policy
    await openPolicy(page, CONFIG.policyForPlanUpdate);
    await createInvoice(page);

    // Then: invoice reflects the updated values
    const adminFee = await step(page, 'Read Admin Fee amount', () =>
      readFeeLineItem(page, 'Admin Fee')
    );
    const policyFee = await step(page, 'Read Policy Fee amount', () =>
      readFeeLineItem(page, 'Policy Fee')
    );

    await step(page, 'Assert Admin Fee reflects updated value', async () =>
      expect(adminFee).toBeCloseTo(CONFIG.updatedAdminFee, 2)
    );
    await step(page, 'Assert Policy Fee reflects updated value', async () =>
      expect(policyFee).toBeCloseTo(CONFIG.updatedPolicyFee, 2)
    );
  });
});