import * as React from 'react';
import { useLoaderData } from 'react-router';
import type { loader } from '~/routes/dashboard+/_layout';
import { useUserPreferences } from '~/routes/resources+/user-preferences';
import { Services } from '~/services/websockets.client/Services';
import { useWebSocketServiceStatus } from '~/stores/connectionStore';
import { useMarketStore } from '~/stores/marketStore';
import { useSymbolStore } from '~/stores/symbolStore';
import { countDecimals } from '~/utils/utils';

const useMarketData = () => {
  const { supportedSymbols } = useLoaderData<typeof loader>();
  const { userPrefs } = useUserPreferences();
  const isMicroTrade = userPrefs?.domMicroToggle === true;
  const selectedSymbolId = userPrefs?.domSelectedSymbolId;
  const marketServiceState = useWebSocketServiceStatus('market');

  const selectedSymbol = supportedSymbols.find((s) => s.rootSymbol === selectedSymbolId);

  React.useEffect(() => {
    if (!selectedSymbol || marketServiceState.state !== 'LOGGED') {
      return;
    }

    useMarketStore.getState().actions.resetMarket();
    useSymbolStore.getState().actions.setSymbol(selectedSymbol);

    let unsubscribe: (() => void) | undefined = undefined;

    const setupSubscription = async () => {
      try {
        const referenceData = await Services.market.requestReferenceData(
          `${selectedSymbol.exchange}-Delayed`,
          selectedSymbol.rootSymbol
        );

        useSymbolStore.getState().actions.setReferenceData(referenceData);
        useMarketStore.getState().actions.setTickSize(referenceData.minQpriceChange);

        unsubscribe = Services.market.subscribeToMarketUpdates(
          referenceData.exchange,
          referenceData.exchangeSymbol,
          {
            150: (data) => {
              if (data.aggressor && data.tradeSize && data.tradePrice) {
                if (!data.isSnapshot) {
                  useMarketStore.getState().actions.addTrade({
                    id: data.exchangeOrderId,
                    price: data.tradePrice,
                    side: data.aggressor,
                    size: data.tradeSize,
                    time:
                      data.sourceSsboe * 1000000000 + (data.sourceNsecs ?? data.sourceUsecs * 1000),
                  });
                } else {
                  useMarketStore.getState().actions.setLastTrade({
                    side: data.aggressor,
                    size: data.tradeSize,
                    price: data.tradePrice,
                  });
                }
              }
            },
            151: (data) => {
              const refData = useSymbolStore.getState().referenceData;
              const precision = countDecimals(refData?.ftoqPrice || 0.01);

              useMarketStore.getState().actions.updateOrderBook({
                bidPrice: Number(data.bidPrice?.toFixed(precision)),
                bidSize: data.bidSize,
                askPrice: Number(data.askPrice?.toFixed(precision)),
                askSize: data.askSize,
              });
            },
            156: (data) => {
              const refData = useSymbolStore.getState().referenceData;
              const precision = countDecimals(refData?.ftoqPrice || 0.01);

              if (data.updateType === 'SNAPSHOT_IMAGE') {
                const bids: Record<number, number> = {};
                const asks: Record<number, number> = {};

                data.bidPrice.forEach((price, i) => {
                  const size = data.bidSize[i];
                  if (size > 0) {
                    bids[Number(price.toFixed(precision))] = size;
                  }
                });

                data.askPrice.forEach((price, i) => {
                  const size = data.askSize[i];
                  if (size > 0) {
                    asks[Number(price.toFixed(precision))] = size;
                  }
                });

                useMarketStore.getState().actions.setOrderBook({ bids, asks });
              } else if (data.updateType === 'SOLO') {
                useMarketStore.getState().actions.updateOrderBook({
                  bidPrice: Number(data.bidPrice?.[0].toFixed(precision)),
                  bidSize: data.bidSize?.[0],
                  askPrice: Number(data.askPrice?.[0].toFixed(precision)),
                  askSize: data.askSize?.[0],
                });
              }
            },
          }
        );
      } catch (error) {
        console.error('Error setting up market subscription:', error);
      }
    };

    void setupSubscription();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [marketServiceState.state, selectedSymbolId]);

  React.useEffect(() => {
    useSymbolStore.getState().actions.setIsMicroTrade(isMicroTrade);
  }, [isMicroTrade]);
};

export { useMarketData };
