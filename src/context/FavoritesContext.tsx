import React, { createContext, useContext, useState, useCallback } from 'react';

export interface FavoriteBarber {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  reviews: number;
  icon: string;
  totalAppointments: number;
}

interface FavoritesContextType {
  favorites: FavoriteBarber[];
  toggleFavorite: (barber: FavoriteBarber) => void;
  isFavorite: (id: string) => boolean;
}

const FavoritesContext = createContext<FavoritesContextType>({
  favorites: [],
  toggleFavorite: () => {},
  isFavorite: () => false,
});

export const useFavorites = () => useContext(FavoritesContext);

const INITIAL_FAVS: FavoriteBarber[] = [
  { id: '1', name: 'Miguel Ángel', specialty: 'Fades & Diseños', rating: 4.9, reviews: 128, icon: 'account-circle', totalAppointments: 12 },
];

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<FavoriteBarber[]>(INITIAL_FAVS);

  const toggleFavorite = useCallback((barber: FavoriteBarber) => {
    setFavorites(prev => {
      const exists = prev.find(f => f.id === barber.id);
      if (exists) return prev.filter(f => f.id !== barber.id);
      return [...prev, barber];
    });
  }, []);

  const isFavorite = useCallback((id: string) => {
    return favorites.some(f => f.id === id);
  }, [favorites]);

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}
