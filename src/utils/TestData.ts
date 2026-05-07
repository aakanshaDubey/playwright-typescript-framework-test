import { User } from '../types';

export const Users = {
  standard: {
    username: process.env.STANDARD_USER ?? 'standard_user',
    password: process.env.USER_PASSWORD ?? 'secret_sauce',
  } satisfies User,

  locked: {
    username: process.env.LOCKED_USER ?? 'locked_out_user',
    password: process.env.USER_PASSWORD ?? 'secret_sauce',
  } satisfies User,

  problem: {
    username: process.env.PROBLEM_USER ?? 'problem_user',
    password: process.env.USER_PASSWORD ?? 'secret_sauce',
  } satisfies User,

  invalid: {
    username: 'not_a_user',
    password: 'wrong_password',
  } satisfies User,
} as const;

export const SortOptions = {
  nameAZ: 'az',
  nameZA: 'za',
  priceLowHigh: 'lohi',
  priceHighLow: 'hilo',
} as const;
