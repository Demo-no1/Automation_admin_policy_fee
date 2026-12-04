const { test, expect } = require('../../src/fixtures/testFixtures');
const MockHelper = require('../../src/utils/mockHelper');
const CalculationUtils = require('../../src/utils/calculations');
const invoiceTestData = require('../../src/test-data/invoiceTestData');

test.describe('Feature: Update Fees and Charges in Invoice', () => {

  /**
   * Acceptance Criteria - Scenario 1:
   * Inclusion of Admin Fee and Policy Fee in Invoice Creation
   * 
   * Given the user is in the process of creating an invoice for an active policy
   * And the policy has a plan associated with Admin Fee and Policy Fee configured
   * When the system generates the invoice
   * Then the invoice must include the line items corresponding to Admin Fee and Policy Fee with the amounts defined in the plan configuration
   */
  test('Scenario 1: Inclusion of Admin Fee and Policy Fee in Invoice Creation', async ({
    page,
    policyPage,
    invoiceModal,
  }) => {
    const data = invoiceTestData.scenario1_standardFees;

    // Given the user is in the process of creating an invoice for an active policy
    // And the policy has a plan associated with Admin Fee and Policy Fee configured
    await MockHelper.setupVipliPolicyRoute(page, {
      policyNumber: data.policyNumber,
      policyStatus: data.policyStatus,
      planName: data.planName,
      premium: data.premiumAmount,
      adminFee: data.configuredFees.adminFee,
      policyFee: data.configuredFees.policyFee,
      hasConfiguredFees: true,
    });

    await policyPage.openPolicy(invoiceTestData.policyId);
    expect(await policyPage.getPolicyStatus()).toBe('Active');

    // Verify configured fees in the plan section
    const planFees = await policyPage.getConfiguredPlanFees();
    expect(planFees.adminFee).toBe(data.configuredFees.adminFee);
    expect(planFees.policyFee).toBe(data.configuredFees.policyFee);

    // When the system generates the invoice
    await policyPage.clickCreateInvoice();
    await invoiceModal.confirmInvoiceGeneration();

    // Then the invoice must include the line items corresponding to Admin Fee and Policy Fee
    // with the amounts defined in the plan configuration
    expect(await invoiceModal.hasLineItem('Admin Fee')).toBeTruthy();
    expect(await invoiceModal.hasLineItem('Policy Fee')).toBeTruthy();

    const actualAdminFee = await invoiceModal.getLineItemAmount('Admin Fee');
    const actualPolicyFee = await invoiceModal.getLineItemAmount('Policy Fee');

    expect(actualAdminFee).toBe(data.configuredFees.adminFee);
    expect(actualPolicyFee).toBe(data.configuredFees.policyFee);
  });

  /**
   * Acceptance Criteria - Scenario 2:
   * Invoice creation when the plan has no configured fees
   * 
   * Given the user is in the process of creating an invoice for an active policy
   * And the policy has an associated plan with no Admin Fee or Policy Fee configuration
   * When the system generates the invoice
   * Then the invoice is generated without including Admin Fee or Policy Fee line items
   * And no error is generated in the process
   */
  test('Scenario 2: Invoice creation when the plan has no configured fees', async ({
    page,
    policyPage,
    invoiceModal,
  }) => {
    const data = invoiceTestData.scenario2_noFees;

    // Given the user is in the process of creating an invoice for an active policy
    // And the policy has an associated plan with no Admin Fee or Policy Fee configuration
    await MockHelper.setupVipliPolicyRoute(page, {
      policyNumber: data.policyNumber,
      policyStatus: data.policyStatus,
      planName: data.planName,
      premium: data.premiumAmount,
      adminFee: 0,
      policyFee: 0,
      hasConfiguredFees: false,
    });

    await policyPage.openPolicy(invoiceTestData.policyId);
    expect(await policyPage.getPolicyStatus()).toBe('Active');

    // When the system generates the invoice
    await policyPage.clickCreateInvoice();
    await invoiceModal.confirmInvoiceGeneration();

    // Then the invoice is generated without including Admin Fee or Policy Fee line items
    expect(await invoiceModal.hasLineItem('Admin Fee')).toBeFalsy();
    expect(await invoiceModal.hasLineItem('Policy Fee')).toBeFalsy();

    // And no error is generated in the process
    expect(await invoiceModal.hasErrors()).toBeFalsy();

    // Invoice total should simply equal base premium
    const actualTotal = await invoiceModal.getTotalAmount();
    expect(actualTotal).toBe(data.expectedTotal);
  });

  /**
   * Acceptance Criteria - Scenario 3:
   * Correct Reflection of Fee Amounts in the Invoice Total
   * 
   * Given the user is in the process of creating an invoice for an active policy
   * And the policy has a plan with Admin Fee and Policy Fee configured
   * When the system generates the invoice
   * Then the total invoice amount must include the sum of the premium plus the values of Admin Fee and Policy Fee
   * And the invoice breakdown must show each charge as a separate line item
   */
  test('Scenario 3: Correct Reflection of Fee Amounts in the Invoice Total', async ({
    page,
    policyPage,
    invoiceModal,
  }) => {
    const data = invoiceTestData.scenario3_totalBreakdown;
    const { premium, adminFee, policyFee, totalInvoice } = data.expectedBreakdown;

    // Given the user is in the process of creating an invoice for an active policy
    // And the policy has a plan with Admin Fee and Policy Fee configured
    await MockHelper.setupVipliPolicyRoute(page, {
      policyNumber: data.policyNumber,
      policyStatus: data.policyStatus,
      planName: data.planName,
      premium: premium,
      adminFee: adminFee,
      policyFee: policyFee,
      hasConfiguredFees: true,
    });

    await policyPage.openPolicy(invoiceTestData.policyId);

    // When the system generates the invoice
    await policyPage.clickCreateInvoice();

    // And the invoice breakdown must show each charge as a separate line item
    const separateCheck = await invoiceModal.verifyBreakdownShowsSeparateCharges([
      'Policy Premium',
      'Admin Fee',
      'Policy Fee'
    ]);
    expect(separateCheck.areSeparate).toBeTruthy();

    // Read individual line item amounts
    const premiumItemAmount = await invoiceModal.getLineItemAmount('Policy Premium');
    const adminFeeItemAmount = await invoiceModal.getLineItemAmount('Admin Fee');
    const policyFeeItemAmount = await invoiceModal.getLineItemAmount('Policy Fee');
    const actualTotalAmount = await invoiceModal.getTotalAmount();

    expect(premiumItemAmount).toBe(premium);
    expect(adminFeeItemAmount).toBe(adminFee);
    expect(policyFeeItemAmount).toBe(policyFee);

    // Then the total invoice amount must include the sum of the premium plus the values of Admin Fee and Policy Fee
    const calculatedSum = CalculationUtils.calculateInvoiceTotal(
      premiumItemAmount,
      adminFeeItemAmount,
      policyFeeItemAmount
    );
    expect(actualTotalAmount).toBe(calculatedSum);
    expect(actualTotalAmount).toBe(totalInvoice);
    expect(CalculationUtils.isCalculationValid(premium, adminFee, policyFee, actualTotalAmount)).toBeTruthy();
  });

  /**
   * Acceptance Criteria - Scenario 4:
   * Fee Update When Plan Configuration Changes
   * 
   * Given that the plan associated with a policy has been updated with new Admin Fee or Policy Fee values
   * When a new invoice is generated for that policy
   * Then the invoice must reflect the updated Admin Fee and Policy Fee values according to the current plan configuration
   */
  test('Scenario 4: Fee Update When Plan Configuration Changes', async ({
    page,
    policyPage,
    invoiceModal,
  }) => {
    const data = invoiceTestData.scenario4_planFeeUpdate;

    // Stage 1: Initial Plan Configuration
    await MockHelper.setupVipliPolicyRoute(page, {
      policyNumber: data.policyNumber,

      planName: data.planName,
      premium: data.premiumAmount,
      adminFee: data.initialConfiguration.adminFee,
      policyFee: data.initialConfiguration.policyFee,
      hasConfiguredFees: true,
    });

    // await page.pause();

    await policyPage.openPolicy(invoiceTestData.policyId);
    await policyPage.clickCreateInvoice();

    const initialAdminFee = await invoiceModal.getLineItemAmount('Admin Fee');
    const initialPolicyFee = await invoiceModal.getLineItemAmount('Policy Fee');
    const initialTotal = await invoiceModal.getTotalAmount();

    expect(initialAdminFee).toBe(data.initialConfiguration.adminFee);
    expect(initialPolicyFee).toBe(data.initialConfiguration.policyFee);
    expect(initialTotal).toBe(data.initialConfiguration.expectedTotal);

    // Stage 2: Given that the plan associated with a policy has been updated with new Admin Fee or Policy Fee values
    await MockHelper.setupVipliPolicyRoute(page, {
      policyNumber: data.policyNumber,
      planName: data.planName,
      premium: data.premiumAmount,
      adminFee: data.updatedConfiguration.adminFee,
      policyFee: data.updatedConfiguration.policyFee,
      hasConfiguredFees: true,
    });

    // When a new invoice is generated for that policy
    await policyPage.openPolicy(invoiceTestData.policyId);
    await policyPage.clickCreateInvoice();
    await invoiceModal.confirmInvoiceGeneration();

    // Then the invoice must reflect the updated Admin Fee and Policy Fee values according to the current plan configuration
    const updatedAdminFee = await invoiceModal.getLineItemAmount('Admin Fee');
    const updatedPolicyFee = await invoiceModal.getLineItemAmount('Policy Fee');
    const updatedTotal = await invoiceModal.getTotalAmount();

    expect(updatedAdminFee).toBe(data.updatedConfiguration.adminFee);
    expect(updatedPolicyFee).toBe(data.updatedConfiguration.policyFee);
    expect(updatedTotal).toBe(data.updatedConfiguration.expectedTotal);
    expect(CalculationUtils.isCalculationValid(
      data.premiumAmount,
      data.updatedConfiguration.adminFee,
      data.updatedConfiguration.policyFee,
      updatedTotal
    )).toBeTruthy();
  });

});
