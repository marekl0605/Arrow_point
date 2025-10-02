import type * as React from 'react';
import { privacyPolicy } from './Policies/privacy';
import { cookiesPolicy } from './Policies/cookies';
import { termsPolicy } from './Policies/terms';

export type PolicyType = 'privacy' | 'cookies' | 'terms';

// TODO : Update with the final content

export const POLICIES_CONTENT: Record<
  PolicyType,
  { title: string; icon: string; content: React.ReactNode }
> = {
  privacy: privacyPolicy,
  cookies: cookiesPolicy,
  terms: termsPolicy,
};
