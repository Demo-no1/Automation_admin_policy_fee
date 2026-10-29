/**
 * Financial calculation and currency utility helpers for Invoice Fees
 */
class CalculationUtils {
  /**
   * Calculates the expected total invoice amount.
   * Total = Premium + Admin Fee + Policy Fee
   * 
   * @param {number} premium - Base policy premium
   * @param {number} [adminFee=0] - Configured admin fee
   * @param {number} [policyFee=0] - Configured policy fee
   * @returns {number} Rounded total invoice amount (2 decimal places)
   */
  static calculateInvoiceTotal(premium = 0, adminFee = 0, policyFee = 0) {
    const rawTotal = Number(premium) + Number(adminFee) + Number(policyFee);
    return Math.round((rawTotal + Number.EPSILON) * 100) / 100;
  }

  /**
   * Parses string currency/amount (e.g. "$1,250.50", "USD 50.00", "50.00") into a float number
   * @param {string|number} value
   * @returns {number}
   */
  static parseCurrency(value) {
    if (typeof value === 'number') return value;
    if (!value) return 0;
    // Remove currency signs, letters, and commas
    const cleanStr = value.toString().replace(/[^0-9.-]+/g, '');
    const parsed = parseFloat(cleanStr);
    return isNaN(parsed) ? 0 : Math.round((parsed + Number.EPSILON) * 100) / 100;
  }

  /**
   * Formats numeric amount to currency string (e.g. "$1,250.00")
   * @param {number} amount
   * @param {string} [currency='USD']
   * @returns {string}
   */
  static formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }

  /**
   * Verifies if total equals premium + admin fee + policy fee within epsilon
   * @param {number} premium
   * @param {number} adminFee
   * @param {number} policyFee
   * @param {number} actualTotal
   * @returns {boolean}
   */
  static isCalculationValid(premium, adminFee, policyFee, actualTotal) {
    const expected = this.calculateInvoiceTotal(premium, adminFee, policyFee);
    return Math.abs(expected - actualTotal) < 0.001;
  }
}

module.exports = CalculationUtils;
