import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
} from '@tanstack/react-table';
import type { IDockviewPanelProps } from 'dockview';
import React from 'react';
import { Separator } from '~/components/ui/separator';
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table';
import { useTimeAndSalesSettings } from '~/hooks/useTimeAndSalesSettings';
import { cn } from '~/lib/utils';
import { type Trade, useThrottledTrades, useTrades } from '~/stores/marketStore';
import { usePriceDecimalPrecision } from '~/stores/symbolStore';
import { countDecimals, formatPrice, formatUnixNs } from '~/utils/utils';

const PriceCell = React.memo(({ value }: { value: number }) => {
  const { tnsPriceFormat } = useTimeAndSalesSettings();
  const decimalPricePrecision = usePriceDecimalPrecision();

  return (
    <>{formatPrice(value.toFixed(countDecimals(decimalPricePrecision || 2)), tnsPriceFormat)}</>
  );
});

const TimeCell = React.memo(({ value }: { value: number }) => {
  const { tnsTimeFormat } = useTimeAndSalesSettings();
  return <>{formatUnixNs(value, tnsTimeFormat)}</>;
});

const columns: ColumnDef<Trade>[] = [
  {
    id: 'time',
    accessorKey: 'time',
    header: 'Time',
    cell: ({ getValue }) => <TimeCell value={getValue<number>()} />,
  },
  {
    id: 'price',
    accessorKey: 'price',
    header: 'Price',
    cell: ({ getValue }) => <PriceCell value={getValue<number>()} />,
  },
  {
    id: 'volume',
    accessorKey: 'size',
    header: 'Volume',
    filterFn: 'inNumberRange',
  },
];

const TimeAndSales = (_props: IDockviewPanelProps<{ title: string }>) => {
  const {
    tnsTimeColumnActive,
    tnsHighlightBigSizesValue,
    tnsHighlightBigSizesActive,
    tnsMinTradeSizeValue,
    tnsMinTradeSizeActive,
    tnsMaxTradeSizeActive,
    tnsMaxTradeSizeValue,
  } = useTimeAndSalesSettings();
  const trades = useThrottledTrades();

  const table = useReactTable({
    data: trades,
    columns,
    state: {
      columnVisibility: {
        time: tnsTimeColumnActive,
      },
      columnFilters: [
        {
          id: 'volume',
          value: [
            tnsMinTradeSizeActive ? tnsMinTradeSizeValue : null,
            tnsMaxTradeSizeActive ? tnsMaxTradeSizeValue : null,
          ],
        },
      ],
    },
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    autoResetAll: false,
    manualExpanding: true,
    manualSorting: true,
    manualPagination: true,
    manualGrouping: true,
  });

  return (
    <div data-slot="table-container" className="relative mt-1 h-full w-full overflow-auto px-3.5">
      <table className="w-full">
        <TableHeader className="sticky top-0 z-10 bg-background">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header, index) => {
                return (
                  <TableHead
                    key={header.id}
                    className="h-3.5 border-none pb-3 text-start font-normal text-xs"
                  >
                    {header.isPlaceholder ? null : (
                      <>
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {index < headerGroup.headers.length - 1 && header.id !== 'select' && (
                          <Separator
                            orientation="vertical"
                            className="absolute top-0 right-0 bottom-3 h-auto!"
                          />
                        )}
                      </>
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      'h-5 border-grey-border/50 border-r py-0 last:border-0',
                      cell.column.columnDef.header === 'Volume' && 'text-end',
                      row.original.side === 'BUY' ? 'text-primary' : 'text-secondary',
                      tnsHighlightBigSizesActive &&
                        row.original.size >= tnsHighlightBigSizesValue &&
                        (row.original.side === 'BUY' ? 'bg-primary/20' : 'bg-secondary/20')
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </table>
    </div>
  );
};

export { TimeAndSales };
