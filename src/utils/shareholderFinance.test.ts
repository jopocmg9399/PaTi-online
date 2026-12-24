import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeShareholderSplit,
  validateSafeDocumentUrl,
  calculateShareholderRevenueSummary,
} from './shareholderFinance';
import { resolvePlatformExchangeRates } from './platformCurrency';

test('normalizeShareholderSplit clamps percentages cleanly to 0-100', () => {
  const split = normalizeShareholderSplit(25, 30);
  assert.equal(split.subscriptionSharePercent, 25);
  assert.equal(split.adminSubscriptionPercent, 75);
  assert.equal(split.commissionSharePercent, 30);
  assert.equal(split.adminCommissionPercent, 70);

  const clamped = normalizeShareholderSplit(150, -10);
  assert.equal(clamped.subscriptionSharePercent, 100);
  assert.equal(clamped.adminSubscriptionPercent, 0);
  assert.equal(clamped.commissionSharePercent, 0);
  assert.equal(clamped.adminCommissionPercent, 100);
});

test('validateSafeDocumentUrl accepts safe schemes and rejects dangerous ones', () => {
  assert.equal(validateSafeDocumentUrl('').valid, true);
  assert.equal(validateSafeDocumentUrl('https://drive.google.com/file/d/abc').valid, true);
  assert.equal(validateSafeDocumentUrl('/uploads/comprobante-123.pdf').valid, true);
  assert.equal(validateSafeDocumentUrl('javascript:alert(1)').valid, false);
  assert.equal(validateSafeDocumentUrl('data:text/html,<script>alert(1)</script>').valid, false);
});

test('calculateShareholderRevenueSummary computes splits, external payouts, and USD/EUR equivalents', () => {
  const rates = resolvePlatformExchangeRates({
    countryCode: 'DO',
    platformExchangeRates: { baseCurrency: 'DOP', usdRate: 60, eurRate: 66 },
  });

  const summary = calculateShareholderRevenueSummary({
    totalSubscriptionsBase: 12000,
    totalCommissionsBase: 6000,
    shareholder: {
      id: 'sh-1',
      subscriptionSharePercent: 20, // 2,400 DOP shareholder, 9,600 DOP admin
      commissionSharePercent: 30, // 1,800 DOP shareholder, 4,200 DOP admin
    },
    payouts: [
      {
        shareholderId: 'sh-1',
        direction: 'shareholder_to_admin',
        amountBase: 6000,
        baseCurrency: 'DOP',
      },
    ],
    rates,
  });

  assert.equal(summary.totalGrossBase, 18000);
  assert.equal(summary.shareholderTotalCutBase, 4200);
  assert.equal(summary.adminTotalCutBase, 13800);
  assert.equal(summary.paidShareholderToAdminBase, 6000);
  assert.equal(summary.netBalanceDueToAdminBase, 7800);
  assert.equal(summary.netBalanceDueToAdminUSD, 130);
  assert.equal(summary.totalGrossUSD, 300);
});
