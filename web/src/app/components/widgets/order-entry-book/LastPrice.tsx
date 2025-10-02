import * as React from 'react';
import { useThrottledLastPrice } from '~/stores/marketStore';

interface LastPriceProps {
  onClick: (price: string) => void;
}

const LastPrice: React.FC<LastPriceProps> = React.memo(({ onClick }) => {
  const lastPrice = useThrottledLastPrice();

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: A key event is not needed here for now
    <div
      className="flex flex-col gap-1.5"
      tabIndex={-1}
      role="presentation"
      onClick={() => onClick(lastPrice.toString())}
    >
      <div className="text-xs">Last Price</div>
      <div className="font-bold text-sm">{lastPrice}</div>
    </div>
  );
});

export { LastPrice };
