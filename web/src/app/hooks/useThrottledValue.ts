import * as React from 'react';

const useThrottledValue = <T>(value: T, maxFps = 60): T => {
  const [throttledValue, setThrottledValue] = React.useState(value);
  const valueRef = React.useRef(value);
  const frameRef = React.useRef<number | null>(null);
  const mountedRef = React.useRef(true);

  valueRef.current = value;

  React.useEffect(() => {
    mountedRef.current = true;

    if (frameRef.current === null) {
      const frameId = requestAnimationFrame(() => {
        frameRef.current = null;
        if (mountedRef.current && valueRef.current !== throttledValue) {
          setThrottledValue(valueRef.current);
        }
      });
      frameRef.current = frameId;
    }

    return () => {
      mountedRef.current = false;
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
        if (valueRef.current !== throttledValue) {
          setThrottledValue(valueRef.current);
        }
      }
    };
  }, [value, maxFps, throttledValue]);

  return throttledValue;
};

export { useThrottledValue };
