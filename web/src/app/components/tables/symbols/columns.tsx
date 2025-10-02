import type { ColumnDef } from '@tanstack/react-table';
import type * as React from 'react';
import { SymbolActions } from '~/components/tables/symbols/SymbolActions';
import { DataTableColumnHeader } from '~/components/ui/data-table';
import type { SupportedSymbol } from '~/types/symbol';

export const columns: ColumnDef<SupportedSymbol>[] = [
  {
    accessorKey: 'rootSymbol',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Root Symbol" />,
  },
  {
    accessorKey: 'relatedMicroSymbol',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Related Micro Symbol" />,
    cell: ({ getValue }) => getValue() ?? '--',
  },
  {
    accessorKey: 'exchange',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Exchange" />,
  },
  {
    accessorKey: 'instrumentName',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Instrument Name" />,
  },
  {
    accessorKey: 'tickValue',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Tick Value" />,
    cell: ({ getValue }) => `$ ${getValue()}`,
  },
  {
    accessorKey: 'minimumTickIncrement',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Minimum Tick Increment" />
    ),
  },
  {
    accessorKey: 'settlementMethod',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Settlement Method" />,
  },
  {
    accessorKey: 'notes',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Notes" />,
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => <SymbolActions symbolId={row.original.id} />,
  },
];
