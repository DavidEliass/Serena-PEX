"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";

export interface BagItem {
  id: string;
  name: string;
  color: string;
  size: string;
  price: number;
  quantity: number;
  image: string;
  maxStock?: number;
  maxInstallments?: number;
}

interface BagContextData {
  items: BagItem[];
  isOpen: boolean;
  isHydrated: boolean;
  totalItems: number;
  subtotal: number;
  openBag: () => void;
  closeBag: () => void;
  addItem: (item: BagItem, options?: { openDrawer?: boolean }) => void;
  updateQuantity: (
    id: string,
    size: string,
    delta: number,
    color: string,
  ) => void;
  removeItem: (id: string, size: string, color: string) => void;
  clearBag: () => void;
}

const STORAGE_KEY = "@serena:bag-items-v1";

const BagContext = createContext<BagContextData | undefined>(undefined);

function applyStockLimit(quantity: number, maxStock?: number): number {
  const safeQty = Math.max(0, quantity);
  if (typeof maxStock === "number" && maxStock >= 0) {
    return Math.min(safeQty, maxStock);
  }
  return safeQty;
}

export function BagProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BagItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // Carrega os itens salvos no localStorage apenas no cliente
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const sanitized = parsed
            .filter((item): item is BagItem => Boolean(item && item.id))
            .map((item) => ({
              ...item,
              quantity: applyStockLimit(item.quantity, item.maxStock),
            }))
            .filter((item) => item.quantity > 0);

          setItems(sanitized);
        }
      }
    } catch (error) {
      console.error("Erro ao carregar sacola do localStorage:", error);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Sincroniza alterações com o localStorage após a hidratação inicial
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Erro ao salvar sacola no localStorage:", error);
    }
  }, [items, isHydrated]);

  const openBag = useCallback(() => setIsOpen(true), []);
  const closeBag = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (
      newItem: BagItem,
      options: { openDrawer?: boolean } = { openDrawer: true },
    ) => {
      setItems((prev) => {
        const effectiveMaxStock = newItem.maxStock;
        const existingIndex = prev.findIndex(
          (item) =>
            item.id === newItem.id &&
            item.size === newItem.size &&
            item.color === newItem.color,
        );

        if (existingIndex > -1) {
          const updated = [...prev];
          const current = updated[existingIndex];
          const limit =
            typeof effectiveMaxStock === "number"
              ? effectiveMaxStock
              : current.maxStock;

          const nextQuantity = applyStockLimit(
            current.quantity + newItem.quantity,
            limit,
          );

          updated[existingIndex] = {
            ...current,
            price: newItem.price,
            image: newItem.image || current.image,
            maxStock: limit,
            maxInstallments: newItem.maxInstallments ?? current.maxInstallments,
            quantity: nextQuantity,
          };

          return updated.filter((item) => item.quantity > 0);
        }

        const initialQuantity = applyStockLimit(
          newItem.quantity,
          effectiveMaxStock,
        );

        if (initialQuantity <= 0) {
          return prev;
        }

        return [
          ...prev,
          {
            ...newItem,
            quantity: initialQuantity,
          },
        ];
      });

      if (options.openDrawer !== false) {
        setIsOpen(true);
      }
    },
    [],
  );

  const updateQuantity = useCallback(
    (id: string, size: string, delta: number, color: string) => {
      setItems((prev) =>
        prev
          .map((item) => {
            if (item.id === id && item.size === size && item.color === color) {
              const nextQuantity = applyStockLimit(
                item.quantity + delta,
                item.maxStock,
              );
              return { ...item, quantity: nextQuantity };
            }
            return item;
          })
          .filter((item) => item.quantity > 0),
      );
    },
    [],
  );

  const removeItem = useCallback((id: string, size: string, color: string) => {
    setItems((prev) =>
      prev.filter(
        (item) =>
          !(item.id === id && item.size === size && item.color === color),
      ),
    );
  }, []);

  const clearBag = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0,
  );

  return (
    <BagContext.Provider
      value={{
        items,
        isOpen,
        totalItems,
        subtotal,
        isHydrated,
        openBag,
        closeBag,
        addItem,
        updateQuantity,
        removeItem,
        clearBag,
      }}
    >
      {children}
    </BagContext.Provider>
  );
}

export function useBag() {
  const context = useContext(BagContext);
  if (!context) {
    throw new Error("useBag deve ser usado dentro de um BagProvider");
  }
  return context;
}
