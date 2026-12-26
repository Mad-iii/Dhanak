import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

// Saved pieces, kept in this browser. No sign-in needed.
const KEY = 'dhanak_wishlist';

interface WishlistContextType {
    saved: string[];
    toggle: (productId: string) => void;
}

const read = (): string[] => {
    try {
        const ids = JSON.parse(localStorage.getItem(KEY) ?? '[]');
        return Array.isArray(ids) ? ids.filter(id => typeof id === 'string') : [];
    } catch {
        return [];
    }
};

const WishlistContext = createContext<WishlistContextType>({ saved: [], toggle: () => {} });

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [saved, setSaved] = useState<string[]>(read);

    useEffect(() => {
        try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* storage is off */ }
    }, [saved]);

    // keep two open tabs in step
    useEffect(() => {
        const other = (e: StorageEvent) => { if (e.key === KEY) setSaved(read()); };
        window.addEventListener('storage', other);
        return () => window.removeEventListener('storage', other);
    }, []);

    const toggle = useCallback((id: string) => {
        setSaved(now => (now.includes(id) ? now.filter(x => x !== id) : [...now, id]));
    }, []);

    return <WishlistContext.Provider value={{ saved, toggle }}>{children}</WishlistContext.Provider>;
};

export const useWishlist = () => useContext(WishlistContext);
