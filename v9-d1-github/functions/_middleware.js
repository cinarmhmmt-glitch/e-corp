// Enterprise Corporation Technology — Global Edge Anti-Download & Asset Protection Shield (v39)
const BLOCKED_FILE_EXT_RE = /\.(?:sql|csv|xlsx|xls|zip|rar|7z|tar|gz|bak|env|map|md|log|sqlite|db)$/i;
const SCRAPER_UA_RE = /(?:curl|wget|python-requests|python-urllib|aiohttp|httpx|scrapy|httrack|webcopier|teleport|postman|insomnia|go-http-client|libwww-perl|aria2|axel|idm)/i;
const SEARCH_BOT_UA_RE = /(?:Googlebot|Google-Favicon|bingbot|DuckDuckBot|Applebot|Twitterbot|LinkedInBot|WhatsApp)/i;

function isAllowedSameSiteReferer(ref, reqHost) {
  if (!ref) return true;
  try {
    const rh = new URL(ref).hostname.toLowerCase();
    const h = String(reqHost || '').toLowerCase();
    return (
      rh === h ||
      rh === 'e-corptech.com' ||
      rh.endsWith('.e-corptech.com') ||
      rh.endsWith('.pages.dev') ||
      rh.endsWith('.workers.dev') ||
      rh === 'localhost' ||
      rh === '127.0.0.1'
    );
  } catch (e) {
    return false;
  }
}

function forbiddenDownloadResponse(msg) {
  return new Response(msg || '403 Forbidden — Bu siteden dosya indirme islemi güvenlik politikasi geregi engellenmistir.', {
    status: 403,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet, noimageindex'
    }
  });
}

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const path = url.pathname;
  const pathLow = path.toLowerCase();
  const ua = request.headers.get('User-Agent') || '';
  const secMode = (request.headers.get('Sec-Fetch-Mode') || '').toLowerCase();
  const secDest = (request.headers.get('Sec-Fetch-Dest') || '').toLowerCase();
  const secSite = (request.headers.get('Sec-Fetch-Site') || '').toLowerCase();
  const ref = request.headers.get('Referer') || '';

  // 1. Kesinlikle indirilemez / erişilemez ham veri, veritabanı ve arşiv uzantıları
  if (
    pathLow.startsWith('/db/') ||
    pathLow === '/db' ||
    BLOCKED_FILE_EXT_RE.test(pathLow) ||
    (pathLow.endsWith('.json') && !pathLow.startsWith('/api/') && pathLow !== '/manifest.webmanifest')
  ) {
    return forbiddenDownloadResponse('403 Forbidden — Veri ve sistem dosyalarina erisim kapatilmistir.');
  }

  // 2. ?download parametresi veya CLI indirme araçları (wget, curl, HTTrack, IDM vb.)
  if (url.searchParams.has('download') || SCRAPER_UA_RE.test(ua)) {
    return forbiddenDownloadResponse('403 Forbidden — Otomatik dosya ve icerik indirme araclari engellenmistir.');
  }

  // 3. JavaScript kaynak dosyalarının (/js/*) tarayıcı sekmesinde doğrudan açılmasını veya indirilmesini engelle
  if (pathLow.startsWith('/js/')) {
    if (
      secMode === 'navigate' ||
      secDest === 'document' ||
      secDest === 'iframe' ||
      secSite === 'cross-site' ||
      !isAllowedSameSiteReferer(ref, url.hostname)
    ) {
      return forbiddenDownloadResponse('403 Forbidden — Kaynak kod dosyalarina dogrudan erisim ve indirme engellenmistir.');
    }
    const resp = await context.next();
    const headers = new Headers(resp.headers);
    headers.set('Content-Disposition', 'inline');
    headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');
    headers.set('Cross-Origin-Resource-Policy', 'same-origin');
    return new Response(resp.body, { status: resp.status, headers });
  }

  // 4. Statik görsellerin (/assets/*) dış sitelere çekilmesini veya tarayıcıdan dosya olarak indirilmesini engelle (Google Favicon/SEO botlarına izin ver)
  if (pathLow.startsWith('/assets/')) {
    const isSearchBot = SEARCH_BOT_UA_RE.test(ua);
    if (!isSearchBot) {
      if (
        secMode === 'navigate' ||
        secDest === 'document' ||
        secSite === 'cross-site' ||
        !isAllowedSameSiteReferer(ref, url.hostname)
      ) {
        return forbiddenDownloadResponse('403 Forbidden — Gorsel ve marka dosyalarinin indirilmesi engellenmistir.');
      }
    }
    const resp = await context.next();
    const headers = new Headers(resp.headers);
    headers.set('Content-Disposition', 'inline');
    headers.set('Cross-Origin-Resource-Policy', 'same-origin');
    return new Response(resp.body, { status: resp.status, headers });
  }

  return context.next();
}
