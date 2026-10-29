const CalculationUtils = require('./calculations');

/**
 * Mock helper providing route interception and HTML simulation of VIPLI Back Office UI
 * for deterministic Acceptance Criteria validation.
 */
class MockHelper {
  /**
   * Sets up route interception for /LifePolicies/View?id=99 with configurable plan data
   * @param {import('@playwright/test').Page} page
   * @param {Object} options
   * @param {number} [options.premium=1200]
   * @param {number} [options.adminFee=25]
   * @param {number} [options.policyFee=50]
   * @param {string} [options.policyNumber='LP-99001']
   * @param {string} [options.policyStatus='Active']
   * @param {string} [options.planName='VIP Life Premier Plan']
   * @param {boolean} [options.hasConfiguredFees=true]
   */
  static async setupVipliPolicyRoute(page, options = {}) {
    const {
      premium = 1200.00,
      adminFee = 25.00,
      policyFee = 50.00,
      policyNumber = 'LP-99001',
      policyStatus = 'Active',
      planName = 'VIP Life Premier Plan',
      hasConfiguredFees = true,
    } = options;

    const effectiveAdminFee = hasConfiguredFees ? adminFee : 0;
    const effectivePolicyFee = hasConfiguredFees ? policyFee : 0;
    const calculatedTotal = CalculationUtils.calculateInvoiceTotal(premium, effectiveAdminFee, effectivePolicyFee);

    await page.route('**/LifePolicies/View*', async (route) => {
      const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>VIPLI | Life Policy View #99</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f4f6f9; margin: 0; padding: 20px; color: #333; }
    .header { background: #fff; padding: 20px; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
    .badge-status { background: #28a745; color: white; padding: 4px 10px; border-radius: 12px; font-weight: bold; font-size: 13px; }
    .nav-tabs { display: flex; gap: 10px; margin-bottom: 15px; border-bottom: 2px solid #ddd; }
    .nav-tab { padding: 10px 18px; border: none; background: none; cursor: pointer; font-weight: 600; color: #555; }
    .nav-tab.active { border-bottom: 3px solid #0056b3; color: #0056b3; }
    .card { background: #fff; padding: 20px; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .btn { padding: 8px 16px; border-radius: 4px; font-weight: 600; cursor: pointer; border: none; }
    .btn-primary { background: #0056b3; color: white; }
    .btn-secondary { background: #6c757d; color: white; }
    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    th, td { padding: 10px 12px; border: 1px solid #dee2e6; text-align: left; }
    th { background: #f8f9fa; }
    .text-right { text-align: right; }
    .modal-overlay { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); justify-content: center; align-items: center; }
    .modal-overlay.open { display: flex; }
    .modal-content { background: white; width: 550px; border-radius: 8px; padding: 25px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
    .modal-header { display: flex; justify-content: space-between; border-bottom: 1px solid #eee; padding-bottom: 12px; }
    .modal-footer { margin-top: 20px; display: flex; justify-content: flex-end; gap: 10px; }
    .total-row { font-weight: bold; font-size: 1.1em; background: #e9ecef; }
    .alert-success { background: #d4edda; color: #155724; padding: 10px; border-radius: 4px; margin-top: 15px; display: none; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h2 class="policy-number">${policyNumber}</h2>
      <div>Plan: <span class="plan-name">${planName}</span></div>
    </div>
    <div>
      <span class="policy-status badge-status">${policyStatus}</span>
    </div>
  </div>

  <div class="nav-tabs">
    <button class="nav-tab active" data-testid="tab-general">General Info</button>
    <button class="nav-tab" data-testid="tab-plan" id="tab-plan-btn">Plan Details & Fees</button>
    <button class="nav-tab" data-testid="tab-invoices" id="tab-invoices-btn">Invoices & Billing</button>
  </div>

  <div class="card" id="plan-section">
    <h3>Plan Fee Configuration</h3>
    <table>
      <thead>
        <tr><th>Fee Type</th><th class="text-right">Configured Amount</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>Admin Fee</td>
          <td class="text-right admin-fee-value" data-testid="plan-admin-fee">${hasConfiguredFees ? CalculationUtils.formatCurrency(effectiveAdminFee) : 'None'}</td>
        </tr>
        <tr>
          <td>Policy Fee</td>
          <td class="text-right policy-fee-value" data-testid="plan-policy-fee">${hasConfiguredFees ? CalculationUtils.formatCurrency(effectivePolicyFee) : 'None'}</td>
        </tr>
      </tbody>
    </table>

    <div style="margin-top: 20px;">
      <button class="btn btn-primary" id="btn-create-invoice" data-testid="btn-create-invoice">Create Invoice</button>
    </div>
  </div>

  <!-- Invoice Generation Modal -->
  <div class="modal-overlay" id="invoice-modal">
    <div class="modal-content">
      <div class="modal-header">
        <h3 class="modal-title">Create New Policy Invoice</h3>
        <button id="btn-close-modal" style="border:none;background:none;font-size:18px;cursor:pointer;">&times;</button>
      </div>

      <div style="margin-top: 15px;">
        <p><strong>Policy:</strong> ${policyNumber}</p>
        <p><strong>Associated Plan:</strong> ${planName}</p>
        
        <h4>Invoice Breakdown</h4>
        <table class="invoice-items-table" data-testid="invoice-items">
          <thead>
            <tr><th>Charge Description</th><th class="text-right">Amount</th></tr>
          </thead>
          <tbody>
            <tr class="line-item-row" data-testid="line-item">
              <td>Policy Premium</td>
              <td class="text-right">${CalculationUtils.formatCurrency(premium)}</td>
            </tr>
            ${hasConfiguredFees && effectiveAdminFee > 0 ? `
            <tr class="line-item-row" data-testid="line-item">
              <td>Admin Fee</td>
              <td class="text-right">${CalculationUtils.formatCurrency(effectiveAdminFee)}</td>
            </tr>` : ''}
            ${hasConfiguredFees && effectivePolicyFee > 0 ? `
            <tr class="line-item-row" data-testid="line-item">
              <td>Policy Fee</td>
              <td class="text-right">${CalculationUtils.formatCurrency(effectivePolicyFee)}</td>
            </tr>` : ''}
            <tr class="total-row">
              <td><strong>Total Invoice Amount</strong></td>
              <td class="text-right invoice-total-amount" data-testid="invoice-total">${CalculationUtils.formatCurrency(calculatedTotal)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="alert-success" id="success-alert" data-testid="invoice-success">
        Invoice successfully generated with all applicable fees!
      </div>

      <div class="modal-footer">
        <button class="btn btn-secondary" id="btn-cancel-modal" data-dismiss="modal">Cancel</button>
        <button class="btn btn-primary" id="btn-confirm-generate" data-testid="btn-submit-invoice">Save & Generate</button>
      </div>
    </div>
  </div>

  <script>
    const modal = document.getElementById('invoice-modal');
    document.getElementById('btn-create-invoice').addEventListener('click', () => {
      modal.classList.add('open');
    });
    document.getElementById('btn-close-modal').addEventListener('click', () => {
      modal.classList.remove('open');
    });
    document.getElementById('btn-cancel-modal').addEventListener('click', () => {
      modal.classList.remove('open');
    });
    document.getElementById('btn-confirm-generate').addEventListener('click', () => {
      document.getElementById('success-alert').style.display = 'block';
    });
  </script>
</body>
</html>
      `;
      await route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: html,
      });
    });
  }
}

module.exports = MockHelper;
