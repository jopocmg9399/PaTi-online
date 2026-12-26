import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyLaunchScheduleToPricing,
  computeLaunchSchedule,
  createLaunchCampaignSnapshot,
  formatDateInputValue,
  getFundadorOfferStatus,
  normalizeSaasPlanPricingOverrides,
} from './saasPlans.ts';

test('computeLaunchSchedule adjusts all successive offer periods from startDate', () => {
  const pricing = applyLaunchScheduleToPricing(undefined, {
    enabled: true,
    campaignName: 'Lanzamiento Febrero 2027',
    startDate: '2027-02-01',
    trialDays: 14,
    founderWindowDays: 30,
    founderFirstPeriodMonths: 1,
    founderBonusMonths: 3,
  });

  const sched = computeLaunchSchedule(pricing, new Date(2027, 0, 15, 12, 0).getTime());
  assert.equal(sched.startDate, '2027-02-01');
  assert.equal(formatDateInputValue(sched.trialStartsAt), '2027-02-01');
  assert.equal(formatDateInputValue(sched.trialEndsAt), '2027-02-14');
  assert.equal(formatDateInputValue(sched.founderOfferStartsAt), '2027-02-15');
  assert.equal(formatDateInputValue(sched.founderOfferEndsAt), '2027-03-16');
  assert.equal(formatDateInputValue(sched.founderBonusStartsAt), '2027-03-17');
  assert.equal(formatDateInputValue(sched.founderBonusEndsAt), '2027-06-16');
  assert.equal(formatDateInputValue(sched.permanentStartsAt), '2027-06-17');
  assert.equal(sched.phase, 'scheduled');
  assert.equal(pricing.fundador?.offerEndsAt, sched.founderOfferEndsAt);
  assert.equal(pricing.fundador?.bonusMonths, 3);
});

test('getFundadorOfferStatus respects every sequential launch phase', () => {
  const pricing = applyLaunchScheduleToPricing(undefined, {
    enabled: true,
    startDate: '2027-05-01',
    trialDays: 14,
    founderWindowDays: 30,
    founderBonusMonths: 3,
  });

  const beforeLaunch = getFundadorOfferStatus(pricing, new Date(2027, 3, 20, 12, 0).getTime());
  assert.equal(beforeLaunch.phase, 'scheduled');
  assert.equal(beforeLaunch.isUpcoming, true);
  assert.equal(beforeLaunch.isAvailable, false);
  assert.equal(beforeLaunch.isExpired, false);

  const duringTrial = getFundadorOfferStatus(pricing, new Date(2027, 4, 5, 12, 0).getTime());
  assert.equal(duringTrial.phase, 'trial_window');
  assert.equal(duringTrial.isAvailable, true);
  assert.equal(duringTrial.isUpcoming, false);

  const duringFounder = getFundadorOfferStatus(pricing, new Date(2027, 4, 25, 12, 0).getTime());
  assert.equal(duringFounder.phase, 'founder_offer');
  assert.equal(duringFounder.isAvailable, true);

  const duringBonus = getFundadorOfferStatus(pricing, new Date(2027, 6, 1, 12, 0).getTime());
  assert.equal(duringBonus.phase, 'founder_bonus');
  assert.equal(duringBonus.isAvailable, false);
  assert.equal(duringBonus.isExpired, true);

  const permanent = getFundadorOfferStatus(pricing, new Date(2027, 10, 1, 12, 0).getTime());
  assert.equal(permanent.phase, 'permanent');
  assert.equal(permanent.isAvailable, false);
  assert.equal(permanent.isExpired, true);
});

test('launch campaigns preserve reusable launch snapshots without breaking legacy defaults', () => {
  const legacy = normalizeSaasPlanPricingOverrides(undefined);
  assert.equal(legacy.launchSchedule.enabled, false);
  assert.equal(legacy.fundador.bonusMonths, 3);

  const updated = applyLaunchScheduleToPricing(legacy, {
    enabled: true,
    campaignName: 'Relanzamiento Q3',
    startDate: '2027-07-01',
    trialDays: 14,
    founderWindowDays: 30,
    founderBonusMonths: 3,
  });
  const snap = createLaunchCampaignSnapshot(updated, 'Relanzamiento Q3', 'scheduled');
  assert.equal(snap.startDate, '2027-07-01');
  assert.equal(snap.trialDays, 14);
  assert.equal(snap.founderBonusMonths, 3);
  assert.equal(snap.status, 'scheduled');

  const withCampaigns = normalizeSaasPlanPricingOverrides({
    ...updated,
    launchCampaigns: [snap],
  });
  assert.equal(withCampaigns.launchCampaigns.length, 1);
  assert.equal(withCampaigns.launchCampaigns[0].name, 'Relanzamiento Q3');
});
