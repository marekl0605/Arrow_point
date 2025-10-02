import type * as React from 'react';
import { Icon } from '~/components/ui/icon';
import { ROLES } from '~/constants/roles';
import type { RoleId, RoleName } from '~/types/user';

const icons: Partial<Record<RoleName, string>> = {
  'Super Admin': 'admin_panel_settings',
  Admin: 'shield_person',
  Compliance: 'arming_countdown',
  Support: 'support_agent',
};

interface RoleCellProps {
  roleId: RoleId;
}

const RoleCell: React.FC<RoleCellProps> = ({ roleId }) => {
  const roleName = ROLES[roleId];
  return (
    <div className="flex items-center justify-center gap-1.5">
      <Icon name={icons[roleName] ?? 'shield_person'} />
      <span className="text-xs">{roleName}</span>
    </div>
  );
};

export { RoleCell };
