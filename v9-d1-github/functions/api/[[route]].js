// e-corptech B2B Portal — Cloudflare Pages Functions + D1 Gercek Zamanli Bulut API
import { INITIAL_SEED_DB, DEFAULT_ADMIN_AUTH, DEALER_HASH_SALT } from './seed-data.js';
import { TEK_DUZEN_STOK_V40 } from './tek-duzen-stok-data.js';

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

function getR2(env) {
  if (!env) return null;
  return env.R2 || env.MEDIA_BUCKET || env.IMAGES_BUCKET || null;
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

const DEMO_DEALER_IDS = ['d1', 'd2', 'd3'];

function isDemoQuickLoginAllowed(env) {
  const raw = String((env && (env.ALLOW_DEMO_QUICK_LOGIN || env.DEMO_QUICK_LOGIN)) || '').trim().toLowerCase();
  return raw === '1' || raw === 'true';
}

function safeSkuInput(raw) {
  const s = String(raw || '').trim().toUpperCase();
  return /^[A-Z0-9][A-Z0-9 ._\/=+-]{1,47}$/.test(s) ? s : '';
}

async function registerDealerLoginFailure(d1, lockKey, prevLock, now) {
  const fails = (Number(prevLock.until) && Number(prevLock.until) <= now ? 0 : Number(prevLock.fails || 0)) + 1;
  const until = fails >= ADMIN_MAX_ATTEMPTS ? now + ADMIN_LOCKOUT_MS : 0;
  await setKvValue(d1, lockKey, JSON.stringify({ fails, until }));
  return { fails, until };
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
    d1.prepare(`CREATE TABLE IF NOT EXISTS dealer_sessions (token TEXT PRIMARY KEY, dealer_id TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL)`),
    d1.prepare(`CREATE TABLE IF NOT EXISTS product_media (media_key TEXT PRIMARY KEY, sku TEXT NOT NULL DEFAULT '', mime_type TEXT NOT NULL DEFAULT 'image/webp', data_b64 TEXT NOT NULL, byte_size INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL)`),
    d1.prepare(`CREATE INDEX IF NOT EXISTS idx_product_media_sku ON product_media(sku)`)
  ]);
}

let _mediaTableVerified = false;
async function ensureMediaTable(d1) {
  if (_mediaTableVerified) return;
  await d1.batch([
    d1.prepare(`CREATE TABLE IF NOT EXISTS product_media (media_key TEXT PRIMARY KEY, sku TEXT NOT NULL DEFAULT '', mime_type TEXT NOT NULL DEFAULT 'image/webp', data_b64 TEXT NOT NULL, byte_size INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL)`),
    d1.prepare(`CREATE INDEX IF NOT EXISTS idx_product_media_sku ON product_media(sku)`)
  ]);
  _mediaTableVerified = true;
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

const V30_CAT_ICONS = {
  'Switch': 'network',
  'Server & Storage': 'server',
  'Access Point': 'wifi',
  'Controller': 'sliders-horizontal',
  'SFP / Gbic': 'plug-zap',
  'Router': 'router',
  'IP Telefon': 'phone',
  'Güç Üniteleri': 'zap',
  'DAC Kablolar': 'cable',
  'Modüller & Kartlar': 'cpu'
};

function classifyHardwareV30Server(p) {
  const sku = String(p?.sku || '').trim().toUpperCase();
  const hay = `${sku} ${p?.brand || ''} ${p?.title || ''} ${p?.spec || ''}`.toUpperCase();
  if (/-(DNA)-|^CON-|\bDNA\s*(ESSENTIALS|ADVANTAGE)\b|\bTERM\s*LICENSE\b|\bLİSANS\b/.test(hay)) return 'Modüller & Kartlar';
  if (/^(CP-|DP-|ATA\d|VG\d)/.test(sku) || /\bIP\s*PHONE\b|\bIP\s*TELEFON|\bVOIP\s*PHONE/.test(hay)) return 'IP Telefon';
  if (/^(PWR-|C9K-PWR|NXA-PAC|AIR-PWRINJ|FPR\d*K-PWR)/.test(sku) || /HAZLOC\s*PWR/.test(hay)) return 'Güç Üniteleri';
  if (/-(NM)-|^IEM-|STACK-KIT|STACK\s*MODULE|NETWORK\s*MODULE|EXPANSION\s*MODULE|UPLINK\s*KARTI/.test(sku) || (
    /NETWORK\s*MODULE|EXPANSION\s*MODULE|STACK\s*MODULE|UPLINK\s*KARTI/.test(hay) && !/^(C9[23456]\d{2}L?-\d|FPR\d|C8[235]\d{2}|ISR\d|IE-\d)/.test(sku)
  )) return 'Modüller & Kartlar';
  if (
    /^(STACK-T|CAB-SPWR|CAB-)/.test(sku) ||
    /-(CU|ACU|AC|AOC)\d+(?:-\d+)?M=?$/i.test(sku) ||
    /\b(DAC|AOC)\b|TWINAX|DIRECT\s*ATTACH|ACTIVE\s*OPTICAL.*CABLE|SPLITTER\s*CABLE|PASSIVE\s*COPPER.*CABLE|ACTIVE\s*COPPER.*CABLE|STACKING\s*CABLE|STACK\s*POWER\s*CABLE/.test(hay)
  ) return 'DAC Kablolar';
  if (/^(SFP-|QSFP-|GLC-|XFP-|OSFP-|X2-|DS-SFP-|GBIC)/.test(sku) || /TRANSCEIVER|OPTİK\s*MODÜL|10GBASE-|100GBASE-|1000BASE-|25GBASE-|40GBASE-|FIBRE\s*CHANNEL.*SFP|\bX2\s*MODULE\b|\bGBIC\b/.test(hay)) return 'SFP / Gbic';
  if (/^(C9800|AIR-CT|CT55\d{2}|CT35\d{2}|WLC|AC650|AC680)/.test(sku) || /WIRELESS\s*CONTROLLER|\bWLC\b|KABLOSUZ\s*KONTROLCÜ/.test(hay)) return 'Controller';
  if (/^(CW91|C91\d{2}|AIR-AP|AE87)/.test(sku) || /ACCESS\s*POINT|AIRONET|AIRENGINE|\bWI-FI\b/.test(hay)) return 'Access Point';
  if (/^(DGX|HGX|PE-XE|UCS|R760|DL380|G894)/.test(sku) || /\bSERVER\b|\bSUNUCU\b|\bSTORAGE\b|DEPOLAMA|BLACKWELL|\bH200\b/.test(hay)) return 'Server & Storage';
  if (/^(C8200|C8300|C8500|ISR|ASR|C927|FPR|FMC|ASA)/.test(sku) || /\bROUTER\b|SD-WAN|SECROUTER|FIREWALL|NGFW|FIREPOWER/.test(hay)) return 'Router';
  if (/^(C9200|C9300|C9400|C9500|C9600|C9606|N9K|N3K|WS-C|IE-|CBS|CE68|CE88|S57)/.test(sku) || /\bSWITCH\b/.test(hay)) return 'Switch';
  if (/POWER\s*SUPPLY|POWER\s*INJECTOR|GÜÇ\s*KAYNAĞI/.test(hay)) return 'Güç Üniteleri';
  return 'Modüller & Kartlar';
}

let _v40TekDuzenChecked = false;
async function ensureTekDuzenStokV40Migrated(d1) {
  if (_v40TekDuzenChecked) return;
  const doneRow = await d1.prepare(`SELECT value FROM portal_kv WHERE key = 'tek_duzen_stok_v40_done'`).first();
  if (doneRow && doneRow.value === '1') {
    _v40TekDuzenChecked = true;
    return;
  }
  const allRows = await d1.prepare(`SELECT id, sku, category, price_usd, stock, sort_idx, payload FROM inventory ORDER BY sort_idx ASC, id ASC`).all();
  const existingList = allRows?.results || [];
  const exactMap = new Map();
  const strippedMap = new Map();
  let maxId = 3000;
  let maxSort = existingList.length;
  for (const r of existingList) {
    const up = String(r.sku || '').trim().toUpperCase();
    exactMap.set(up, r);
    strippedMap.set(up.replace(/=+$/, ''), r);
    if (Number(r.id) > maxId) maxId = Number(r.id);
    if (Number(r.sort_idx) >= maxSort) maxSort = Number(r.sort_idx) + 1;
  }
  const now = Date.now();
  const stmts = [];
  for (const item of TEK_DUZEN_STOK_V40) {
    const upSku = String(item.sku || '').trim().toUpperCase();
    const noEqSku = upSku.replace(/=+$/, '');
    const autoCat = classifyHardwareV30Server(item);
    const gpl = +(Number(item.listPriceUSD) || 0).toFixed(2);
    const safeStock = Math.max(0, Math.round(Number(item.stock) || 0));
    const hit = exactMap.get(upSku) || strippedMap.get(noEqSku);
    if (hit) {
      let pl = {};
      try { pl = JSON.parse(hit.payload || '{}'); } catch (e) {}
      const prevGpl = Number(pl.listPriceUSD) || Number(hit.price_usd) || gpl;
      const prevOur = Number(pl.priceUSD) || Number(hit.price_usd) || gpl;
      const hadDiscount = prevOur > 0 && prevGpl > 0 && prevOur < prevGpl * 0.96;
      const nextOur = hadDiscount ? prevOur : gpl;
      pl.category = autoCat;
      pl.icon = V30_CAT_ICONS[autoCat] || 'box';
      pl.listPriceUSD = gpl;
      pl.priceUSD = nextOur;
      pl.stock = safeStock;
      if (!pl.spec) pl.spec = item.spec;
      stmts.push(d1.prepare(`UPDATE inventory SET category = ?, price_usd = ?, stock = ?, payload = ?, updated_at = ? WHERE id = ?`).bind(autoCat, nextOur, safeStock, JSON.stringify(pl), now, Number(hit.id)));
    } else {
      maxId += 1;
      maxSort += 1;
      const newProd = {
        id: maxId, sku: upSku, brand: item.brand || 'Cisco', category: autoCat,
        title: item.title || upSku, spec: item.spec || item.title || upSku,
        tags: [autoCat, item.brand || 'Cisco'], listPriceUSD: gpl, priceUSD: gpl,
        stock: safeStock, active: true, imageUrl: '', ports: item.spec || 'Kurumsal Donanım',
        throughput: 'Kurumsal Hat Hızı', power: 'Standart Besleme',
        compatible: 'Cisco Orijinal Donanım & Aksesuar', configOptions: [],
        icon: V30_CAT_ICONS[autoCat] || 'box'
      };
      stmts.push(d1.prepare(`INSERT OR IGNORE INTO inventory (id, sku, brand, category, price_usd, stock, active, sort_idx, payload, updated_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`).bind(maxId, upSku, newProd.brand, autoCat, gpl, safeStock, maxSort, JSON.stringify(newProd), now));
    }
  }
  for (const r of existingList) {
    const up = String(r.sku || '').trim().toUpperCase();
    const touchedAbove = TEK_DUZEN_STOK_V40.some(t => {
      const ts = t.sku.toUpperCase();
      return ts === up || ts.replace(/=+$/, '') === up.replace(/=+$/, '');
    });
    if (touchedAbove) continue;
    let pl = {};
    try { pl = JSON.parse(r.payload || '{}'); } catch (e) {}
    const nextCat = classifyHardwareV30Server({ sku: r.sku, brand: pl.brand, title: pl.title, spec: pl.spec });
    if (nextCat !== r.category || pl.category !== nextCat) {
      pl.category = nextCat;
      pl.icon = V30_CAT_ICONS[nextCat] || 'box';
      stmts.push(d1.prepare(`UPDATE inventory SET category = ?, payload = ?, updated_at = ? WHERE id = ?`).bind(nextCat, JSON.stringify(pl), now, Number(r.id)));
    }
  }
  stmts.push(
    d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES ('taxonomy_v32_done', '1', ?)`).bind(now),
    d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES ('tek_duzen_stok_v40_done', '1', ?)`).bind(now),
    d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES ('state_version', ?, ?)`).bind(String(now), now)
  );
  await runChunkedBatch(d1, stmts, 50);
  _v40TekDuzenChecked = true;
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
  await ensureTekDuzenStokV40Migrated(d1);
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

function sanitizePublicSettings(s, allowDemoLogin = false) {
  const copy = JSON.parse(JSON.stringify(s || INITIAL_SEED_DB.settings));
  delete copy.alertWebhookUrl;
  delete copy.categoryPrompt;
  delete copy.rateBufferPct;
  delete copy.tcmbBaseUSD;
  delete copy.tcmbBaseEUR;
  delete copy.autoDispatchModal;
  copy.showDemoQuickLogin = Boolean(allowDemoLogin) && copy.showDemoQuickLogin !== false;
  if (copy.adminAccount) {
    copy.adminAccount = {
      companyLegal: copy.adminAccount.companyLegal || 'E-CORPTECH TEKNOLOJİ VE BİLİŞİM A.Ş.',
      companyTax: copy.adminAccount.companyTax || 'Maslak V.D. 3240918273',
      companyAddress: copy.adminAccount.companyAddress || 'Maslak Teknoloji Kampüsü, Sarıyer / İstanbul'
    };
  }
  return copy;
}

function sanitizePublicInventoryItem(p) {
  if (!p) return null;
  const copy = { ...p };
  if (copy.sim3dProfile) {
    copy.sim3dProfile = { ...copy.sim3dProfile, researchSource: 'e-corptech Doğrulanmış Donanım Stüdyosu' };
    delete copy.sim3dProfile.sources;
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
    return { id: obj.id, username: obj.username, company: obj.company || '', vkn: 'Kurumsal B2B Demo Cari', contact: 'Kurumsal Satınalma', tier: obj.tier, active: obj.active };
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

async function buildScopedState(d1, role, dealerRow = null, allowDemoLogin = false) {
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
    const trash = await getKvJson(d1, 'trash', []);
    return {
      settings: sanitizeAdminSettings(settings),
      inventory,
      dealers: (dlRes.results || []).map(r => parseDealerRow(r, false)),
      orders: (ordRes.results || []).map(r => { try { return JSON.parse(r.payload); } catch (e) { return null; } }).filter(Boolean),
      aiRequests: (aiRes.results || []).map(r => { try { return JSON.parse(r.payload); } catch (e) { return null; } }).filter(Boolean),
      notifications: (notRes.results || []).map(r => { try { return JSON.parse(r.payload); } catch (e) { return null; } }).filter(Boolean),
      trash: Array.isArray(trash) ? trash : []
    };
  }

  if (role === 'dealer' && dealerRow) {
    const ownDealer = parseDealerRow(dealerRow, false);
    const [ordRes, aiRes] = await Promise.all([
      d1.prepare(`SELECT payload FROM orders WHERE dealer_id = ? ORDER BY sort_idx ASC, created_at DESC`).bind(String(ownDealer.id)).all(),
      d1.prepare(`SELECT payload FROM ai_requests WHERE dealer_id = ? ORDER BY sort_idx ASC, created_at DESC`).bind(String(ownDealer.id)).all()
    ]);
    return {
      settings: sanitizePublicSettings(settings, allowDemoLogin),
      inventory: inventory.map(sanitizePublicInventoryItem),
      dealers: [ownDealer],
      orders: (ordRes.results || []).map(r => { try { return JSON.parse(r.payload); } catch (e) { return null; } }).filter(Boolean),
      aiRequests: (aiRes.results || []).map(r => { try { return JSON.parse(r.payload); } catch (e) { return null; } }).filter(Boolean),
      notifications: []
    };
  }

  let demoDealers = [];
  if (allowDemoLogin && settings.showDemoQuickLogin !== false) {
    const dlRes = await d1.prepare(`SELECT id, username, tier, active, payload FROM dealers WHERE id IN ('d1', 'd2', 'd3') AND active = 1 ORDER BY sort_idx ASC`).all();
    demoDealers = (dlRes.results || []).map(r => parseDealerRow(r, true));
  }
  return { settings: sanitizePublicSettings(settings, allowDemoLogin), inventory: inventory.map(sanitizePublicInventoryItem), dealers: demoDealers, orders: [], aiRequests: [], notifications: [] };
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

  if (Array.isArray(incoming.trash)) {
    stmts.push(d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES ('trash', ?, ?)`).bind(JSON.stringify(incoming.trash.slice(0, 200)), now));
  }
  stmts.push(d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES ('state_version', ?, ?)`).bind(String(now), now));
  await runChunkedBatch(d1, stmts, 55);
  return now;
}

// =====================================================================
// GEMINI API + YERLEŞİK TÜRKÇE B2B KOMUT MOTORU & ONAYLI GITHUB REVİZYON
// =====================================================================
function sanitizeGithubRepoSlug(rawRepo) {
  let s = String(rawRepo || '').trim();
  if (!s) return 'cinarmhmmt-glitch/e-corp';
  s = s.replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/^\/+|\/+$/g, '');
  const parts = s.split('/').filter(Boolean);
  if (parts.length >= 2) return `${parts[0]}/${parts[1]}`;
  return s;
}

function maskSecretHint(secret) {
  const s = String(secret || '').trim();
  if (!s) return '';
  if (s.length <= 8) return '••••••••';
  return `${s.slice(0, 4)}••••${s.slice(-4)}`;
}

async function getResolvedAiConfig(d1, env) {
  const stored = await getKvJson(d1, 'ai_secrets', {});
  const envGeminiKey = String((env && env.GEMINI_API_KEY) || '').trim();
  const envGithubTok = String((env && env.GITHUB_TOKEN) || '').trim();

  const geminiKey = String(stored.geminiKey || envGeminiKey || '').trim();
  const geminiKeySource = stored.geminiKey ? 'panel_d1' : (envGeminiKey ? 'cloudflare_env' : 'none');

  const githubToken = String(stored.githubToken || envGithubTok || '').trim();
  const githubTokenSource = stored.githubToken ? 'panel_d1' : (envGithubTok ? 'cloudflare_env' : 'none');

  return {
    geminiKey,
    geminiKeySource,
    geminiKeyHint: maskSecretHint(geminiKey),
    geminiModel: String(stored.geminiModel || (env && env.GEMINI_MODEL) || 'gemini-2.5-flash').trim(),
    githubToken,
    githubTokenSource,
    githubTokenHint: maskSecretHint(githubToken),
    githubRepo: sanitizeGithubRepoSlug(stored.githubRepo || (env && env.GITHUB_REPO) || 'cinarmhmmt-glitch/e-corp'),
    githubBranch: String(stored.githubBranch || (env && env.GITHUB_BRANCH) || 'main').trim() || 'main',
    githubRootPath: String(
      stored.githubRootPath !== undefined ? stored.githubRootPath : ((env && env.GITHUB_ROOT_PATH) || 'v9-d1-github')
    ).trim().replace(/^\/+|\/+$/g, '')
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

function extractJsonObjectFromText(rawText) {
  const cleaned = String(rawText || '')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!cleaned) throw new Error('Boş yanıt');
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    throw e;
  }
}

async function callGeminiJson(apiKey, modelName, systemPrompt, userPrompt) {
  const chain = [];
  [modelName, 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite', 'gemini-1.5-flash'].forEach(m => {
    const clean = String(m || '').trim();
    if (clean && !chain.includes(clean)) chain.push(clean);
  });

  let lastErr = 'Gemini API yanıt vermedi.';
  for (const mdl of chain) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mdl)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const is25Flash = mdl.startsWith('gemini-2.5-flash');
    const genCfg = {
      temperature: 0.15,
      responseMimeType: 'application/json'
    };
    if (is25Flash) {
      genCfg.thinkingConfig = { thinkingBudget: 0 };
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 22000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: genCfg
        }),
        signal: ctrl.signal
      });
      clearTimeout(timer);
      const data = await res.json();
      if (!res.ok) {
        lastErr = data?.error?.message || `Gemini HTTP ${res.status}`;
        // If API key itself is invalid, stop trying other models immediately
        if (res.status === 400 && /API key not valid|API_KEY_INVALID/i.test(lastErr)) {
          return { ok: false, error: 'Girilen GEMINI_API_KEY geçersiz. Lütfen Google AI Studio anahtarınızı kontrol edin.' };
        }
        continue;
      }
      const parts = data?.candidates?.[0]?.content?.parts || [];
      // Filter out Gemini 2.5 internal thought parts so we only parse the actual JSON payload
      const nonThoughtParts = parts.filter(p => !p.thought && typeof p.text === 'string');
      const combinedText = (nonThoughtParts.length ? nonThoughtParts : parts)
        .map(p => p.text || '')
        .join('\n')
        .trim();

      if (!combinedText) {
        lastErr = 'Gemini boş yanıt döndürdü.';
        continue;
      }
      const parsed = extractJsonObjectFromText(combinedText);
      return { ok: true, model: mdl, data: parsed };
    } catch (e) {
      clearTimeout(timer);
      lastErr = String(e?.message || e);
    }
  }
  return { ok: false, error: lastErr };
}

function roundPriceByMode(val, rounding = 'int') {
  const n = Math.max(1, Number(val) || 1);
  if (rounding === 'five') return Math.max(5, Math.round(n / 5) * 5);
  if (rounding === 'ten') return Math.max(10, Math.round(n / 10) * 10);
  if (rounding === 'cent') return Math.max(0.01, Math.round(n * 100) / 100);
  return Math.max(1, Math.round(n));
}

function buildD1SnapshotForAi(state) {
  const inv = state.inventory || [];
  const totalUnits = inv.reduce((s, p) => s + (Number(p.stock) || 0), 0);
  const totalGplVal = inv.reduce((s, p) => s + ((Number(p.listPriceUSD) || Number(p.priceUSD) || 0) * (Number(p.stock) || 0)), 0);
  const totalOurVal = inv.reduce((s, p) => s + ((Number(p.priceUSD) || 0) * (Number(p.stock) || 0)), 0);

  return {
    summary: {
      totalSkus: inv.length,
      totalStockUnits: totalUnits,
      totalGplStockValueUSD: Math.round(totalGplVal),
      totalOurStockValueUSD: Math.round(totalOurVal),
      criticalStockSkus: inv.filter(p => Number(p.stock) <= 5).map(p => `${p.sku}(${p.stock})`),
      pendingDealersCount: (state.dealers || []).filter(d => d.approvalStatus === 'pending').length
    },
    settings: {
      rateMode: state.settings?.rateMode,
      rateBufferPct: state.settings?.rateBufferPct,
      effectiveUSD: state.settings?.effectiveUSD,
      effectiveEUR: state.settings?.effectiveEUR,
      tiers: state.settings?.tiers,
      bankName: state.settings?.bankName,
      salesWhatsapp: state.settings?.salesWhatsapp,
      salesEmail: state.settings?.salesEmail
    },
    // Compact string table so 95+ SKUs fit effortlessly in fast context
    inventoryCompact: inv.map(p => `${p.sku}|${p.brand}|${p.category}|GPL:${p.listPriceUSD || p.priceUSD}|Our:${p.priceUSD}|Stok:${p.stock}${p.active === false ? '|PASIF' : ''}`),
    dealers: (state.dealers || []).map(d => ({
      username: d.username,
      company: d.company,
      tier: d.tier,
      active: d.active !== false,
      approvalStatus: d.approvalStatus || 'approved'
    })),
    orders: (state.orders || []).slice(0, 20).map(o => ({
      id: o.id,
      company: o.company,
      status: o.status,
      date: o.date
    }))
  };
}

// Yerleşik Türkçe B2B Komut Motoru (API Anahtarı Olmasa Bile Anında Doğal Dil Analiz & Plan Üretir)
function runBuiltInTurkishD1Engine(prompt, state) {
  const raw = String(prompt || '').trim();
  const low = raw.toLocaleLowerCase('tr-TR');
  const inv = state.inventory || [];
  const actions = [];

  // Kategori ve marka tespiti
  const catMap = [
    { keys: ['switch', 'anahtar'], val: 'Switch' },
    { keys: ['server', 'sunucu', 'storage', 'depolama'], val: 'Server & Storage' },
    { keys: ['controller', 'wlc', 'kontrolcü', 'kontrolcu', 'c9800'], val: 'Controller' },
    { keys: ['ap', 'access point', 'kablosuz', 'wi-fi', 'wifi'], val: 'Access Point' },
    { keys: ['sfp', 'gbic', 'optik', 'transceiver', 'qsfp'], val: 'SFP / Gbic' },
    { keys: ['router', 'yönlendirici', 'firewall', 'ngfw', 'güvenlik'], val: 'Router' },
    { keys: ['ip telefon', 'telefon', 'voip'], val: 'IP Telefon' },
    { keys: ['güç ünite', 'psu', 'güç kaynağı', 'power'], val: 'Güç Üniteleri' },
    { keys: ['dac', 'twinax', 'kablo'], val: 'DAC Kablolar' },
    { keys: ['modül', 'modul', 'kart', 'uplink', 'stack kit'], val: 'Modüller & Kartlar' }
  ];
  let detectedCat = 'ALL';
  for (const cm of catMap) {
    if (cm.keys.some(k => new RegExp(`(^|[^a-z0-9ğüşıöç])${k}([^a-z0-9ğüşıöç]|$)`, 'i').test(low))) {
      detectedCat = cm.val;
      break;
    }
  }

  let detectedBrand = 'ALL';
  for (const br of ['Cisco', 'Huawei', 'NVIDIA', 'Dell']) {
    if (low.includes(br.toLowerCase())) { detectedBrand = br; break; }
  }

  const onlyRf = /(-rf|yenilenmiş|yenilenmis|remanufactured|refresh)/i.test(low);
  const excludeRf = /(sıfır|sifir|kapalı kutu|-rf hariç|rf haric)/i.test(low);
  const condition = onlyRf ? 'rf_only' : (excludeRf ? 'new_only' : 'all');

  // Envanterdeki SKU'lardan komutta geçenleri bul (uzundan kısaya sırala ki C9300-NM-8X= tam eşleşsin)
  const matchedSkus = [...inv]
    .sort((a, b) => b.sku.length - a.sku.length)
    .filter(p => raw.toUpperCase().includes(p.sku.toUpperCase()));

  // Y중de oranı yakala (%65 veya 65%)
  const pctMatch = raw.match(/%\s*(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s*%/);
  const pctVal = pctMatch ? parseFloat((pctMatch[1] || pctMatch[2]).replace(',', '.')) : null;

  // 1. Bayi iskonto kademeleri komutu
  if (/(gold|standart|entegratör|entegrator|partner|bayi iskonto|kademe)/i.test(low) && pctVal !== null) {
    const curTiers = state.settings?.tiers || { standard: 3, gold: 8, integrator: 14 };
    const nextTiers = { ...curTiers };
    const stdM = low.match(/standart[^0-9%]*%?\s*(\d+(?:[.,]\d+)?)/i);
    const goldM = low.match(/gold[^0-9%]*%?\s*(\d+(?:[.,]\d+)?)/i);
    const entM = low.match(/entegrat[öo]r[^0-9%]*%?\s*(\d+(?:[.,]\d+)?)/i);
    if (stdM) nextTiers.standard = parseFloat(stdM[1].replace(',', '.'));
    if (goldM) nextTiers.gold = parseFloat(goldM[1].replace(',', '.'));
    if (entM) nextTiers.integrator = parseFloat(entM[1].replace(',', '.'));
    if (!stdM && !goldM && !entM) nextTiers.gold = pctVal;
    actions.push({ type: 'update_tiers', ...nextTiers });
    return {
      reply: `Bayi partner iskonto kademeleri güncellenmek üzere hazırlandı: Standart %${nextTiers.standard}, Gold Partner %${nextTiers.gold}, Sistem Entegratörü %${nextTiers.integrator}.`,
      actions
    };
  }

  // 2. Döviz kuru komutu
  if (/(dolar|usd|kur|tcmb)/i.test(low) && !matchedSkus.length) {
    const rateNumM = raw.match(/(\d{2}(?:[.,]\d{1,4})?)/);
    if (/otomatik|tcmb/i.test(low)) {
      const buf = pctVal !== null ? pctVal : (state.settings?.rateBufferPct || 0);
      actions.push({ type: 'update_rates', rateMode: 'auto', rateBufferPct: buf });
      return { reply: `Döviz kuru TCMB Efektif Otomatik moduna (+%${buf} koruma marjı) alınmak üzere hazırlandı.`, actions };
    }
    if (rateNumM && /(yap|sabitle|ayarla|güncelle)/i.test(low)) {
      const usdVal = parseFloat(rateNumM[1].replace(',', '.'));
      if (usdVal > 10 && usdVal < 250) {
        actions.push({ type: 'update_rates', rateMode: 'manual', effectiveUSD: usdVal, effectiveEUR: +(usdVal * 1.08).toFixed(2) });
        return { reply: `Sabit portal satış kuru 1 USD = ${usdVal} ₺ olarak ayarlanmak üzere hazırlandı.`, actions };
      }
    }
  }

  // 3. Tekil ürün (SKU) stok / fiyat / config bağlama komutu
  if (matchedSkus.length >= 1) {
    const mainProd = matchedSkus[0];
    if (matchedSkus.length >= 2 && /(bağla|bagla|config|ilişkilendir|iliskilendir|zorunlu|opsiyonel|aksesuar)/i.test(low)) {
      const accProd = matchedSkus[1];
      const isReq = /(zorunlu|mecburi|required)/i.test(low);
      let grp = 'Uyumlu Aksesuar';
      if (/psu|güç|guc|power/i.test(low) || accProd.sku.includes('PWR')) grp = 'Yedek Güç (PSU)';
      else if (/stack/i.test(low) || accProd.sku.includes('STACK')) grp = 'Stack Kit';
      else if (/sfp|optik|qsfp/i.test(low)) grp = 'Optik Modül (SFP/QSFP)';
      else if (/nm-|uplink/i.test(low) || accProd.sku.includes('-NM-')) grp = 'Uplink / Ağ Kartı';
      actions.push({
        type: 'link_config',
        targetSku: mainProd.sku,
        accessorySku: accProd.sku,
        group: grp,
        required: isReq,
        defaultQty: 1,
        note: accProd.spec || ''
      });
    }

    // Stok yakala
    const stockM = low.match(/sto[ğg]u(?:nu)?\s*(\d+)/i) || low.match(/(\d+)\s*adet/i);
    const priceM = low.match(/fiyat[ıi](?:n[ıi])?\s*\$?\s*(\d+(?:[.,]\d+)?)/i);
    const upd = { type: 'update_product', sku: mainProd.sku };
    let hasUpd = false;
    if (stockM) { upd.stock = parseInt(stockM[1], 10); hasUpd = true; }
    if (priceM) { upd.priceUSD = parseFloat(priceM[1].replace(',', '.')); hasUpd = true; }
    if (/(gizle|pasife al|yayından kaldır)/i.test(low)) { upd.active = false; hasUpd = true; }
    else if (/(yayına al|aktif et)/i.test(low)) { upd.active = true; hasUpd = true; }
    if (hasUpd) actions.unshift(upd);

    if (actions.length > 0) {
      return {
        reply: `${mainProd.sku} donanımı için istenen değişiklik planı hazırlandı. Onayladığınızda D1 veritabanına anında işlenecektir.`,
        actions
      };
    }
  }

  // 4. Toplu GPL İskonto veya Toplu Fiyat % Artış/İndirim komutu
  if (pctVal !== null && /(iskonto|indirim|fiyat|zam|artır|artir|düşür|dusur|gpl|liste)/i.test(low)) {
    const isGplBase = /(gpl|liste)/i.test(low) || (/(iskonto)/i.test(low) && !/(artır|artir|zam)/i.test(low));
    const isIncrease = /(artır|artir|zam|ekle|yükselt)/i.test(low);

    if (isGplBase && !isIncrease) {
      actions.push({
        type: 'bulk_gpl_discount',
        brand: detectedBrand,
        category: detectedCat,
        condition,
        discountPct: pctVal,
        rounding: 'int'
      });
      return {
        reply: `${detectedBrand === 'ALL' ? 'Tüm markalar' : detectedBrand} / ${detectedCat === 'ALL' ? 'Tüm kategoriler' : detectedCat} kapsamındaki ürünlere GPL Liste Fiyatı üzerinden -%${pctVal} toplu iskonto uygulanmak üzere plan hazırlandı.`,
        actions
      };
    } else {
      const signedPct = isIncrease ? Math.abs(pctVal) : -Math.abs(pctVal);
      actions.push({
        type: 'bulk_price_pct',
        brand: detectedBrand,
        category: detectedCat,
        condition,
        pct: signedPct
      });
      return {
        reply: `${detectedBrand === 'ALL' ? 'Tüm markalar' : detectedBrand} / ${detectedCat === 'ALL' ? 'Tüm kategoriler' : detectedCat} ürünlerinin satış fiyatına %${signedPct > 0 ? '+' + signedPct : signedPct} uygulanmak üzere plan hazırlandı.`,
        actions
      };
    }
  }

  // 5. Rapor, Analiz ve Envanter Özeti Soruları
  const totalUnits = inv.reduce((s, p) => s + (Number(p.stock) || 0), 0);
  const totalGpl = inv.reduce((s, p) => s + ((Number(p.listPriceUSD) || Number(p.priceUSD) || 0) * (Number(p.stock) || 0)), 0);
  const totalOur = inv.reduce((s, p) => s + ((Number(p.priceUSD) || 0) * (Number(p.stock) || 0)), 0);
  const critList = inv.filter(p => Number(p.stock) <= 5);
  const pendingDealers = (state.dealers || []).filter(d => d.approvalStatus === 'pending');

  if (/(rapor|özet|ozet|kritik|stok|kaç|kac|değer|deger|analiz|durum)/i.test(low)) {
    const critSample = critList.slice(0, 12).map(p => `${p.sku} (${p.stock} ad.)`).join(', ');
    return {
      reply: [
        `📊 CANLI D1 ENVANTER & OPERASYON ÖZETİ:`,
        `• Toplam Aktif Çeşit: ${inv.length} SKU (${totalUnits.toLocaleString('tr-TR')} adet fiziksel stok)`,
        `• Toplam GPL Liste Değeri: $${Math.round(totalGpl).toLocaleString('tr-TR')} USD`,
        `• Toplam Aktif Satış (Our Price) Değeri: $${Math.round(totalOur).toLocaleString('tr-TR')} USD`,
        `• Kritik Stoklu Ürünler (≤5 Adet): ${critList.length} SKU${critSample ? ' — ' + critSample + (critList.length > 12 ? '...' : '') : ''}`,
        `• Kayıtlı Bayi: ${(state.dealers || []).length} (${pendingDealers.length} onay bekleyen başvuru) · Sipariş/Proforma: ${(state.orders || []).length}`
      ].join('\n'),
      actions: []
    };
  }

  return {
    reply: [
      `Komutunuzu yerleşik motorla inceledim ancak doğrudan eşleşen bir işlem kalıbı bulamadım.`,
      `Örnek D1 komutları:`,
      `• "Tüm ürünlere GPL üzerinden %65 iskonto uygula"`,
      `• "Tüm Cisco Switch fiyatlarını %5 artır"`,
      `• "C9300-48P-A stoğunu 35 yap"`,
      `• "Gold Partner iskontosunu %10, Sistem Entegratörü iskontosunu %16 yap"`,
      `• "Kritik stok ve envanter raporu çıkar"`,
      `(Daha karmaşık serbest komutlar ve GitHub kod revizyonları için sol panelden Gemini API Anahtarınızı kaydedebilirsiniz.)`
    ].join('\n'),
    actions: []
  };
}

async function applyValidatedD1Actions(state, actions) {
  const logs = [];
  let appliedCount = 0;
  const list = Array.isArray(actions) ? actions : [];

  const matchesCondition = (p, cond) => {
    if (!cond || cond === 'all') return true;
    const isRf = String(p.sku || '').toUpperCase().endsWith('-RF') || /REMANUFACTURED|YENİLENMİŞ/i.test(`${p.title || ''} ${p.spec || ''}`);
    if (cond === 'rf_only') return isRf;
    if (cond === 'new_only') return !isRf;
    return true;
  };

  for (const act of list) {
    if (!act || !act.type) continue;
    const t = String(act.type);

    if (t === 'bulk_gpl_discount') {
      const disc = Number(act.discountPct ?? act.pct);
      if (!Number.isFinite(disc) || disc < 0 || disc > 95) continue;
      const bF = act.brand ? String(act.brand).toLowerCase() : '';
      const cF = act.category ? String(act.category).toLowerCase() : '';
      const sF = act.sku ? String(act.sku).toLowerCase() : '';
      const cond = act.condition || 'all';
      const rounding = act.rounding || 'int';
      let touched = 0;
      (state.inventory || []).forEach(p => {
        const mB = !bF || bF === 'all' || String(p.brand || '').toLowerCase() === bF;
        const mC = !cF || cF === 'all' || String(p.category || '').toLowerCase() === cF;
        const mS = !sF || String(p.sku || '').toLowerCase().includes(sF);
        if (mB && mC && mS && matchesCondition(p, cond)) {
          const baseGpl = Number(p.listPriceUSD) > 0 ? Number(p.listPriceUSD) : Number(p.priceUSD) || 0;
          if (baseGpl > 0) {
            if (!(Number(p.listPriceUSD) > 0)) p.listPriceUSD = baseGpl;
            p.priceUSD = disc === 0 ? baseGpl : roundPriceByMode(baseGpl * (1 - disc / 100), rounding);
            touched++;
          }
        }
      });
      if (touched > 0) {
        appliedCount++;
        logs.push(`${touched} ürüne GPL Liste Fiyatı üzerinden -%${disc} iskonto uygulandı.`);
      }
    } else if (t === 'bulk_price_pct') {
      const pct = Number(act.pct);
      if (!Number.isFinite(pct) || pct < -90 || pct > 300) continue;
      const bF = act.brand ? String(act.brand).toLowerCase() : '';
      const cF = act.category ? String(act.category).toLowerCase() : '';
      const sF = act.sku ? String(act.sku).toLowerCase() : '';
      const cond = act.condition || 'all';
      const rounding = act.rounding || 'int';
      let touched = 0;
      (state.inventory || []).forEach(p => {
        const mB = !bF || bF === 'all' || String(p.brand || '').toLowerCase() === bF;
        const mC = !cF || cF === 'all' || String(p.category || '').toLowerCase() === cF;
        const mS = !sF || String(p.sku || '').toLowerCase().includes(sF);
        if (mB && mC && mS && matchesCondition(p, cond)) {
          const curP = Number(p.priceUSD) || 0;
          if (curP > 0) {
            if (!(Number(p.listPriceUSD) > 0) && pct < 0) p.listPriceUSD = curP;
            p.priceUSD = roundPriceByMode(curP * (1 + pct / 100), rounding);
            touched++;
          }
        }
      });
      if (touched > 0) {
        appliedCount++;
        logs.push(`${touched} ürünün satış fiyatı %${pct > 0 ? '+' + pct : pct} güncellendi.`);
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
        listPriceUSD: Number(act.listPriceUSD) || Number(act.priceUSD) || 100,
        priceUSD: Math.max(1, Number(act.priceUSD) || 100),
        stock: Math.max(0, Math.round(Number(act.stock) || 0)),
        active: true,
        imageUrl: '',
        ports: String(act.ports || 'Kurumsal Port'),
        compatible: String(act.compatible || 'Orijinal SFP / Kablo'),
        configOptions: [],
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
      const allowedAccCats = ['Güç Üniteleri', 'SFP / Gbic', 'Modüller & Kartlar', 'DAC Kablolar', 'Aksesuar', 'SFP', 'DAC Kablo'];
      const isIpPhoneAcc = /^CP-\d+/i.test(String(acc.sku || '')) || acc.category === 'IP Telefon';
      if (!allowedAccCats.includes(String(acc.category || '')) || isIpPhoneAcc) {
        logs.push(`Uyarı: ${acc.sku} ana cihaz/telefon olduğu için sepet konfigüratörüne eklenemez.`);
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
      if (act.rateBufferPct !== undefined) state.settings.rateBufferPct = Math.min(15, Math.max(0, Number(act.rateBufferPct) || 0));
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
        active: true,
        approvalStatus: 'approved'
      });
      appliedCount++;
      logs.push(`Yeni onaylı bayi eklendi: ${act.company || uname} (${uname}, Kademe: ${act.tier || 'standard'}).`);
    } else if (t === 'update_dealer') {
      const uname = String(act.username || '').trim().toLowerCase();
      const dl = (state.dealers || []).find(d => String(d.username || '').toLowerCase() === uname || String(d.company || '').toLowerCase().includes(uname));
      if (!dl) {
        logs.push(`Uyarı: "${uname}" bayisi bulunamadı.`);
        continue;
      }
      if (['standard', 'gold', 'integrator'].includes(act.tier)) dl.tier = act.tier;
      if (typeof act.active === 'boolean') {
        dl.active = act.active;
        if (act.active) dl.approvalStatus = 'approved';
      }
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
  const normText = fullText.replace(/\r\n/g, '\n');
  if (normText.length <= maxChars) return { excerpt: normText, truncated: false };
  const lines = normText.split('\n');
  const keywords = String(promptText || '')
    .toLocaleLowerCase('tr-TR')
    .split(/[^a-z0-9ğüşıöç]+/i)
    .filter(w => w.length >= 3 && !['için', 'olarak', 'olan', 'yap', 'değiştir', 'ekle', 'güncelle', 'lütfen', 'dosya', 'sayfa', 'yazısını', 'metnini'].includes(w));

  const hitLines = new Set();
  for (let i = 0; i < Math.min(200, lines.length); i++) hitLines.add(i);
  for (let i = Math.max(0, lines.length - 110); i < lines.length; i++) hitLines.add(i);

  lines.forEach((ln, idx) => {
    const low = ln.toLocaleLowerCase('tr-TR');
    if (keywords.some(kw => low.includes(kw))) {
      for (let k = Math.max(0, idx - 14); k <= Math.min(lines.length - 1, idx + 14); k++) hitLines.add(k);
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

function applySmartSinglePatch(fileContent, findStr, replaceStr) {
  if (!findStr || typeof replaceStr !== 'string') return { ok: false, content: fileContent };

  // 1. Exact match
  const exactParts = fileContent.split(findStr);
  if (exactParts.length - 1 === 1) {
    return { ok: true, content: fileContent.replace(findStr, replaceStr) };
  }

  // 2. CRLF-normalized match
  const usesCrlf = fileContent.includes('\r\n');
  const normContent = fileContent.replace(/\r\n/g, '\n');
  const normFind = findStr.replace(/\r\n/g, '\n').trim();
  if (!normFind) return { ok: false, content: fileContent };

  const normParts = normContent.split(normFind);
  if (normParts.length - 1 === 1) {
    const normReplace = replaceStr.replace(/\r\n/g, '\n');
    const out = normContent.replace(normFind, normReplace);
    return { ok: true, content: usesCrlf ? out.replace(/\n/g, '\r\n') : out };
  }

  // 3. Indentation-tolerant consecutive line-block match
  const contentLines = normContent.split('\n');
  const findLines = normFind.split('\n').map(l => l.trim()).filter(Boolean);
  if (findLines.length >= 1) {
    const matches = [];
    for (let i = 0; i <= contentLines.length - findLines.length; i++) {
      let allMatch = true;
      for (let j = 0; j < findLines.length; j++) {
        if (contentLines[i + j].trim() !== findLines[j]) {
          allMatch = false;
          break;
        }
      }
      if (allMatch) matches.push(i);
    }
    if (matches.length === 1) {
      const idx = matches[0];
      const leadingWs = (contentLines[idx].match(/^\s*/) || [''])[0];
      const repLines = replaceStr.replace(/\r\n/g, '\n').split('\n').map((rl, rIdx) => {
        if (rIdx === 0 && !/^\s/.test(rl)) return leadingWs + rl;
        return rl;
      });
      const nextLines = [
        ...contentLines.slice(0, idx),
        ...repLines,
        ...contentLines.slice(idx + findLines.length)
      ];
      const out = nextLines.join('\n');
      return { ok: true, content: usesCrlf ? out.replace(/\n/g, '\r\n') : out };
    }
  }

  return { ok: false, content: fileContent };
}

async function fetchGithubFile(cfg, relFile) {
  const candidates = [];
  if (cfg.githubRootPath) {
    candidates.push(`${cfg.githubRootPath}/${relFile}`);
  }
  candidates.push(relFile);

  const ghHeaders = {
    'Authorization': `Bearer ${cfg.githubToken}`,
    'Accept': 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'ecorptech-ai-command-center'
  };

  let lastError = 'Dosya bulunamadı.';
  for (const candidatePath of candidates) {
    const encodedPath = candidatePath.split('/').map(encodeURIComponent).join('/');
    const apiUrl = `https://api.github.com/repos/${cfg.githubRepo}/contents/${encodedPath}?ref=${encodeURIComponent(cfg.githubBranch)}`;
    const res = await fetch(apiUrl, { headers: ghHeaders });
    const data = await res.json();
    if (!res.ok) {
      lastError = data?.message || `GitHub HTTP ${res.status}`;
      if (res.status === 401 || res.status === 403) {
        return { ok: false, error: `GitHub Yetki Hatası (${res.status}): Token geçersiz veya "Contents: Read & Write" yetkisi verilmemiş (${lastError}).`, fullPath: candidatePath };
      }
      continue;
    }

    let rawB64 = data.content || '';
    if (!rawB64 && data.sha) {
      const blobRes = await fetch(`https://api.github.com/repos/${cfg.githubRepo}/git/blobs/${encodeURIComponent(data.sha)}`, { headers: ghHeaders });
      const blobData = await blobRes.json();
      if (blobRes.ok && blobData.content) {
        rawB64 = blobData.content;
      }
    }
    if (!rawB64) {
      return { ok: false, error: 'GitHub dosya içeriği boş döndü.', fullPath: candidatePath };
    }
    return {
      ok: true,
      sha: data.sha,
      fullPath: candidatePath,
      content: base64ToUtf8(rawB64)
    };
  }
  return { ok: false, error: lastError, fullPath: candidates[0] };
}

async function commitGithubFile(cfg, resolvedFullPath, sha, newContent, commitMessage) {
  const encodedPath = resolvedFullPath.split('/').map(encodeURIComponent).join('/');
  const apiUrl = `https://api.github.com/repos/${cfg.githubRepo}/contents/${encodedPath}`;
  const res = await fetch(apiUrl, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${cfg.githubToken}`,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      'User-Agent': 'ecorptech-ai-command-center'
    },
    body: JSON.stringify({
      message: commitMessage || `AI Komuta Asistanı revizyonu: ${resolvedFullPath}`,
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

// =====================================================================
// KALICI BULUT MEDYA MOTORU (CLOUDFLARE R2 + D1 BINARY + EDGE CDN CACHE)
// =====================================================================
const ALLOWED_MEDIA_MIMES = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/svg+xml': 'svg'
};

function sanitizeMediaKey(rawKey, fallbackExt = 'webp') {
  let s = String(rawKey || '').trim().toLowerCase();
  s = s.replace(/[^a-z0-9._=-]+/g, '-').replace(/^-+|-+$/g, '');
  if (!s) s = 'media-' + Date.now();
  const hasValidExt = /\.(webp|jpg|jpeg|png|gif|svg)$/i.test(s);
  if (!hasValidExt) {
    s = s.replace(/\.+$/g, '') + '.' + fallbackExt;
  }
  if (s.length > 96) {
    const extM = s.match(/\.(webp|jpg|jpeg|png|gif|svg)$/i);
    const ext = extM ? extM[1] : fallbackExt;
    s = s.slice(0, 88) + '.' + ext;
  }
  return s;
}

function bytesToBase64(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function base64ToBytes(b64) {
  const clean = String(b64 || '').replace(/\s+/g, '');
  const bin = atob(clean);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function parseDataUrlImage(dataUrl) {
  const m = String(dataUrl || '').trim().match(/^data:(image\/(?:webp|jpeg|jpg|png|gif|svg\+xml));base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!m) return null;
  const mimeType = m[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : m[1].toLowerCase();
  const b64 = m[2].replace(/\s+/g, '');
  const approxBytes = Math.floor((b64.length * 3) / 4);
  if (approxBytes <= 0 || approxBytes > 2400000) return null;
  return { mimeType, ext: ALLOWED_MEDIA_MIMES[mimeType] || 'webp', b64, byteSize: approxBytes };
}

function isSafeExternalImageUrl(rawUrl) {
  try {
    const u = new URL(String(rawUrl || '').trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    const h = u.hostname.toLowerCase();
    if (!h || h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal')) return false;
    if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return false;
    if (h === '[::1]') return false;
    return true;
  } catch (e) {
    return false;
  }
}

async function storePermanentMediaItem(d1, r2, rawKey, sku, mimeType, b64Data, byteSize) {
  await ensureMediaTable(d1);
  const ext = ALLOWED_MEDIA_MIMES[mimeType] || 'webp';
  const mediaKey = sanitizeMediaKey(rawKey, ext);
  const now = Date.now();

  if (r2) {
    const bytes = base64ToBytes(b64Data);
    await r2.put(`products/${mediaKey}`, bytes, {
      httpMetadata: {
        contentType: mimeType,
        cacheControl: 'public, max-age=31536000, immutable'
      },
      customMetadata: { sku: String(sku || ''), updatedAt: String(now) }
    });
    await d1.prepare(
      `INSERT OR REPLACE INTO product_media (media_key, sku, mime_type, data_b64, byte_size, updated_at) VALUES (?, ?, ?, ?, ?, ?)`
    ).bind(mediaKey, String(sku || '').toUpperCase(), mimeType, '__R2__', Number(byteSize) || bytes.length, now).run();
  } else {
    await d1.prepare(
      `INSERT OR REPLACE INTO product_media (media_key, sku, mime_type, data_b64, byte_size, updated_at) VALUES (?, ?, ?, ?, ?, ?)`
    ).bind(mediaKey, String(sku || '').toUpperCase(), mimeType, b64Data, Number(byteSize) || 0, now).run();
  }

  return {
    mediaKey,
    url: `/api/media/${encodeURIComponent(mediaKey)}?v=${now}`,
    byteSize: Number(byteSize) || 0,
    storage: r2 ? 'r2' : 'd1',
    updatedAt: now
  };
}

// =====================================================================
// WEB TEKNİK ARAŞTIRMA & 3D SİMÜLASYON MİMARİ MOTORU + OPSİYONEL RESEND E-POSTA
// =====================================================================
async function sendResendEmailIfConfigured(env, d1, toEmail, subject, htmlBody) {
  try {
    const stored = await getKvJson(d1, 'ai_secrets', {});
    const apiKey = String(stored.resendApiKey || (env && env.RESEND_API_KEY) || '').trim();
    if (!apiKey || !toEmail || !String(toEmail).includes('@')) return false;
    const fromAddr = String(stored.resendFrom || (env && env.RESEND_FROM) || 'Enterprise Corporation Technology <onboarding@resend.dev>').trim();
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: fromAddr, to: [String(toEmail).trim()], subject, html: htmlBody })
    });
    return res.ok;
  } catch (e) {
    return false;
  }
}

function stripHtmlToPlain(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

async function fetchPublicHardwareWebSnippets(sku, brand, title) {
  const cleanSku = String(sku || '').replace(/=$/, '').trim();
  const q = `${brand || ''} ${cleanSku} datasheet specifications ports rack unit power`.trim();
  const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4500);
  const sources = [], snippets = [];
  try {
    const res = await fetch(searchUrl, {
      method: 'GET',
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; EnterpriseCorpTech3DBot/1.0; +https://e-corptech.com)', 'Accept': 'text/html' },
      signal: ctrl.signal
    });
    clearTimeout(timer);
    if (res.ok) {
      const html = await res.text();
      const snippetRegex = /class="result__snippet"[^>]*>([\s\S]*?)<\/a>|class="result__snippet"[^>]*>([\s\S]*?)<\/div>/gi;
      let m;
      while ((m = snippetRegex.exec(html)) !== null && snippets.length < 6) {
        const txt = stripHtmlToPlain(m[1] || m[2] || '');
        if (txt.length > 25) snippets.push(txt);
      }
      const linkRegex = /class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
      let lm;
      while ((lm = linkRegex.exec(html)) !== null && sources.length < 4) {
        let href = lm[1] || '';
        const uddg = href.match(/[?&]uddg=([^&]+)/);
        if (uddg) { try { href = decodeURIComponent(uddg[1]); } catch (e) {} }
        const lTitle = stripHtmlToPlain(lm[2] || '').slice(0, 90);
        if (/^https?:\/\//i.test(href) && lTitle) sources.push({ title: lTitle, url: href });
      }
    }
  } catch (e) { clearTimeout(timer); }
  return { query: q, combinedText: snippets.join(' | ').slice(0, 3200), sources };
}

function buildDeterministicHardware3dProfile(input, webText = '', webSources = []) {
  const rawSku = String(input?.sku || 'C9300-48P-A').trim().toUpperCase();
  const cleanSku = rawSku.replace(/=$/, '');
  const brand = String(input?.brand || 'Cisco').trim() || 'Cisco';
  const title = String(input?.title || rawSku).trim();
  const cat = String(input?.category || 'Switch').trim();
  const spec = String(input?.spec || '').trim();
  const hay = `${rawSku} ${brand} ${title} ${cat} ${spec} ${webText}`.toUpperCase();

  const p = {
    sku: rawSku, brand,
    name: title.replace(/^Cisco\s+/i, '').slice(0, 68) || rawSku,
    badge: `${brand} ${cat}`,
    formFactor: 'rack_switch',
    rackUnits: 1, slotCount: 0, supervisorCount: 0, lineCardCount: 0,
    rj45Ports: 24, sfpPorts: 4, qsfpPorts: 0, poeWatts: 0,
    psuBays: 2, psuInstalled: 2, psuWatts: 715,
    throughput: '256 Gbps Anahtarlama',
    power: 'Dual Redundant AC PSU',
    portsSummary: '24x 1G + 4x 10G SFP+',
    dimensions: '1RU (4.4 × 44.5 × 40.6 cm)',
    airflow: 'Front-to-Rear Kurumsal Soğutma',
    chassisHex: '#cbd5e1', bezelHex: '#0f172a',
    accentHex: brand === 'NVIDIA' ? '#22c55e' : (brand === 'Huawei' ? '#ef4444' : (brand === 'Dell' ? '#3b82f6' : '#06b6d4')),
    researchSummary: '',
    researchSource: webText ? 'Canlı Web Datasheet Taraması + Teknik Veritabanı' : 'Yerleşik Kurumsal Donanım Veritabanı',
    sources: Array.isArray(webSources) ? webSources.slice(0, 3) : [],
    researchedAt: new Date().toISOString().slice(0, 10)
  };

  if (/^C9606|^C9600|^C9404|^C9407|^C9410|6-SLOT|7-SLOT|10-SLOT/.test(hay)) {
    const slots = /10-SLOT|C9410/.test(hay) ? 10 : (/7-SLOT|C9407/.test(hay) ? 7 : (/4-SLOT|C9404/.test(hay) ? 4 : 6));
    const ru = slots >= 10 ? 13 : (slots === 7 ? 10 : (slots === 4 ? 6 : 8));
    const supM = hay.match(/(\d+)\s*X\s*SUP/);
    const lcM = hay.match(/(\d+)\s*X\s*LC/);
    const psuCntM = hay.match(/(\d+)\s*X\s*2KW|(\d+)\s*X\s*\d{3,4}W/);
    p.formFactor = 'modular_chassis';
    p.badge = `${ru}U ${slots}-Slot Modüler Core`;
    p.rackUnits = ru; p.slotCount = slots;
    p.supervisorCount = supM ? Math.max(1, parseInt(supM[1], 10)) : 1;
    p.lineCardCount = lcM ? Math.max(1, parseInt(lcM[1], 10)) : 2;
    p.rj45Ports = /^C94/.test(cleanSku) ? 96 : 0;
    p.sfpPorts = /^C94/.test(cleanSku) ? 16 : 48;
    p.qsfpPorts = /^C94/.test(cleanSku) ? 4 : (/24C/.test(rawSku) ? 24 : 12);
    p.psuBays = 4;
    p.psuInstalled = psuCntM ? Math.min(4, parseInt(psuCntM[1] || psuCntM[2], 10)) : 3;
    p.psuWatts = /2KW|2000W/.test(hay) ? 2000 : 1500;
    p.throughput = /^C96/.test(cleanSku) ? '25.6 Tbps / 7.8 Bpps (UADP 3.0)' : '9 Tbps Modüler Omurga';
    p.power = `${p.psuInstalled}x ${p.psuWatts}W AC Platinum (${p.psuBays} PSU Yuvası)`;
    p.portsSummary = /^C96/.test(cleanSku)
      ? `${p.sfpPorts}x 1/10/25G SFP28 + ${p.qsfpPorts}x 40/100G QSFP28 (${slots} Modüler Slot)`
      : `${slots} Modüler Slot (${p.supervisorCount}x Supervisor + ${p.lineCardCount}x Hat Kartı)`;
    p.dimensions = `${ru}RU (35.4 × 44.2 × 40.9 cm)`;
    p.airflow = 'Side-to-Rear 9 Fanlı Hot-Swap Dikey Fan Tepsisi';
    p.chassisHex = '#cbd5e1'; p.bezelHex = '#1e293b';
    p.researchSummary = `${brand} ${cleanSku}: ${ru}RU yüksekliğinde ${slots} yuvalı modüler kurumsal core şasi. Şasi üzerinde ${p.supervisorCount} adet Supervisor Engine, ${p.lineCardCount} adet yüksek yoğunluklu hat kartı (${p.portsSummary}), sağ dikey fan tepsisi ve alt bölümde ${p.psuInstalled}x ${p.psuWatts}W yedekli güç mimarisi yer alır.`;
    return p;
  }

  if (cat === 'Server & Storage' || /DGX|XE9680|BLACKWELL|H200|8X\s*GPU/.test(hay)) {
    const isDgx = /DGX|B200/.test(hay);
    p.formFactor = 'ai_gpu_server';
    p.rackUnits = isDgx ? 10 : 6;
    p.badge = `${p.rackUnits}U 8x GPU AI Sunucu`;
    p.rj45Ports = 2; p.sfpPorts = 4; p.qsfpPorts = 8;
    p.psuBays = 6; p.psuInstalled = 6; p.psuWatts = isDgx ? 3000 : 2800;
    p.throughput = isDgx ? '72 PFLOPS FP8 · 8x 400G OSFP' : '900 GB/s NVLink · 8x 400GbE';
    p.power = `6x ${p.psuWatts}W Titanium Redundant (~14.3 kW)`;
    p.portsSummary = '8x 400G OSFP/QSFP-DD + 2x 25GbE + BMC';
    p.dimensions = `${p.rackUnits}RU Veri Merkezi Sunucu Şasisi`;
    p.chassisHex = '#1e293b'; p.bezelHex = '#090d16';
    p.researchSummary = `${brand} ${cleanSku}: ${p.rackUnits}RU yüksekliğinde 8x GPU hızlandırıcılı yapay zeka sunucusu; ön panelde NVMe disk dizisi, içeride NVLink GPU omurgası ve arka bölümde 6x Titanium PSU bulunur.`;
    return p;
  }

  if (cat === 'Access Point' && !/^C9800/.test(cleanSku)) {
    const isWall = /AXW|WALLPLATE/.test(hay);
    const isWifi7 = /9176|8771|WI-FI 7|802\.11BE/.test(hay);
    p.formFactor = isWall ? 'wallplate_ap' : 'wireless_ap';
    p.rackUnits = 0;
    p.badge = isWifi7 ? 'Wi-Fi 7 Tri-Band AP' : (isWall ? 'Wallplate AP' : 'Kurumsal Wi-Fi AP');
    p.rj45Ports = isWall ? 4 : (/2802/.test(cleanSku) ? 2 : 1);
    p.sfpPorts = /8771/.test(cleanSku) ? 1 : 0;
    p.poeWatts = isWifi7 ? 30 : 22; p.psuBays = 0; p.psuInstalled = 0;
    p.throughput = isWifi7 ? '18.7 Gbps Tri-Band MLO' : '5.4 - 7.8 Gbps MU-MIMO';
    p.power = isWifi7 ? '802.3bt UPOE / PoE+' : '802.3at PoE+ Besleme';
    p.portsSummary = isWall ? '1x 1G PoE Uplink + 3x 1G LAN' : '1x Multigigabit RJ45 PoE+';
    p.dimensions = isWall ? 'Duvar Tipi AP' : 'Tavan Tipi AP (23 × 23 × 4.6 cm)';
    p.chassisHex = '#f8fafc'; p.bezelHex = '#e2e8f0';
    p.researchSummary = `${brand} ${cleanSku}: Fansız kurumsal kablosuz erişim noktası; dahili çok yönlü MIMO anten dizisi, durum LED halkası ve PoE beslemeli ${p.portsSummary} yuvası yer alır.`;
    return p;
  }

  if (cat === 'IP Telefon' || /^CP-\d+/.test(cleanSku)) {
    const is88 = /^CP-88/.test(cleanSku);
    p.formFactor = 'ip_phone'; p.rackUnits = 0;
    p.badge = is88 ? 'Renkli Ekran Kurumsal IP Telefon' : 'Kurumsal PoE IP Telefon';
    p.rj45Ports = 2; p.sfpPorts = 0; p.poeWatts = 9; p.psuBays = 0; p.psuInstalled = 0;
    p.throughput = '2x 1GbE Dahili PC Pass-Through Switch';
    p.power = '802.3af PoE (~6-9W)';
    p.portsSummary = '1x 1GbE PoE Ağ + 1x 1GbE PC + RJ9 Ahize';
    p.dimensions = 'Masaüstü Ergonomik VoIP Stand';
    p.chassisHex = '#1e293b'; p.bezelHex = '#0f172a';
    p.researchSummary = `${brand} ${cleanSku}: Kurumsal masaüstü IP telefon; ${is88 ? '5 inç renkli ekran' : 'yüksek kontrastlı ekran'}, HD ses ahizesi ve çift Gigabit PoE portuna sahiptir.`;
    return p;
  }

  if (/^IE-/.test(cleanSku) && !/^IE-4010/.test(cleanSku)) {
    const rj = /8P/.test(cleanSku) ? 8 : 4;
    p.formFactor = 'industrial_din'; p.rackUnits = 0;
    p.badge = 'IP30 Endüstriyel DIN-Ray';
    p.rj45Ports = rj; p.sfpPorts = 2; p.poeWatts = rj >= 8 ? 240 : 65;
    p.psuBays = 2; p.psuInstalled = 1; p.psuWatts = 170;
    p.throughput = `${(rj + 2) * 2} Gbps Endüstriyel Ring`;
    p.power = `Çift DC Giriş (${p.poeWatts}W PoE+)`;
    p.portsSummary = `${rj}x 1G PoE+ + 2x 1G SFP Fiber`;
    p.dimensions = 'Dikey DIN-Ray Pano Montaj';
    p.chassisHex = '#1e293b'; p.bezelHex = '#0f172a'; p.accentHex = '#f59e0b';
    p.researchSummary = `${brand} ${cleanSku}: Zorlu saha panoları için fansız alüminyum soğutuculu DIN-ray endüstriyel PoE+ switch (${p.portsSummary}).`;
    return p;
  }

  if (cat === 'Modüller & Kartlar' && /-(NM)-/.test(cleanSku)) {
    const is8 = /8X|8Y/.test(cleanSku);
    p.formFactor = 'uplink_module'; p.rackUnits = 0;
    p.badge = `${is8 ? 8 : 4}-Port Uplink Modülü`;
    p.rj45Ports = 0; p.sfpPorts = is8 ? 8 : 4; p.psuBays = 0; p.psuInstalled = 0;
    p.throughput = is8 ? '80 - 200 Gbps Hat Hızı' : '40 Gbps Hat Hızı';
    p.power = 'Ana Şasi Üzerinden Hot-Plug';
    p.portsSummary = `${p.sfpPorts}x SFP+/SFP28 Optik Yuva`;
    p.dimensions = 'Modüler Uplink Kızak Kartı';
    p.chassisHex = '#cbd5e1'; p.bezelHex = '#334155';
    p.researchSummary = `${brand} ${cleanSku}: Modüler switch şasilerinin genişleme yuvasına takılan ${p.portsSummary} ağ uplink modülü.`;
    return p;
  }

  if (cat === 'Güç Üniteleri' || /^(PWR-|C9K-PWR|AIR-PWRINJ)/.test(cleanSku)) {
    const wMatch = cleanSku.match(/(\d+)KW/) ? parseInt(cleanSku.match(/(\d+)KW/)[1], 10) * 1000
      : (cleanSku.match(/(\d{3,4})W/) ? parseInt(cleanSku.match(/(\d{3,4})W/)[1], 10) : 715);
    p.formFactor = 'power_supply'; p.rackUnits = 0;
    p.badge = `${wMatch}W Hot-Plug Güç Ünitesi`;
    p.rj45Ports = 0; p.sfpPorts = 0; p.psuBays = 1; p.psuInstalled = 1; p.psuWatts = wMatch;
    p.throughput = '80+ Platinum Verimlilik';
    p.power = `${wMatch}W AC Hot-Swap Yedekli PSU`;
    p.portsSummary = 'IEC AC Giriş + Şasi DC Barası';
    p.dimensions = '1U Kızaklı Güç Ünitesi';
    p.chassisHex = '#cbd5e1'; p.bezelHex = '#475569'; p.accentHex = '#f97316';
    p.researchSummary = `${brand} ${cleanSku}: Sistem çalışırken kesintisiz takılabilen ${wMatch}W 80+ Platinum kurumsal yedek güç ünitesi.`;
    return p;
  }

  if (cat === 'SFP / Gbic' || /^(SFP-|QSFP-|GLC-)/.test(cleanSku)) {
    const is100 = /100G|QSFP/.test(cleanSku);
    p.formFactor = 'sfp_optic'; p.rackUnits = 0;
    p.badge = is100 ? '100G QSFP28 Optik' : (/25G/.test(cleanSku) ? '25G SFP28 Optik' : (/10G/.test(cleanSku) ? '10G SFP+ Optik' : '1G SFP / Gbic'));
    p.rj45Ports = 0; p.sfpPorts = 1; p.psuBays = 0; p.psuInstalled = 0;
    p.throughput = is100 ? '100 Gbps (4x25G)' : '1G - 25G Hat Hızı';
    p.power = '< 1.0 - 3.5W DOM Destekli';
    p.portsSummary = is100 ? 'MPO-12 Optik Konnektör' : 'LC Duplex Fiber Konnektör';
    p.dimensions = 'Hot-Pluggable Metal Transceiver';
    p.chassisHex = '#e2e8f0'; p.bezelHex = '#0f172a';
    p.researchSummary = `${brand} ${cleanSku}: DOM destekli sıcak takılabilir ${p.badge} fiber optik modül.`;
    return p;
  }

  if (cat === 'DAC Kablolar' || /^(STACK-|CAB-SPWR|C9300-STACK|C9200L-STACK)/.test(cleanSku)) {
    p.formFactor = 'dac_stack_cable'; p.rackUnits = 0;
    p.badge = /STACK|SPWR/.test(cleanSku) ? 'StackWise Yığınlama Kiti' : 'Twinax DAC Kablo';
    p.rj45Ports = 0; p.sfpPorts = 2; p.psuBays = 0; p.psuInstalled = 0;
    p.throughput = /T1|9300/.test(cleanSku) ? '480 Gbps StackWise-480' : '10G - 160 Gbps İletim';
    p.power = 'Pasif İletim (< 0.1W)';
    p.portsSummary = 'Çift Uçlu Yüksek Hızlı Konnektör';
    p.dimensions = 'Korumalı Twinax / Stack Kablosu';
    p.chassisHex = '#1e293b'; p.bezelHex = '#475569';
    p.researchSummary = `${brand} ${cleanSku}: Kabin içi cihazları yüksek hızda birbirine bağlayan yığınlama / Twinax DAC kablo donanımı.`;
    return p;
  }

  if (/^(N9K-|N3K-|CE68|C9500)|48XS/.test(cleanSku)) {
    const is96 = /93216|93360/.test(cleanSku);
    const isPureQsfp = /9336C/.test(cleanSku);
    p.formFactor = isPureQsfp ? 'spine_switch' : 'rack_switch';
    p.rackUnits = is96 ? 2 : 1;
    p.badge = isPureQsfp ? '1U 100G QSFP28 Spine' : `${p.rackUnits}U Core / Data Center Switch`;
    p.rj45Ports = /93216/.test(cleanSku) ? 96 : 0;
    p.sfpPorts = isPureQsfp ? 0 : (/93216/.test(cleanSku) ? 0 : (is96 ? 96 : 48));
    p.qsfpPorts = isPureQsfp ? 36 : (is96 ? 12 : 6);
    p.psuBays = 2; p.psuInstalled = 2; p.psuWatts = 1100;
    p.throughput = isPureQsfp ? '7.2 Tbps VXLAN Spine' : '3.2 - 7.2 Tbps Hat Hızı';
    p.power = '2x 1100W Hot-Plug Yedekli PSU';
    p.portsSummary = isPureQsfp ? '36x 40/100G QSFP28' : `${p.rj45Ports || p.sfpPorts}x 10/25G + ${p.qsfpPorts}x 100G QSFP28`;
    p.dimensions = `${p.rackUnits}RU 19" Veri Merkezi Şasisi`;
    p.chassisHex = '#1e293b'; p.bezelHex = '#09101d';
    p.researchSummary = `${brand} ${cleanSku}: ${p.rackUnits}RU veri merkezi ve omurga anahtarı (${p.portsSummary}, çift yedekli PSU ve N+1 fan modülleri).`;
    return p;
  }

  if (cat === 'Router' || /^C9800/.test(cleanSku)) {
    const isFw = /^(FPR|FMC|ASA)/.test(cleanSku);
    p.formFactor = isFw ? 'firewall_ngfw' : 'sdwan_router';
    p.rackUnits = 1;
    p.badge = isFw ? '1U Güvenlik & NGFW Router' : '1U SD-WAN Kurumsal Router';
    p.rj45Ports = /2130/.test(cleanSku) ? 12 : (/1120/.test(cleanSku) ? 8 : 4);
    p.sfpPorts = /4115/.test(cleanSku) ? 8 : (/2X|2130|1120|9800/.test(cleanSku) ? 4 : 2);
    p.psuBays = /1120|8200|927/.test(cleanSku) ? 1 : 2;
    p.psuInstalled = p.psuBays; p.psuWatts = 400;
    p.throughput = /4115/.test(cleanSku) ? '45 Gbps NGFW IPS' : 'Kurumsal Kriptolu SD-WAN / IPS';
    p.power = p.psuBays === 2 ? 'Dual Yedekli AC PSU' : 'Dahili Kurumsal AC PSU';
    p.portsSummary = `${p.rj45Ports}x 1GbE + ${p.sfpPorts}x 1G/10G SFP+`;
    p.dimensions = '1RU 19" Rackmount Şasi';
    p.chassisHex = '#1e293b'; p.bezelHex = '#0b0f19'; p.accentHex = isFw ? '#f97316' : '#10b981';
    p.researchSummary = `${brand} ${cleanSku}: 1RU kurumsal yönlendirici / güvenlik şasisi (${p.portsSummary}).`;
    return p;
  }

  const is48 = /48/.test(cleanSku);
  const hasUpoe = /48U|24U|UPOE/.test(hay);
  const hasPoe = hasUpoe || /48P|24P|POE/.test(hay);
  const is10gUp = /4X|^C9300-|^S5735.*4X|^CBS250.*4X/.test(cleanSku);
  p.formFactor = 'rack_switch'; p.rackUnits = 1;
  p.rj45Ports = is48 ? 48 : 24;
  p.sfpPorts = /^C9300-/.test(cleanSku) ? 8 : 4;
  p.poeWatts = hasUpoe ? (is48 ? 1100 : 830) : (hasPoe ? (is48 ? 740 : 370) : 0);
  p.psuBays = /^CBS/.test(cleanSku) ? 1 : 2;
  p.psuInstalled = p.psuBays;
  p.psuWatts = hasUpoe ? 1100 : (hasPoe ? 715 : 350);
  p.badge = `1U ${p.rj45Ports}-Port ${hasUpoe ? 'UPOE' : (hasPoe ? 'PoE+' : 'L2/L3')} Switch`;
  p.throughput = /^C9300-/.test(cleanSku) ? '480 Gbps StackWise-480' : '160 - 320 Gbps Anahtarlama';
  p.power = hasPoe ? `${p.poeWatts}W PoE (${p.psuBays}x ${p.psuWatts}W PSU)` : `${p.psuWatts}W Redundant AC PSU`;
  p.portsSummary = `${p.rj45Ports}x 1G ${hasUpoe ? 'UPOE' : (hasPoe ? 'PoE+' : 'RJ45')} + ${p.sfpPorts}x ${is10gUp ? '10G SFP+' : '1G SFP'}`;
  p.dimensions = '1RU (4.4 × 44.5 × 40.9 cm)';
  p.chassisHex = '#cbd5e1'; p.bezelHex = '#0f172a';
  p.researchSummary = `${brand} ${cleanSku}: 1RU 19 inç kurumsal kampüs anahtarı; ön panelde ${p.portsSummary}, arka panelde ${p.psuBays}x hot-plug PSU yuvası ve StackWise bağlantısı yer alır.`;
  return p;
}

async function callGeminiHardware3dResearch(apiKey, modelName, input, webCtx) {
  const sysPrompt = [
    'Sen kurumsal ağ ve veri merkezi fiziksel donanım mimari uzmanısın.',
    'Verilen SKU ve web datasheet bilgilerine göre 3D simülatörün kullanacağı fiziksel şasi özelliklerini JSON döndür:',
    '{"formFactor":"modular_chassis|ai_gpu_server|spine_switch|rack_switch|firewall_ngfw|sdwan_router|industrial_din|wireless_ap|wallplate_ap|ip_phone|uplink_module|power_supply|sfp_optic|dac_stack_cable","badge":"...","rackUnits":1,"slotCount":0,"supervisorCount":0,"lineCardCount":0,"rj45Ports":48,"sfpPorts":4,"qsfpPorts":0,"psuBays":2,"psuInstalled":2,"psuWatts":715,"throughput":"...","power":"...","portsSummary":"...","dimensions":"...","airflow":"...","researchSummary":"2 cümlelik net Türkçe fiziksel/teknik özet"}'
  ].join('\n');
  const userPrompt = `SKU: ${input.sku}\nMarka: ${input.brand}\nBaşlık: ${input.title}\nKategori: ${input.category}\nÖzet: ${input.spec}${webCtx.combinedText ? '\nWEB DATASHEET:\n' + webCtx.combinedText : ''}`;
  const mdl = modelName || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mdl)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 13000);
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sysPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        tools: [{ google_search: {} }],
        generationConfig: { temperature: 0.1 }
      }),
      signal: ctrl.signal
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const text = parts.filter(p => !p.thought && typeof p.text === 'string').map(p => p.text).join('\n').trim();
      if (text) {
        const parsed = extractJsonObjectFromText(text);
        const chunks = data?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const gSources = chunks.map(c => c?.web ? { title: String(c.web.title || 'Web Kaynağı').slice(0, 80), url: String(c.web.uri || '') } : null).filter(x => x && x.url.startsWith('http')).slice(0, 4);
        return { ok: true, sourceLabel: `Google Web Araması + Gemini (${mdl})`, data: parsed, sources: gSources.length ? gSources : webCtx.sources };
      }
    }
  } catch (e) { clearTimeout(timer); }
  const stdRes = await callGeminiJson(apiKey, mdl, sysPrompt, userPrompt);
  if (stdRes.ok && stdRes.data) return { ok: true, sourceLabel: `Web Datasheet + Gemini (${stdRes.model})`, data: stdRes.data, sources: webCtx.sources };
  return { ok: false };
}

// =====================================================================
// HASSAS ORİJİNAL ÜRÜN GÖRSELİ ANALİZ & DOĞRULAMA MOTORU V34
// (Sıfır Alakasız Görsel Garantisi: Zorunlu SKU Çekirdek Eşleşmesi +
//  JSON-LD Product Şeması + Negatif Model Çakışma Filtresi + Gemini Vision Onayı)
// =====================================================================
function detectBinaryImageMime(bytes) {
  if (!bytes || bytes.length < 16) return '';
  if (bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) return 'image/jpeg';
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) return 'image/png';
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return 'image/webp';
  return ''; // GIF ve SVG'yi ürün fotoğrafı olarak reddet (ikon/animasyon kirliliğini önler)
}

function unescapeHtmlEntities(str) {
  return String(str || '')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function normAlnum(str) {
  return String(str || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function isBadNonHardwareImageUrl(urlStr) {
  const u = String(urlStr || '').toLowerCase();
  if (!u || (!u.startsWith('https://') && !u.startsWith('http://'))) return true;
  if (/\.(svg|ico|gif|pdf|mp4|webm|avif)(\?|$)/i.test(u)) return true;
  if (/(logo|favicon|avatar|placeholder|default|sprite|badge|flag|payment|trustpilot|watermark|banner|promo|header|footer|menu|author|profile|icon|1x1|pixel|spinner|loading|wechat|whatsapp|qrcode|youtube|ytimg|tiktok|facebook|linkedin|instagram|pinterest|twitter|person|team|office|event|diagram|topology|schematic|chart|graph|datasheet|certificat|warranty|shipping|box-only|carton)/i.test(u)) {
    return true;
  }
  return false;
}

function analyzeHardwarePhotoIdentity(rawSku, rawBrand, rawTitle, rawCategory) {
  const brand = String(rawBrand || 'Cisco').trim() || 'Cisco';
  const origSku = String(rawSku || '').trim().toUpperCase();
  const category = String(rawCategory || '').trim();

  // Cisco yedek parça '=', yenilenmiş '-RF', '/K9' temizliği
  let cleanSku = origSku
    .replace(/=+$/, '')
    .replace(/-RF$/i, '')
    .replace(/\/K9$/i, '-K9')
    .replace(/\/K9-/gi, '-K9-')
    .trim();

  // Bilinen özel / birleşik SKU'ları gerçek üretici katalog koduna çevir
  if (/^AIR-AP(\d{4}[EI])-([A-Z])K9$/i.test(cleanSku)) {
    const m = cleanSku.match(/^AIR-AP(\d{4}[EI])-([A-Z])K9$/i);
    cleanSku = `AIR-AP${m[1].toUpperCase()}-${m[2].toUpperCase()}-K9`;
  } else if (/^ISR4431/i.test(cleanSku)) {
    cleanSku = 'ISR4431-K9';
  } else if (/^C9606R/i.test(cleanSku)) {
    cleanSku = 'C9606R';
  }

  let baseModel = cleanSku;
  let coreTokens = [];
  let searchQueries = [];
  let conflictRegexes = [];

  if (/G894-SD3|HGX-B300|B300-SERVER/i.test(cleanSku)) {
    baseModel = 'G894-SD3-AAX7';
    coreTokens = ['G894SD3', 'G894'];
    searchQueries = ['"G894-SD3-AAX7" GIGABYTE server', '"G894-SD3-AAX7" front rear', '"GIGABYTE G894" HGX B300'];
  } else if (/^DGX-B200/i.test(cleanSku)) {
    baseModel = 'DGX B200';
    coreTokens = ['DGXB200'];
    searchQueries = ['"DGX B200" NVIDIA server chassis', '"NVIDIA DGX B200" front'];
  } else if (/^PE-XE9680/i.test(cleanSku)) {
    baseModel = 'PowerEdge XE9680';
    coreTokens = ['XE9680'];
    searchQueries = ['"PowerEdge XE9680" Dell server', '"XE9680" Dell front'];
  } else if (/^AE8771/i.test(cleanSku)) {
    baseModel = 'AirEngine 8771-X1T';
    coreTokens = ['8771X1T', 'AIRENGINE8771'];
    searchQueries = ['"AirEngine 8771-X1T" Huawei', '"8771-X1T" Huawei access point'];
  } else if (/^CP-(\d{4})/i.test(cleanSku)) {
    const num = cleanSku.match(/^CP-(\d{4})/i)[1];
    baseModel = `CP-${num}`;
    coreTokens = [`CP${num}`];
    searchQueries = [`"${cleanSku}" Cisco IP Phone`, `"CP-${num}" Cisco IP Phone`];
  } else if (/^STACK-T1/i.test(cleanSku)) {
    baseModel = 'STACK-T1-50CM';
    coreTokens = ['STACKT1'];
    searchQueries = [`"${cleanSku}" Cisco cable`, '"STACK-T1-50CM" Cisco stacking cable'];
  } else if (/^STACK-T4/i.test(cleanSku)) {
    baseModel = 'STACK-T4-50CM';
    coreTokens = ['STACKT4'];
    searchQueries = [`"${cleanSku}" Cisco cable`, '"STACK-T4-50CM" Cisco stacking cable'];
  } else if (/^(C9300L?|C9200L?)-(24|48)([A-Z]+)/i.test(cleanSku)) {
    const m = cleanSku.match(/^(C9300L?|C9200L?)-(24|48)([A-Z]+)/i);
    const ser = m[1].toUpperCase();
    const ports = m[2];
    const pType = m[3].toUpperCase();
    baseModel = `${ser}-${ports}${pType}`;
    coreTokens = [normAlnum(cleanSku), normAlnum(baseModel), `${ser}${ports}`];
    searchQueries = [`"${cleanSku}" ${brand}`, `"${baseModel}" ${brand} switch`];
    if (ports === '24') conflictRegexes.push(/\b48[PTUX]/i, /-48[PTUX]/i);
    if (ports === '48') conflictRegexes.push(/\b24[PTUX]/i, /-24[PTUX]/i);
    // Switch ararken yanlışlıkla sadece PSU veya NM modül resmi gelmesini engelle
    conflictRegexes.push(/\bPWR-C/i, /-NM-\d/i, /STACK-T\d/i);
  } else {
    // Genel kurumsal SKU: lisans soneklerini (-A, -E, -K9, -ROW, -EU, -S) baz modelde esnet ama ana model kodunu zorunlu tut
    baseModel = cleanSku.replace(/-(A|E|ROW|EU|S)$/i, '');
    coreTokens = [normAlnum(cleanSku)];
    if (normAlnum(baseModel).length >= 5 && normAlnum(baseModel) !== normAlnum(cleanSku)) {
      coreTokens.push(normAlnum(baseModel));
    }
    searchQueries = [`"${cleanSku}" ${brand}`, `"${baseModel}" ${brand}`];
  }

  // Kategoriye özel negatif çakışma kuralları (Örn: PSU ararken tam switch şasisi gelmesin)
  if (category === 'Güç Üniteleri' || /^PWR-|^C9K-PWR|^AIR-PWRINJ/i.test(cleanSku)) {
    conflictRegexes.push(/\b48-PORT\b/i, /\b24-PORT\b/i);
  }

  const slugPrimary = cleanSku.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const slugBase = baseModel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  return {
    brand,
    origSku,
    cleanSku,
    baseModel,
    coreTokens: Array.from(new Set(coreTokens.filter(t => t.length >= 4))),
    conflictRegexes,
    slugPrimary,
    slugBase,
    searchQueries,
    title: String(rawTitle || '').trim(),
    category
  };
}

function candidateMatchesCoreSku(identity, textFields) {
  const combinedRaw = textFields.join(' ');
  const combinedNorm = normAlnum(combinedRaw);
  // 1. Negatif çakışma kontrolü (24 port yerine 48 port, diagram, datasheet vb. kesin red)
  if (/(DIAGRAM|TOPOLOGY|SCHEMATIC|PINOUT|SCREENSHOT|DATASHEET|CHART|GRAPH|VISIO|BANNER|WALLPAPER|PERSON|CEO|AVATAR)/i.test(combinedRaw)) {
    return { matched: false, score: 0 };
  }
  for (const rx of identity.conflictRegexes) {
    if (rx.test(combinedRaw)) return { matched: false, score: 0 };
  }
  // 2. Zorunlu SKU çekirdek token kontrolü (Eşleşmiyorsa KESİNLİKLE REDDET!)
  for (let i = 0; i < identity.coreTokens.length; i++) {
    const tk = identity.coreTokens[i];
    if (tk && combinedNorm.includes(tk)) {
      return { matched: true, score: i === 0 ? 200 : 165 };
    }
  }
  return { matched: false, score: 0 };
}

// =====================================================================
// CISCO.COM RESMİ ÜRÜN PORTALI & COLLATERAL MİMARİ / GÖRSEL MOTORU V38
// (Adım 1: cisco.com/site/us/en/products/... Teknik Görünüm Özellikleri
//  Adım 2: cisco.com/c/en/us/products/collateral/... Mimari Görsel Üretimi)
// =====================================================================
function resolveCiscoOfficialCollateralMap(rawSku) {
  const sku = String(rawSku || '').trim().toUpperCase().replace(/=+$/, '').replace(/-RF$/i, '');
  const isMod9200 = /^C9200-/.test(sku);
  const isFix9200L = /^C9200L-/.test(sku);
  const isMod9300 = /^C9300X?-/.test(sku);
  const isFix9300L = /^C9300L/.test(sku);

  if (isMod9200 || isFix9200L) {
    const is48 = /-48/.test(sku);
    const isPxg = /PXG/.test(sku);
    const isPoe = /[0-9](P|PB|PL|PXG)/i.test(sku);
    const is10gFixed = /-4X/i.test(sku);
    return {
      familyKey: isMod9200 ? 'cat9200_mod' : 'cat9200l_fix',
      seriesTitle: isMod9200 ? 'Cisco Catalyst 9200 Series (Modüler)' : 'Cisco Catalyst 9200L Series (Sabit Uplink)',
      productHubUrl: 'https://www.cisco.com/c/en/us/products/switches/catalyst-9200-series-switches/index.html',
      catalogIndexUrl: 'https://www.cisco.com/site/us/en/products/networking/switches/index.html',
      architectureUrl: 'https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9200-series-switches/nb-06-cat9200-architecture-cte-en.html',
      datasheetUrl: 'https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9200-series-switches/nb-06-cat9200-ser-data-sheet-cte-en.html',
      specs: {
        asic: isPxg ? '2× UADP 2.0 mini ASIC (160 Gbps Dahili Ring)' : '1× UADP 2.0 mini SoC ASIC (28nm)',
        cpuRamFlash: '4-Core 1.4 GHz ARM CPU · 4 GB DDR3 RAM · 4 GB Flash',
        downlinks: isPxg
          ? (is48 ? '8–12× mGig (100M/1G/2.5G/5G/10G) + 36–40× 1G PoE+' : '8× mGig (100M–10G) + 16× 1G PoE+')
          : `${is48 ? 48 : 24}× 10M/100M/1G ${isPoe ? 'PoE+ Bakır RJ-45' : 'Data RJ-45'}`,
        uplinkArch: isMod9200
          ? '1× Modüler Ağ Kartı Yuvası (C9200-NM-4X / NM-4G / NM-2Y / NM-2Q)'
          : (is10gFixed ? '4× 10G SFP+ Sabit Entegre Fiber Uplink' : '4× 1G SFP Sabit Entegre Fiber Uplink'),
        fanArch: isMod9200
          ? '2× Hot-Swap Sahada Değiştirilebilir (FRU) Fan (FAN-T1=)'
          : '2× Sabit Entegre Değişken Hızlı Fan (Front-to-Back)',
        fanHotSwappable: isMod9200,
        psuArch: isMod9200
          ? `2× Hot-Plug Config-6 PSU Yuvası (${isPoe ? 'PWR-C6-1KWAC / 600WAC' : 'PWR-C6-125WAC'})`
          : `2× Hot-Plug Config-5 PSU Yuvası (${isPoe ? (is48 ? 'PWR-C5-1KWAC' : 'PWR-C5-600WAC') : 'PWR-C5-125WAC'})`,
        stackArch: isMod9200
          ? 'StackWise-160 (C9200-STACK-KIT= + STACK-T4 Kablo · C9200L ile yığınlanamaz)'
          : 'StackWise-80 (C9200L-STACK-KIT= + STACK-T4 Kablo · Modüler C9200 ile yığınlanamaz)',
        poeBudget: isPoe ? (is48 ? '740W (Çift PSU ile 1440W)' : '370W (Çift PSU ile 740W)') : 'Data-Only (PoE Yok)',
        dimensions: '1RU · 4.4 × 44.5 × 28.8 cm',
        hasModularNm: isMod9200,
        rj45Ports: is48 ? 48 : 24,
        mGigPorts: isPxg ? (is48 ? 12 : 8) : 0,
        sfpPorts: 4,
        qsfpPorts: 0,
        uplinkSpeedGbps: isMod9200 ? 10 : (is10gFixed ? 10 : 1)
      }
    };
  }

  if (isMod9300 || isFix9300L) {
    const is48 = /-48/.test(sku);
    const is9300X = /^C9300X/.test(sku);
    const isUpoe = /[0-9](U|UX|HX)/i.test(sku);
    const isPoe = isUpoe || /[0-9]P/i.test(sku);
    return {
      familyKey: isMod9300 ? 'cat9300_mod' : 'cat9300l_fix',
      seriesTitle: is9300X ? 'Cisco Catalyst 9300X Series' : (isMod9300 ? 'Cisco Catalyst 9300 Series (Modüler)' : 'Cisco Catalyst 9300L Series (Sabit Uplink)'),
      productHubUrl: 'https://www.cisco.com/c/en/us/products/switches/catalyst-9300-series-switches/index.html',
      catalogIndexUrl: 'https://www.cisco.com/site/us/en/products/networking/switches/index.html',
      architectureUrl: 'https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9300-series-switches/nb-06-cat9300-architecture-cte-en.html',
      datasheetUrl: 'https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9300-series-switches/nb-06-cat9300-ser-data-sheet-cte-en.html',
      specs: {
        asic: is9300X ? 'UADP 2.0sec ASIC (100G Hardware IPsec · 1T Stack)' : 'UADP 2.0 Programmable SoC ASIC',
        cpuRamFlash: is9300X ? 'x86 CPU · 16 GB RAM · 16 GB Flash + USB 3.0 SSD Slot' : 'x86 CPU · 8 GB RAM · 16 GB Flash + USB 3.0 SSD Slot (240GB)',
        downlinks: `${is48 ? 48 : 24}× ${isUpoe ? '1G/mGig Cisco UPOE (60W/90W)' : (isPoe ? '1G PoE+ (30W)' : '1G Data RJ-45')}`,
        uplinkArch: isMod9300
          ? '1× Modüler Uplink Yuvası (C9300-NM-8X / C9300X-NM-8Y / NM-2Q / NM-4G)'
          : '4× 10G SFP+ Sabit Entegre Uplink',
        fanArch: '3× Hot-Swap Sahada Değiştirilebilir (FRU) Fan (FAN-T2=)',
        fanHotSwappable: true,
        psuArch: `2× Hot-Plug Config-1 Platinum PSU (${isUpoe ? 'PWR-C1-1100WAC-P' : (isPoe ? 'PWR-C1-715WAC-P' : 'PWR-C1-350WAC-P')})`,
        stackArch: isMod9300
          ? `${is9300X ? 'StackWise-1T' : 'StackWise-480'} (STACK-T1 Kablo) + Cisco StackPower (CAB-SPWR)`
          : 'StackWise-320 (C9300L-STACK-KIT= + STACK-T3 Kablo · StackPower Yok)',
        poeBudget: isUpoe ? '830W – 1800W UPOE' : (isPoe ? (is48 ? '740W – 1440W PoE+' : '445W – 1160W PoE+') : 'Data-Only'),
        dimensions: '1RU · 4.4 × 44.5 × 40.9 cm',
        hasModularNm: isMod9300,
        rj45Ports: is48 ? 48 : 24,
        mGigPorts: /UX|HX|M/.test(sku) ? (is48 ? 12 : 8) : 0,
        sfpPorts: isMod9300 ? 8 : 4,
        qsfpPorts: 0,
        uplinkSpeedGbps: is9300X ? 25 : 10
      }
    };
  }

  if (/^C9500/.test(sku)) {
    const isX = /^C9500X/.test(sku);
    return {
      familyKey: 'cat9500',
      seriesTitle: 'Cisco Catalyst 9500 / 9500X Core Series',
      productHubUrl: 'https://www.cisco.com/c/en/us/products/switches/catalyst-9500-series-switches/index.html',
      catalogIndexUrl: 'https://www.cisco.com/site/us/en/products/networking/switches/index.html',
      architectureUrl: 'https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9500-series-switches/nb-06-cat9500-architecture-cte-en.html',
      datasheetUrl: 'https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9500-series-switches/nb-06-cat9500-ser-data-sheet-cte-en.html',
      specs: {
        asic: isX ? 'Cisco Silicon One Q200 ASIC (12.8 Tbps · 8 Bpps)' : 'Cisco UADP 3.0 Core ASIC (3.2 – 6.4 Tbps)',
        cpuRamFlash: '2.4 GHz Quad-Core x86 CPU · 16 GB DDR4 · Up to 960 GB SATA SSD',
        downlinks: /48Y4C/.test(sku) ? '48× 1/10/25G SFP28 Optik Port' : '32× 40/100G QSFP28 Optik Port',
        uplinkArch: /48Y4C/.test(sku) ? '4× 40/100G QSFP28 Sabit Core Uplink' : 'Non-Blocking 100G/400G QSFP Omurga',
        fanArch: '5× Hot-Swap N+1 Yedekli Fan Tepsisi (C9K-T1-FANTRAY)',
        fanHotSwappable: true,
        psuArch: '2× Hot-Plug Config-4 650W / 950W / 1600W AC PSU (C9K-PWR-650WAC-R)',
        stackArch: 'Cisco StackWise Virtual (100G / 25G SVL Sanal Şasi)',
        poeBudget: 'Core Fiber Optik Şasi (PoE Yok)',
        dimensions: '1RU · 4.4 × 44.5 × 48.5 cm',
        hasModularNm: false,
        rj45Ports: 0,
        mGigPorts: 0,
        sfpPorts: /48Y/.test(sku) ? 48 : 0,
        qsfpPorts: /48Y4C/.test(sku) ? 4 : 32,
        uplinkSpeedGbps: 100
      }
    };
  }

  if (/^C960|^C9610/.test(sku)) {
    return {
      familyKey: 'cat9600',
      seriesTitle: 'Cisco Catalyst 9600 Modular Core Series (C9606R)',
      productHubUrl: 'https://www.cisco.com/c/en/us/products/switches/catalyst-9600-series-switches/index.html',
      catalogIndexUrl: 'https://www.cisco.com/site/us/en/products/networking/switches/smart-switches/index.html',
      architectureUrl: 'https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9600-series-switches/nb-06-cat9600-architecture-cte-en.html',
      datasheetUrl: 'https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9600-series-switches/nb-06-cat9600-ser-data-sheet-cte-en.html',
      specs: {
        asic: '3× UADP 3.0 (Sup-1: 9.6 Tbps) / Silicon One Q200 (Sup-2: 25.6 Tbps)',
        cpuRamFlash: '8-Core x86 CPU · 16–32 GB DDR4 · 960 GB NVMe M.2 SSD',
        downlinks: '4× Hat Kartı Yuvası (Slot 1, 2, 5, 6 — 48×25G SFP28 / 24×100G QSFP28 / 48×mGig)',
        uplinkArch: '2× Yedekli Supervisor Engine Yuvası (Slot 3 & 4 — SSO Aktif/Yedek)',
        fanArch: '9 Fanlı Sağ Dikey Hot-Swap Fan Tepsisi (C9606-FAN)',
        fanHotSwappable: true,
        psuArch: '4× 2000W AC/DC Platinum/Titanium Hot-Plug PSU Yuvası (N+1 / N+N)',
        stackArch: 'Cisco StackWise Virtual Dual-Supervisor Core Kümesi',
        poeBudget: 'Pasif Arka Planlı Core Omurga',
        dimensions: '8RU · 35.4 × 44.2 × 40.9 cm',
        hasModularNm: true,
        rj45Ports: 0,
        mGigPorts: 0,
        sfpPorts: 48,
        qsfpPorts: 24,
        uplinkSpeedGbps: 100
      }
    };
  }

  if (/^N9K-|^N3K-/.test(sku)) {
    const isFX3 = /FX3/.test(sku);
    const is36C = /9336C/.test(sku);
    const is96 = /93216|93360/.test(sku);
    return {
      familyKey: 'nexus9300',
      seriesTitle: isFX3 ? 'Cisco Nexus 9300-FX3 Data Center Series' : 'Cisco Nexus 9300-FX2 Spine/Leaf Series',
      productHubUrl: 'https://www.cisco.com/c/en/us/products/switches/nexus-9000-series-switches/index.html',
      catalogIndexUrl: 'https://www.cisco.com/site/us/en/products/networking/switches/index.html',
      architectureUrl: isFX3
        ? 'https://www.cisco.com/c/en/us/products/collateral/switches/nexus-9000-series-switches/datasheet-c78-744052.html'
        : 'https://www.cisco.com/c/en/us/products/collateral/switches/nexus-9000-series-switches/datasheet-c78-742282.html',
      datasheetUrl: isFX3
        ? 'https://www.cisco.com/c/en/us/products/collateral/switches/nexus-9000-series-switches/datasheet-c78-744052.html'
        : 'https://www.cisco.com/c/en/us/products/collateral/switches/nexus-9000-series-switches/datasheet-c78-742282.html',
      specs: {
        asic: 'Cisco Cloud Scale LSE ASIC (MACsec & VXLAN EVPN)',
        cpuRamFlash: '4/6-Core x86 Xeon · 16–32 GB ECC RAM · 64–128 GB SSD',
        downlinks: is36C ? '36× 40/100G QSFP28 Optik Port' : (is96 ? '96× 10G/25G Sunucu Portu' : '48× 1/10/25G SFP28 Sunucu Portu'),
        uplinkArch: is36C ? '36× 100G Breakout Destekli Spine Fabric' : `${is96 ? 12 : 6}× 40/100G QSFP28 Spine Uplink`,
        fanArch: `${is96 ? 4 : 5}× Hot-Swap Port-Side Intake/Exhaust Fan Modülü (NXA-FAN)`,
        fanHotSwappable: true,
        psuArch: '2× 1100W / 1200W Platinum Hot-Plug AC/DC PSU (NXA-PAC)',
        stackArch: 'Cisco vPC (Virtual PortChannel) & VXLAN BGP EVPN Fabric',
        poeBudget: 'Veri Merkezi ToR / Spine (PoE Yok)',
        dimensions: `${is96 ? '2RU' : '1RU'} · 19" Veri Merkezi Rack`,
        hasModularNm: false,
        rj45Ports: /TC-/.test(sku) ? 96 : 0,
        mGigPorts: 0,
        sfpPorts: is36C || /TC-/.test(sku) ? 0 : (is96 ? 96 : 48),
        qsfpPorts: is36C ? 36 : (is96 ? 12 : 6),
        uplinkSpeedGbps: 100
      }
    };
  }

  if (/^C8300|^C8200|^ISR4|^C927/.test(sku)) {
    const is8300 = /^C8300/.test(sku);
    return {
      familyKey: is8300 ? 'cat8300' : 'cat8200',
      seriesTitle: is8300 ? 'Cisco Catalyst 8300 Series Edge Platform' : 'Cisco Catalyst 8200 Series SD-WAN Edge',
      productHubUrl: 'https://www.cisco.com/site/us/en/products/networking/sdwan-routers/secure-routers/index.html',
      catalogIndexUrl: 'https://www.cisco.com/site/us/en/products/networking/sdwan-routers/index.html',
      architectureUrl: 'https://www.cisco.com/c/en/us/products/collateral/routers/catalyst-8300-series-edge-platforms/datasheet-c78-744088.html',
      datasheetUrl: 'https://www.cisco.com/c/en/us/products/collateral/routers/catalyst-8300-series-edge-platforms/catalyst-8000-gigabit-ethernet-wan-modules-ds.html',
      specs: {
        asic: 'Multicore x86 Dynamic Core Allocation + Donanımsal IPsec/SSL Kripto Motoru',
        cpuRamFlash: '8 GB DDR4 (32 GB Yükseltilebilir) · 8 GB Flash + 16 GB–2 TB M.2 NVMe Yuvası',
        downlinks: is8300 ? '4× 1G RJ-45 WAN/LAN + 2× 10G SFP+ Sabit Port' : '2× 1G RJ-45 + 2× 1G SFP WAN Portu',
        uplinkArch: is8300 ? '1× NIM Yuvası + 1× SM Yuvası + 1× PIM LTE/5G Yuvası' : '1× NIM Modül Yuvası + 1× PIM Yuvası',
        fanArch: is8300 ? '3× Hot-Swap Yedekli Fan Tepsisi' : 'Dahili Akıllı Değişken Hızlı Soğutma',
        fanHotSwappable: is8300,
        psuArch: is8300 ? '2× 250W / 500W PoE Hot-Plug Yedekli AC PSU' : 'Dahili 100-240V AC Güç Ünitesi',
        stackArch: 'Cisco Catalyst SD-WAN Aktif-Aktif HA & BFD Tünelleme',
        poeBudget: 'PoE PSU takıldığında NIM/SM Switch modüllerinde PoE/UPOE+',
        dimensions: '1RU · 4.4 × 44.5 × 43.8 cm',
        hasModularNm: true,
        rj45Ports: 4,
        mGigPorts: 0,
        sfpPorts: 2,
        qsfpPorts: 0,
        uplinkSpeedGbps: is8300 ? 10 : 1
      }
    };
  }

  return {
    familyKey: /^FPR|^FMC/.test(sku) ? 'fpr_ngfw' : (/^IE-/.test(sku) ? 'ie_rugged' : (/^C9800/.test(sku) ? 'cat9800' : 'generic_cisco')),
    seriesTitle: `Cisco ${sku} Enterprise Platform`,
    productHubUrl: 'https://www.cisco.com/site/us/en/products/index.html',
    catalogIndexUrl: 'https://www.cisco.com/site/us/en/products/index.html',
    architectureUrl: /^FPR/.test(sku)
      ? 'https://www.cisco.com/c/en/us/products/collateral/security/firepower-2100-series/datasheet-c78-742473.html'
      : (/^IE-/.test(sku)
        ? 'https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-ie3300-rugged-series/catalyst-ie3300-rugged-series-ds.html'
        : (/^C9800/.test(sku)
          ? 'https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9800-series-wireless-controllers/datasheet-c78-742434.html'
          : 'https://www.cisco.com/site/us/en/products/index.html')),
    datasheetUrl: 'https://www.cisco.com/site/us/en/products/index.html',
    specs: {
      asic: 'Cisco Enterprise Hardware Forwarding & Security Plane',
      cpuRamFlash: 'Multicore Kurumsal İşlemci & Güvenli Boot Kompleksi',
      downlinks: /^C9800/.test(sku) ? '4× 2.5G/1G Multigigabit RJ-45' : (/^IE-/.test(sku) ? '8× 1G PoE+ Endüstriyel Port' : '12× 1GbE RJ-45 Kurumsal Port'),
      uplinkArch: /^C9800/.test(sku) ? '2× 10G SFP+ Fiber Uplink (250 AP)' : (/^IE-/.test(sku) ? '2× 1G SFP + IEM Genişleme' : '4× 10G SFP+ + NetMod Yuvası'),
      fanArch: /^IE-/.test(sku) ? 'Fansız Oluklu Alüminyum Konveksiyon Gövde' : 'Değişken Hızlı Kurumsal Soğutma Fanları',
      fanHotSwappable: !/^IE-|^C9800/.test(sku),
      psuArch: /^IE-/.test(sku) ? 'PWR-IE170W-PC-AC= DIN-Ray Güç Ünitesi' : 'Yedekli Hot-Plug Kurumsal AC PSU',
      stackArch: 'Yüksek Erişilebilirlik (HA) / Ring Küme Desteği',
      poeBudget: /^IE-/.test(sku) ? '240W Endüstriyel PoE+' : 'Model Özelliğine Göre',
      dimensions: /^IE-/.test(sku) ? 'DIN-Ray Kompakt Şasi' : '1RU · 19" Kurumsal Rackmount',
      hasModularNm: /FPR21|FPR41|IE-3300/.test(sku),
      rj45Ports: /^IE-/.test(sku) ? 8 : 12,
      mGigPorts: 0,
      sfpPorts: /^IE-/.test(sku) ? 2 : 4,
      qsfpPorts: 0,
      uplinkSpeedGbps: /^IE-/.test(sku) ? 1 : 10
    }
  };
}

async function scrapeCiscoCollateralFiguresAndExcerpt(targetUrls, sku) {
  const cleanSku = String(sku || '').trim().toUpperCase().replace(/=+$/, '').replace(/-RF$/i, '');
  const baseToken = cleanSku.split('-')[0];
  const discoveredImgs = [];
  let liveExcerpt = '';

  for (const pageUrl of targetUrls.slice(0, 3)) {
    if (!pageUrl || !/^https:\/\/(?:www\.)?cisco\.com\//i.test(pageUrl)) continue;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5200);
    try {
      const res = await fetch(pageUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml'
        },
        redirect: 'follow',
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (!res.ok) continue;
      const html = await res.text();

      if (!liveExcerpt) {
        const plain = stripHtmlToPlain(html);
        const skuPos = plain.toUpperCase().indexOf(cleanSku);
        if (skuPos >= 0) {
          liveExcerpt = plain.slice(Math.max(0, skuPos - 40), skuPos + 320).trim();
        } else {
          const chPos = plain.indexOf('Chassis design');
          if (chPos >= 0) liveExcerpt = plain.slice(chPos, chPos + 320).trim();
        }
      }

      const imgTagRegex = /<img\b[^>]*>/gi;
      let imMatch;
      while ((imMatch = imgTagRegex.exec(html)) !== null && discoveredImgs.length < 14) {
        const tag = imMatch[0];
        const srcM = tag.match(/\b(?:data-src|data-original|src)=["']([^"']+)["']/i);
        if (!srcM || !srcM[1]) continue;
        let rawSrc = unescapeHtmlEntities(srcM[1].trim());
        if (rawSrc.startsWith('//')) rawSrc = 'https:' + rawSrc;
        else if (rawSrc.startsWith('/')) rawSrc = 'https://www.cisco.com' + rawSrc;
        if (!/^https:\/\/(?:www\.)?cisco\.com\/c\/dam\//i.test(rawSrc)) continue;
        if (/\.(svg|ico|gif|pdf)(\?|$)/i.test(rawSrc)) continue;
        if (/(logo|icon|avatar|banner-bg|badge|button|arrow|social|qrcode|video-thumb)/i.test(rawSrc)) continue;

        const altM = tag.match(/\balt=["']([^"']*)["']/i);
        const altTxt = altM ? stripHtmlToPlain(altM[1]) : '';
        const ctxWindow = stripHtmlToPlain(html.slice(Math.max(0, imMatch.index - 220), Math.min(html.length, imMatch.index + tag.length + 260)));
        const figM = ctxWindow.match(/Figure\s+\d+\.?\s*([^.]{4,95})/i);
        const caption = (altTxt && altTxt.length > 5 ? altTxt : (figM ? `Figure: ${figM[1].trim()}` : '')).slice(0, 90);
        const combinedMeta = `${rawSrc} ${caption} ${ctxWindow}`.toUpperCase();

        const isDiagram = /(BLOCK\s*DIAGRAM|PACKET\s*FLOW|SLICE\s*ARCHITECTURE|INTERNAL\s*FORWARDING|RING\s*ARCHITECTURE|DUAL-ASIC\s*DIAGRAM|QUEUE|BUFFER)/i.test(combinedMeta);
        let score = isDiagram ? 210 : 340;
        if (combinedMeta.includes(cleanSku)) score += 95;
        else if (baseToken.length >= 4 && combinedMeta.includes(baseToken)) score += 45;
        if (/(CHASSIS|FRONT|REAR|BACK|SWITCH|PANEL|POWER\s*SUPPLY|PSU|STACK|MODULE|APPLIANCE|ROUTER|CONTROLLER)/i.test(combinedMeta) && !isDiagram) {
          score += 50;
        }

        if (!discoveredImgs.some(x => x.url === rawSrc)) {
          discoveredImgs.push({
            url: rawSrc,
            caption: caption || (isDiagram ? `${cleanSku} Cisco Mimari Diyagramı` : `${cleanSku} Cisco Resmi Donanım Görünümü`),
            kind: isDiagram ? 'architecture_diagram' : 'hardware_photo',
            sourcePage: pageUrl,
            score
          });
        }
      }
    } catch (e) {
      clearTimeout(timer);
    }
  }

  discoveredImgs.sort((a, b) => b.score - a.score);
  return { liveExcerpt, discoveredImgs };
}

async function fetchOfficialCiscoComGallery(identity) {
  const verified = [];
  const brandLow = String(identity.brand || 'Cisco').toLowerCase();

  // Official Gigabyte / NVIDIA / Dell Server high-res product gallery lookup
  if (brandLow !== 'cisco' || /G894|DGX|XE9680/i.test(identity.cleanSku)) {
    const vendorSite = /G894/i.test(identity.cleanSku) ? 'gigabyte.com'
      : (/XE9680/i.test(identity.cleanSku) ? 'dell.com'
      : (/AE87|CE68|S5735/i.test(identity.cleanSku) ? 'huawei.com' : 'nvidia.com'));
    const vQ = `site:${vendorSite} "${identity.baseModel}"`;
    const vBing = `https://www.bing.com/images/search?q=${encodeURIComponent(vQ)}&qft=+filterui:photo-photo&form=HDRSC2&first=1`;
    const vCtrl = new AbortController();
    const vTimer = setTimeout(() => vCtrl.abort(), 4500);
    try {
      const vr = await fetch(vBing, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0 Safari/537.36', 'Accept': 'text/html' },
        signal: vCtrl.signal
      });
      clearTimeout(vTimer);
      if (vr.ok) {
        const vh = await vr.text();
        const rx = /\bm="(\{[^"]+\})"/g;
        let m, c = 0;
        while ((m = rx.exec(vh)) !== null && c < 10) {
          c++;
          try {
            const meta = JSON.parse(unescapeHtmlEntities(m[1]));
            const murl = String(meta.murl || '').trim();
            const turl = String(meta.turl || '').trim();
            const purl = String(meta.purl || '').trim();
            const title = String(meta.t || '').trim();
            if ((!murl && !turl) || (murl && isBadNonHardwareImageUrl(murl))) continue;
            if (!candidateMatchesCoreSku(identity, [murl.split('/').pop() || '', title, purl]).matched) continue;
            const hiT = turl ? (turl.includes('?') ? `${turl}&w=1280` : turl) : '';
            verified.push({
              primaryUrl: murl || hiT,
              fallbackUrl: hiT,
              sourceLabel: `${vendorSite} (Resmi Üretici Görseli)`,
              title: title.slice(0, 80) || `${identity.brand} ${identity.baseModel}`,
              score: 365
            });
          } catch (e) {}
        }
      }
    } catch (e) { clearTimeout(vTimer); }
    if (brandLow !== 'cisco') return verified;
  }

  // 1. Direct Cisco.com Hardware Series & Datasheet Pages mapped to exact SKUs
  const skuUp = identity.cleanSku.toUpperCase();
  const ciscoPages = [];
  if (/^C9300/.test(skuUp)) {
    ciscoPages.push('https://www.cisco.com/c/en/us/products/switches/catalyst-9300-series-switches/index.html');
    ciscoPages.push('https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9300-series-switches/nb-06-cat9300-ser-data-sheet-cte-en.html');
  } else if (/^C9200/.test(skuUp)) {
    ciscoPages.push('https://www.cisco.com/c/en/us/products/switches/catalyst-9200-series-switches/index.html');
  } else if (/^C9500/.test(skuUp)) {
    ciscoPages.push('https://www.cisco.com/c/en/us/products/switches/catalyst-9500-series-switches/index.html');
  } else if (/^C960/.test(skuUp)) {
    ciscoPages.push('https://www.cisco.com/c/en/us/products/switches/catalyst-9600-series-switches/index.html');
  } else if (/^N9K-|^N3K-/.test(skuUp)) {
    ciscoPages.push('https://www.cisco.com/c/en/us/products/switches/nexus-9000-series-switches/index.html');
  } else if (/^FPR21|^FPR11|^FPR41|^FMC/.test(skuUp)) {
    ciscoPages.push('https://www.cisco.com/c/en/us/products/security/firewalls/index.html');
  } else if (/^C8300|^C8200|^ISR/.test(skuUp)) {
    ciscoPages.push('https://www.cisco.com/c/en/us/products/routers/catalyst-8300-series-edge-platforms/index.html');
  } else if (/^CW917|^CW916|^C91[0-3]/.test(skuUp)) {
    ciscoPages.push('https://www.cisco.com/c/en/us/products/wireless/catalyst-9100ax-access-points/index.html');
  } else if (/^C9800/.test(skuUp)) {
    ciscoPages.push('https://www.cisco.com/c/en/us/products/wireless/catalyst-9800-series-wireless-controllers/index.html');
  } else if (/^IE-/.test(skuUp)) {
    ciscoPages.push('https://www.cisco.com/c/en/us/products/switches/catalyst-ie3300-rugged-series/index.html');
  } else if (/^CP-88|^CP-78/.test(skuUp)) {
    ciscoPages.push('https://www.cisco.com/c/en/us/products/collaboration-endpoints/ip-phones/index.html');
  }

  // 2. Bing site:cisco.com direct DAM image lookup for exact SKU
  const ciscoBingQ = `site:cisco.com "${identity.cleanSku}"`;
  const bingUrl = `https://www.bing.com/images/search?q=${encodeURIComponent(ciscoBingQ)}&qft=+filterui:photo-photo&form=HDRSC2&first=1`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4500);
  try {
    const bRes = await fetch(bingUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept': 'text/html'
      },
      signal: ctrl.signal
    });
    clearTimeout(timer);
    if (bRes.ok) {
      const bHtml = await bRes.text();
      const cardRegex = /\bm="(\{[^"]+\})"/g;
      let m, cnt = 0;
      while ((m = cardRegex.exec(bHtml)) !== null && cnt < 12) {
        cnt++;
        try {
          const meta = JSON.parse(unescapeHtmlEntities(m[1]));
          const murl = String(meta.murl || '').trim();
          const turl = String(meta.turl || '').trim();
          const purl = String(meta.purl || '').trim();
          const title = String(meta.t || '').trim();
          if (!murl && !turl) continue;
          if (murl && isBadNonHardwareImageUrl(murl)) continue;
          if (!/cisco\.com/i.test(`${murl} ${purl}`)) continue;
          const check = candidateMatchesCoreSku(identity, [murl.split('/').pop() || '', title, purl]);
          if (!check.matched) continue;
          const hiResTurl = turl ? (turl.includes('?') ? `${turl}&w=1280` : turl) : '';
          verified.push({
            primaryUrl: murl || hiResTurl,
            fallbackUrl: hiResTurl,
            sourceLabel: 'cisco.com (Resmi Üretici Görseli)',
            title: title.slice(0, 80) || `Cisco ${identity.cleanSku}`,
            score: 360
          });
        } catch (e) {}
      }
    }
  } catch (e) {
    clearTimeout(timer);
  }

  // 3. Direct cisco.com DAM /c/dam/en/us/products/... hardware photo extraction
  if (!verified.length && ciscoPages.length) {
    const pCtrl = new AbortController();
    const pTimer = setTimeout(() => pCtrl.abort(), 4200);
    try {
      const cRes = await fetch(ciscoPages[0], {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0 Safari/537.36', 'Accept': 'text/html' },
        redirect: 'follow',
        signal: pCtrl.signal
      });
      clearTimeout(pTimer);
      if (cRes.ok) {
        const cHtml = await cRes.text();
        const damRegex = /(?:https:\/\/www\.cisco\.com)?\/c\/dam\/en\/us\/products\/[^"'\s<>)]+\.(?:png|jpg|jpeg|webp)/gi;
        let dm;
        while ((dm = damRegex.exec(cHtml)) !== null && verified.length < 3) {
          const fullU = dm[0].startsWith('http') ? dm[0] : `https://www.cisco.com${dm[0]}`;
          if (isBadNonHardwareImageUrl(fullU)) continue;
          const fn = fullU.split('/').pop() || '';
          if (candidateMatchesCoreSku(identity, [fn, ciscoPages[0]]).matched) {
            verified.push({
              primaryUrl: fullU,
              fallbackUrl: '',
              sourceLabel: 'cisco.com (Cisco DAM)',
              title: `Cisco ${identity.cleanSku}`,
              score: 340
            });
          }
        }
      }
    } catch (e) {
      clearTimeout(pTimer);
    }
  }
  return verified;
}

async function fetchVerifiedRouterSwitchGallery(identity) {
  const verified = [];
  const slugs = [identity.slugPrimary];
  if (identity.slugBase && identity.slugBase !== identity.slugPrimary) slugs.push(identity.slugBase);

  for (const sl of slugs) {
    if (!sl || sl.length < 4) continue;
    const pageUrl = `https://www.router-switch.com/${encodeURIComponent(sl)}.html`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4500);
    try {
      const res = await fetch(pageUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml'
        },
        redirect: 'follow',
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (!res.ok) continue;
      const html = await res.text();

      // Sayfa başlığının gerçekten aranan SKU'ya ait olduğunu doğrula (404 / yönlendirme sayfasıysa atla!)
      const titleM = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const pageTitle = titleM ? unescapeHtmlEntities(titleM[1]) : '';
      if (!candidateMatchesCoreSku(identity, [pageTitle]).matched) {
        continue;
      }

      // 1. Önce sayfadaki Schema.org JSON-LD "@type": "Product" bloğunu oku (Mega-menü kirliliğinden %100 izoledir!)
      const ldRegex = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
      let ldm;
      while ((ldm = ldRegex.exec(html)) !== null) {
        try {
          const parsed = JSON.parse(ldm[1].trim());
          const nodes = Array.isArray(parsed) ? parsed : (parsed['@graph'] ? parsed['@graph'] : [parsed]);
          for (const nd of nodes) {
            if (!nd) continue;
            const t = Array.isArray(nd['@type']) ? nd['@type'].join(',') : String(nd['@type'] || '');
            if (!/Product/i.test(t)) continue;
            const check = candidateMatchesCoreSku(identity, [nd.sku || '', nd.mpn || '', nd.name || '']);
            if (!check.matched) continue;
            const imgs = Array.isArray(nd.image) ? nd.image : (nd.image ? [nd.image] : []);
            for (const rawImg of imgs) {
              const imgUrl = typeof rawImg === 'string' ? rawImg : (rawImg?.url || '');
              if (imgUrl && !isBadNonHardwareImageUrl(imgUrl) && !verified.some(x => x.primaryUrl === imgUrl)) {
                verified.push({
                  primaryUrl: unescapeHtmlEntities(imgUrl),
                  fallbackUrl: '',
                  sourceLabel: 'router-switch.com (Resmi Katalog)',
                  title: String(nd.name || identity.cleanSku).slice(0, 80),
                  score: 320
                });
              }
            }
          }
        } catch (e) {}
      }

      // 2. Dosya adında doğrudan SKU geçen yüksek çözünürlüklü ürün görselleri (Mega-menüdeki farklı SKU'ları kesin olarak eler!)
      const mediaRegex = /https:\/\/media\.router-switch\.com\/media\/(?:mf_webp\/(?:jpg|png)\/media\/)?catalog\/product\/[^"'\s<>)]+\.(?:webp|jpg|jpeg|png)/gi;
      let mm;
      while ((mm = mediaRegex.exec(html)) !== null && verified.length < 5) {
        const u = unescapeHtmlEntities(mm[0]);
        if (isBadNonHardwareImageUrl(u) || u.includes('/thumbnail/') || u.includes('/small_image/')) continue;
        const fileNameOnly = u.split('/').pop() || '';
        const fnCheck = candidateMatchesCoreSku(identity, [fileNameOnly]);
        if (fnCheck.matched && !verified.some(x => x.primaryUrl === u)) {
          verified.push({
            primaryUrl: u,
            fallbackUrl: '',
            sourceLabel: 'router-switch.com',
            title: `${identity.brand} ${identity.cleanSku}`,
            score: 290
          });
        }
      }

      if (verified.length > 0) break;
    } catch (e) {
      clearTimeout(timer);
    }
  }
  return verified;
}

async function fetchStrictBingProductCandidates(identity) {
  const candidates = [];
  for (const q of identity.searchQueries) {
    const bingUrl = `https://www.bing.com/images/search?q=${encodeURIComponent(q)}&qft=+filterui:photo-photo&form=HDRSC2&first=1`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    try {
      const res = await fetch(bingUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml',
          'Accept-Language': 'en-US,en;q=0.9'
        },
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (!res.ok) continue;
      const html = await res.text();

      // Bing her sonuç kartında img boyutunu ve m="{...}" JSON bilgisini verir
      const cardRegex = /\bm="(\{[^"]+\})"/g;
      let match;
      let count = 0;
      while ((match = cardRegex.exec(html)) !== null && count < 22) {
        count++;
        try {
          const meta = JSON.parse(unescapeHtmlEntities(match[1]));
          const murl = String(meta.murl || '').trim();
          const turl = String(meta.turl || '').trim();
          const purl = String(meta.purl || '').trim();
          const title = String(meta.t || meta.desc || '').trim();
          if (!murl && !turl) continue;
          if (murl && isBadNonHardwareImageUrl(murl)) continue;
          if (purl && /(youtube\.com|tiktok\.com|facebook\.com|instagram\.com|pinterest\.|linkedin\.com|reddit\.com|scribd\.com|slideshare\.net|manualslib\.com)/i.test(purl)) {
            continue;
          }

          // ZORUNLU SKU ÇEKİRDEK EŞLEŞMESİ — Eşleşmeyen hiçbir görsel aday havuzuna GİREMEZ!
          const filePart = murl.split('/').pop() || '';
          const skuCheck = candidateMatchesCoreSku(identity, [filePart, title, purl]);
          if (!skuCheck.matched) continue;

          let score = skuCheck.score;
          const hayUp = `${murl} ${purl} ${title}`.toUpperCase();
          if (hayUp.includes(identity.brand.toUpperCase())) score += 25;
          if (normAlnum(filePart).includes(identity.coreTokens[0])) score += 45; // Dosya adında birebir SKU varsa ekstra güven puanı
          if (/(CISCO\.COM|ROUTER-SWITCH\.COM|CDW\.COM|INSIGHT\.COM|DELL\.COM|NVIDIA\.COM|HUAWEI\.COM|BHPHOTOVIDEO|SENETIC|ITPRICE|SERVERSUPPLY|CURVATURE|SHI\.COM|PROVANTAGE)/.test(hayUp)) {
            score += 55;
          }

          let domainLbl = 'Web Katalog';
          try { domainLbl = new URL(purl || murl).hostname.replace(/^www\./, ''); } catch (e) {}
          const hiResTurl = turl ? (turl.includes('?') ? `${turl}&w=1280` : turl) : '';

          candidates.push({
            primaryUrl: murl || hiResTurl,
            fallbackUrl: hiResTurl,
            sourceLabel: domainLbl,
            title: title.slice(0, 80) || `${identity.brand} ${identity.cleanSku}`,
            score
          });
        } catch (e) {}
      }
      if (candidates.filter(c => c.score >= 220).length >= 4) break;
    } catch (e) {
      clearTimeout(timer);
    }
  }
  return candidates.sort((a, b) => b.score - a.score);
}

async function fetchSingleBinaryImageAsDataUrl(targetUrl, timeoutMs = 4200) {
  if (!targetUrl || !isSafeExternalImageUrl(targetUrl)) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const originObj = new URL(targetUrl);
    const res = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept': 'image/webp,image/jpeg,image/png,image/*,*/*;q=0.8',
        'Referer': `${originObj.protocol}//${originObj.hostname}/`
      },
      redirect: 'follow',
      signal: ctrl.signal
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    // Çok küçük ikonları (< 3.5 KB) veya aşırı büyük dosyaları reddet
    if (arr.byteLength < 3500 || arr.byteLength > 2450000) return null;
    const bytes = new Uint8Array(arr);
    const realMime = detectBinaryImageMime(bytes);
    if (!realMime) return null;
    const b64 = bytesToBase64(bytes);
    return {
      mimeType: realMime,
      b64,
      byteSize: bytes.length,
      dataUrl: `data:${realMime};base64,${b64}`
    };
  } catch (e) {
    clearTimeout(timer);
    return null;
  }
}

async function verifyImageWithGeminiVision(apiKey, modelName, identity, imgObj) {
  if (!apiKey || !imgObj?.b64) return { accepted: true, visionChecked: false };
  const mdl = modelName || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mdl)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const prompt = [
    `Hedef Donanım: ${identity.brand} ${identity.origSku} (${identity.title || identity.cleanSku}) — Kategori: ${identity.category}.`,
    'Görev: Ekli görselin bu hedef donanım tipine uygun gerçek bir ürün fotoğrafı olup olmadığını kontrol et.',
    'Eğer görselde: insan, ofis/bina, site logosu, yazı/PDF sayfası, ağ şeması/diyagram, kargo karton kutusu VEYA tamamen farklı bir donanım türü (örneğin Güç Kaynağı ararken tam 48-port switch, IP telefon ararken router, kablo ararken sunucu) varsa valid=false ver.',
    'Sadece geçerli JSON döndür: {"valid": true, "confidence": 90}'
  ].join('\n');

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5500);
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          role: 'user',
          parts: [
            { text: prompt },
            { inlineData: { mimeType: imgObj.mimeType, data: imgObj.b64 } }
          ]
        }],
        generationConfig: { temperature: 0.0, responseMimeType: 'application/json' }
      }),
      signal: ctrl.signal
    });
    clearTimeout(timer);
    if (!res.ok) return { accepted: true, visionChecked: false };
    const data = await res.json();
    const txt = (data?.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
    if (!txt) return { accepted: true, visionChecked: false };
    const parsed = extractJsonObjectFromText(txt);
    if (parsed && parsed.valid === false) {
      return { accepted: false, visionChecked: true };
    }
    return { accepted: true, visionChecked: true };
  } catch (e) {
    clearTimeout(timer);
    return { accepted: true, visionChecked: false };
  }
}

async function discoverOriginalProductImages(env, d1, body) {
  const identity = analyzeHardwarePhotoIdentity(body.sku, body.brand, body.title, body.category);
  const maxWanted = Math.min(4, Math.max(1, Number(body.maxCandidates) || 3));

  const [ciscoHits, rsHits, bingHits, aiCfg] = await Promise.all([
    fetchOfficialCiscoComGallery(identity),
    fetchVerifiedRouterSwitchGallery(identity),
    fetchStrictBingProductCandidates(identity),
    getResolvedAiConfig(d1, env)
  ]);

  const combined = [...ciscoHits, ...rsHits, ...bingHits].sort((a, b) => b.score - a.score);
  const seenUrls = new Set();
  const uniquePool = [];
  for (const c of combined) {
    const key = (c.primaryUrl || c.fallbackUrl || '').toLowerCase();
    if (!key || seenUrls.has(key)) continue;
    seenUrls.add(key);
    uniquePool.push(c);
    if (uniquePool.length >= 8) break;
  }

  // ÖNEMLİ: Eskiden burada bulunan genel DuckDuckGo og:image yedeği KALDIRILDI!
  // Doğrulanmış SKU eşleşmesi yoksa rastgele site/blog görseli ASLA döndürülmez.

  const verifiedCandidates = [];
  const seenSizes = new Set();
  let visionChecksDone = 0;

  for (const cand of uniquePool) {
    if (verifiedCandidates.length >= maxWanted) break;
    let downloaded = await fetchSingleBinaryImageAsDataUrl(cand.primaryUrl, 4000);
    if (!downloaded && cand.fallbackUrl && cand.fallbackUrl !== cand.primaryUrl) {
      downloaded = await fetchSingleBinaryImageAsDataUrl(cand.fallbackUrl, 3600);
    }
    if (!downloaded) continue;

    const sizeSig = `${downloaded.mimeType}:${downloaded.byteSize}`;
    if (seenSizes.has(sizeSig)) continue;

    // Gemini API anahtarı tanımlıysa ilk adayları AI Vision ile görsel olarak da doğrula!
    if (aiCfg?.geminiKey && visionChecksDone < 2) {
      visionChecksDone++;
      const vCheck = await verifyImageWithGeminiVision(aiCfg.geminiKey, aiCfg.geminiModel, identity, downloaded);
      if (!vCheck.accepted) continue;
    }

    seenSizes.add(sizeSig);
    verifiedCandidates.push({
      dataUrl: downloaded.dataUrl,
      mimeType: downloaded.mimeType,
      byteSize: downloaded.byteSize,
      sourceLabel: cand.sourceLabel || 'Doğrulanmış Katalog',
      title: cand.title || `${identity.brand} ${identity.cleanSku}`,
      score: cand.score
    });
  }

  return {
    ok: verifiedCandidates.length > 0,
    analyzedSku: identity.cleanSku,
    analyzedQuery: identity.searchQueries[0] || identity.cleanSku,
    candidates: verifiedCandidates
  };
}

function sanitizeSimulatorPayloadForVisitor(payload, isAdmin) {
  if (isAdmin || !payload) return payload;
  const clean = JSON.parse(JSON.stringify(payload));
  delete clean.productHubUrl;
  delete clean.catalogIndexUrl;
  delete clean.architectureUrl;
  delete clean.datasheetUrl;
  delete clean.liveExcerpt;
  delete clean.sources;
  if (clean.sourceLabel) clean.sourceLabel = 'e-corptech Doğrulanmış Stüdyo';
  if (clean.researchSource) clean.researchSource = 'e-corptech Doğrulanmış Donanım Mimarisi';
  if (Array.isArray(clean.gallery)) {
    clean.gallery = clean.gallery.map(g => ({ ...g, sourceLabel: 'e-corptech Stüdyo' }));
  }
  return clean;
}

export async function onRequest(context) {
  const { request, env } = context;
  const method = request.method.toUpperCase();
  if (method === 'OPTIONS') return new Response(null, { status: 204 });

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
    if (subPath.startsWith('media/') && (method === 'GET' || method === 'HEAD')) {
      const secMode = (request.headers.get('Sec-Fetch-Mode') || '').toLowerCase();
      const secDest = (request.headers.get('Sec-Fetch-Dest') || '').toLowerCase();
      const secSite = (request.headers.get('Sec-Fetch-Site') || '').toLowerCase();
      const ua = request.headers.get('User-Agent') || '';
      const ref = request.headers.get('Referer') || '';

      if (
        url.searchParams.has('download') ||
        secMode === 'navigate' ||
        secDest === 'document' ||
        secDest === 'iframe' ||
        secDest === 'object' ||
        secDest === 'embed' ||
        secSite === 'cross-site' ||
        /(curl|wget|python-requests|python-urllib|aiohttp|httpx|scrapy|httrack|webcopier|teleport|postman|insomnia|go-http-client|libwww-perl|aria2|idm)/i.test(ua)
      ) {
        return new Response('403 Forbidden — Bu gorsel dosyasi korumalidir ve indirilemez.', {
          status: 403,
          headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, noimageindex' }
        });
      }

      if (ref) {
        try {
          const rh = new URL(ref).hostname.toLowerCase();
          const okHost = rh === url.hostname.toLowerCase() || rh === 'e-corptech.com' || rh.endsWith('.e-corptech.com') || rh.endsWith('.pages.dev') || rh.endsWith('.workers.dev') || rh === 'localhost' || rh === '127.0.0.1';
          if (!okHost) {
            return new Response('403 Forbidden — Hotlink Blocked', { status: 403, headers: { 'Cache-Control': 'no-store' } });
          }
        } catch (e) {}
      }

      const rawKey = decodeURIComponent(subPath.slice('media/'.length));
      const mediaKey = sanitizeMediaKey(rawKey);
      const cacheStorage = (typeof caches !== 'undefined' && caches.default) ? caches.default : null;
      const cacheReq = new Request(url.toString(), { method: 'GET' });

      if (cacheStorage) {
        const cachedResp = await cacheStorage.match(cacheReq);
        if (cachedResp) return method === 'HEAD' ? new Response(null, { status: 200, headers: cachedResp.headers }) : cachedResp;
      }

      await ensureMediaTable(d1);
      const r2 = getR2(env);
      let bytes = null;
      let mimeType = 'image/webp';

      if (r2) {
        const obj = await r2.get(`products/${mediaKey}`);
        if (obj) {
          mimeType = obj.httpMetadata?.contentType || 'image/webp';
          bytes = new Uint8Array(await obj.arrayBuffer());
        }
      }

      if (!bytes) {
        const row = await d1.prepare(`SELECT mime_type, data_b64 FROM product_media WHERE media_key = ?`).bind(mediaKey).first();
        if (row && row.data_b64 && row.data_b64 !== '__R2__') {
          mimeType = row.mime_type || 'image/webp';
          bytes = base64ToBytes(row.data_b64);
        }
      }

      if (!bytes) {
        return new Response('Media not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
      }

      const respHeaders = {
        'Content-Type': mimeType,
        'Content-Disposition': 'inline',
        'Cache-Control': url.searchParams.has('v') ? 'public, max-age=31536000, immutable' : 'public, max-age=86400',
        'X-Content-Type-Options': 'nosniff',
        'Cross-Origin-Resource-Policy': 'same-origin',
        'X-Robots-Tag': 'noimageindex, noarchive, nosnippet',
        'Access-Control-Allow-Origin': url.origin
      };
      if (mimeType === 'image/svg+xml') {
        respHeaders['Content-Security-Policy'] = "default-src 'none'; style-src 'unsafe-inline'";
      }

      const fullResp = new Response(bytes, { status: 200, headers: respHeaders });
      if (cacheStorage && url.searchParams.has('v')) {
        const putPromise = cacheStorage.put(cacheReq, fullResp.clone());
        if (context && typeof context.waitUntil === 'function') context.waitUntil(putPromise);
      }
      return method === 'HEAD' ? new Response(null, { status: 200, headers: respHeaders }) : fullResp;
    }

    if (subPath === 'health' && method === 'GET') {
      const ver = await getStateVersion(d1);
      return jsonResp({ ok: true, d1Bound: true, version: ver });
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
      const state = await buildScopedState(d1, role, dealerRow, isDemoQuickLoginAllowed(env));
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
      const u = String(body.username || '').trim().toLowerCase().slice(0, 64);
      const p = String(body.password || '').slice(0, 256);
      const loginNow = Date.now();
      const lockKey = `dealer_lock:${u}`;
      const loginLock = await getKvJson(d1, lockKey, { fails: 0, until: 0 });
      if (Number(loginLock.until) > loginNow) {
        return jsonResp({ ok: false, d1Bound: true, error: `Çok fazla hatalı deneme. Giriş ${Math.ceil((Number(loginLock.until) - loginNow) / 60000)} dakika sonra açılacak.` }, 429);
      }
      const allDealers = await d1.prepare(`SELECT id, username, tier, active, pass_hash, payload FROM dealers`).all();
      const row = (allDealers.results || []).find(r => {
        if (String(r.username).toLowerCase() === u) return true;
        try { return String(JSON.parse(r.payload || '{}').email || '').toLowerCase() === u; } catch (e) { return false; }
      });
      if (!row) {
        await registerDealerLoginFailure(d1, lockKey, loginLock, loginNow);
        return jsonResp({ ok: false, d1Bound: true, error: 'Bayi kullanıcı adı veya parola hatalı.' }, 401);
      }
      if (Number(row.active) === 0) {
        let approvalStatus = '';
        try { approvalStatus = JSON.parse(row.payload || '{}').approvalStatus || ''; } catch (e) {}
        if (approvalStatus === 'pending') {
          return jsonResp({ ok: false, d1Bound: true, error: 'Bayi başvurunuz henüz yönetici onayında bekliyor. Onaylandıktan sonra giriş yapabilirsiniz.' }, 403);
        }
        if (approvalStatus === 'rejected') {
          return jsonResp({ ok: false, d1Bound: true, error: 'Bayi başvurunuz reddedilmiştir. Detaylı bilgi için kurumsal satış masamızla iletişime geçebilirsiniz.' }, 403);
        }
        return jsonResp({ ok: false, d1Bound: true, error: 'Bu bayi hesabı pasif durumdadır.' }, 403);
      }
      if (!timingSafeEqualStr(await hashDealerPassword(p), String(row.pass_hash || ''))) {
        await registerDealerLoginFailure(d1, lockKey, loginLock, loginNow);
        return jsonResp({ ok: false, d1Bound: true, error: 'Bayi kullanıcı adı veya parola hatalı.' }, 401);
      }
      await setKvValue(d1, lockKey, JSON.stringify({ fails: 0, until: 0 }));
      const now = Date.now(), dealerToken = generateTokenHex();
      await d1.batch([
        d1.prepare(`DELETE FROM dealer_sessions WHERE expires_at <= ?`).bind(now),
        d1.prepare(`INSERT INTO dealer_sessions (token, dealer_id, created_at, expires_at) VALUES (?, ?, ?, ?)`).bind(dealerToken, String(row.id), now, now + DEALER_MAX_SESSION_MS)
      ]);
      const scoped = await buildScopedState(d1, 'dealer', row);
      return jsonResp({ ok: true, d1Bound: true, dealerToken, dealer: scoped.dealers[0], state: scoped, version: await getStateVersion(d1) });
    }

    if (subPath === 'dealer/quick-login' && method === 'POST') {
      if (!isDemoQuickLoginAllowed(env)) return jsonResp({ ok: false, d1Bound: true, error: 'Demo hızlı giriş özelliği kapalıdır.' }, 403);
      const settings = await getKvJson(d1, 'settings', INITIAL_SEED_DB.settings);
      if (settings.showDemoQuickLogin === false) return jsonResp({ ok: false, d1Bound: true, error: 'Demo hızlı giriş özelliği kapalıdır.' }, 403);
      const body = await request.json();
      const key = String(body.keyOrId || '').trim().toLowerCase().slice(0, 64);
      if (!DEMO_DEALER_IDS.includes(key)) return jsonResp({ ok: false, d1Bound: true, error: 'Demo bayi hesabı bulunamadı veya pasif.' }, 404);
      const row = await d1.prepare(`SELECT id, username, tier, active, pass_hash, payload FROM dealers WHERE LOWER(id) = ? OR LOWER(username) = ?`).bind(key, key).first();
      if (!row || Number(row.active) === 0 || !DEMO_DEALER_IDS.includes(String(row.id))) return jsonResp({ ok: false, d1Bound: true, error: 'Demo bayi hesabı bulunamadı veya pasif.' }, 404);
      const now = Date.now(), dealerToken = generateTokenHex();
      await d1.prepare(`INSERT INTO dealer_sessions (token, dealer_id, created_at, expires_at) VALUES (?, ?, ?, ?)`).bind(dealerToken, String(row.id), now, now + DEALER_MAX_SESSION_MS).run();
      const scoped = await buildScopedState(d1, 'dealer', row, isDemoQuickLoginAllowed(env));
      return jsonResp({ ok: true, d1Bound: true, dealerToken, dealer: scoped.dealers[0], state: scoped, version: await getStateVersion(d1) });
    }

    if (subPath === 'dealer/register' && method === 'POST') {
      const body = await request.json();
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '').slice(0, 200);
      const company = String(body.company || '').trim().slice(0, 160);
      const taxOffice = String(body.taxOffice || '').trim().slice(0, 80);
      const taxNumber = String(body.taxNumber || '').replace(/\s+/g, '').slice(0, 11);
      const vkn = (taxOffice && taxNumber)
        ? `${taxOffice}${/v\.?d\.?|vergi/i.test(taxOffice) ? '' : ' V.D.'} / ${taxNumber}`
        : String(body.vkn || '').trim().slice(0, 120);
      const contact = String(body.contact || '').trim().slice(0, 120);
      const email = String(body.email || '').trim().slice(0, 160);
      const phone = String(body.phone || '').trim().slice(0, 40);
      const address = String(body.address || '').trim().slice(0, 300);
      const rawConsents = body.consents || {};

      if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Kullanıcı adı 3-32 karakter olmalı ve yalnızca harf, rakam, nokta, tire veya alt çizgi içermelidir.' }, 400);
      }
      if (password.length < 6 || !company || !taxOffice || !/^\d{10,11}$/.test(taxNumber) || !contact || !email || !phone || !address) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Lütfen resmi firma ünvanı, vergi dairesi, 10/11 haneli vergi numarası, yetkili, e-posta, telefon, adres ve en az 6 karakterli parola alanlarını eksiksiz doldurun.' }, 400);
      }
      if (!rawConsents.terms || !rawConsents.kvkk) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Kayıt için Kullanım Koşulları ve 6698 sayılı KVKK Aydınlatma Metni onayları zorunludur.' }, 400);
      }
      const existing = await d1.prepare(`SELECT id FROM dealers WHERE LOWER(username) = ?`).bind(username).first();
      if (existing) return jsonResp({ ok: false, d1Bound: true, error: 'Bu kullanıcı adı zaten kayıtlı.' }, 409);

      const now = Date.now(), dealerId = 'd' + now, passHash = await hashDealerPassword(password);
      const appliedAt = new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toTimeString().slice(0, 5);
      const consents = {
        terms: true,
        kvkk: true,
        email: Boolean(rawConsents.email),
        phone: Boolean(rawConsents.phone),
        whatsapp: Boolean(rawConsents.whatsapp),
        consentedAt: appliedAt
      };
      const dealerPayload = {
        id: dealerId,
        username,
        company,
        taxOffice,
        taxNumber,
        vkn,
        contact,
        email,
        phone,
        address,
        consents,
        tier: 'standard',
        active: false,
        approvalStatus: 'pending',
        appliedAt
      };
      const notifPayload = {
        id: now,
        icon: 'user-check',
        color: 'text-amber-400',
        title: `Onay Bekleyen Bayi Başvurusu: ${company}`,
        desc: `${vkn} · Yetkili: ${contact} · ${phone}`,
        time: 'Az önce',
        tab: 'settings'
      };
      await d1.batch([
        d1.prepare(`INSERT INTO dealers (id, username, tier, active, pass_hash, sort_idx, payload, updated_at) VALUES (?, ?, 'standard', 0, ?, 0, ?, ?)`).bind(dealerId, username, passHash, JSON.stringify(dealerPayload), now),
        d1.prepare(`INSERT INTO notifications (id, created_at, sort_idx, payload) VALUES (?, ?, 0, ?)`).bind(now, now, JSON.stringify(notifPayload)),
        d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES ('state_version', ?, ?)`).bind(String(now), now)
      ]);
      return jsonResp({
        ok: true,
        d1Bound: true,
        pendingApproval: true,
        dealer: dealerPayload,
        message: 'Kurumsal bayi başvurunuz alındı ve yönetici onayına gönderildi. Onaylandıktan sonra giriş yapabilirsiniz.',
        version: now
      });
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
      const prevD = parseDealerRow(dRow, false);
      const nextTaxOffice = body.taxOffice !== undefined ? String(body.taxOffice || '').trim() : (prevD.taxOffice || '');
      const nextTaxNum = body.taxNumber !== undefined ? String(body.taxNumber || '').replace(/\s+/g, '') : (prevD.taxNumber || '');
      const nextVkn = (nextTaxOffice && nextTaxNum)
        ? `${nextTaxOffice}${/v\.?d\.?|vergi/i.test(nextTaxOffice) ? '' : ' V.D.'} / ${nextTaxNum}`
        : String(body.vkn || prevD.vkn || '').trim();
      const nextConsents = body.consents ? { ...(prevD.consents || {}), ...body.consents, terms: true, kvkk: true } : (prevD.consents || { terms: true, kvkk: true });
      const updatedDealer = {
        ...prevD,
        username: newUsername,
        company: String(body.company || '').trim() || 'Kurumsal Bayi',
        taxOffice: nextTaxOffice,
        taxNumber: nextTaxNum,
        vkn: nextVkn,
        contact: String(body.contact || '').trim(),
        email: String(body.email || '').trim(),
        phone: String(body.phone || '').trim(),
        address: String(body.address || '').trim(),
        consents: nextConsents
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
      const ordId = String(ord.id).trim();
      if (!/^[A-Za-z0-9._-]{3,64}$/.test(ordId) || ord.items.length > 200) return jsonResp({ ok: false, d1Bound: true, error: 'Geçersiz sipariş verisi.' }, 400);
      ord.id = ordId;
      const isAdminOrd = await verifyAdminSession(d1, request);
      const dRow = await verifyDealerSession(d1, request);
      if (dRow) {
        ord.dealerId = String(dRow.id);
      } else if (!isAdminOrd) {
        delete ord.dealerId;
      }
      const existingOrd = await d1.prepare(`SELECT id FROM orders WHERE id = ?`).bind(ordId).first();
      if (existingOrd) return jsonResp({ ok: false, d1Bound: true, error: 'Bu sipariş numarası zaten kullanılıyor.' }, 409);
      if (!isAdminOrd) {
        ord.status = String(ord.status || '') === 'Havale/EFT Bekleniyor' ? 'Havale/EFT Bekleniyor' : 'Teklif İnceleniyor';
      }
      const now = Date.now();
      const stmts = [
        d1.prepare(`INSERT OR REPLACE INTO orders (id, dealer_id, company, status, created_at, sort_idx, payload) VALUES (?, ?, ?, ?, ?, 0, ?)`)
          .bind(ordId, ord.dealerId ? String(ord.dealerId) : null, String(ord.company || 'Kurumsal').slice(0, 200), String(ord.status || 'Teklif İnceleniyor'), now, JSON.stringify(ord))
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
      const reqId = String(reqItem.id).trim();
      if (!/^[A-Za-z0-9._-]{3,64}$/.test(reqId)) return jsonResp({ ok: false, d1Bound: true, error: 'Geçersiz talep verisi.' }, 400);
      reqItem.id = reqId;
      const existingReq = await d1.prepare(`SELECT id FROM ai_requests WHERE id = ?`).bind(reqId).first();
      if (existingReq) return jsonResp({ ok: false, d1Bound: true, error: 'Bu talep numarası zaten kullanılıyor.' }, 409);
      const dRow = await verifyDealerSession(d1, request);
      if (dRow) reqItem.dealerId = String(dRow.id);
      else delete reqItem.dealerId;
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
      const isAdminRate = await verifyAdminSession(d1, request);
      const settings = await getKvJson(d1, 'settings', INITIAL_SEED_DB.settings);
      const res = await maybeSyncEdgeRates(d1, settings, isAdminRate);
      const version = res.version || (await getStateVersion(d1));
      return jsonResp({ ok: true, d1Bound: true, updated: res.updated, settings: sanitizePublicSettings(res.settings, isDemoQuickLoginAllowed(env)), version });
    }

    if (subPath === 'admin/ai-status' && method === 'GET') {
      if (!(await verifyAdminSession(d1, request))) {
        return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED' }, 401);
      }
      const cfg = await getResolvedAiConfig(d1, env);
      return jsonResp({
        ok: true,
        d1Bound: true,
        geminiConfigured: Boolean(cfg.geminiKey),
        geminiKeySource: cfg.geminiKeySource,
        geminiKeyHint: cfg.geminiKeyHint,
        geminiModel: cfg.geminiModel,
        builtInD1EngineReady: true,
        githubConfigured: Boolean(cfg.githubToken),
        githubTokenSource: cfg.githubTokenSource,
        githubTokenHint: cfg.githubTokenHint,
        githubRepo: cfg.githubRepo,
        githubBranch: cfg.githubBranch,
        githubRootPath: cfg.githubRootPath,
        editableFiles: ALLOWED_GITHUB_EDIT_FILES
      });
    }

    if (subPath === 'admin/ai-config' && method === 'POST') {
      if (!(await verifyAdminSession(d1, request))) {
        return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED' }, 401);
      }
      const body = await request.json();
      const stored = await getKvJson(d1, 'ai_secrets', {});

      if (body.clearGeminiKey) delete stored.geminiKey;
      else if (typeof body.geminiKey === 'string' && body.geminiKey.trim().length > 10) {
        stored.geminiKey = body.geminiKey.trim();
      }

      if (typeof body.geminiModel === 'string' && body.geminiModel.trim()) {
        stored.geminiModel = body.geminiModel.trim();
      }

      if (body.clearGithubToken) delete stored.githubToken;
      else if (typeof body.githubToken === 'string' && body.githubToken.trim().length > 10) {
        stored.githubToken = body.githubToken.trim();
      }

      if (typeof body.githubRepo === 'string' && body.githubRepo.trim()) {
        stored.githubRepo = sanitizeGithubRepoSlug(body.githubRepo);
      }
      if (typeof body.githubBranch === 'string' && body.githubBranch.trim()) {
        stored.githubBranch = body.githubBranch.trim();
      }
      if (typeof body.githubRootPath === 'string') {
        stored.githubRootPath = body.githubRootPath.trim().replace(/^\/+|\/+$/g, '');
      }

      await setKvValue(d1, 'ai_secrets', JSON.stringify(stored));
      const cfg = await getResolvedAiConfig(d1, env);

      // Optional live ping test if requested
      const testReport = { geminiOk: null, geminiMsg: '', githubOk: null, githubMsg: '' };
      if (body.runTest) {
        if (cfg.geminiKey) {
          const gTest = await callGeminiJson(
            cfg.geminiKey,
            cfg.geminiModel,
            'Yalnızca {"status":"ok"} JSON döndür.',
            'Bağlantı testi'
          );
          testReport.geminiOk = gTest.ok;
          testReport.geminiMsg = gTest.ok ? `Gemini aktif (${gTest.model})` : gTest.error;
        } else {
          testReport.geminiOk = false;
          testReport.geminiMsg = 'Gemini anahtarı girilmedi (D1 için Yerleşik Türkçe Komut Motoru aktif).';
        }

        if (cfg.githubToken) {
          const ghProbe = await fetchGithubFile(cfg, 'index.html');
          testReport.githubOk = ghProbe.ok;
          testReport.githubMsg = ghProbe.ok
            ? `GitHub depo erişimi doğrulandı (${cfg.githubRepo} -> ${ghProbe.fullPath})`
            : ghProbe.error;
        }
      }

      return jsonResp({
        ok: true,
        d1Bound: true,
        geminiConfigured: Boolean(cfg.geminiKey),
        geminiKeySource: cfg.geminiKeySource,
        geminiKeyHint: cfg.geminiKeyHint,
        geminiModel: cfg.geminiModel,
        githubConfigured: Boolean(cfg.githubToken),
        githubTokenSource: cfg.githubTokenSource,
        githubTokenHint: cfg.githubTokenHint,
        githubRepo: cfg.githubRepo,
        githubBranch: cfg.githubBranch,
        githubRootPath: cfg.githubRootPath,
        testReport
      });
    }

    if (subPath === 'admin/ai-command' && method === 'POST') {
      if (!(await verifyAdminSession(d1, request))) {
        return jsonResp({
          ok: false,
          d1Bound: true,
          error: 'UNAUTHORIZED',
          message: 'Bulut yönetici oturum anahtarınız eksik veya süresi doldu. Lütfen sağ alttan çıkış yapıp panele tekrar giriş yapın.'
        }, 401);
      }
      const cfg = await getResolvedAiConfig(d1, env);
      const body = await request.json();
      const prompt = String(body.prompt || '').trim();
      const mode = body.mode === 'github' ? 'github' : 'd1';
      if (!prompt) return jsonResp({ ok: false, d1Bound: true, error: 'Lütfen bir komut yazın.' }, 400);

      if (mode === 'd1') {
        const liveState = await buildScopedState(d1, 'admin', null);

        // 1. Eğer Gemini API anahtarı varsa önce Gemini ile dene; hata/kota durumunda yerleşik Türkçe motora otomatik düş!
        if (cfg.geminiKey) {
          const snapshot = buildD1SnapshotForAi(liveState);
          const sysPrompt = [
            'Sen e-corptech B2B Bayi Portalı Yönetim Komuta Merkezinin resmi Gemini AI asistanısın.',
            'Yalnızca geçerli bir JSON nesnesi döndür: {"reply":"Türkçe net açıklama","actions":[...]}',
            'Desteklenen action şemaları:',
            '- {"type":"bulk_gpl_discount","brand":"Cisco|Huawei|NVIDIA|Dell|ALL","category":"Switch|Server|AP|SFP|DAC Kablo|Router|Güvenlik|Aksesuar|ALL","condition":"all|new_only|rf_only","discountPct":65,"rounding":"int|five|ten|cent"}',
            '- {"type":"bulk_price_pct","brand":"Cisco|ALL","category":"Switch|ALL","condition":"all|new_only|rf_only","pct":5,"rounding":"int"}',
            '- {"type":"update_product","sku":"C9300-48P-A","priceUSD":4500,"listPriceUSD":15376.8,"stock":30,"stockDelta":0,"active":true,"title":"","spec":""}',
            '- {"type":"add_product","sku":"...","brand":"Cisco","category":"Switch","title":"...","priceUSD":1000,"listPriceUSD":2500,"stock":10,"spec":"..."}',
            '- {"type":"link_config","targetSku":"C9300-48P-A","accessorySku":"PWR-C1-715WAC-P=","group":"Yedek Güç (PSU)|Stack Kit|Optik Modül (SFP/QSFP)|Uplink / Ağ Kartı|DAC / Kablo","required":true,"defaultQty":1,"note":"..."}',
            '- {"type":"update_tiers","standard":3,"gold":10,"integrator":16}',
            '- {"type":"update_rates","rateMode":"auto|manual","rateBufferPct":1.5,"effectiveUSD":52.0,"effectiveEUR":56.0}',
            '- {"type":"add_dealer","username":"firma1","password":"...","company":"...","vkn":"...","contact":"...","tier":"standard|gold|integrator"}',
            '- {"type":"update_dealer","username":"netas","tier":"integrator","active":true}',
            '- {"type":"update_order_status","orderId":"ECP-2026-8942","status":"Proforma Onaylandı|Havale/EFT Bekleniyor|Sevkiyatta / Kargoda|Teslim Edildi"}',
            '- {"type":"update_settings","bankName":"...","ibanUSD":"...","ibanTRY":"...","salesWhatsapp":"905531767427","salesEmail":"...","companyLegal":"...","companyTax":"...","companyAddress":"..."}',
            'Soru/analiz isteniyorsa actions dizisini [] boş bırakıp cevabı reply içine yaz.'
          ].join('\n');

          const userMsg = `CANLI D1 VERİTABANI ÖZETİ:\n${JSON.stringify(snapshot)}\n\nYÖNETİCİ KOMUTU:\n${prompt}`;
          const aiRes = await callGeminiJson(cfg.geminiKey, cfg.geminiModel, sysPrompt, userMsg);
          if (aiRes.ok) {
            return jsonResp({
              ok: true,
              d1Bound: true,
              mode: 'd1',
              model: aiRes.model,
              reply: String(aiRes.data?.reply || 'İşlem planı hazırlandı.'),
              actions: Array.isArray(aiRes.data?.actions) ? aiRes.data.actions : []
            });
          }
          // Gemini hata verirse yerleşik Türkçe motora düş ve uyarı notu ekle
          const fb = runBuiltInTurkishD1Engine(prompt, liveState);
          return jsonResp({
            ok: true,
            d1Bound: true,
            mode: 'd1',
            model: 'Yerleşik B2B Komut Motoru (Gemini Yedeği)',
            reply: `${fb.reply}\n\n(Not: Gemini API yanıt vermediği için yerleşik motor kullanıldı: ${aiRes.error})`,
            actions: fb.actions
          });
        }

        // 2. Gemini API Anahtarı henüz girilmemişse doğrudan Yerleşik Türkçe B2B Komut Motoru ile çalıştır!
        const builtIn = runBuiltInTurkishD1Engine(prompt, liveState);
        return jsonResp({
          ok: true,
          d1Bound: true,
          mode: 'd1',
          model: 'Yerleşik Türkçe B2B Komut Motoru',
          reply: builtIn.reply,
          actions: builtIn.actions
        });
      }

      // GITHUB APPROVED REVISION MODE
      if (!cfg.githubToken) {
        return jsonResp({
          ok: false,
          d1Bound: true,
          error: 'GITHUB_TOKEN_MISSING',
          message: 'GitHub kod/metin revizyonu için sol taraftaki "API Anahtarları & GitHub Bağlantısı" kutusuna GitHub Personal Access Token (Contents: Read & Write yetkili) girip kaydedin.'
        }, 400);
      }

      const targetFile = String(body.targetFile || 'index.html').trim();
      if (!ALLOWED_GITHUB_EDIT_FILES.includes(targetFile)) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Bu dosya güvenlik politikası gereği düzenlenemez.' }, 400);
      }

      const ghFile = await fetchGithubFile(cfg, targetFile);
      if (!ghFile.ok) {
        return jsonResp({
          ok: false,
          d1Bound: true,
          error: 'GITHUB_READ_ERROR',
          message: `GitHub dosyası okunamadı (${ghFile.fullPath}): ${ghFile.error}`
        }, 502);
      }

      // Doğrudan "X -> Y" şeklinde manuel metin değiştirme kalıbı destekle (Gemini anahtarı olmasa bile çalışır!)
      const arrowMatch = prompt.match(/["“']([^"”']+)["”']\s*(?:->|=>|yerine|yazısını|metnini)\s*["“']([^"”']+)["”']/i);
      if (!cfg.geminiKey) {
        if (arrowMatch) {
          const findTxt = arrowMatch[1];
          const repTxt = arrowMatch[2];
          const testPatch = applySmartSinglePatch(ghFile.content, findTxt, repTxt);
          if (testPatch.ok) {
            return jsonResp({
              ok: true,
              d1Bound: true,
              mode: 'github',
              model: 'Doğrudan Metin Eşleştirici',
              targetFile,
              fullPath: ghFile.fullPath,
              reply: `"${findTxt}" ifadesi "${repTxt}" ile değiştirilmek üzere doğrulandı.`,
              commitMessage: `Panel revizyonu: ${targetFile}`,
              patches: [{ find: findTxt, replace: repTxt, reason: 'Doğrudan metin değişimi' }],
              rejectedCount: 0
            });
          }
        }
        return jsonResp({
          ok: false,
          d1Bound: true,
          error: 'GEMINI_KEY_MISSING',
          message: 'Serbest doğal dille GitHub kod revizyonu üretmek için sol taraftaki "API Anahtarları & GitHub Bağlantısı" kutusuna ücretsiz Gemini API Anahtarınızı kaydedin (veya tırnak içinde "Eski Metin" -> "Yeni Metin" şeklinde yazın).'
        }, 400);
      }

      const ctx = extractFocusedFileContext(ghFile.content, prompt, 46000);
      const ghSysPrompt = [
        'Sen kıdemli bir web mühendisisin. Kullanıcının isteğine göre verilen hedef dosyada küçük, güvenli arama-değiştirme (find/replace) yamaları üreteceksin.',
        'Yalnızca geçerli JSON döndür:',
        '{',
        '  "reply": "Yapılacak değişikliğin Türkçe kısa özeti",',
        '  "commitMessage": "Kısa commit mesajı",',
        '  "patches": [ { "find": "dosyada geçen mevcut kod satırı/bloğu", "replace": "yeni kod satırı/bloğu", "reason": "neden" } ]',
        '}',
        'KURAL: "find" alanı verilen dosya içeriğinde tekil (unique) bir bloğu hedeflemelidir (2-6 satırlık bağlam kullan).'
      ].join('\n');

      const ghUserMsg = `HEDEF DOSYA: ${ghFile.fullPath}\nDOSYA İÇERİĞİ${ctx.truncated ? ' (İlgili Bölümler)' : ''}:\n${ctx.excerpt}\n\nYÖNETİCİ REVİZYON İSTEĞİ:\n${prompt}`;
      const aiRes = await callGeminiJson(cfg.geminiKey, cfg.geminiModel, ghSysPrompt, ghUserMsg);
      if (!aiRes.ok) {
        return jsonResp({ ok: false, d1Bound: true, error: 'GEMINI_ERROR', message: aiRes.error }, 502);
      }

      const rawPatches = Array.isArray(aiRes.data?.patches) ? aiRes.data.patches : [];
      const verifiedPatches = [];
      let simContent = ghFile.content;
      for (const pt of rawPatches) {
        if (!pt || !pt.find || typeof pt.replace !== 'string') continue;
        const attempt = applySmartSinglePatch(simContent, pt.find, pt.replace);
        if (attempt.ok) {
          simContent = attempt.content;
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
        return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED', message: 'Bulut yönetici oturumunuz sona erdi. Lütfen tekrar giriş yapın.' }, 401);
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
      const cfg = await getResolvedAiConfig(d1, env);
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
        const attempt = applySmartSinglePatch(updatedContent, pt.find, pt.replace);
        if (attempt.ok) {
          updatedContent = attempt.content;
          applied++;
        }
      }
      if (applied === 0) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Yama güncel dosyayla eşleşmedi (dosya yakın zamanda değişmiş olabilir). Lütfen komutu yeniden hazırlayın.' }, 409);
      }

      const commitRes = await commitGithubFile(cfg, ghFile.fullPath, ghFile.sha, updatedContent, commitMessage);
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

    if (subPath === 'admin/media/stats' && method === 'GET') {
      if (!(await verifyAdminSession(d1, request))) {
        return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED' }, 401);
      }
      await ensureMediaTable(d1);
      const r2 = getR2(env);
      const st = await d1.prepare(`SELECT COUNT(*) AS cnt, COALESCE(SUM(byte_size), 0) AS total_bytes FROM product_media`).first();
      return jsonResp({
        ok: true,
        d1Bound: true,
        r2Bound: Boolean(r2),
        storageLabel: r2 ? 'Cloudflare R2 Object Storage + Edge CDN' : 'Cloudflare D1 Kalıcı Medya + Edge CDN',
        count: Number(st?.cnt) || 0,
        totalBytes: Number(st?.total_bytes) || 0
      });
    }

    if (subPath === 'admin/media/upload' && method === 'POST') {
      if (!(await verifyAdminSession(d1, request))) {
        return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED' }, 401);
      }
      const body = await request.json();
      const parsed = parseDataUrlImage(body.dataUrl);
      if (!parsed) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Geçersiz veya çok büyük görsel verisi (Maksimum 2 MB WebP/PNG/JPG).' }, 400);
      }
      const sku = String(body.sku || '').trim().toUpperCase();
      const prefix = body.prefix ? String(body.prefix).trim().toLowerCase() + '-' : '';
      const baseName = body.mediaKey || `${prefix}${sku || ('img-' + Date.now())}.${parsed.ext}`;
      const r2 = getR2(env);
      const saved = await storePermanentMediaItem(d1, r2, baseName, sku, parsed.mimeType, parsed.b64, parsed.byteSize);
      return jsonResp({ ok: true, d1Bound: true, ...saved });
    }

    if (subPath === 'admin/media/upload-batch' && method === 'POST') {
      if (!(await verifyAdminSession(d1, request))) {
        return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED' }, 401);
      }
      const body = await request.json();
      const items = Array.isArray(body.items) ? body.items.slice(0, 15) : [];
      if (!items.length) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Yüklenecek görsel paketi boş.' }, 400);
      }
      const r2 = getR2(env);
      const savedList = [];
      for (const it of items) {
        const parsed = parseDataUrlImage(it?.dataUrl);
        if (!parsed) continue;
        const sku = String(it.sku || '').trim().toUpperCase();
        const prefix = it.prefix ? String(it.prefix).trim().toLowerCase() + '-' : '';
        const baseName = it.mediaKey || `${prefix}${sku || ('img-' + Date.now())}.${parsed.ext}`;
        const saved = await storePermanentMediaItem(d1, r2, baseName, sku, parsed.mimeType, parsed.b64, parsed.byteSize);
        savedList.push({ sku, clientKey: it.clientKey || sku, ...saved });
      }
      return jsonResp({ ok: true, d1Bound: true, items: savedList });
    }

    if (subPath === 'admin/media/import-url' && method === 'POST') {
      if (!(await verifyAdminSession(d1, request))) {
        return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED' }, 401);
      }
      const body = await request.json();
      const sourceUrl = String(body.sourceUrl || '').trim();
      const sku = String(body.sku || '').trim().toUpperCase();
      if (!isSafeExternalImageUrl(sourceUrl)) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Lütfen geçerli bir https:// görsel bağlantısı girin.' }, 400);
      }

      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 9000);
      try {
        const extRes = await fetch(sourceUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; EnterpriseCorpMediaBot/1.0; +https://e-corptech.com)',
            'Accept': 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8'
          },
          redirect: 'follow',
          signal: ctrl.signal
        });
        clearTimeout(timer);
        if (!extRes.ok) {
          return jsonResp({ ok: false, d1Bound: true, error: `Karşı sunucu görseli vermedi (HTTP ${extRes.status}). Görseli kopyalayıp Ctrl+V ile yapıştırabilirsiniz.` }, 502);
        }
        const rawCt = (extRes.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
        const mimeType = rawCt === 'image/jpg' ? 'image/jpeg' : rawCt;
        if (!ALLOWED_MEDIA_MIMES[mimeType]) {
          return jsonResp({ ok: false, d1Bound: true, error: `Desteklenmeyen dosya türü (${rawCt || 'bilinmiyor'}). Lütfen JPG, PNG veya WebP resmi kullanın.` }, 415);
        }
        const arrBuf = await extRes.arrayBuffer();
        if (arrBuf.byteLength <= 0 || arrBuf.byteLength > 2500000) {
          return jsonResp({ ok: false, d1Bound: true, error: 'Görsel boyutu 2.5 MB sınırını aşıyor. Lütfen resmi kopyalayıp Ctrl+V ile yapıştırın (otomatik sıkıştırılır).' }, 413);
        }
        const bytes = new Uint8Array(arrBuf);
        const b64 = bytesToBase64(bytes);
        const ext = ALLOWED_MEDIA_MIMES[mimeType];
        const prefix = body.prefix ? String(body.prefix).trim().toLowerCase() + '-' : 'photo-';
        const baseName = body.mediaKey || `${prefix}${sku || ('url-' + Date.now())}.${ext}`;
        const r2 = getR2(env);
        const saved = await storePermanentMediaItem(d1, r2, baseName, sku, mimeType, b64, bytes.length);
        return jsonResp({ ok: true, d1Bound: true, ...saved });
      } catch (e) {
        clearTimeout(timer);
        return jsonResp({ ok: false, d1Bound: true, error: 'Dış bağlantıdan görsel indirilemedi. Resmi sağ tıklayıp Kopyala diyerek Ctrl+V ile doğrudan yapıştırabilirsiniz.' }, 502);
      }
    }

    if (subPath === 'admin/media/auto-discover' && method === 'POST') {
      if (!(await verifyAdminSession(d1, request))) {
        return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED' }, 401);
      }
      const body = await request.json();
      if (!body || !String(body.sku || '').trim()) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Görsel analizi için SKU gereklidir.' }, 400);
      }
      const result = await discoverOriginalProductImages(env, d1, body);
      if (!result.ok || !result.candidates.length) {
        return jsonResp({
          ok: false,
          d1Bound: true,
          analyzedSku: result.analyzedSku,
          error: `${result.analyzedSku} için doğrulanmış orijinal fotoğraf bulunamadı. Ctrl+V ile yapıştırabilir veya Teknik Çizim kullanabilirsiniz.`
        }, 404);
      }
      return jsonResp({
        ok: true,
        d1Bound: true,
        analyzedSku: result.analyzedSku,
        analyzedQuery: result.analyzedQuery,
        candidates: result.candidates
      });
    }

    if (subPath === 'simulator/cisco-sync' && method === 'GET') {
      const rawSku = safeSkuInput(url.searchParams.get('sku'));
      if (!rawSku) return jsonResp({ ok: false, d1Bound: true, error: 'Geçerli bir SKU kodu gerekli.' }, 400);
      const isAdminSim = await verifyAdminSession(d1, request);
      const customCollateralUrl = isAdminSim ? String(url.searchParams.get('collateralUrl') || '').trim() : '';
      const forceRefresh = isAdminSim && (url.searchParams.get('refresh') === '1' || Boolean(customCollateralUrl));

      const cacheKey = `ciscosync_v38:${rawSku}`;
      if (!forceRefresh) {
        const cached = await getKvJson(d1, cacheKey, null);
        if (cached && cached.sku) {
          return jsonResp({ ok: true, d1Bound: true, cached: true, isAdmin: isAdminSim, ...sanitizeSimulatorPayloadForVisitor(cached, isAdminSim) });
        }
      }

      const invRow = await d1.prepare(`SELECT payload, stock, price_usd FROM inventory WHERE UPPER(sku) = ?`).bind(rawSku).first();
      let invProd = null;
      if (invRow && invRow.payload) {
        try { invProd = JSON.parse(invRow.payload); } catch (e) {}
      }

      const ciscoMap = resolveCiscoOfficialCollateralMap(rawSku);
      const pagesToScrape = [];
      if (customCollateralUrl && /^https:\/\/(?:www\.)?cisco\.com\//i.test(customCollateralUrl)) {
        pagesToScrape.push(customCollateralUrl);
      }
      if (ciscoMap.architectureUrl && !pagesToScrape.includes(ciscoMap.architectureUrl)) pagesToScrape.push(ciscoMap.architectureUrl);
      if (ciscoMap.datasheetUrl && !pagesToScrape.includes(ciscoMap.datasheetUrl)) pagesToScrape.push(ciscoMap.datasheetUrl);
      if (ciscoMap.productHubUrl && !pagesToScrape.includes(ciscoMap.productHubUrl)) pagesToScrape.push(ciscoMap.productHubUrl);

      const [scraped, stdDisc] = await Promise.all([
        scrapeCiscoCollateralFiguresAndExcerpt(pagesToScrape, rawSku),
        discoverOriginalProductImages(env, d1, {
          sku: rawSku,
          brand: invProd?.brand || 'Cisco',
          title: invProd?.title || ciscoMap.seriesTitle,
          category: invProd?.category || 'Switch',
          maxCandidates: 3
        })
      ]);

      const r2 = getR2(env);
      const gallery = [];

      if (invProd?.imageUrl && !String(invProd.imageUrl).includes('/auto-')) {
        gallery.push({
          angle: 'catalog',
          kind: 'hardware_photo',
          label: '01 · Doğrulanmış Katalog Görseli',
          url: invProd.imageUrl,
          sourceLabel: 'Katalog Orijinal Görseli'
        });
      }

      let figIdx = 0;
      for (const fig of scraped.discoveredImgs) {
        if (gallery.length >= 5) break;
        const bin = await fetchSingleBinaryImageAsDataUrl(fig.url, 4200);
        if (!bin) continue;
        const parsed = parseDataUrlImage(bin.dataUrl);
        if (!parsed) continue;
        figIdx++;
        const saved = await storePermanentMediaItem(
          d1, r2,
          `cisco-col-${rawSku}-${figIdx}.${parsed.ext}`,
          rawSku, parsed.mimeType, parsed.b64, parsed.byteSize
        );
        gallery.push({
          angle: fig.kind === 'architecture_diagram' ? `arch_${figIdx}` : `cisco_${figIdx}`,
          kind: fig.kind,
          label: `0${gallery.length + 1} · ${fig.caption.slice(0, 42)}`,
          url: saved.url,
          sourceLabel: 'cisco.com (Collateral / Architecture)'
        });
      }

      if (stdDisc.ok && Array.isArray(stdDisc.candidates)) {
        for (let i = 0; i < stdDisc.candidates.length && gallery.length < 5; i++) {
          const cand = stdDisc.candidates[i];
          const parsed = parseDataUrlImage(cand.dataUrl);
          if (!parsed) continue;
          const saved = await storePermanentMediaItem(
            d1, r2,
            `cisco-std-${rawSku}-${i + 1}.${parsed.ext}`,
            rawSku, parsed.mimeType, parsed.b64, parsed.byteSize
          );
          gallery.push({
            angle: `studio_${i + 1}`,
            kind: 'hardware_photo',
            label: `0${gallery.length + 1} · ${cand.title ? cand.title.slice(0, 38) : 'Stüdyo Görünümü'}`,
            url: saved.url,
            sourceLabel: cand.sourceLabel || 'cisco.com Resmi Katalog'
          });
        }
      }

      const syncPayload = {
        sku: rawSku,
        inCatalog: Boolean(invProd),
        stock: invProd ? (Number(invProd.stock) || 0) : 0,
        priceUSD: invProd ? (Number(invProd.priceUSD) || 0) : 0,
        title: invProd?.title || `${ciscoMap.seriesTitle} (${rawSku})`,
        familyKey: ciscoMap.familyKey,
        seriesTitle: ciscoMap.seriesTitle,
        productHubUrl: ciscoMap.productHubUrl,
        catalogIndexUrl: ciscoMap.catalogIndexUrl,
        architectureUrl: customCollateralUrl || ciscoMap.architectureUrl,
        datasheetUrl: ciscoMap.datasheetUrl,
        specs: ciscoMap.specs,
        liveExcerpt: scraped.liveExcerpt || '',
        gallery
      };

      await setKvValue(d1, cacheKey, JSON.stringify(syncPayload));
      if (gallery.length > 0) {
        await setKvValue(d1, `simvis_v3:${rawSku}`, JSON.stringify({
          sku: rawSku,
          imageUrl: gallery[0].url,
          sourceLabel: gallery[0].sourceLabel,
          title: syncPayload.title,
          gallery
        }));
      }

      return jsonResp({ ok: true, d1Bound: true, cached: false, isAdmin: isAdminSim, ...sanitizeSimulatorPayloadForVisitor(syncPayload, isAdminSim) });
    }

    if (subPath === 'admin/simulator-register-sku' && method === 'POST') {
      if (!(await verifyAdminSession(d1, request))) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Kataloğa kalıcı yeni ürün kaydı için yönetici oturumu gereklidir.' }, 401);
      }
      const body = await request.json();
      const rawSku = safeSkuInput(body.sku);
      if (!rawSku) return jsonResp({ ok: false, d1Bound: true, error: 'Geçerli bir SKU kodu zorunludur.' }, 400);

      const existing = await d1.prepare(`SELECT id, payload FROM inventory WHERE UPPER(sku) = ?`).bind(rawSku).first();
      const now = Date.now();
      const brand = String(body.brand || 'Cisco').trim() || 'Cisco';
      const title = String(body.title || rawSku).trim();
      const spec = String(body.spec || 'Cisco Resmi Donanım · Simülatör Proje Tedarik Kalemi').trim();
      const nextCat = body.category && V30_CAT_ICONS[body.category]
        ? body.category
        : classifyHardwareV30Server({ sku: rawSku, brand, title, spec });
      const priceUSD = Math.max(1, Number(body.priceUSD) || 250);
      const listPriceUSD = Math.max(priceUSD, Number(body.listPriceUSD) || Math.round(priceUSD * 1.35));
      const stock = Math.max(0, Math.round(Number(body.stock) || 0));
      const imageUrl = String(body.imageUrl || '').trim();

      if (existing && existing.payload) {
        const pl = JSON.parse(existing.payload);
        if (!pl.imageUrl && imageUrl) pl.imageUrl = imageUrl;
        return jsonResp({ ok: true, d1Bound: true, alreadyExists: true, product: pl });
      }

      const newId = now;
      const newProd = {
        id: newId,
        sku: rawSku,
        brand,
        category: nextCat,
        title,
        spec,
        ports: String(body.ports || spec).slice(0, 90),
        throughput: String(body.throughput || 'Kurumsal Hat Hızı'),
        power: String(body.power || 'Kurumsal Besleme'),
        compatible: String(body.compatible || 'Cisco Resmi Uyumlu'),
        listPriceUSD,
        priceUSD,
        stock,
        imageUrl,
        configOptions: [],
        active: true,
        icon: V30_CAT_ICONS[nextCat] || 'box',
        tags: [nextCat, brand, stock > 0 ? 'Stokta' : 'Proje Tedarik']
      };

      await d1.batch([
        d1.prepare(`INSERT INTO inventory (id, sku, brand, category, price_usd, stock, active, sort_idx, payload, updated_at) VALUES (?, ?, ?, ?, ?, ?, 1, 0, ?, ?)`)
          .bind(newId, rawSku, brand, nextCat, priceUSD, stock, JSON.stringify(newProd), now),
        d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES ('state_version', ?, ?)`).bind(String(now), now)
      ]);

      return jsonResp({ ok: true, d1Bound: true, alreadyExists: false, product: newProd, version: now });
    }

    if (subPath === 'simulator/visual' && method === 'GET') {
      const rawSku = safeSkuInput(url.searchParams.get('sku'));
      if (!rawSku) return jsonResp({ ok: false, d1Bound: true, error: 'Geçerli bir SKU kodu gerekli.' }, 400);
      const isAdminVis = await verifyAdminSession(d1, request);
      const forceRefresh = isAdminVis && url.searchParams.get('refresh') === '1';

      if (!forceRefresh) {
        const cachedV3 = await getKvJson(d1, `simvis_v3:${rawSku}`, null);
        if (cachedV3 && cachedV3.imageUrl && Array.isArray(cachedV3.gallery) && cachedV3.gallery.length > 0) {
          return jsonResp({ ok: true, d1Bound: true, cached: true, ...sanitizeSimulatorPayloadForVisitor(cachedV3, isAdminVis) });
        }
      }

      // 2. Load product metadata from D1 inventory (or known presets like G894-SD3-AAX7)
      const invRow = await d1.prepare(`SELECT payload FROM inventory WHERE UPPER(sku) = ?`).bind(rawSku).first();
      let prod = {
        sku: rawSku,
        brand: /G894/i.test(rawSku) ? 'GIGABYTE' : (/DGX/i.test(rawSku) ? 'NVIDIA' : (/XE9680/i.test(rawSku) ? 'Dell' : (/CE68|S5735|AE87/i.test(rawSku) ? 'Huawei' : 'Cisco'))),
        title: /G894/i.test(rawSku) ? 'NVIDIA HGX B300 | GIGABYTE G894-SD3-AAX7 8U AI Server' : rawSku,
        category: /G894|DGX|XE9680/i.test(rawSku) ? 'Server & Storage' : 'Switch',
        spec: ''
      };
      if (invRow && invRow.payload) {
        try { prod = JSON.parse(invRow.payload); } catch (e) {}
      }

      const gallery = [];
      if (prod.imageUrl && !String(prod.imageUrl).includes('/auto-')) {
        gallery.push({
          angle: 'primary',
          label: '01 · Doğrulanmış Cihaz Görseli',
          url: prod.imageUrl,
          sourceLabel: 'Katalog Orijinal Görseli'
        });
      }

      // 3. Discover up to 4 high-resolution uncropped official manufacturer angles
      const disc = await discoverOriginalProductImages(env, d1, {
        sku: prod.sku || rawSku,
        brand: prod.brand || 'Cisco',
        title: prod.title || rawSku,
        category: prod.category || 'Switch',
        maxCandidates: 4
      });

      const r2 = getR2(env);
      const angleLabels = [
        '01 · Stüdyo Ana Görünüm',
        '02 · Ön Panel & Port Mimarisi',
        '03 · Perspektif / Detay Açısı',
        '04 · Arka PSU & Soğutma Görünümü'
      ];

      if (disc.ok && Array.isArray(disc.candidates)) {
        for (let i = 0; i < disc.candidates.length; i++) {
          const cand = disc.candidates[i];
          const parsed = parseDataUrlImage(cand.dataUrl);
          if (!parsed) continue;
          const saved = await storePermanentMediaItem(
            d1, r2,
            `simv3-${rawSku}-${i + 1}.${parsed.ext}`,
            rawSku, parsed.mimeType, parsed.b64, parsed.byteSize
          );
          gallery.push({
            angle: i === 0 ? 'studio' : (i === 1 ? 'front' : `angle_${i + 1}`),
            label: angleLabels[gallery.length] || `0${gallery.length + 1} · Üretici Açısı`,
            url: saved.url,
            sourceLabel: cand.sourceLabel || 'Resmi Üretici Kataloğu'
          });
          if (gallery.length >= 4) break;
        }
      }

      if (gallery.length > 0) {
        const visPayload = {
          sku: rawSku,
          imageUrl: gallery[0].url,
          sourceLabel: gallery[0].sourceLabel,
          title: prod.title || rawSku,
          gallery
        };
        await setKvValue(d1, `simvis_v3:${rawSku}`, JSON.stringify(visPayload));
        return jsonResp({ ok: true, d1Bound: true, cached: false, ...sanitizeSimulatorPayloadForVisitor(visPayload, isAdminVis) });
      }

      return jsonResp({ ok: false, d1Bound: true, sku: rawSku, error: 'Doğrulanmış üretici fotoğrafı bulunamadı.' }, 404);
    }

    if (subPath === 'simulator/profile' && method === 'GET') {
      const rawSku = safeSkuInput(url.searchParams.get('sku'));
      if (!rawSku) return jsonResp({ ok: false, d1Bound: true, error: 'Geçerli bir SKU kodu gerekli.' }, 400);
      const isAdminProf = await verifyAdminSession(d1, request);
      const cached = await getKvJson(d1, `hw3d:${rawSku}`, null);
      if (cached) return jsonResp({ ok: true, d1Bound: true, profile: sanitizeSimulatorPayloadForVisitor(cached, isAdminProf), cached: true });
      const invRow = await d1.prepare(`SELECT payload FROM inventory WHERE UPPER(sku) = ?`).bind(rawSku).first();
      let prod = { sku: rawSku, brand: 'Cisco', title: rawSku, category: 'Switch', spec: '' };
      if (invRow && invRow.payload) { try { prod = JSON.parse(invRow.payload); } catch (e) {} }
      if (prod.sim3dProfile) return jsonResp({ ok: true, d1Bound: true, profile: sanitizeSimulatorPayloadForVisitor(prod.sim3dProfile, isAdminProf), cached: true });
      return jsonResp({ ok: true, d1Bound: true, profile: sanitizeSimulatorPayloadForVisitor(buildDeterministicHardware3dProfile(prod, '', []), isAdminProf), cached: false });
    }

    if (subPath === 'admin/research-hardware-3d' && method === 'POST') {
      if (!(await verifyAdminSession(d1, request))) return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED' }, 401);
      const body = await request.json();
      const rawSku = safeSkuInput(body.sku);
      if (!rawSku) return jsonResp({ ok: false, d1Bound: true, error: 'Geçerli bir SKU kodu gerekli.' }, 400);
      const input = {
        sku: rawSku,
        brand: String(body.brand || 'Cisco').trim(),
        title: String(body.title || rawSku).trim(),
        category: String(body.category || 'Switch').trim(),
        spec: String(body.spec || '').trim()
      };
      const webCtx = await fetchPublicHardwareWebSnippets(input.sku, input.brand, input.title);
      let profile = buildDeterministicHardware3dProfile(input, webCtx.combinedText, webCtx.sources);
      const cfg = await getResolvedAiConfig(d1, env);
      if (cfg.geminiKey) {
        const ai3d = await callGeminiHardware3dResearch(cfg.geminiKey, cfg.geminiModel, input, webCtx);
        if (ai3d.ok && ai3d.data) {
          const d = ai3d.data;
          const validForms = ['modular_chassis','ai_gpu_server','spine_switch','rack_switch','firewall_ngfw','sdwan_router','industrial_din','wireless_ap','wallplate_ap','ip_phone','uplink_module','power_supply','sfp_optic','dac_stack_cable'];
          if (validForms.includes(d.formFactor)) profile.formFactor = d.formFactor;
          if (d.badge) profile.badge = String(d.badge).slice(0, 48);
          if (Number.isFinite(Number(d.rackUnits))) profile.rackUnits = Math.min(16, Math.max(0, Math.round(Number(d.rackUnits))));
          if (Number.isFinite(Number(d.slotCount))) profile.slotCount = Math.min(16, Math.max(0, Math.round(Number(d.slotCount))));
          if (Number.isFinite(Number(d.supervisorCount))) profile.supervisorCount = Math.min(4, Math.max(0, Math.round(Number(d.supervisorCount))));
          if (Number.isFinite(Number(d.lineCardCount))) profile.lineCardCount = Math.min(14, Math.max(0, Math.round(Number(d.lineCardCount))));
          if (Number.isFinite(Number(d.rj45Ports))) profile.rj45Ports = Math.min(384, Math.max(0, Math.round(Number(d.rj45Ports))));
          if (Number.isFinite(Number(d.sfpPorts))) profile.sfpPorts = Math.min(384, Math.max(0, Math.round(Number(d.sfpPorts))));
          if (Number.isFinite(Number(d.qsfpPorts))) profile.qsfpPorts = Math.min(128, Math.max(0, Math.round(Number(d.qsfpPorts))));
          if (Number.isFinite(Number(d.psuBays))) profile.psuBays = Math.min(8, Math.max(0, Math.round(Number(d.psuBays))));
          if (Number.isFinite(Number(d.psuInstalled))) profile.psuInstalled = Math.min(8, Math.max(0, Math.round(Number(d.psuInstalled))));
          if (Number.isFinite(Number(d.psuWatts)) && Number(d.psuWatts) > 0) profile.psuWatts = Math.round(Number(d.psuWatts));
          if (d.throughput) profile.throughput = String(d.throughput).slice(0, 64);
          if (d.power) profile.power = String(d.power).slice(0, 72);
          if (d.portsSummary) profile.portsSummary = String(d.portsSummary).slice(0, 96);
          if (d.dimensions) profile.dimensions = String(d.dimensions).slice(0, 64);
          if (d.airflow) profile.airflow = String(d.airflow).slice(0, 72);
          if (d.researchSummary) profile.researchSummary = String(d.researchSummary).slice(0, 420);
          profile.researchSource = ai3d.sourceLabel;
          if (Array.isArray(ai3d.sources) && ai3d.sources.length) profile.sources = ai3d.sources;
        }
      }
      await setKvValue(d1, `hw3d:${rawSku}`, JSON.stringify(profile));
      const existingInv = await d1.prepare(`SELECT id, payload FROM inventory WHERE UPPER(sku) = ?`).bind(rawSku).first();
      let updatedVersion = null;
      if (existingInv && existingInv.payload) {
        try {
          const pl = JSON.parse(existingInv.payload);
          pl.sim3dProfile = profile;
          pl.ports = profile.portsSummary || pl.ports;
          pl.throughput = profile.throughput || pl.throughput;
          pl.power = profile.power || pl.power;
          const now = Date.now();
          await d1.batch([
            d1.prepare(`UPDATE inventory SET payload = ?, updated_at = ? WHERE id = ?`).bind(JSON.stringify(pl), now, Number(existingInv.id)),
            d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES ('state_version', ?, ?)`).bind(String(now), now)
          ]);
          updatedVersion = now;
        } catch (e) {}
      }
      return jsonResp({ ok: true, d1Bound: true, profile, version: updatedVersion });
    }

    if (subPath === 'admin/order-action' && method === 'POST') {
      if (!(await verifyAdminSession(d1, request))) return jsonResp({ ok: false, d1Bound: true, error: 'UNAUTHORIZED' }, 401);
      const body = await request.json();
      const orderId = String(body.orderId || '').trim();
      const action = String(body.action || '').trim();
      const row = await d1.prepare(`SELECT id, payload FROM orders WHERE id = ?`).bind(orderId).first();
      if (!row || !row.payload) return jsonResp({ ok: false, d1Bound: true, error: 'Sipariş bulunamadı.' }, 404);
      const ord = JSON.parse(row.payload);
      const now = Date.now();
      const stamp = new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toTimeString().slice(0, 5);
      const stmts = [];

      if (action === 'approve') {
        ord.status = body.nextStatus || 'Proforma Onaylandı';
        ord.approvedAt = stamp;
        if (Array.isArray(body.revisedItems) && body.revisedItems.length) ord.items = body.revisedItems;
        if (body.adminNote !== undefined) ord.adminNote = String(body.adminNote || '').trim();
      } else if (action === 'reject') {
        ord.status = 'Teklif Reddedildi / İptal';
        ord.rejectedAt = stamp;
        if (body.adminNote !== undefined) ord.adminNote = String(body.adminNote || '').trim();
        if (!ord.stockRestored && Array.isArray(ord.items)) {
          for (const it of ord.items) {
            const q = Math.max(0, Number(it.qty) || 0);
            if (it.sku && q > 0) {
              const invRow = await d1.prepare(`SELECT id, stock, payload FROM inventory WHERE sku = ?`).bind(String(it.sku)).first();
              if (invRow) {
                const restoredStock = (Number(invRow.stock) || 0) + q;
                let pl = {};
                try { pl = JSON.parse(invRow.payload || '{}'); } catch (e) {}
                pl.stock = restoredStock;
                stmts.push(d1.prepare(`UPDATE inventory SET stock = ?, payload = ?, updated_at = ? WHERE id = ?`).bind(restoredStock, JSON.stringify(pl), now, Number(invRow.id)));
              }
            }
          }
          ord.stockRestored = true;
        }
      } else if (action === 'refresh_rate') {
        const settings = await getKvJson(d1, 'settings', INITIAL_SEED_DB.settings);
        ord.lockedRate = Number(settings.effectiveUSD) || ord.lockedRate;
        ord.rateRefreshedAt = stamp;
        ord.createdAtMs = now;
      } else if (action === 'shipping') {
        ord.trackingInfo = String(body.trackingInfo || '').trim();
        if (ord.trackingInfo) ord.status = 'Sevkiyatta / Kargoda';
      } else if (action === 'revise') {
        if (Array.isArray(body.revisedItems) && body.revisedItems.length) ord.items = body.revisedItems;
        if (body.adminNote !== undefined) ord.adminNote = String(body.adminNote || '').trim();
        if (body.trackingInfo !== undefined && String(body.trackingInfo).trim()) {
          ord.trackingInfo = String(body.trackingInfo).trim();
          ord.status = 'Sevkiyatta / Kargoda';
        } else if (body.approveNow) {
          ord.status = 'Proforma Onaylandı';
          ord.approvedAt = stamp;
        }
      }

      stmts.push(
        d1.prepare(`UPDATE orders SET status = ?, payload = ? WHERE id = ?`).bind(String(ord.status), JSON.stringify(ord), orderId),
        d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES ('state_version', ?, ?)`).bind(String(now), now)
      );
      await runChunkedBatch(d1, stmts, 50);

      if ((action === 'approve' || action === 'shipping' || (action === 'revise' && body.approveNow)) && ord.dealerId) {
        const dlRow = await d1.prepare(`SELECT payload FROM dealers WHERE id = ?`).bind(String(ord.dealerId)).first();
        if (dlRow?.payload) {
          try {
            const dl = JSON.parse(dlRow.payload);
            if (dl.email) {
              const subj = ord.status === 'Sevkiyatta / Kargoda'
                ? `Siparişiniz Kargoya Verildi: ${ord.id} — Enterprise Corporation Technology`
                : `Proforma Teklifiniz Onaylandı: ${ord.id} — Enterprise Corporation Technology`;
              const htmlMsg = `<div style="font-family:sans-serif;color:#0f172a"><h2>Enterprise Corporation Technology</h2><p>Sayın <strong>${dl.contact || dl.company}</strong>,</p><p><strong>${ord.id}</strong> numaralı kurumsal B2B siparişinizin durumu <strong>${ord.status}</strong> olarak güncellenmiştir.</p>${ord.trackingInfo ? `<p>Kargo / Sevkiyat Bilgisi: <strong>${ord.trackingInfo}</strong></p>` : ''}${ord.adminNote ? `<p>Not: ${ord.adminNote}</p>` : ''}<p><a href="https://e-corptech.com/">B2B Bayi Portalından Görüntüle →</a></p></div>`;
              if (context && typeof context.waitUntil === 'function') {
                context.waitUntil(sendResendEmailIfConfigured(env, d1, dl.email, subj, htmlMsg));
              }
            }
          } catch (e) {}
        }
      }

      return jsonResp({ ok: true, d1Bound: true, order: ord, version: now });
    }

    if (subPath === 'dealer/order-payment-notice' && method === 'POST') {
      const dRow = await verifyDealerSession(d1, request);
      const body = await request.json();
      const orderId = String(body.orderId || '').trim();
      const paymentNote = String(body.paymentNote || '').trim();
      if (!orderId || !paymentNote) return jsonResp({ ok: false, d1Bound: true, error: 'Sipariş no ve ödeme açıklaması gereklidir.' }, 400);

      const row = await d1.prepare(`SELECT id, dealer_id, payload FROM orders WHERE id = ?`).bind(orderId).first();
      if (!row || !row.payload) return jsonResp({ ok: false, d1Bound: true, error: 'Sipariş bulunamadı.' }, 404);
      if (row.dealer_id && (!dRow || String(dRow.id) !== String(row.dealer_id))) {
        return jsonResp({ ok: false, d1Bound: true, error: 'Bu sipariş için yetkiniz bulunmuyor.' }, 403);
      }
      const ord = JSON.parse(row.payload);
      const now = Date.now();
      const stamp = new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toTimeString().slice(0, 5);
      ord.paymentNotice = { note: paymentNote, notifiedAt: stamp };
      ord.status = 'Havale/EFT Bekleniyor';
      const notif = {
        id: now,
        icon: 'banknote',
        color: 'text-emerald-400',
        title: `Ödeme Bildirimi Geldi: ${ord.id}`,
        desc: `${ord.company} · "${paymentNote.slice(0, 80)}"`,
        time: 'Az önce',
        tab: 'orders'
      };
      await d1.batch([
        d1.prepare(`UPDATE orders SET status = ?, payload = ? WHERE id = ?`).bind(ord.status, JSON.stringify(ord), orderId),
        d1.prepare(`INSERT INTO notifications (id, created_at, sort_idx, payload) VALUES (?, ?, 0, ?)`).bind(now, now, JSON.stringify(notif)),
        d1.prepare(`INSERT OR REPLACE INTO portal_kv (key, value, updated_at) VALUES ('state_version', ?, ?)`).bind(String(now), now)
      ]);
      return jsonResp({ ok: true, d1Bound: true, order: ord, version: now });
    }

    return jsonResp({ ok: false, d1Bound: true, error: 'NOT_FOUND', path: subPath }, 404);
  } catch (err) {
    return jsonResp({ ok: false, d1Bound: true, error: 'SERVER_ERROR', message: String(err?.message || err) }, 500);
  }
}
