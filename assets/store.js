(() => {
  const stripeLink = (value, mode) => {
    if (typeof value !== 'string') return '';
    // Match the default Stripe host and the distinct test/live link formats.
    const pattern = mode === 'test' ? /^https:\/\/buy\.stripe\.com\/test_[A-Za-z0-9]+$/
      : /^https:\/\/buy\.stripe\.com\/(?!test_)[A-Za-z0-9]+$/;
    return pattern.test(value) ? value : '';
  };
  const node = (tag, className, content) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content) element.textContent = content;
    return element;
  };
  const renderProduct = (book, markets, mode) => {
    const article = node('article', 'product');
    const sample = node('a', 'text-link', 'Read the sample');
    sample.href = book.sample;
    article.append(node('span', 'product-format', book.format), node('h3', '', book.title), node('p', '', book.description), sample);

    const controls = node('div', 'purchase');
    const label = node('label', 'market-label', 'Billing country');
    const select = node('select');
    select.id = `market-${book.id}`;
    label.htmlFor = select.id;
    select.append(new Option('Choose a country', ''));
    for (const code of Object.keys(book.offers)) {
      if (Object.hasOwn(markets, code)) select.append(new Option(markets[code].name, code));
    }
    const status = node('p', 'purchase-status');
    status.setAttribute('role', 'status');
    const checkout = node('a', 'button primary checkout');
    checkout.referrerPolicy = 'no-referrer';
    controls.append(label, select, status, checkout);
    article.append(controls);

    const update = () => {
      checkout.hidden = true;
      checkout.removeAttribute('href');
      const code = select.value;
      const offer = Object.hasOwn(book.offers, code) ? book.offers[code] : null;
      if (!offer) {
        status.textContent = mode === 'preview' ? 'Checkout is closed. Choose a country to view an example price.'
          : 'Choose the country that matches your Stripe billing address.';
        return;
      }
      const { currency, locale } = markets[code];
      const price = Number.isFinite(offer.amount) && offer.amount > 0
        ? new Intl.NumberFormat(locale, { style: 'currency', currency }).format(offer.amount) : '';
      const url = mode === 'preview' ? '' : stripeLink(mode === 'test' ? offer.testUrl : offer.liveUrl, mode);
      if (!url || !price) {
        status.textContent = mode === 'preview' && price ? `Example price · ${price} (${currency}). Checkout is closed.`
          : 'Checkout is unavailable for this country.';
        return;
      }
      status.textContent = mode === 'test' ? `Test checkout · ${price} (${currency}). Use Stripe test details only.`
        : `Listed price · ${price} (${currency}). Stripe shows the charge currency, applicable tax and final total. We verify your billing country before email delivery.`;
      checkout.textContent = mode === 'test' ? 'Open Stripe test checkout' : 'Continue to Stripe';
      checkout.href = url;
      checkout.hidden = false;
    };
    select.addEventListener('change', update);
    update();
    return article;
  };

  const catalogue = document.querySelector('[data-catalogue]');
  const config = window.SHERLOCK_STORE;
  if (!catalogue || !config?.books?.length) return;
  // Public GitHub Pages copies stay in preview mode even if live links are configured.
  const isGitHubPages = /(?:^|\.)github\.io$/i.test(location.hostname);
  const mode = !isGitHubPages && ['test', 'live'].includes(config.mode) ? config.mode : 'preview';
  catalogue.replaceChildren(...config.books.map(book => renderProduct(book, config.markets, mode)));
})();
