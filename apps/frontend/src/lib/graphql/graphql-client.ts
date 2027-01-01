import {
  ApolloClient,
  ApolloLink,
  CombinedGraphQLErrors,
  CombinedProtocolErrors,
  HttpLink,
  InMemoryCache,
} from '@apollo/client';
import { ErrorLink } from '@apollo/client/link/error';
import { cacheSizes } from '@apollo/client/utilities';

const httpLink = new HttpLink({
  uri: process.env.NEXT_PUBLIC_GRAPHQL_API_URL,
  fetchOptions: {
    // you can pass additional options that should be passed to `fetch` here,
    // e.g. Next.js-related `fetch` options regarding caching and revalidation
    // see https://nextjs.org/docs/app/api-reference/functions/fetch#fetchurl-options
  },
});

const errorLink = new ErrorLink(({ error }) => {
  if (CombinedGraphQLErrors.is(error) || CombinedProtocolErrors.is(error)) {
    for (const error_ of error.errors) {
      // eslint-disable-next-line no-console
      console.warn('[GraphQL error]:', error_);
    }
  } else {
    // eslint-disable-next-line no-console
    console.error('GraphQL error:', error);
  }
});

// Every DMX value of every step is a cached object: a large project has over 130,000, the defaults hold 50,000 objects and
// 10,000 lists. Beyond that the cache evicts its own results and rebuilds the project for every query on the page.
cacheSizes['inMemoryCache.executeSelectionSet'] = 1_000_000;
cacheSizes['inMemoryCache.executeSubSelectedArray'] = 100_000;

export const graphqlClient = new ApolloClient({
  cache: new InMemoryCache({
    // Every entity in this schema extends BaseDto and is identified by `publicId`.
    // Key cached objects by `publicId` when present, falling back to `id` for
    // any type that does not use the BaseDto convention.
    dataIdFromObject: object => {
      const obj = object as {
        __typename?: string;
        id?: string | number | null | undefined;
        publicId?: string | number | null | undefined;
      };
      const typename = obj.__typename;
      if (typename === undefined) {
        return undefined;
      }
      if (obj.publicId !== null && obj.publicId !== undefined) {
        return `${typename}:${obj.publicId}`;
      }
      if (obj.id !== null && obj.id !== undefined) {
        return `${typename}:${obj.id}`;
      }
      return undefined;
    },
    typePolicies: {
      ProjectDto: {
        fields: {
          // Devices and animations have no publicId and each list is always saved as a whole, so incoming replaces existing.
          ioDevices: { merge: false },
          midiAnimations: { merge: false },
        },
      },
    },
  }),
  link: ApolloLink.from([errorLink, httpLink]),
});
