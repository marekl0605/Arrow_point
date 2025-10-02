import * as React from 'react';

interface UsePaginationProps {
  totalPageCount: number;
  siblingCount?: number;
  currentPage: number;
}

const range = (start: number, end: number) => {
  const length = end - start + 1;
  return Array.from({ length }, (_, idx) => idx + start);
};

/**
 * Generates an array of page numbers to be displayed in a pagination component.
 * It includes a configurable number of sibling pages around the current page,
 *
 * @param {UsePaginationProps} props - The configuration for pagination.
 * @param {number} props.totalPageCount - Total number of pages.
 * @param {number} [props.siblingCount=1] - Number of sibling pages on each side of the current page.
 * @param {number} props.currentPage - The current active page.
 *
 * @returns {number[]} An array of page numbers to display.
 */
export const usePagination = ({
  totalPageCount,
  siblingCount = 1,
  currentPage,
}: UsePaginationProps): number[] => {
  return React.useMemo(() => {
    if (totalPageCount <= 0) {
      return [];
    }
    if (totalPageCount === 1) {
      return [1];
    }

    const totalSize = 2 * siblingCount + 1;

    if (totalPageCount <= totalSize) {
      return range(1, totalPageCount);
    }

    let startPage: number;
    let endPage: number;

    const isNearBeginning = currentPage - siblingCount <= 1;
    const isNearEnd = currentPage + siblingCount >= totalPageCount;

    if (isNearBeginning) {
      startPage = 1;
      endPage = totalSize;
    } else if (isNearEnd) {
      startPage = totalPageCount - totalSize + 1;
      endPage = totalPageCount;
    } else {
      startPage = currentPage - siblingCount;
      endPage = currentPage + siblingCount;
    }

    return range(startPage, endPage);
  }, [totalPageCount, siblingCount, currentPage]);
};
