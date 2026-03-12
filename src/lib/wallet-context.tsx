import React, { createContext, useContext, useState, useCallback } from "react";

interface WalletState {
  connected: boolean;
  address: string | null;
  balance: number;
  connect: () => Promise<void>;
  disconnect: () => void;
}

const WalletContext = createContext<WalletState>({
  connected: false,
  address: null,
  balance: 0,
  connect: async () => {},
  disconnect: () => {},
});

export const useWallet = () => useContext(WalletContext);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [connected, setConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState(0);

  const connect = useCallback(async () => {
    // Mock wallet connection
    await new Promise((r) => setTimeout(r, 800));
    setConnected(true);
    setAddress("kaspa:qz7kcf5me9qvs4p0gta7w8k6ygh2qjr0fxsrgm3yx4f2");
    setBalance(52340);
  }, []);

  const disconnect = useCallback(() => {
    setConnected(false);
    setAddress(null);
    setBalance(0);
  }, []);

  return (
    <WalletContext.Provider value={{ connected, address, balance, connect, disconnect }}>
      {children}
    </WalletContext.Provider>
  );
};
