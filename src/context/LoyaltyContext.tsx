import React, { createContext, useContext, useState, useCallback } from 'react';

export interface LoyaltyTransaction {
  id: string;
  type: 'earn' | 'redeem';
  points: number;
  description: string;
  date: string;
}

interface LoyaltyContextType {
  points: number;
  tier: string;
  nextTier: string;
  nextTierPoints: number;
  transactions: LoyaltyTransaction[];
  earnPoints: (amount: number, description: string) => void;
  redeemPoints: (amount: number, description: string) => boolean;
}

const LoyaltyContext = createContext<LoyaltyContextType>({
  points: 0, tier: 'Bronce', nextTier: 'Plata', nextTierPoints: 500,
  transactions: [], earnPoints: () => {}, redeemPoints: () => false,
});

export const useLoyalty = () => useContext(LoyaltyContext);

const INITIAL_TX: LoyaltyTransaction[] = [
  { id: '1', type: 'earn',   points: 100, description: 'Corte Clásico - 27 Ene',   date: 'Hace 2h' },
  { id: '2', type: 'earn',   points: 120, description: 'Fade & Blend - 15 Ene',     date: 'Hace 5 días' },
  { id: '3', type: 'redeem', points: 200, description: 'Canje: Cejas gratis',        date: 'Hace 1 sem' },
  { id: '4', type: 'earn',   points: 60,  description: 'Barba Premium - 10 Ene',     date: 'Hace 2 sem' },
  { id: '5', type: 'earn',   points: 80,  description: 'Corte Clásico - 5 Ene',      date: 'Hace 3 sem' },
];

export function LoyaltyProvider({ children }: { children: React.ReactNode }) {
  const [points, setPoints] = useState(830);
  const [transactions, setTransactions] = useState<LoyaltyTransaction[]>(INITIAL_TX);

  const getTier = (pts: number) => {
    if (pts >= 2000) return { tier: 'Oro', next: 'Diamante', nextPts: 5000 };
    if (pts >= 1000) return { tier: 'Oro', next: 'Diamante', nextPts: 5000 };
    if (pts >= 500) return { tier: 'Plata', next: 'Oro', nextPts: 1000 };
    return { tier: 'Bronce', next: 'Plata', nextPts: 500 };
  };

  const tierInfo = getTier(points);

  const earnPoints = useCallback((amount: number, description: string) => {
    setPoints(p => p + amount);
    setTransactions(p => [{ id: Date.now().toString(), type: 'earn', points: amount, description, date: 'Ahora' }, ...p]);
  }, []);

  const redeemPoints = useCallback((amount: number, description: string) => {
    if (points < amount) return false;
    setPoints(p => p - amount);
    setTransactions(p => [{ id: Date.now().toString(), type: 'redeem', points: amount, description, date: 'Ahora' }, ...p]);
    return true;
  }, [points]);

  return (
    <LoyaltyContext.Provider value={{ points, tier: tierInfo.tier, nextTier: tierInfo.next, nextTierPoints: tierInfo.nextPts, transactions, earnPoints, redeemPoints }}>
      {children}
    </LoyaltyContext.Provider>
  );
}
