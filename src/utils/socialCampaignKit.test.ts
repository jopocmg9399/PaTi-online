import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSocialLaunchCalendar, buildSocialScriptMarkdown, buildPromoFlyerTemplates, BRAND_VISUAL_ASSETS } from './socialCampaignKit';
import { pickDailyFeaturedProducts, buildDailyProductPromoCopy } from './dailyProductPromoter';
import { normalizeSocialProfiles } from './socialProfiles';
import { COUNTRY_PRESET_LIST } from '../config/countryProfiles';

test('shareholder launch calendar never leaks Cuba text or phone numbers', () => {
  const doProfile = COUNTRY_PRESET_LIST.find((p) => p.code === 'DO')!;
  const calendar = buildSocialLaunchCalendar({
    audience: 'shareholder',
    countryProfile: doProfile,
    brandName: 'PaTí Plaza Digital',
    shareholderName: 'Carlos Socio',
    platformPricing: {
      launchSchedule: {
        enabled: true,
        campaignName: 'Lanzamiento RD',
        startDate: '2027-02-01',
        trialDays: 14,
        founderWindowDays: 30,
        founderFirstPeriodMonths: 1,
        founderBonusMonths: 3,
      },
      fundador: { monthlyPriceCUP: 1200, annualPriceCUP: 12000, bonusMonths: 3, offerEndsAt: 0 },
      estandar: { monthlyPriceCUP: 1800, annualPriceCUP: 18000 },
    },
    socialProfiles: [
      { id: 'ig-1', network: 'instagram', label: 'IG Oficial', handleOrUrl: '@pati_rd' },
    ],
  });

  assert.equal(calendar.length, 12);
  for (const post of calendar) {
    const combined = `${post.title}\n${post.copy}\n${post.hashtags.join(' ')}\n${post.asset.url}`;
    assert.ok(!/cuba/i.test(combined), `Found Cuba leak in post ${post.id}: ${post.title}`);
    assert.ok(!/5466/.test(combined), `Found Cuba phone leak in post ${post.id}`);
    assert.ok(!/\bCUP\b/.test(combined), `Found CUP leak in post ${post.id}`);
    assert.equal(post.asset.scope, 'global');
  }
  assert.ok(calendar.some((p) => p.copy.includes('@pati_rd')));

  const md = buildSocialScriptMarkdown({
    shareholderCalendar: calendar,
    cubaCalendar: buildSocialLaunchCalendar({
      audience: 'cuba',
      countryProfile: COUNTRY_PRESET_LIST.find((p) => p.code === 'CU')!,
    }),
    countryName: doProfile.name,
    shareholderName: 'Carlos Socio',
    shareholderSocials: [{ id: 'ig-1', network: 'instagram', handleOrUrl: '@pati_rd' }],
    startDateLabel: '1 de febrero de 2027',
  });
  assert.ok(md.includes('Parte 1 — Redes del Accionista'));
  assert.ok(md.includes('Parte 2 — Mis Redes en Cuba'));
});

test('pickDailyFeaturedProducts rotates fairly across stores and attaches catalog links', () => {
  const stores: any[] = [
    { id: 's1', slug: 'tienda-uno', name: 'Tienda Uno', active: true, currency: 'CUP' },
    { id: 's2', slug: 'tienda-dos', name: 'Tienda Dos', active: true, currency: 'CUP' },
  ];
  const products: any[] = [
    { id: 'p1', storeId: 's1', name: 'Café Molido', price: 950, active: true },
    { id: 'p2', storeId: 's1', name: 'Termo Acero', price: 2400, active: true },
    { id: 'p3', storeId: 's2', name: 'Audífonos Pro', price: 3200, active: true },
  ];

  const picked = pickDailyFeaturedProducts({ products, stores, dateIso: '2027-02-01', count: 2 });
  assert.equal(picked.length, 2);
  assert.notEqual(picked[0].product.id, picked[1].product.id);
  assert.notEqual(picked[0].store.id, picked[1].store.id);
  assert.ok(picked[0].catalogUrl.includes(`/store/${picked[0].store.slug}`));
  assert.ok(picked[0].productUrl.includes(`product=${picked[0].product.id}`));

  const doProfile = COUNTRY_PRESET_LIST.find((p) => p.code === 'DO')!;
  const promo = buildDailyProductPromoCopy({
    item: picked[0],
    channel: 'facebook',
    countryProfile: doProfile,
    isCuba: false,
    socialProfiles: [{ id: 'fb1', network: 'facebook', handleOrUrl: 'https://facebook.com/patird' }],
  });
  assert.ok(promo.fullText.includes(picked[0].catalogUrl));
  assert.ok(promo.fullText.includes(picked[0].productUrl));
  assert.ok(!/cuba/i.test(promo.fullText));
});

test('normalizeSocialProfiles filters empty values and caps list length at 15', () => {
  const raw = [
    { id: '1', network: 'facebook', handleOrUrl: '  https://facebook.com/test  ', label: 'Página' },
    { id: '2', network: 'instagram', handleOrUrl: '   ' },
    ...Array.from({ length: 20 }, (_, i) => ({
      id: `x-${i}`,
      network: 'tiktok',
      handleOrUrl: `@user_${i}`,
    })),
  ];
  const clean = normalizeSocialProfiles(raw);
  assert.equal(clean.length, 15);
  assert.equal(clean[0].handleOrUrl, 'https://facebook.com/test');
  assert.equal(clean[0].label, 'Página');
});

test('buildPromoFlyerTemplates generates 12 solution-focused flyers with zero Cuba leaks for shareholders', () => {
  const templates = buildPromoFlyerTemplates({
    audience: 'shareholder',
    countryName: 'República Dominicana',
    currency: 'DOP',
    founderMonthly: 1200,
    standardMonthly: 1800,
    trialDays: 14,
    founderOfferEndsLabel: '15 de marzo de 2027',
    founderBonusMonths: 3,
  });

  assert.equal(templates.length, 12);
  assert.ok(templates.filter((t) => t.pillar === 'seller').length >= 5);
  assert.ok(templates.filter((t) => t.pillar === 'customer').length >= 4);

  for (const tpl of templates) {
    const combined = `${tpl.title}\n${tpl.badge}\n${tpl.headline}\n${tpl.subtitle}\n${tpl.bullets.join('\n')}\n${tpl.ctaText}`;
    assert.ok(!/cuba/i.test(combined), `Cuba leak in flyer ${tpl.id}`);
    assert.ok(!/\bCUP\b/.test(combined), `CUP leak in flyer ${tpl.id}`);
    assert.ok(!/5466/.test(combined), `Phone leak in flyer ${tpl.id}`);
    const asset = BRAND_VISUAL_ASSETS.find((a) => a.id === tpl.assetId);
    assert.ok(asset && asset.scope === 'global', `Flyer ${tpl.id} must use a global asset`);
  }
});
