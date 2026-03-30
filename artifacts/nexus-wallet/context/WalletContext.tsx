import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface Card {
  id: string;
  type: "visa" | "mastercard" | "amex";
  name: string;
  last4: string;
  expiry: string;
  balance: number;
  color: [string, string];
  isDefault: boolean;
  frozen: boolean;
}

export interface Transaction {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  type: "credit" | "debit";
  category: string;
  icon: string;
  date: string;
  status: "completed" | "pending" | "failed";
  cardId?: string;
}

export interface SpendingCategory {
  name: string;
  amount: number;
  percentage: number;
  color: string;
  icon: string;
}

interface WalletContextType {
  cards: Card[];
  transactions: Transaction[];
  totalBalance: number;
  monthlySpending: number;
  monthlyIncome: number;
  spendingCategories: SpendingCategory[];
  addCard: (card: Omit<Card, "id">) => void;
  removeCard: (id: string) => void;
  toggleFreezeCard: (id: string) => void;
  setDefaultCard: (id: string) => void;
  addTransaction: (tx: Omit<Transaction, "id">) => void;
}

const WalletContext = createContext<WalletContextType | null>(null);

const DEFAULT_CARDS: Card[] = [
  {
    id: "card_001",
    type: "visa",
    name: "NEXUS Premium",
    last4: "4291",
    expiry: "09/27",
    balance: 15420.50,
    color: ["#00D4FF", "#0044CC"],
    isDefault: true,
    frozen: false,
  },
  {
    id: "card_002",
    type: "mastercard",
    name: "NEXUS Black",
    last4: "8847",
    expiry: "03/26",
    balance: 8230.25,
    color: ["#7B2FFF", "#2F0A8A"],
    isDefault: false,
    frozen: false,
  },
  {
    id: "card_003",
    type: "amex",
    name: "NEXUS Gold",
    last4: "3362",
    expiry: "12/28",
    balance: 1200.00,
    color: ["#FFB830", "#CC7A00"],
    isDefault: false,
    frozen: true,
  },
];

const DEFAULT_TRANSACTIONS: Transaction[] = [
  {
    id: "tx_001",
    title: "Netflix",
    subtitle: "Entertainment",
    amount: -15.99,
    type: "debit",
    category: "Entertainment",
    icon: "monitor",
    date: "2026-03-30",
    status: "completed",
    cardId: "card_001",
  },
  {
    id: "tx_002",
    title: "Salary Deposit",
    subtitle: "Direct Deposit",
    amount: 4500.00,
    type: "credit",
    category: "Income",
    icon: "dollar-sign",
    date: "2026-03-29",
    status: "completed",
  },
  {
    id: "tx_003",
    title: "Whole Foods Market",
    subtitle: "Grocery",
    amount: -87.42,
    type: "debit",
    category: "Grocery",
    icon: "shopping-cart",
    date: "2026-03-28",
    status: "completed",
    cardId: "card_001",
  },
  {
    id: "tx_004",
    title: "Airbnb",
    subtitle: "Travel",
    amount: -320.00,
    type: "debit",
    category: "Travel",
    icon: "map-pin",
    date: "2026-03-27",
    status: "pending",
    cardId: "card_002",
  },
  {
    id: "tx_005",
    title: "Starbucks",
    subtitle: "Coffee & Drinks",
    amount: -6.75,
    type: "debit",
    category: "Food & Drinks",
    icon: "coffee",
    date: "2026-03-27",
    status: "completed",
    cardId: "card_001",
  },
  {
    id: "tx_006",
    title: "Transfer from James",
    subtitle: "P2P Transfer",
    amount: 250.00,
    type: "credit",
    category: "Transfer",
    icon: "send",
    date: "2026-03-26",
    status: "completed",
  },
  {
    id: "tx_007",
    title: "Apple Store",
    subtitle: "Electronics",
    amount: -129.99,
    type: "debit",
    category: "Shopping",
    icon: "smartphone",
    date: "2026-03-25",
    status: "completed",
    cardId: "card_002",
  },
  {
    id: "tx_008",
    title: "Uber",
    subtitle: "Transportation",
    amount: -18.50,
    type: "debit",
    category: "Transport",
    icon: "navigation",
    date: "2026-03-25",
    status: "completed",
    cardId: "card_001",
  },
  {
    id: "tx_009",
    title: "Planet Fitness",
    subtitle: "Health & Fitness",
    amount: -24.99,
    type: "debit",
    category: "Health",
    icon: "activity",
    date: "2026-03-24",
    status: "completed",
    cardId: "card_001",
  },
  {
    id: "tx_010",
    title: "Amazon",
    subtitle: "Online Shopping",
    amount: -64.30,
    type: "debit",
    category: "Shopping",
    icon: "package",
    date: "2026-03-23",
    status: "completed",
    cardId: "card_001",
  },
  {
    id: "tx_011",
    title: "Freelance Payment",
    subtitle: "Client Transfer",
    amount: 1200.00,
    type: "credit",
    category: "Income",
    icon: "briefcase",
    date: "2026-03-22",
    status: "completed",
  },
  {
    id: "tx_012",
    title: "Electric Bill",
    subtitle: "Utilities",
    amount: -112.00,
    type: "debit",
    category: "Bills",
    icon: "zap",
    date: "2026-03-21",
    status: "completed",
    cardId: "card_002",
  },
];

const SPENDING_CATEGORIES: SpendingCategory[] = [
  { name: "Shopping", amount: 194.29, percentage: 26, color: "#7B2FFF", icon: "shopping-bag" },
  { name: "Food & Drinks", amount: 94.17, percentage: 13, color: "#00D4FF", icon: "coffee" },
  { name: "Travel", amount: 320.00, percentage: 43, color: "#FF6B35", icon: "map-pin" },
  { name: "Bills", amount: 112.00, percentage: 15, color: "#FFB830", icon: "zap" },
  { name: "Other", amount: 24.99, percentage: 3, color: "#00E5A0", icon: "more-horizontal" },
];

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [cards, setCards] = useState<Card[]>(DEFAULT_CARDS);
  const [transactions, setTransactions] =
    useState<Transaction[]>(DEFAULT_TRANSACTIONS);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [storedCards, storedTxs] = await Promise.all([
        AsyncStorage.getItem("nexus_cards"),
        AsyncStorage.getItem("nexus_transactions"),
      ]);
      if (storedCards) setCards(JSON.parse(storedCards));
      if (storedTxs) setTransactions(JSON.parse(storedTxs));
    } catch {
      // ignore
    }
  };

  const saveCards = async (updated: Card[]) => {
    setCards(updated);
    await AsyncStorage.setItem("nexus_cards", JSON.stringify(updated));
  };

  const totalBalance = cards.reduce((sum, c) => sum + c.balance, 0);
  const monthlySpending = Math.abs(
    transactions
      .filter((t) => t.type === "debit" && t.status === "completed")
      .reduce((s, t) => s + t.amount, 0)
  );
  const monthlyIncome = transactions
    .filter((t) => t.type === "credit" && t.status === "completed")
    .reduce((s, t) => s + t.amount, 0);

  const addCard = useCallback((card: Omit<Card, "id">) => {
    const newCard: Card = { ...card, id: `card_${Date.now()}` };
    setCards((prev) => {
      const updated = [...prev, newCard];
      AsyncStorage.setItem("nexus_cards", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeCard = useCallback((id: string) => {
    setCards((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      AsyncStorage.setItem("nexus_cards", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const toggleFreezeCard = useCallback(
    (id: string) => {
      const updated = cards.map((c) =>
        c.id === id ? { ...c, frozen: !c.frozen } : c
      );
      saveCards(updated);
    },
    [cards]
  );

  const setDefaultCard = useCallback(
    (id: string) => {
      const updated = cards.map((c) => ({
        ...c,
        isDefault: c.id === id,
      }));
      saveCards(updated);
    },
    [cards]
  );

  const addTransaction = useCallback((tx: Omit<Transaction, "id">) => {
    const newTx: Transaction = {
      ...tx,
      id: `tx_${Date.now()}`,
    };
    setTransactions((prev) => {
      const updated = [newTx, ...prev];
      AsyncStorage.setItem("nexus_transactions", JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <WalletContext.Provider
      value={{
        cards,
        transactions,
        totalBalance,
        monthlySpending,
        monthlyIncome,
        spendingCategories: SPENDING_CATEGORIES,
        addCard,
        removeCard,
        toggleFreezeCard,
        setDefaultCard,
        addTransaction,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
}
