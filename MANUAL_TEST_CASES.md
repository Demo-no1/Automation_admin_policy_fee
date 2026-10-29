# VIPLI Back Office - Manual Test Cases
## Feature: Update Fees and Charges in Invoice (Admin Fee & Policy Fee)

- **Module:** Policy Administration & Billing / Invoicing
- **Application URL:** [VIPLI Life Policy View #99](https://uatviplibo.testvaosgroup.com/LifePolicies/View?id=99)
- **Framework Type:** Playwright with JavaScript
- **Version:** 1.0.0
- **Status:** Approved / Automated

---

## 1. Requirement Traceability Matrix (RTM)

| Acceptance Criteria ID | Acceptance Criteria Scenario | Manual Test Case ID(s) | Automated Test Spec | Automation Status |
| :--- | :--- | :--- | :--- | :--- |
| **AC-01** | Inclusion of Admin Fee and Policy Fee in Invoice Creation | `TC_INV_FEE_001`, `TC_INV_FEE_009`, `TC_INV_FEE_010` | `tests/acceptance/invoice-fees.acceptance.spec.js` (Scenario 1) | Automated (Passed) |
| **AC-02** | Invoice creation when the plan has no configured fees | `TC_INV_FEE_002`, `TC_INV_FEE_003` | `tests/acceptance/invoice-fees.acceptance.spec.js` (Scenario 2) | Automated (Passed) |
| **AC-03** | Correct Reflection of Fee Amounts in the Invoice Total | `TC_INV_FEE_004`, `TC_INV_FEE_005`, `TC_INV_FEE_008` | `tests/acceptance/invoice-fees.acceptance.spec.js` (Scenario 3) | Automated (Passed) |
| **AC-04** | Fee Update When Plan Configuration Changes | `TC_INV_FEE_006`, `TC_INV_FEE_007`, `TC_INV_FEE_011` | `tests/acceptance/invoice-fees.acceptance.spec.js` (Scenario 4) | Automated (Passed) |

---

## 2. Detailed Manual Test Cases

---

### TC_INV_FEE_001: Inclusion of Configured Admin Fee and Policy Fee in Invoice Creation
- **Acceptance Criteria:** AC-01
- **Test Type:** Functional / Positive
- **Priority:** P1 (Critical)
- **Preconditions:**
  1. User is authenticated into VIPLI Back Office with Invoicing / Billing permissions.
  2. Policy #99 is in **Active** status.
  3. The plan associated with Policy #99 has **Admin Fee ($25.00)** and **Policy Fee ($50.00)** configured.
- **Test Data:**
  - Policy ID: `99` (e.g. `LP-99001`)
  - Premium: `$1,200.00`
  - Admin Fee: `$25.00`
  - Policy Fee: `$50.00`
- **Execution Steps:**
  1. Navigate to `https://uatviplibo.testvaosgroup.com/LifePolicies/View?id=99`.
  2. Verify policy status is displayed as **Active**.
  3. Click on the **Plan Details & Fees** tab.
  4. Verify the configured Admin Fee is `$25.00` and Policy Fee is `$50.00`.
  5. Click on the **Create Invoice** (or **Generate Invoice**) button.
  6. In the invoice creation / preview modal, inspect the line items breakdown table.
  7. Click **Save & Generate**.
- **Expected Results:**
  - The invoice breakdown table displays a separate line item labeled **Admin Fee** with amount `$25.00`.
  - The invoice breakdown table displays a separate line item labeled **Policy Fee** with amount `$50.00`.
  - The amounts exactly match the plan configuration.
  - The invoice is successfully created without errors.

---

### TC_INV_FEE_002: Invoice Creation When Plan Has No Configured Fees
- **Acceptance Criteria:** AC-02
- **Test Type:** Functional / Negative-Boundary
- **Priority:** P1 (Critical)
- **Preconditions:**
  1. User is logged in to VIPLI Back Office.
  2. Policy is in **Active** status.
  3. The associated plan has **no Admin Fee and no Policy Fee** configured (fees set to `$0.00`, `null`, or blank).
- **Test Data:**
  - Policy ID: `99` (e.g. `LP-99002`)
  - Premium: `$850.00`
  - Admin Fee: `$0.00` / None
  - Policy Fee: `$0.00` / None
- **Execution Steps:**
  1. Navigate to `https://uatviplibo.testvaosgroup.com/LifePolicies/View?id=99`.
  2. Verify policy is **Active** and plan indicates no fees configured.
  3. Click **Create Invoice**.
  4. Inspect the generated invoice preview breakdown.
- **Expected Results:**
  - The invoice is generated containing only the base **Policy Premium** line item (`$850.00`).
  - Neither **Admin Fee** nor **Policy Fee** appears as a line item on the invoice.
  - No empty or `$0.00` fee rows clutter the invoice.
  - The total invoice amount equals `$850.00`.

---

### TC_INV_FEE_003: Verification that No System Error or Warning Occurs When Plan Has No Fees
- **Acceptance Criteria:** AC-02
- **Test Type:** Negative / Reliability
- **Priority:** P2 (High)
- **Preconditions:**
  1. User is in the process of generating an invoice for a policy without configured fees.
- **Test Data:**
  - Fee configuration: `Admin Fee: null`, `Policy Fee: null`
- **Execution Steps:**
  1. Initiate invoice generation for a fee-free policy.
  2. Monitor the UI for toast notifications, alerts, or inline validation messages.
  3. Check browser developer console (`F12`) and network tab for 4xx/5xx HTTP errors.
  4. Click **Confirm / Save & Generate**.
- **Expected Results:**
  - No error dialogs, null-pointer warnings, or calculation failure banners are displayed.
  - The invoice creation request completes with HTTP status `200 OK` (or `201 Created`).
  - Invoice status changes to **Issued** / **Active**.

---

### TC_INV_FEE_004: Correct Reflection of Fee Amounts in the Total Invoice Calculation
- **Acceptance Criteria:** AC-03
- **Test Type:** Mathematical / Financial Calculation
- **Priority:** P1 (Critical)
- **Preconditions:**
  1. Active policy with plan fees configured.
- **Test Data:**
  - Premium: `$2,450.50`
  - Admin Fee: `$35.75`
  - Policy Fee: `$65.25`
  - Expected Total Calculation: `$2,450.50 + $35.75 + $65.25 = $2,551.50`
- **Execution Steps:**
  1. Open Policy Details page and click **Create Invoice**.
  2. Note the displayed Premium amount (`$2,450.50`).
  3. Note the displayed Admin Fee amount (`$35.75`).
  4. Note the displayed Policy Fee amount (`$65.25`).
  5. Inspect the **Total Invoice Amount** field.
- **Expected Results:**
  - The Total Invoice Amount displays exactly `$2,551.50`.
  - Mathematical integrity is preserved: $\text{Total} = \text{Premium} + \text{Admin Fee} + \text{Policy Fee}$.
  - No rounding truncation or off-by-one cent errors occur.

---

### TC_INV_FEE_005: Line Item Separation and Breakdown Display in Invoice
- **Acceptance Criteria:** AC-03
- **Test Type:** UI / UX / Billing Presentation
- **Priority:** P2 (High)
- **Preconditions:**
  1. Active policy with both Admin Fee and Policy Fee configured.
- **Test Data:**
  - Charges: Policy Premium, Admin Fee, Policy Fee
- **Execution Steps:**
  1. Open invoice creation modal.
  2. Inspect the breakdown table rows and column headers.
  3. Verify whether fees are grouped or listed independently.
- **Expected Results:**
  - The invoice breakdown displays each charge on a separate, dedicated table row:
    - Row 1: `Policy Premium` -> `$2,450.50`
    - Row 2: `Admin Fee` -> `$35.75`
    - Row 3: `Policy Fee` -> `$65.25`
  - Fees are **not** combined into a single ambiguous "Fees" lump sum row.
  - Each item displays its explicit charge name and formatted currency amount.

---

### TC_INV_FEE_006: Invoice Generation Following Fee Increase in Plan Configuration
- **Acceptance Criteria:** AC-04
- **Test Type:** Functional / Dynamic Configuration
- **Priority:** P1 (Critical)
- **Preconditions:**
  1. Admin user has permissions to modify plan configurations.
  2. Policy #99 is linked to the plan being updated.
- **Test Data:**
  - Initial Plan Fees: Admin Fee = `$20.00`, Policy Fee = `$30.00` (Premium = `$1,500.00`, Initial Total = `$1,550.00`)
  - Updated Plan Fees: Admin Fee = `$40.00`, Policy Fee = `$70.00` (Updated Total = `$1,610.00`)
- **Execution Steps:**
  1. Generate Invoice 1 under initial plan configuration; verify total is `$1,550.00`.
  2. Navigate to Plan Configuration settings for the plan.
  3. Update Admin Fee from `$20.00` to `$40.00`.
  4. Update Policy Fee from `$30.00` to `$70.00`.
  5. Save the updated plan configuration.
  6. Return to Policy #99 details page.
  7. Generate a new invoice (Invoice 2).
  8. Inspect the new invoice breakdown and total.
- **Expected Results:**
  - Invoice 2 reflects the newly updated values:
    - Admin Fee: `$40.00`
    - Policy Fee: `$70.00`
    - Total Invoice Amount: `$1,610.00`
  - The system dynamically reads the updated plan values when generating the new invoice.

---

### TC_INV_FEE_007: Invoice Generation Following Fee Decrease or Removal in Plan Configuration
- **Acceptance Criteria:** AC-04
- **Test Type:** Functional / Dynamic Configuration
- **Priority:** P2 (High)
- **Preconditions:**
  1. Plan previously had active fees configured.
- **Test Data:**
  - Initial Fees: Admin Fee = `$40.00`, Policy Fee = `$70.00`
  - Updated Fees: Admin Fee = `$10.00`, Policy Fee = `$0.00`
  - Premium = `$1,000.00`
- **Execution Steps:**
  1. Update plan fees: reduce Admin Fee to `$10.00` and remove Policy Fee (`$0.00`).
  2. Save plan configuration.
  3. Navigate to Policy #99 and click **Create Invoice**.
  4. Verify line items and total.
- **Expected Results:**
  - Admin Fee reflects the reduced amount (`$10.00`).
  - Policy Fee does not appear (or displays `$0.00` if configured to display zero rows).
  - Total Invoice Amount is `$1,010.00`.

---

### TC_INV_FEE_008: Decimal and Floating-Point Precision Validation
- **Acceptance Criteria:** AC-03
- **Test Type:** Boundary / Precision
- **Priority:** P2 (High)
- **Preconditions:**
  1. Plan configured with fractional cents or irregular decimal values.
- **Test Data:**
  - Premium: `$1,111.11`
  - Admin Fee: `$22.22`
  - Policy Fee: `$33.33`
  - Expected Total: `$1,166.66`
- **Execution Steps:**
  1. Configure plan fees with `$22.22` and `$33.33`.
  2. Generate an invoice for Policy with base premium `$1,111.11`.
  3. Inspect displayed total and check for JS floating point drift (e.g., `1166.6600000000003`).
- **Expected Results:**
  - All amounts display with exactly 2 decimal places.
  - Total displays `$1,166.66` without rounding drift.

---

### TC_INV_FEE_009: Policy With Only Admin Fee Configured (Policy Fee is Zero)
- **Acceptance Criteria:** AC-01, AC-02
- **Test Type:** Boundary
- **Priority:** P3 (Medium)
- **Test Data:**
  - Premium: `$500.00`, Admin Fee: `$15.00`, Policy Fee: `$0.00`
- **Execution Steps:**
  1. Generate invoice for a policy where only Admin Fee is configured.
  2. Inspect breakdown and total.
- **Expected Results:**
  - Admin Fee is listed with `$15.00`.
  - Policy Fee is omitted from line items.
  - Total is `$515.00`.

---

### TC_INV_FEE_010: Policy With Only Policy Fee Configured (Admin Fee is Zero)
- **Acceptance Criteria:** AC-01, AC-02
- **Test Type:** Boundary
- **Priority:** P3 (Medium)
- **Test Data:**
  - Premium: `$500.00`, Admin Fee: `$0.00`, Policy Fee: `$25.00`
- **Execution Steps:**
  1. Generate invoice for a policy where only Policy Fee is configured.
  2. Inspect breakdown and total.
- **Expected Results:**
  - Policy Fee is listed with `$25.00`.
  - Admin Fee is omitted from line items.
  - Total is `$525.00`.

---

### TC_INV_FEE_011: Historical Invoice Immutability Check
- **Acceptance Criteria:** AC-04
- **Test Type:** Data Integrity / Audit
- **Priority:** P1 (Critical)
- **Preconditions:**
  1. Historical invoice INV-001 was already generated with Admin Fee `$20.00` and Policy Fee `$30.00`.
- **Test Data:**
  - Plan updated to Admin Fee `$40.00`, Policy Fee `$70.00`.
- **Execution Steps:**
  1. Update plan fees to `$40.00` and `$70.00`.
  2. Open historical invoice INV-001 in view mode.
  3. Verify amounts on historical invoice INV-001.
- **Expected Results:**
  - Historical invoice INV-001 retains its original amounts (Admin Fee `$20.00`, Policy Fee `$30.00`).
  - Updating plan configuration only affects newly generated invoices and does NOT alter already issued invoices.

---

### TC_INV_FEE_012: Inactive or Cancelled Policy Invoicing Restriction
- **Acceptance Criteria:** AC-01
- **Test Type:** Negative / Business Logic
- **Priority:** P2 (High)
- **Preconditions:**
  1. Policy status is **Cancelled** or **Lapsed**.
- **Execution Steps:**
  1. Open a cancelled policy.
  2. Verify if **Create Invoice** button is enabled or disabled.
- **Expected Results:**
  - System disables invoice creation for non-active policies, or displays an explanatory message preventing fee generation on inactive accounts.
