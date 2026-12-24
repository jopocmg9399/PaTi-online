import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolvePlatformBaseCurrency,
  resolvePlatformExchangeRates,
  convertPlatformCurrency,
  localizeBaseCurrencyText,
  resolveAdminUsdCommissionAccount,
  doesStoreOperateInUsdOrZelle,
} from './platformCurrency';

test('resolvePlatformBaseCurrency defaults strictly to CUP for Cuba and DOP for RD', () => {
  assert.equal(resolvePlatformBaseCurrency({}), 'CUP');
  assert.equal(resolvePlatformBaseCurrency({ countryCode: 'CU' }), 'CUP');
  assert.equal(resolvePlatformBaseCurrency({ countryCode: 'DO' }), 'DOP');
  assert.equal(resolvePlatformBaseCurrency({ countryCode: 'UY' }), 'UYU');
  assert.equal(resolvePlatformBaseCurrency({ countryCode: 'ES' }), 'EUR');
  assert.equal(resolvePlatformBaseCurrency({ countryCode: 'PA' }), 'USD');
});

test('resolvePlatformExchangeRates keeps base + USD/EUR rates valid', () => {
  const rdRates = resolvePlatformExchangeRates({
    countryCode: 'DO',
    platformExchangeRates: { baseCurrency: 'DOP', usdRate: 61, eurRate: 66 },
  });
  assert.equal(rdRates.baseCurrency, 'DOP');
  assert.equal(rdRates.usdRate, 61);
  assert.equal(rdRates.eurRate, 66);

  // If saved rates were for another base currency, fall back safely to the new country's defaults
  const uyRates = resolvePlatformExchangeRates({
    countryCode: 'UY',
    platformExchangeRates: { baseCurrency: 'DOP', usdRate: 61, eurRate: 66 },
  });
  assert.equal(uyRates.baseCurrency, 'UYU');
  assert.equal(uyRates.usdRate, 42);
  assert.equal(uyRates.eurRate, 46);
});

test('convertPlatformCurrency converts between base, USD, and EUR accurately', () => {
  const rates = resolvePlatformExchangeRates({
    countryCode: 'DO',
    platformExchangeRates: { baseCurrency: 'DOP', usdRate: 60, eurRate: 66 },
  });
  assert.equal(convertPlatformCurrency(6000, 'DOP', 'USD', rates), 100);
  assert.equal(convertPlatformCurrency(100, 'USD', 'DOP', rates), 6000);
  assert.equal(convertPlatformCurrency(660, 'DOP', 'EUR', rates), 10);
  assert.equal(convertPlatformCurrency(10, 'EUR', 'DOP', rates), 660);
});

test('localizeBaseCurrencyText keeps CUP in Cuba and replaces outside Cuba', () => {
  assert.equal(localizeBaseCurrencyText('Total: $1,900 CUP', { countryCode: 'CU' }), 'Total: $1,900 CUP');
  assert.equal(localizeBaseCurrencyText('Total: $1,900 CUP', { countryCode: 'DO' }), 'Total: $1,900 DOP');
});

test('resolveAdminUsdCommissionAccount labels Tarjeta CLÁSICA in Cuba and respects allowedCountries', () => {
  const cuAcc = resolveAdminUsdCommissionAccount({
    countryCode: 'CU',
    adminUsdCommissionAccount: {
      enabled: true,
      accountNumber: '9760-XXXX-XXXX-1234',
    },
  });
  assert.equal(cuAcc.label, 'Tarjeta CLÁSICA (USD)');
  assert.equal(cuAcc.isVisibleInCurrentCountry, true);

  const rdRestricted = resolveAdminUsdCommissionAccount({
    countryCode: 'DO',
    adminUsdCommissionAccount: {
      enabled: true,
      label: 'Tarjeta CLÁSICA (USD)',
      allowedCountries: ['CU'],
    },
  });
  assert.equal(rdRestricted.isVisibleInCurrentCountry, false);

  const rdAllowed = resolveAdminUsdCommissionAccount({
    countryCode: 'DO',
    adminUsdCommissionAccount: {
      enabled: true,
      allowedCountries: ['CU', 'DO'],
    },
  });
  assert.equal(rdAllowed.isVisibleInCurrentCountry, true);
  assert.equal(rdAllowed.label, 'Cuenta USD / Zelle (Administrador)');
});

test('doesStoreOperateInUsdOrZelle detects USD and ZELLE usage', () => {
  assert.equal(doesStoreOperateInUsdOrZelle({ settings: { description: '', mainCurrency: 'CUP' } }), false);
  assert.equal(doesStoreOperateInUsdOrZelle({ settings: { description: '', mainCurrency: 'USD' } }), true);
  assert.equal(doesStoreOperateInUsdOrZelle({ settings: { description: '', zelleAccount: 'pagos@ejemplo.com' } }), true);
  assert.equal(
    doesStoreOperateInUsdOrZelle(
      { settings: { description: '', mainCurrency: 'DOP' } },
      [{ currency: 'USD' }]
    ),
    true
  );
});
