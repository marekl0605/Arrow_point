import { getFieldsetProps, getFormProps, getInputProps, useForm } from '@conform-to/react';
import { getZodConstraint, parseWithZod } from '@conform-to/zod';
import type { IDockviewPanelProps } from 'dockview';
import * as React from 'react';
import { useFetcher } from 'react-router';
import { z } from 'zod';
import { Button } from '~/components/ui/button';
import { SelectField, type SelectOption, ToggleGroupField } from '~/components/ui/forms';
import { Switch } from '~/components/ui/switch';
import { AccountSelector } from '~/components/widgets/order-entry-book/AccountSelector';
import { BracketSelector } from '~/components/widgets/order-entry-book/BracketSelector';
import { InvalidOrderDialog } from '~/components/widgets/order-entry-book/InvalidOrderDialog';
import { LastPrice } from '~/components/widgets/order-entry-book/LastPrice';
import { PriceSelector } from '~/components/widgets/order-entry-book/PriceSelector';
import { QtySelector } from '~/components/widgets/order-entry-book/QtySelector';
import { ORDER_DURATION, ORDER_SIDE, ORDER_TYPE } from '~/constants/orders';
import { usePnLData } from '~/hooks/usePnLData';
import { cn } from '~/lib/utils';
import { CreateOrderSchema } from '~/schemas/order';
import { useMarketStore } from '~/stores/marketStore';
import { useCurrentPosition } from '~/stores/pnlStore';
import { useIsMicroTrade, usePriceDecimalPrecision, useSymbol } from '~/stores/symbolStore';
import { useAccounts } from '~/stores/userStore';
import { countDecimals } from '~/utils/utils';

const orderTypeOptions: SelectOption[] = Object.values(ORDER_TYPE).map((value) => ({
  value: value,
  label: value,
}));

const orderDurationOptions: SelectOption[] = Object.values(ORDER_DURATION).map((value) => ({
  value: value,
  label: value,
}));

const OrderEntryBook = (_props: IDockviewPanelProps<{ title: string }>) => {
  const fetcher = useFetcher();
  const selectedSymbol = useSymbol();
  const isMicroTrade = useIsMicroTrade();
  const symbol = selectedSymbol
    ? isMicroTrade
      ? (selectedSymbol.relatedMicroSymbol as string)
      : selectedSymbol.rootSymbol
    : undefined;

  const [errorDialog, setErrorDialog] = React.useState({ open: false, message: '', title: '' });

  const decimalPricePrecision = usePriceDecimalPrecision();
  const accounts = useAccounts();

  const accountOptions = accounts.map((account) => ({
    value: account.accountId,
    label: account.accountId,
  }));

  const [form, fields] = useForm({
    id: 'order-entry-book-form',
    defaultValue: {
      orderType: ORDER_TYPE.MARKET,
      orderDuration: ORDER_DURATION.GTC,
      orderQuantity: '1',
      orderPrice: useMarketStore.getState().lastTrade?.price.toString() || '0',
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
              isInvalid: () => price >= Number(useMarketStore.getState().lastTrade?.price || 0),
              message: 'Buy LMT should be below last price',
            },
            {
              orderType: ORDER_TYPE.LIMIT,
              side: ORDER_SIDE.SELL,
              isInvalid: () => price <= Number(useMarketStore.getState().lastTrade?.price || 0),
              message: 'Sell LMT should be above last price',
            },
            {
              orderType: ORDER_TYPE.STOP,
              side: ORDER_SIDE.BUY,
              isInvalid: () => price <= Number(useMarketStore.getState().lastTrade?.price || 0),
              message: 'Buy STP should be above last price',
            },
            {
              orderType: ORDER_TYPE.STOP,
              side: ORDER_SIDE.SELL,
              isInvalid: () => price >= Number(useMarketStore.getState().lastTrade?.price || 0),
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

              setErrorDialog({ open: true, title: 'Invalid Order', message: rule.message });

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

  const isMktOrder = fields.orderType.value === ORDER_TYPE.MARKET;

  // Updates duration to GTC when order type is MARKET
  React.useEffect(() => {
    if (isMktOrder && fields.orderDuration.value !== ORDER_DURATION.GTC) {
      form.update({ name: fields.orderDuration.name, value: ORDER_DURATION.GTC });
    }
  }, [isMktOrder]);

  const bracket = fields.bracket.getFieldset();

  const selectedAccount = accounts.find((account) => account.accountId === fields.account.value);

  const { currentPosition } = usePnLData(selectedAccount);

  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-auto">
      <fetcher.Form
        className="flex h-fit w-full @2xl:max-w-2xl max-w-sm @2xl:flex-row flex-col @2xl:items-start items-center gap-5 px-3.5 @2xl:pt-2.5 pt-6 pb-5"
        method="POST"
        {...getFormProps(form)}
      >
        <input
          type="hidden"
          key={fields.contract.key}
          id={fields.contract.id}
          name={fields.contract.name}
          form={fields.contract.formId}
          value={symbol || ''}
          aria-invalid={!fields.contract.valid || undefined}
          aria-describedby={!fields.contract.valid ? fields.contract.errorId : undefined}
          required={fields.contract.required}
        />
        <div className="flex w-full flex-col items-center @2xl:gap-0 gap-6">
          <div className="flex w-full shrink-0 items-center justify-between gap-2 text-nowrap">
            <div className="flex flex-col gap-1.5">
              <div className="text-xs">Contract</div>
              <div className="font-bold text-sm">{symbol || '--'}</div>
            </div>
            <LastPrice
              onClick={React.useCallback(
                (price: string) => {
                  form.update({ name: fields.orderPrice.name, value: price });
                },
                [form, fields.orderPrice.name]
              )}
            />
            <div className="flex flex-col gap-1.5">
              <div className="text-xs">Current Position</div>
              <div className="font-bold text-secondary text-sm">{`${currentPosition.quantity} @ ${currentPosition.averagePrice.toFixed(countDecimals(decimalPricePrecision || 2))}`}</div>
            </div>
          </div>

          <div className="@2xl:mt-2.5 flex w-full items-center justify-between gap-2">
            <ToggleGroupField
              className="w-fit"
              labelProps={{ children: 'Order Type' }}
              options={orderTypeOptions}
              toggleGroupProps={{
                size: 'sm',
                variant: 'outline',
                ...getInputProps(fields.orderType, { type: 'text' }),
              }}
            />
            <SelectField
              className="w-fit"
              labelProps={{ children: 'Order Duration', className: 'text-nowrap' }}
              options={orderDurationOptions}
              selectProps={{
                triggerClassName: cn(
                  'h-5 w-14 gap-0 self-end rounded-full border-none bg-primary px-1.5 py-0 font-bold text-primary-dark text-xs *:opacity-100! data-[state=open]:bg-primary data-[state=open]:text-primary-dark',
                  isMktOrder && '*:last:hidden! pointer-events-none justify-center'
                ),
                contentClassName: 'bg-toast p-0 gap-1 border-none rounded-lg min-w-fit w-fit',
                itemClassName:
                  'text-tooltip! *:first:hidden py-0.5 px-1 rounded-md w-full text-xxs justify-center',
                ...getInputProps(fields.orderDuration, { type: 'text' }),
              }}
            />
          </div>
          <div className="@2xl:mt-2 flex w-full flex-col items-center @2xl:gap-1 gap-2.5">
            <QtySelector
              labelProps={{ children: 'Custom Quantity', className: 'text-nowrap' }}
              inputProps={{
                form: form.id,
                id: fields.orderQuantity.id,
                name: fields.orderQuantity.name,
                defaultValue: fields.orderQuantity.defaultValue,
              }}
              onInvalidUpdate={(errorMessage) =>
                setErrorDialog({ open: true, title: 'Invalid Quantity', message: errorMessage })
              }
            />
            <div className="h-7">
              {!isMktOrder && (
                <PriceSelector
                  labelProps={{ children: 'Price' }}
                  inputProps={{
                    form: form.id,
                    id: fields.orderPrice.id,
                    name: fields.orderPrice.name,
                    defaultValue: fields.orderPrice.defaultValue,
                  }}
                />
              )}
            </div>
          </div>
        </div>
        <div className="flex @2xl:w-fit w-full flex-col items-center @2xl:gap-1.5 gap-6">
          <div className="flex @2xl:w-fit w-full grow items-center justify-center gap-4">
            <div className="flex @2xl:w-32 grow flex-col items-center gap-1.5">
              <Button
                className="h-fit w-full flex-col gap-0 px-1 font-bold text-sm"
                type="submit"
                form={form.id}
                name={fields.side.name}
                value={ORDER_SIDE.BUY}
              >
                {`BUY ${!isMktOrder ? fields.orderType.value : ''} ${fields.orderQuantity.value}`}
                <span>{isMktOrder ? fields.orderType.value : fields.orderPrice.value}</span>
              </Button>
              <Button
                variant="tertiary"
                className="h-7 w-full px-1 font-bold text-xs"
                type="button"
              >
                FLATTEN
              </Button>
            </div>
            <div className="flex @2xl:w-32 grow flex-col items-center gap-1.5">
              <Button
                variant="secondary"
                className="h-fit w-full flex-col gap-0 px-1 font-bold text-sm"
                type="submit"
                form={form.id}
                name={fields.side.name}
                value={ORDER_SIDE.SELL}
              >
                {`SELL ${!isMktOrder ? fields.orderType.value : ''} ${fields.orderQuantity.value}`}
                <span>{isMktOrder ? fields.orderType.value : fields.orderPrice.value}</span>
              </Button>
              <Button
                variant="tertiary"
                className="h-7 w-full px-1 font-bold text-xs"
                type="button"
              >
                CANCEL
              </Button>
            </div>
          </div>
          <div className="flex w-full flex-col gap-2.5">
            <AccountSelector
              {...getInputProps(fields.account, { type: 'text' })}
              options={accountOptions}
            />
            <div className="flex items-center gap-2.5">
              <BracketSelector
                disabled={!fields.isBracketRequired.value}
                fieldSetProps={{ ...getFieldsetProps(fields.bracket) }}
                labelProps={{ children: 'bracket', className: 'hidden' }}
                stopLossProps={{ ...getInputProps(bracket.stopLoss, { type: 'number' }) }}
                takeProfitProps={{ ...getInputProps(bracket.takeProfit, { type: 'number' }) }}
              />
              <Switch
                {...getInputProps(fields.isBracketRequired, { type: 'checkbox' })}
                type="button"
              />
            </div>
          </div>
          <InvalidOrderDialog
            open={errorDialog.open}
            setOpen={(open) => setErrorDialog((prev) => ({ ...prev, open }))}
            title={errorDialog.title}
            message={errorDialog.message}
          />
        </div>
      </fetcher.Form>
    </div>
  );
};

export { OrderEntryBook };
