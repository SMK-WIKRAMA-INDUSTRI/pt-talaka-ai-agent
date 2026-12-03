import assert from 'node:assert/strict';
import {
  buildManualProduct,
  formatAddProductFeedback,
  getDefaultSizesForCategory,
  suggestNextSku,
} from '../src/lib/manualProduct.js';

const existing = [
  { sku: 'ATN-005', name: 'Kemeja Lama', category: 'Atasan' },
  { sku: 'SNK-012', name: 'Sepatu Lama', category: 'Sepatu' },
];

// SKU suggestion advances past highest numeric suffix and avoids collisions
assert.equal(suggestNextSku('Atasan', existing), 'ATN-013');
assert.equal(
  suggestNextSku('Atasan', [...existing, { sku: 'ATN-013' }]),
  'ATN-014'
);

// Default size presets follow category
assert.deepEqual(getDefaultSizesForCategory('Sepatu'), ['39', '40', '41', '42', '43', '44']);
assert.deepEqual(getDefaultSizesForCategory('Aksesoris'), ['All Size']);
assert.deepEqual(getDefaultSizesForCategory('Atasan'), ['S', 'M', 'L', 'XL']);

// Validation catches bad payloads
assert.equal(buildManualProduct({ name: '' }, existing).ok, false);
assert.equal(
  buildManualProduct({ name: 'Baju Baru', sku: 'ATN-005', price: 150000 }, existing).ok,
  false
);
assert.equal(
  buildManualProduct(
    { name: 'Baju Baru', sku: 'ATN-099', price: 0, variants: [{ color: 'Hitam' }] },
    existing
  ).ok,
  false
);
assert.equal(
  buildManualProduct(
    {
      name: 'Baju Baru',
      sku: 'ATN-099',
      price: 199000,
      image: 'javascript:alert(1)',
      variants: [{ color: 'Hitam', stocks: { M: 3 } }],
    },
    existing
  ).ok,
  false
);

// Valid manual product builds complete catalog payload
const built = buildManualProduct(
  {
    name: 'Kemeja Flanel Talaka',
    category: 'Atasan',
    sku: 'atn-099',
    price: 249000,
    badge: 'New Arrival',
    material: 'Katun flanel',
    fit: 'Regular Fit',
    image: 'https://example.com/flanel.jpg',
    sizeList: ['S', 'M', 'L'],
    variants: [
      { color: 'Hitam', stocks: { S: 4, M: 6, L: 2 } },
      { color: 'Beige', stocks: { S: -2, M: 3, L: 1 } },
    ],
  },
  existing
);

assert.equal(built.ok, true);
assert.equal(built.product.sku, 'ATN-099');
assert.equal(built.product.price, 249000);
assert.equal(built.product.priceFormatted, 'Rp249.000');
assert.deepEqual(built.product.colors, ['Hitam', 'Beige']);
assert.deepEqual(built.product.sizes.Beige, { S: 0, M: 3, L: 1 });

// Feedback strings distinguish DB sync vs error vs local
assert.match(
  formatAddProductFeedback(built.product, { syncedToDb: true }),
  /tersinkron ke Supabase/
);
assert.match(
  formatAddProductFeedback(built.product, { syncedToDb: false, error: 'RLS' }),
  /sinkron Supabase gagal \(RLS\)/
);
assert.match(
  formatAddProductFeedback(built.product, { syncedToDb: false }),
  /katalog lokal/
);

console.log('manualProduct checks passed.');
