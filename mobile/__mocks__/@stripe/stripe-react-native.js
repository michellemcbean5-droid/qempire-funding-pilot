module.exports = {
  useStripe: jest.fn(() => ({
    loading: false,
  })),
  initPaymentSheet: jest.fn(() => Promise.resolve({ error: null })),
  presentPaymentSheet: jest.fn(() => Promise.resolve({ error: null, paymentOption: null })),
  confirmPaymentSheetPayment: jest.fn(() => Promise.resolve({ error: null })),
  StripeProvider: ({ children }: { children: any }) => children,
};
