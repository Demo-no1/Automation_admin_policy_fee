const { test, expect } = require('@playwright/test');
const CalculationUtils = require('../../src/utils/calculations');
const invoiceTestData = require('../../src/test-data/invoiceTestData');

test.describe('Unit: Fee & Currency Calculation Utility', () => {

  test('should correctly sum premium, admin fee, and policy fee for standard values', () => {
    const total = CalculationUtils.calculateInvoiceTotal(1200.00, 25.00, 50.00);
    expect(total).toBe(1275.00);
  });

  test('should correctly calculate total when fees are zero', () => {
    const total = CalculationUtils.calculateInvoiceTotal(850.00, 0, 0);
    expect(total).toBe(850.00);
  });

  test('should handle decimal float precision without floating point drift', () => {
    // 1111.11 + 22.22 + 33.33 can result in 1166.6600000000003 in raw JS math
    const { premiumAmount, adminFee, policyFee, expectedTotal } = invoiceTestData.edgeCases.decimalPrecision;
    const total = CalculationUtils.calculateInvoiceTotal(premiumAmount, adminFee, policyFee);
    expect(total).toBe(expectedTotal);
  });

  test('should handle only admin fee configured', () => {
    const { premiumAmount, adminFee, policyFee, expectedTotal } = invoiceTestData.edgeCases.onlyAdminFeeConfigured;
    const total = CalculationUtils.calculateInvoiceTotal(premiumAmount, adminFee, policyFee);
    expect(total).toBe(expectedTotal);
  });

  test('should handle only policy fee configured', () => {
    const { premiumAmount, adminFee, policyFee, expectedTotal } = invoiceTestData.edgeCases.onlyPolicyFeeConfigured;
    const total = CalculationUtils.calculateInvoiceTotal(premiumAmount, adminFee, policyFee);
    expect(total).toBe(expectedTotal);
  });

  test('should parse various currency strings correctly into numeric values', () => {
    expect(CalculationUtils.parseCurrency('$1,275.50')).toBe(1275.50);
    expect(CalculationUtils.parseCurrency('USD 25.00')).toBe(25.00);
    expect(CalculationUtils.parseCurrency('50.00')).toBe(50.00);
    expect(CalculationUtils.parseCurrency('None')).toBe(0);
    expect(CalculationUtils.parseCurrency('')).toBe(0);
    expect(CalculationUtils.parseCurrency(null)).toBe(0);
  });

  test('should format amounts to USD currency string correctly', () => {
    expect(CalculationUtils.formatCurrency(1275.50)).toBe('$1,275.50');
    expect(CalculationUtils.formatCurrency(0)).toBe('$0.00');
  });

  test('isCalculationValid should return true for matching values within epsilon', () => {
    const isValid = CalculationUtils.isCalculationValid(1200, 25, 50, 1275);
    expect(isValid).toBeTruthy();
  });
});
