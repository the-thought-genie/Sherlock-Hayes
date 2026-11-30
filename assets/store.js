(() => {
  function validStripeLink(value, mode) {
    if (typeof value !== 'string') return '';

    const pattern = mode === 'test'
      ? /^https:\/\/buy\.stripe\.com\/test_[A-Za-z0-9]+$/
      : /^https:\/\/buy\.stripe\.com\/(?!test_)[A-Za-z0-9]+$/;

    return pattern.test(value) ? value : '';
  }

  function makeElement(tag, className, text) {
    const item = document.createElement(tag);

    if (className) item.className = className;
    if (text) item.textContent = text;

    return item;
  }

  async function detectCountry(geo, markets) {
    try {
      const response = await fetch(geo.endpoint, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(geo.timeoutMs),
      });

      if (!response.ok) throw new Error('Location lookup unavailable');

      const data = await response.json();
      const code = typeof data.country_code === 'string'
        ? data.country_code.toUpperCase()
        : '';

      return Object.hasOwn(markets, code) ? code : geo.fallbackCountry;
    } catch {
      return geo.fallbackCountry;
    }
  }

  function makeBookCard(book, markets, mode, country, geolocationReady) {
    const article = makeElement('article', 'product book-card');

    const artwork = makeElement('a', 'card-art-link');
    artwork.href = book.path;
    artwork.setAttribute('aria-label', `View ${book.title}`);

    const art = makeElement('div', 'card-art');
    art.style.backgroundImage =
      `linear-gradient(180deg, #10241c2b, #10241c38), url("${book.cover}")`;
    art.setAttribute('aria-hidden', 'true');
    artwork.append(art);

    const details = makeElement('div', 'card-details');
    details.append(
      makeElement('span', 'product-format', book.format),
      makeElement('h3', '', book.title),
      makeElement('p', 'card-description', book.description),
    );

    const actions = makeElement('div', 'card-actions');

    const detailsLink = makeElement('a', 'button secondary', 'Explore the book');
    detailsLink.href = book.path;
    actions.append(detailsLink);

    const sampleLink = makeElement('a', 'text-link', 'Read a sample');
    sampleLink.href = book.sample;
    actions.append(sampleLink);

    const purchase = makeElement('div', 'purchase');
    const status = makeElement('p', 'purchase-status');
    status.setAttribute('role', 'status');
    purchase.append(status);

    const offer = Object.hasOwn(book.offers, country)
      ? book.offers[country]
      : null;

    if (!geolocationReady) {
      status.textContent = 'Detecting your region…';
    } else if (!offer) {
      status.textContent =
        'This title is not currently available for purchase in your region.';
    } else {
      const market = markets[country];
      const price = Number.isFinite(offer.amount) && offer.amount > 0
        ? new Intl.NumberFormat(market.locale, {
            style: 'currency',
            currency: market.currency,
          }).format(offer.amount)
        : '';

      const checkoutUrl = mode === 'preview'
        ? ''
        : validStripeLink(
            mode === 'test' ? offer.testUrl : offer.liveUrl,
            mode,
          );

      if (!price || !checkoutUrl) {
        status.textContent = mode === 'preview'
          ? `Example price · ${price} (${market.currency}). Checkout is closed on this preview.`
          : `Checkout is unavailable for ${market.name}.`;
      } else {
        status.textContent = mode === 'test'
          ? `Test checkout · ${price} (${market.currency}). Use Stripe test details only.`
          : `Listed price · ${price} (${market.currency}). Stripe shows any conversion, applicable tax and final total.`;

        const checkout = makeElement(
          'a',
          'button primary checkout',
          mode === 'test' ? 'Open Stripe test checkout' : 'Continue to Stripe',
        );

        checkout.href = checkoutUrl;
        checkout.rel = 'noopener noreferrer';
        checkout.referrerPolicy = 'no-referrer';
        purchase.append(checkout);
      }
    }

    article.append(artwork, details, actions, purchase);
    return article;
  }

  async function startStore() {
    const catalogue = document.querySelector('[data-catalogue]');
    const config = window.SHERLOCK_STORE;

    if (!catalogue || !config?.books?.length) return;

    // Keep GitHub Pages in preview mode.
    const isGitHubPages = /(?:^|\.)github\.io$/i.test(location.hostname);
    const mode = !isGitHubPages && ['test', 'live'].includes(config.mode)
      ? config.mode
      : 'preview';

    const geo = config.geo || {};
    let country = geo.fallbackCountry || 'DE';
    let geolocationReady = !geo.enabled;

    function renderBooks() {
      catalogue.replaceChildren(
        ...config.books.map(book =>
          makeBookCard(book, config.markets, mode, country, geolocationReady),
        ),
      );
    }

    renderBooks();

    if (geo.enabled) {
      country = await detectCountry(geo, config.markets);
      geolocationReady = true;
      renderBooks();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startStore);
  } else {
    startStore();
  }
})();