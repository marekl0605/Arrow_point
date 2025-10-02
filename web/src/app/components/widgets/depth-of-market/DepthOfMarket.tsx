import { getFieldsetProps, getFormProps, getInputProps, useForm } from '@conform-to/react';
import { getZodConstraint, parseWithZod } from '@conform-to/zod';
import type { IDockviewPanelProps } from 'dockview';
import * as React from 'react';
import { Form } from 'react-router';
import { z } from 'zod';
import { Button } from '~/components/ui/button';
import { SelectField, type SelectOption } from '~/components/ui/forms';
import { Icon } from '~/components/ui/icon';
import { Separator } from '~/components/ui/separator';
import { Switch } from '~/components/ui/switch';
import { AccountSelector } from '~/components/widgets/depth-of-market/AccountSelector';
import { DepthOfMarketTable } from '~/components/widgets/depth-of-market/DepthOfMarketTable';
import { BracketSelector } from '~/components/widgets/order-entry-book/BracketSelector';
import { QtySelector } from '~/components/widgets/order-entry-book/QtySelector';
import { ORDER_DURATION, ORDER_SIDE, ORDER_TYPE } from '~/constants/orders';
import { usePnLData } from '~/hooks/usePnLData';
import { cn } from '~/lib/utils';
import { useUpdateUserPreferences, useUserPreferences } from '~/routes/resources+/user-preferences';
import { CreateOrderSchema } from '~/schemas/order';
import { usePriceLevels } from '~/stores/marketStore';
import { usePriceDecimalPrecision } from '~/stores/symbolStore';
import { useAccounts } from '~/stores/userStore';
import { countDecimals, maskString } from '~/utils/utils';

const orderDurationOptions: SelectOption[] = Object.values(ORDER_DURATION).map((value) => ({
  value: value,
  label: value,
}));

const DepthOfMarket = (_props: IDockviewPanelProps<{ title: string }>) => {
  const decimalPricePrecision = usePriceDecimalPrecision();
  const { userPrefs } = useUserPreferences();
  const hidePnL = userPrefs?.domHidePnl === true;
  const domBracketsEnabled = userPrefs?.domBracketsEnabled ?? false;
  const showAccounts = userPrefs?.domShowAccount === true;
  const { updateUserPreferences } = useUpdateUserPreferences();

  const accounts = useAccounts();
  const accountOptions = accounts.map((account) => ({
    value: account.accountId,
    label: account.accountId,
  }));

  // Mocked data
  const lastPrice = 15596.25;

  const [form, fields] = useForm({
    id: 'depth-of-market-form',
    defaultValue: {
      orderType: ORDER_TYPE.MARKET,
      orderDuration: ORDER_DURATION.GTC,
      orderQuantity: '1',
    },
    constraint: getZodConstraint(CreateOrderSchema),
    onValidate: ({ formData }) =>
      parseWithZod(formData, {
        schema: CreateOrderSchema.superRefine((data, ctx) => {
          const price = data.orderPrice as number;

          const rules = [
            {
              orderType: ORDER_TYPE.LIMIT,
              side: ORDER_SIDE.BUY,
              isInvalid: () => price >= lastPrice,
              message: 'Buy LMT should be below last price',
            },
            {
              orderType: ORDER_TYPE.LIMIT,
              side: ORDER_SIDE.SELL,
              isInvalid: () => price <= lastPrice,
              message: 'Sell LMT should be above last price',
            },
            {
              orderType: ORDER_TYPE.STOP,
              side: ORDER_SIDE.BUY,
              isInvalid: () => price <= lastPrice,
              message: 'Buy STP should be above last price',
            },
            {
              orderType: ORDER_TYPE.STOP,
              side: ORDER_SIDE.SELL,
              isInvalid: () => price >= lastPrice,
              message: 'Sell STP should be below last price',
            },
          ];

          for (const rule of rules) {
            if (data.orderType === rule.orderType && data.side === rule.side && rule.isInvalid()) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: rule.message,
                path: ['invalidOrder'],
              });

              return z.NEVER;
            }
          }
        }),
      }),
    onSubmit: (event) => {
      event.preventDefault();

      // TODO: Replace this with the actual API request once the endpoint becomes available
      const formData = new FormData(event.currentTarget);
      const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement;

      if (submitter?.name) {
        formData.append(submitter.name, submitter.value);
      }
      const submission = parseWithZod(formData, { schema: CreateOrderSchema });
      if (submission.status === 'success') {
        console.log('Order created successfully:', submission.value);
      } else {
        console.error('Error submitting order:', submission.reply());
      }
    },
  });

  const bracket = fields.bracket.getFieldset();
  const handleBracketToggle = (enabled: boolean) => {
    updateUserPreferences({ domBracketsEnabled: enabled });
  };

  const tableContainerRef = React.useRef<HTMLDivElement>(null);
  const priceLevels = usePriceLevels();

  const selectedAccount = React.useMemo(
    () => accounts.find((account) => account.accountId === fields.account.value),
    [accounts]
  );
  const { currentPosition, openPnL } = usePnLData(selectedAccount, true);

  React.useEffect(() => {
    const container = tableContainerRef.current;
    if (container) {
      container.scrollTop = (container.scrollHeight - container.clientHeight) / 2;
    }
  }, [priceLevels]);

  return (
    <div className="flex h-full max-h-full w-full flex-col">
      <div
        ref={tableContainerRef}
        data-slot="table-container"
        className="relative mt-4 w-full flex-1 overflow-auto px-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <DepthOfMarketTable priceLevels={priceLevels} />
      </div>
      <Separator />
      <Form
        className="mx-auto flex w-fit flex-0 flex-col gap-4 px-8 pt-3.5 pb-7"
        navigate={false}
        method="POST"
        {...getFormProps(form)}
      >
        <div className="flex w-full items-center gap-3">
          <div className="flex min-w-25 flex-col items-center gap-3">
            <Button
              className="h-7 w-full px-1 font-bold text-xs"
              name={fields.side.name}
              value={ORDER_SIDE.BUY}
            >
              BUY MARKET
            </Button>
            <Button
              variant="outline"
              className="h-7 w-full border-tertiary px-1 font-bold text-tertiary text-xs hover:border-tertiary-hover hover:text-tertiary-hover"
              type="button"
            >
              JOIN BID
            </Button>
            <Button variant="tertiary" className="h-7 w-full px-1 font-bold text-xs" type="button">
              FLATTEN
            </Button>
          </div>
          <div className="flex w-full flex-col items-center gap-3">
            <div className="flex h-17 w-full flex-col items-center justify-center gap-1.5 rounded-sm border border-grey-border px-1.5">
              <span className="text-center text-primary text-xs">
                <b>{currentPosition.quantity}</b>
                {`@ ${currentPosition.averagePrice.toFixed(countDecimals(decimalPricePrecision || 2))}`}
              </span>
              <div className="flex items-center gap-1 text-xxs">
                <span>P&L</span>
                <span>{hidePnL ? maskString(openPnL) : openPnL}</span>
                <Button
                  type="button"
                  onClick={() => updateUserPreferences({ domHidePnl: !hidePnL })}
                  className="icon-base size-4 p-0 text-general"
                  variant="ghost"
                  size="sm"
                  tabIndex={-1}
                  aria-label={!hidePnL ? 'Hide P&L' : 'Show P&L'}
                >
                  <Icon name={!hidePnL ? 'visibility_off' : 'visibility'} />
                </Button>
              </div>
            </div>
            <AccountSelector
              {...getInputProps(fields.account, { type: 'text' })}
              options={accountOptions}
              showAccounts={showAccounts}
              toggleAccountsVisibility={() =>
                updateUserPreferences({ domShowAccount: !showAccounts })
              }
            />
          </div>
          <div className="flex min-w-25 flex-col items-center gap-3">
            <Button
              variant="secondary"
              className="h-7 w-full px-1 font-bold text-xs"
              name={fields.side.name}
              value={ORDER_SIDE.SELL}
            >
              SELL MARKET
            </Button>
            <Button
              variant="outline"
              className="h-7 w-full border-tertiary px-1 font-bold text-tertiary text-xs hover:border-tertiary-hover hover:text-tertiary-hover"
              type="button"
            >
              JOIN ASK
            </Button>
            <Button variant="tertiary" className="h-7 w-full px-1 font-bold text-xs" type="button">
              CANCEL
            </Button>
          </div>
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="flex w-full items-start gap-2">
            <QtySelector
              labelProps={{ children: 'Custom Quantity', className: 'text-nowrap hidden' }}
              inputProps={{
                form: form.id,
                id: fields.orderQuantity.id,
                name: fields.orderQuantity.name,
                defaultValue: fields.orderQuantity.defaultValue,
              }}
            />
            <SelectField
              className="w-fit"
              labelProps={{ children: 'Order Duration', className: 'text-nowrap hidden' }}
              options={orderDurationOptions}
              selectProps={{
                triggerClassName: cn(
                  'h-5 w-14 gap-0 self-end rounded-full border-none bg-primary px-1.5 py-0 font-bold text-primary-dark text-xs *:opacity-100! data-[state=open]:bg-primary data-[state=open]:text-primary-dark',
                  '*:last:hidden! pointer-events-none justify-center'
                ),
                contentClassName: 'bg-toast p-0 gap-1 border-none rounded-lg min-w-fit w-fit',
                itemClassName:
                  'text-tooltip! *:first:hidden py-0.5 px-1 rounded-md w-full text-xxs justify-center',
                ...getInputProps(fields.orderDuration, { type: 'text' }),
              }}
            />
          </div>
          <div className="flex items-center gap-2.5">
            <BracketSelector
              disabled={!domBracketsEnabled}
              fieldSetProps={{ ...getFieldsetProps(fields.bracket) }}
              labelProps={{ children: 'bracket', className: 'hidden' }}
              stopLossProps={{ ...getInputProps(bracket.stopLoss, { type: 'number' }) }}
              takeProfitProps={{ ...getInputProps(bracket.takeProfit, { type: 'number' }) }}
            />
            <Switch
              {...getInputProps(fields.isBracketRequired, { type: 'checkbox' })}
              checked={domBracketsEnabled}
              onCheckedChange={handleBracketToggle}
              type="button"
            />
          </div>
        </div>
      </Form>
    </div>
  );
};

export { DepthOfMarket };
