import { gql } from 'graphql-tag';

export const ApiFiltersTypedefs = gql`
  input ApiFiltersInput {
    _sort: String
    _order: ApiFiltersOrder
    _start: Int
    _limit: Int
  }

  enum ApiFiltersOrder {
    ASC
    DESC
  }
`;
