// Shared public book catalogue and storefront settings.
// Only put public Stripe Payment Link URLs here. Never put secret keys or download links here.
window.SHERLOCK_STORE = {
  mode: 'preview', // Use 'test' for Stripe test links or 'live' on a commercial host.

  geo: {
    enabled: true,
    endpoint: 'https://ipapi.co/json/',
    timeoutMs: 3500,
    fallbackCountry: 'DE',
  },

  markets: {
    DE: { name: 'Germany', currency: 'EUR', locale: 'de-DE' },
    US: { name: 'United States', currency: 'USD', locale: 'en-US' },
    IN: { name: 'India', currency: 'INR', locale: 'en-IN' },
  },

  books: [
    {
      id: 'the-sedentary-reset',
      title: 'The Sedentary Reset',
      format: '50-page PDF eBook',
      description:
        'A practical 30-day guide to movement, workspace, daily habits and a steadier rhythm.',
      path: 'sedentary-reset.html',
      cover: 'assets/cover.jpg',
      sample: 'preview.html',
      offers: {
        // Example prices in major currency units. Replace with your Stripe Price amounts.
        DE: { amount: 9.99, testUrl: https://buy.stripe.com/aFa28q3Zcgb57rL0CQ1RC02'', liveUrl: '' },
        US: { amount: 10.99, testUrl: https://buy.stripe.com/aFa28q3Zcgb57rL0CQ1RC02'', liveUrl: '' },
        IN: { amount: 399, testUrl: https://buy.stripe.com/aFa28q3Zcgb57rL0CQ1RC02'', liveUrl: '' },
      },
    },
  ],
};