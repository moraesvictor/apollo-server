import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setup } from './helpers.js';

test('a repeated query is served from the cache', async (t) => {
  const { query, requests } = await setup(t);

  const first = await query('{ user(id: "602") { id userName } }');
  const second = await query('{ user(id: "602") { id userName } }');

  assert.equal(first.data.user.id, '602');
  assert.deepEqual(second, first);
  assert.deepEqual(requests, ['/users/602']);
});
