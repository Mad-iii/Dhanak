import { Product, PortalProduct } from '../types';
import { supabase } from '../lib/supabase';
import { lookOf } from '../lib/looks';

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
        const look = lookOf(p);
        const gallery: string[] = look.gallery.length
            ? look.gallery
            : ['https://placehold.co/800x1200/1A0A00/FFE600?text=DHANAK'];

        return {
            id: p.id,
            name: p.name,
            price: p.price,                          // keep as number — types.ts now uses number
            img: gallery[0],                         // main image is always first in gallery
            images: gallery,
            gallery,
            color: look.color ?? categoryColor(p.category),
            tag: p.category || 'Heritage',
            category: p.category ?? 'Accessories',
            description: look.description,
            materials: look.materials,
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

// "Rainbow Mail": keeps the address with the shop's customers in Owner-portal.
// Only the email is sent, so a customer who is already there keeps their name.
export async function joinMail(email: string): Promise<void> {
    const res = await fetch(`${PORTAL_URL}/api/auth/customers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), storeSlug: STORE_SLUG }),
    });
    if (!res.ok) throw new Error('Could not save the email');
}
