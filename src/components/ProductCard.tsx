import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Info, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { pkr } from '../lib/price';
import { Product } from '../types';

interface ProductCardProps {
    product: Product;
    className?: string;
    onQuickView?: (product: Product) => void;
}

/** One piece with its name, price, heart and bag button. Used wherever pieces are listed. */
export const ProductCard: React.FC<ProductCardProps> = ({ product: p, className = '', onQuickView }) => {
    const { addToCart } = useCart();
    const { saved, toggle } = useWishlist();
    const isSaved = saved.includes(p.id);

    return (
        <div
            className={`${className} group flex flex-col border-2 md:border-4 border-brand-black bg-white shadow-[5px_5px_0px_#1A0A00] md:shadow-[10px_10px_0px_#1A0A00] hover:shadow-[5px_5px_0px_#FF0080] md:hover:shadow-[10px_10px_0px_#FF0080] transition-shadow duration-300`}
        >
            <div className="relative aspect-[4/5] overflow-hidden border-b-2 md:border-b-4 border-brand-black">
                <Link to={`/product/${p.id}`} className="block h-full">
                    <img
                        src={p.img}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        onError={(e) => { (e.target as HTMLImageElement).src = "https://placehold.co/800x1200/FF0080/FFFFFF?text=JEWELRY+PRODUCT"; }}
                    />
                    {p.gallery && p.gallery.length > 1 && (
                        <img
                            src={p.gallery[1]}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                        />
                    )}
                </Link>
                <div className={`absolute top-2.5 left-1.5 sm:left-2 md:top-4 md:left-4 pointer-events-none ${p.color} ${p.color === 'bg-brand-yellow' ? 'text-brand-black' : 'text-white'} px-1.5 md:px-3 py-0.5 md:py-1 text-[11px] font-black uppercase tracking-tight sm:tracking-wider border border-brand-black`}>
                    {p.tag || "Heritage"}
                </div>
                <button
                    onClick={() => toggle(p.id)}
                    aria-pressed={isSaved}
                    aria-label={isSaved ? `Take ${p.name} off your wishlist` : `Save ${p.name} to your wishlist`}
                    className="absolute top-1 right-1 md:top-3 md:right-3 p-1.5 active:scale-90 transition-transform"
                >
                    <span className="block bg-white border-2 border-brand-black p-1.5 md:p-2">
                        <Heart className={`w-4 h-4 ${isSaved ? 'fill-brand-magenta text-brand-magenta' : ''}`} />
                    </span>
                </button>
                {onQuickView && (
                    <button
                        onClick={() => onQuickView(p)}
                        className="hidden md:flex absolute bottom-4 left-4 bg-white text-brand-black border-2 border-brand-black px-3 py-2 text-[11px] font-black uppercase tracking-wider opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all hover:bg-brand-black hover:text-white items-center gap-2"
                    >
                        Quick View <Info className="w-3 h-3" />
                    </button>
                )}
            </div>
            <div className="flex-grow flex flex-col p-2.5 sm:p-3 md:p-4 bg-brand-ivory">
                <Link to={`/product/${p.id}`} className="block mb-3">
                    <h4 className="text-base sm:text-xl md:text-2xl leading-tight font-display font-black uppercase italic group-hover:text-brand-magenta transition-colors">{p.name}</h4>
                </Link>
                <div className="mt-auto flex items-center justify-between gap-2">
                    <p className="text-[13px] sm:text-sm md:text-lg font-mono font-black italic bg-brand-yellow px-1 md:px-2 py-0.5 border border-brand-black whitespace-nowrap">{pkr(p.price)}</p>
                    <button
                        onClick={() => addToCart(p)}
                        className="bg-white border-2 border-brand-black p-1.5 sm:p-2 md:p-2.5 hover:bg-brand-magenta hover:text-white transition-colors shrink-0 active:scale-90"
                        title="Add to bag"
                        aria-label={`Add ${p.name} to bag`}
                    >
                        <ShoppingBag className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};
