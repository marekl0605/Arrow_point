import * as React from 'react';
import { useRouteLoaderData } from 'react-router';
import type { loader } from '~/routes/dashboard+/_layout';
import { useUserPreferences } from '~/routes/resources+/user-preferences';
import { Services } from '~/services/websockets.client/Services';
import { useWebSocketServiceStatus } from '~/stores/connectionStore';
import { usePnLStore } from '~/stores/pnlStore';
import type { Account } from '~/stores/userStore';

const DEFAULT_OPEN_PNL = '0.00';
const DEFAULT_CURRENT_POSITION = {
  quantity: 0,
  averagePrice: 0,
};

export type Position = {
  quantity: number;
  averagePrice: number;
};

const usePnLData = (account?: Account, updateGlobal = false) => {
  const layoutData = useRouteLoaderData<typeof loader>('routes/dashboard+/_layout');
  const supportedSymbols = layoutData?.supportedSymbols || [];
  const { userPrefs } = useUserPreferences();
  const isMicroTrade = userPrefs?.domMicroToggle === true;
  const selectedSymbolId = userPrefs?.domSelectedSymbolId;
  const pnlServiceState = useWebSocketServiceStatus('pnl');

  const selectedSymbol = supportedSymbols.find((s) => s.rootSymbol === selectedSymbolId);

  const [openPnL, setOpenPnL] = React.useState(DEFAULT_OPEN_PNL);
  const [currentPosition, setCurrentPosition] = React.useState<Position>(DEFAULT_CURRENT_POSITION);

  React.useEffect(() => {
    if (!selectedSymbol || pnlServiceState.state !== 'LOGGED' || !account?.accountId) {
      return;
    }

    setOpenPnL(DEFAULT_OPEN_PNL);
    setCurrentPosition(DEFAULT_CURRENT_POSITION);

    // This is temporal until defining the pnl actual behaviour
    if (updateGlobal) {
      usePnLStore.getState().actions.resetPnL();
    }

    let unsubscribe: (() => void) | undefined = undefined;

    const fetchDataAndSubscribe = async () => {
      try {
        const data = await Services.pnl.requestPnLPositionSnapshot({
          fcmId: account.fcmId,
          ibId: account.ibId,
          accountId: account.accountId,
        });

        const targetSymbol = isMicroTrade
          ? (selectedSymbol.relatedMicroSymbol as string)
          : selectedSymbol.rootSymbol;

        const currentPnLPosition = data.find((position) => position.symbol === targetSymbol);

        if (currentPnLPosition) {
          setCurrentPosition({
            quantity: currentPnLPosition.openPositionQuantity,
            averagePrice: currentPnLPosition.avgOpenFillPrice || 0,
          });
          setOpenPnL(currentPnLPosition.openPositionPnl);
          if (updateGlobal) {
            usePnLStore.getState().actions.setCurrentPosition({
              quantity: currentPnLPosition.openPositionQuantity,
              averagePrice: currentPnLPosition.avgOpenFillPrice || 0,
            });
            usePnLStore.getState().actions.setOpenPnL(currentPnLPosition.openPositionPnl);
          }
        }

        unsubscribe = Services.pnl.subscribeToPnLPositionUpdates(
          {
            fcmId: account.fcmId,
            ibId: account.ibId,
            accountId: account.accountId,
          },
          (updateData) => {
            if (updateData.symbol === targetSymbol) {
              setCurrentPosition({
                quantity: updateData.openPositionQuantity,
                averagePrice: updateData.avgOpenFillPrice || 0,
              });
              setOpenPnL(updateData.openPositionPnl);
              if (updateGlobal) {
                usePnLStore.getState().actions.setCurrentPosition({
                  quantity: updateData.openPositionQuantity,
                  averagePrice: updateData.avgOpenFillPrice || 0,
                });
                usePnLStore.getState().actions.setOpenPnL(updateData.openPositionPnl);
              }
            }
          }
        );
      } catch (error) {
        console.error('Error fetching PnL position snapshot:', error);
      }
    };

    void fetchDataAndSubscribe();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [pnlServiceState, account?.accountId, selectedSymbolId, isMicroTrade]);

  return { openPnL, currentPosition };
};

export { usePnLData };
