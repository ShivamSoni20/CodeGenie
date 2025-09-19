import { PrivyProvider } from '@privy-io/react-auth';
import { defineChain } from 'viem';
import { ReactNode } from 'react';

const PRIVY_APP_ID = 'cmflg3o2700fpl80chb13pve2';

// Define Somnia Testnet as a custom chain
const somniaTestnet = defineChain({
  id: 50311,
  name: 'Somnia Testnet',
  network: 'somnia-testnet',
  nativeCurrency: {
    decimals: 18,
    name: 'STT',
    symbol: 'STT',
  },
  rpcUrls: {
    default: {
      http: ['https://dream-rpc.somnia.network'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Somnia Testnet Explorer',
      url: 'https://somnia-testnet.socialscan.io',
    },
  },
});

interface PrivyAuthProviderProps {
  children: ReactNode;
}

export function PrivyAuthProvider({ children }: PrivyAuthProviderProps) {
  return (
    <PrivyProvider
      appId={PRIVY_APP_ID}
      config={{
        loginMethods: ['email', 'google', 'wallet'],
        appearance: {
          theme: 'light',
          accentColor: '#2563EB',
        },
        embeddedWallets: {
          ethereum: {
            createOnLogin: 'users-without-wallets',
          },
        },
        // Both defaultChain and supportedChains must be specified
        defaultChain: somniaTestnet,
        supportedChains: [somniaTestnet],
      }}
    >
      {children}
    </PrivyProvider>
  );
}