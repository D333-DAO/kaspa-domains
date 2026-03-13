import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { toast } from "sonner";

// KasWare wallet types
declare global {
  interface Window {
    kasware?: {
      requestAccounts: () => Promise<string[]>;
      getAccounts: () => Promise<string[]>;
      getBalance: () => Promise<{ confirmed: number; unconfirmed: number; total: number }>;
      disconnect: () => Promise<void>;
      getNetwork: () => Promise<string>;
      getPublicKey: () => Promise<string>;
      buildScript: (type: "KRC20" | "KNS" | "KSPR_KRC721", data: string) => Promise<{ script: string; p2shAddress: string }>;
      sendKaspa: (toAddress: string, amount: number, options?: any) => Promise<string>;
      signPskt: (pskt: string) => Promise<string>;
      on: (event: string, handler: (...args: any[]) => void) => void;
      removeListener: (event: string, handler: (...args: any[]) => void) => void;
    };
  }
}

interface WalletState {
  connected: boolean;
  address: string | null;
  balance: number;
  kaswareInstalled: boolean;
  connecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
}

const WalletContext = createContext<WalletState>({
  connected: false,
  address: null,
  balance: 0,
  kaswareInstalled: false,
  connecting: false,
  connect: async () => {},
  disconnect: () => {},
});

export const useWallet = () => useContext(WalletContext);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [connected, setConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState(0);
  const [kaswareInstalled, setKaswareInstalled] = useState(false);
  const [connecting, setConnecting] = useState(false);

  // Detect KasWare wallet
  useEffect(() => {
    const check = () => setKaswareInstalled(!!window.kasware);
    check();
    // KasWare may inject after DOMContentLoaded
    window.addEventListener("load", check);
    return () => window.removeEventListener("load", check);
  }, []);

  // Listen for account changes
  useEffect(() => {
    if (!window.kasware) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        setConnected(false);
        setAddress(null);
        setBalance(0);
      } else {
        setAddress(accounts[0]);
      }
    };

    const handleBalanceChanged = () => {
      refreshBalance();
    };

    window.kasware.on("accountsChanged", handleAccountsChanged);
    window.kasware.on("balanceChanged", handleBalanceChanged);

    return () => {
      window.kasware?.removeListener("accountsChanged", handleAccountsChanged);
      window.kasware?.removeListener("balanceChanged", handleBalanceChanged);
    };
  }, [kaswareInstalled]);

  const refreshBalance = useCallback(async () => {
    if (!window.kasware) return;
    try {
      const bal = await window.kasware.getBalance();
      // Balance is in sompi (1 KAS = 100_000_000 sompi)
      setBalance(bal.total / 100_000_000);
    } catch {
      // ignore
    }
  }, []);

  const connect = useCallback(async () => {
    if (!window.kasware) {
      toast.error("KasWare wallet not detected", {
        description: "Install KasWare from kasware.xyz to connect.",
        action: {
          label: "Install",
          onClick: () => window.open("https://kasware.xyz", "_blank"),
        },
      });
      return;
    }

    setConnecting(true);
    try {
      const accounts = await window.kasware.requestAccounts();
      if (accounts.length > 0) {
        setAddress(accounts[0]);
        setConnected(true);
        await refreshBalance();
        toast.success("Wallet connected", {
          description: `${accounts[0].slice(0, 12)}...${accounts[0].slice(-6)}`,
        });
      }
    } catch (err: any) {
      if (err.message?.includes("rejected")) {
        toast.error("Connection rejected by user");
      } else {
        toast.error("Failed to connect wallet", {
          description: err.message || "Please try again.",
        });
      }
    } finally {
      setConnecting(false);
    }
  }, [refreshBalance]);

  const disconnect = useCallback(() => {
    setConnected(false);
    setAddress(null);
    setBalance(0);
    toast.info("Wallet disconnected");
  }, []);

  return (
    <WalletContext.Provider
      value={{ connected, address, balance, kaswareInstalled, connecting, connect, disconnect }}
    >
      {children}
    </WalletContext.Provider>
  );
};
