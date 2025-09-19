import { BrowserProvider } from 'ethers';

export const CONTRACT_TYPE_LABELS = {
  'Token Contract': 'Token Contract',
  'Escrow Contract': 'Escrow Contract', 
  'Voting Contract': 'Voting Contract',
  'Staking Contract': 'Staking Contract',
} as const;

export class WalletService {
  private provider: BrowserProvider | null = null;

  async connectWallet(): Promise<{ provider: BrowserProvider; account: string }> {
    if (!window.ethereum) {
      throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
    }

    try {
      // Request account access
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found. Please connect your MetaMask wallet.');
      }

      // Create provider
      const provider = new BrowserProvider(window.ethereum);
      this.provider = provider;
      
      return {
        provider,
        account: accounts[0]
      };
    } catch (error: any) {
      if (error.code === 4001) {
        throw new Error('User rejected the connection request');
      }
      throw new Error(`Failed to connect to MetaMask: ${error.message}`);
    }
  }

  async checkWalletConnection(): Promise<string | null> {
    if (!window.ethereum) {
      return null;
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      return accounts.length > 0 ? accounts[0] : null;
    } catch {
      return null;
    }
  }

  getExplorerUrl(address: string): string {
    return `https://somnia-testnet.socialscan.io/address/${address}`;
  }

}

export const walletService = new WalletService();