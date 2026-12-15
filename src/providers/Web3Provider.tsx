'use client';

import { useEffect, type ReactNode } from 'react';
import { useTheme } from 'next-themes';
import { WagmiProvider, type Config } from 'wagmi';
import { createAppKit, useAppKitTheme } from '@reown/appkit/react';

import {
  appKitMetadata,
  appKitNetworks,
  reownProjectId,
  solanaAdapter,
  wagmiAdapter,
} from '@/configs/reown';

createAppKit({
  adapters: [wagmiAdapter, solanaAdapter],
  networks: appKitNetworks,
  defaultNetwork: appKitNetworks[0],
  projectId: reownProjectId,
  metadata: appKitMetadata,
  features: {
    analytics: false,
  },
  themeVariables: {
    '--w3m-accent': '#e11d48',
    '--w3m-border-radius-master': '2px',
  },
});

function AppKitThemeSync() {
  const { resolvedTheme } = useTheme();
  const { themeMode, setThemeMode } = useAppKitTheme();

  useEffect(() => {
    const nextMode = resolvedTheme === 'dark' ? 'dark' : 'light';
    if (themeMode !== nextMode) {
      setThemeMode(nextMode);
    }
  }, [resolvedTheme, themeMode, setThemeMode]);

  return null;
}

export default function Web3Provider({ children }: { children: ReactNode }) {
  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig as Config}>
      <AppKitThemeSync />
      {children}
    </WagmiProvider>
  );
}
