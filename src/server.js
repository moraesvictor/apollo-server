import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { typeDefs, resolvers } from './graphql/schemas.js';
import { createContext } from './graphql/context.js';

export const startServer = async ({ port }) => {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
  });

  const { url } = await startStandaloneServer(server, {
    listen: { port },
    // Através do context é possível compartilhar
    // a mesma função/objeto/dado dentre seus inúmeros resolvers.
    context: async () => createContext({ cache: server.cache }),
  });

  return { server, url };
};
