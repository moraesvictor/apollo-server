import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setup } from './helpers.js';

test('user returns the requested user', async (t) => {
  const { db, query } = await setup(t);
  const { data, errors } = await query(
    'query ($id: ID!) { user(id: $id) { id firstName lastName userName indexRef createdAt } }',
    { id: '115' },
  );

  assert.equal(errors, undefined);
  assert.deepEqual(
    data.user,
    db.users.find(({ id }) => id === '115'),
  );
});

test('users returns every user', async (t) => {
  const { db, query } = await setup(t);
  const { data, errors } = await query('{ users { id } }');

  assert.equal(errors, undefined);
  assert.deepEqual(
    data.users.map(({ id }) => id),
    db.users.map(({ id }) => id),
  );
});

test('post returns the requested post with its author', async (t) => {
  const { db, query } = await setup(t);
  const { data, errors } = await query(
    '{ post(id: "860") { id title user { id userName } } }',
  );
  const post = db.posts.find(({ id }) => id === '860');
  const author = db.users.find(({ id }) => id === post.userId);

  assert.equal(errors, undefined);
  assert.deepEqual(data.post, {
    id: post.id,
    title: post.title,
    user: { id: author.id, userName: author.userName },
  });
});

test('unknown ids return a 404 error and no data', async (t) => {
  const { query } = await setup(t);

  for (const field of ['user', 'post']) {
    const { data, errors } = await query(`{ ${field}(id: "nope") { id } }`);

    assert.equal(data, null);
    assert.equal(errors.length, 1);
    assert.deepEqual(errors[0].path, [field]);
    assert.match(errors[0].message, /^404/);
    assert.equal(errors[0].extensions.response.status, 404);
  }
});

test('ids cannot point the server to another address', async (t) => {
  const { query, requests, restUrl } = await setup(t);
  const ids = [`${restUrl}/posts/860`, '../posts/860', '115?x=1'];

  for (const id of ids) {
    const { data, errors } = await query(
      'query ($id: ID!) { user(id: $id) { id } }',
      { id },
    );

    assert.equal(data, null);
    assert.match(errors[0].message, /^404/);
  }

  assert.deepEqual(
    requests,
    ids.map((id) => `/users/${id}`),
  );
});
