const { put, head } = require('@vercel/blob');
require('dotenv').config({ path: '.env.local' });
async function run() {
  const t = Date.now().toString();
  await put('test-cache.json', JSON.stringify({ t }), { access: 'private', allowOverwrite: true, token: process.env.BLOB_READ_WRITE_TOKEN });
  const h = await head('test-cache.json', { token: process.env.BLOB_READ_WRITE_TOKEN });
  console.log("HEAD", h);
  const res = await fetch(h.downloadUrl, { cache: 'no-store' });
  console.log("FETCHED", await res.text());
}
run().catch(console.error);
