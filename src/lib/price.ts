/** Flat delivery price, added at checkout */
export const DELIVERY = 300;

/** 15000 or "15,000" -> "PKR 15,000" */
export const pkr = (price: number | string) =>
    `PKR ${Number(String(price).replace(/,/g, '')).toLocaleString('en-US')}`;
