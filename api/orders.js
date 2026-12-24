// POST /api/orders: records an order in Owner-portal.
// The ingest secret stays on the server, and only a signed-in shopper can order.
export default async function handler(req, res) {
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;
    const portalUrl = process.env.OWNER_PORTAL_URL ?? "https://owner-portal-ten.vercel.app";
    const secret = process.env.INGEST_SECRET;
    const storeId = process.env.STORE_ID ?? process.env.VITE_STORE_ID;

    if (!supabaseUrl || !supabaseAnonKey || !secret || !storeId) {
        console.error("orders: missing INGEST_SECRET, STORE_ID or Supabase env vars");
        return res.status(500).json({ error: "Orders are not configured" });
    }

    const token = (req.headers.authorization ?? "").replace(/^Bearer /, "");
    if (!token) return res.status(401).json({ error: "Please sign in again" });

    try {
        const auth = await fetch(`${supabaseUrl}/auth/v1/user`, {
            headers: { apikey: supabaseAnonKey, Authorization: `Bearer ${token}` },
        });
        if (!auth.ok) return res.status(401).json({ error: "Please sign in again" });
        const user = await auth.json();

        const { orderNumber, total, customerName, address, phone, items } = req.body ?? {};
        if (!orderNumber || !(Number(total) > 0) || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: "Invalid order" });
        }

        const upstream = await fetch(`${portalUrl}/api/ingest`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-ingest-secret": secret },
            body: JSON.stringify({
                type: "ORDER_CREATED",
                storeId,
                // The email comes from the verified session, never from the request
                data: { orderNumber, total: Number(total), customerName, customerEmail: user.email, address, phone, items },
            }),
        });
        if (!upstream.ok) {
            console.error("orders: portal answered", upstream.status);
            return res.status(502).json({ error: "Could not place the order" });
        }
        return res.status(201).json({ ok: true });
    } catch (err) {
        console.error("orders:", err);
        return res.status(502).json({ error: "Could not place the order" });
    }
}
