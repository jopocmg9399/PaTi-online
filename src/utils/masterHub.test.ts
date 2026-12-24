import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RECOMMENDED_COUNTRY_BLUEPRINTS,
  aggregateMasterSummaries,
  sanitizeMasterInstanceId,
  validateSafeInstanceUrl,
} from './masterHub';
import { MasterInstance, MasterInstanceSummary } from '../types';

test('validateSafeInstanceUrl accepts clean https origin and rejects unsafe schemes or credentials', () => {
  assert.deepEqual(validateSafeInstanceUrl('https://pati-rd.onrender.com/Dashboard?x=1'), {
    valid: true,
    url: 'https://pati-rd.onrender.com',
  });
  assert.equal(validateSafeInstanceUrl('').valid, true);
  assert.equal(validateSafeInstanceUrl('javascript:alert(1)').valid, false);
  assert.equal(validateSafeInstanceUrl('data:text/html,hi').valid, false);
  assert.equal(validateSafeInstanceUrl('https://user:pass@pati-rd.onrender.com').valid, false);
  assert.equal(validateSafeInstanceUrl('not-a-url').valid, false);
});

test('sanitizeMasterInstanceId produces Firestore-safe IDs', () => {
  assert.equal(sanitizeMasterInstanceId('PaTí República Dominicana!!'), 'pat-rep-blica-dominicana');
  assert.equal(sanitizeMasterInstanceId('do_prod-01'), 'do_prod-01');
});

test('aggregateMasterSummaries sums metrics across countries in USD and EUR', () => {
  const instances: MasterInstance[] = [
    { id: 'cu', name: 'PaTí Cuba', countryCode: 'CU', status: 'live', createdAt: 1 },
    { id: 'do', name: 'PaTí RD', countryCode: 'DO', status: 'preview', createdAt: 2 },
    { id: 'uy', name: 'PaTí UY', countryCode: 'UY', status: 'planned', createdAt: 3 },
  ];
  const cu: MasterInstanceSummary = {
    brandName: 'PaTí Cuba',
    countryCode: 'CU',
    countryName: 'Cuba',
    baseCurrency: 'CUP',
    usdRate: 320,
    eurRate: 340,
    usingOriginalCubaDb: true,
    firebaseProjectId: 'woven-stacker-3cf5x',
    shareholderModeEnabled: false,
    masterSyncConfigured: false,
    storesCount: 5,
    activeStoresCount: 4,
    ordersCount: 40,
    totalSalesBase: 320000,
    totalSalesUSD: 1000,
    totalSalesEUR: 941.18,
    settledCommissionsBase: 10000,
    waivedCommissionsBase: 0,
    pendingCommissionsBase: 6000,
    estimatedMrrBase: 16000,
    estimatedMrrUSD: 50,
    estimatedMrrEUR: 47.06,
    pendingDueAdminUSD: 10,
    pendingDueAdminEUR: 9.41,
    timestamp: 1,
  };
  const doSum: MasterInstanceSummary = {
    ...cu,
    brandName: 'PaTí RD',
    countryCode: 'DO',
    countryName: 'República Dominicana',
    baseCurrency: 'DOP',
    usdRate: 60,
    eurRate: 65,
    usingOriginalCubaDb: false,
    firebaseProjectId: 'pati-rd-prod',
    storesCount: 3,
    activeStoresCount: 3,
    ordersCount: 25,
    totalSalesBase: 60000,
    totalSalesUSD: 1000,
    totalSalesEUR: 923.08,
    estimatedMrrUSD: 120,
    estimatedMrrEUR: 110.77,
    pendingDueAdminUSD: 40,
    pendingDueAdminEUR: 36.92,
  };

  const totals = aggregateMasterSummaries({
    instances,
    summaries: [cu, doSum, null],
    onlineFlags: [true, true, false],
  });

  assert.equal(totals.instancesTotal, 3);
  assert.equal(totals.instancesLive, 1);
  assert.equal(totals.instancesOnline, 2);
  assert.equal(totals.totalStores, 8);
  assert.equal(totals.activeStores, 7);
  assert.equal(totals.totalOrders, 65);
  assert.equal(totals.totalSalesUSD, 2000);
  assert.equal(totals.totalSalesEUR, 1864.26);
  assert.equal(totals.estimatedMrrUSD, 170);
  assert.equal(totals.estimatedMrrEUR, 157.83);
  assert.equal(totals.pendingDueAdminUSD, 50);
  assert.equal(totals.pendingDueAdminEUR, 46.33);
  assert.ok(RECOMMENDED_COUNTRY_BLUEPRINTS.some((b) => b.countryCode === 'DO'));
  assert.ok(RECOMMENDED_COUNTRY_BLUEPRINTS.some((b) => b.countryCode === 'UY'));
});
