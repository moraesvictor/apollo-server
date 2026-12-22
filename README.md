# Apollo Server study project

[![CI](https://github.com/moraesvictor/apollo-server/actions/workflows/ci.yml/badge.svg)](https://github.com/moraesvictor/apollo-server/actions/workflows/ci.yml)

A read-only GraphQL API built with [Apollo Server](https://www.apollographql.com/docs/apollo-server) on top of a fake REST API. The REST API is [json-server](https://github.com/typicode/json-server/tree/v0) reading `db.json`, which has 20 users and 24 posts.

I wrote it in 2023 to study GraphQL, so the comments in the code, in Portuguese, are my study notes. It is not meant for production.

## What it shows

| Topic | Where |
| --- | --- |
| Schema split by domain, joined with `extend type Query` | `src/graphql/schemas.js`, `src/graphql/*/*TypeDefs.js` |
| Resolvers, including nested ones (`Post.user`, `User.posts`) | `src/graphql/*/*Resolvers.js` |
| REST data sources with a 60 second cache | `src/graphql/user/dataSource.js`, `src/graphql/post/dataSource.js` |
| The N+1 problem solved with DataLoader | `src/graphql/utils/dataloader.js` |
| Sorting and pagination filters with an input type and an enum | `src/graphql/api-filters/` |

## How to run

You need Node.js 22.18 or newer.

```sh
git clone https://github.com/moraesvictor/apollo-server.git
cd apollo-server
npm install
cp .env.example .env
```

Start the REST API and the GraphQL server in two terminals:

```sh
npm run server
```

```sh
npm run dev
```

The REST API runs on http://localhost:3000 and the GraphQL server on http://localhost:4003.

| Variable | Meaning | Default |
| --- | --- | --- |
| `API_URL` | Address of the REST API | none, required |
| `PORT` | Port of the GraphQL server | `4003` |

| Script | What it does |
| --- | --- |
| `npm run server` | Starts the fake REST API |
| `npm run dev` | Starts the GraphQL server and restarts it on changes |
| `npm start` | Starts the GraphQL server |
| `npm test` | Runs the tests (they start their own servers) |
| `npm run lint` | Runs ESLint and checks the formatting with Prettier |

## Example queries

You can send a query with curl:

```sh
curl http://localhost:4003/ \
  -H 'content-type: application/json' \
  -d '{"query":"{ user(id: \"439\") { firstName } }"}'
```

The responses below come from the data in `db.json`.

### A user and their posts

```graphql
{
  user(id: "439") {
    firstName
    userName
    posts {
      id
      title
    }
  }
}
```

```json
{
  "data": {
    "user": {
      "firstName": "Isaac",
      "userName": "isaac55",
      "posts": [
        {
          "id": "15",
          "title": "Velit culpa dolorem libero velit sed temporibus omnis."
        },
        {
          "id": "607",
          "title": "Laborum optio sunt aut ut ut ut."
        }
      ]
    }
  }
}
```

### Filters

`users` and `posts` accept `_sort`, `_order` (`ASC` or `DESC`), `_start` and `_limit`.

```graphql
{
  users(input: { _sort: "firstName", _order: ASC, _limit: 3 }) {
    firstName
    posts {
      id
    }
  }
}
```

```json
{
  "data": {
    "users": [
      { "firstName": "Alice", "posts": [{ "id": "49" }] },
      { "firstName": "Bernardo", "posts": [] },
      { "firstName": "Carla", "posts": [] }
    ]
  }
}
```

### An unknown id

```graphql
{
  user(id: "nope") {
    id
  }
}
```

The response has `"data": null` and an error with the message `404: Not Found`.

## How DataLoader solves N+1

Take this query:

```graphql
{
  posts(input: { _limit: 3 }) {
    title
    user {
      userName
    }
  }
}
```

Without batching, the server would ask the REST API for the posts and then once more for the author of each post. DataLoader collects the author ids and asks for all of them at once. This is the json-server log for the query:

```
GET /posts/?_limit=3
GET /users/?id=29&id=903&id=115
```

The full list of 24 posts also takes two requests, because repeated authors are requested only once. `test/dataloader.test.js` counts the requests to prove it in both directions, `Post.user` and `User.posts`.

## Known limitations

- Read-only: there are no mutations.
- No authentication.
- `db.json` also has `comments`, but the GraphQL schema does not expose them.
- An unknown id returns the code `INTERNAL_SERVER_ERROR` instead of a specific "not found" code, and the error includes the internal REST URL. It also includes a stack trace unless `NODE_ENV` is `production`.
- Data sources cache responses for 60 seconds, so a change in `db.json` can take that long to appear.
- Filter values are passed to json-server without validation.
- It uses json-server 0.17, because version 1 is still in beta.

## License

[MIT](LICENSE)
