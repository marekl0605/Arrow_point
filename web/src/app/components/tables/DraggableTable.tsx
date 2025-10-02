import type { ReactNode } from 'react';
import { useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  type DragEndEvent,
  useSensor,
  useSensors,
  MouseSensor,
  TouchSensor,
  KeyboardSensor,
} from '@dnd-kit/core';
import { restrictToHorizontalAxis } from '@dnd-kit/modifiers';
import { arrayMove, SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import type { Table, Cell, Row, Header } from '@tanstack/react-table';
import { DraggableTableHeader, DragAlongCell } from '~/components/tables/DraggableTableComponents';

interface DraggableTableProps<TData> {
  table: Table<TData>;
  columnOrder: string[];
  onColumnOrderChange: (newOrder: string[]) => void;
  className?: string;
  theadClassName?: string;
  headerClassName?:
    | string
    | ((
        header: Header<TData, unknown>,
        headerIdx: number,
        arr: Header<TData, unknown>[]
      ) => string);
  cellClassName?: (
    cell: Cell<TData, unknown>,
    cellIdx: number,
    arr: Cell<TData, unknown>[],
    rowIdx: number
  ) => string;
  rowClassName?: (row: Row<TData>, rowIdx: number) => string;
  children?: ReactNode;
}

/**
 * Reusable table component with drag-and-drop column reordering
 */
export const DraggableTable = <TData,>({
  table,
  columnOrder,
  onColumnOrderChange,
  className = '',
  theadClassName = '',
  headerClassName = '',
  cellClassName,
  rowClassName,
  children,
}: DraggableTableProps<TData>) => {
  // Drag and drop handlers
  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (active && over && active.id !== over.id) {
        const newOrder = arrayMove(
          columnOrder,
          columnOrder.indexOf(active.id as string),
          columnOrder.indexOf(over.id as string)
        );
        onColumnOrderChange(newOrder);
      }
    },
    [columnOrder, onColumnOrderChange]
  );

  // DnD sensors
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {})
  );

  return (
    <DndContext
      collisionDetection={closestCenter}
      modifiers={[restrictToHorizontalAxis]}
      onDragEnd={handleDragEnd}
      sensors={sensors}
    >
      <table className={className}>
        <thead className={theadClassName}>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              <SortableContext items={columnOrder} strategy={horizontalListSortingStrategy}>
                {headerGroup.headers.map((header, headerIdx, arr) => (
                  <DraggableTableHeader
                    key={header.id}
                    header={header}
                    className={
                      typeof headerClassName === 'function'
                        ? headerClassName(header, headerIdx, arr)
                        : headerClassName || ''
                    }
                  />
                ))}
              </SortableContext>
            </tr>
          ))}
        </thead>
        <tbody>
          {children}
          {table.getRowModel().rows.map((row, rowIdx) => (
            <tr key={row.id} className={rowClassName?.(row, rowIdx) || ''}>
              <SortableContext items={columnOrder} strategy={horizontalListSortingStrategy}>
                {row.getVisibleCells().map((cell, cellIdx, arr) => (
                  <DragAlongCell
                    key={cell.id}
                    cell={cell}
                    className={cellClassName?.(cell, cellIdx, arr, rowIdx) || ''}
                  />
                ))}
              </SortableContext>
            </tr>
          ))}
        </tbody>
      </table>
    </DndContext>
  );
};
