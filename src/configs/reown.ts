import { cookieStorage, createStorage } from '@wagmi/core';
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi';
import { SolanaAdapter } from '@reown/appkit-adapter-solana/react';
import {
  mainnet,
  sepolia,
  solana,
  solanaDevnet,
  type AppKitNetwork,
} from '@reown/appkit/networks';

const configuredProjectId =
  process.env.NEXT_PUBLIC_REOWN_PROJECT_ID?.trim() ||
  process.env.NEXT_PUBLIC_PROJECT_ID?.trim() ||
  '';

export const hasReownProjectId = configuredProjectId.length > 0;

// Fallback demo ID prevents runtime crash in local dev before setting NEXT_PUBLIC_REOWN_PROJECT_ID
export const reownProjectId =
  configuredProjectId || 'b56e18d47c72ab683b10814fe9495694';

export const ethereumMainnet = mainnet as AppKitNetwork;
export const ethereumSepolia = sepolia as AppKitNetwork;
export const solanaMainnet = solana as unknown as AppKitNetwork;
export const solanaDevnetNetwork = solanaDevnet as unknown as AppKitNetwork;

export const evmNetworks: [AppKitNetwork, ...AppKitNetwork[]] = [
  ethereumMainnet,
  ethereumSepolia,
];

export const solanaNetworks: [AppKitNetwork, ...AppKitNetwork[]] = [
  solanaMainnet,
  solanaDevnetNetwork,
];

export const appKitNetworks: [AppKitNetwork, ...AppKitNetwork[]] = [
  ethereumMainnet,
  ethereumSepolia,
  solanaMainnet,
  solanaDevnetNetwork,
];

export const appKitMetadata = {
  name: 'FastE Marketplace',
  description: 'Kết nối ví Ethereum & Solana trên FastE với Reown AppKit',
  url:
    typeof window !== 'undefined'
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  icons: ['https://avatars.githubusercontent.com/u/179229932'],
};

export const wagmiAdapter = new WagmiAdapter({
  storage: createStorage({
    storage: cookieStorage,
  }),
  ssr: true,
  projectId: reownProjectId,
  networks: evmNetworks,
});

export const solanaAdapter = new SolanaAdapter();
