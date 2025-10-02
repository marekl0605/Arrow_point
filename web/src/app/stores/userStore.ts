import { create } from 'zustand';

export interface Account {
  accountName: string;
  accountId: string;
  fcmId: string;
  ibId: string;
  accountCurrency: string;
}

interface UserStore {
  accounts: Account[];
  actions: {
    setAccounts: (account: Account[]) => void;
  };
}

export const useUserStore = create<UserStore>()((set) => ({
  accounts: [],
  actions: {
    setAccounts: (accounts) => set(() => ({ accounts: accounts })),
  },
}));

export const useAccounts = () => useUserStore((s) => s.accounts);
