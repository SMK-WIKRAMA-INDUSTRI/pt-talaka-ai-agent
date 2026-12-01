import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { TALAKA_PRODUCTS } from '../src/data/talakaCatalog.js';

function loadDotEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadDotEnv();

const SUPABASE_URL = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').trim();
const SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const BUCKET = 'product-images';

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    '❌ VITE_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi di .env untuk upload ke Supabase Storage.'
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

async function ensureBucket() {
  const { data: buckets, error: listErr } = await supabase.storage.listBuckets();
  if (listErr) throw listErr;
  const exists = (buckets || []).some((b) => b.name === BUCKET);
  if (!exists) {
    const { error: createErr } = await supabase.storage.createBucket(BUCKET, {
      public: true,
    });
    if (createErr) throw createErr;
    console.log(`✅ Bucket "${BUCKET}" dibuat (public).`);
  }
}

function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

async function run() {
  await ensureBucket();
  let uploaded = 0;
  let updated = 0;

  for (const product of TALAKA_PRODUCTS) {
    let finalImageUrl = product.image;

    if (product.image && product.image.startsWith('/images/')) {
      const localPath = path.resolve(process.cwd(), 'public', product.image.slice(1));
      if (fs.existsSync(localPath)) {
        const fileName = path.basename(localPath);
        const fileBuffer = fs.readFileSync(localPath);
        const { error: upErr } = await supabase.storage
          .from(BUCKET)
          .upload(fileName, fileBuffer, {
            contentType: getContentType(localPath),
            upsert: true,
          });
        if (upErr) {
          console.warn(`⚠️ Gagal upload ${fileName}:`, upErr.message);
        } else {
          const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(fileName);
          finalImageUrl = pub.publicUrl;
          uploaded++;
        }
      }
    }

    const { error: dbErr } = await supabase
      .from('products')
      .update({ image: finalImageUrl, updated_at: new Date().toISOString() })
      .eq('sku', product.sku);

    if (dbErr) {
      console.warn(`⚠️ Gagal update SKU ${product.sku}:`, dbErr.message);
    } else {
      updated++;
    }
  }

  console.log(`🎉 Selesai! ${uploaded} gambar diupload ke bucket "${BUCKET}", ${updated} produk disinkronkan di tabel public.products.`);
}

run().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
