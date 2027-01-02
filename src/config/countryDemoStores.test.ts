import test from 'node:test';
import assert from 'node:assert/strict';
import { COUNTRY_PRESETS } from './countryProfiles';
import { applyCountryDemoProductLocalization, applyCountryDemoStoreLocalization } from './countryDemoStores';
import { SEEDED_TRIAL_PRODUCTS, SEEDED_TRIAL_STORE } from '../data/trialStoreData';

test('Cuba demo store remains completely untouched', () => {
  const result = applyCountryDemoStoreLocalization(SEEDED_TRIAL_STORE, COUNTRY_PRESETS.CU);
  assert.equal(result.location?.province, 'La Habana');
  assert.equal(result.location?.address, SEEDED_TRIAL_STORE.location?.address);
});

test('Dominican Republic demo store uses Santo Domingo name, address, phone and DOP', () => {
  const result = applyCountryDemoStoreLocalization(SEEDED_TRIAL_STORE, COUNTRY_PRESETS.DO);
  assert.match(result.name, /Piantini/i);
  assert.match(result.location?.address || '', /Santo Domingo/i);
  assert.ok(!(result.location?.address || '').includes('La Habana'));
  assert.equal(result.settings?.mainCurrency, 'DOP');
  assert.ok(!result.settings?.enabledCurrencies?.includes('MLC'));
});

test('Uruguay, USA, and Guyana demo stores show authentic local names and addresses', () => {
  const uy = applyCountryDemoStoreLocalization(SEEDED_TRIAL_STORE, COUNTRY_PRESETS.UY);
  assert.match(uy.location?.address || '', /Montevideo/i);
  assert.equal(uy.settings?.mainCurrency, 'UYU');

  const us = applyCountryDemoStoreLocalization(SEEDED_TRIAL_STORE, COUNTRY_PRESETS.US);
  assert.match(us.location?.address || '', /Miami/i);
  assert.equal(us.settings?.mainCurrency, 'USD');

  const gy = applyCountryDemoStoreLocalization(SEEDED_TRIAL_STORE, COUNTRY_PRESETS.GY);
  assert.match(gy.location?.address || '', /Georgetown/i);
  assert.equal(gy.settings?.mainCurrency, 'GYD');
});

test('demo products keep CUP in Cuba and use configured country currency elsewhere', () => {
  const sample = SEEDED_TRIAL_PRODUCTS[0];
  assert.equal(applyCountryDemoProductLocalization(sample, COUNTRY_PRESETS.CU).currency, 'CUP');
  assert.equal(applyCountryDemoProductLocalization(sample, COUNTRY_PRESETS.DO).currency, 'DOP');
  assert.equal(applyCountryDemoProductLocalization(sample, COUNTRY_PRESETS.UY).currency, 'UYU');
  assert.equal(applyCountryDemoProductLocalization(sample, COUNTRY_PRESETS.US).currency, 'USD');
  assert.equal(applyCountryDemoProductLocalization(sample, COUNTRY_PRESETS.GY).currency, 'GYD');
});
