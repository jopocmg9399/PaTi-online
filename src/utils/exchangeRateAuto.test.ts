import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCrossRatesFromUsdMap,
  isCubaReferenceOnlyCurrency,
  validateExchangeRatePair,
} from './exchangeRateAuto';

test('computeCrossRatesFromUsdMap computes DOP and EUR cross rates accurately', () => {
  const map = { USD: 1, EUR: 0.92, DOP: 60.5, UYU: 42.1 };
  const dop = computeCrossRatesFromUsdMap('DOP', map);
  assert.ok(dop);
  assert.equal(dop.usdRate, 60.5);
  assert.equal(dop.eurRate, 65.76);

  const uyu = computeCrossRatesFromUsdMap('UYU', map);
  assert.ok(uyu);
  assert.equal(uyu.usdRate, 42.1);
  assert.equal(uyu.eurRate, 45.76);
});

test('computeCrossRatesFromUsdMap handles USD and EUR base currencies safely', () => {
  const map = { USD: 1, EUR: 0.92 };
  const usd = computeCrossRatesFromUsdMap('USD', map);
  assert.deepEqual(usd, { usdRate: 1, eurRate: 1.09 });

  const eur = computeCrossRatesFromUsdMap('EUR', map);
  assert.deepEqual(eur, { usdRate: 0.92, eurRate: 1 });
});

test('validateExchangeRatePair rejects zero, negative, NaN, and oversized values', () => {
  assert.equal(validateExchangeRatePair('DOP', 0, 65).ok, false);
  assert.equal(validateExchangeRatePair('DOP', -10, 65).ok, false);
  assert.equal(validateExchangeRatePair('DOP', 'abc', 65).ok, false);
  assert.equal(validateExchangeRatePair('DOP', 60, 99999999).ok, false);
  assert.deepEqual(validateExchangeRatePair('DOP', 60.25, 65.1), {
    ok: true,
    usdRate: 60.25,
    eurRate: 65.1,
  });
});

test('isCubaReferenceOnlyCurrency flags only CUP as reference-only', () => {
  assert.equal(isCubaReferenceOnlyCurrency('CUP'), true);
  assert.equal(isCubaReferenceOnlyCurrency('DOP'), false);
  assert.equal(isCubaReferenceOnlyCurrency('UYU'), false);
});
