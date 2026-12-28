import { ApolloClient, InMemoryCache } from '@apollo/client';
import { GRAPHQL_URL } from '@/api/config';

export const apolloClient = new ApolloClient({
  uri: GRAPHQL_URL,
  cache: new InMemoryCache(),
  defaultOptions: {
    query: { fetchPolicy: 'cache-first' },
  },
});
