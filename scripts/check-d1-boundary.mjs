import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { basketDisclosure, initialTestState, isMiniLanguage, isMiniRoute, isMiniTestPath, reduceTestState, selectSampleOffers } from '../src/mini/testProfile.ts';

test('D1 starts signed out and switches accounts without retaining draft or Basket state', () => {
  assert.equal(initialTestState.account, null);
  let state = reduceTestState(initialTestState, { type: 'account', account: 'example-a' });
  state = reduceTestState(state, { type: 'opening', opening: 'Fictional desks' });
  state = reduceTestState(state, { type: 'toggle-sample', id: 'solar' });
  state = reduceTestState(state, { type: 'toggle-sample', id: 'delivery' });
  assert.deepEqual(state.basket, ['solar', 'delivery']);
  state = reduceTestState(state, { type: 'toggle-sample', id: 'delivery' });
  assert.deepEqual(state.basket, ['solar']);
  state = reduceTestState(state, { type: 'account', account: 'example-b' });
  assert.deepEqual(state, { ...initialTestState, account: 'example-b' });
  assert.deepEqual(reduceTestState(state, { type: 'account', account: null }), initialTestState);
});

test('journeys accept only the intended routes, fixtures and language choices', () => {
  for (const id of ['buy', 'sell', 'pay', 'collect']) {
    assert.ok(isMiniRoute(id));
    assert.ok(isMiniTestPath('/mini/' + id));
  }
  for (const path of ['/login', '/securelink/create', '/readiness/account', '/mini/buy/genuine', '/mini/collection-link']) {
    assert.equal(isMiniTestPath(path), false);
  }
  assert.ok(isMiniTestPath('/'));
  assert.equal(isMiniLanguage('sw'), true);
  assert.equal(isMiniLanguage('access-token'), false);
  assert.deepEqual(selectSampleOffers('Services', 'pump'), []);
  assert.deepEqual(selectSampleOffers('Goods', ' PUMP ').map(({ id }) => id), ['pump']);
  for (const commitment of ['buy', 'accept an Agreement', 'reserve stock', 'authorise Money']) {
    assert.ok(basketDisclosure.includes(commitment));
  }
});

test('even an explicit production or staging configuration cannot activate transport', async () => {
  process.env.EXPO_PUBLIC_SECUREPAY_API_BASE_URL = 'https://invalid.example';
  process.env.EXPO_PUBLIC_SECUREPAY_ENABLE_API_WRITES = 'true';
  process.env.EXPO_PUBLIC_SECUREPAY_ALLOW_PRODUCTION_API = 'true';
  for (const mode of ['production', 'staging']) {
    process.env.EXPO_PUBLIC_SECUREPAY_API_MODE = mode;
    const { apiConfig, isStagingMode, isProductionModeEnabled } = await import(`../src/api/config.ts?case=${mode}`);
    assert.equal(apiConfig.baseUrl, null);
    assert.equal(apiConfig.writesEnabled, false);
    assert.equal(apiConfig.allowProductionApi, false);
    assert.equal(isStagingMode(), false);
    assert.equal(isProductionModeEnabled(), false);
  }
});

test('Android blocks Internet and legacy route families stay outside the D1 stack', () => {
  const { expo } = JSON.parse(readFileSync(new URL('../app.json', import.meta.url)));
  assert.equal(expo.android.allowBackup, false);
  assert.notEqual(expo.android.package, 'com.securepay.mobile');
  assert.notEqual(expo.scheme, 'securepay');
  assert.ok(expo.android.blockedPermissions.includes('android.permission.INTERNET'));
  const layout = readFileSync(new URL('../app/_layout.tsx', import.meta.url), 'utf8');
  const protectedGroup = layout.match(/<Stack\.Protected guard=\{false\}>([\s\S]*?)<\/Stack\.Protected>/)?.[1];
  assert.ok(protectedGroup);
  for (const route of ['(tabs)', 'welcome', 'login', 'securelink', 'readiness']) {
    assert.ok(protectedGroup.includes(`name="${route}"`));
  }
});
