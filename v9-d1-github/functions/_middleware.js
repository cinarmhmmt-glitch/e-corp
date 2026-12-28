// Enterprise Corporation Technology — Global Edge Anti-Download, Anti-Scraping & AI-Bot Protection Shield (v40)
const BLOCKED_FILE_EXT_RE = /\.(?:sql|csv|xlsx|xls|zip|rar|7z|tar|gz|bak|env|map|md|log|sqlite|db)$/i;
const SCRAPER_UA_RE = /(?:curl|wget|python-requests|python-urllib|aiohttp|httpx|scrapy|httrack|webcopier|teleport|postman|insomnia|go-http-client|libwww-perl|aria2|axel|idm)/i;
const SEARCH_BOT_UA_RE = /(?:Googlebot|Google-Favicon|bingbot|DuckDuckBot|Applebot|Twitterbot|LinkedInBot|WhatsApp)/i;
// Bilinen yapay zeka tarayicilari, dil modeli botlari ve AI veri toplayicilari (arama motorlari haric)
const AI_BOT_UA_RE = /(?:gptbot|chatgpt-user|oai-searchbot|openai|claudebot|claude-web|claude-user|claude-searchbot|anthropic-ai|anthropic|google-extended|applebot-extended|ccbot|perplexitybot|perplexity-user|perplexity|bytespider|amazonbot|meta-externalagent|meta-externalfetcher|facebookbot|cohere-ai|cohere-training-data-crawler|diffbot|imagesiftbot|youbot|ai2bot|duckassistbot|omgili|omgilibot|webzio-extended|timpibot|kangaroo bot|pangubot|velenpublicwebcrawler|trafilatura|iaskspider|neuralbot|melomics|magpie-crawler|peer39|nuzzel)/i;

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

function forbiddenDownloadResponse(msg, status = 403) {
  return new Response(msg || '403 Forbidden — Bu siteden dosya indirme islemi guvenlik politikasi geregi engellenmistir.', {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet, noimageindex, noai, noimageai',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}

async function withNoAIHeaders(resp) {
  const ct = (resp.headers.get('Content-Type') || '').toLowerCase();
  if (!resp || !ct.includes('text/html')) return resp;
  const headers = new Headers(resp.headers);
  const prev = headers.get('X-Robots-Tag') || '';
  if (!/noai/i.test(prev)) {
    headers.set('X-Robots-Tag', prev ? `${prev}, noai, noimageai` : 'noai, noimageai');
  }
  headers.set('Content-Signal', 'search=yes, ai-train=no, ai-input=no');
  return new Response(resp.body, { status: resp.status, headers });
}

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const path = url.pathname;
  const pathLow = path.toLowerCase();
  const ua = request.headers.get('User-Agent') || '';
  const accept = (request.headers.get('Accept') || '').toLowerCase();
  const secMode = (request.headers.get('Sec-Fetch-Mode') || '').toLowerCase();
  const secDest = (request.headers.get('Sec-Fetch-Dest') || '').toLowerCase();
  const secSite = (request.headers.get('Sec-Fetch-Site') || '').toLowerCase();
  const ref = request.headers.get('Referer') || '';

  // robots.txt ve sitemap.xml tum botlara acik kalir (siyasetin okunabilmesi ve arama motorlari icin)
  if (pathLow === '/robots.txt' || pathLow === '/sitemap.xml') {
    return context.next();
  }

  // 0. Yapay zeka tarayicilari, botlari ve ajan arama uclari engellenir
  if (AI_BOT_UA_RE.test(ua)) {
    return forbiddenDownloadResponse('403 Forbidden — Bu site yapay zeka tarayicilari ve otomatik icerik cekme araclarina kapalidir.');
  }
  if (pathLow.startsWith('/.well-known/search') || pathLow.startsWith('/.well-known/ai')) {
    return forbiddenDownloadResponse('403 Forbidden — Ajan/yapay zeka arama ucu kapatilmistir.');
  }
  // Ajanlara Markdown ceviri istekleri (Accept: text/markdown) engellenir
  if (accept.includes('text/markdown')) {
    return forbiddenDownloadResponse('403 Forbidden — Markdown donusumu ve ajan erisimi engellenmistir.');
  }

  // 1. Kesinlikle indirilemez / erisilemez ham veri, veritabani ve arsiv uzantilari
  if (
    pathLow.startsWith('/db/') ||
    pathLow === '/db' ||
    BLOCKED_FILE_EXT_RE.test(pathLow) ||
    (pathLow.endsWith('.json') && !pathLow.startsWith('/api/') && pathLow !== '/manifest.webmanifest')
  ) {
    return forbiddenDownloadResponse('403 Forbidden — Veri ve sistem dosyalarina erisim kapatilmistir.');
  }

  // 2. ?download parametresi veya CLI indirme araclari (wget, curl, HTTrack, IDM vb.)
  if (url.searchParams.has('download') || SCRAPER_UA_RE.test(ua)) {
    return forbiddenDownloadResponse('403 Forbidden — Otomatik dosya ve icerik indirme araclari engellenmistir.');
  }

  // 3. JavaScript kaynak dosyalarinin (/js/*) tarayici sekmesinde dogrudan acilmasini veya indirilmesini engelle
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
    headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet, noai, noimageai');
    headers.set('Cross-Origin-Resource-Policy', 'same-origin');
    return new Response(resp.body, { status: resp.status, headers });
  }

  // 4. Statik gorsellerin (/assets/*) dis sitelere cekilmesini veya tarayicidan dosya olarak indirilmesini engelle (Google Favicon/SEO botlarina izin ver)
  if (pathLow.startsWith('/assets/')) {
    const isSearchBot = SEARCH_BOT_UA_RE.test(ua) && !AI_BOT_UA_RE.test(ua);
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

  return withNoAIHeaders(await context.next());
}
