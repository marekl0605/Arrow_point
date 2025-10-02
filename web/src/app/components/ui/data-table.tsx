import {
  type Column,
  type ColumnDef,
  type Table as ITable,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import * as React from 'react';
import { Link } from 'react-router';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { Separator } from '~/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui/table';
import { usePagination } from '~/hooks/usePagination';
import { cn } from '~/lib/utils';

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
}

export function DataTable<TData, TValue>({ columns, data }: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { sorting },
    onSortingChange: setSorting,
  });

  return (
    <>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header, index) => {
                return (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : (
                      <>
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {index < headerGroup.headers.length - 1 && header.id !== 'select' && (
                          <Separator
                            orientation="vertical"
                            className="absolute top-1/4 right-0 bottom-1/4 h-auto!"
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
                  <TableCell key={cell.id}>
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
      </Table>
      <DataTablePagination table={table} />
    </>
  );
}

interface DataTableColumnHeaderProps<TData, TValue> extends React.HTMLAttributes<HTMLDivElement> {
  column: Column<TData, TValue>;
  title: string;
}

export function DataTableColumnHeader<TData, TValue>({
  column,
  title,
  className,
}: DataTableColumnHeaderProps<TData, TValue>) {
  if (!column.getCanSort()) {
    return <div className={cn(className)}>{title}</div>;
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className="icon-sm gap-1 p-0 text-general text-sm hover:text-primary-light"
      onClick={() => column.toggleSorting()}
    >
      <span>{title}</span>
      {column.getIsSorted() === 'desc' ? (
        <Icon name="arrow_downward" weight="700" />
      ) : column.getIsSorted() === 'asc' ? (
        <Icon name="arrow_upward" weight="700" />
      ) : null}
    </Button>
  );
}

interface DataTablePaginationProps<TData> {
  table: ITable<TData>;
}

export function DataTablePagination<TData>({ table }: DataTablePaginationProps<TData>) {
  const paginationRange = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPageCount: table.getPageCount(),
  });

  const currentPageStartIndex =
    table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1;
  const currentPageEndIndex =
    table.getState().pagination.pageIndex * table.getState().pagination.pageSize +
    table.getRowModel().rows.length;
  const totalRowCount = table.getRowCount();

  return (
    <div className="flex w-fit flex-col items-center justify-end gap-2 self-end sm:flex-row">
      <div className="flex items-center gap-2.5 text-xs">
        <span>Rows per page</span>
        <Select
          value={table.getState().pagination.pageSize.toString()}
          onValueChange={(value) => {
            table.setPageSize(Number(value));
          }}
        >
          <SelectTrigger size="sm" className="w-14">
            <SelectValue />
          </SelectTrigger>
          <SelectContent size="sm" className="w-14">
            <SelectGroup>
              {[5, 10, 15, 20, 30, 50].map((pageSize) => (
                <SelectItem key={pageSize} value={pageSize.toString()}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <span>{`${currentPageStartIndex}-${currentPageEndIndex} of ${totalRowCount}`}</span>
      </div>
      <div className="flex items-center justify-end gap-1.5">
        <Button
          variant="ghost"
          size="sm"
          className="icon-2xl size-6 p-0 text-general hover:text-grey-dim"
          onClick={() => table.firstPage()}
          disabled={!table.getCanPreviousPage()}
        >
          <Icon name="first_page" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="icon-2xl size-6 p-0 text-general hover:text-grey-dim"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          <Icon name="chevron_left" />
        </Button>
        {paginationRange?.map((page) => {
          return (
            <Button
              key={`page-${page}`}
              size="sm"
              className={cn(
                'size-6 rounded-full p-0 font-bold text-general text-xs hover:text-grey-dim',
                page === table.getState().pagination.pageIndex + 1 &&
                  'pointer-events-none text-primary-dark'
              )}
              variant={page === table.getState().pagination.pageIndex + 1 ? 'default' : 'ghost'}
              onClick={() => table.setPageIndex(page - 1)}
            >
              {page}
            </Button>
          );
        })}
        <Button
          variant="ghost"
          size="sm"
          className="icon-2xl size-6 p-0 text-general hover:text-grey-dim"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          <Icon name="chevron_right" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="icon-2xl size-6 p-0 text-general hover:text-grey-dim"
          onClick={() => table.lastPage()}
          disabled={!table.getCanNextPage()}
        >
          <Icon name="last_page" />
        </Button>
      </div>
    </div>
  );
}
