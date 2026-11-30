// Public configuration. Paste only public Payment Link URLs, never keys or download links.
window.SHERLOCK_STORE = {
  mode: 'preview', // Use 'test' for Stripe test links or 'live' on the commercial host.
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
      description: 'Practical chapters on movement breaks, desk setup, food, sleep and recovery, with a four-week action plan and printable trackers.',
      sample: 'preview.html',
      offers: {
        // Example amounts in major units. Replace with your Stripe Price amounts.
        DE: { amount: 9.90, testUrl: '', liveUrl: '' },
        US: { amount: 11.00, testUrl: '', liveUrl: '' },
        IN: { amount: 399, testUrl: '', liveUrl: '' },
      },
    },
  ],
};
