import { render, screen } from '@testing-library/react';
import { PointerEventsCheckLevel, userEvent } from '@testing-library/user-event';
import type { DockviewApi } from 'dockview';
import type { DockviewPanelApi } from 'dockview-core';
import type * as React from 'react';
import { type Mock, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePnLData } from '~/hooks/usePnLData';
import { useThrottledLastPrice } from '~/stores/marketStore';
import { useIsMicroTrade, usePriceDecimalPrecision, useSymbol } from '~/stores/symbolStore';
import { useAccounts } from '~/stores/userStore';
import { OrderEntryBook } from './OrderEntryBook';

const mockFetcher = {
  Form: ({ children, ...props }: React.FormHTMLAttributes<HTMLFormElement>) => (
    <form {...props}>{children}</form>
  ),
  load: vi.fn(),
  submit: vi.fn(),
  state: 'idle',
  data: undefined,
  formData: undefined,
  formMethod: undefined,
  formAction: undefined,
  formEncType: undefined,
};

vi.mock('react-router', async (importOriginal) => {
  return {
    ...(await importOriginal()),
    useFetcher: vi.fn(() => mockFetcher),
    useSubmit: vi.fn(),
    useRouteLoaderData: vi.fn(),
  };
});

vi.mock('~/hooks/usePnLData', () => ({
  usePnLData: vi.fn(),
}));

vi.mock('~/routes/resources+/user-preferences', () => ({
  useUserPreferences: vi.fn(() => ({
    userPrefs: undefined,
  })),
  useUpdateUserPreferences: vi.fn(() => ({
    updateUserPreferences: vi.fn(),
  })),
}));

vi.mock('~/stores/symbolStore', () => ({
  useSymbol: vi.fn(),
  useIsMicroTrade: vi.fn(),
  usePriceDecimalPrecision: vi.fn(),
}));

vi.mock('~/stores/marketStore', () => ({
  useMarketStore: {
    getState: vi.fn(() => ({
      lastTrade: {
        price: 15596.25,
      },
    })),
  },
  useThrottledLastPrice: vi.fn(),
}));

vi.mock('~/stores/pnlStore', () => ({
  useCurrentPosition: vi.fn(),
}));

vi.mock('~/stores/userStore', () => ({
  useAccounts: vi.fn(),
}));

const mockDockviewProps = {
  api: {} as DockviewPanelApi,
  containerApi: {} as DockviewApi,
  params: { title: 'Order Entry' },
  title: 'Order Entry',
  updateOptions: vi.fn(),
};

describe('OrderEntryBook', () => {
  const setup = () => {
    const user = userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never });

    render(<OrderEntryBook {...mockDockviewProps} />);

    const mktButton = screen.getByRole('radio', { name: 'MKT' });
    const lmtButton = screen.getByRole('radio', { name: 'LMT' });
    const stpButton = screen.getByRole('radio', { name: 'STP' });
    const orderDurationSelect = screen.getByLabelText('Order Duration');
    const quantityInput = screen.getByLabelText('Custom Quantity');
    const buyButton = screen.getByRole('button', { name: /BUY 1 MKT/i });
    const sellButton = screen.getByRole('button', { name: /SELL 1 MKT/i });
    const flattenButton = screen.getByRole('button', { name: 'FLATTEN' });
    const cancelButton = screen.getByRole('button', { name: 'CANCEL' });
    const accountSelect = screen.getByText('Select an Account');
    const bracketSelect = screen.getByLabelText('bracket');
    const bracketSwitch = screen.getByRole('switch');

    return {
      user,
      mktButton,
      lmtButton,
      stpButton,
      orderDurationSelect,
      quantityInput,
      buyButton,
      sellButton,
      flattenButton,
      cancelButton,
      accountSelect,
      bracketSelect,
      bracketSwitch,
    };
  };

  beforeEach(() => {
    vi.clearAllMocks();

    (useSymbol as Mock).mockReturnValue({ rootSymbol: 'AAPL', relatedMicroSymbol: undefined });
    (useIsMicroTrade as Mock).mockReturnValue(false);
    (usePriceDecimalPrecision as Mock).mockReturnValue(0.01);
    (useAccounts as Mock).mockReturnValue([{ accountId: '1234567890' }]);
    (useThrottledLastPrice as Mock).mockReturnValue(15596.25);
    (usePnLData as Mock).mockReturnValue({
      currentPosition: { quantity: 6, averagePrice: 15596.25 },
    });
  });

  afterEach(() => {
    vi.clearAllTimers();
  });

  it('should render the component with initial state', () => {
    setup();

    expect(screen.getByText('Contract')).toBeInTheDocument();
    expect(screen.getByText('AAPL')).toBeInTheDocument();
    expect(screen.getByText('Last Price')).toBeInTheDocument();
    expect(screen.getByText('15596.25')).toBeInTheDocument();
    expect(screen.getByText('Current Position')).toBeInTheDocument();
    expect(screen.getByText('6 @ 15596.25')).toBeInTheDocument();
  });

  it('should show price selector only when order type is not MARKET', async () => {
    const { user, mktButton, lmtButton, stpButton } = setup();

    await user.click(lmtButton);

    const priceInput = await screen.findByLabelText(/price/i);

    expect(priceInput).toBeInTheDocument();

    await user.click(stpButton);
    expect(priceInput).toBeInTheDocument();

    await user.click(mktButton);
    expect(priceInput).not.toBeInTheDocument();
  });

  it('should update last price when clicked', async () => {
    const { user, lmtButton } = setup();

    const lastPriceSection = screen.getByText('15596.25');

    await user.click(lmtButton);

    const priceInput = await screen.findByLabelText(/price/i);
    await user.clear(priceInput);
    await user.type(priceInput, '15600');

    expect(priceInput).toHaveValue(15600);

    await user.click(lastPriceSection);

    expect(priceInput).toHaveValue(15596.25);
  });

  // Test cases for form validation rules
  it.for([
    // Buy LMT cases
    {
      orderType: 'LMT',
      side: 'BUY',
      price: 15600,
      pricePosition: 'above',
      expectedError: 'Buy LMT should be below last price',
    },
    { orderType: 'LMT', side: 'BUY', price: 15590, pricePosition: 'below', expectedError: null },

    // Sell LMT cases
    {
      orderType: 'LMT',
      side: 'SELL',
      price: 15590,
      pricePosition: 'below',
      expectedError: 'Sell LMT should be above last price',
    },
    { orderType: 'LMT', side: 'SELL', price: 15600, pricePosition: 'above', expectedError: null },

    // Buy STP cases
    {
      orderType: 'STP',
      side: 'BUY',
      price: 15590,
      pricePosition: 'below',
      expectedError: 'Buy STP should be above last price',
    },
    { orderType: 'STP', side: 'BUY', price: 15600, pricePosition: 'above', expectedError: null },

    // Sell STP cases
    {
      orderType: 'STP',
      side: 'SELL',
      price: 15600,
      pricePosition: 'above',
      expectedError: 'Sell STP should be below last price',
    },
    { orderType: 'STP', side: 'SELL', price: 15590, pricePosition: 'below', expectedError: null },
  ])(
    'should validate $orderType $side order with price $pricePosition last price',
    async ({ orderType, side, price, expectedError }) => {
      vi.spyOn(console, 'log').mockImplementation(() => {});
      const { user, mktButton, lmtButton, stpButton, buyButton, sellButton, accountSelect } =
        setup();

      switch (orderType) {
        case 'LMT':
          await user.click(lmtButton);
          break;
        case 'STP':
          await user.click(stpButton);
          break;
        default:
          await user.click(mktButton);
          break;
      }

      if (orderType !== 'MKT') {
        const priceInput = await screen.findByLabelText(/price/i);

        await user.clear(priceInput);
        await user.type(priceInput, price.toString());
      }

      await user.click(accountSelect);
      await user.click(await screen.findByText('******7890'));
      await user.click(accountSelect);

      if (side === 'BUY') {
        await user.click(buyButton);
      } else {
        await user.click(sellButton);
      }

      if (expectedError) {
        const alertDialog = await screen.findByRole('alertdialog');
        expect(alertDialog).toBeInTheDocument();
        expect(await screen.findByText('Error')).toBeInTheDocument();
        expect(await screen.findByText(expectedError));

        await user.click(await screen.findByRole('button', { name: /confirm/i }));

        expect(alertDialog).not.toBeInTheDocument();
      } else {
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
      }
    }
  );

  it('should handle form submission for buy order', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const { user, buyButton, accountSelect } = setup();

    await user.click(accountSelect);
    await user.click(await screen.findByText('******7890'));
    await user.click(accountSelect);

    await user.click(buyButton);

    // TODO: This will change when an implementation with real endpoints
    expect(consoleSpy).toHaveBeenCalledWith('Order created successfully:', expect.any(Object));

    consoleSpy.mockRestore();
  });

  it('should handle form submission for sell order', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const { user, sellButton, accountSelect } = setup();

    await user.click(accountSelect);
    await user.click(await screen.findByText('******7890'));
    await user.click(accountSelect);

    await user.click(sellButton);

    // TODO: This will change when an implementation with real endpoints
    expect(consoleSpy).toHaveBeenCalledWith('Order created successfully:', expect.any(Object));

    consoleSpy.mockRestore();
  });

  it('should enable/disable bracket selector based on switch', async () => {
    const { user, bracketSelect, bracketSwitch } = setup();

    expect(bracketSwitch).not.toBeChecked();
    expect(bracketSelect).toBeDisabled();

    await user.click(bracketSwitch);

    expect(bracketSwitch).toBeChecked();
    expect(bracketSelect).not.toBeDisabled();
  });

  it('should update order duration to GTC when order type is MARKET', async () => {
    const { user, mktButton, lmtButton, orderDurationSelect } = setup();

    expect(orderDurationSelect).toHaveTextContent('GTC');

    await user.click(lmtButton);

    await user.click(orderDurationSelect);
    await user.click(await screen.findByRole('option', { name: 'DAY' }));
    await user.click(orderDurationSelect);

    expect(orderDurationSelect).toHaveTextContent('DAY');

    await user.click(mktButton);

    expect(orderDurationSelect).toHaveTextContent('GTC');
  });

  it('should handle missing symbol gracefully', () => {
    (useSymbol as Mock).mockReturnValue(undefined);

    setup();

    expect(screen.getByText('--')).toBeInTheDocument();
  });
});
