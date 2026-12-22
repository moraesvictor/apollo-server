import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setup } from './helpers.js';

const queryKeys = (request, key) =>
  new URL(request, 'http://rest').searchParams.getAll(key);

test('posts with authors makes one request for posts and one for users', async (t) => {
  const { db, query, requests } = await setup(t);
  const { data, errors } = await query('{ posts { id user { id } } }');

  assert.equal(errors, undefined);
  assert.deepEqual(
    data.posts,
    db.posts.map(({ id, userId }) => ({ id, user: { id: userId } })),
  );

  assert.equal(requests.length, 2);
  assert.equal(requests[0], '/posts/');
  assert.match(requests[1], /^\/users\/\?/);
  assert.deepEqual(queryKeys(requests[1], 'id'), [
    ...new Set(db.posts.map(({ userId }) => userId)),
  ]);
});

test('users with posts makes one request for users and one for posts', async (t) => {
  const { db, query, requests } = await setup(t);
  const { data, errors } = await query('{ users { id posts { id } } }');

  assert.equal(errors, undefined);
  assert.deepEqual(
    data.users,
    db.users.map(({ id }) => ({
      id,
      posts: db.posts
        .filter(({ userId }) => userId === id)
        .map((post) => ({ id: post.id })),
    })),
  );

  assert.equal(requests.length, 2);
  assert.equal(requests[0], '/users/');
  assert.match(requests[1], /^\/posts\/\?/);
  assert.deepEqual(
    queryKeys(requests[1], 'userId'),
    db.users.map(({ id }) => id),
  );
});
