import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

vi.mock('~/hooks/useMobile', () => ({
  useIsMobile: vi.fn().mockResolvedValue(false),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

window.HTMLElement.prototype.hasPointerCapture = vi.fn();
window.HTMLElement.prototype.scrollIntoView = vi.fn();

if (!window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(
      (query: string): MediaQueryList => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(), // deprecated
        removeListener: vi.fn(), // deprecated
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })
    ),
  });
}

// Mock for ResizeObserver
if (typeof window.ResizeObserver === 'undefined') {
  class ResizeObserverMock implements ResizeObserver {
    observe: ResizeObserver['observe'] = vi.fn();
    unobserve: ResizeObserver['unobserve'] = vi.fn();
    disconnect: ResizeObserver['disconnect'] = vi.fn();
    callback: ResizeObserverCallback;

    constructor(callback: ResizeObserverCallback) {
      this.callback = callback;
    }
  }

  Object.defineProperty(window, 'ResizeObserver', {
    writable: true,
    configurable: true,
    value: ResizeObserverMock,
  });
}

// Mock for IntersectionObserver
if (typeof window.IntersectionObserver === 'undefined') {
  class IntersectionObserverMock implements IntersectionObserver {
    root: Element | null = null;
    rootMargin = '';
    thresholds: readonly number[] = [];
    observe: IntersectionObserver['observe'] = vi.fn();
    unobserve: IntersectionObserver['unobserve'] = vi.fn();
    disconnect: IntersectionObserver['disconnect'] = vi.fn();
    takeRecords: IntersectionObserver['takeRecords'] = vi.fn();
  }

  Object.defineProperty(window, 'IntersectionObserver', {
    writable: true,
    configurable: true,
    value: IntersectionObserverMock,
  });
}
