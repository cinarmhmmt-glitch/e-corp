// e-corptech B2B Portal — Cloudflare Pages Functions + D1 Gercek Zamanli Bulut API
import { INITIAL_SEED_DB, DEFAULT_ADMIN_AUTH, DEALER_HASH_SALT } from './seed-data.js';

const ADMIN_IDLE_LIMIT_MS = 30 * 60 * 1000;
const ADMIN_MAX_SESSION_MS = 4 * 60 * 60 * 1000;
const DEALER_MAX_SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const ADMIN_MAX_ATTEMPTS = 5;
const ADMIN_LOCKOUT_MS = 15 * 60 * 1000;
const TCMB_SYNC_INTERVAL_MS = 60 * 60 * 1000;

function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}

function getD1(env) {
  if (!env) return null;
  return env.DB || env.ECORP_DB || null;
}

function timingSafeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(text)));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function hashDealerPassword(plain) {
  return sha256Hex(`${DEALER_HASH_SALT}::${String(plain || '')}`);
}

function generateTokenHex() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function runChunkedBatch(d1, statements, chunkSize = 55) {
  for (let i = 0; i < statements.length; i += chunkSize) {
    const slice = statements.slice(i, i + chunkSize);
    if (slice.length > 0) await d1.batch(slice);
  }
}

async function createSchemaTables(d1) {
  await d1.batch([
    d1.prepare(`CREATE TABLE IF NOT EXISTS portal_kv (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL)`),
    d1.prepare(`CREATE TABLE IF NOT EXISTS inventory (id INTEGER PRIMARY KEY, sku TEXT UNIQUE NOT NULL, brand TEXT NOT NULL, category TEXT NOT NULL, price_usd REAL NOT NULL, stock INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1, sort_idx INTEGER NOT NULL DEFAULT 0, payload TEXT NOT NULL, updated_at INTEGER NOT NULL)`),
    d1.prepare(`CREATE INDEX IF NOT EXISTS idx_inventory_active_cat ON inventory(active, category, sort_idx)`),
    d1.prepare(`CREATE TABLE IF NOT EXISTS dealers (id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL, tier TEXT NOT NULL DEFAULT 'standard', active INTEGER NOT NULL DEFAULT 1, pass_hash TEXT NOT NULL, sort_idx INTEGER NOT NULL DEFAULT 0, payload TEXT NOT NULL, updated_at INTEGER NOT NULL)`),
    d1.prepare(`CREATE INDEX IF NOT EXISTS idx_dealers_username ON dealers(username)`),
    d1.prepare(`CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, dealer_id TEXT, company TEXT NOT NULL, status TEXT NOT NULL, created_at INTEGER NOT NULL, sort_idx INTEGER NOT NULL DEFAULT 0, payload TEXT NOT NULL)`),
    d1.prepare(`CREATE INDEX IF NOT EXISTS idx_orders_dealer ON orders(dealer_id, sort_idx)`),
    d1.prepare(`CREATE TABLE IF NOT EXISTS ai_requests (id TEXT PRIMARY KEY, dealer_id TEXT, company TEXT NOT NULL, created_at INTEGER NOT NULL, sort_idx INTEGER NOT NULL DEFAULT 0, payload TEXT NOT NULL)`),
    d1.prepare(`CREATE TABLE IF NOT EXISTS notifications (id INTEGER PRIMARY KEY, created_at INTEGER NOT NULL, sort_idx INTEGER NOT NULL DEFAULT 0, payload TEXT NOT NULL)`),
    d1.prepare(`CREATE TABLE IF NOT EXISTS admin_sessions (token TEXT PRIMARY KEY, created_at INTEGER NOT NULL, last_active_at INTEGER NOT NULL)`),
    d1.prepare(`CREATE TABLE IF NOT EXISTS dealer_sessions (token TEXT PRIMARY KEY, dealer_id TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL)`)
  ]);
}

async function seedDatabaseIfEmpty(d1) {
  const now = Date.now();
  const stmts = [
    d1.prepare(`INSERT OR IGNORE INTO portal_kv (key, value, updated_at) VALUES (?, ?, ?)`).bind('settings', JSON.stringify(INITIAL_SEED_DB.settings), now),
    d1.prepare(`INSERT OR IGNORE INTO portal_kv (key, value, updated_at) VALUES (?, ?, ?)`).bind('admin_auth', JSON.stringify(DEFAULT_ADMIN_AUTH), now),
    d1.prepare(`INSERT OR IGNORE INTO portal_kv (key, value, updated_at) VALUES (?, ?, ?)`).bind('state_version', String(now), now),
    d1.prepare(`INSERT OR IGNORE INTO portal_kv (key, value, updated_at) VALUES (?, ?, ?)`).bind('initialized_v1', '1', now)
  ];

  INITIAL_SEED_DB.inventory.forEach((p, idx) => {
    stmts.push(
      d1.prepare(`INSERT OR IGNORE INTO inventory (id, sku, brand, category, price_usd, stock, active, sort_idx, payload, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .bind(Number(p.id), String(p.sku), String(p.brand || 'Cisco'), String(p.category || 'Switch'), Number(p.priceUSD) || 0, Number(p.stock) || 0, p.active === false ? 0 : 1, idx, JSON.stringify(p), now)
    );
  });

  INITIAL_SEED_DB.dealers.forEach((d, idx) => {
    const clean = { ...d };
    const pHash = clean.passHash || '';
    delete clean.passHash;
    delete clean.pass;
    stmts.push(
      d1.prepare(`INSERT OR IGNORE INTO dealers (id, username, tier, active, pass_hash, sort_idx, payload, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
        .bind(String(d.id), String(d.username).toLowerCase(), String(d.tier || 'standard'), d.active === false ? 0 : 1, String(pHash), idx, JSON.stringify(clean), now)
    );
  });

  INITIAL_SEED_DB.orders.forEach((o, idx) => {
    stmts.push(
      d1.prepare(`INSERT OR IGNORE INTO orders (id, dealer_id, company, status, created_at, sort_idx, payload) VALUES (?, ?, ?, ?, ?, ?, ?)`)
        .bind(String(o.id), o.dealerId ? String(o.dealerId) : null, String(o.company || ''), String(o.status || 'Teklif İnceleniyor'), now - idx * 1000, idx, JSON.stringify(o))
    );
  });

  INITIAL_SEED_DB.aiRequests.forEach((r, idx) => {
    stmts.push(
      d1.prepare(`INSERT OR IGNORE INTO ai_requests (id, dealer_id, company, created_at, sort_idx, payload) VALUES (?, ?, ?, ?, ?, ?)`)
        .bind(String(r.id), r.dealerId ? String(r.dealerId) : null, String(r.company || ''), now - idx * 1000, idx, JSON.stringify(r))
    );
  });

  INITIAL_SEED_DB.notifications.forEach((n, idx) => {
    stmts.push(
      d1.prepare(`INSERT OR IGNORE INTO notifications (id, created_at, sort_idx, payload) VALUES (?, ?, ?, ?)`)
        .bind(Number(n.id) || (now + idx), now - idx * 1000, idx, JSON.stringify(n))
    );
  });

  await runChunkedBatch(d1, stmts, 50);
}

async function ensureInitialized(d1) {
  let row = null;
  try {
    row = await d1.prepare(`SELECT value FROM portal_kv WHERE key = 'initialized_v1'`).first();
  } catch (err) {
    await createSchemaTables(d1);
  }
  if (!row) {
    await createSchemaTables(d1);
    await seedDatabaseIfEmpty(d1);
  }
}

async function getKvJson(d1, key, fallback) {
  const row = await d1.prepare(`SELECT value FROM portal_kv WHERE key = ?`).bind(String(key)).first();
  if (!row || !row.value) return fallback;
  try { return JSON.parse(row.value); } catch (e) { return fallback; }
}

async function setKvValue(d1, key, rawStr) {
  const now = Date.now();
  await d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES (?, ?, ?)`).bind(String(key), String(rawStr), now).run();
}

async function bumpStateVersion(d1) {
  const ver = Date.now();
  await setKvValue(d1, 'state_version', String(ver));
  return ver;
}

async function getStateVersion(d1) {
  const row = await d1.prepare(`SELECT value FROM portal_kv WHERE key = 'state_version'`).first();
  return row && row.value ? Number(row.value) || 0 : 0;
}

async function verifyAdminSession(d1, request) {
  const tok = (request.headers.get('X-Admin-Token') || '').trim();
  if (!tok || tok.length !== 64) return false;
  const row = await d1.prepare(`SELECT token, created_at, last_active_at FROM admin_sessions WHERE token = ?`).bind(tok).first();
  if (!row) return false;
  const now = Date.now();
  if (now - Number(row.created_at) > ADMIN_MAX_SESSION_MS || now - Number(row.last_active_at) > ADMIN_IDLE_LIMIT_MS) {
    await d1.prepare(`DELETE FROM admin_sessions WHERE token = ?`).bind(tok).run();
    return false;
  }
  await d1.prepare(`UPDATE admin_sessions SET last_active_at = ? WHERE token = ?`).bind(now, tok).run();
  return true;
}

async function verifyDealerSession(d1, request) {
  const tok = (request.headers.get('X-Dealer-Token') || '').trim();
  if (!tok || tok.length !== 64) return null;
  const sess = await d1.prepare(`SELECT token, dealer_id, expires_at FROM dealer_sessions WHERE token = ?`).bind(tok).first();
  if (!sess) return null;
  if (Number(sess.expires_at) <= Date.now()) {
    await d1.prepare(`DELETE FROM dealer_sessions WHERE token = ?`).bind(tok).run();
    return null;
  }
  const dRow = await d1.prepare(`SELECT id, username, tier, active, pass_hash, payload FROM dealers WHERE id = ?`).bind(String(sess.dealer_id)).first();
  if (!dRow || Number(dRow.active) === 0) return null;
  return dRow;
}

function sanitizePublicSettings(s) {
  const copy = JSON.parse(JSON.stringify(s || INITIAL_SEED_DB.settings));
  delete copy.alertWebhookUrl;
  if (copy.adminAccount) {
    copy.adminAccount = {
      companyLegal: copy.adminAccount.companyLegal || 'E-CORPTECH TEKNOLOJİ VE BİLİŞİM A.Ş.',
      companyTax: copy.adminAccount.companyTax || 'Maslak V.D. 3240918273',
      companyAddress: copy.adminAccount.companyAddress || 'Maslak Teknoloji Kampüsü, Sarıyer / İstanbul'
    };
  }
  return copy;
}

function sanitizeAdminSettings(s) {
  const copy = JSON.parse(JSON.stringify(s || INITIAL_SEED_DB.settings));
  if (copy.adminAccount) {
    delete copy.adminAccount.userDigest;
    delete copy.adminAccount.passDigest;
  }
  return copy;
}

function parseDealerRow(row, demoStubOnly = false) {
  let obj = {};
  try { obj = JSON.parse(row.payload || '{}'); } catch (e) {}
  obj.id = row.id;
  obj.username = row.username;
  obj.tier = row.tier;
  obj.active = Number(row.active) !== 0;
  delete obj.pass;
  delete obj.passHash;
  if (demoStubOnly) {
    return { id: obj.id, username: obj.username, company: obj.company || '', vkn: obj.vkn || '', contact: obj.contact || '', tier: obj.tier, active: obj.active };
  }
  return obj;
}

function parseTcmbXmlRates(xmlText) {
  if (!xmlText || !xmlText.includes('<Currency')) return null;
  const extract = (code) => {
    const re = new RegExp(`<Currency[^>]*CurrencyCode="${code}"[^>]*>([\\s\\S]*?)<\\/Currency>`, 'i');
    const m = xmlText.match(re);
    if (!m) return 0;
    const block = m[1];
    const bs = block.match(/<BanknoteSelling>([\d.,]+)<\/BanknoteSelling>/i);
    const fs = block.match(/<ForexSelling>([\d.,]+)<\/ForexSelling>/i);
    const raw = (bs && bs[1]) || (fs && fs[1]) || '';
    const num = parseFloat(raw.replace(',', '.'));
    return num > 1 ? num : 0;
  };
  const usd = extract('USD');
  const eur = extract('EUR');
  if (usd > 1 && eur > 1) {
    const dm = xmlText.match(/Tarih="([^"]+)"/i);
    return { usd, eur, bulletinDate: dm ? dm[1] : '', source: 'TCMB Efektif Satış (Edge)' };
  }
  return null;
}

async function fetchEdgeLiveRates() {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3600);
    const res = await fetch(`https://www.tcmb.gov.tr/kurlar/today.xml?t=${Date.now()}`, {
      signal: ctrl.signal,
      headers: { 'Accept': 'application/xml,text/xml,*/*' }
    });
    clearTimeout(timer);
    if (res.ok) {
      const xml = await res.text();
      const parsed = parseTcmbXmlRates(xml);
      if (parsed) return parsed;
    }
  } catch (e) {}

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3200);
    const [uRes, eRes] = await Promise.all([
      fetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY', { signal: ctrl.signal }),
      fetch('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=TRY', { signal: ctrl.signal })
    ]);
    clearTimeout(timer);
    if (uRes.ok && eRes.ok) {
      const uJson = await uRes.json();
      const eJson = await eRes.json();
      const usd = Number(uJson?.rates?.TRY) || 0;
      const eur = Number(eJson?.rates?.TRY) || 0;
      if (usd > 1 && eur > 1) {
        return { usd: +(usd * 1.0035).toFixed(4), eur: +(eur * 1.0035).toFixed(4), bulletinDate: uJson.date || '', source: 'ECB/Frankfurter Efektif (Edge)' };
      }
    }
  } catch (e) {}
  return null;
}

async function maybeSyncEdgeRates(d1, settings, force = false) {
  const now = Date.now();
  const age = now - (Number(settings.lastRateSyncAt) || 0);
  if (!force && (settings.rateMode !== 'auto' || (age < TCMB_SYNC_INTERVAL_MS && Number(settings.lastRateSyncAt) > 0))) {
    return { updated: false, settings };
  }
  const live = await fetchEdgeLiveRates();
  if (!live) return { updated: false, settings };

  settings.tcmbBaseUSD = live.usd;
  settings.tcmbBaseEUR = live.eur;
  settings.lastRateSyncAt = now;
  settings.rateSourceLabel = live.source;
  settings.tcmbBulletinDate = live.bulletinDate || '';
  if (settings.rateMode === 'auto') {
    const buf = Number(settings.rateBufferPct) || 0;
    settings.effectiveUSD = +(live.usd * (1 + buf / 100)).toFixed(2);
    settings.effectiveEUR = +(live.eur * (1 + buf / 100)).toFixed(2);
  }
  await setKvValue(d1, 'settings', JSON.stringify(settings));
  const version = await bumpStateVersion(d1);
  return { updated: true, settings, version };
}

async function buildScopedState(d1, role, dealerRow = null) {
  const settings = await getKvJson(d1, 'settings', INITIAL_SEED_DB.settings);
  const invRes = await d1.prepare(`SELECT payload FROM inventory ORDER BY sort_idx ASC, id ASC`).all();
  const inventory = (invRes.results || []).map(r => { try { return JSON.parse(r.payload); } catch (e) { return null; } }).filter(Boolean);

  if (role === 'admin') {
    const [dlRes, ordRes, aiRes, notRes] = await Promise.all([
      d1.prepare(`SELECT id, username, tier, active, payload FROM dealers ORDER BY sort_idx ASC, updated_at DESC`).all(),
      d1.prepare(`SELECT payload FROM orders ORDER BY sort_idx ASC, created_at DESC`).all(),
      d1.prepare(`SELECT payload FROM ai_requests ORDER BY sort_idx ASC, created_at DESC`).all(),
      d1.prepare(`SELECT payload FROM notifications ORDER BY sort_idx ASC, created_at DESC LIMIT 100`).all()
    ]);
    return {
      settings: sanitizeAdminSettings(settings),
      inventory,
      dealers: (dlRes.results || []).map(r => parseDealerRow(r, false)),
      orders: (ordRes.results || []).map(r => { try { return JSON.parse(r.payload); } catch (e) { return null; } }).filter(Boolean),
      aiRequests: (aiRes.results || []).map(r => { try { return JSON.parse(r.payload); } catch (e) { return null; } }).filter(Boolean),
      notifications: (notRes.results || []).map(r => { try { return JSON.parse(r.payload); } catch (e) { return null; } }).filter(Boolean)
    };
  }

  if (role === 'dealer' && dealerRow) {
    const ownDealer = parseDealerRow(dealerRow, false);
    const [ordRes, aiRes] = await Promise.all([
      d1.prepare(`SELECT payload FROM orders WHERE dealer_id = ? ORDER BY sort_idx ASC, created_at DESC`).bind(String(ownDealer.id)).all(),
      d1.prepare(`SELECT payload FROM ai_requests WHERE dealer_id = ? ORDER BY sort_idx ASC, created_at DESC`).bind(String(ownDealer.id)).all()
    ]);
    return {
      settings: sanitizePublicSettings(settings),
      inventory,
      dealers: [ownDealer],
      orders: (ordRes.results || []).map(r => { try { return JSON.parse(r.payload); } catch (e) { return null; } }).filter(Boolean),
      aiRequests: (aiRes.results || []).map(r => { try { return JSON.parse(r.payload); } catch (e) { return null; } }).filter(Boolean),
      notifications: []
    };
  }

  let demoDealers = [];
  if (settings.showDemoQuickLogin !== false) {
    const dlRes = await d1.prepare(`SELECT id, username, tier, active, payload FROM dealers WHERE id IN ('d1', 'd2', 'd3') AND active = 1 ORDER BY sort_idx ASC`).all();
    demoDealers = (dlRes.results || []).map(r => parseDealerRow(r, true));
  }
  return { settings: sanitizePublicSettings(settings), inventory, dealers: demoDealers, orders: [], aiRequests: [], notifications: [] };
}

async function persistFullAdminState(d1, incoming) {
  const now = Date.now();
  const existingDealersRes = await d1.prepare(`SELECT id, pass_hash FROM dealers`).all();
  const passMap = new Map();
  for (const r of (existingDealersRes.results || [])) passMap.set(String(r.id), String(r.pass_hash || ''));

  const cleanSettings = sanitizeAdminSettings(incoming.settings || INITIAL_SEED_DB.settings);
  const stmts = [
    d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES ('settings', ?, ?)`).bind(JSON.stringify(cleanSettings), now),
    d1.prepare(`DELETE FROM inventory`),
    d1.prepare(`DELETE FROM dealers`),
    d1.prepare(`DELETE FROM orders`),
    d1.prepare(`DELETE FROM ai_requests`),
    d1.prepare(`DELETE FROM notifications`)
  ];

  (Array.isArray(incoming.inventory) ? incoming.inventory : []).forEach((p, idx) => {
    if (!p || !p.sku) return;
    const pid = Number(p.id) || (now + idx);
    const itemCopy = { ...p, id: pid };
    stmts.push(
      d1.prepare(`INSERT OR REPLACE INTO inventory (id, sku, brand, category, price_usd, stock, active, sort_idx, payload, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .bind(pid, String(p.sku).trim(), String(p.brand || 'Cisco'), String(p.category || 'Switch'), Number(p.priceUSD) || 0, Math.max(0, Number(p.stock) || 0), p.active === false ? 0 : 1, idx, JSON.stringify(itemCopy), now)
    );
  });

  const dealerList = Array.isArray(incoming.dealers) ? incoming.dealers : [];
  for (let idx = 0; idx < dealerList.length; idx++) {
    const d = dealerList[idx];
    if (!d || !d.id || !d.username) continue;
    let pHash = '';
    if (typeof d.passHash === 'string' && d.passHash.length >= 16) pHash = d.passHash;
    else if (typeof d.pass === 'string' && d.pass.length > 0) pHash = await hashDealerPassword(d.pass);
    else if (passMap.has(String(d.id))) pHash = passMap.get(String(d.id));
    else pHash = await hashDealerPassword('123456');

    const cleanDealer = { ...d, username: String(d.username).trim().toLowerCase(), active: d.active !== false };
    delete cleanDealer.pass;
    delete cleanDealer.passHash;
    stmts.push(
      d1.prepare(`INSERT OR REPLACE INTO dealers (id, username, tier, active, pass_hash, sort_idx, payload, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
        .bind(String(cleanDealer.id), cleanDealer.username, String(cleanDealer.tier || 'standard'), cleanDealer.active ? 1 : 0, pHash, idx, JSON.stringify(cleanDealer), now)
    );
  }

  (Array.isArray(incoming.orders) ? incoming.orders : []).forEach((o, idx) => {
    if (!o || !o.id) return;
    stmts.push(
      d1.prepare(`INSERT OR REPLACE INTO orders (id, dealer_id, company, status, created_at, sort_idx, payload) VALUES (?, ?, ?, ?, ?, ?, ?)`)
        .bind(String(o.id), o.dealerId ? String(o.dealerId) : null, String(o.company || 'Kurumsal'), String(o.status || 'Teklif İnceleniyor'), now - idx, idx, JSON.stringify(o))
    );
  });

  (Array.isArray(incoming.aiRequests) ? incoming.aiRequests : []).forEach((r, idx) => {
    if (!r || !r.id) return;
    stmts.push(
      d1.prepare(`INSERT OR REPLACE INTO ai_requests (id, dealer_id, company, created_at, sort_idx, payload) VALUES (?, ?, ?, ?, ?, ?)`)
        .bind(String(r.id), r.dealerId ? String(r.dealerId) : null, String(r.company || 'Kurumsal'), now - idx, idx, JSON.stringify(r))
    );
  });

  (Array.isArray(incoming.notifications) ? incoming.notifications.slice(0, 100) : []).forEach((n, idx) => {
    if (!n) return;
    const nid = Number(n.id) || (now + idx);
    stmts.push(
      d1.prepare(`INSERT OR REPLACE INTO notifications (id, created_at, sort_idx, payload) VALUES (?, ?, ?, ?)`)
        .bind(nid, now - idx, idx, JSON.stringify({ ...n, id: nid }))
    );
  });

  stmts.push(d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES ('state_version', ?, ?)`).bind(String(now), now));
  await runChunkedBatch(d1, stmts, 55);
  return now;
}

// =====================================================================
// ROUTER-SWITCH.COM AI GORSEL ARAMA & EDGE PROXY MOTORU
// =====================================================================
const RS_BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9,tr;q=0.8'
};

function isAllowedRouterSwitchHost(hostname) {
  const h = String(hostname || '').toLowerCase();
  return h === 'router-switch.com' || h.endsWith('.router-switch.com');
}

function normalizeRsUrl(rawUrl) {
  let u = String(rawUrl || '').trim().replace(/\\\//g, '/').replace(/&amp;/g, '&');
  if (!u) return '';
  if (u.startsWith('//')) u = 'https:' + u;
  else if (u.startsWith('/')) u = 'https://www.router-switch.com' + u;
  if (u.startsWith('http://www.router-switch.com') || u.startsWith('http://router-switch.com')) {
    u = 'https://' + u.slice(7);
  }
  return u;
}

function isValidRsProductImage(url) {
  const u = normalizeRsUrl(url);
  if (!u || !u.startsWith('https://')) return false;
  try {
    const parsed = new URL(u);
    if (!isAllowedRouterSwitchHost(parsed.hostname)) return false;
    const p = parsed.pathname.toLowerCase();
    if (!p.includes('/media/catalog/product/')) return false;
    if (!/\.(jpg|jpeg|png|webp)(\?|$)/i.test(p)) return false;
    if (/(placeholder|logo|icon|banner|flag|swatch|loading|spinner|small_icon|payment|watermark)/i.test(p)) return false;
    return true;
  } catch (e) {
    return false;
  }
}

function stripMagentoCacheSize(url) {
  // Keep original URL intact, just normalize
  return normalizeRsUrl(url);
}

function extractRsImagesFromHtml(html, pageUrl, targetSku, targetTitle) {
  if (!html || html.length < 300) return [];
  const results = [];
  const seen = new Set();
  const skuClean = String(targetSku || '').trim().toLowerCase();
  const skuTokens = skuClean.split(/[^a-z0-9]+/).filter(t => t.length >= 2);
  const titleTokens = String(targetTitle || '').toLowerCase().split(/[^a-z0-9]+/).filter(t => t.length >= 3);

  const pageTitleMatch = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const pageTitle = pageTitleMatch ? pageTitleMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : '';

  const addCandidate = (rawImg, baseScore, sourceLabel, candTitle = '', candPage = '') => {
    const imgUrl = stripMagentoCacheSize(rawImg);
    if (!isValidRsProductImage(imgUrl)) return;
    const key = imgUrl.split('?')[0].toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);

    let score = baseScore;
    const hay = `${imgUrl} ${candTitle || pageTitle} ${candPage || pageUrl}`.toLowerCase();
    if (skuClean && hay.includes(skuClean)) score += 35;
    else {
      const matchedSkuToks = skuTokens.filter(t => hay.includes(t)).length;
      if (skuTokens.length > 0) score += Math.round((matchedSkuToks / skuTokens.length) * 25);
    }
    const matchedTitleToks = titleTokens.filter(t => hay.includes(t)).length;
    score += Math.min(12, matchedTitleToks * 3);
    if (imgUrl.toLowerCase().includes('/cache/')) score -= 2; // Prefer full-res over resized cache if both exist

    results.push({
      imageUrl: imgUrl,
      proxyUrl: `/api/image-proxy?url=${encodeURIComponent(imgUrl)}`,
      productUrl: candPage || pageUrl || 'https://www.router-switch.com/',
      productTitle: (candTitle || pageTitle || targetSku || '').slice(0, 120),
      score: Math.min(99, Math.max(40, score)),
      source: sourceLabel
    });
  };

  // 1. og:image meta tag
  const ogMatches = html.matchAll(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']|<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/gi);
  for (const m of ogMatches) addCandidate(m[1] || m[2], 70, 'router-switch og:image');

  // 2. Magento Fotorama / Gallery JSON ("full": "..." or "img": "...")
  const galMatches = html.matchAll(/"(?:full|img|main)"\s*:\s*"(https?:\\?\/\\?\/[^"]*router-switch\.com\\?\/media\\?\/catalog\\?\/product\\?\/[^"]+)"/gi);
  for (const m of galMatches) addCandidate(m[1], 72, 'router-switch Galeri');

  // 3. JSON-LD Product image
  const ldMatches = html.matchAll(/"image"\s*:\s*"(https?:\\?\/\\?\/[^"]*router-switch\.com\\?\/media\\?\/catalog\\?\/product\\?\/[^"]+)"/gi);
  for (const m of ldMatches) addCandidate(m[1], 68, 'router-switch Schema');

  // 4. Direct <img src / data-src / data-original>
  const imgTagMatches = html.matchAll(/<img[^>]+(?:data-original|data-src|src)=["']([^"']*\/media\/catalog\/product\/[^"']+)["'][^>]*>/gi);
  for (const m of imgTagMatches) {
    const tag = m[0];
    const altM = tag.match(/alt=["']([^"']+)["']/i);
    addCandidate(m[1], 58, 'router-switch Katalog', altM ? altM[1] : '');
  }

  return results.sort((a, b) => b.score - a.score);
}

function extractRsSearchProductLinks(html, targetSku, targetTitle) {
  if (!html) return [];
  const skuClean = String(targetSku || '').trim().toLowerCase();
  const skuTokens = skuClean.split(/[^a-z0-9]+/).filter(t => t.length >= 2);
  const titleTokens = String(targetTitle || '').toLowerCase().split(/[^a-z0-9]+/).filter(t => t.length >= 3);
  const links = [];
  const seen = new Set();

  const aMatches = html.matchAll(/<a[^>]+href=["'](https?:\/\/(?:www\.)?router-switch\.com\/[a-z0-9\-_]+\.html(?:\?[^"']*)?)["'][^>]*>([\s\S]*?)<\/a>/gi);
  for (const m of aMatches) {
    const href = normalizeRsUrl(m[1]).split('?')[0];
    if (seen.has(href)) continue;
    if (/(customer|checkout|catalogsearch|privacy|contact|about|blog|faq|warranty|shipping|wishlist)/i.test(href)) continue;
    seen.add(href);
    const label = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const hay = `${href} ${label}`.toLowerCase();
    let score = 10;
    if (skuClean && href.toLowerCase().includes(`/${skuClean}.html`)) score += 100;
    else if (skuClean && hay.includes(skuClean)) score += 75;
    else {
      const mSku = skuTokens.filter(t => hay.includes(t)).length;
      if (skuTokens.length) score += Math.round((mSku / skuTokens.length) * 55);
    }
    const mTitle = titleTokens.filter(t => hay.includes(t)).length;
    score += Math.min(20, mTitle * 4);
    links.push({ url: href, label, score });
  }
  return links.sort((a, b) => b.score - a.score).slice(0, 3);
}

async function fetchRsHtmlWithTimeout(targetUrl, timeoutMs = 5500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(targetUrl, {
      method: 'GET',
      headers: RS_BROWSER_HEADERS,
      redirect: 'follow',
      signal: ctrl.signal
    });
    clearTimeout(timer);
    if (!res.ok) return { ok: false, status: res.status, html: '', finalUrl: targetUrl };
    const html = await res.text();
    const blocked = /Just a moment|cf-browser-verification|Access Denied/i.test(html) && !html.includes('/media/catalog/product/');
    return { ok: !blocked, status: res.status, blocked, html, finalUrl: res.url || targetUrl };
  } catch (e) {
    clearTimeout(timer);
    return { ok: false, status: 0, html: '', finalUrl: targetUrl };
  }
}

async function searchRouterSwitchProductImages(sku, title, brand) {
  const cleanSku = String(sku || '').trim();
  const cleanTitle = String(title || '').trim();
  const cleanBrand = String(brand || '').trim();
  const slug = cleanSku.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const brandSlug = cleanBrand.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  let allCandidates = [];
  let blockedCount = 0;

  // 1. Direct Product Page lookup (fastest & cleanest high-res image)
  const directUrls = [];
  if (slug) {
    directUrls.push(`https://www.router-switch.com/${slug}.html`);
    if (brandSlug && !slug.startsWith(brandSlug)) {
      directUrls.push(`https://www.router-switch.com/${brandSlug}-${slug}.html`);
    }
  }

  for (const dUrl of directUrls) {
    const r = await fetchRsHtmlWithTimeout(dUrl, 4800);
    if (r.blocked) blockedCount++;
    if (r.ok && r.html) {
      const cands = extractRsImagesFromHtml(r.html, r.finalUrl, cleanSku, cleanTitle);
      allCandidates.push(...cands);
      if (allCandidates.length >= 3) break;
    }
  }

  // 2. Catalog Search on router-switch.com if direct page had < 2 images
  if (allCandidates.length < 2) {
    const searchQueries = [];
    if (cleanSku) searchQueries.push(cleanSku);
    if (cleanTitle) {
      const shortTitle = cleanTitle.split(/\s+/).slice(0, 5).join(' ');
      if (shortTitle && shortTitle.toLowerCase() !== cleanSku.toLowerCase()) searchQueries.push(shortTitle);
    }

    for (const q of searchQueries) {
      const sUrl = `https://www.router-switch.com/catalogsearch/result/?q=${encodeURIComponent(q)}`;
      const r = await fetchRsHtmlWithTimeout(sUrl, 5200);
      if (r.blocked) blockedCount++;
      if (r.ok && r.html) {
        const searchImgs = extractRsImagesFromHtml(r.html, r.finalUrl, cleanSku, cleanTitle);
        allCandidates.push(...searchImgs);

        const topLinks = extractRsSearchProductLinks(r.html, cleanSku, cleanTitle);
        if (topLinks.length > 0 && allCandidates.length < 3) {
          const prodRes = await fetchRsHtmlWithTimeout(topLinks[0].url, 4800);
          if (prodRes.ok && prodRes.html) {
            const pImgs = extractRsImagesFromHtml(prodRes.html, prodRes.finalUrl, cleanSku, cleanTitle);
            allCandidates.push(...pImgs);
          }
        }
        if (allCandidates.length >= 2) break;
      }
    }
  }

  // Deduplicate & sort top 6
  const uniq = [];
  const seen = new Set();
  allCandidates.sort((a, b) => b.score - a.score);
  for (const c of allCandidates) {
    const k = c.imageUrl.split('?')[0].toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    uniq.push(c);
    if (uniq.length >= 6) break;
  }

  return {
    candidates: uniq,
    blocked: blockedCount > 0 && uniq.length === 0,
    searchUrl: `https://www.router-switch.com/catalogsearch/result/?q=${encodeURIComponent(cleanSku || cleanTitle)}`
  };
}

// =====================================================================
// GEMINI API AI KOMUTA ASİSTANI (D1 CANLI OPERASYON + ONAYLI GITHUB REVİZYON)
// =====================================================================
function getAiEnvConfig(env) {
  return {
    geminiKey: String((env && env.GEMINI_API_KEY) || '').trim(),
    geminiModel: String((env && env.GEMINI_MODEL) || 'gemini-2.5-flash').trim(),
    githubToken: String((env && env.GITHUB_TOKEN) || '').trim(),
    githubRepo: String((env && env.GITHUB_REPO) || 'cinarmhmmt-glitch/e-corp').trim(),
    githubBranch: String((env && env.GITHUB_BRANCH) || 'main').trim(),
    githubRootPath: String((env && env.GITHUB_ROOT_PATH) || 'v9-d1-github').trim().replace(/^\/+|\/+$/g, '')
  };
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function base64ToUtf8(b64) {
  const clean = String(b64 || '').replace(/\s+/g, '');
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder('utf-8').decode(bytes);
}

async function callGeminiJson(apiKey, modelName, systemPrompt, userPrompt) {
  const modelsToTry = [modelName || 'gemini-2.5-flash'];
  if (!modelsToTry.includes('gemini-2.0-flash')) modelsToTry.push('gemini-2.0-flash');

  let lastErr = 'Gemini API yanıt vermedi.';
  for (const mdl of modelsToTry) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mdl)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 24000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.15,
            responseMimeType: 'application/json'
          }
        }),
        signal: ctrl.signal
      });
      clearTimeout(timer);
      const data = await res.json();
      if (!res.ok) {
        lastErr = data?.error?.message || `Gemini HTTP ${res.status}`;
        continue;
      }
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!rawText) {
        lastErr = 'Gemini boş yanıt döndürdü.';
        continue;
      }
      const cleaned = rawText.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();
      const parsed = JSON.parse(cleaned);
      return { ok: true, model: mdl, data: parsed };
    } catch (e) {
      clearTimeout(timer);
      lastErr = String(e?.message || e);
    }
  }
  return { ok: false, error: lastErr };
}

function buildD1SnapshotForAi(state) {
  return {
    settings: {
      rateMode: state.settings?.rateMode,
      rateBufferPct: state.settings?.rateBufferPct,
      effectiveUSD: state.settings?.effectiveUSD,
      effectiveEUR: state.settings?.effectiveEUR,
      tiers: state.settings?.tiers,
      bankName: state.settings?.bankName,
      salesWhatsapp: state.settings?.salesWhatsapp,
      salesEmail: state.settings?.salesEmail,
      companyLegal: state.settings?.adminAccount?.companyLegal
    },
    inventory: (state.inventory || []).map(p => ({
      sku: p.sku,
      brand: p.brand,
      category: p.category,
      title: p.title,
      priceUSD: p.priceUSD,
      listPriceUSD: p.listPriceUSD,
      stock: p.stock,
      active: p.active !== false,
      configCount: Array.isArray(p.configOptions) ? p.configOptions.length : 0
    })),
    dealers: (state.dealers || []).map(d => ({
      username: d.username,
      company: d.company,
      tier: d.tier,
      active: d.active !== false
    })),
    orders: (state.orders || []).slice(0, 20).map(o => ({
      id: o.id,
      company: o.company,
      status: o.status,
      date: o.date
    }))
  };
}

async function applyValidatedD1Actions(state, actions) {
  const logs = [];
  let appliedCount = 0;
  const list = Array.isArray(actions) ? actions : [];

  for (const act of list) {
    if (!act || !act.type) continue;
    const t = String(act.type);

    if (t === 'bulk_price_pct') {
      const pct = Number(act.pct);
      if (!Number.isFinite(pct) || pct < -60 || pct > 200) continue;
      const bF = act.brand ? String(act.brand).toLowerCase() : '';
      const cF = act.category ? String(act.category).toLowerCase() : '';
      const sF = act.sku ? String(act.sku).toLowerCase() : '';
      let touched = 0;
      (state.inventory || []).forEach(p => {
        const mB = !bF || bF === 'all' || String(p.brand || '').toLowerCase() === bF;
        const mC = !cF || cF === 'all' || String(p.category || '').toLowerCase() === cF;
        const mS = !sF || String(p.sku || '').toLowerCase().includes(sF);
        if (mB && mC && mS) {
          p.priceUSD = Math.max(1, Math.round(Number(p.priceUSD || 0) * (1 + pct / 100)));
          touched++;
        }
      });
      if (touched > 0) {
        appliedCount++;
        logs.push(`${touched} ürünün Our Price fiyatı %${pct > 0 ? '+' + pct : pct} güncellendi.`);
      }
    } else if (t === 'update_product') {
      const sku = String(act.sku || '').trim().toUpperCase();
      const prod = (state.inventory || []).find(p => String(p.sku || '').toUpperCase() === sku);
      if (!prod) {
        logs.push(`Uyarı: ${sku} katalogda bulunamadı.`);
        continue;
      }
      const changes = [];
      if (act.priceUSD !== undefined && Number(act.priceUSD) > 0) { prod.priceUSD = Number(act.priceUSD); changes.push(`Fiyat: $${prod.priceUSD}`); }
      if (act.listPriceUSD !== undefined && Number(act.listPriceUSD) >= 0) { prod.listPriceUSD = Number(act.listPriceUSD); changes.push(`GPL: $${prod.listPriceUSD}`); }
      if (act.stock !== undefined && Number.isFinite(Number(act.stock))) { prod.stock = Math.max(0, Math.round(Number(act.stock))); changes.push(`Stok: ${prod.stock}`); }
      if (act.stockDelta !== undefined && Number.isFinite(Number(act.stockDelta))) { prod.stock = Math.max(0, (Number(prod.stock) || 0) + Math.round(Number(act.stockDelta))); changes.push(`Stok: ${prod.stock}`); }
      if (typeof act.active === 'boolean') { prod.active = act.active; changes.push(act.active ? 'Yayında' : 'Gizli'); }
      if (act.title && String(act.title).trim()) { prod.title = String(act.title).trim(); changes.push('Başlık güncellendi'); }
      if (act.spec && String(act.spec).trim()) { prod.spec = String(act.spec).trim(); changes.push('Teknik özet güncellendi'); }
      if (changes.length > 0) {
        appliedCount++;
        logs.push(`${prod.sku} güncellendi (${changes.join(', ')}).`);
      }
    } else if (t === 'add_product') {
      const sku = String(act.sku || '').trim().toUpperCase();
      if (!sku) continue;
      if ((state.inventory || []).some(p => String(p.sku || '').toUpperCase() === sku)) {
        logs.push(`Uyarı: ${sku} zaten katalogda mevcut.`);
        continue;
      }
      const newProd = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        sku,
        brand: String(act.brand || 'Cisco').trim(),
        category: String(act.category || 'Switch').trim(),
        title: String(act.title || sku).trim(),
        spec: String(act.spec || 'Kurumsal B2B Donanım').trim(),
        tags: [String(act.category || 'Switch'), String(act.brand || 'Cisco')],
        listPriceUSD: Number(act.listPriceUSD) || 0,
        priceUSD: Math.max(1, Number(act.priceUSD) || 100),
        stock: Math.max(0, Math.round(Number(act.stock) || 0)),
        active: true,
        imageUrl: '',
        ports: String(act.ports || 'Kurumsal Port'),
        compatible: String(act.compatible || 'Orijinal SFP / Kablo'),
        icon: 'box'
      };
      state.inventory.unshift(newProd);
      appliedCount++;
      logs.push(`Yeni ürün eklendi: ${newProd.sku} ($${newProd.priceUSD}, Stok: ${newProd.stock}).`);
    } else if (t === 'link_config') {
      const targetSku = String(act.targetSku || '').trim().toUpperCase();
      const accSku = String(act.accessorySku || '').trim().toUpperCase();
      const target = (state.inventory || []).find(p => String(p.sku || '').toUpperCase() === targetSku);
      const acc = (state.inventory || []).find(p => String(p.sku || '').toUpperCase() === accSku);
      if (!target || !acc) {
        logs.push(`Uyarı: Config bağlantısı için ${targetSku} veya ${accSku} bulunamadı.`);
        continue;
      }
      if (!Array.isArray(target.configOptions)) target.configOptions = [];
      const item = {
        sku: acc.sku,
        group: String(act.group || 'Uyumlu Aksesuar'),
        required: Boolean(act.required),
        defaultQty: Math.max(1, Math.round(Number(act.defaultQty) || 1)),
        note: String(act.note || acc.spec || '')
      };
      const idx = target.configOptions.findIndex(x => String(x.sku || '').toUpperCase() === acc.sku.toUpperCase());
      if (idx >= 0) target.configOptions[idx] = item;
      else target.configOptions.push(item);
      appliedCount++;
      logs.push(`${target.sku} -> ${acc.sku} (${item.required ? 'ZORUNLU' : 'İsteğe Bağlı'}, ${item.defaultQty} adet) bağlandı.`);
    } else if (t === 'update_tiers') {
      if (!state.settings.tiers) state.settings.tiers = { standard: 3, gold: 8, integrator: 14 };
      if (act.standard !== undefined) state.settings.tiers.standard = Math.min(45, Math.max(0, Number(act.standard) || 0));
      if (act.gold !== undefined) state.settings.tiers.gold = Math.min(45, Math.max(0, Number(act.gold) || 0));
      if (act.integrator !== undefined) state.settings.tiers.integrator = Math.min(45, Math.max(0, Number(act.integrator) || 0));
      appliedCount++;
      logs.push(`Bayi iskonto kademeleri güncellendi (Standart %${state.settings.tiers.standard}, Gold %${state.settings.tiers.gold}, Entegratör %${state.settings.tiers.integrator}).`);
    } else if (t === 'update_rates') {
      if (act.rateMode === 'auto' || act.rateMode === 'manual') state.settings.rateMode = act.rateMode;
      if (act.rateBufferPct !== undefined) state.settings.rateBufferPct = Math.min(10, Math.max(0, Number(act.rateBufferPct) || 0));
      if (state.settings.rateMode === 'manual') {
        if (act.effectiveUSD && Number(act.effectiveUSD) > 1) state.settings.effectiveUSD = Number(act.effectiveUSD);
        if (act.effectiveEUR && Number(act.effectiveEUR) > 1) state.settings.effectiveEUR = Number(act.effectiveEUR);
      } else {
        const bU = Number(state.settings.tcmbBaseUSD) || 51.32;
        const bE = Number(state.settings.tcmbBaseEUR) || 55.03;
        const buf = Number(state.settings.rateBufferPct) || 0;
        state.settings.effectiveUSD = +(bU * (1 + buf / 100)).toFixed(2);
        state.settings.effectiveEUR = +(bE * (1 + buf / 100)).toFixed(2);
      }
      appliedCount++;
      logs.push(`Kur ayarları güncellendi (Mod: ${state.settings.rateMode}, 1 USD = ${state.settings.effectiveUSD} ₺).`);
    } else if (t === 'add_dealer') {
      const uname = String(act.username || '').trim().toLowerCase();
      if (!uname || uname.length < 3) continue;
      if ((state.dealers || []).some(d => String(d.username || '').toLowerCase() === uname)) {
        logs.push(`Uyarı: "${uname}" kullanıcı adlı bayi zaten mevcut.`);
        continue;
      }
      const pHash = await hashDealerPassword(String(act.password || '123456'));
      state.dealers.unshift({
        id: 'd' + Date.now() + Math.floor(Math.random() * 100),
        username: uname,
        passHash: pHash,
        company: String(act.company || uname).trim(),
        vkn: String(act.vkn || 'Kurumsal VKN').trim(),
        contact: String(act.contact || 'Yetkili').trim(),
        email: String(act.email || '').trim(),
        phone: String(act.phone || '').trim(),
        address: String(act.address || '').trim(),
        tier: ['standard', 'gold', 'integrator'].includes(act.tier) ? act.tier : 'standard',
        active: true
      });
      appliedCount++;
      logs.push(`Yeni bayi eklendi: ${act.company || uname} (${uname}, Kademe: ${act.tier || 'standard'}).`);
    } else if (t === 'update_dealer') {
      const uname = String(act.username || '').trim().toLowerCase();
      const dl = (state.dealers || []).find(d => String(d.username || '').toLowerCase() === uname || String(d.company || '').toLowerCase().includes(uname));
      if (!dl) {
        logs.push(`Uyarı: "${uname}" bayisi bulunamadı.`);
        continue;
      }
      if (['standard', 'gold', 'integrator'].includes(act.tier)) dl.tier = act.tier;
      if (typeof act.active === 'boolean') dl.active = act.active;
      if (act.company) dl.company = String(act.company).trim();
      if (act.contact) dl.contact = String(act.contact).trim();
      if (act.password && String(act.password).length >= 6) dl.passHash = await hashDealerPassword(String(act.password));
      appliedCount++;
      logs.push(`Bayi güncellendi: ${dl.company} (${dl.tier}, ${dl.active ? 'Aktif' : 'Pasif'}).`);
    } else if (t === 'update_order_status') {
      const oid = String(act.orderId || '').trim().toUpperCase();
      const ord = (state.orders || []).find(o => String(o.id || '').toUpperCase() === oid);
      if (!ord) {
        logs.push(`Uyarı: ${oid} siparişi bulunamadı.`);
        continue;
      }
      ord.status = String(act.status || ord.status);
      appliedCount++;
      logs.push(`${ord.id} sipariş durumu "${ord.status}" olarak güncellendi.`);
    } else if (t === 'update_settings') {
      if (act.bankName) state.settings.bankName = String(act.bankName).trim();
      if (act.ibanUSD) state.settings.ibanUSD = String(act.ibanUSD).trim();
      if (act.ibanTRY) state.settings.ibanTRY = String(act.ibanTRY).trim();
      if (act.salesWhatsapp) state.settings.salesWhatsapp = String(act.salesWhatsapp).replace(/\D+/g, '');
      if (act.salesEmail) state.settings.salesEmail = String(act.salesEmail).trim();
      if (!state.settings.adminAccount) state.settings.adminAccount = {};
      if (act.companyLegal) state.settings.adminAccount.companyLegal = String(act.companyLegal).trim();
      if (act.companyTax) state.settings.adminAccount.companyTax = String(act.companyTax).trim();
      if (act.companyAddress) state.settings.adminAccount.companyAddress = String(act.companyAddress).trim();
      appliedCount++;
      logs.push('Kurumsal banka, iletişim veya proforma ayarları güncellendi.');
    }
  }
  return { appliedCount, logs };
}

const ALLOWED_GITHUB_EDIT_FILES = [
  'index.html',
  'panel/index.html',
  'magaza/index.html',
  'simulator/index.html',
  '404.html',
  'robots.txt',
  '_headers',
  'manifest.webmanifest',
  'js/portal-app.js'
];

function extractFocusedFileContext(fullText, promptText, maxChars = 48000) {
  if (fullText.length <= maxChars) return { excerpt: fullText, truncated: false };
  const lines = fullText.split('\n');
  const keywords = String(promptText || '')
    .toLowerCase()
    .split(/[^a-z0-9ğüşıöç]+/i)
    .filter(w => w.length >= 3 && !['için', 'olarak', 'olan', 'yap', 'değiştir', 'ekle', 'güncelle', 'lütfen', 'dosya', 'sayfa'].includes(w));

  const hitLines = new Set();
  // Always include top section (head/hero) and footer
  for (let i = 0; i < Math.min(180, lines.length); i++) hitLines.add(i);
  for (let i = Math.max(0, lines.length - 100); i < lines.length; i++) hitLines.add(i);

  lines.forEach((ln, idx) => {
    const low = ln.toLowerCase();
    if (keywords.some(kw => low.includes(kw))) {
      for (let k = Math.max(0, idx - 12); k <= Math.min(lines.length - 1, idx + 12); k++) hitLines.add(k);
    }
  });

  const sorted = Array.from(hitLines).sort((a, b) => a - b);
  let out = '';
  let prev = -2;
  for (const idx of sorted) {
    if (out.length > maxChars) break;
    if (idx > prev + 1) out += `\n/* ... satır ${idx + 1} ... */\n`;
    out += lines[idx] + '\n';
    prev = idx;
  }
  return { excerpt: out, truncated: true };
}

async function fetchGithubFile(cfg, relFile) {
  const fullPath = cfg.githubRootPath ? `${cfg.githubRootPath}/${relFile}` : relFile;
  const apiUrl = `https://api.github.com/repos/${cfg.githubRepo}/contents/${fullPath}?ref=${encodeURIComponent(cfg.githubBranch)}`;
  const res = await fetch(apiUrl, {
    headers: {
      'Authorization': `Bearer ${cfg.githubToken}`,
      'Accept': 'application/vnd.github+json',
      'User-Agent': 'ecorptech-ai-command-center'
    }
  });
  const data = await res.json();
  if (!res.ok) {
    return { ok: false, error: data?.message || `GitHub HTTP ${res.status}`, fullPath };
  }
  return {
    ok: true,
    sha: data.sha,
    fullPath,
    content: base64ToUtf8(data.content || '')
  };
}

async function commitGithubFile(cfg, relFile, sha, newContent, commitMessage) {
  const fullPath = cfg.githubRootPath ? `${cfg.githubRootPath}/${relFile}` : relFile;
  const apiUrl = `https://api.github.com/repos/${cfg.githubRepo}/contents/${fullPath}`;
  const res = await fetch(apiUrl, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${cfg.githubToken}`,
      'Accept': 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'ecorptech-ai-command-center'
    },
    body: JSON.stringify({
      message: commitMessage || `AI Komuta Asistanı revizyonu: ${relFile}`,
      content: utf8ToBase64(newContent),
      sha,
      branch: cfg.githubBranch
    })
  });
  const data = await res.json();
  if (!res.ok) {
    return { ok: false, error: data?.message || `GitHub Commit HTTP ${res.status}` };
  }
  return {
    ok: true,
    commitSha: data?.commit?.sha || '',
    commitUrl: data?.commit?.html_url || ''
  };
}

export async function onRequest(context) {
  const { request, env } = context;
  const method = request.method.toUpperCase();
  if (method === 'OPTIONS') return new Response(null, { status: 204 });

  const reqUrlObj = new URL(request.url);
  const earlySubPath = reqUrlObj.pathname.replace(/^\/api\/?/, '').replace(/\/+$/, '');

  // Public Hotlink-Safe Image Proxy (strictly whitelisted to router-switch.com product images)
  if (earlySubPath === 'image-proxy' && method === 'GET') {
    const rawTarget = reqUrlObj.searchParams.get('url') || '';
    if (!isValidRsProductImage(rawTarget)) {
      return new Response('Invalid image source', { status: 400 });
    }
    try {
      const imgRes = await fetch(normalizeRsUrl(rawTarget), {
        headers: {
          'User-Agent': RS_BROWSER_HEADERS['User-Agent'],
          'Referer': 'https://www.router-switch.com/',
          'Accept': 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8'
        },
        redirect: 'follow'
      });
      if (!imgRes.ok) return new Response('Upstream image unavailable', { status: 502 });
      const ct = imgRes.headers.get('content-type') || 'image/jpeg';
      if (!ct.toLowerCase().startsWith('image/')) return new Response('Not an image', { status: 415 });
      return new Response(imgRes.body, {
        status: 200,
        headers: {
          'Content-Type': ct,
          'Cache-Control': 'public, max-age=604800, s-maxage=2592000',
          'X-Content-Type-Options': 'nosniff'
        }
      });
    } catch (e) {
      return new Response('Proxy fetch failed', { status: 502 });
    }
  }

  const d1 = getD1(env);
  if (!d1) {
    return jsonResp({ ok: false, d1Bound: false, error: 'D1_NOT_BOUND' }, 200);
  }

  try {
    await ensureInitialized(d1);
  } catch (initErr) {
    return jsonResp({ ok: false, d1Bound: true, error: 'D1_INIT_ERROR', message: String(initErr?.message || initErr) }, 500);
  }

  const url = new URL(request.url);
  const subPath = url.pathname.replace(/^\/api\/?/, '').replace(/\/+$/, '');

  try {
    if (subPath === 'health' && method === 'GET') {
      const [ver, invCnt, dlCnt, ordCnt] = await Promise.all([
        getStateVersion(d1),
        d1.prepare(`SELECT COUNT(*) AS c FROM inventory`).first(),
        d1.prepare(`SELECT COUNT(*) AS c FROM dealers`).first(),
        d1.prepare(`SELECT COUNT(*) AS c FROM orders`).first()
      ]);
      return jsonResp({ ok: true, d1Bound: true, version: ver, counts: { inventory: Number(invCnt?.c) || 0, dealers: Number(dlCnt?.c) || 0, orders: Number(ordCnt?.c) || 0 } });
    }

    if (subPath === 'state' && method === 'GET') {
      const isAdmin = await verifyAdminSession(d1, request);
      const dealerRow = !isAdmin ? await verifyDealerSession(d1, request) : null;
      const role = isAdmin ? 'admin' : (dealerRow ? 'dealer' : 'guest');

      const settings = await getKvJson(d1, 'settings', INITIAL_SEED_DB.settings);
      await maybeSyncEdgeRates(d1, settings, false);

      const currentVersion = await getStateVersion(d1);
      const sinceParam = Number(url.searchParams.get('since') || 0);
      const expectedRole = url.searchParams.get('role') || '';

      if (sinceParam > 0 && sinceParam === currentVersion && (!expectedRole || expectedRole === role)) {
        return jsonResp({ ok: true, d1Bound: true, unchanged: true, role, version: currentVersion });
      }
      const state = await buildScopedState(d1, role, dealerRow);
      return jsonResp({ ok: true, d1Bound: true, unchanged: false, role, version: currentVersion, state });
    }

    if (subPath === 'admin/login' && method === 'POST') {
      const body = await request.json();
      const now = Date.now();
      const lock = await getKvJson(d1, 'admin_lock', { fails: 0, until: 0 });
      if (Number(lock.until) > now) {
        return jsonResp({ ok: false, d1Bound: true, error: `Çok fazla hatalı deneme. Güvenlik kilidi ${Math.ceil((Number(lock.until) - now) / 60000)} dakika sonra açılacak.` }, 429);
      }
      if (body.hp && String(body.hp).trim() !== '') {
        await setKvValue(d1, 'admin_lock', JSON.stringify({ fails: ADMIN_MAX_ATTEMPTS, until: now + ADMIN_LOCKOUT_MS }));
        return jsonResp({ ok: false, d1Bound: true, error: 'Güvenlik doğrulaması başarısız.' }, 403);
      }
      const adminAuth = await getKvJson(d1, 'admin_auth', DEFAULT_ADMIN_AUTH);
      const uOk = timingSafeEqualStr(String(body.uHash || ''), String(adminAuth.userDigest || DEFAULT_ADMIN_AUTH.userDigest));
      const pOk = timingSafeEqualStr(String(body.pHash || ''), String(adminAuth.passDigest || DEFAULT_ADMIN_AUTH.passDigest));
      if (!uOk || !pOk) {
        const fails = (Number(lock.until) && Number(lock.until) <= now ? 0 : Number(lock.fails || 0)) + 1;
        const until = fails >= ADMIN_MAX_ATTEMPTS ? now + ADMIN_LOCKOUT_MS : 0;
        await setKvValue(d1, 'admin_lock', JSON.stringify({ fails, until }));
        return jsonResp({ ok: false, d1Bound: true, error: until ? '5 hatalı deneme tespit edildi. Giriş 15 dakika süreyle kilitlendi.' : `Kimlik bilgisi doğrulanamadı. Kalan deneme hakkı: ${ADMIN_MAX_ATTEMPTS - fails}` }, 401);
      }
      await setKvValue(d1, 'admin_lock', JSON.stringify({ fails: 0, until: 0 }));
      const adminToken = generateTokenHex();
      await d1.batch([
        d1.prepare(`DELETE FROM admin_sessions WHERE created_at < ?`).bind(now - ADMIN_MAX_SESSION_MS),
        d1.prepare(`INSERT INTO admin_sessions (token, created_at, last_active_at) VALUES (?, ?, ?)`).bind(adminToken, now, now)
      ]);
      const version = await getStateVersion(d1);
      const state = await buildScopedState(d1, 'admin', null);
      return jsonResp({ ok: true, d1Bound: true, adminToken, version, state });
    }

    if (subPath === 'admin/logout' && method === 'POST') {
      const tok = (request.headers.get('X-Admin-Token') || '').trim();
      if (tok) await d1.prepare(`DELETE FROM admin_sessions WHERE token = ?`).bind(tok).run();
      return jsonResp({ ok: true, d1Bound: true });
    }

    if (subPath === 'admin/state' && method === 'PUT') {
      if (!(await verifyAdminSession(d1, request))) return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED' }, 401);
      const body = await request.json();
      if (!body || !body.state) return jsonResp({ ok: false, d1Bound: true, error: 'INVALID_PAYLOAD' }, 400);
      const version = await persistFullAdminState(d1, body.state);
      return jsonResp({ ok: true, d1Bound: true, version });
    }

    if (subPath === 'admin/credentials' && method === 'POST') {
      if (!(await verifyAdminSession(d1, request))) return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED' }, 401);
      const body = await request.json();
      const adminAuth = await getKvJson(d1, 'admin_auth', DEFAULT_ADMIN_AUTH);
      if (!timingSafeEqualStr(String(body.curPassHash || ''), String(adminAuth.passDigest || DEFAULT_ADMIN_AUTH.passDigest))) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Mevcut yönetici parolası doğrulanamadı!' }, 403);
      }
      if (body.newUserDigest && String(body.newUserDigest).length === 64) adminAuth.userDigest = String(body.newUserDigest);
      if (body.newPassDigest && String(body.newPassDigest).length === 64) adminAuth.passDigest = String(body.newPassDigest);
      adminAuth.updatedAt = new Date().toISOString();
      await setKvValue(d1, 'admin_auth', JSON.stringify(adminAuth));
      const version = await bumpStateVersion(d1);
      return jsonResp({ ok: true, d1Bound: true, version });
    }

    if (subPath === 'dealer/login' && method === 'POST') {
      const body = await request.json();
      const u = String(body.username || '').trim().toLowerCase();
      const p = String(body.password || '');
      const allDealers = await d1.prepare(`SELECT id, username, tier, active, pass_hash, payload FROM dealers`).all();
      const row = (allDealers.results || []).find(r => {
        if (String(r.username).toLowerCase() === u) return true;
        try { return String(JSON.parse(r.payload || '{}').email || '').toLowerCase() === u; } catch (e) { return false; }
      });
      if (!row || Number(row.active) === 0) {
        return jsonResp({ ok: false, d1Bound: true, error: row && Number(row.active) === 0 ? 'Bu bayi hesabı pasif durumdadır.' : 'Bayi kullanıcı adı veya parola hatalı.' }, 401);
      }
      if (!timingSafeEqualStr(await hashDealerPassword(p), String(row.pass_hash || ''))) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Bayi kullanıcı adı veya parola hatalı.' }, 401);
      }
      const now = Date.now(), dealerToken = generateTokenHex();
      await d1.batch([
        d1.prepare(`DELETE FROM dealer_sessions WHERE expires_at <= ?`).bind(now),
        d1.prepare(`INSERT INTO dealer_sessions (token, dealer_id, created_at, expires_at) VALUES (?, ?, ?, ?)`).bind(dealerToken, String(row.id), now, now + DEALER_MAX_SESSION_MS)
      ]);
      const scoped = await buildScopedState(d1, 'dealer', row);
      return jsonResp({ ok: true, d1Bound: true, dealerToken, dealer: scoped.dealers[0], state: scoped, version: await getStateVersion(d1) });
    }

    if (subPath === 'dealer/quick-login' && method === 'POST') {
      const settings = await getKvJson(d1, 'settings', INITIAL_SEED_DB.settings);
      if (settings.showDemoQuickLogin === false) return jsonResp({ ok: false, d1Bound: true, error: 'Demo hızlı giriş özelliği kapalıdır.' }, 403);
      const body = await request.json();
      const key = String(body.keyOrId || '').trim().toLowerCase();
      const row = await d1.prepare(`SELECT id, username, tier, active, pass_hash, payload FROM dealers WHERE LOWER(id) = ? OR LOWER(username) = ?`).bind(key, key).first();
      if (!row || Number(row.active) === 0) return jsonResp({ ok: false, d1Bound: true, error: 'Demo bayi hesabı bulunamadı veya pasif.' }, 404);
      const now = Date.now(), dealerToken = generateTokenHex();
      await d1.prepare(`INSERT INTO dealer_sessions (token, dealer_id, created_at, expires_at) VALUES (?, ?, ?, ?)`).bind(dealerToken, String(row.id), now, now + DEALER_MAX_SESSION_MS).run();
      const scoped = await buildScopedState(d1, 'dealer', row);
      return jsonResp({ ok: true, d1Bound: true, dealerToken, dealer: scoped.dealers[0], state: scoped, version: await getStateVersion(d1) });
    }

    if (subPath === 'dealer/register' && method === 'POST') {
      const body = await request.json();
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');
      const company = String(body.company || '').trim();
      const vkn = String(body.vkn || '').trim();
      const contact = String(body.contact || '').trim();
      if (username.length < 3 || password.length < 6 || !company || !vkn || !contact) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Lütfen tüm zorunlu alanları ve en az 6 karakterli parolanızı girin.' }, 400);
      }
      const existing = await d1.prepare(`SELECT id FROM dealers WHERE LOWER(username) = ?`).bind(username).first();
      if (existing) return jsonResp({ ok: false, d1Bound: true, error: 'Bu kullanıcı adı zaten kayıtlı.' }, 409);

      const now = Date.now(), dealerId = 'd' + now, passHash = await hashDealerPassword(password), dealerToken = generateTokenHex();
      const dealerPayload = { id: dealerId, username, company, vkn, contact, email: String(body.email || '').trim(), phone: String(body.phone || '').trim(), address: '', tier: 'standard', active: true };
      const notifPayload = { id: now, icon: 'building-2', color: 'text-emerald-400', title: `Yeni B2B Bayi Başvurusu: ${company}`, desc: `${vkn} · Yetkili: ${contact}`, time: 'Az önce', tab: 'settings' };
      await d1.batch([
        d1.prepare(`INSERT INTO dealers (id, username, tier, active, pass_hash, sort_idx, payload, updated_at) VALUES (?, ?, 'standard', 1, ?, 0, ?, ?)`).bind(dealerId, username, passHash, JSON.stringify(dealerPayload), now),
        d1.prepare(`INSERT INTO notifications (id, created_at, sort_idx, payload) VALUES (?, ?, 0, ?)`).bind(now, now, JSON.stringify(notifPayload)),
        d1.prepare(`INSERT INTO dealer_sessions (token, dealer_id, created_at, expires_at) VALUES (?, ?, ?, ?)`).bind(dealerToken, dealerId, now, now + DEALER_MAX_SESSION_MS),
        d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES ('state_version', ?, ?)`).bind(String(now), now)
      ]);
      const dRow = await d1.prepare(`SELECT id, username, tier, active, pass_hash, payload FROM dealers WHERE id = ?`).bind(dealerId).first();
      return jsonResp({ ok: true, d1Bound: true, dealerToken, dealer: dealerPayload, state: await buildScopedState(d1, 'dealer', dRow), version: now });
    }

    if (subPath === 'dealer/profile' && method === 'PUT') {
      const dRow = await verifyDealerSession(d1, request);
      if (!dRow) return jsonResp({ ok: false, d1Bound: true, error: 'Bayi oturumunuz sona erdi.' }, 401);
      const body = await request.json();
      const newUsername = String(body.username || '').trim().toLowerCase();
      if (newUsername.length < 3) return jsonResp({ ok: false, d1Bound: true, error: 'Kullanıcı adı en az 3 karakter olmalıdır.' }, 400);
      const taken = await d1.prepare(`SELECT id FROM dealers WHERE LOWER(username) = ? AND id != ?`).bind(newUsername, String(dRow.id)).first();
      if (taken) return jsonResp({ ok: false, d1Bound: true, error: 'Bu kullanıcı adı başka bir kurumsal bayi tarafından kullanılıyor.' }, 409);

      let nextPassHash = String(dRow.pass_hash || '');
      const usernameChanged = newUsername !== String(dRow.username).toLowerCase();
      const newPassword = String(body.newPassword || '');
      if (usernameChanged || newPassword.length > 0) {
        const curPassword = String(body.currentPassword || '');
        if (!curPassword || !timingSafeEqualStr(await hashDealerPassword(curPassword), nextPassHash)) {
          return jsonResp({ ok: false, d1Bound: true, error: 'Mevcut şifreniz doğrulanamadı.' }, 403);
        }
        if (newPassword.length > 0) {
          if (newPassword.length < 6) return jsonResp({ ok: false, d1Bound: true, error: 'Yeni şifre en az 6 karakter olmalıdır.' }, 400);
          nextPassHash = await hashDealerPassword(newPassword);
        }
      }
      const updatedDealer = {
        ...parseDealerRow(dRow, false),
        username: newUsername,
        company: String(body.company || '').trim() || 'Kurumsal Bayi',
        vkn: String(body.vkn || '').trim(),
        contact: String(body.contact || '').trim(),
        email: String(body.email || '').trim(),
        phone: String(body.phone || '').trim(),
        address: String(body.address || '').trim()
      };
      const now = Date.now();
      await d1.batch([
        d1.prepare(`UPDATE dealers SET username = ?, pass_hash = ?, payload = ?, updated_at = ? WHERE id = ?`).bind(newUsername, nextPassHash, JSON.stringify(updatedDealer), now, String(dRow.id)),
        d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES ('state_version', ?, ?)`).bind(String(now), now)
      ]);
      return jsonResp({ ok: true, d1Bound: true, dealer: updatedDealer, version: now });
    }

    if (subPath === 'dealer/logout' && method === 'POST') {
      const tok = (request.headers.get('X-Dealer-Token') || '').trim();
      if (tok) await d1.prepare(`DELETE FROM dealer_sessions WHERE token = ?`).bind(tok).run();
      return jsonResp({ ok: true, d1Bound: true });
    }

    if (subPath === 'orders' && method === 'POST') {
      const body = await request.json();
      const ord = body?.order;
      if (!ord || !ord.id || !Array.isArray(ord.items) || ord.items.length === 0) return jsonResp({ ok: false, d1Bound: true, error: 'Geçersiz sipariş verisi.' }, 400);
      const dRow = await verifyDealerSession(d1, request);
      if (dRow) ord.dealerId = String(dRow.id);
      const now = Date.now();
      const stmts = [
        d1.prepare(`INSERT OR REPLACE INTO orders (id, dealer_id, company, status, created_at, sort_idx, payload) VALUES (?, ?, ?, ?, ?, 0, ?)`)
          .bind(String(ord.id), ord.dealerId ? String(ord.dealerId) : null, String(ord.company || 'Kurumsal'), String(ord.status || 'Teklif İnceleniyor'), now, JSON.stringify(ord))
      ];
      if (body.deductStock !== false) {
        for (const item of ord.items) {
          const qty = Math.max(0, Number(item.qty) || 0);
          if (item.sku && qty > 0) {
            const invRow = await d1.prepare(`SELECT id, stock, payload FROM inventory WHERE sku = ?`).bind(String(item.sku)).first();
            if (invRow) {
              const newStock = Math.max(0, (Number(invRow.stock) || 0) - qty);
              let pl = {};
              try { pl = JSON.parse(invRow.payload || '{}'); } catch (e) {}
              pl.stock = newStock;
              stmts.push(d1.prepare(`UPDATE inventory SET stock = ?, payload = ?, updated_at = ? WHERE id = ?`).bind(newStock, JSON.stringify(pl), now, Number(invRow.id)));
            }
          }
        }
      }
      const notif = { id: now, icon: 'shopping-bag', color: 'text-cyan-400', title: `Yeni B2B Sipariş: ${ord.id}`, desc: `${ord.company} · ${ord.items.length} kalem`, time: 'Az önce', tab: 'orders' };
      stmts.push(
        d1.prepare(`INSERT INTO notifications (id, created_at, sort_idx, payload) VALUES (?, ?, 0, ?)`).bind(now, now, JSON.stringify(notif)),
        d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES ('state_version', ?, ?)`).bind(String(now), now)
      );
      await runChunkedBatch(d1, stmts, 50);
      return jsonResp({ ok: true, d1Bound: true, orderId: ord.id, version: now });
    }

    if (subPath === 'ai-requests' && method === 'POST') {
      const body = await request.json();
      const reqItem = body?.aiRequest;
      if (!reqItem || !reqItem.id) return jsonResp({ ok: false, d1Bound: true, error: 'Geçersiz talep verisi.' }, 400);
      const dRow = await verifyDealerSession(d1, request);
      if (dRow) reqItem.dealerId = String(dRow.id);
      const now = Date.now();
      const notif = { id: now, icon: 'cpu', color: 'text-cyan-400', title: `Yeni Pre-Sales Talebi: ${reqItem.id}`, desc: `${reqItem.company || 'Kurumsal Müşteri'} özel mimari proje talebi gönderdi.`, time: 'Az önce', tab: 'ailab' };
      await d1.batch([
        d1.prepare(`INSERT OR REPLACE INTO ai_requests (id, dealer_id, company, created_at, sort_idx, payload) VALUES (?, ?, ?, ?, 0, ?)`).bind(String(reqItem.id), reqItem.dealerId ? String(reqItem.dealerId) : null, String(reqItem.company || 'Kurumsal'), now, JSON.stringify(reqItem)),
        d1.prepare(`INSERT INTO notifications (id, created_at, sort_idx, payload) VALUES (?, ?, 0, ?)`).bind(now, now, JSON.stringify(notif)),
        d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES ('state_version', ?, ?)`).bind(String(now), now)
      ]);
      return jsonResp({ ok: true, d1Bound: true, requestId: reqItem.id, version: now });
    }

    if (subPath === 'rates/sync' && method === 'POST') {
      const settings = await getKvJson(d1, 'settings', INITIAL_SEED_DB.settings);
      const res = await maybeSyncEdgeRates(d1, settings, true);
      const version = res.version || (await getStateVersion(d1));
      return jsonResp({ ok: true, d1Bound: true, updated: res.updated, settings: sanitizePublicSettings(res.settings), version });
    }

    if (subPath === 'admin/rs-image-search' && method === 'POST') {
      if (!(await verifyAdminSession(d1, request))) {
        return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED' }, 401);
      }
      const body = await request.json();
      const sku = String(body.sku || '').trim();
      const title = String(body.title || '').trim();
      const brand = String(body.brand || '').trim();
      if (!sku && !title) {
        return jsonResp({ ok: false, d1Bound: true, error: 'SKU veya ürün adı gereklidir.' }, 400);
      }
      const result = await searchRouterSwitchProductImages(sku, title, brand);
      return jsonResp({ ok: true, d1Bound: true, ...result });
    }

    if (subPath === 'admin/ai-status' && method === 'GET') {
      if (!(await verifyAdminSession(d1, request))) {
        return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED' }, 401);
      }
      const cfg = getAiEnvConfig(env);
      return jsonResp({
        ok: true,
        d1Bound: true,
        geminiConfigured: Boolean(cfg.geminiKey),
        geminiModel: cfg.geminiModel,
        githubConfigured: Boolean(cfg.githubToken),
        githubRepo: cfg.githubRepo,
        githubBranch: cfg.githubBranch,
        githubRootPath: cfg.githubRootPath,
        editableFiles: ALLOWED_GITHUB_EDIT_FILES
      });
    }

    if (subPath === 'admin/ai-command' && method === 'POST') {
      if (!(await verifyAdminSession(d1, request))) {
        return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED' }, 401);
      }
      const cfg = getAiEnvConfig(env);
      if (!cfg.geminiKey) {
        return jsonResp({
          ok: false,
          d1Bound: true,
          error: 'GEMINI_KEY_MISSING',
          message: 'Cloudflare Pages -> Settings -> Variables and Secrets bölümüne GEMINI_API_KEY değişkenini ekleyin ve yayını yenileyin.'
        }, 400);
      }

      const body = await request.json();
      const prompt = String(body.prompt || '').trim();
      const mode = body.mode === 'github' ? 'github' : 'd1';
      if (!prompt) return jsonResp({ ok: false, d1Bound: true, error: 'Lütfen bir komut yazın.' }, 400);

      if (mode === 'd1') {
        const liveState = await buildScopedState(d1, 'admin', null);
        const snapshot = buildD1SnapshotForAi(liveState);
        const sysPrompt = [
          'Sen e-corptech B2B Bayi Portalı Yönetim Komuta Merkezinin resmi Gemini AI asistanısın.',
          'Yalnızca geçerli JSON döndür. Markdown veya ekstra açıklama ekleme.',
          'Döndüreceğin JSON formatı:',
          '{',
          '  "reply": "Yöneticiye Türkçe, net ve kısa özet açıklama",',
          '  "actions": [ ... ]',
          '}',
          'Desteklenen action türleri (sadece yöneticinin istediği değişiklikleri üret):',
          '- {"type":"bulk_price_pct","brand":"Cisco|Huawei|NVIDIA|Dell|ALL","category":"Switch|Server|AP|SFP|DAC Kablo|Router|Güvenlik|Aksesuar|ALL","sku":"","pct":5}',
          '- {"type":"update_product","sku":"C9300-48P-A","priceUSD":4500,"listPriceUSD":15376.8,"stock":30,"stockDelta":0,"active":true,"title":"","spec":""}',
          '- {"type":"add_product","sku":"...","brand":"Cisco","category":"Switch","title":"...","priceUSD":1000,"listPriceUSD":2500,"stock":10,"spec":"..."}',
          '- {"type":"link_config","targetSku":"C9300-48P-A","accessorySku":"PWR-C1-715WAC-P","group":"Yedek Güç (PSU)|Stack Kit|Optik Modül (SFP/QSFP)|Uplink / Ağ Kartı|DAC / Kablo|Aksesuar / Lisans","required":true,"defaultQty":1,"note":"..."}',
          '- {"type":"update_tiers","standard":3,"gold":10,"integrator":16}',
          '- {"type":"update_rates","rateMode":"auto|manual","rateBufferPct":1.5,"effectiveUSD":52.0,"effectiveEUR":56.0}',
          '- {"type":"add_dealer","username":"firma1","password":"...","company":"...","vkn":"...","contact":"...","tier":"standard|gold|integrator"}',
          '- {"type":"update_dealer","username":"netas","tier":"integrator","active":true}',
          '- {"type":"update_order_status","orderId":"ECP-2026-8942","status":"Proforma Onaylandı|Havale/EFT Bekleniyor|Sevkiyatta / Kargoda|Teslim Edildi"}',
          '- {"type":"update_settings","bankName":"...","ibanUSD":"...","ibanTRY":"...","salesWhatsapp":"905531767427","salesEmail":"...","companyLegal":"...","companyTax":"...","companyAddress":"..."}',
          'Eğer kullanıcı yalnızca soru soruyorsa (analiz/rapor istiyorsa) actions dizisini boş [] bırak ve cevabı reply içine yaz.'
        ].join('\n');

        const userMsg = `MEVCUT CANLI D1 VERİTABANI ÖZETİ:\n${JSON.stringify(snapshot)}\n\nYÖNETİCİ KOMUTU:\n${prompt}`;
        const aiRes = await callGeminiJson(cfg.geminiKey, cfg.geminiModel, sysPrompt, userMsg);
        if (!aiRes.ok) {
          return jsonResp({ ok: false, d1Bound: true, error: 'GEMINI_ERROR', message: aiRes.error }, 502);
        }
        return jsonResp({
          ok: true,
          d1Bound: true,
          mode: 'd1',
          model: aiRes.model,
          reply: String(aiRes.data?.reply || 'Plan hazırlandı.'),
          actions: Array.isArray(aiRes.data?.actions) ? aiRes.data.actions : []
        });
      }

      // GITHUB APPROVED REVISION MODE
      if (!cfg.githubToken) {
        return jsonResp({
          ok: false,
          d1Bound: true,
          error: 'GITHUB_TOKEN_MISSING',
          message: 'Onaylı GitHub kod/metin revizyonu için Cloudflare Pages -> Settings -> Variables and Secrets bölümüne GITHUB_TOKEN ekleyin.'
        }, 400);
      }

      const targetFile = String(body.targetFile || 'index.html').trim();
      if (!ALLOWED_GITHUB_EDIT_FILES.includes(targetFile)) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Bu dosya güvenlik politikası gereği düzenlenemez.' }, 400);
      }

      const ghFile = await fetchGithubFile(cfg, targetFile);
      if (!ghFile.ok) {
        return jsonResp({ ok: false, d1Bound: true, error: 'GITHUB_READ_ERROR', message: `GitHub dosyası okunamadı (${ghFile.fullPath}): ${ghFile.error}` }, 502);
      }

      const ctx = extractFocusedFileContext(ghFile.content, prompt, 46000);
      const ghSysPrompt = [
        'Sen kıdemli bir web mühendisisin. Kullanıcının isteğine göre verilen hedef dosyada küçük, güvenli ve tam eşleşen arama-değiştirme (find/replace) yamaları üreteceksin.',
        'Yalnızca geçerli JSON döndür:',
        '{',
        '  "reply": "Yapılacak değişikliğin Türkçe kısa özeti",',
        '  "commitMessage": "Kısa commit mesajı",',
        '  "patches": [ { "find": "dosyada BİREBİR geçen mevcut kod parçası", "replace": "yeni kod parçası", "reason": "neden" } ]',
        '}',
        'KURAL: "find" alanı verilen dosya içeriğinde karakteri karakterine BİREBİR ve tekil olarak geçmelidir.'
      ].join('\n');

      const ghUserMsg = `HEDEF DOSYA: ${targetFile}\nDOSYA İÇERİĞİ${ctx.truncated ? ' (İlgili Bölümler)' : ''}:\n${ctx.excerpt}\n\nYÖNETİCİ REVİZYON İSTEĞİ:\n${prompt}`;
      const aiRes = await callGeminiJson(cfg.geminiKey, cfg.geminiModel, ghSysPrompt, ghUserMsg);
      if (!aiRes.ok) {
        return jsonResp({ ok: false, d1Bound: true, error: 'GEMINI_ERROR', message: aiRes.error }, 502);
      }

      const rawPatches = Array.isArray(aiRes.data?.patches) ? aiRes.data.patches : [];
      const verifiedPatches = [];
      for (const pt of rawPatches) {
        if (!pt || !pt.find || typeof pt.replace !== 'string') continue;
        const occurrences = ghFile.content.split(pt.find).length - 1;
        if (occurrences === 1) {
          verifiedPatches.push({ find: pt.find, replace: pt.replace, reason: String(pt.reason || '') });
        }
      }

      return jsonResp({
        ok: true,
        d1Bound: true,
        mode: 'github',
        model: aiRes.model,
        targetFile,
        fullPath: ghFile.fullPath,
        reply: String(aiRes.data?.reply || 'GitHub revizyon yaması hazırlandı.'),
        commitMessage: String(aiRes.data?.commitMessage || `AI Revizyon: ${targetFile}`),
        patches: verifiedPatches,
        rejectedCount: rawPatches.length - verifiedPatches.length
      });
    }

    if (subPath === 'admin/ai-execute-d1' && method === 'POST') {
      if (!(await verifyAdminSession(d1, request))) {
        return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED' }, 401);
      }
      const body = await request.json();
      const actions = Array.isArray(body.actions) ? body.actions : [];
      if (!actions.length) return jsonResp({ ok: false, d1Bound: true, error: 'Uygulanacak işlem bulunamadı.' }, 400);

      const liveState = await buildScopedState(d1, 'admin', null);
      const result = await applyValidatedD1Actions(liveState, actions);
      const version = await persistFullAdminState(d1, liveState);
      const freshState = await buildScopedState(d1, 'admin', null);

      return jsonResp({
        ok: true,
        d1Bound: true,
        appliedCount: result.appliedCount,
        logs: result.logs,
        version,
        state: freshState
      });
    }

    if (subPath === 'admin/github-commit' && method === 'POST') {
      if (!(await verifyAdminSession(d1, request))) {
        return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED' }, 401);
      }
      const cfg = getAiEnvConfig(env);
      if (!cfg.githubToken) {
        return jsonResp({ ok: false, d1Bound: true, error: 'GITHUB_TOKEN tanımlı değil.' }, 400);
      }
      const body = await request.json();
      const targetFile = String(body.targetFile || '').trim();
      const patches = Array.isArray(body.patches) ? body.patches : [];
      const commitMessage = String(body.commitMessage || `AI Revizyon: ${targetFile}`).trim();

      if (!ALLOWED_GITHUB_EDIT_FILES.includes(targetFile) || !patches.length) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Geçersiz dosya veya boş yama.' }, 400);
      }

      const ghFile = await fetchGithubFile(cfg, targetFile);
      if (!ghFile.ok) {
        return jsonResp({ ok: false, d1Bound: true, error: `GitHub okuma hatası: ${ghFile.error}` }, 502);
      }

      let updatedContent = ghFile.content;
      let applied = 0;
      for (const pt of patches) {
        if (pt && pt.find && typeof pt.replace === 'string' && updatedContent.split(pt.find).length - 1 === 1) {
          updatedContent = updatedContent.replace(pt.find, pt.replace);
          applied++;
        }
      }
      if (applied === 0) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Yama güncel dosyayla eşleşmedi (dosya yakın zamanda değişmiş olabilir).' }, 409);
      }

      const commitRes = await commitGithubFile(cfg, targetFile, ghFile.sha, updatedContent, commitMessage);
      if (!commitRes.ok) {
        return jsonResp({ ok: false, d1Bound: true, error: commitRes.error }, 502);
      }

      return jsonResp({
        ok: true,
        d1Bound: true,
        appliedPatches: applied,
        targetFile,
        fullPath: ghFile.fullPath,
        commitSha: commitRes.commitSha,
        commitUrl: commitRes.commitUrl
      });
    }

    return jsonResp({ ok: false, d1Bound: true, error: 'NOT_FOUND', path: subPath }, 404);
  } catch (err) {
    return jsonResp({ ok: false, d1Bound: true, error: 'SERVER_ERROR', message: String(err?.message || err) }, 500);
  }
}
