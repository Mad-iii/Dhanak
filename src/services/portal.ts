import { Product, PortalProduct } from '../types';
import { supabase } from '../lib/supabase';

const PORTAL_URL = import.meta.env.VITE_PORTAL_URL;
const STORE_SLUG = import.meta.env.VITE_STORE_SLUG;

export async function fetchProducts(): Promise<Product[]> {
    console.log('Fetching from:', `${PORTAL_URL}/api/public/products?store=${STORE_SLUG}`);
    const res = await fetch(`${PORTAL_URL}/api/public/products?store=${STORE_SLUG}`);
    console.log('Response status:', res.status);
    if (!res.ok) throw new Error('Failed to fetch products');
    const data: PortalProduct[] = await res.json();
    console.log('Products received:', data);
    return data.map((p) => {
        // Build gallery: prefer images array, fall back to single img
        const gallery: string[] = p.images?.length
            ? p.images
            : p.img
                ? [p.img]
                : ['https://placehold.co/800x1200/1A0A00/FFE600?text=DHANAK'];

        return {
            id: p.id,
            name: p.name,
            price: p.price,                          // keep as number — types.ts now uses number
            img: gallery[0],                         // main image is always first in gallery
            images: gallery,
            gallery,
            color: categoryColor(p.category),
            tag: p.category || 'Heritage',
            category: p.category ?? 'Accessories',
            description: p.description || '',
            materials: p.materials || '',
            sku: p.sku,
            stock: p.stock,
        };
    });
}

function categoryColor(category?: string): string {
    switch (category?.toLowerCase()) {
        case 'earrings': return 'bg-brand-magenta';
        case 'necklaces': return 'bg-brand-turquoise';
        case 'bangles': return 'bg-brand-yellow';
        default: return 'bg-brand-coral';
    }
}

// Goes through our own server (api/orders.js), which holds the portal secret.
// Throws when the order was not saved, so checkout never reports a false success.
export async function placeOrder(order: {
    orderNumber: string;
    total: number;
    customerName: string;
    address: string;
    phone: string;
    items: { name: string; quantity: number; price: number; productId: string | null }[];
}): Promise<void> {
    const { data: { session } } = await supabase.auth.getSession();
    const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session?.access_token ?? ''}`,
        },
        body: JSON.stringify(order),
    });
    if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? 'Could not place the order');
    }
}
