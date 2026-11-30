const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const script = (name) => readFileSync(resolve(__dirname, '..', 'docs', 'assets', name), 'utf8');

class Element {
  children = [];
  events = {};
  dataset = {};
  value = '';
  append(...elements) { this.children.push(...elements); }
  replaceChildren(...elements) { this.children = elements; }
  addEventListener(name, handler) { this.events[name] = handler; }
  setAttribute(name, value) { this[name] = value; }
  removeAttribute(name) { delete this[name]; }
}

function renderStore({ hostname = 'localhost', mode = 'preview', configure = () => {} } = {}) {
  const catalogue = new Element();
  const context = vm.createContext({
    window: {},
    location: { hostname },
    document: { querySelector: () => catalogue, createElement: () => new Element() },
    Option: class { constructor(label, value) { Object.assign(this, { label, value }); } },
  });
  vm.runInContext(script('catalogue.js'), context);
  const config = context.window.SHERLOCK_STORE;
  config.mode = mode;
  configure(config);
  vm.runInContext(script('store.js'), context);
  const [, select, status, checkout] = catalogue.children[0].children.at(-1).children;
  const selectCountry = (code) => {
    select.value = code;
    select.events.change();
  };
  return { catalogue, selectCountry, status, checkout };
}

test('shipped preview labels all regional prices as examples and keeps checkout closed', () => {
  const { selectCountry, status, checkout } = renderStore();
  assert.match(status.textContent, /Checkout is closed/);
  for (const [country, currency] of [['DE', 'EUR'], ['US', 'USD'], ['IN', 'INR']]) {
    selectCountry(country);
    assert.match(status.textContent, new RegExp(`Example price.*${currency}`));
    assert.equal(checkout.hidden, true);
    assert.equal(checkout.href, undefined);
  }
});

test('test mode opens only test links and clears the prior link on country change', () => {
  const { selectCountry, status, checkout } = renderStore({
    mode: 'test',
    configure: ({ books }) => {
      books[0].offers.DE.testUrl = 'https://buy.stripe.com/test_ExampleDE';
      books[0].offers.US.testUrl = 'https://buy.stripe.com/LiveExampleUS';
    },
  });
  selectCountry('DE');
  assert.equal(checkout.href, 'https://buy.stripe.com/test_ExampleDE');
  assert.equal(checkout.hidden, false);
  assert.match(status.textContent, /Test checkout/);
  selectCountry('US');
  assert.match(status.textContent, /unavailable/);
  assert.equal(checkout.hidden, true);
  assert.equal(checkout.href, undefined);
});

test('live mode accepts the configured market link and rejects invalid and test links', () => {
  const { selectCountry, checkout, status } = renderStore({
    mode: 'live',
    configure: ({ books }) => {
      books[0].offers.DE.liveUrl = 'https://buy.stripe.com.evil.invalid/Example';
      books[0].offers.US.liveUrl = 'https://buy.stripe.com/LiveExampleUS';
      books[0].offers.IN.liveUrl = 'https://buy.stripe.com/test_ExampleIN';
    },
  });
  selectCountry('US');
  assert.equal(checkout.href, 'https://buy.stripe.com/LiveExampleUS');
  assert.match(status.textContent, /billing country before email delivery/);
  for (const country of ['DE', 'IN', '']) {
    selectCountry(country);
    assert.equal(checkout.hidden, true);
    assert.equal(checkout.href, undefined);
  }
});

test('GitHub project hosts force preview mode and extra titles have independent selectors', () => {
  const { selectCountry, checkout, catalogue } = renderStore({
    hostname: 'the-thought-genie.github.io', mode: 'live',
    configure: ({ books }) => {
      books[0].offers.DE.liveUrl = 'https://buy.stripe.com/LiveExampleDE';
      books.push({ ...books[0], id: 'another-title' });
    },
  });
  selectCountry('DE');
  assert.equal(checkout.hidden, true);
  assert.equal(checkout.href, undefined);
  assert.equal(catalogue.children.length, 2);
  assert.equal(catalogue.children[1].children.at(-1).children[1].id, 'market-another-title');
});

test('theme starts dark, saves the light choice and restores it on another page', () => {
  const storage = new Map();
  const mount = () => {
    const toggle = new Element();
    const label = new Element();
    const root = new Element();
    root.dataset.theme = 'dark';
    toggle.querySelector = () => label;
    vm.runInNewContext(script('theme.js'), {
      localStorage: { getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) },
      document: { documentElement: root, querySelector: () => toggle, addEventListener: (_, handler) => handler() },
    });
    return { toggle, label, root };
  };
  const home = mount();
  assert.equal(home.root.dataset.theme, 'dark');
  assert.equal(home.label.textContent, 'Light mode');
  home.toggle.events.click();
  assert.equal(home.root.dataset.theme, 'light');
  const nextPage = mount();
  assert.equal(nextPage.root.dataset.theme, 'light');
  assert.equal(nextPage.label.textContent, 'Dark mode');
});
