const makeId = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`.toUpperCase();

export const getCardBrand = (digits) => {
  if (/^4/.test(digits)) return 'Visa';
  if (/^5[1-5]/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Demo Card';
};

export const createOrder = ({ items, customer, totals }) => ({
  id: makeId('ORD'),
  status: 'pending',
  createdAt: new Date().toISOString(),
  customerEmail: customer.email,
  customerName: customer.name,
  items: items.map((item) => ({
    id: item.id,
    title: item.title,
    platform: item.platform,
    image: item.image,
    price: item.newPrice,
    discount: item.discount,
  })),
  subtotal: totals.subtotal,
  taxes: totals.taxes,
  total: totals.total,
});

export const createPaymentIntent = ({ order, cardDigits }) => {
  const last4 = cardDigits.slice(-4);
  return {
    id: makeId('PI'),
    orderId: order.id,
    status: 'processing',
    amount: order.total,
    currency: 'USD',
    brand: getCardBrand(cardDigits),
    last4,
    createdAt: new Date().toISOString(),
  };
};

export const confirmPayment = ({ order, paymentIntent }) => {
  const failed = paymentIntent.last4 === '0000';
  return {
    order: {
      ...order,
      status: failed ? 'failed' : 'paid',
      paidAt: failed ? null : new Date().toISOString(),
    },
    payment: {
      ...paymentIntent,
      id: paymentIntent.id,
      status: failed ? 'failed' : 'paid',
      transactionId: failed ? null : makeId('TXN'),
      failureReason: failed ? 'Demo card ending 0000 triggers a failed payment path.' : '',
    },
  };
};
