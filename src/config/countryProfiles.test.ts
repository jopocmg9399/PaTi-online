import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COUNTRY_PRESETS,
  ORIGINAL_CUBA_DATABASE_ID,
  ORIGINAL_CUBA_PROJECT_ID,
  formatPhoneForCountry,
  getAllOfCountryPhrase,
  getCitiesForRegion,
  getCloneReadinessChecklist,
  getDefaultRegionsForCountry,
  getEnabledCurrenciesForCountry,
  getPaymentLabelsForCountry,
  isCubaProfile,
  isUsingOriginalCubaFirebase,
  resolveActiveCountryProfile,
} from './countryProfiles';

test('defaults strictly to Cuba (CU) when platformSettings is null or empty', () => {
  const fromNull = resolveActiveCountryProfile(null);
  const fromEmpty = resolveActiveCountryProfile({});
  assert.equal(fromNull.code, 'CU');
  assert.equal(fromNull.defaultCurrency, 'CUP');
  assert.equal(fromNull.phoneCountryCode, '53');
  assert.equal(fromNull.useCubaPaymentRails, true);
  assert.equal(fromNull.hideMlcCurrency, false);
  assert.equal(isCubaProfile(fromNull), true);
  assert.equal(fromEmpty.code, 'CU');
  assert.deepEqual(fromEmpty.mapCenter, [21.8, -79.5]);
  assert.ok(getPaymentLabelsForCountry(fromNull).transferSubtitle.includes('Transfermóvil'));
  assert.ok(getEnabledCurrenciesForCountry(fromNull).includes('MLC'));
});

test('switches cleanly to Dominican Republic (DO) without Cuba payment rails or MLC', () => {
  const doProfile = resolveActiveCountryProfile({ countryCode: 'DO' });
  assert.equal(doProfile.code, 'DO');
  assert.equal(doProfile.defaultCurrency, 'DOP');
  assert.equal(doProfile.phoneDisplayPrefix, '+1');
  assert.equal(doProfile.useCubaPaymentRails, false);
  assert.equal(doProfile.hideMlcCurrency, true);
  assert.equal(isCubaProfile(doProfile), false);
  assert.equal(getEnabledCurrenciesForCountry(doProfile).includes('MLC'), false);
  assert.ok(getEnabledCurrenciesForCountry(doProfile).includes('DOP'));
  assert.equal(getPaymentLabelsForCountry(doProfile).transferSubtitle.includes('Transfermóvil'), false);
  assert.ok(getPaymentLabelsForCountry(doProfile).transferSubtitle.includes('Popular'));
  assert.ok(getDefaultRegionsForCountry(doProfile).includes('Distrito Nacional'));
  assert.ok(getCitiesForRegion(doProfile, 'Santo Domingo').includes('Santo Domingo Este'));
});

test('switches cleanly to Uruguay (UY) with UYU, +598, and local departamentos', () => {
  const uyProfile = resolveActiveCountryProfile({ countryCode: 'UY' });
  assert.equal(uyProfile.code, 'UY');
  assert.equal(uyProfile.defaultCurrency, 'UYU');
  assert.equal(uyProfile.currencySymbol, '$U');
  assert.equal(uyProfile.phoneDisplayPrefix, '+598');
  assert.equal(uyProfile.regionLabel, 'Departamento');
  assert.equal(uyProfile.useCubaPaymentRails, false);
  assert.equal(getEnabledCurrenciesForCountry(uyProfile).includes('MLC'), false);
  assert.ok(getPaymentLabelsForCountry(uyProfile).transferSubtitle.includes('BROU'));
  assert.ok(getDefaultRegionsForCountry(uyProfile).includes('Montevideo'));
  assert.ok(getCitiesForRegion(uyProfile, 'Canelones').includes('Ciudad de la Costa'));
});

test('formats phone numbers accurately per active country profile', () => {
  // Cuba 8-digit local
  assert.deepEqual(formatPhoneForCountry('5466-1605', COUNTRY_PRESETS.CU), {
    digits: '5354661605',
    display: '+5354661605',
  });
  // Cuba already prefixed
  assert.deepEqual(formatPhoneForCountry('+53 5466 1605', COUNTRY_PRESETS.CU), {
    digits: '5354661605',
    display: '+5354661605',
  });
  // Dominican Republic 10-digit local (809)
  assert.deepEqual(formatPhoneForCountry('809-555-0123', COUNTRY_PRESETS.DO), {
    digits: '18095550123',
    display: '+18095550123',
  });
  // Uruguay leading trunk zero stripped
  assert.deepEqual(formatPhoneForCountry('099 123 456', COUNTRY_PRESETS.UY), {
    digits: '59899123456',
    display: '+59899123456',
  });
  // International 00 prefix normalized
  assert.deepEqual(formatPhoneForCountry('0034 612 345 678', COUNTRY_PRESETS.ES), {
    digits: '34612345678',
    display: '+34612345678',
  });
  // Empty returns null
  assert.equal(formatPhoneForCountry('', COUNTRY_PRESETS.CU), null);
});

test('applies custom overrides safely while rejecting invalid map coordinates', () => {
  const custom = resolveActiveCountryProfile({
    countryCode: 'DO',
    countryConfig: {
      phoneCountryCode: '+1',
      mapCenterLat: 999, // invalid
      mapCenterLng: -70,
      mapZoom: 10,
      paymentLabels: {
        transferLabel: 'Transferencia Qik / BHD',
      },
    },
  });
  assert.equal(custom.phoneCountryCode, '1');
  assert.deepEqual(custom.mapCenter, COUNTRY_PRESETS.DO.mapCenter); // falls back cleanly
  assert.equal(custom.mapZoom, 10);
  assert.equal(custom.paymentLabels.transferLabel, 'Transferencia Qik / BHD');
  assert.equal(custom.paymentLabels.cashLabel, COUNTRY_PRESETS.DO.paymentLabels.cashLabel);
});

test('detects original Cuba Firebase config and builds clone readiness checklist', () => {
  assert.equal(isUsingOriginalCubaFirebase(ORIGINAL_CUBA_PROJECT_ID, ORIGINAL_CUBA_DATABASE_ID), true);
  assert.equal(isUsingOriginalCubaFirebase('my-new-rd-project', 'rd-db-id'), false);

  const cubaChecklist = getCloneReadinessChecklist({
    projectId: ORIGINAL_CUBA_PROJECT_ID,
    databaseId: ORIGINAL_CUBA_DATABASE_ID,
    platformSettings: {},
  });
  assert.equal(cubaChecklist.find((i) => i.id === 'firebase-separated')?.done, false);
  assert.equal(cubaChecklist.find((i) => i.id === 'country-selected')?.done, false);

  const rdChecklist = getCloneReadinessChecklist({
    projectId: 'pati-rd-prod',
    databaseId: 'pati-rd-db',
    platformSettings: {
      countryCode: 'DO',
      platformBrandName: 'PaTí RD',
      supportWhatsapp: '+18095550199',
      platformLegalText: 'Términos aplicables en República Dominicana.',
    },
  });
  assert.equal(rdChecklist.every((i) => i.done), true);
});

test('resolves showFlagOnLogo default true and preserves custom flagUrl override', () => {
  const defaultCu = resolveActiveCountryProfile({});
  assert.equal(defaultCu.showFlagOnLogo, true);
  assert.equal(defaultCu.flagUrl, undefined);

  const hiddenFlag = resolveActiveCountryProfile({
    countryCode: 'UY',
    countryConfig: { showFlagOnLogo: false, flagUrl: '  https://example.com/uy.svg  ' },
  });
  assert.equal(hiddenFlag.showFlagOnLogo, false);
  assert.equal(hiddenFlag.flagUrl, 'https://example.com/uy.svg');
});

test('formats grammatical country coverage phrases cleanly', () => {
  assert.equal(getAllOfCountryPhrase(COUNTRY_PRESETS.CU), 'Toda Cuba');
  assert.equal(getAllOfCountryPhrase(COUNTRY_PRESETS.DO), 'Toda República Dominicana');
  assert.equal(getAllOfCountryPhrase(COUNTRY_PRESETS.UY), 'Todo Uruguay');
  assert.equal(getAllOfCountryPhrase(COUNTRY_PRESETS.MX), 'Todo México');
  assert.equal(getAllOfCountryPhrase(COUNTRY_PRESETS.ES), 'Toda España');
});


