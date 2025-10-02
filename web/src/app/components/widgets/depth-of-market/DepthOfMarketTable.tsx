import { type ColumnDef, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import type { RowData } from '@tanstack/table-core';
import * as React from 'react';
import { Separator } from '~/components/ui/separator';
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table';
import { useDomSettings } from '~/hooks/useDomSettings';
import { cn } from '~/lib/utils';
import {
  useAskSizeInRange,
  useBidSizeInRange,
  useMaxAskSize,
  useMaxBidSize,
  useThrottledLastTradeByPrice,
} from '~/stores/marketStore';
import { useCurrentPosition } from '~/stores/pnlStore';
import { usePriceDecimalPrecision, useSymbolReferenceData } from '~/stores/symbolStore';
import { countDecimals } from '~/utils/utils';

declare module '@tanstack/table-core' {
  // biome-ignore lint/correctness/noUnusedVariables: This is needed for type safety
  interface TableMeta<TData extends RowData> {
    isLocked?: boolean;
  }
}

interface DepthRow {
  price: number;
  priceStr: string;
}

const BidCell = React.memo(({ price, isLocked = false }: { price: number; isLocked?: boolean }) => {
  const maxBid = useMaxBidSize();
  const size = useBidSizeInRange(price);

  return (
    <div className={cn('flex w-full justify-end', isLocked && 'pointer-events-none')}>
      {size !== null && size !== 0 && (
        <div
          className="min-w-fit rounded-sm bg-primary px-0.5 text-center text-primary-dark text-xss transition-all"
          style={{ width: `${(size * 100) / (maxBid ?? size)}%` }}
        >
          {size}
        </div>
      )}
    </div>
  );
});

const AskCell = React.memo(({ price, isLocked }: { price: number; isLocked?: boolean }) => {
  const maxAsk = useMaxAskSize();
  const size = useAskSizeInRange(price);

  return (
    <div className={cn('flex w-full justify-start', isLocked && 'pointer-events-none')}>
      {size !== null && size !== 0 && (
        <div
          className="min-w-fit rounded-sm bg-secondary px-0.5 text-center text-secondary-dark text-xss transition-all"
          style={{ width: `${(size * 100) / (maxAsk ?? size)}%` }}
        >
          {size}
        </div>
      )}
    </div>
  );
});

const VapCell = React.memo(
  ({ value, maxVap, price }: { value: number | null; maxVap: number; price: number }) => (
    <div className="flex h-full w-full justify-end">
      {value && value !== 0 && (
        <div
          className={cn(
            'mix-w-px h-full rounded-sm px-1 transition-all',
            price >= 100 ? 'bg-secondary/20' : 'bg-primary/20'
          )}
          style={{ width: `${(value * 100) / maxVap}%` }}
        />
      )}
    </div>
  )
);

const PriceCell = React.memo(({ value }: { value: string }) => {
  const priceNum = Number(value);
  const lastTrade = useThrottledLastTradeByPrice(priceNum);
  const showLastTradedQty = lastTrade !== null;

  return (
    <div className="relative flex w-fit items-center justify-end pl-8.5">
      {showLastTradedQty && (
        <div
          className={cn(
            'absolute left-0 w-7.5 rounded-full px-1 text-end font-bold',
            lastTrade.side === 'BUY' ? 'bg-primary' : 'bg-secondary'
          )}
        >
          {lastTrade.size}
        </div>
      )}
      <div className="w-fit">{value}</div>
    </div>
  );
});

const PnlCell = React.memo(({ value }: { value: number }) => {
  const referenceData = useSymbolReferenceData();
  const { quantity, averagePrice } = useCurrentPosition();

  // PnL = (PriceLevel - Avg.EntryPrice) × PositionQty × TickValue
  // where TickValue = (singlePointValue / (1/minQpriceChange)) = singlePointValue * minQpriceChange
  const pnl = React.useMemo(() => {
    if (quantity === 0 || averagePrice === 0) {
      return 0;
    }
    const singlePointValue = referenceData?.singlePointValue || 0;
    const minQpriceChange = referenceData?.minQpriceChange || 0;
    return (value - averagePrice) * quantity * singlePointValue * minQpriceChange;
  }, [
    value,
    quantity,
    averagePrice,
    referenceData?.singlePointValue,
    referenceData?.minQpriceChange,
  ]);

  const isPositive = pnl > 0;
  const isNegative = pnl < 0;

  return (
    <div
      className={cn(
        'w-full text-end text-general',
        isPositive && 'text-primary',
        isNegative && 'text-secondary'
      )}
    >{`${isNegative ? '-' : ''}$${(Math.abs(pnl)).toFixed(2)}`}</div>
  );
});

const columns: ColumnDef<DepthRow>[] = [
  {
    id: 'orders',
    header: 'ORDERS',
  },
  {
    id: 'bid',
    header: 'BID',
    cell: ({ row }) => <BidCell price={Number(row.original.priceStr)} />,
  },
  {
    id: 'price',
    accessorKey: 'priceStr',
    header: 'PRICE',
    cell: ({ getValue }) => <PriceCell value={getValue<string>()} />,
  },
  {
    id: 'ask',
    header: 'ASK',
    cell: ({ row }) => <AskCell price={Number(row.original.priceStr)} />,
  },
  {
    id: 'pnl',
    header: 'P&L',
    cell: ({ row }) => <PnlCell value={row.original.price} />,
  },
  {
    id: 'vap',
    header: 'VAP',
    cell: ({ row, getValue }) => (
      <VapCell value={getValue<number>()} maxVap={0} price={row.original.price} />
    ),
  },
];

interface DepthOfMarketTableProps {
  priceLevels: number[];
}

const DepthOfMarketTable: React.FC<DepthOfMarketTableProps> = ({ priceLevels }) => {
  const { generalDomSettings, securityDomSettings, sizesAndFontDomSettings } = useDomSettings();
  const {
    domDisplayHorizontalLines: showHorizontalLines,
    domDisplayVerticalLines: showVerticalLines,
    domHidePnl: hidePnl,
  } = generalDomSettings;
  const { domLock: isLocked } = securityDomSettings;
  const {
    domFontType: fontType,
    domFontSize: fontSize,
    domRowHeight: rowHeight,
  } = sizesAndFontDomSettings;

  const decimalPricePrecision = usePriceDecimalPrecision();

  const rowStyle = React.useMemo(() => ({ height: `${rowHeight}px` }), [rowHeight]);

  const data = React.useMemo(
    () =>
      priceLevels.map((p) => ({
        price: p,
        priceStr: p.toFixed(countDecimals(decimalPricePrecision || 2)),
      })),
    [priceLevels, decimalPricePrecision]
  );

  const allTimeHigh = priceLevels.at(-1);
  const allTimeLow = priceLevels[0];

  const table = useReactTable({
    data: [...data],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.priceStr,
    state: {
      columnVisibility: {
        pnl: !hidePnl,
      },
    },
    meta: { isLocked },
    autoResetAll: false,
    manualExpanding: true,
    manualSorting: true,
    manualPagination: true,
    manualFiltering: true,
    manualGrouping: true,
  });

  return (
    <table className="w-full border-separate border-spacing-0" style={{ fontFamily: fontType }}>
      <TableHeader className="sticky top-0 z-10 bg-background">
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header, index) => {
              return (
                <TableHead
                  key={header.id}
                  className={cn(
                    'h-6.5 border-general border-y font-normal text-xxs first:rounded-l-sm first:border-l last:rounded-r-sm last:border-r',
                    ['ORDERS', 'PRICE'].includes(header.column.columnDef.header as string) && 'px-0'
                  )}
                >
                  {header.isPlaceholder ? null : (
                    <>
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {index < headerGroup.headers.length - 1 && header.id !== 'select' && (
                        <Separator
                          orientation="vertical"
                          className="absolute top-1/9 right-0 bottom-1/9 h-auto! bg-general"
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
      <TableBody style={{ fontSize: `${fontSize}px` }}>
        {table.getRowModel().rows?.length ? (
          table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  className={cn(
                    'min-h-0 p-0',
                    'border-grey-border/50 last:border-r-0',
                    showHorizontalLines && 'border-b',
                    showVerticalLines && 'border-r',
                    row.original.price === allTimeLow && 'border-b border-b-secondary',
                    row.original.price === allTimeHigh && 'border-t border-t-primary',
                    row.original.price === 100 && 'border-b border-b-general',
                    cell.column.columnDef.header === 'PRICE' && 'w-0 min-w-fit'
                  )}
                  style={rowStyle}
                >
                  <div
                    className="flex h-full w-full items-center justify-center overflow-hidden px-1 py-0.5"
                    style={rowStyle}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </div>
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
  );
};

export { DepthOfMarketTable };
