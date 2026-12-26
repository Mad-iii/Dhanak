import React, { createContext, useContext, useEffect, useState } from 'react';
import { Product } from '../types';
import { lookOf } from '../lib/looks';

interface ProductsContextType {
    products: Product[];
    loading: boolean;
}

const ProductsContext = createContext<ProductsContextType>({ products: [], loading: true });

export const ProductsProvider = ({ children }: { children: React.ReactNode }) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("https://owner-portal-ten.vercel.app/api/public/products?store=dhanak")
            .then(r => r.json())
            .then(data => {
                const normalized: Product[] = data.map((p: any) => {
                    const look = lookOf(p);
                    return {
                        ...p,
                        price: Number(p.price),
                        img: look.gallery[0] || "",
                        images: look.gallery,
                        gallery: look.gallery,
                        tag: p.category || "Heritage",
                        color: look.color ?? "bg-brand-magenta",
                        description: look.description,
                        materials: look.materials,
                    };
                });
                setProducts(normalized);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    return (
        <ProductsContext.Provider value={{ products, loading }}>
            {children}
        </ProductsContext.Provider>
    );
};

export const useProducts = () => useContext(ProductsContext);