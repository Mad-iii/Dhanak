import React, { useCallback, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useNavigate } from 'react-router-dom';
import CircularGallery from './CircularGallery';
import { ProductCard } from './ProductCard';
import { pkr } from '../lib/price';
import { Product } from '../types';

const phone = window.matchMedia('(max-width: 767px)');
const watch = (changed: () => void) => {
    phone.addEventListener('change', changed);
    return () => phone.removeEventListener('change', changed);
};

/**
 * Phones: the same curve as the wide row, but made of real cards that swipe with the finger.
 * The middle card stands straight; the ones beside it lean away and sit lower, following the scroll.
 * It has no end: the pieces are laid out three times, and whenever the row rests outside the middle set
 * it is moved by exactly one set, which looks the same.
 */
const SwipeRow = ({ products }: { products: Product[] }) => {
    const row = useRef<HTMLDivElement>(null);
    const frame = useRef(0);
    const rest = useRef(0);
    const held = useRef(false);
    const [at, setAt] = useState(0);
    const count = products.length, loops = count > 2;

    const step = () => {
        const cards = row.current?.children;
        return cards && cards.length > 1 ? cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left : 0;
    };

    const bend = useCallback(() => {
        frame.current = 0;
        const el = row.current, wide = step();
        if (!el || !wide) return;
        const now = el.scrollLeft / wide;
        // each card is held by a wrapper: snapping measures the wrapper, only the card inside turns
        [...el.children].forEach((holder, i) => {
            const away = Math.max(-2, Math.min(2, i - now));
            (holder.firstElementChild as HTMLElement).style.transform = `translateY(${away * away * 26}px) rotate(${away * 7}deg)`;
        });
        setAt(count ? Math.round(now) % count : 0);
    }, [count]);

    const recentre = useCallback(() => {
        const el = row.current, set = step() * count;
        if (!el || !loops || !set) return;
        const now = Math.round(el.scrollLeft / step());
        if (now >= count && now < 2 * count) return;
        el.scrollLeft += now < count ? set : -set;
        bend();
    }, [count, loops, bend]);

    const settle = () => {
        clearTimeout(rest.current);
        rest.current = window.setTimeout(() => { if (!held.current) recentre(); }, 140);
    };
    const onScroll = () => {
        if (!frame.current) frame.current = requestAnimationFrame(bend);
        settle();
    };

    // the shorter way round, like the wide row
    const show = (i: number) => {
        const el = row.current!, now = Math.round(el.scrollLeft / step());
        let by = i - (now % count);
        if (loops && by > count / 2) by -= count;
        if (loops && by < -count / 2) by += count;
        el.scrollTo({ left: (now + by) * step(), behavior: 'smooth' });
    };

    useLayoutEffect(() => {
        if (loops) row.current!.scrollLeft = count * step();
        bend();
        window.addEventListener('resize', bend);
        return () => {
            window.removeEventListener('resize', bend);
            clearTimeout(rest.current);
            cancelAnimationFrame(frame.current);
            frame.current = 0;
        };
    }, [products, count, loops, bend]);

    return (
        <div>
            <div
                ref={row}
                onScroll={onScroll}
                onTouchStart={() => { held.current = true; recentre(); }}
                onTouchEnd={() => { held.current = false; settle(); }}
                onTouchCancel={() => { held.current = false; settle(); }}
                className="relative flex gap-4 overflow-x-auto overflow-y-hidden snap-x snap-mandatory no-scrollbar px-[20vw] pt-4 pb-14 overscroll-x-contain"
            >
                {(loops ? [0, 1, 2] : [1]).flatMap(set => products.map(p => (
                    <div key={`${set}-${p.id}`} aria-hidden={set !== 1} className="w-[60vw] shrink-0 snap-center">
                        <div className="h-full will-change-transform">
                            <ProductCard product={p} className="h-full" />
                        </div>
                    </div>
                )))}
            </div>
            <div className="relative z-10 w-fit mx-auto flex justify-center -mt-5" role="group" aria-label="Choose a piece">
                {products.map((p, i) => (
                    <button
                        key={p.id}
                        onClick={() => show(i)}
                        aria-label={`Show ${p.name}`}
                        aria-current={i === at}
                        className="px-1 py-3"
                    >
                        <span className={`block h-2 border border-brand-black transition-all duration-300 ${i === at ? 'w-8 bg-brand-magenta' : 'w-3 bg-white'}`} />
                    </button>
                ))}
            </div>
        </div>
    );
};

export const PieceRow = ({ products, bend = 2, className = '' }: { products: Product[]; bend?: number; className?: string }) => {
    const navigate = useNavigate();
    const onPhone = useSyncExternalStore(watch, () => phone.matches);
    const items = useMemo(() => products.map(p => ({ image: p.img, text: `${p.name} • ${pkr(p.price)}`, id: p.id })), [products]);
    const open = useCallback((id: string) => navigate(`/product/${id}`), [navigate]);

    return (
        <div className={`mx-[calc(50%-50vw)] ${onPhone ? '' : className}`}>
            {onPhone ? <SwipeRow products={products} /> : <CircularGallery items={items} bend={bend} onItemClick={open} />}
        </div>
    );
};
