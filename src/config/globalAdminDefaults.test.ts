import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COUNTRY_LOCAL_EMPTY_FIELDS,
  GLOBAL_ADMIN_DEFAULTS,
  ROLE_RESPONSIBILITY_MATRIX,
  applyGlobalAdminDefaults,
} from './globalAdminDefaults';
import { COUNTRY_PRESETS } from './countryProfiles';

test('applyGlobalAdminDefaults inherits Cuba global admin data into RD while keeping local address blank', () => {
  const result = applyGlobalAdminDefaults(
    {
      supportAddress: GLOBAL_ADMIN_DEFAULTS.cubaSupportAddress,
      platformTransferPhone: GLOBAL_ADMIN_DEFAULTS.platformTransferPhone,
    },
    COUNTRY_PRESETS.DO
  );

  assert.equal(result.supportWhatsapp, GLOBAL_ADMIN_DEFAULTS.supportWhatsapp);
  assert.equal(result.platformBillingWhatsapp, GLOBAL_ADMIN_DEFAULTS.platformBillingWhatsapp);
  assert.equal(result.supportEmail, GLOBAL_ADMIN_DEFAULTS.supportEmail);
  assert.ok(Array.isArray(result.socialProfiles) && result.socialProfiles.length >= 3);
  assert.equal(result.supportAddress, '');
  assert.equal(result.platformTransferPhone, '');
});

test('applyGlobalAdminDefaults keeps Cuba address when country is CU and never overwrites custom values', () => {
  const cuba = applyGlobalAdminDefaults({ supportEmail: 'custom@pati.cu' }, COUNTRY_PRESETS.CU);
  assert.equal(cuba.supportEmail, 'custom@pati.cu');
  assert.equal(cuba.supportAddress, GLOBAL_ADMIN_DEFAULTS.cubaSupportAddress);
  assert.ok(COUNTRY_LOCAL_EMPTY_FIELDS.length >= 4);
  assert.ok(ROLE_RESPONSIBILITY_MATRIX.some((r) => r.filledBy === 'Ambos (según país)'));
});
