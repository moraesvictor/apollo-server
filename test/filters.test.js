import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setup } from './helpers.js';

const ids = (items) => items.map(({ id }) => id);

const byIndexRef = (items) =>
  [...items].sort((a, b) => a.indexRef - b.indexRef).map((i) => i.indexRef);

for (const field of ['posts', 'users']) {
  test(`${field} applies _start and _limit`, async (t) => {
    const { db, query } = await setup(t);
    const { data } = await query(
      `{ ${field}(input: { _start: 3, _limit: 2 }) { id } }`,
    );

    assert.deepEqual(ids(data[field]), ids(db[field].slice(3, 5)));
  });

  test(`${field} applies _sort in both orders`, async (t) => {
    const { db, query } = await setup(t);
    const { data } = await query(
      `{
        asc: ${field}(input: { _sort: "indexRef", _order: ASC }) { indexRef }
        desc: ${field}(input: { _sort: "indexRef", _order: DESC }) { indexRef }
      }`,
    );
    const expected = byIndexRef(db[field]);

    assert.deepEqual(
      data.asc.map((i) => i.indexRef),
      expected,
    );
    assert.deepEqual(
      data.desc.map((i) => i.indexRef),
      [...expected].reverse(),
    );
  });

  test(`${field} rejects an unknown _order value`, async (t) => {
    const { query, requests } = await setup(t);
    const { data, errors } = await query(
      `{ ${field}(input: { _order: RANDOM }) { id } }`,
    );

    assert.equal(data, undefined);
    assert.equal(errors[0].extensions.code, 'GRAPHQL_VALIDATION_FAILED');
    assert.deepEqual(requests, []);
  });
}
