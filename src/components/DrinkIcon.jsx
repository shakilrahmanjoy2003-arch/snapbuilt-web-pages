// A plain, unbranded can or bottle drawing used when no real photo exists.
// It never copies brand logos or packaging; staff photo uploads replace it.
const COLORS = {
  'coca-cola-original': '#c8102e', 'coca-cola-zero-sugar': '#1a1a1a', 'diet-coke': '#b9bcbf', sprite: '#2e9a47',
  'sprite-zero': '#1f5c3a', 'fanta-orange': '#f28c00', 'fanta-grape': '#6b2c91', 'barq-s-root-beer': '#5a2d1a',
  pepsi: '#004b93', 'diet-pepsi': '#a7b3c2', 'pepsi-zero-sugar': '#111111', '7up': '#1e8c3a', 'mountain-dew': '#7ab800',
  'crush-orange': '#ff7a00', 'crush-grape': '#7b3fa0', 'mug-root-beer': '#7a3b1e', 'canada-dry-ginger-ale': '#2f7d4f',
  'dr-pepper': '#6d1a2b', 'nestea-iced-tea': '#c5862b', 'brisk-iced-tea': '#d9a400', 'minute-maid-orange-juice': '#ffa21f',
  'bottled-water': '#7cc4ef', 'sparkling-water': '#4aa8d8', lemonade: '#f5dc4a',
};

export default function DrinkIcon({ id, size }) {
  const color = COLORS[id] || '#8a6d5b';
  const can = size.includes('Can');
  return <div className="drink-icon" role="img" aria-label={`${size} drink illustration`}>
    <svg viewBox="0 0 60 100" width="56" height="90" aria-hidden="true">
      {can
        ? <><rect x="12" y="14" width="36" height="74" rx="6" fill={color} /><rect x="15" y="8" width="30" height="8" rx="3" fill="#cfd3d6" /><rect x="15" y="86" width="30" height="6" rx="3" fill="#cfd3d6" /><rect x="17" y="20" width="5" height="60" rx="2.5" fill="#fff" opacity=".25" /></>
        : <><rect x="25" y="4" width="10" height="7" rx="2" fill="#e6e6e6" /><path d="M24 11h12v10c0 4 10 8 10 18v50a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6V39c0-10 10-14 10-18z" fill={color} opacity=".9" /><rect x="14" y="48" width="32" height="20" fill="#fff" opacity=".35" /><rect x="18" y="30" width="4" height="55" rx="2" fill="#fff" opacity=".3" /></>}
    </svg>
    <span>{size}</span>
  </div>;
}
