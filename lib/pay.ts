// Payment methods: Bit (pay in advance to the phone number), card (only when a payment page link is set), or pay at pickup.
export const PAY_LABEL: Record<string, string> = { bit: "תשלום מראש בביט", card: "תשלום באשראי", on_pickup: "תשלום באיסוף" };
export const payLabel = (m: string) => PAY_LABEL[m] || PAY_LABEL.on_pickup;
