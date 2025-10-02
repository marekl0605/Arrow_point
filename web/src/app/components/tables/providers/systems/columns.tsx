import type { ColumnDef } from '@tanstack/react-table';
import type * as React from 'react';
import { SystemActions } from '~/components/tables/providers/systems/SystemActions';
import { DataTableColumnHeader } from '~/components/ui/data-table';
import type { System } from '~/types/providers';

export const columns: ColumnDef<System>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
  },
  {
    accessorKey: 'description',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Description" />,
    cell: ({ getValue }) => getValue() ?? '--',
  },
  {
    accessorKey: 'uri',
    header: ({ column }) => <DataTableColumnHeader column={column} title="URI" />,
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => <SystemActions systemId={row.original.id} />,
  },
];
