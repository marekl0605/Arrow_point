import type { VariantProps } from 'class-variance-authority';
import type * as React from 'react';
import { Badge, type badgeVariants } from '~/components/ui/badge';
import { STATUSES } from '~/constants/statuses';
import type { StatusId, StatusName } from '~/types/user';

const variants: Record<StatusName, VariantProps<typeof badgeVariants>['variant']> = {
  Active: 'default',
  Inactive: 'neutral',
  Banned: 'warning',
  Deleted: 'destructive',
  Pending: 'secondary',
  Suspended: 'tertiary',
};

interface StatusBadgeProps {
  statusId: StatusId;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ statusId }) => {
  const statusName = STATUSES[statusId];
  return (
    <Badge variant={variants[statusName]} className="w-16">
      {statusName}
    </Badge>
  );
};

export { StatusBadge };
