export const miniRoutes = [
  'choose', 'buy', 'sell', 'pay', 'collect', 'basket', 'account', 'language', 'explore', 'help',
] as const;
export type MiniRoute = typeof miniRoutes[number];

export function isMiniRoute(value: string): value is MiniRoute {
  return miniRoutes.some((route) => route === value);
}

export function isMiniTestPath(path: string): boolean {
  if (path === '/') return true;
  const parts = path.split('/');
  return parts.length === 3 && parts[1] === 'mini' && isMiniRoute(parts[2]);
}

export const languages = [
  { code: 'en', label: 'English' },
  { code: 'sw', label: 'Kiswahili' },
  { code: 'zh', label: '中文（简体）' },
  { code: 'fr', label: 'Français' },
] as const;
export type MiniLanguage = typeof languages[number]['code'];

export function isMiniLanguage(value: string | null): value is MiniLanguage {
  return languages.some(({ code }) => code === value);
}

export const fictionalAccounts = [
  { id: 'example-a', name: 'Example account A', number: 'KS-EXAMPLE-A' },
  { id: 'example-b', name: 'Example account B', number: 'KS-EXAMPLE-B' },
] as const;
export type ExampleAccount = typeof fictionalAccounts[number]['id'];

export const storeOffers = [
  { id: 'solar', seller: 'Example Solar Shop', place: 'Fictional shop · Ruiru', name: 'Solar floodlight 200 W', kind: 'Goods', price: 'KSh 2,500', art: 'sun', color: '#F5DBA6' },
  { id: 'pump', seller: 'Example Pump Shop', place: 'Fictional shop · Kiambu', name: 'Solar irrigation pump', kind: 'Goods', price: 'Quotation', art: 'water', color: '#B5E1D9' },
  { id: 'delivery', seller: 'Example Delivery Service', place: 'Fictional service · Nairobi', name: 'Local delivery', kind: 'Services', price: 'Price to agree', art: 'box', color: '#F0D7CD' },
] as const;
export type SampleOffer = typeof storeOffers[number];
export type SampleOfferId = SampleOffer['id'];

export type TestState = { account: ExampleAccount | null; basket: SampleOfferId[]; opening: string };
export const initialTestState: TestState = { account: null, basket: [], opening: '' };
type TestAction =
  | { type: 'account'; account: ExampleAccount | null }
  | { type: 'opening'; opening: string }
  | { type: 'toggle-sample'; id: SampleOfferId };

export function reduceTestState(state: TestState, action: TestAction): TestState {
  switch (action.type) {
    case 'account':
      return { ...initialTestState, account: action.account };
    case 'opening':
      return { ...state, opening: action.opening.slice(0, 400) };
    case 'toggle-sample':
      return {
        ...state,
        basket: state.basket.includes(action.id)
          ? state.basket.filter((id) => id !== action.id)
          : [...state.basket, action.id],
      };
  }
}

export function selectSampleOffers(filter: 'All' | 'Goods' | 'Services', query: string): SampleOffer[] {
  const search = query.trim().toLowerCase();
  return storeOffers.filter((offer) => (
    (filter === 'All' || offer.kind === filter) &&
    `${offer.name} ${offer.seller} ${offer.place}`.toLowerCase().includes(search)
  ));
}

export const basketDisclosure =
  'Basket prepares possibilities only. Adding an item does not buy, accept an Agreement, reserve stock or authorise Money.';

export const testBoundary = 'Disconnected engineering test · Fictional examples only';
