import type * as React from 'react';
import { Badge } from '~/components/ui/badge';
import type { RoleId } from '~/types/user';
import { ROLES } from '~/constants/roles';

interface RoleBadgeProps {
  roleId: RoleId;
}

const RoleBadge: React.FC<RoleBadgeProps> = ({ roleId }) => {
  const roleName = ROLES[roleId];
  return (
    <Badge variant="default" className="min-w-16">
      {roleName}
    </Badge>
  );
};

export { RoleBadge };
