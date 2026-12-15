import { create } from 'zustand';

export type WalletNamespace = 'eip155' | 'solana';

interface WalletState {
  address: string | null;
  caipAddress: string | null;
  namespace: WalletNamespace | null;
  networkName: string | null;
  balance: string;
  symbol: string;
  isConnected: boolean;

  setWalletState: (partial: Partial<WalletState>) => void;
  resetWallet: () => void;
}

const initialState = {
  address: null,
  caipAddress: null,
  namespace: null,
  networkName: null,
  balance: '0',
  symbol: 'ETH',
  isConnected: false,
};

export const useWalletStore = create<WalletState>((set) => ({
  ...initialState,
  setWalletState: (partial) =>
    set((state) => {
      const hasChange = (Object.keys(partial) as Array<keyof WalletState>).some(
        (key) => state[key] !== partial[key],
      );
      return hasChange ? { ...state, ...partial } : state;
    }),
  resetWallet: () =>
    set((state) => {
      const isAlreadyInitial = (
        Object.keys(initialState) as Array<keyof typeof initialState>
      ).every((key) => state[key] === initialState[key]);
      return isAlreadyInitial ? state : initialState;
    }),
}));
