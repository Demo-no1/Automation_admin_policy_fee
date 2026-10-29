const { test, expect } = require('../../src/fixtures/testFixtures');
const environment = require('../../src/config/environment');

test.describe('E2E: VIPLI Back Office Live Policy & Invoice', () => {

  test('E2E - Life Policy View page redirects to SSO authentication when unauthenticated', async ({
    page,
    loginPage,
  }) => {
    // Navigate directly to the target URL
    await page.goto(environment.policyViewUrl, { waitUntil: 'domcontentloaded' });

    // Verify redirection to SSO identity provider
    expect(page.url()).toContain('sso');
    expect(page.url()).toContain('BackOffice');

    // Verify SSO login elements are present
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('E2E - Authenticated User generates Invoice with Fees for Life Policy #99', async ({
    page,
    loginPage,
    policyPage,
    invoiceModal,
  }) => {
    // Check if live credentials are configured
    const { username, password } = environment.credentials;
    test.skip(!username || !password || username === 'your_username_here',
      'Skipping live authenticated E2E test: Set VIPLI_USERNAME and VIPLI_PASSWORD in .env to run against live UAT'
    );

    // 1. Navigate to target Policy URL
    await page.goto(environment.policyViewUrl);

    // 2. Perform SSO Login
    await loginPage.login(username, password);

    // 3. Verify landing on Policy View
    await expect(page).toHaveURL(new RegExp(`/LifePolicies/View\\?id=${environment.policyId}`));

    // 4. Verify Policy is Active
    const status = await policyPage.getPolicyStatus();
    expect(status.toLowerCase()).toContain('active');

    // 5. Open Plan Tab and read configured fees
    const fees = await policyPage.getConfiguredPlanFees();
    console.log(`Configured Plan Fees for Policy #${environment.policyId}:`, fees);

    // 6. Click Create Invoice
    await policyPage.clickCreateInvoice();

    // 7. Verify line items
    if (fees.adminFee > 0) {
      expect(await invoiceModal.hasLineItem('Admin Fee')).toBeTruthy();
      const adminFee = await invoiceModal.getLineItemAmount('Admin Fee');
      expect(adminFee).toBe(fees.adminFee);
    }

    if (fees.policyFee > 0) {
      expect(await invoiceModal.hasLineItem('Policy Fee')).toBeTruthy();
      const policyFee = await invoiceModal.getLineItemAmount('Policy Fee');
      expect(policyFee).toBe(fees.policyFee);
    }

    // 8. Verify Total
    const total = await invoiceModal.getTotalAmount();
    expect(total).toBeGreaterThan(0);
  });
});
