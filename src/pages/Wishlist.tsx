import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BackgroundOverlay } from '../components/Layout';
import { ProductCard } from '../components/ProductCard';
import { useProducts } from '../context/ProductsContext';
import { useWishlist } from '../context/WishlistContext';

export const Wishlist = () => {
    const { products, loading } = useProducts();
    const { saved } = useWishlist();
    const pieces = saved.flatMap(id => products.filter(p => p.id === id));

    return (
        <div className="min-h-[70vh] bg-brand-ivory relative overflow-hidden pb-16 md:pb-24">
            <BackgroundOverlay />
            <div className="container mx-auto px-4 sm:px-6 py-6 md:py-8 relative z-10">
                <h2 className="text-5xl md:text-8xl font-palmor font-black text-brand-black leading-none mb-8 md:mb-12 italic tracking-tighter">Your Wishlist.</h2>
                {pieces.length > 0 ? (
                    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-6 md:gap-x-8 md:gap-y-12">
                        {pieces.map(p => <ProductCard key={p.id} product={p} />)}
                    </div>
                ) : (
                    <div className="text-center py-12 md:py-20">
                        <p className="text-lg md:text-xl font-bold mb-10 opacity-70">{loading ? 'Loading...' : 'Tap the heart on any piece to keep it here.'}</p>
                        {!loading && (
                            <Link to="/shop" className="inline-flex items-center gap-4 bg-brand-black text-white px-8 md:px-12 py-5 text-sm font-black uppercase tracking-wider md:tracking-[0.3em] shadow-[8px_8px_0px_#FF0080] hover:-translate-y-1 hover:shadow-none transition-all">
                                Explore Collection <ArrowRight className="w-5 h-5" />
                            </Link>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
