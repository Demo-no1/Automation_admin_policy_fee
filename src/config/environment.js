require('dotenv').config();

const environment = {
  baseUrl: process.env.BASE_URL || 'https://uatviplibo.testvaosgroup.com',
  ssoUrl: process.env.SSO_URL || 'https://trulyinvest-uat-sso.azurewebsites.net',
  policyId: process.env.POLICY_ID || '99',
  credentials: {
    username: process.env.VIPLI_USERNAME || '',
    password: process.env.VIPLI_PASSWORD || '',
  },
  get policyViewUrl() {
    return `${this.baseUrl}/LifePolicies/View?id=${this.policyId}`;
  },
  timeout: {
    short: 5000,
    medium: 15000,
    long: 30000,
  }
};

module.exports = environment;
