import type { ColumnDef } from '@tanstack/react-table';
import type * as React from 'react';
import { AdminAccountsActions } from '~/components/tables/providers/admin-accounts/AdminAccountsActions';
import { DataTableColumnHeader } from '~/components/ui/data-table';
import { cn } from '~/lib/utils';
import type { ProviderAdminAccount, System } from '~/types/providers';

export const columns: ColumnDef<ProviderAdminAccount & { systemName: System['name'] }>[] = [
  {
    accessorKey: 'systemName',
    header: ({ column }) => <DataTableColumnHeader column={column} title="System Name" />,
  },
  {
    accessorKey: 'fcmId',
    header: ({ column }) => <DataTableColumnHeader column={column} title="FCM ID" />,
  },
  {
    accessorKey: 'ibId',
    header: ({ column }) => <DataTableColumnHeader column={column} title="IB ID" />,
  },
  {
    accessorKey: 'userId',
    header: ({ column }) => <DataTableColumnHeader column={column} title="User ID" />,
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
    cell: ({ row }) => (
      <>
        <span
          className={cn(
            'inline-block size-2.5 rounded-full bg-negative',
            row.original.status && 'bg-positive'
          )}
          role="status"
        />
        <span className="sr-only">{row.original.status ? 'Active' : 'Inactive'}</span>
      </>
    ),
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => <AdminAccountsActions accountId={row.original.id} />,
  },
];
