import * as React from 'react';
import { Services } from '~/services/websockets.client/Services';
import { useWebSocketServiceStatus } from '~/stores/connectionStore';
import { useUserStore } from '~/stores/userStore';

const useOrderData = () => {
  const orderServiceState = useWebSocketServiceStatus('order');

  React.useEffect(() => {
    const fetchOrderData = async () => {
      if (orderServiceState.state !== 'LOGGED') {
        return;
      }

      try {
        const loginInfo = await Services.order.requestLoginInfo();
        const accountList = await Services.order.requestAccountList({
          fcmId: loginInfo.fcmId,
          ibId: loginInfo.ibId,
          userType: loginInfo.userType,
        });

        const accounts = accountList.map((account) => ({
          accountName: account.accountName,
          accountId: account.accountId,
          fcmId: account.fcmId,
          ibId: account.ibId,
          accountCurrency: account.accountCurrency,
        }));

        useUserStore.getState().actions.setAccounts(accounts);
      } catch (error) {
        console.error('Error fetching order data:', error);
      }
    };

    fetchOrderData();
  }, [orderServiceState.state]);
};

export { useOrderData };
