/**
 * Test data for VIPLI Invoice Fees & Charges scenarios
 */
const invoiceTestData = {
  policyId: 99,

  // Scenario 1: Inclusion of Admin Fee and Policy Fee in Invoice Creation
  scenario1_standardFees: {
    policyNumber: 'LP-99001',
    policyStatus: 'Active',
    planName: 'VIP Life Premier Plan',
    premiumAmount: 1200.00,
    configuredFees: {
      adminFee: 25.00,
      policyFee: 50.00,
    },
    expectedLineItems: [
      { name: 'Policy Premium', amount: 1200.00 },
      { name: 'Admin Fee', amount: 25.00 },
      { name: 'Policy Fee', amount: 50.00 },
    ],
    expectedTotal: 1275.00,
  },

  // Scenario 2: Invoice creation when the plan has no configured fees
  scenario2_noFees: {
    policyNumber: 'LP-99002',
    policyStatus: 'Active',
    planName: 'VIP Life Basic Plan - No Fees',
    premiumAmount: 850.00,
    configuredFees: {
      adminFee: 0,
      policyFee: 0,
    },
    expectedLineItems: [
      { name: 'Policy Premium', amount: 850.00 },
    ],
    prohibitedLineItems: ['Admin Fee', 'Policy Fee'],
    expectedTotal: 850.00,
  },

  // Scenario 3: Correct Reflection of Fee Amounts in the Invoice Total
  scenario3_totalBreakdown: {
    policyNumber: 'LP-99003',
    policyStatus: 'Active',
    planName: 'VIP Comprehensive Life 2026',
    premiumAmount: 2450.50,
    configuredFees: {
      adminFee: 35.75,
      policyFee: 65.25,
    },
    expectedBreakdown: {
      premium: 2450.50,
      adminFee: 35.75,
      policyFee: 65.25,
      subtotalFees: 101.00,
      totalInvoice: 2551.50,
    },
  },

  // Scenario 4: Fee Update When Plan Configuration Changes
  scenario4_planFeeUpdate: {
    policyNumber: 'LP-99004',
    policyStatus: 'Active',
    planName: 'VIP Dynamic Growth Plan',
    premiumAmount: 1500.00,
    initialConfiguration: {
      adminFee: 20.00,
      policyFee: 30.00,
      expectedTotal: 1550.00,
    },
    updatedConfiguration: {
      adminFee: 40.00,
      policyFee: 70.00,
      expectedTotal: 1610.00,
    },
  },

  // Additional boundary & edge cases
  edgeCases: {
    decimalPrecision: {
      premiumAmount: 1111.11,
      adminFee: 22.22,
      policyFee: 33.33,
      expectedTotal: 1166.66,
    },
    onlyAdminFeeConfigured: {
      premiumAmount: 500.00,
      adminFee: 15.00,
      policyFee: 0,
      expectedTotal: 515.00,
    },
    onlyPolicyFeeConfigured: {
      premiumAmount: 500.00,
      adminFee: 0,
      policyFee: 25.00,
      expectedTotal: 525.00,
    }
  }
};

module.exports = invoiceTestData;
