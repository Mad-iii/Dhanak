import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BackgroundOverlay, PaisleyMotif, MirrorWork, DhanakMandala } from '../components/Layout';
import { fetchProducts } from '../services/portal';
import { Product } from '../types';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { ProductCard } from '../components/ProductCard';
import { pkr } from '../lib/price';
import { useAuth } from '../context/AuthContext';

export const Shop = () => {
    const { addToCart } = useCart();
    const { user } = useAuth();

    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [selectedColor, setSelectedColor] = useState<string | null>(null);
    const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const handleAddToCart = (product: Product) => {
        addToCart(product);
    };

    useEffect(() => {
        fetchProducts()
            .then(setProducts)
            .catch((err) => console.error('fetchProducts failed:', err))
            .finally(() => setLoading(false));
    }, []);

    const categories = Array.from(new Set(products.map(p => p.category)));
    const colorMap: Record<string, string> = {
        'bg-brand-magenta': 'Magenta',
        'bg-brand-turquoise': 'Turquoise',
        'bg-brand-coral': 'Coral',
        'bg-brand-yellow': 'Gold'
    };
    const colors = Array.from(new Set(products.map(p => p.color).filter((c): c is string => typeof c === 'string')));
    const filteredProducts = products.filter(p => {
        const categoryMatch = !selectedCategory || p.category === selectedCategory;
        const colorMatch = !selectedColor || p.color === selectedColor;
        return categoryMatch && colorMatch;
    });

    if (loading) return (
        <div className="min-h-screen bg-brand-ivory flex items-center justify-center">
            <p className="font-display text-4xl italic animate-pulse">Loading the Palette...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-brand-ivory relative overflow-hidden pb-16 md:pb-24">
            <BackgroundOverlay />
            <div className="container mx-auto px-4 sm:px-6 py-6 md:py-8 relative z-10">
                <div className="absolute top-0 right-0 -mr-20 -mt-20 opacity-10 rotate-45 scale-150">
                    <PaisleyMotif className="w-64 h-64 text-brand-magenta" />
                </div>
                <div className="absolute top-1/2 left-0 -ml-32 opacity-5 -rotate-12 translate-y-40">
                    <MirrorWork className="w-80 h-80 text-brand-black" />
                </div>

                <div className="mb-6 md:mb-8">
                    <h2 className="text-5xl md:text-8xl font-palmor font-black text-brand-black leading-none mb-4 md:mb-5 italic tracking-tighter uppercase">The Palette.</h2>
                    <div className="w-full h-2 md:h-3 bg-brand-magenta relative overflow-hidden">
                        <div className="absolute inset-0 bg-linear-to-r from-brand-magenta via-brand-yellow to-brand-turquoise animate-shimmer scale-150" />
                    </div>
                </div>

                {/* Filters */}
                <div className="mb-6 md:mb-8 flex flex-col lg:flex-row gap-3 md:gap-6 items-start lg:items-end justify-between border-b-4 border-brand-black pb-4 md:pb-6">
                    <div className="flex flex-col xl:flex-row gap-3 md:gap-5 xl:gap-10 w-full xl:justify-between">
                        <div className="space-y-2 w-full xl:w-auto">
                            <label className="text-[12px] font-black uppercase tracking-[0.3em] text-brand-black/60 block">Category</label>
                            <div className="flex overflow-x-auto gap-2 pb-1 no-scrollbar md:flex-wrap">
                                <button
                                    onClick={() => setSelectedCategory(null)}
                                    className={`px-3.5 py-2 text-[12px] font-black uppercase tracking-wider border-2 transition-all whitespace-nowrap ${!selectedCategory ? 'bg-brand-black text-white border-brand-black' : 'border-brand-black/10 hover:border-brand-black'}`}
                                >
                                    All
                                </button>
                                {categories.map(cat => (
                                    <button
                                        key={cat}
                                        onClick={() => setSelectedCategory(cat)}
                                        className={`px-3.5 py-2 text-[12px] font-black uppercase tracking-wider border-2 transition-all whitespace-nowrap ${selectedCategory === cat ? 'bg-brand-magenta text-white border-brand-magenta' : 'border-brand-black/10 hover:border-brand-black'}`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2 w-full xl:w-auto">
                            <label className="text-[12px] font-black uppercase tracking-[0.3em] text-brand-black/60 block">Aesthetic Tone</label>
                            <div className="flex overflow-x-auto gap-2 pb-1 no-scrollbar md:flex-wrap">
                                <button
                                    onClick={() => setSelectedColor(null)}
                                    className={`px-3.5 py-2 text-[12px] font-black uppercase tracking-wider border-2 transition-all whitespace-nowrap ${!selectedColor ? 'bg-brand-black text-white border-brand-black' : 'border-brand-black/10 hover:border-brand-black'}`}
                                >
                                    Any
                                </button>
                                {colors.map((colorClass: string) => (<button
                                    key={colorClass}
                                    onClick={() => setSelectedColor(colorClass)}
                                    className={`group flex items-center gap-2 px-3 py-2 border-2 transition-all whitespace-nowrap ${selectedColor === colorClass ? 'border-brand-black bg-brand-black text-white' : 'border-brand-black/10 hover:border-brand-black'}`}
                                >
                                    <span className={`w-3 h-3 rounded-full border border-white/20 ${colorClass}`} />
                                    <span className="text-[12px] font-black uppercase tracking-wider">{colorMap[colorClass] || 'Tone'}</span>
                                </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {(selectedCategory || selectedColor) && (
                        <button
                            onClick={() => { setSelectedCategory(null); setSelectedColor(null); }}
                            className="flex items-center gap-2 text-[12px] font-black uppercase tracking-widest text-brand-magenta hover:underline decoration-2 underline-offset-4"
                        >
                            <X className="w-3 h-3" /> Clear Soul Filters
                        </button>
                    )}
                </div>

                {/* Product Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-6 md:gap-x-8 md:gap-y-12">
                    {filteredProducts.length > 0 ? (
                        filteredProducts.map((p, i) => (
                            <motion.div
                                key={p.id}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.06 }}
                                className="flex"
                            >
                                <ProductCard product={p} className="w-full" onQuickView={setQuickViewProduct} />
                            </motion.div>
                        ))
                    ) : (
                        <div className="col-span-full py-32 text-center border-4 border-dashed border-brand-black">
                            <p className="font-display text-4xl mb-4 italic opacity-40">The rainbow hasn't faded, it's just shifted.</p>
                            <button
                                onClick={() => { setSelectedCategory(null); setSelectedColor(null); }}
                                className="text-[12px] font-black uppercase tracking-widest text-brand-magenta hover:underline decoration-2"
                            >
                                Reset Filters to see the spectrum
                            </button>
                        </div>
                    )}
                </div>

                {/* Quick View Modal */}
                <AnimatePresence>
                    {quickViewProduct && (
                        <QuickViewModal
                            product={quickViewProduct}
                            onClose={() => setQuickViewProduct(null)}
                            onAdd={() => { handleAddToCart(quickViewProduct); setQuickViewProduct(null); }}
                        />
                    )}
                </AnimatePresence>

                {/* Auth Modal */}
                <AnimatePresence>
                </AnimatePresence>
            </div>
        </div>
    );
};

const QuickViewModal = ({ product, onClose, onAdd }: { product: Product; onClose: () => void; onAdd: () => void }) => {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-brand-black/60 backdrop-blur-md"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-brand-ivory w-full max-w-5xl max-h-[90vh] border-4 border-brand-black shadow-[20px_20px_0px_rgba(0,0,0,1)] overflow-hidden relative flex flex-col md:flex-row"
                onClick={e => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-50 bg-brand-black text-white p-2 border-2 border-brand-black shadow-[4px_4px_0px_#FF0080] active:shadow-none active:translate-x-1 active:translate-y-1 transition-all"
                >
                    <X className="w-6 h-6" />
                </button>

                <div className="w-full md:w-1/2 aspect-square md:aspect-auto border-b-4 md:border-b-0 md:border-r-4 border-brand-black relative bg-white">
                    <img
                        src={product.img}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).src = "https://placehold.co/800x1000/FF0080/FFFFFF?text=JEWELRY+PIECE"; }}
                    />
                    <div className="absolute bottom-6 left-6">
                        <DhanakMandala className="w-20 h-20 text-brand-magenta/20 animate-spin-slow" />
                    </div>
                </div>

                <div className="w-full md:w-1/2 p-8 md:p-12 overflow-y-auto no-scrollbar bg-brand-ivory flex flex-col">
                    <div className="mb-8">
                        <span className={`inline-block px-4 py-1 text-[12px] font-black uppercase tracking-widest border border-brand-black mb-4 ${product.color} ${product.color === 'bg-brand-yellow' ? 'text-brand-black' : 'text-white'}`}>
                            {product.category} • {product.tag || 'Heritage'}
                        </span>
                        <h2 className="text-4xl md:text-5xl font-display font-black uppercase italic tracking-tighter text-brand-black leading-tight mb-4">
                            {product.name}
                        </h2>
                        <div className="flex items-center gap-4">
                            <span className="text-2xl md:text-3xl font-mono font-black italic bg-brand-yellow px-4 border-2 border-brand-black">
                                {pkr(product.price)}
                            </span>
                        </div>
                    </div>

                    <div className="space-y-8 flex-grow">
                        <div>
                            <h4 className="text-[12px] font-black uppercase tracking-[0.3em] text-brand-black/60 mb-4 flex items-center gap-2">
                                <div className="w-8 h-[2px] bg-brand-turquoise" /> The Tale
                            </h4>
                            <p className="text-sm font-medium leading-relaxed opacity-70 italic">
                                "{product.description}"
                            </p>
                        </div>
                        <div>
                            <h4 className="text-[12px] font-black uppercase tracking-[0.3em] text-brand-black/60 mb-4 flex items-center gap-2">
                                <div className="w-8 h-[2px] bg-brand-coral" /> Essence
                            </h4>
                            <p className="text-[12px] font-bold uppercase tracking-widest opacity-60">
                                {product.materials}
                            </p>
                        </div>
                    </div>

                    <div className="mt-12 flex flex-col gap-4">
                        <button
                            onClick={onAdd}
                            className="group relative w-full bg-brand-black text-brand-ivory py-6 border-2 border-brand-black shadow-[8px_8px_0px_#00C2C7] active:shadow-none active:translate-x-1 active:translate-y-1 transition-all overflow-hidden"
                        >
                            <span className="relative z-10 font-black uppercase tracking-[0.3em] flex items-center justify-center gap-4">
                                Add to Bag <ShoppingBag className="w-5 h-5 transition-transform group-hover:rotate-12" />
                            </span>
                            <div className="absolute inset-0 bg-brand-turquoise translate-y-full group-hover:translate-y-0 transition-transform duration-500 rounded-full scale-150 blur-2xl opacity-20" />
                        </button>

                        <Link
                            to={`/product/${product.id}`}
                            onClick={onClose}
                            className="text-center text-[12px] font-black uppercase tracking-widest hover:text-brand-magenta transition-colors flex items-center justify-center gap-2"
                        >
                            See Full Details <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};