import type { ROLES } from '~/constants/roles';
import type { STATUSES } from '~/constants/statuses';

export type RoleId = keyof typeof ROLES;
export type RoleName = (typeof ROLES)[keyof typeof ROLES];

export type StatusId = keyof typeof STATUSES;
export type StatusName = (typeof STATUSES)[keyof typeof STATUSES];

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  postCode: string | null;
  username: string;
  password: string;
  passwordConfirmed: string;
  lastPasswordReset: string;
  lastLogin: string;
  signedAgreements: string | null;
  referringSource: string | null;
  createdAt: string;
  updatedAt: string;
  roleId: RoleId;
  statusId: StatusId;
}
