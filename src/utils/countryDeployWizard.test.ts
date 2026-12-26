import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRenderEnvBundle,
  extractBareHostname,
  generateSecureMasterToken,
  getOfficialCountryAcronym,
  getSuggestedRenderServiceName,
  parseFirebaseConfigSnippet,
} from './countryDeployWizard';
import {
  getEnvDefaultCountryCode,
  resolveActiveCountryProfile,
} from '../config/countryProfiles';

test('parseFirebaseConfigSnippet parses JS firebaseConfig snippet from Firebase Console', () => {
  const snippet = `
    const firebaseConfig = {
      apiKey: "AIzaSyTestKey123456",
      authDomain: "pati-rd-prod.firebaseapp.com",
      projectId: "pati-rd-prod",
      storageBucket: "pati-rd-prod.firebasestorage.app",
      messagingSenderId: "9988776655",
      appId: "1:9988776655:web:abcdef123456"
    };
  `;
  const result = parseFirebaseConfigSnippet(snippet);
  assert.equal(result.ok, true);
  assert.equal(result.isOriginalCubaDb, false);
  assert.equal(result.config?.projectId, 'pati-rd-prod');
  assert.equal(result.config?.apiKey, 'AIzaSyTestKey123456');
  assert.equal(result.config?.appId, '1:9988776655:web:abcdef123456');
  assert.equal(result.config?.firestoreDatabaseId, '(default)');
});

test('parseFirebaseConfigSnippet warns when user pastes original Cuba Firebase project', () => {
  const snippet = JSON.stringify({
    apiKey: 'AIzaSyCubaKey',
    projectId: 'woven-stacker-3cf5x',
    appId: '1:123:web:abc',
  });
  const result = parseFirebaseConfigSnippet(snippet);
  assert.equal(result.ok, true);
  assert.equal(result.isOriginalCubaDb, true);
  assert.ok(result.error && result.error.includes('Cuba'));
});

test('parseFirebaseConfigSnippet rejects incomplete text clearly', () => {
  const result = parseFirebaseConfigSnippet('solo texto sin claves');
  assert.equal(result.ok, false);
  assert.ok(result.error && result.error.includes('Faltan datos'));
});

test('generateSecureMasterToken creates 48-char hex token and buildRenderEnvBundle formats single-paste env', () => {
  const token = generateSecureMasterToken(24);
  assert.match(token, /^[0-9a-f]{48}$/);
  assert.equal(getOfficialCountryAcronym('DO'), 'RD');
  assert.equal(getOfficialCountryAcronym('UY'), 'UY');
  assert.equal(getOfficialCountryAcronym('CU'), 'CU');
  assert.equal(getSuggestedRenderServiceName('DO'), 'pati-plaza-rd');
  assert.equal(getSuggestedRenderServiceName('UY'), 'pati-plaza-uy');
  assert.equal(getSuggestedRenderServiceName('MX'), 'pati-plaza-mx');

  const bundle = buildRenderEnvBundle({
    countryCode: 'DO',
    firebase: {
      projectId: 'pati-rd-prod',
      apiKey: 'AIzaTest',
      authDomain: 'pati-rd-prod.firebaseapp.com',
      storageBucket: 'pati-rd-prod.firebasestorage.app',
      messagingSenderId: '12345',
      appId: '1:123:web:xyz',
      firestoreDatabaseId: '(default)',
    },
    masterToken: token,
  });

  assert.ok(bundle.includes('NODE_ENV=production'));
  assert.ok(bundle.includes('VITE_COUNTRY_CODE=DO'));
  assert.ok(bundle.includes('VITE_FIREBASE_PROJECT_ID=pati-rd-prod'));
  assert.ok(bundle.includes(`MASTER_HUB_TOKEN=${token}`));
  assert.ok(!bundle.includes('PEGA_AQUI_TU_LLAVE_GEMINI'));
  assert.ok(!bundle.includes('GEMINI_API_KEY='));
  assert.ok(!bundle.includes('\r'));

  const bundleWithGemini = buildRenderEnvBundle({
    countryCode: 'DO',
    firebase: {
      projectId: 'pati-rd-prod',
      apiKey: 'AIzaTest',
      authDomain: 'pati-rd-prod.firebaseapp.com',
      storageBucket: 'pati-rd-prod.firebasestorage.app',
      messagingSenderId: '12345',
      appId: '1:123:web:xyz',
      firestoreDatabaseId: '(default)',
    },
    masterToken: token,
    geminiApiKey: 'AIzaOptionalKey',
  });
  assert.ok(bundleWithGemini.includes('GEMINI_API_KEY=AIzaOptionalKey'));
});

test('extractBareHostname strips protocol, path, and trailing slash for Firebase Authorized Domains', () => {
  assert.equal(extractBareHostname('https://pati-plaza-rd.onrender.com/'), 'pati-plaza-rd.onrender.com');
  assert.equal(extractBareHostname('http://Pati-Plaza-RD.onrender.com/tiendas?x=1'), 'pati-plaza-rd.onrender.com');
  assert.equal(extractBareHostname('pati-plaza-rd.onrender.com'), 'pati-plaza-rd.onrender.com');
  assert.equal(extractBareHostname('   '), '');
});

test('getEnvDefaultCountryCode defaults to CU when unset and honors VITE_COUNTRY_CODE=DO', () => {
  const prevVite = process.env.VITE_COUNTRY_CODE;
  const prevPlain = process.env.COUNTRY_CODE;
  try {
    delete process.env.VITE_COUNTRY_CODE;
    delete process.env.COUNTRY_CODE;
    assert.equal(getEnvDefaultCountryCode(), 'CU');
    assert.equal(resolveActiveCountryProfile(null).code, 'CU');

    process.env.VITE_COUNTRY_CODE = 'do';
    assert.equal(getEnvDefaultCountryCode(), 'DO');
    assert.equal(resolveActiveCountryProfile(null).code, 'DO');
    assert.equal(resolveActiveCountryProfile(null).defaultCurrency, 'DOP');
  } finally {
    if (prevVite === undefined) delete process.env.VITE_COUNTRY_CODE;
    else process.env.VITE_COUNTRY_CODE = prevVite;
    if (prevPlain === undefined) delete process.env.COUNTRY_CODE;
    else process.env.COUNTRY_CODE = prevPlain;
  }
});

