// Account types. `liability: true` means the balance is money you OWE.
export const ACCOUNT_TYPES = [
  { id: 'ewallet', label: 'E-Wallet', liability: false },
  { id: 'bank', label: 'Bank', liability: false },
  { id: 'card', label: 'Debit Card', liability: false },
  { id: 'cash', label: 'Cash', liability: false },
  { id: 'credit', label: 'Credit Card', liability: true },
  { id: 'loan', label: 'Loan / Utang', liability: true },
];

export const PATTERNS = [
  { id: 'none', label: 'Plain' },
  { id: 'rings', label: 'Rings' },
  { id: 'waves', label: 'Waves' },
  { id: 'stripes', label: 'Stripes' },
  { id: 'dots', label: 'Dots' },
  { id: 'blob', label: 'Blob' },
];

export const NETWORKS = [
  { id: 'none', label: 'None' },
  { id: 'visa', label: 'Visa' },
  { id: 'mastercard', label: 'Mastercard' },
];

// Ready-made gradients for the skin picker.
export const GRADIENTS = [
  { name: 'Grape', c1: '#6a1fd0', c2: '#2a1250' },
  { name: 'Ocean', c1: '#0b6ef0', c2: '#0a2f8f' },
  { name: 'Berry', c1: '#d6246e', c2: '#6b0f3a' },
  { name: 'Sunset', c1: '#ff9a1f', c2: '#f0501a' },
  { name: 'Forest', c1: '#1faa6b', c2: '#0b4d3a' },
  { name: 'Midnight', c1: '#2b2b33', c2: '#050507' },
  { name: 'Coral', c1: '#ff6b6b', c2: '#c0392b' },
  { name: 'Sky', c1: '#5ec8ff', c2: '#3a6cf0' },
  { name: 'Gold', c1: '#f7d56b', c2: '#c98a12' },
];

// Quick-start brand presets (colors are my own approximations, not official assets).
const s = (c1, c2, pattern, network = 'none', text = 'light') => ({
  c1,
  c2,
  angle: 135,
  pattern,
  network,
  text,
  chip: true,
});

export const BRAND_PRESETS = [
  { id: 'gcash', name: 'GCash', type: 'ewallet', skin: s('#1a5cff', '#0a2f8f', 'rings', 'mastercard') },
  { id: 'maya', name: 'Maya', type: 'ewallet', skin: s('#e0245e', '#7a0f33', 'blob', 'visa') },
  { id: 'coins', name: 'Coins.ph', type: 'ewallet', skin: s('#4f7cf5', '#3a5fd0', 'none') },
  { id: 'gotyme', name: 'GoTyme', type: 'bank', skin: s('#2b2b33', '#050507', 'rings', 'visa') },
  { id: 'maribank', name: 'MariBank', type: 'bank', skin: s('#ff9a1f', '#f0501a', 'waves', 'mastercard') },
  { id: 'cimb', name: 'CIMB', type: 'bank', skin: s('#d6242e', '#7a0f16', 'stripes', 'visa') },
  { id: 'bpi', name: 'BPI', type: 'bank', skin: s('#b3122a', '#5c0716', 'waves', 'mastercard') },
  { id: 'bdo', name: 'BDO', type: 'bank', skin: s('#1b4fa8', '#0a2557', 'dots', 'visa') },
  { id: 'unionbank', name: 'UnionBank', type: 'bank', skin: s('#ff8a1f', '#c9540c', 'rings', 'visa') },
  { id: 'rcbc', name: 'RCBC', type: 'bank', skin: s('#1a4fb5', '#0b2a66', 'stripes', 'none') },
  { id: 'wise', name: 'Wise', type: 'ewallet', skin: s('#9fe870', '#5fb83a', 'blob', 'none', 'dark') },
  { id: 'cash', name: 'Cash', type: 'cash', skin: s('#1faa6b', '#0b4d3a', 'dots', 'none') },
  { id: 'metrobank', name: 'Metrobank', type: 'bank', skin: s('#1f4aa8', '#0b2260', 'rings', 'visa') },
  { id: 'securitybank', name: 'Security Bank', type: 'bank', skin: s('#2fa24a', '#0f5a28', 'stripes', 'mastercard') },
  { id: 'pnb', name: 'PNB', type: 'bank', skin: s('#0e4da4', '#08285a', 'waves', 'visa') },
  { id: 'landbank', name: 'Landbank', type: 'bank', skin: s('#1c8c3c', '#0b4a1e', 'dots', 'visa') },
  { id: 'chinabank', name: 'China Bank', type: 'bank', skin: s('#c8102e', '#6e0a1a', 'stripes', 'mastercard') },
  { id: 'eastwest', name: 'EastWest', type: 'bank', skin: s('#6d1f8f', '#36104a', 'waves', 'visa') },
  { id: 'aub', name: 'AUB', type: 'bank', skin: s('#e11b22', '#7a0c10', 'rings', 'mastercard') },
  { id: 'tonik', name: 'Tonik', type: 'bank', skin: s('#6a2cff', '#2a0f8a', 'blob', 'visa') },
  { id: 'otherbank', name: 'Other Bank', type: 'bank', skin: s('#475569', '#0f172a', 'waves', 'visa') },
  { id: 'shopeepay', name: 'ShopeePay', type: 'ewallet', skin: s('#ee4d2d', '#b3300f', 'dots') },
  { id: 'grabpay', name: 'GrabPay', type: 'ewallet', skin: s('#00b14f', '#006b2e', 'waves') },
  { id: 'paypal', name: 'PayPal', type: 'ewallet', skin: s('#0070e0', '#003087', 'rings') },
  { id: 'credit', name: 'Credit Card', type: 'credit', skin: s('#2b2b33', '#6a1fd0', 'waves', 'visa') },
  { id: 'loan', name: 'Loan', type: 'loan', skin: { ...s('#ff6b6b', '#c0392b', 'stripes'), chip: false } },
];

// Quick-start dropdown groups.
export const PRESET_GROUPS = [
  { label: 'Banks', items: BRAND_PRESETS.filter((p) => p.type === 'bank') },
  { label: 'E-Wallets', items: BRAND_PRESETS.filter((p) => p.type === 'ewallet') },
  { label: 'Cash, cards & loans', items: BRAND_PRESETS.filter((p) => !['bank', 'ewallet'].includes(p.type)) },
];

export const DEFAULT_SKIN = BRAND_PRESETS[0].skin;
