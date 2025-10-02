import type { ColumnDef } from '@tanstack/react-table';
import type * as React from 'react';
import { DateCell } from '~/components/tables/DateCell';
import { StatusBadge } from '~/components/tables/StatusBadge';
import { UserActions } from '~/components/tables/UserActions';
import { Checkbox } from '~/components/ui/checkbox';
import { DataTableColumnHeader } from '~/components/ui/data-table';
import type { User } from '~/types/user';
import { Link } from 'react-router';

export const columns: ColumnDef<User>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        className="size-4"
        checked={
          table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => {
          if (value === false && table.getIsAllRowsSelected()) {
            table.toggleAllRowsSelected(false);
          } else {
            table.toggleAllPageRowsSelected(!!value);
          }
        }}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    enableGlobalFilter: false,
  },
  {
    accessorKey: 'statusId',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
    cell: ({ row }) => <StatusBadge statusId={row.original.statusId} />,
  },
  {
    accessorKey: 'username',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Username" />,
    cell: (props) => {
      return (
        <Link className="font-medium hover:underline" to={`/admin/${props.row.original.id}`}>
          {props.getValue() as string}
        </Link>
      );
    },
  },
  {
    accessorKey: 'email',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Email" />,
  },
  {
    id: 'name',
    accessorFn: (row) => `${row.firstName} ${row.lastName}`,
    header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
  },
  {
    accessorKey: 'phone',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Phone" />,
    cell: ({ getValue }) => getValue() ?? '--',
  },
  {
    accessorKey: 'lastLogin',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Last Login" />,
    cell: ({ renderValue }) => <DateCell date={renderValue<Date>()} />,
  },
  {
    accessorKey: 'updatedAt',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Last Modified" />,
    cell: ({ renderValue }) => <DateCell date={renderValue<Date>()} />,
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Registration Date" />,
    cell: ({ renderValue }) => <DateCell date={renderValue<Date>()} />,
  },
  {
    accessorKey: 'signedAgreements',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Signed Agreement" />,
    cell: ({ getValue }) => getValue() ?? '--',
  },
  {
    accessorKey: 'referringSource',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Referring Source" />,
    cell: ({ getValue }) => getValue() ?? '--',
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => <UserActions userId={row.original.id} />,
  },
];
