'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  useAppKit,
  useAppKitAccount,
  useAppKitBalance,
  useAppKitNetwork,
  useDisconnect,
  useWalletInfo,
} from '@reown/appkit/react';
import type { AppKitNetwork } from '@reown/appkit/networks';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Copy,
  Globe,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';

import { toastify } from '@/components/ToastNotification';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ethereumMainnet,
  ethereumSepolia,
  hasReownProjectId,
  solanaDevnetNetwork,
  solanaMainnet,
} from '@/configs/reown';
import { cn } from '@/lib/utils';
import { useWalletStore, type WalletNamespace } from '@/stores/wallet.store';

interface QuickNetworkOption {
  id: string;
  label: string;
  shortLabel: string;
  namespace: WalletNamespace;
  isTestnet?: boolean;
  network: AppKitNetwork;
}

const QUICK_NETWORKS: QuickNetworkOption[] = [
  {
    id: 'eip155:1',
    label: 'Ethereum Mainnet',
    shortLabel: 'Ethereum',
    namespace: 'eip155',
    network: ethereumMainnet,
  },
  {
    id: 'eip155:11155111',
    label: 'Ethereum Sepolia',
    shortLabel: 'Sepolia',
    namespace: 'eip155',
    isTestnet: true,
    network: ethereumSepolia,
  },
  {
    id: 'solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp',
    label: 'Solana Mainnet',
    shortLabel: 'Solana',
    namespace: 'solana',
    network: solanaMainnet,
  },
  {
    id: 'solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1',
    label: 'Solana Devnet',
    shortLabel: 'Solana Devnet',
    namespace: 'solana',
    isTestnet: true,
    network: solanaDevnetNetwork,
  },
];

function shortenAddress(address: string) {
  if (address.length <= 14) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function getExplorerUrl(
  namespace: WalletNamespace,
  address: string,
  caipNetworkId?: string,
) {
  if (namespace === 'solana') {
    const isDevnet = caipNetworkId?.includes('EtWTRABZaYq6iMfeYKouRu166VU2xqa1');
    return `https://solscan.io/account/${address}${isDevnet ? '?cluster=devnet' : ''}`;
  }
  const isSepolia = caipNetworkId === 'eip155:11155111';
  return isSepolia
    ? `https://sepolia.etherscan.io/address/${address}`
    : `https://etherscan.io/address/${address}`;
}

function formatBalanceValue(raw?: string) {
  if (!raw) return '0.0000';
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return raw;
  return parsed.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4,
  });
}

export default function CryptoWalletPage() {
  const { open } = useAppKit();
  const { disconnect } = useDisconnect();
  const { walletInfo } = useWalletInfo();
  const { caipNetwork, caipNetworkId, switchNetwork } = useAppKitNetwork();
  const { fetchBalance } = useAppKitBalance();

  const activeAccount = useAppKitAccount();
  const evmAccount = useAppKitAccount({ namespace: 'eip155' });
  const solanaAccount = useAppKitAccount({ namespace: 'solana' });

  const setWalletState = useWalletStore((state) => state.setWalletState);
  const resetWallet = useWalletStore((state) => state.resetWallet);
  const fetchBalanceRef = useRef(fetchBalance);
  fetchBalanceRef.current = fetchBalance;

  const [balanceValue, setBalanceValue] = useState<string>('0');
  const [balanceSymbol, setBalanceSymbol] = useState<string>('ETH');
  const [loadingBalance, setLoadingBalance] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [switchingId, setSwitchingId] = useState<string | null>(null);

  const isAnyConnected =
    activeAccount.isConnected ||
    evmAccount.isConnected ||
    solanaAccount.isConnected;

  const activeNamespace: WalletNamespace =
    caipNetwork?.chainNamespace === 'solana' ||
    activeAccount.caipAddress?.startsWith('solana:')
      ? 'solana'
      : 'eip155';

  const loadBalance = useCallback(async () => {
    if (!activeAccount.isConnected || !activeAccount.address) {
      setBalanceValue('0');
      setBalanceSymbol(activeNamespace === 'solana' ? 'SOL' : 'ETH');
      return;
    }

    setLoadingBalance(true);
    try {
      const result = await fetchBalanceRef.current();
      if (result.isSuccess && result.data) {
        const nextBalance = result.data.balance ?? '0';
        const nextSymbol =
          result.data.symbol ||
          caipNetwork?.nativeCurrency?.symbol ||
          (activeNamespace === 'solana' ? 'SOL' : 'ETH');
        setBalanceValue(nextBalance);
        setBalanceSymbol(nextSymbol);
        setWalletState({
          balance: nextBalance,
          symbol: nextSymbol,
        });
      }
    } catch {
      // Fallback silently to native currency symbol
      setBalanceSymbol(
        caipNetwork?.nativeCurrency?.symbol ||
          (activeNamespace === 'solana' ? 'SOL' : 'ETH'),
      );
    } finally {
      setLoadingBalance(false);
    }
  }, [
    activeAccount.address,
    activeAccount.isConnected,
    activeNamespace,
    caipNetwork?.nativeCurrency?.symbol,
    setWalletState,
  ]);

  useEffect(() => {
    if (isAnyConnected && activeAccount.address) {
      setWalletState({
        address: activeAccount.address,
        caipAddress: activeAccount.caipAddress ?? null,
        namespace: activeNamespace,
        networkName: caipNetwork?.name ?? null,
        isConnected: true,
      });
      void loadBalance();
    } else {
      resetWallet();
    }
  }, [
    activeAccount.address,
    activeAccount.caipAddress,
    activeNamespace,
    caipNetwork?.name,
    caipNetworkId,
    isAnyConnected,
    loadBalance,
    resetWallet,
    setWalletState,
  ]);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toastify.success('Ví Crypto', 'Đã sao chép địa chỉ ví.');
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      toastify.error('Ví Crypto', 'Không thể sao chép địa chỉ ví.');
    }
  };

  const handleSwitchNetwork = async (option: QuickNetworkOption) => {
    setSwitchingId(option.id);
    try {
      await switchNetwork(option.network);
    } catch {
      toastify.info(
        'Chuyển mạng',
        `Mở Reown AppKit để kết nối hoặc chuyển sang ${option.label}.`,
      );
      await open({ view: 'Networks' });
    } finally {
      setSwitchingId(null);
    }
  };

  const handleDisconnect = async (namespace?: WalletNamespace) => {
    try {
      if (namespace) {
        await disconnect({ namespace });
      } else {
        await disconnect();
      }
      toastify.success('Ví Crypto', 'Đã ngắt kết nối ví.');
    } catch {
      toastify.error('Ví Crypto', 'Không thể ngắt kết nối ví lúc này.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Ví Crypto
              </h1>
              <Badge
                variant="secondary"
                className={cn(
                  'rounded-full text-[11px] font-medium',
                  isAnyConnected
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : 'bg-muted text-muted-foreground',
                )}
              >
                {isAnyConnected ? 'Đã kết nối' : 'Chưa kết nối'}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
              Quản lý ví Ethereum &amp; Solana đa chuỗi với Reown AppKit
            </p>
          </div>
        </div>

        {isAnyConnected && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-xl border-border/70"
              onClick={() => void open({ view: 'Networks' })}
            >
              <Globe className="mr-1.5 h-4 w-4" />
              Đổi mạng
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-xl border-border/70"
              onClick={() => void open({ view: 'Account' })}
            >
              Tài khoản ví
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => void handleDisconnect()}
            >
              <LogOut className="mr-1.5 h-4 w-4" />
              Ngắt kết nối
            </Button>
          </div>
        )}
      </div>

      {/* Missing Project ID Notice */}
      {!hasReownProjectId && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="leading-relaxed">
            Chưa cấu hình{' '}
            <code className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono font-semibold">
              NEXT_PUBLIC_REOWN_PROJECT_ID
            </code>{' '}
            trong file <code className="font-mono">.env</code>. Đang dùng Project
            ID mặc định cho môi trường phát triển — hãy tạo Project ID miễn phí
            tại{' '}
            <a
              href="https://dashboard.reown.com"
              target="_blank"
              rel="noreferrer"
              className="font-semibold underline underline-offset-2"
            >
              dashboard.reown.com
            </a>{' '}
            khi deploy production.
          </p>
        </div>
      )}

      {/* Disconnected State */}
      {!isAnyConnected ? (
        <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-xs sm:p-8">
          <div className="mx-auto max-w-xl text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <Sparkles className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-bold text-foreground">
              Kết nối ví Ethereum &amp; Solana
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Sử dụng Reown AppKit để kết nối nhanh MetaMask, Phantom, Solflare,
              Coinbase Wallet hoặc hơn 300+ ví qua WalletConnect.
            </p>

            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                type="button"
                size="lg"
                className="h-11 rounded-xl bg-rose-600 px-6 font-semibold text-white hover:bg-rose-700"
                onClick={() => void open({ view: 'Connect' })}
              >
                <Wallet className="mr-2 h-4 w-4" />
                Kết nối ví ngay
              </Button>
            </div>
          </div>

          {/* Supported Chains */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-border/70 bg-muted/30 p-4">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 text-sm font-bold text-indigo-600 dark:text-indigo-400">
                      ETH
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        Ethereum (EVM)
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Mainnet &amp; Sepolia Testnet
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="rounded-full text-[11px]">
                    Wagmi
                  </Badge>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  Hỗ trợ MetaMask, Coinbase Wallet, Rabby, Trust Wallet và
                  WalletConnect QR.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4 w-full rounded-xl border-border/70 bg-card"
                onClick={() =>
                  void open({ view: 'Connect', namespace: 'eip155' })
                }
              >
                Kết nối ví Ethereum
              </Button>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-border/70 bg-muted/30 p-4">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      SOL
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        Solana
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Mainnet Beta &amp; Devnet
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="rounded-full text-[11px]">
                    Solana Adapter
                  </Badge>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  Hỗ trợ Phantom, Solflare, Backpack và các ví chuẩn Solana
                  Wallet Standard.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4 w-full rounded-xl border-border/70 bg-card"
                onClick={() =>
                  void open({ view: 'Connect', namespace: 'solana' })
                }
              >
                Kết nối ví Solana
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Active Balance & Quick Network Switcher */}
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Số dư mạng đang chọn
                </p>
                {loadingBalance ? (
                  <div className="mt-2 space-y-2">
                    <Skeleton className="h-9 w-40 rounded-lg" />
                    <Skeleton className="h-4 w-28 rounded-md" />
                  </div>
                ) : (
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="text-3xl font-bold tracking-tight text-foreground tabular-nums sm:text-4xl">
                      {formatBalanceValue(balanceValue)}
                    </span>
                    <span className="text-lg font-semibold text-rose-600 dark:text-rose-400">
                      {balanceSymbol}
                    </span>
                  </div>
                )}

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 font-medium text-foreground">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    {caipNetwork?.name || 'Đang kết nối'}
                  </span>
                  {walletInfo?.name && (
                    <span className="rounded-full border border-border/70 px-2.5 py-0.5">
                      Ví: {walletInfo.name}
                    </span>
                  )}
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loadingBalance}
                className="rounded-xl border-border/70"
                onClick={() => void loadBalance()}
              >
                <RefreshCw
                  className={cn(
                    'mr-1.5 h-3.5 w-3.5',
                    loadingBalance && 'animate-spin',
                  )}
                />
                Làm mới
              </Button>
            </div>

            {/* Quick Network Switcher */}
            <div className="mt-5 border-t border-border/60 pt-4">
              <p className="mb-2.5 text-xs font-medium text-muted-foreground">
                Chuyển nhanh mạng lưới
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {QUICK_NETWORKS.map((option) => {
                  const isActive = caipNetworkId === option.id;
                  const isSwitching = switchingId === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={isSwitching}
                      onClick={() => void handleSwitchNetwork(option)}
                      className={cn(
                        'flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors',
                        isActive
                          ? 'border-rose-500/60 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                          : 'border-border/70 bg-muted/30 text-foreground hover:bg-muted/70',
                      )}
                    >
                      <span className="truncate">{option.shortLabel}</span>
                      {option.isTestnet ? (
                        <span className="ml-1 rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                          Test
                        </span>
                      ) : isActive ? (
                        <Check className="ml-1 h-3.5 w-3.5 shrink-0" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Multichain Connected Accounts */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Ethereum Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      ETH
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        Ethereum (EVM)
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Namespace: eip155
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="secondary"
                    className={cn(
                      'rounded-full text-[11px]',
                      evmAccount.isConnected
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : 'bg-muted text-muted-foreground',
                    )}
                  >
                    {evmAccount.isConnected ? 'Đã kết nối' : 'Chưa kết nối'}
                  </Badge>
                </div>

                {evmAccount.isConnected && evmAccount.address ? (
                  <div className="mt-4 rounded-xl border border-border/60 bg-muted/30 p-3">
                    <p className="text-[11px] text-muted-foreground">
                      Địa chỉ ví Ethereum
                    </p>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <code className="truncate font-mono text-sm font-medium text-foreground">
                        {shortenAddress(evmAccount.address)}
                      </code>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 rounded-lg"
                          aria-label="Sao chép địa chỉ Ethereum"
                          onClick={() =>
                            void handleCopy(evmAccount.address!, 'evm')
                          }
                        >
                          {copiedKey === 'evm' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </Button>
                        <Button
                          asChild
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 rounded-lg"
                          aria-label="Xem trên Etherscan"
                        >
                          <a
                            href={getExplorerUrl(
                              'eip155',
                              evmAccount.address,
                              caipNetworkId,
                            )}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-muted-foreground">
                    Kết nối thêm ví Ethereum để thanh toán hoặc ký giao dịch EVM.
                  </p>
                )}
              </div>

              <div className="mt-4 flex gap-2">
                {evmAccount.isConnected ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full rounded-xl border-border/70 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => void handleDisconnect('eip155')}
                  >
                    Ngắt kết nối Ethereum
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full rounded-xl border-border/70"
                    onClick={() =>
                      void open({ view: 'Connect', namespace: 'eip155' })
                    }
                  >
                    Kết nối Ethereum
                  </Button>
                )}
              </div>
            </div>

            {/* Solana Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      SOL
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        Solana
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Namespace: solana
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="secondary"
                    className={cn(
                      'rounded-full text-[11px]',
                      solanaAccount.isConnected
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : 'bg-muted text-muted-foreground',
                    )}
                  >
                    {solanaAccount.isConnected ? 'Đã kết nối' : 'Chưa kết nối'}
                  </Badge>
                </div>

                {solanaAccount.isConnected && solanaAccount.address ? (
                  <div className="mt-4 rounded-xl border border-border/60 bg-muted/30 p-3">
                    <p className="text-[11px] text-muted-foreground">
                      Địa chỉ ví Solana
                    </p>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <code className="truncate font-mono text-sm font-medium text-foreground">
                        {shortenAddress(solanaAccount.address)}
                      </code>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 rounded-lg"
                          aria-label="Sao chép địa chỉ Solana"
                          onClick={() =>
                            void handleCopy(solanaAccount.address!, 'solana')
                          }
                        >
                          {copiedKey === 'solana' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </Button>
                        <Button
                          asChild
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 rounded-lg"
                          aria-label="Xem trên Solscan"
                        >
                          <a
                            href={getExplorerUrl(
                              'solana',
                              solanaAccount.address,
                              caipNetworkId,
                            )}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-muted-foreground">
                    Kết nối thêm ví Solana (Phantom, Solflare...) để quản lý tài
                    sản trên mạng Solana.
                  </p>
                )}
              </div>

              <div className="mt-4 flex gap-2">
                {solanaAccount.isConnected ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full rounded-xl border-border/70 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => void handleDisconnect('solana')}
                  >
                    Ngắt kết nối Solana
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full rounded-xl border-border/70"
                    onClick={() =>
                      void open({ view: 'Connect', namespace: 'solana' })
                    }
                  >
                    Kết nối Solana
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Security Note */}
      <div className="flex items-center gap-2 rounded-2xl border border-border/60 bg-muted/25 px-4 py-3 text-xs text-muted-foreground">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <span>
          Kết nối phi lưu ký (non-custodial) qua Reown AppKit — FastE không bao
          giờ lưu trữ private key hay seed phrase của bạn.
        </span>
      </div>
    </div>
  );
}
