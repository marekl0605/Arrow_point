import type { CSSProperties } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { flexRender, type Header, type Cell } from '@tanstack/react-table';

interface DraggableTableHeaderProps<TData> {
  header: Header<TData, unknown>;
  className?: string;
}

/**
 * Draggable table header component
 */
export const DraggableTableHeader = <TData,>({
  header,
  className = '',
}: DraggableTableHeaderProps<TData>) => {
  const { attributes, isDragging, listeners, setNodeRef, transform } = useSortable({
    id: header.column.id,
  });

  const style: CSSProperties = {
    opacity: isDragging ? 0.8 : 1,
    position: 'relative',
    transform: CSS.Translate.toString(transform),
    transition: 'width transform 0.2s ease-in-out',
    whiteSpace: 'nowrap',
    width: header.column.getSize(),
    zIndex: isDragging ? 1 : 0,
  };

  return (
    <th ref={setNodeRef} style={style} className={className}>
      {header.isPlaceholder
        ? null
        : flexRender(header.column.columnDef.header, header.getContext())}
      <button
        {...attributes}
        {...listeners}
        className="absolute inset-0 h-full w-full cursor-move opacity-0 hover:opacity-100 focus:opacity-100"
        aria-label={`Drag to reorder ${header.column.id} column`}
      >
        <span className="-translate-y-1/2 absolute top-1/2 right-1 text-gray-400 text-xs">⋮⋮</span>
      </button>
    </th>
  );
};

interface DragAlongCellProps<TData> {
  cell: Cell<TData, unknown>;
  className?: string;
}

/**
 * Draggable table cell component that follows column reordering
 */
export const DragAlongCell = <TData,>({ cell, className = '' }: DragAlongCellProps<TData>) => {
  const { isDragging, setNodeRef, transform } = useSortable({
    id: cell.column.id,
  });

  const style: CSSProperties = {
    opacity: isDragging ? 0.8 : 1,
    position: 'relative',
    transform: CSS.Translate.toString(transform),
    transition: 'width transform 0.2s ease-in-out',
    width: cell.column.getSize(),
    zIndex: isDragging ? 1 : 0,
  };

  return (
    <td ref={setNodeRef} style={style} className={className}>
      {flexRender(cell.column.columnDef.cell, cell.getContext())}
    </td>
  );
};
