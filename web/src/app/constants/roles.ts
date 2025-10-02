export const ROLES = {
  10: 'Super Admin',
  20: 'Admin',
  30: 'Compliance',
  40: 'Support',
  50: 'User',
  60: 'Demo',
} as const;

export const ADMIN_ROLES: (keyof typeof ROLES)[] = [10, 20, 30, 40];
export const USER_ROLES: (keyof typeof ROLES)[] = [50, 60];
