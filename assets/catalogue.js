(() => {
  async function getVisitorCountry(geo, markets) {
    try {
      const response = await fetch(geo.endpoint, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(geo.timeoutMs),
      });

      if (!response.ok) {
        throw new Error('Country lookup unavailable');
      }

      const data = await response.json();
      const code = typeof data.country_code === 'string'
        ? data.country_code.toUpperCase()
        : '';

      return Object.hasOwn(markets, code)
        ? code
        : geo.fallbackCountry;
    } catch {
      return geo.fallbackCountry;
    }
  }

  function getStripeLink(offer, mode) {
    if (mode === 'preview') return '';

    const value = mode === 'test'
      ? offer.testUrl
      : offer.liveUrl;

    if (typeof value !== 'string') return '';

    const pattern = mode === 'test'
      ? /^https:\/\/buy\.stripe\.com\/test_[A-Za-z0-9]+$/
      : /^https:\/\/buy\.stripe\.com\/(?!test_)[A-Za-z0-9]+$/;

    return pattern.test(value) ? value : '';
  }

  async function renderBookPage() {
    const config = window.SHERLOCK_STORE;
    const purchase = document.querySelector('[data-book-purchase]');
    const bookId = document.body.dataset.bookId;

    if (!config || !purchase || !bookId) return;

    const book = config.books.find(item => item.id === bookId);
    if (!book) return;

    const status = purchase.querySelector('[role="status"]');
    if (!status) return;

    const isGitHubPages = /(?:^|\.)github\.io$/i.test(location.hostname);
    const mode = !isGitHubPages && ['test', 'live'].includes(config.mode)
      ? config.mode
      : 'preview';

    const description = document.querySelector('[data-book-description]');
    if (description) {
      description.textContent = book.description;
    }

    const country = await getVisitorCountry(config.geo, config.markets);
    const market = config.markets[country];
    const offer = book.offers[country];

    if (!offer) {
      status.textContent =
        `This title is not currently available for purchase in ${market.name}.`;
      return;
    }

    const price = Number.isFinite(offer.amount) && offer.amount > 0
      ? new Intl.NumberFormat(market.locale, {
          style: 'currency',
          currency: market.currency,
        }).format(offer.amount)
      : '';

    const checkoutUrl = getStripeLink(offer, mode);

    if (!price || !checkoutUrl) {
      status.textContent = mode === 'preview'
        ? `Example price · ${price} (${market.currency}). Checkout is closed on this preview.`
        : `Checkout is unavailable for ${market.name}.`;
      return;
    }

    status.textContent = mode === 'test'
      ? `Test checkout · ${price} (${market.currency}). Use Stripe test details only.`
      : `Listed price · ${price} (${market.currency}). Stripe shows any conversion, applicable tax and final total.`;

    const checkout = document.createElement('a');
    checkout.className = 'button primary checkout';
    checkout.textContent = mode === 'test'
      ? 'Open Stripe test checkout'
      : 'Continue to Stripe';
    checkout.href = checkoutUrl;
    checkout.rel = 'noopener noreferrer';
    checkout.referrerPolicy = 'no-referrer';

    purchase.append(checkout);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderBookPage);
  } else {
    renderBookPage();
  }
})();