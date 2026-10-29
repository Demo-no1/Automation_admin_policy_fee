# VIPLI Back Office - Playwright Automation Framework
## Invoice Fees & Charges (Admin Fee & Policy Fee)

A production-ready test automation framework built with **Playwright** and **JavaScript** to validate the invoice fee calculation and billing breakdown for the VIPLI Back Office system.

---

## 📋 Table of Contents
1. [User Story & Acceptance Criteria](#-user-story--acceptance-criteria)
2. [Target Application](#-target-application)
3. [Framework Architecture](#-framework-architecture)
4. [Project Directory Structure](#-project-directory-structure)
5. [Prerequisites](#-prerequisites)
6. [Installation & Setup](#-installation--setup)
7. [Environment Configuration](#-environment-configuration)
8. [Running Automated Tests](#-running-automated-tests)
9. [Test Reports & Artifacts](#-test-reports--artifacts)
10. [Manual Test Cases](#-manual-test-cases)
11. [CI/CD Integration](#-cicd-integration)

---

## 📖 User Story & Acceptance Criteria

### User Story
> **As a** VIPLI system user,  
> **I want** the corresponding fees and charges (admin fee, policy fee) to be included and calculated correctly when creating an invoice,  
> **So that** the invoice accurately reflects all applicable charges to the policy and maintains the financial integrity of the billing process.

### Acceptance Criteria

#### 🔹 Scenario 1: Inclusion of Admin Fee and Policy Fee in Invoice Creation
- **Given** the user is in the process of creating an invoice for an active policy
- **And** the policy has a plan associated with Admin Fee and Policy Fee configured
- **When** the system generates the invoice
- **Then** the invoice must include the line items corresponding to Admin Fee and Policy Fee with the amounts defined in the plan configuration.

#### 🔹 Scenario 2: Invoice creation when the plan has no configured fees
- **Given** the user is in the process of creating an invoice for an active policy
- **And** the policy has an associated plan with no Admin Fee or Policy Fee configuration
- **When** the system generates the invoice
- **Then** the invoice is generated without including Admin Fee or Policy Fee line items
- **And** no error is generated in the process.

#### 🔹 Scenario 3: Correct Reflection of Fee Amounts in the Invoice Total
- **Given** the user is in the process of creating an invoice for an active policy
- **And** the policy has a plan with Admin Fee and Policy Fee configured
- **When** the system generates the invoice
- **Then** the total invoice amount must include the sum of the premium plus the values of Admin Fee and Policy Fee:
  $$\text{Total Invoice Amount} = \text{Policy Premium} + \text{Admin Fee} + \text{Policy Fee}$$
- **And** the invoice breakdown must show each charge as a separate line item.

#### 🔹 Scenario 4: Fee Update When Plan Configuration Changes
- **Given** that the plan associated with a policy has been updated with new Admin Fee or Policy Fee values
- **When** a new invoice is generated for that policy
- **Then** the invoice must reflect the updated Admin Fee and Policy Fee values according to the current plan configuration.

---

## 🌐 Target Application

- **Environment:** UAT Back Office
- **Direct Policy View URL:** [https://uatviplibo.testvaosgroup.com/LifePolicies/View?id=99](https://uatviplibo.testvaosgroup.com/LifePolicies/View?id=99)
- **Identity / SSO Provider:** Azure-hosted VIPLI SSO Server (`trulyinvest-uat-sso.azurewebsites.net`)

---

## 🏗️ Framework Architecture

This framework follows the **Page Object Model (POM)** design pattern with Playwright fixture extensions:

- **Page Objects (`src/pages/`):** Encapsulates page locators, actions, and assertions for each screen (`LoginPage`, `PolicyDetailsPage`, `InvoiceModalPage`, `PlanConfigurationPage`).
- **Test Fixtures (`src/fixtures/`):** Extends Playwright's `test` runner with pre-instantiated page objects for cleaner, boilerplate-free test specs.
- **Financial Calculation Engine (`src/utils/calculations.js`):** Verifies floating-point precision, currency string parsing, and mathematical calculations without rounding drift.
- **Dual Execution Engine:**
  - **Acceptance Spec (`tests/acceptance/`):** Uses route simulation/interception to execute all 4 Gherkin acceptance criteria deterministically in isolated, self-contained runs.
  - **Live E2E Spec (`tests/e2e/`):** Connects to the live UAT instance and handles SSO authentication.
- **Reporting:** Rich HTML reports with screenshots on failure, test steps, execution logs, and JSON summary outputs.

---

## 📁 Project Directory Structure

```text
Automation_admin & policy fee/
├── .env.example                     # Environment template
├── .gitignore                       # Git ignore rules
├── package.json                     # Scripts and dependencies
├── playwright.config.js             # Playwright test configuration
├── MANUAL_TEST_CASES.md             # 12 detailed manual test cases with RTM
├── README.md                        # Documentation & setup guide
├── src/
│   ├── config/
│   │   └── environment.js           # Central configuration loader
│   ├── fixtures/
│   │   └── testFixtures.js          # Custom Playwright test fixtures
│   ├── pages/
│   │   ├── BasePage.js              # Reusable base page interactions
│   │   ├── LoginPage.js             # SSO Identity server authentication
│   │   ├── PolicyDetailsPage.js     # Life Policy details view (/LifePolicies/View?id=99)
│   │   ├── InvoiceModalPage.js      # Invoice creation modal & line items
│   │   └── PlanConfigurationPage.js # Plan fee configuration actions
│   ├── test-data/
│   │   └── invoiceTestData.js       # Data matrices for AC scenarios & edge cases
│   └── utils/
│       ├── calculations.js          # Financial calculations & currency helpers
│       └── mockHelper.js            # Route interception for acceptance criteria
└── tests/
    ├── acceptance/
    │   └── invoice-fees.acceptance.spec.js # All 4 AC scenarios automated
    ├── e2e/
    │   └── invoice-fees.e2e.spec.js        # Live UAT SSO & Policy test
    └── unit/
        └── calculations.spec.js            # Calculation precision unit tests
```

---

## ⚙️ Prerequisites

1. **Node.js:** Version `18.0.0` or higher installed.
2. **npm:** Version `9.0.0` or higher.
3. **Google Chrome / Chromium:** Playwright installs and manages its own browser binaries.

---

## 🚀 Installation & Setup

1. Open your terminal in the project directory:
   ```powershell
   cd "c:\Users\Admin\Desktop\Automation_admin & policy fee"
   ```

2. Install dependencies:
   ```powershell
   npm install
   ```

3. Install Playwright browser binaries (if not already cached):
   ```powershell
   node node_modules/@playwright/test/cli.js install chromium
   ```

---

## 🔐 Environment Configuration

Copy the `.env.example` file to `.env`:
```powershell
Copy-Item .env.example .env
```

Edit `.env` to configure your settings:
```env
# VIPLI Application Endpoints
BASE_URL=https://uatviplibo.testvaosgroup.com
SSO_URL=https://trulyinvest-uat-sso.azurewebsites.net
POLICY_ID=99

# Live UAT Credentials (Required for Live E2E runs)
VIPLI_USERNAME=your_username_here
VIPLI_PASSWORD=your_password_here

# Execution mode
HEADLESS=true
```

> **Note:** Acceptance tests (`tests/acceptance/`) and unit tests (`tests/unit/`) do not require live credentials and run out-of-the-box!

---

## 🧪 Running Automated Tests

### 1. Run All Tests
Executes the full test suite (Acceptance + Unit + E2E):
```powershell
npm test
```

### 2. Run Acceptance Criteria Tests Only
Executes the 4 user story acceptance scenarios:
```powershell
npm run test:acceptance
```

### 3. Run Tests in Headed Mode (Visible Browser)
Watch tests execute visually in a real Chrome browser:
```powershell
npm run test:headed
```

### 4. Interactive Playwright UI Mode
Launches the interactive GUI runner for step-by-step exploration, locator debugging, and time-travel inspection:
```powershell
npm run test:ui
```

### 5. Debug Mode (Playwright Inspector)
Step through tests line-by-line with paused execution:
```powershell
npm run test:debug
```

### 6. Run a Specific Test File
```powershell
node node_modules/@playwright/test/cli.js test tests/acceptance/invoice-fees.acceptance.spec.js
```

---

## 📊 Test Reports & Artifacts

After running tests, an interactive HTML report is automatically generated:

To open and view the report in your browser:
```powershell
npm run test:report
```

The report includes:
- Pass/Fail breakdown of all test scenarios.
- Detailed step-by-step trace of actions (`click`, `fill`, `expect`).
- Automatically captured screenshots on failures.
- Video recordings of failed attempts.

Summary JSON results are also stored at `test-results/results.json`.

---

## 📝 Manual Test Cases

A complete suite of **12 manual test cases** is documented in [MANUAL_TEST_CASES.md](./MANUAL_TEST_CASES.md).

### Summary of Manual Test Cases:
| Test Case ID | Title | Scenario | Priority |
| :--- | :--- | :--- | :--- |
| **TC_INV_FEE_001** | Inclusion of Configured Admin Fee and Policy Fee | Scenario 1 | P1 (Critical) |
| **TC_INV_FEE_002** | Invoice Creation When Plan Has No Configured Fees | Scenario 2 | P1 (Critical) |
| **TC_INV_FEE_003** | Verification that No System Error Occurs When Plan Has No Fees | Scenario 2 | P2 (High) |
| **TC_INV_FEE_004** | Correct Reflection of Fee Amounts in Total Invoice Calculation | Scenario 3 | P1 (Critical) |
| **TC_INV_FEE_005** | Line Item Separation and Breakdown Display | Scenario 3 | P2 (High) |
| **TC_INV_FEE_006** | Invoice Generation Following Fee Increase in Plan | Scenario 4 | P1 (Critical) |
| **TC_INV_FEE_007** | Invoice Generation Following Fee Decrease in Plan | Scenario 4 | P2 (High) |
| **TC_INV_FEE_008** | Decimal and Cent Precision Calculation (e.g., .11, .22, .33) | Scenario 3 | P2 (High) |
| **TC_INV_FEE_009** | Policy With Only Admin Fee Configured (Policy Fee is Zero) | Edge Case | P3 (Medium) |
| **TC_INV_FEE_010** | Policy With Only Policy Fee Configured (Admin Fee is Zero) | Edge Case | P3 (Medium) |
| **TC_INV_FEE_011** | Historical Invoice Immutability Check | Audit / Data | P1 (Critical) |
| **TC_INV_FEE_012** | Inactive or Cancelled Policy Invoicing Restriction | Negative | P2 (High) |

Refer to [MANUAL_TEST_CASES.md](./MANUAL_TEST_CASES.md) for full execution steps, preconditions, and expected outcomes.

---

## 🔄 CI/CD Integration

### GitHub Actions Workflow Sample (`.github/workflows/playwright.yml`)
```yaml
name: Playwright Tests
on:
  push:
    branches: [ main, master ]
  pull_request:
    branches: [ main, master ]

jobs:
  test:
    timeout-minutes: 15
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with:
        node-version: 20
    - name: Install dependencies
      run: npm ci
    - name: Install Playwright Browsers
      run: npx playwright install --with-deps chromium
    - name: Run Playwright tests
      run: npm test
    - uses: actions/upload-artifact@v4
      if: always()
      with:
        name: playwright-report
        path: playwright-report/
        retention-days: 14
```
