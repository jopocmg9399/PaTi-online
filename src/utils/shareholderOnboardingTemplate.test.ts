import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShareholderOnboardingGroups,
  buildShareholderOnboardingHtml,
  buildShareholderOnboardingMailtoUrl,
  buildShareholderOnboardingText,
  buildShareholderOnboardingWhatsAppUrl,
  resolveTemplateCountryProfile,
} from './shareholderOnboardingTemplate';

test('resolveTemplateCountryProfile returns Dominican Republic profile for DO', () => {
  const profile = resolveTemplateCountryProfile('DO');
  assert.equal(profile.code, 'DO');
  assert.equal(profile.defaultCurrency, 'DOP');
});

test('buildShareholderOnboardingGroups separates identity, bank, local ops and socials', () => {
  const profile = resolveTemplateCountryProfile('DO');
  const groups = buildShareholderOnboardingGroups({
    countryProfile: profile,
    recipientName: 'Carlos Pérez',
    recipientEmail: 'carlos@example.com',
  });
  assert.equal(groups.length, 4);
  assert.equal(groups[0].fields[0].value, 'Carlos Pérez');
  assert.equal(groups[0].fields[1].value, 'carlos@example.com');
  assert.equal(groups[1].fields[4].value, 'DOP');
});

test('buildShareholderOnboardingText includes temporary Marketing Kit access and inherited note', () => {
  const profile = resolveTemplateCountryProfile('DO');
  const text = buildShareholderOnboardingText({
    countryProfile: profile,
    platformBrandName: 'PaTí RD',
    subscriptionSharePercent: 25,
    commissionSharePercent: 20,
    includeMarketingTempNote: true,
    generatedDateLabel: '26 de diciembre de 2026',
  });
  assert.match(text, /REPÚBLICA DOMINICANA/i);
  assert.match(text, /Marketing Kit \(acceso temporal\)/i);
  assert.match(text, /agente de automatización de publicaciones/i);
  assert.match(text, /25% Accionista/);
  assert.match(text, /20% Accionista/);
  assert.match(text, /heredados de Cuba/i);
});

test('buildShareholderOnboardingHtml escapes user-supplied HTML safely', () => {
  const profile = resolveTemplateCountryProfile('UY');
  const html = buildShareholderOnboardingHtml({
    countryProfile: profile,
    recipientName: '<script>alert(1)</script>',
    agreementReference: '" onmouseover="evil()',
  });
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(html.includes('&quot; onmouseover=&quot;evil()'));
});

test('WhatsApp and mailto URL builders produce valid safe links', () => {
  const profile = resolveTemplateCountryProfile('DO');
  const wa = buildShareholderOnboardingWhatsAppUrl({
    countryProfile: profile,
    recipientPhone: '+1 (809) 555-1234',
  });
  assert.ok(wa.startsWith('https://api.whatsapp.com/send?phone=18095551234&text='));

  const mail = buildShareholderOnboardingMailtoUrl({
    countryProfile: profile,
    recipientEmail: 'socio@example.com',
  });
  assert.ok(mail.startsWith('mailto:socio%40example.com?subject='));
});
