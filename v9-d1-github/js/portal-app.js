        const ALLOWED_ADMIN_HOSTS = ['e-corptech.com', 'www.e-corptech.com', 'localhost', '127.0.0.1', ''];
        const LEGACY_TEST_PANEL_HOSTS = ['test.e-corptech.com', 'www.test.e-corptech.com'];
        const ADMIN_PANEL_PATH_REGEX = /^\/panel(\/|$|\.|\?)/i;
        const ADMIN_SESSION_KEY = 'ecorp_adm_sess_v3';
        const ADMIN_LOCK_KEY = 'ecorp_adm_lock_v3';
        const ADMIN_IDLE_LIMIT_MS = 30 * 60 * 1000;
        const ADMIN_MAX_SESSION_MS = 4 * 60 * 60 * 1000;
        const ADMIN_MAX_ATTEMPTS = 5;
        const ADMIN_LOCKOUT_MS = 15 * 60 * 1000;
        const TCMB_SYNC_INTERVAL_MS = 60 * 60 * 1000; // Saatte 1 otomatik TCMB Efektif Satış güncellemesi

        const ADMIN_PBKDF2_SALT = 'ecorptech-b2b-adm-salt-2026-v3';
        const ADMIN_PBKDF2_ITER = 120000;
        const ADMIN_USER_DIGEST = 'c0ae6d409aa97cb4f2807b21915f5acba95a0d56f0f45059716823721d4e4973';
        const ADMIN_PASS_DIGEST = 'a26b4d3e7a56933f6c612dc54610223ca12f5e4a1ab5bc17156cc2aeaee23a8a';

        function safeCreateIcons() {
            if (window.lucide && typeof window.lucide.createIcons === 'function') {
                try { window.lucide.createIcons(); } catch (e) {}
            }
        }

        function isPanelRoutePath() {
            const p = window.location.pathname || '';
            return ADMIN_PANEL_PATH_REGEX.test(p) || /\/panel\/index\.html$/i.test(p);
        }

        function isAdminHost() {
            const h = (window.location.hostname || '').toLowerCase();
            if (LEGACY_TEST_PANEL_HOSTS.includes(h)) return false;
            const hostAllowed = ALLOWED_ADMIN_HOSTS.includes(h) || h.endsWith('.pages.dev') || h.endsWith('.workers.dev');
            return hostAllowed && isPanelRoutePath();
        }

        const STORAGE_KEY = 'ecorptech_unified_b2b_v2';
        const BASE_TCMB_USD = 51.32;
        const BASE_TCMB_EUR = 55.03;

        const AP_PARENT_KEY = 'AP_ALL';
        const AP_SUBCATEGORIES = ['Access Point', 'Controller'];
        const SPARE_PARENT_CATEGORY = 'Yedek Parça / DAC Kablo';
        const SPARE_SUBCATEGORIES = ['Güç Üniteleri', 'DAC Kablolar', 'Modüller & Kartlar'];
        const CATEGORIES = ['Tümü', 'Switch', 'Server & Storage', AP_PARENT_KEY, 'SFP / Gbic', 'Router', 'IP Telefon', SPARE_PARENT_CATEGORY];
        const HARDWARE_GROUP_ORDER = ['Switch', 'Server & Storage', 'Access Point', 'Controller', 'SFP / Gbic', 'Router', 'IP Telefon', 'Güç Üniteleri', 'DAC Kablolar', 'Modüller & Kartlar'];
        const CATEGORY_META = {
            'Switch':                   { title: 'Switch · Kampüs & Veri Merkezi Anahtarları',       icon: 'network',            badge: 'L2/L3 & Spine-Leaf' },
            'Server & Storage':         { title: 'Server & Storage · AI GPU & Kurumsal Depolama',    icon: 'server',             badge: 'GPU & Storage' },
            'Access Point':             { title: 'Access Point · Kurumsal Wi-Fi 7 & 6E Ağları',      icon: 'wifi',               badge: 'Wi-Fi 7 & 6E' },
            'Controller':               { title: 'Controller · Kablosuz Ağ Kontrolcüleri (WLC)',     icon: 'sliders-horizontal', badge: 'Catalyst 9800 WLC' },
            'SFP / Gbic':               { title: 'SFP / Gbic · Fiber Optik Transceiver Modüller',    icon: 'plug-zap',           badge: '1G / 10G / 25G / 100G' },
            'Router':                   { title: 'Router · SD-WAN & Kurumsal Ağ Geçitleri',          icon: 'router',             badge: 'WAN & NGFW' },
            'IP Telefon':               { title: 'IP Telefon · Kurumsal PoE Masaüstü İletişim',      icon: 'phone',              badge: 'HD VoIP' },
            'Yedek Parça / DAC Kablo':  { title: 'Yedek Parça / DAC Kablo · PSU, Kablo & Modüller',  icon: 'cable',              badge: 'Orijinal Yedek Parça' },
            'Güç Üniteleri':            { title: 'Güç Üniteleri · Hot-Plug Yedek PSU & Enjektör',    icon: 'zap',                badge: '80+ Platinum PSU' },
            'DAC Kablolar':             { title: 'DAC Kablolar · Twinax & StackWise Bağlantı',       icon: 'cable',              badge: 'Direct Attach & Stack' },
            'Modüller & Kartlar':       { title: 'Modüller & Kartlar · Uplink Ağ Kartı & Stack Kit', icon: 'cpu',                badge: 'Uplink & Stack Modül' }
        };

        function productMatchesCategorySelection(p, selectedCat) {
            if (!selectedCat || selectedCat === 'Tümü' || selectedCat === 'ALL') return true;
            if (selectedCat === AP_PARENT_KEY) {
                return AP_SUBCATEGORIES.includes(p.category) || p.category === 'AP';
            }
            if (selectedCat === SPARE_PARENT_CATEGORY) {
                return SPARE_SUBCATEGORIES.includes(p.category) || p.category === SPARE_PARENT_CATEGORY;
            }
            return p.category === selectedCat;
        }

        const DEFAULT_AI_CATEGORY_PROMPT = [
            'Sen Enterprise Corporation Technology B2B ağ ve veri merkezi donanım sınıflandırma ajanısın.',
            'Ürünün SKU (model kodu), marka, başlık ve teknik özetini inceleyip aşağıdaki 10 kategoriden en uygun olanına yerleştir:',
            '- IP Telefon: cp-78, cp-88, dp-, ip phone, ip telefon, voip telefon, masa telefonu',
            '- Güç Üniteleri: pwr-, c9k-pwr, nxa-pac, air-pwrinj, power supply, power injector, psu, yedek güç kaynağı',
            '- Modüller & Kartlar: -nm-, c9300-nm, c9200-nm, c3850-nm, stack-kit, stack module, network module, uplink kartı, supervisor, line card',
            '- DAC Kablolar: dac, twinax, aoc, direct attach, cu1m, cu2m, cu3m, cu5m, sfp-h10gb-cu, stack-t1, stack-t4, cab-spwr, stacking cable',
            '- SFP / Gbic: sfp, sfp+, sfp28, qsfp, qsfp28, qsfp-dd, osfp, glc-, gbic, transceiver, optik modül, 10gbase-sr, 100gbase-sr4',
            '- Controller: c9800, wireless controller, wlc, air-ct, kablosuz kontrolcü',
            '- Access Point: access point, wi-fi, wifi, 802.11, cw91, c9105, c9115, c9120, c9130, air-ap, aironet, airengine, ae87',
            '- Server & Storage: server, sunucu, storage, depolama, nas, san, dgx, hgx, poweredge, xe9680, proliant, thinksystem, ucs, blackwell, h200',
            '- Router: router, yönlendirici, sd-wan, isr, asr, c8200, c8300, c8500, c927, secrouter, fpr, firepower, ngfw, fmc, firewall',
            '- Switch: switch, anahtar, catalyst, c9200, c9300, c9400, c9500, c9600, c9606, nexus, n9k, n3k, ws-c, ie-, cbs, cloudengine, ce68, s5735'
        ].join('\n');
        const ORDER_STATUSES = ['Teklif İnceleniyor', 'Proforma Onaylandı', 'Havale/EFT Bekleniyor', 'Sevkiyatta / Kargoda', 'Teslim Edildi', 'Teklif Reddedildi / İptal'];

        function getInitialDatabase() {
            return {
                settings: {
                    rateMode: 'auto',
                    rateBufferPct: 0.0,
                    tcmbBaseUSD: BASE_TCMB_USD,
                    tcmbBaseEUR: BASE_TCMB_EUR,
                    effectiveUSD: 51.32,
                    effectiveEUR: 55.03,
                    lastRateSyncAt: 0,
                    rateSourceLabel: 'TCMB Efektif Satış',
                    tcmbBulletinDate: '',
                    tiers: { standard: 3, gold: 8, integrator: 14 },
                    categoryPrompt: DEFAULT_AI_CATEGORY_PROMPT,
                    bankName: 'Garanti BBVA Kurumsal — Maslak Ticari Şube',
                    ibanUSD: 'TR42 0006 2000 4120 0009 0845 12 (USD)',
                    ibanTRY: 'TR89 0006 2000 4120 0006 2910 44 (TRY)',
                    salesWhatsapp: '905531767427',
                    salesEmail: 'Cinar.solutions@gmail.com',
                    alertWebhookUrl: '',
                    autoDispatchModal: true
                },
                dealers: [
                    { id: 'd1', username: 'netas', company: 'Netaş Telekomünikasyon Bilişim A.Ş.', vkn: 'Büyük Mükellefler V.D. / 6310049210', contact: 'Ahmet Karaca (Altyapı Direktörü)', tier: 'integrator' },
                    { id: 'd2', username: 'kocsistem', company: 'KoçSistem Bilgi ve İletişim Hizmetleri A.Ş.', vkn: 'Büyük Mükellefler V.D. / 5740021984', contact: 'Hakan Çelik (AI Altyapı Mimarı)', tier: 'gold' },
                    { id: 'd3', username: 'alfa', company: 'Alfa Kurumsal Teknoloji Çözümleri Ltd. Şti.', vkn: 'Maslak V.D. / 0490312875', contact: 'Elif Demir (Satınalma Uzmanı)', tier: 'standard' }
                ],
                inventory: [{"id": 103, "sku": "C9300-48P-A", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9300 48-Port PoE+ Network Advantage Switch", "spec": "48x 1G PoE+ (740W) · Modüler Uplink · 480 Gbps StackWise", "tags": ["PoE+ 740W", "StackWise-480", "Layer 3"], "listPriceUSD": 15376.8, "priceUSD": 15376.8, "stock": 45, "active": true, "imageUrl": "", "ports": "48x 1G PoE+ + Modüler Uplink", "throughput": "480 Gbps Stacking / 256 Gbps Switching", "power": "715W AC Platinum", "compatible": "C9300-NM-8X= · PWR-C1-715WAC-P= · STACK-T1-50CM=", "icon": "network", "configOptions": [{"sku": "C9300-NM-8X=", "group": "Uplink / Ağ Kartı", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C1-715WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C1-1100WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "STACK-T1-50CM=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "CAB-SPWR-150CM=", "group": "DAC / Kablo", "required": false, "defaultQty": 1, "note": ""}]}, {"id": 104, "sku": "C9200L-24P-4X-E", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9200L 24-Port PoE+ 4x10G Uplink Switch", "spec": "24x 1G PoE+ (370W) · 4x 10G SFP+ Sabit Uplink · Essentials", "tags": ["PoE+ 370W", "4x 10G SFP+", "Kampüs"], "listPriceUSD": 6351.12, "priceUSD": 6351.12, "stock": 1, "active": true, "imageUrl": "", "ports": "24x 1G PoE+ & 4x 10G SFP+", "throughput": "128 Gbps Anahtarlama", "power": "600W AC Dahili PSU", "compatible": "C9200L-STACK-KIT= · STACK-T4-50CM= · PWR-C5-600WAC=", "icon": "network", "configOptions": [{"sku": "C9200L-STACK-KIT=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "STACK-T4-50CM=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C5-600WAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C5-1KWAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}]}, {"id": 105, "sku": "N9K-C9336C-FX2", "brand": "Cisco", "category": "Switch", "title": "Cisco Nexus 9336C-FX2 1U 36-Port 40/100G QSFP28 Spine Switch", "spec": "36x 40/100G QSFP28 · 7.2 Tbps · VXLAN EVPN & MACsec", "tags": ["100G QSFP28", "7.2 Tbps", "Spine/Leaf"], "listPriceUSD": 55954.59, "priceUSD": 14900, "stock": 4, "active": true, "imageUrl": "", "ports": "36x 100G QSFP28 Port", "throughput": "7.2 Tbps / 2.4 Bpps", "power": "2x 1100W AC Redundant", "compatible": "QSFP-100G-SR4-S Optik Modül", "icon": "network"}, {"id": 106, "sku": "CE6881-48S6CQ", "brand": "Huawei", "category": "Switch", "title": "Huawei CloudEngine 6881 48x10G SFP+ & 6x100G QSFP28 Switch", "spec": "48x 10G SFP+ · 6x 40/100G QSFP28 · Veri Merkezi ToR", "tags": ["10G/100G", "ToR Switch", "RoCEv2"], "listPriceUSD": 12960.0, "priceUSD": 5450, "stock": 9, "active": true, "imageUrl": "", "ports": "48x 10GE SFP+ + 6x 100GE QSFP28", "throughput": "2.16 Tbps Anahtarlama", "power": "Çift Yedekli 600W AC", "compatible": "SFP-10G-SR & 100G QSFP28", "icon": "network"}, {"id": 101, "sku": "DGX-B200-8X-1440G", "brand": "NVIDIA", "category": "Server & Storage", "title": "NVIDIA DGX B200 Blackwell 8x GPU Yapay Zeka Sunucu Sistemi", "spec": "8x Blackwell GPU · 1.44TB HBM3e · 72 PFLOPS FP8 · 8x 400G NDR", "tags": ["Blackwell", "1.44TB HBM3e", "400G Fabric"], "listPriceUSD": 445000.0, "priceUSD": 385000, "stock": 2, "active": true, "imageUrl": "", "ports": "8x 400Gb/s OSFP InfiniBand/Eth", "throughput": "72 PFLOPS Eğitim / 144 PFLOPS Çıkarım", "power": "14.3 kW (6x 3000W Redundant PSU)", "compatible": "Mellanox 400G NDR OSFP Optik Kablo", "icon": "server"}, {"id": 102, "sku": "PE-XE9680-H200", "brand": "Dell", "category": "Server & Storage", "title": "Dell PowerEdge XE9680 8x NVIDIA H200 (141GB) 6U AI Server", "spec": "8x H200 SXM · 1128GB HBM3e · 2x Xeon 8592+ · 1TB DDR5", "tags": ["8x H200", "6U Rack", "LLM Ready"], "listPriceUSD": 318000.0, "priceUSD": 264000, "stock": 3, "active": true, "imageUrl": "", "ports": "8x 400GbE QSFP-DD + 2x 25GbE", "throughput": "900 GB/s NVLink GPU-to-GPU", "power": "6x 2800W Titanium Hot-Plug", "compatible": "QSFP-100G-SR4-S & Smart PDU", "icon": "server"}, {"id": 107, "sku": "CW9176I-E", "brand": "Cisco", "category": "Access Point", "title": "Cisco Catalyst CW9176I Kurumsal Wi-Fi 7 Tri-Band Access Point", "spec": "802.11be Wi-Fi 7 · 6GHz Destekli · 18 Gbps · 10G mGig Uplink", "tags": ["Wi-Fi 7", "6 GHz", "10G mGig"], "listPriceUSD": 2895.0, "priceUSD": 1390, "stock": 19, "active": true, "imageUrl": "", "ports": "1x 10G Multigigabit RJ45 (PoE++)", "throughput": "18.7 Gbps Tri-Band MLO", "power": "802.3bt UPOE / PoE+", "compatible": "Catalyst 9300 mGig Switch", "icon": "wifi"}, {"id": 108, "sku": "AE8771-WIFI7", "brand": "Huawei", "category": "Access Point", "title": "Huawei AirEngine 8771-X1T Wi-Fi 7 Akıllı Antenli Access Point", "spec": "802.11be · 12 Uzamsal Akış · 18.67 Gbps · 10GE + SFP+", "tags": ["Wi-Fi 7", "10GE SFP+", "Yüksek Yoğunluk"], "listPriceUSD": 2490.0, "priceUSD": 1120, "stock": 3, "active": true, "imageUrl": "", "ports": "1x 10GE RJ45 + 1x 10GE SFP+", "throughput": "18.67 Gbps Kablosuz", "power": "PoE++ (802.3bt)", "compatible": "10G Multimode SFP+", "icon": "wifi"}, {"id": 111, "sku": "SFP-10G-SR-S", "brand": "Cisco", "category": "SFP / Gbic", "title": "Cisco 10GBASE-SR SFP+ 850nm Multimode Optik Transceiver", "spec": "10 Gbps · MMF OM3/OM4 (400m) · LC Duplex · DOM Destekli", "tags": ["10G SFP+", "850nm MMF", "DOM"], "listPriceUSD": 886.83, "priceUSD": 145, "stock": 160, "active": true, "imageUrl": "", "ports": "LC Duplex Optik", "throughput": "10.3 Gbps Hat Hızı", "power": "< 1.0W Düşük Tüketim", "compatible": "Tüm Catalyst & Nexus SFP+ Portlar", "icon": "plug-zap"}, {"id": 112, "sku": "QSFP-100G-SR4-S", "brand": "Cisco", "category": "SFP / Gbic", "title": "Cisco 100GBASE-SR4 QSFP28 Multimode MPO-12 Optik Modül", "spec": "100 Gbps · OM4 100m · MPO-12 Konnektör · Veri Merkezi", "tags": ["100G QSFP28", "MPO-12", "Data Center"], "listPriceUSD": 2527.49, "priceUSD": 590, "stock": 38, "active": true, "imageUrl": "", "ports": "12-Fiber MPO/MTP", "throughput": "4x 25 Gbps (100GbE)", "power": "< 3.5W Optik Modül", "compatible": "Nexus 9336C & CloudEngine", "icon": "plug-zap"}, {"id": 114, "sku": "SFP-H10GB-CU3M", "brand": "Cisco", "category": "DAC Kablolar", "title": "Cisco 10GBASE-CU SFP+ 3 Metre Twinax Direct Attach (DAC) Kablo", "spec": "10 Gbps Pasif Bakır Twinax · 3m Uzunluk · Düşük Gecikmeli ToR Bağlantı", "tags": ["10G DAC", "3m Twinax", "SFP+ Kablo"], "listPriceUSD": 268.25, "priceUSD": 54, "stock": 85, "active": true, "imageUrl": "", "ports": "Çift Uçlu SFP+ Direct Attach", "throughput": "10 Gbps Tam Çift Yönlü", "power": "< 0.1W Pasif Twinax", "compatible": "Catalyst 9200/9300 & Nexus SFP+", "icon": "cable"}, {"id": 113, "sku": "C9300-STACK-KIT", "brand": "Cisco", "category": "Modüller & Kartlar", "title": "Cisco Catalyst 9300 StackWise-480 Yığınlama Adaptör ve Kablo Kiti", "spec": "2x StackWise Adaptör + 50cm Yüksek Hızlı Yığınlama Kablosu (480 Gbps)", "tags": ["480G Stack", "Stack Kablo"], "listPriceUSD": 1644.57, "priceUSD": 620, "stock": 15, "active": true, "imageUrl": "", "ports": "StackWise-480 Özel Port", "throughput": "480 Gbps Yığınlama Yolu", "power": "Pasif Donanım", "compatible": "Catalyst 9300 Serisi", "icon": "cpu"}, {"id": 109, "sku": "C8300-1N1S-4T2X", "brand": "Cisco", "category": "Router", "title": "Cisco Catalyst 8300 SD-WAN Edge Kurumsal Router (10G)", "spec": "2x 10G SFP+ & 4x 1G WAN · SD-WAN · IPsec Kriptolama", "tags": ["SD-WAN", "10G WAN", "Modüler"], "listPriceUSD": 28943.2, "priceUSD": 3890, "stock": 7, "active": true, "imageUrl": "", "ports": "2x 10G SFP+ + 4x 1G RJ45", "throughput": "5 Gbps+ SD-WAN IPsec", "power": "Dual 250W AC Yedekli", "compatible": "SFP-10G-LR-S Modül", "icon": "router"}, {"id": 110, "sku": "FPR2130-NGFW-K9", "brand": "Cisco", "category": "Router", "title": "Cisco Secure Firewall 2130 NGFW Yeni Nesil Güvenlik Duvarı", "spec": "12x 1G RJ45 + 4x 10G SFP+ · 5.4 Gbps NGFW IPS Tehdit Önleme", "tags": ["Zero-Trust", "NGFW IPS", "10G SFP+"], "listPriceUSD": 39175.98, "priceUSD": 5950, "stock": 2, "active": true, "imageUrl": "", "ports": "12x 1GbE + 4x 10G SFP+", "throughput": "5.4 Gbps NGFW IPS", "power": "Dual AC Power Supply", "compatible": "SFP-10G-SR-S Fiber Modül", "icon": "router"}, {"id": 115, "sku": "PWR-C1-715WAC-P", "brand": "Cisco", "category": "Güç Üniteleri", "title": "Cisco Catalyst 9300 715W AC 80+ Platinum Yedek Güç Kaynağı (PSU)", "spec": "715W AC Hot-Plug Redundant PSU · 80+ Platinum Verimlilik", "tags": ["715W PSU", "Hot-Plug", "Yedek Güç"], "listPriceUSD": 1455.3, "priceUSD": 465, "stock": 14, "active": true, "imageUrl": "", "ports": "C13 AC Güç Girişi", "throughput": "715W Kesintisiz Besleme", "power": "80+ Platinum Redundant", "compatible": "Catalyst 9300 Serisi Şasiler", "icon": "zap"}, {"id": 116, "sku": "C9200L-24P-4G-E", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9200L 24-Port PoE+ 4x1G Uplink Switch", "spec": "24x 1G PoE+ (370W) · 4x 1G SFP Sabit Uplink · StackWise-80", "tags": ["Catalyst 9200L", "PoE+ 370W", "StackWise-80"], "listPriceUSD": 4136.16, "priceUSD": 4136.16, "stock": 14, "active": true, "imageUrl": "", "ports": "24x 1G PoE+ & 4x 1G SFP", "throughput": "80 Gbps Stack / 56 Gbps", "power": "370W PoE+ Dahili PSU", "compatible": "C9200L-STACK-KIT= · STACK-T4-50CM= · PWR-C5-600WAC=", "icon": "network", "configOptions": [{"sku": "C9200L-STACK-KIT=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "STACK-T4-50CM=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C5-600WAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C5-1KWAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}]}, {"id": 117, "sku": "C9200L-48P-4X-E", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9200L 48-Port PoE+ 4x10G Uplink Switch", "spec": "48x 1G PoE+ (740W) · 4x 10G SFP+ Sabit Uplink · StackWise-80", "tags": ["Catalyst 9200L", "PoE+ 740W", "4x 10G SFP+"], "listPriceUSD": 10963.0, "priceUSD": 2980, "stock": 14, "active": true, "imageUrl": "", "ports": "48x 1G PoE+ & 4x 10G SFP+", "throughput": "176 Gbps Anahtarlama", "power": "740W PoE+ AC PSU", "compatible": "SFP-10G-SR-S & C9200L-STACK-KIT", "icon": "network"}, {"id": 118, "sku": "C9200L-48T-4G-E", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9200L 48-Port Data 4x1G Uplink Switch", "spec": "48x 1G Data · 4x 1G SFP Sabit Uplink · Network Essentials · StackWise-80", "tags": ["Catalyst 9200L", "48 Port Data", "StackWise-80"], "listPriceUSD": 4950.57, "priceUSD": 4950.57, "stock": 9, "active": true, "imageUrl": "", "ports": "48x 1G RJ45 & 4x 1G SFP", "throughput": "104 Gbps Anahtarlama", "power": "125W AC Dahili PSU", "compatible": "C9200L-STACK-KIT= · STACK-T4-50CM= · PWR-C5-600WAC=", "icon": "network", "configOptions": [{"sku": "C9200L-STACK-KIT=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "STACK-T4-50CM=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C5-600WAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C5-1KWAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}]}, {"id": 119, "sku": "C9300L-24P-4X-E", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9300L 24-Port PoE+ 4x10G Sabit Uplink Switch", "spec": "24x 1G PoE+ (505W) · 4x 10G SFP+ Sabit Uplink · StackWise-320", "tags": ["Catalyst 9300L", "PoE+ 505W", "StackWise-320"], "listPriceUSD": 10120.78, "priceUSD": 10120.78, "stock": 1, "active": true, "imageUrl": "", "ports": "24x 1G PoE+ & 4x 10G SFP+", "throughput": "320 Gbps Stack / 128 Gbps", "power": "715W AC Platinum PSU", "compatible": "PWR-C1-715WAC-P= · PWR-C1-1100WAC-P= · 10G SFP+", "icon": "network", "configOptions": [{"sku": "PWR-C1-715WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C1-1100WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}]}, {"id": 120, "sku": "C9300L-48P-4X-E", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9300L 48-Port PoE+ 4x10G Sabit Uplink Switch", "spec": "48x 1G PoE+ (505W) · 4x 10G SFP+ Sabit Uplink · StackWise-320", "tags": ["Catalyst 9300L", "4x 10G SFP+", "StackWise-320"], "listPriceUSD": 14878.18, "priceUSD": 14878.18, "stock": 1, "active": true, "imageUrl": "", "ports": "48x 1G PoE+ & 4x 10G SFP+", "throughput": "320 Gbps Stack / 176 Gbps", "power": "715W AC Platinum PSU", "compatible": "PWR-C1-715WAC-P= · PWR-C1-1100WAC-P= · 10G SFP+", "icon": "network", "configOptions": [{"sku": "PWR-C1-715WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C1-1100WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}]}, {"id": 121, "sku": "C9300-24P-E", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9300 24-Port PoE+ Modüler Uplink Switch", "spec": "24x 1G PoE+ (445W) · Modüler Uplink · StackWise-480", "tags": ["Catalyst 9300", "PoE+ 445W", "StackWise-480"], "listPriceUSD": 8933.0, "priceUSD": 2650, "stock": 1, "active": true, "imageUrl": "", "ports": "24x 1G PoE+ + Modüler NM Slot", "throughput": "480 Gbps Stack / 208 Gbps", "power": "715W AC Platinum", "compatible": "C9300-NM-8X & C9300-STACK-KIT", "icon": "network"}, {"id": 122, "sku": "C9500-48Y4C-A", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9500 48-Port 1/10/25G + 4x 40/100G Core Switch", "spec": "48x 1/10/25G SFP28 + 4x 40/100G QSFP28 · StackWise Virtual · Advantage", "tags": ["Catalyst 9500", "25G/100G Core", "StackWise Virtual"], "listPriceUSD": 38971.0, "priceUSD": 11400, "stock": 2, "active": true, "imageUrl": "", "ports": "48x 25G SFP28 + 4x 100G QSFP28", "throughput": "3.2 Tbps Core Anahtarlama", "power": "2x 650W AC Redundant", "compatible": "SFP-25G-SR-S & QSFP-100G-SR4-S", "icon": "network"}, {"id": 123, "sku": "CBS250-48T-4X-EU", "brand": "Cisco", "category": "Switch", "title": "Cisco Business CBS250 Smart 48-Port GE 4x10G SFP+ Switch", "spec": "48x 1G RJ45 · 4x 10G SFP+ Sabit Uplink · Smart L2/L3 Static", "tags": ["Business (CBS)", "4x 10G SFP+", "Smart Switch"], "listPriceUSD": 1058.0, "priceUSD": 485, "stock": 2, "active": true, "imageUrl": "", "ports": "48x 1G GE + 4x 10G SFP+", "throughput": "176 Gbps Anahtarlama", "power": "Dahili 100-240V AC", "compatible": "SFP-10G-SR-S & SFP-H10GB-CU3M", "icon": "network"}, {"id": 124, "sku": "IE-3300-8P2S-E", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst IE3300 Rugged 8-Port PoE+ 2x1G SFP Endüstriyel Switch", "spec": "8x 1G PoE+ (240W) · 2x 1G SFP · DIN Ray IP30 Endüstriyel Saha", "tags": ["Endüstriyel (IE)", "PoE+ 240W", "DIN Rail"], "listPriceUSD": 4680.0, "priceUSD": 1690, "stock": 6, "active": true, "imageUrl": "", "ports": "8x 1G PoE+ + 2x 1G SFP", "throughput": "Endüstriyel Ring / PROFINET", "power": "DC Çift Giriş Endüstriyel", "compatible": "GLC-FE-100FX-RGD", "icon": "network"}, {"id": 125, "sku": "S5735-L48P4XE-A-V2", "brand": "Huawei", "category": "Switch", "title": "Huawei CloudEngine S5735-L-V2 48-Port PoE+ 4x10G SFP+ Switch", "spec": "48x 1G PoE+ (380W) · 4x 10G SFP+ Uplink · iStack Yığınlama", "tags": ["CloudEngine S5735-L-V2", "PoE+ 380W", "iStack"], "listPriceUSD": 3890.0, "priceUSD": 1240, "stock": 15, "active": true, "imageUrl": "", "ports": "48x 1G PoE+ + 4x 10GE SFP+", "throughput": "176 Gbps / iStack", "power": "PoE+ AC Dahili", "compatible": "10G SFP+ Optik & DAC", "icon": "network"}, {"id": 126, "sku": "C8200-1N-4T", "brand": "Cisco", "category": "Router", "title": "Cisco Catalyst 8200 1RU 4x1G WAN SD-WAN Edge Şube Router", "spec": "2x 1G SFP + 2x 1G RJ45 WAN · 1 Gbps IPsec SD-WAN · NIM Slot", "tags": ["Catalyst 8200", "SD-WAN", "Şube WAN"], "listPriceUSD": 9450.0, "priceUSD": 1890, "stock": 11, "active": true, "imageUrl": "", "ports": "2x 1G SFP + 2x 1G RJ45", "throughput": "1 Gbps SD-WAN IPsec", "power": "Dahili AC Güç", "compatible": "GLC-LH-SMD & NIM-4MFT-T1/E1", "icon": "router"}, {"id": 127, "sku": "FPR1120-NGFW-K9", "brand": "Cisco", "category": "Router", "title": "Cisco Secure Firewall 1120 NGFW Yeni Nesil Güvenlik Duvarı", "spec": "8x 1G RJ45 + 4x 1G/10G SFP · 2.3 Gbps NGFW IPS Tehdit Önleme", "tags": ["Secure Firewall 1100", "NGFW IPS", "Zero-Trust"], "listPriceUSD": 7680.0, "priceUSD": 2250, "stock": 8, "active": true, "imageUrl": "", "ports": "8x 1G RJ45 + 4x SFP", "throughput": "2.3 Gbps NGFW Threat IPS", "power": "Dahili AC PSU", "compatible": "GLC-SX-MMD & Smart License", "icon": "router"}, {"id": 128, "sku": "CW9166I-ROW", "brand": "Cisco", "category": "Access Point", "title": "Cisco Catalyst CW9166I Wi-Fi 6E Tri-Band Kurumsal Access Point", "spec": "802.11ax Wi-Fi 6E · 6GHz Tri-Band 4x4 · 5G mGig Uplink · Çevresel Sensör", "tags": ["Catalyst 9166", "Wi-Fi 6E", "5G mGig"], "listPriceUSD": 2195.0, "priceUSD": 890, "stock": 26, "active": true, "imageUrl": "", "ports": "1x 5G Multigigabit PoE+", "throughput": "7.78 Gbps Tri-Band", "power": "802.3at PoE+", "compatible": "Catalyst 9200/9300 PoE+", "icon": "wifi"}, {"id": 129, "sku": "GLC-LH-SMD", "brand": "Cisco", "category": "SFP / Gbic", "title": "Cisco 1000BASE-LX/LH SFP 1310nm 10km Singlemode Optik Modül", "spec": "1 Gbps · SMF 10km / MMF 550m · LC Duplex · DOM Destekli", "tags": ["1G SFP", "10km Singlemode", "DOM"], "listPriceUSD": 995.0, "priceUSD": 95, "stock": 95, "active": true, "imageUrl": "", "ports": "LC Duplex Optik", "throughput": "1.25 Gbps Hat Hızı", "power": "< 1.0W Optik", "compatible": "Catalyst 9200L/9300/8200 SFP", "icon": "plug-zap"}, {"id": 130, "sku": "SFP-25G-SR-S", "brand": "Cisco", "category": "SFP / Gbic", "title": "Cisco 25GBASE-SR SFP28 850nm Multimode Veri Merkezi Optik Modül", "spec": "25 Gbps · OM4 100m · LC Duplex · Sunucu & Core Uplink", "tags": ["25G SFP28", "850nm MMF", "Core/DC"], "listPriceUSD": 1695.0, "priceUSD": 275, "stock": 54, "active": true, "imageUrl": "", "ports": "LC Duplex SFP28", "throughput": "25.78 Gbps Hat Hızı", "power": "< 1.2W Optik", "compatible": "Catalyst 9500 & Nexus SFP28", "icon": "plug-zap"}, {"id": 131, "sku": "C9300-NM-8X", "brand": "Cisco", "category": "Modüller & Kartlar", "title": "Cisco Catalyst 9300 8x 10G SFP+ Modüler Ağ Uplink Kartı", "spec": "8x 10G/1G SFP+ Port · Catalyst 9300 Modüler Uplink Yuvası", "tags": ["Ağ Modülleri", "8x 10G SFP+", "Catalyst 9300"], "listPriceUSD": 3260.0, "priceUSD": 1150, "stock": 12, "active": true, "imageUrl": "", "ports": "8x 10G SFP+ Modüler", "throughput": "80 Gbps Tam Hat Hızı", "power": "Şasi Üzerinden Hot-Plug", "compatible": "C9300-24P / C9300-48P Şasiler", "icon": "cpu"}, {"id": 2001, "sku": "C9300-48U-A", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9300 48-port UPOE, Network Advantage", "spec": "Catalyst 9300 48-port UPOE, Network Advantage · Orijinal Kapalı Kutu", "tags": ["Switch", "Cisco"], "listPriceUSD": 17028.26, "priceUSD": 17028.26, "stock": 14, "active": true, "imageUrl": "", "ports": "48x 1G UPOE + Modüler Uplink", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "C9300-NM-8X= · PWR-C1-715WAC-P= · STACK-T1-50CM=", "configOptions": [{"sku": "C9300-NM-8X=", "group": "Uplink / Ağ Kartı", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C1-715WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C1-1100WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "STACK-T1-50CM=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "CAB-SPWR-150CM=", "group": "DAC / Kablo", "required": false, "defaultQty": 1, "note": ""}], "icon": "network"}, {"id": 2002, "sku": "C9300-24U-A", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9300 24-port UPOE, Network Advantage", "spec": "Catalyst 9300 24-port UPOE, Network Advantage · Orijinal Kapalı Kutu", "tags": ["Switch", "Cisco"], "listPriceUSD": 9759.56, "priceUSD": 9759.56, "stock": 10, "active": true, "imageUrl": "", "ports": "24x 1G UPOE + Modüler Uplink", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "C9300-NM-8X= · PWR-C1-715WAC-P= · STACK-T1-50CM=", "configOptions": [{"sku": "C9300-NM-8X=", "group": "Uplink / Ağ Kartı", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C1-715WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C1-1100WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "STACK-T1-50CM=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "CAB-SPWR-150CM=", "group": "DAC / Kablo", "required": false, "defaultQty": 1, "note": ""}], "icon": "network"}, {"id": 2004, "sku": "C9200L-24P-4G-A", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9200L 24-port PoE+, 4 x 1G, Network Advantage", "spec": "Catalyst 9200L 24-port PoE+, 4 x 1G, Network Advantage · Orijinal Kapalı Kutu", "tags": ["Switch", "Cisco"], "listPriceUSD": 4136.16, "priceUSD": 4136.16, "stock": 13, "active": true, "imageUrl": "", "ports": "24x 1G PoE+ & 4x 1G SFP", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "C9200L-STACK-KIT= · STACK-T4-50CM= · PWR-C5-600WAC=", "configOptions": [{"sku": "C9200L-STACK-KIT=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "STACK-T4-50CM=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C5-600WAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C5-1KWAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}], "icon": "network"}, {"id": 2005, "sku": "C9200L-48PXG-4X-E", "brand": "Cisco", "category": "Switch", "title": "Cisco C9200L 48-p 12xmGig, 36x1G, 4x10G PoE+, Network Essentials", "spec": "C9200L 48-p 12xmGig, 36x1G, 4x10G PoE+, Network Essentials · Orijinal Kapalı Kutu", "tags": ["Switch", "Cisco"], "listPriceUSD": 15642.11, "priceUSD": 15642.11, "stock": 1, "active": true, "imageUrl": "", "ports": "12x mGig + 36x 1G PoE+ & 4x 10G SFP+", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "C9200L-STACK-KIT= · STACK-T4-50CM= · PWR-C5-600WAC=", "configOptions": [{"sku": "C9200L-STACK-KIT=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "STACK-T4-50CM=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C5-600WAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C5-1KWAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}], "icon": "network"}, {"id": 2008, "sku": "C9200L-48P-4G-E", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9200L 48-port PoE+, 4 x 1G, Network Essentials", "spec": "Catalyst 9200L 48-port PoE+, 4 x 1G, Network Essentials · Orijinal Kapalı Kutu", "tags": ["Switch", "Cisco"], "listPriceUSD": 8747.63, "priceUSD": 8747.63, "stock": 22, "active": true, "imageUrl": "", "ports": "48x 1G PoE+ & 4x 1G SFP", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "C9200L-STACK-KIT= · STACK-T4-50CM= · PWR-C5-600WAC=", "configOptions": [{"sku": "C9200L-STACK-KIT=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "STACK-T4-50CM=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C5-600WAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C5-1KWAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}], "icon": "network"}, {"id": 2009, "sku": "C8200L-1N-4T", "brand": "Cisco", "category": "Router", "title": "Cisco Catalyst 8200L with 1-NIM slot and 4x1G WAN ports", "spec": "Cisco Catalyst 8200L with 1-NIM slot and 4x1G WAN ports · Orijinal Kapalı Kutu", "tags": ["Router", "Cisco"], "listPriceUSD": 3086.94, "priceUSD": 3086.94, "stock": 2, "active": true, "imageUrl": "", "ports": "4x 1G WAN + 1x NIM Slot", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "router"}, {"id": 2010, "sku": "IE-4010-4S24P-RF", "brand": "Cisco", "category": "Switch", "title": "Cisco IE4010 4x1G SFP,24 10/100/1000 GE PoE LANBase REMANUFACTURED", "spec": "IE4010 4x1G SFP,24 10/100/1000 GE PoE LANBase REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)", "tags": ["Switch", "Cisco"], "listPriceUSD": 8504.36, "priceUSD": 8504.36, "stock": 1, "active": true, "imageUrl": "", "ports": "24x 1G PoE+ & 4x 1G SFP", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "PWR-IE170W-PC-AC= · Endüstriyel SFP Modül", "configOptions": [{"sku": "PWR-IE170W-PC-AC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}], "icon": "network"}, {"id": 2011, "sku": "C9200-48P-A", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9200 48-port PoE+, Network Advantage", "spec": "Catalyst 9200 48-port PoE+, Network Advantage · Orijinal Kapalı Kutu", "tags": ["Switch", "Cisco"], "listPriceUSD": 10558.7, "priceUSD": 10558.7, "stock": 1, "active": true, "imageUrl": "", "ports": "48x 1G PoE+ + Modüler Uplink", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "C9200-NM-4X= · PWR-C6-1KWAC= · STACK-T4-50CM=", "configOptions": [{"sku": "C9200-NM-4X=", "group": "Uplink / Ağ Kartı", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C6-1KWAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "STACK-T4-50CM=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}], "icon": "network"}, {"id": 2012, "sku": "C9300-NM-8X=", "brand": "Cisco", "category": "Modüller & Kartlar", "title": "Cisco Catalyst 9300 8 x 10GE Network Module, spare", "spec": "Catalyst 9300 8 x 10GE Network Module, spare · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 3213.5, "priceUSD": 3213.5, "stock": 70, "active": true, "imageUrl": "", "ports": "8x 10G SFP+ Modüler Uplink", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "cpu"}, {"id": 2013, "sku": "C9300-NM-4G=", "brand": "Cisco", "category": "Modüller & Kartlar", "title": "Cisco Catalyst 9300 4 x 1GE Network Module, spare", "spec": "Catalyst 9300 4 x 1GE Network Module, spare · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 680.51, "priceUSD": 680.51, "stock": 1, "active": true, "imageUrl": "", "ports": "4x 1G SFP Modüler Uplink", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "cpu"}, {"id": 2014, "sku": "C9300X-NM-8Y=", "brand": "Cisco", "category": "Modüller & Kartlar", "title": "Cisco Catalyst 9300 8 x 10G/25G Network Module SFP+/SFP28", "spec": "Catalyst 9300 8 x 10G/25G Network Module SFP+/SFP28 · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 3213.5, "priceUSD": 3213.5, "stock": 3, "active": true, "imageUrl": "", "ports": "8x 10G/25G SFP28 Modüler Uplink", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "cpu"}, {"id": 2015, "sku": "C3850-NM-4-10G-RF", "brand": "Cisco", "category": "Modüller & Kartlar", "title": "Cisco Catalyst 3850 4 x 10GE Network Module REMANUFACTURED", "spec": "Cisco Catalyst 3850 4 x 10GE Network Module REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 4704.26, "priceUSD": 4704.26, "stock": 20, "active": true, "imageUrl": "", "ports": "4x 10G SFP+ Modüler Uplink", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "cpu"}, {"id": 2016, "sku": "C3850-NM-4-1G-RF", "brand": "Cisco", "category": "Modüller & Kartlar", "title": "Cisco Catalyst 3850 4 x 1GE Network Module REMANUFACTURED", "spec": "Cisco Catalyst 3850 4 x 1GE Network Module REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 514.23, "priceUSD": 514.23, "stock": 20, "active": true, "imageUrl": "", "ports": "4x 1G SFP Modüler Uplink", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "cpu"}, {"id": 2017, "sku": "C9200-NM-4G=", "brand": "Cisco", "category": "Modüller & Kartlar", "title": "Cisco Catalyst 9200 4 x 1G Network Module", "spec": "Catalyst 9200 4 x 1G Network Module · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 657.4, "priceUSD": 657.4, "stock": 2, "active": true, "imageUrl": "", "ports": "4x 1G SFP Modüler Uplink", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "C9200-NM-4X= · PWR-C6-1KWAC= · STACK-T4-50CM=", "configOptions": [{"sku": "C9200-NM-4X=", "group": "Uplink / Ağ Kartı", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C6-1KWAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "STACK-T4-50CM=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}], "icon": "cpu"}, {"id": 2018, "sku": "C9200-NM-4X=", "brand": "Cisco", "category": "Modüller & Kartlar", "title": "Cisco Catalyst 9200 4 x 10G Network Module", "spec": "Catalyst 9200 4 x 10G Network Module · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 2578.21, "priceUSD": 2578.21, "stock": 9, "active": true, "imageUrl": "", "ports": "4x 10G SFP+ Modüler Uplink", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "C9200-NM-4X= · PWR-C6-1KWAC= · STACK-T4-50CM=", "configOptions": [{"sku": "C9200-NM-4X=", "group": "Uplink / Ağ Kartı", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C6-1KWAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "STACK-T4-50CM=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}], "icon": "cpu"}, {"id": 2020, "sku": "C9300-48P-E", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9300 48-port PoE+, Network Essentials", "spec": "Catalyst 9300 48-port PoE+, Network Essentials · Orijinal Kapalı Kutu", "tags": ["Switch", "Cisco"], "listPriceUSD": 15376.8, "priceUSD": 15376.8, "stock": 1, "active": true, "imageUrl": "", "ports": "48x 1G PoE+ + Modüler Uplink", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "C9300-NM-8X= · PWR-C1-715WAC-P= · STACK-T1-50CM=", "configOptions": [{"sku": "C9300-NM-8X=", "group": "Uplink / Ağ Kartı", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C1-715WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C1-1100WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "STACK-T1-50CM=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "CAB-SPWR-150CM=", "group": "DAC / Kablo", "required": false, "defaultQty": 1, "note": ""}], "icon": "network"}, {"id": 2022, "sku": "C9300L-48P-4X-A", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9300L 48p PoE, Network Advantage,4x10G Uplink", "spec": "Catalyst 9300L 48p PoE, Network Advantage,4x10G Uplink · Orijinal Kapalı Kutu", "tags": ["Switch", "Cisco"], "listPriceUSD": 14878.18, "priceUSD": 14878.18, "stock": 1, "active": true, "imageUrl": "", "ports": "48x 1G PoE+ & 4x 10G SFP+", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "PWR-C1-715WAC-P= · PWR-C1-1100WAC-P= · 10G SFP+", "configOptions": [{"sku": "PWR-C1-715WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C1-1100WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}], "icon": "network"}, {"id": 2024, "sku": "C9300L-24P-4X-A", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9300L 24p PoE, Network Advantage ,4x10G Uplink", "spec": "Catalyst 9300L 24p PoE, Network Advantage ,4x10G Uplink · Orijinal Kapalı Kutu", "tags": ["Switch", "Cisco"], "listPriceUSD": 10120.78, "priceUSD": 10120.78, "stock": 1, "active": true, "imageUrl": "", "ports": "24x 1G PoE+ & 4x 10G SFP+", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "PWR-C1-715WAC-P= · PWR-C1-1100WAC-P= · 10G SFP+", "configOptions": [{"sku": "PWR-C1-715WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C1-1100WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}], "icon": "network"}, {"id": 2025, "sku": "C9300-24T-E", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9300 24-port data only, Network Essentials", "spec": "Catalyst 9300 24-port data only, Network Essentials · Orijinal Kapalı Kutu", "tags": ["Switch", "Cisco"], "listPriceUSD": 7607.35, "priceUSD": 7607.35, "stock": 2, "active": true, "imageUrl": "", "ports": "24x 1G RJ45 + Modüler Uplink", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "C9300-NM-8X= · PWR-C1-715WAC-P= · STACK-T1-50CM=", "configOptions": [{"sku": "C9300-NM-8X=", "group": "Uplink / Ağ Kartı", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C1-715WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C1-1100WAC-P=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "STACK-T1-50CM=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "CAB-SPWR-150CM=", "group": "DAC / Kablo", "required": false, "defaultQty": 1, "note": ""}], "icon": "network"}, {"id": 2026, "sku": "C9K-PWR-650WAC-R=", "brand": "Cisco", "category": "Güç Üniteleri", "title": "Cisco 650W AC Config 4 Power Supply front to back cooling", "spec": "650W AC Config 4 Power Supply front to back cooling · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 2837.31, "priceUSD": 2837.31, "stock": 16, "active": true, "imageUrl": "", "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "zap"}, {"id": 2027, "sku": "PWR-C1-715WAC-P=", "brand": "Cisco", "category": "Güç Üniteleri", "title": "Cisco 715W AC 80+ platinum Config 1 Power Supply Spare", "spec": "715W AC 80+ platinum Config 1 Power Supply Spare · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 1575.24, "priceUSD": 1575.24, "stock": 12, "active": true, "imageUrl": "", "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "zap"}, {"id": 2028, "sku": "PWR-C1-350WAC-P=", "brand": "Cisco", "category": "Güç Üniteleri", "title": "Cisco 350W AC 80+ platinum Config 1 Power Supply Spare", "spec": "350W AC 80+ platinum Config 1 Power Supply Spare · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 819.12, "priceUSD": 819.12, "stock": 7, "active": true, "imageUrl": "", "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "zap"}, {"id": 2029, "sku": "PWR-CC1-230WAC=", "brand": "Cisco", "category": "Güç Üniteleri", "title": "Cisco 230W AC Power Supply with PoE", "spec": "230W AC Power Supply with PoE · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 1787.93, "priceUSD": 1787.93, "stock": 4, "active": true, "imageUrl": "", "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "zap"}, {"id": 2030, "sku": "PWR-C5-125WAC=", "brand": "Cisco", "category": "Güç Üniteleri", "title": "Cisco 125W AC Config 5 Power Supply", "spec": "125W AC Config 5 Power Supply · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 2004.86, "priceUSD": 2004.86, "stock": 19, "active": true, "imageUrl": "", "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "zap"}, {"id": 2031, "sku": "PWR-C5-1KWAC=", "brand": "Cisco", "category": "Güç Üniteleri", "title": "Cisco 1KW AC Config 5 Power Supply", "spec": "1KW AC Config 5 Power Supply · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 4296.13, "priceUSD": 4296.13, "stock": 30, "active": true, "imageUrl": "", "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "zap"}, {"id": 2032, "sku": "PWR-C5-600WAC=", "brand": "Cisco", "category": "Güç Üniteleri", "title": "Cisco 600W AC Config 5 Power Supply", "spec": "600W AC Config 5 Power Supply · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 2864.09, "priceUSD": 2864.09, "stock": 2, "active": true, "imageUrl": "", "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "zap"}, {"id": 2033, "sku": "PWR-C6-125WAC=", "brand": "Cisco", "category": "Güç Üniteleri", "title": "Cisco 125W AC Config 6 Power Supply", "spec": "125W AC Config 6 Power Supply · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 1074.04, "priceUSD": 1074.04, "stock": 25, "active": true, "imageUrl": "", "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "zap"}, {"id": 2034, "sku": "PWR-C6-1KWAC=", "brand": "Cisco", "category": "Güç Üniteleri", "title": "Cisco 1KW AC Config 6 Power Supply", "spec": "1KW AC Config 6 Power Supply · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 2577.68, "priceUSD": 2577.68, "stock": 10, "active": true, "imageUrl": "", "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "zap"}, {"id": 2035, "sku": "PWR-C1-1100WAC-P=", "brand": "Cisco", "category": "Güç Üniteleri", "title": "Cisco 1100W AC 80+ platinum Config 1 Power Supply Spare", "spec": "1100W AC 80+ platinum Config 1 Power Supply Spare · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 2394.37, "priceUSD": 2394.37, "stock": 20, "active": true, "imageUrl": "", "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "zap"}, {"id": 2036, "sku": "AIR-PWRINJ6=", "brand": "Cisco", "category": "Güç Üniteleri", "title": "Cisco Power Injector (802.3at)  for Aironet Access Points", "spec": "Power Injector (802.3at)  for Aironet Access Points · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 197.58, "priceUSD": 197.58, "stock": 4, "active": true, "imageUrl": "", "ports": "Kurumsal Donanım Arabirimi", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "zap"}, {"id": 2037, "sku": "AIR-AP2802E-EK9-RF", "brand": "Cisco", "category": "Access Point", "title": "Cisco 802.11ac W2 w/CA;4x4:3;Ext Ant;2xGbE,E Domain REMANUFACTURED", "spec": "802.11ac W2 w/CA;4x4:3;Ext Ant;2xGbE,E Domain REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)", "tags": ["AP", "Cisco"], "listPriceUSD": 1448.47, "priceUSD": 1448.47, "stock": 48, "active": true, "imageUrl": "", "ports": "2x 1GbE RJ45 (802.11ac Wave 2)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "AIR-PWRINJ6= · Catalyst PoE+ Switch", "configOptions": [{"sku": "AIR-PWRINJ6=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}], "icon": "wifi"}, {"id": 2038, "sku": "AIR-AP2802I-EK9-RF", "brand": "Cisco", "category": "Access Point", "title": "Cisco 802.11ac W2 AP w/CA; 4x4:3; Int Ant; 2xGbE E REMANUFACTURED", "spec": "802.11ac W2 AP w/CA; 4x4:3; Int Ant; 2xGbE E REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)", "tags": ["AP", "Cisco"], "listPriceUSD": 1368.28, "priceUSD": 1368.28, "stock": 2, "active": true, "imageUrl": "", "ports": "2x 1GbE RJ45 (802.11ac Wave 2)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "AIR-PWRINJ6= · Catalyst PoE+ Switch", "configOptions": [{"sku": "AIR-PWRINJ6=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}], "icon": "wifi"}, {"id": 2039, "sku": "IE-1000-4P2S-LM", "brand": "Cisco", "category": "Switch", "title": "Cisco IE1000 with 4 FE Copper PoE+ ports and 2 GE SFP uplinks", "spec": "IE1000 with 4 FE Copper PoE+ ports and 2 GE SFP uplinks · Orijinal Kapalı Kutu", "tags": ["Switch", "Cisco"], "listPriceUSD": 2351.41, "priceUSD": 2351.41, "stock": 6, "active": true, "imageUrl": "", "ports": "4x FE PoE+ & 2x 1G SFP", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "PWR-IE170W-PC-AC= · Endüstriyel SFP Modül", "configOptions": [{"sku": "PWR-IE170W-PC-AC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}], "icon": "network"}, {"id": 2040, "sku": "WS-C3850-48XS-S-RF", "brand": "Cisco", "category": "Switch", "title": "Cisco Cat 3850 48 Port 10G Fiber SW IP Base REMANUFACTURED", "spec": "Cisco Cat 3850 48 Port 10G Fiber SW IP Base REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)", "tags": ["Switch", "Cisco"], "listPriceUSD": 30978.17, "priceUSD": 30978.17, "stock": 1, "active": true, "imageUrl": "", "ports": "48x 10G SFP+ Fiber", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "network"}, {"id": 2041, "sku": "N3K-C31108PC-V-RF", "brand": "Cisco", "category": "Switch", "title": "Cisco Nexus31108-VXLAN, 48xSFP+&6C/6Q QSFP prts REMANUFACTURED", "spec": "Nexus31108-VXLAN, 48xSFP+&6C/6Q QSFP prts REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)", "tags": ["Switch", "Cisco"], "listPriceUSD": 16846.33, "priceUSD": 16846.33, "stock": 1, "active": true, "imageUrl": "", "ports": "48x 10G SFP+ & 6x 40/100G QSFP", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "network"}, {"id": 2042, "sku": "STACK-T1-1M=", "brand": "Cisco", "category": "DAC Kablolar", "title": "Cisco 1M Type 1 Stacking Cable", "spec": "1M Type 1 Stacking Cable · Orijinal Kapalı Kutu", "tags": ["DAC Kablo", "Cisco"], "listPriceUSD": 291.11, "priceUSD": 291.11, "stock": 15, "active": true, "imageUrl": "", "ports": "StackWise-480 Kablo", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "cable"}, {"id": 2043, "sku": "STACK-T1-3M=", "brand": "Cisco", "category": "DAC Kablolar", "title": "Cisco 3M Type 1 Stacking Cable", "spec": "3M Type 1 Stacking Cable · Orijinal Kapalı Kutu", "tags": ["DAC Kablo", "Cisco"], "listPriceUSD": 436.68, "priceUSD": 436.68, "stock": 5, "active": true, "imageUrl": "", "ports": "StackWise-480 Kablo", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "cable"}, {"id": 2044, "sku": "STACK-T1-50CM=", "brand": "Cisco", "category": "DAC Kablolar", "title": "Cisco 50CM Type 1 Stacking Cable", "spec": "50CM Type 1 Stacking Cable · Orijinal Kapalı Kutu", "tags": ["DAC Kablo", "Cisco"], "listPriceUSD": 132.33, "priceUSD": 132.33, "stock": 7, "active": true, "imageUrl": "", "ports": "StackWise-480 Kablo", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "cable"}, {"id": 2045, "sku": "CAB-SPWR-150CM=", "brand": "Cisco", "category": "DAC Kablolar", "title": "Cisco Catalyst Stack Power Cable 150 CM Spare", "spec": "Catalyst Stack Power Cable 150 CM Spare · Orijinal Kapalı Kutu", "tags": ["DAC Kablo", "Cisco"], "listPriceUSD": 271.25, "priceUSD": 271.25, "stock": 3, "active": true, "imageUrl": "", "ports": "StackPower 150cm Kablo", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "cable"}, {"id": 2046, "sku": "C9200L-STACK-KIT=", "brand": "Cisco", "category": "Modüller & Kartlar", "title": "Cisco Catalyst 9200L Stack Module", "spec": "Cisco Catalyst 9200L Stack Module · Orijinal Kapalı Kutu", "tags": ["DAC Kablo", "Cisco"], "listPriceUSD": 1628.51, "priceUSD": 1628.51, "stock": 110, "active": true, "imageUrl": "", "ports": "Catalyst 9200L Stack Modülü + Kablo", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "C9200L-STACK-KIT= · STACK-T4-50CM= · PWR-C5-600WAC=", "configOptions": [{"sku": "C9200L-STACK-KIT=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "STACK-T4-50CM=", "group": "Stack Kit", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C5-600WAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}, {"sku": "PWR-C5-1KWAC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}], "icon": "cpu"}, {"id": 2047, "sku": "STACK-T4-3M=", "brand": "Cisco", "category": "DAC Kablolar", "title": "Cisco 3M Type 4 Stacking Cable", "spec": "3M Type 4 Stacking Cable · Orijinal Kapalı Kutu", "tags": ["DAC Kablo", "Cisco"], "listPriceUSD": 429.61, "priceUSD": 429.61, "stock": 13, "active": true, "imageUrl": "", "ports": "StackWise-80 / 160 Kablo", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "cable"}, {"id": 2048, "sku": "STACK-T4-1M=", "brand": "Cisco", "category": "DAC Kablolar", "title": "Cisco 1M Type 4 Stacking Cable", "spec": "1M Type 4 Stacking Cable · Orijinal Kapalı Kutu", "tags": ["DAC Kablo", "Cisco"], "listPriceUSD": 286.42, "priceUSD": 286.42, "stock": 42, "active": true, "imageUrl": "", "ports": "StackWise-80 / 160 Kablo", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "cable"}, {"id": 2049, "sku": "STACK-T4-50CM=", "brand": "Cisco", "category": "DAC Kablolar", "title": "Cisco 50CM Type 4 Stacking Cable", "spec": "50CM Type 4 Stacking Cable · Orijinal Kapalı Kutu", "tags": ["DAC Kablo", "Cisco"], "listPriceUSD": 143.2, "priceUSD": 143.2, "stock": 66, "active": true, "imageUrl": "", "ports": "StackWise-80 / 160 Kablo", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "cable"}, {"id": 2050, "sku": "PWR-IE170W-PC-AC=", "brand": "Cisco", "category": "Güç Üniteleri", "title": "Cisco 170W AC to DC or High DC to DC Power Supply", "spec": "170W AC to DC or High DC to DC Power Supply · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 2090.39, "priceUSD": 2090.39, "stock": 2, "active": true, "imageUrl": "", "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "zap"}, {"id": 2051, "sku": "IE-3200-8P2S-E", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst IE3200 with 8 GE PoE+ & 2 GE SFP, Fixed System, NE", "spec": "Catalyst IE3200 with 8 GE PoE+ & 2 GE SFP, Fixed System, NE · Orijinal Kapalı Kutu", "tags": ["Switch", "Cisco"], "listPriceUSD": 9704.45, "priceUSD": 9704.45, "stock": 1, "active": true, "imageUrl": "", "ports": "8x 1G PoE+ & 2x 1G SFP", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "PWR-IE170W-PC-AC= · Endüstriyel SFP Modül", "configOptions": [{"sku": "PWR-IE170W-PC-AC=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}], "icon": "network"}, {"id": 2052, "sku": "C9130AXI-E", "brand": "Cisco", "category": "Access Point", "title": "Cisco Catalyst 9130AX Series", "spec": "Cisco Catalyst 9130AX Series · Orijinal Kapalı Kutu", "tags": ["AP", "Cisco"], "listPriceUSD": 3527.18, "priceUSD": 3527.18, "stock": 4, "active": true, "imageUrl": "", "ports": "1x mGig / 1GbE PoE+ (Wi-Fi 6)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "AIR-PWRINJ6= · Catalyst PoE+ Switch", "configOptions": [{"sku": "AIR-PWRINJ6=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}], "icon": "wifi"}, {"id": 2053, "sku": "C9120AXI-E-RF", "brand": "Cisco", "category": "Access Point", "title": "Cisco Catalyst 9120AX Series REMANUFACTURED", "spec": "Cisco Catalyst 9120AX Series REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)", "tags": ["AP", "Cisco"], "listPriceUSD": 2284.47, "priceUSD": 2284.47, "stock": 36, "active": true, "imageUrl": "", "ports": "1x mGig / 1GbE PoE+ (Wi-Fi 6)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "AIR-PWRINJ6= · Catalyst PoE+ Switch", "configOptions": [{"sku": "AIR-PWRINJ6=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}], "icon": "wifi"}, {"id": 2054, "sku": "C9115AXI-E", "brand": "Cisco", "category": "Access Point", "title": "Cisco Catalyst 9115AX Series", "spec": "Cisco Catalyst 9115AX Series · Orijinal Kapalı Kutu", "tags": ["AP", "Cisco"], "listPriceUSD": 1783.56, "priceUSD": 1783.56, "stock": 5, "active": true, "imageUrl": "", "ports": "1x mGig / 1GbE PoE+ (Wi-Fi 6)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "AIR-PWRINJ6= · Catalyst PoE+ Switch", "configOptions": [{"sku": "AIR-PWRINJ6=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}], "icon": "wifi"}, {"id": 2055, "sku": "C9105AXI-E", "brand": "Cisco", "category": "Access Point", "title": "Cisco Catalyst 9105AX Series", "spec": "Cisco Catalyst 9105AX Series · Orijinal Kapalı Kutu", "tags": ["AP", "Cisco"], "listPriceUSD": 1057.24, "priceUSD": 1057.24, "stock": 12, "active": true, "imageUrl": "", "ports": "1x mGig / 1GbE PoE+ (Wi-Fi 6)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "AIR-PWRINJ6= · Catalyst PoE+ Switch", "configOptions": [{"sku": "AIR-PWRINJ6=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}], "icon": "wifi"}, {"id": 2056, "sku": "C9105AXW-E", "brand": "Cisco", "category": "Access Point", "title": "Cisco Catalyst 9105AX Series-Wallplate", "spec": "Cisco Catalyst 9105AX Series-Wallplate · Orijinal Kapalı Kutu", "tags": ["AP", "Cisco"], "listPriceUSD": 928.62, "priceUSD": 928.62, "stock": 2, "active": true, "imageUrl": "", "ports": "Wallplate 1x 1G Uplink + 3x 1G Downlink", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "AIR-PWRINJ6= · Catalyst PoE+ Switch", "configOptions": [{"sku": "AIR-PWRINJ6=", "group": "Yedek Güç (PSU)", "required": false, "defaultQty": 1, "note": ""}], "icon": "wifi"}, {"id": 2057, "sku": "C927-4PM-RF", "brand": "Cisco", "category": "Router", "title": "Cisco 927 Annex M over POTs and 1GE SecRouter REMANUFACTURED", "spec": "Cisco 927 Annex M over POTs and 1GE SecRouter REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)", "tags": ["Router", "Cisco"], "listPriceUSD": 1205.93, "priceUSD": 1205.93, "stock": 4, "active": true, "imageUrl": "", "ports": "4x 1G LAN + Annex M WAN", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "router"}, {"id": 2058, "sku": "C9800-L-F-K9", "brand": "Cisco", "category": "Controller", "title": "Cisco Catalyst 9800-L Wireless Controller_Fiber Uplink", "spec": "Cisco Catalyst 9800-L Wireless Controller_Fiber Uplink · Orijinal Kapalı Kutu", "tags": ["AP", "Cisco"], "listPriceUSD": 15607.0, "priceUSD": 15607.0, "stock": 3, "active": true, "imageUrl": "", "ports": "Fiber Uplink Wireless Controller (250 AP)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "sliders-horizontal"}, {"id": 2059, "sku": "FMC1600-K9-RF", "brand": "Cisco", "category": "Router", "title": "Cisco Firepower Management Center 1600Chassis REMANUFACTURED", "spec": "Cisco Firepower Management Center 1600Chassis REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)", "tags": ["Güvenlik", "Cisco"], "listPriceUSD": 24834.46, "priceUSD": 24834.46, "stock": 2, "active": true, "imageUrl": "", "ports": "Yönetim Şasisi (1U Management Appliance)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "router"}, {"id": 2060, "sku": "FPR4115-NGFW-K9-RF", "brand": "Cisco", "category": "Router", "title": "CiscoFirepwr4115NGFWAppliance,1U,2xNetModBays REMANUFACTURED", "spec": "CiscoFirepwr4115NGFWAppliance,1U,2xNetModBays REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)", "tags": ["Güvenlik", "Cisco"], "listPriceUSD": 148337.16, "priceUSD": 148337.16, "stock": 2, "active": true, "imageUrl": "", "ports": "8x 10G SFP+ + 2x Network Module Bay", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "router"}, {"id": 2061, "sku": "ISR4431-AXV/K9-RF", "brand": "Cisco", "category": "Router", "title": "Cisco ISR 4431 AXVBunPVDM4-64w/APP,SEC,UC Lic REMANUFACTURED", "spec": "ISR 4431 AXVBunPVDM4-64w/APP,SEC,UC Lic REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)", "tags": ["Router", "Cisco"], "listPriceUSD": 18664.96, "priceUSD": 18664.96, "stock": 2, "active": true, "imageUrl": "", "ports": "4x 1G WAN/SFP + Modüler NIM", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "router"}, {"id": 2062, "sku": "N9K-C93216TC-FX2", "brand": "Cisco", "category": "Switch", "title": "Cisco Nexus 9300 with 96p 10G-T, 12p 100G QSFP, MACsec capable", "spec": "Nexus 9300 with 96p 10G-T, 12p 100G QSFP, MACsec capable · Orijinal Kapalı Kutu", "tags": ["Switch", "Cisco"], "listPriceUSD": 58697.14, "priceUSD": 58697.14, "stock": 3, "active": true, "imageUrl": "", "ports": "96x 10G-T & 12x 100G QSFP28", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "network"}, {"id": 2063, "sku": "N9K-C93360YC-FX2", "brand": "Cisco", "category": "Switch", "title": "Cisco Nexus 9300 w/ 96p 1/10/25G, 12p 100G, MACsec capable", "spec": "Nexus 9300 w/ 96p 1/10/25G, 12p 100G, MACsec capable · Orijinal Kapalı Kutu", "tags": ["Switch", "Cisco"], "listPriceUSD": 58894.46, "priceUSD": 58894.46, "stock": 1, "active": true, "imageUrl": "", "ports": "96x 1/10/25G SFP28 & 12x 100G QSFP28", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "network"}, {"id": 2064, "sku": "N9K-C93180YC-FX3", "brand": "Cisco", "category": "Switch", "title": "Cisco Nexus 9300 48p 1/10/25G, 6p 40/100G, MACsec,SyncE", "spec": "Nexus 9300 48p 1/10/25G, 6p 40/100G, MACsec,SyncE · Orijinal Kapalı Kutu", "tags": ["Switch", "Cisco"], "listPriceUSD": 41569.28, "priceUSD": 41569.28, "stock": 1, "active": true, "imageUrl": "", "ports": "48x 1/10/25G SFP28 & 6x 40/100G QSFP28", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "network"}, {"id": 2065, "sku": "C9606R-48Y24C-BN-A", "brand": "Cisco", "category": "Switch", "title": "Cisco Catalyst 9600 6-slot, 1xSup, 2xLC , 3x2KW AC, DNA-A LIC", "spec": "Catalyst 9600 6-slot, 1xSup, 2xLC , 3x2KW AC, DNA-A LIC · Orijinal Kapalı Kutu", "tags": ["Switch", "Cisco"], "listPriceUSD": 155088.67, "priceUSD": 155088.67, "stock": 2, "active": true, "imageUrl": "", "ports": "6-Slot Modüler Core (48x 25G + 24x 100G)", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "network"}, {"id": 2066, "sku": "CP-7841-K9=", "brand": "Cisco", "category": "IP Telefon", "title": "Cisco IP Phone 7841", "spec": "Cisco IP Phone 7841 · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 599.82, "priceUSD": 599.82, "stock": 110, "active": true, "imageUrl": "", "ports": "2x 1GbE PoE IP Telefon", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "phone"}, {"id": 2067, "sku": "CP-8841-K9=", "brand": "Cisco", "category": "IP Telefon", "title": "Cisco IP Phone 8841", "spec": "Cisco IP Phone 8841 · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 840.89, "priceUSD": 840.89, "stock": 7, "active": true, "imageUrl": "", "ports": "2x 1GbE PoE IP Telefon", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "phone"}, {"id": 2068, "sku": "CP-8851-K9=", "brand": "Cisco", "category": "IP Telefon", "title": "Cisco IP Phone 8851", "spec": "Cisco IP Phone 8851 · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 1003.13, "priceUSD": 1003.13, "stock": 26, "active": true, "imageUrl": "", "ports": "2x 1GbE PoE IP Telefon", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "phone"}, {"id": 2069, "sku": "CP-7861-K9=", "brand": "Cisco", "category": "IP Telefon", "title": "Cisco IP Phone 7861", "spec": "Cisco IP Phone 7861 · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 643.24, "priceUSD": 643.24, "stock": 20, "active": true, "imageUrl": "", "ports": "2x 1GbE PoE IP Telefon", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "phone"}, {"id": 2070, "sku": "CP-7821-K9=", "brand": "Cisco", "category": "IP Telefon", "title": "Cisco IP Phone 7821", "spec": "Cisco IP Phone 7821 · Orijinal Kapalı Kutu", "tags": ["Aksesuar", "Cisco"], "listPriceUSD": 423.87, "priceUSD": 423.87, "stock": 5, "active": true, "imageUrl": "", "ports": "2x 1GbE PoE IP Telefon", "throughput": "Kurumsal Hat Hızı", "power": "Kurumsal PSU", "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları", "configOptions": [], "icon": "phone"}],
                orders: [
                    {
                        id: 'ECP-2026-8942', date: '22.12.2026 11:15', dealerId: 'd1',
                        company: 'Netaş Telekomünikasyon Bilişim A.Ş.', vkn: 'Büyük Mükellefler V.D. / 6310049210',
                        contact: 'Ahmet Karaca (Altyapı Direktörü)', lockedRate: 51.32, status: 'Havale/EFT Bekleniyor',
                        items: [
                            { sku: 'N9K-C9336C-FX2', title: 'Cisco Nexus 9336C-FX2 100G Spine Switch', qty: 2, unitUSD: 12814 },
                            { sku: 'QSFP-100G-SR4-S', title: 'Cisco 100GBASE-SR4 QSFP28 Optik Modül', qty: 16, unitUSD: 507.4 }
                        ]
                    },
                    {
                        id: 'ECP-2026-8939', date: '22.12.2026 10:05', dealerId: 'd2',
                        company: 'KoçSistem Bilgi ve İletişim Hizmetleri A.Ş.', vkn: 'Büyük Mükellefler V.D. / 5740021984',
                        contact: 'Hakan Çelik (AI Altyapı Mimarı)', lockedRate: 51.32, status: 'Sevkiyatta / Kargoda',
                        items: [
                            { sku: 'C9300-48P-A', title: 'Cisco Catalyst 9300 48-Port PoE+ Advantage', qty: 6, unitUSD: 3946.8 },
                            { sku: 'SFP-10G-SR-S', title: 'Cisco 10GBASE-SR SFP+ Optik Modül', qty: 24, unitUSD: 133.4 }
                        ]
                    }
                ],
                aiRequests: [
                    {
                        id: 'REQ-AI-409', type: '3D AI Rack Yapılandırıcı', dealerId: 'd2',
                        company: 'KoçSistem Bilgi ve İletişim Hizmetleri A.Ş.', vkn: 'Büyük Mükellefler V.D. / 5740021984',
                        contact: 'Hakan Çelik (AI Altyapı Mimarı)', title: '8x NVIDIA Blackwell B200 (1.44TB HBM3e) 8U Eğitim Kümesi',
                        specs: ['8x NVIDIA B200 SXM', '2x EPYC 9754 (256C)', '3.0 TB DDR5 ECC', '245 TB Gen5 NVMe', '4x BlueField-3 400G'],
                        powerKw: '13.2 kW · 6x 3000W Titanium PSU', baseUSD: 363700, discountPct: 8, engineerApproved: true, converted: false
                    }
                ],
                notifications: [
                    { id: 1, icon: 'cpu', color: 'text-cyan-400', title: '8x Blackwell B200 Rack Talebi', desc: 'KoçSistem 13.2 kW özel küme yapılandırması gönderdi.', time: 'Az önce', tab: 'ailab' },
                    { id: 2, icon: 'alert-triangle', color: 'text-rose-500', title: 'Kritik Stok: FPR2130-NGFW-K9', desc: 'Cisco Secure Firewall 2130 stoku 2 adede düştü.', time: '25 dk önce', tab: 'catalog' }
                ]
            };
        }

        let db = loadState();
        let appMode = 'store';
        sessionStorage.removeItem('ecorp_admin_auth');
        let isAdminAuthenticated = false;
        let activeDealerId = sessionStorage.getItem('ecorp_dealer_id') || null;

        let displayCurrency = 'USD';
        let storeCategory = 'Switch';
        let storeSearchQuery = '';
        let catalogViewMode = 'grid';
        let cart = [];
        let compareList = [];
        let selectedProductIds = new Set();
        let modalImageData = '';

        let activeAdminTab = 'overview';
        let chartPeriod = 'monthly';
        let adminOrderStatusFilter = 'ALL';


        function classifyProductByPrompt(item, promptText) {
            const skuUpper = String(item.sku || '').trim().toUpperCase();
            const hayUpper = `${skuUpper} ${item.brand || ''} ${item.title || ''} ${item.spec || ''}`.toUpperCase();
            if (/-(DNA)-|^CON-|\bDNA\s*(ESSENTIALS|ADVANTAGE)\b|\bTERM\s*LICENSE\b|\bLİSANS\b/.test(hayUpper)) return 'Modüller & Kartlar';
            if (/^(CP-|DP-|ATA\d|VG\d)/.test(skuUpper) || /\bIP\s*PHONE\b|\bIP\s*TELEFON|\bVOIP\s*PHONE/.test(hayUpper)) return 'IP Telefon';
            if (/^(PWR-|C9K-PWR|NXA-PAC|AIR-PWRINJ|FPR\d*K-PWR)/.test(skuUpper) || /HAZLOC\s*PWR/.test(hayUpper)) return 'Güç Üniteleri';
            if (/-(NM)-|^IEM-|STACK-KIT|STACK\s*MODULE|NETWORK\s*MODULE|EXPANSION\s*MODULE|UPLINK\s*KARTI/.test(skuUpper) || (
                /NETWORK\s*MODULE|EXPANSION\s*MODULE|STACK\s*MODULE|UPLINK\s*KARTI/.test(hayUpper) && !/^(C9[23456]\d{2}L?-\d|FPR\d|C8[235]\d{2}|ISR\d|IE-\d)/.test(skuUpper)
            )) return 'Modüller & Kartlar';
            if (
                /^(STACK-T|CAB-SPWR|CAB-)/.test(skuUpper) ||
                /-(CU|ACU|AC|AOC)\d+(?:-\d+)?M=?$/i.test(skuUpper) ||
                /\b(DAC|AOC)\b|TWINAX|DIRECT\s*ATTACH|ACTIVE\s*OPTICAL.*CABLE|SPLITTER\s*CABLE|PASSIVE\s*COPPER.*CABLE|ACTIVE\s*COPPER.*CABLE|STACKING\s*CABLE|STACK\s*POWER\s*CABLE/.test(hayUpper)
            ) return 'DAC Kablolar';
            if (/^(SFP-|QSFP-|GLC-|XFP-|OSFP-|X2-|DS-SFP-|GBIC)/.test(skuUpper) || /TRANSCEIVER|OPTİK\s*MODÜL|10GBASE-|100GBASE-|1000BASE-|25GBASE-|40GBASE-|FIBRE\s*CHANNEL.*SFP|\bX2\s*MODULE\b|\bGBIC\b/.test(hayUpper)) return 'SFP / Gbic';
            if (/^(C9800|AIR-CT|CT55\d{2}|CT35\d{2}|WLC|AC650|AC680)/.test(skuUpper) || /WIRELESS\s*CONTROLLER|\bWLC\b|KABLOSUZ\s*KONTROLCÜ/.test(hayUpper)) return 'Controller';
            if (/^(CW91|C91\d{2}|AIR-AP|AE87)/.test(skuUpper) || /ACCESS\s*POINT|AIRONET|AIRENGINE|\bWI-FI\b/.test(hayUpper)) return 'Access Point';
            if (/^(DGX|HGX|PE-XE|UCS|R760|DL380|G894)/.test(skuUpper) || /\bSERVER\b|\bSUNUCU\b|\bSTORAGE\b|DEPOLAMA|BLACKWELL|\bH200\b/.test(hayUpper)) return 'Server & Storage';
            if (/^(C8200|C8300|C8500|ISR|ASR|C927|FPR|FMC|ASA)/.test(skuUpper) || /\bROUTER\b|SD-WAN|SECROUTER|FIREWALL|NGFW|FIREPOWER/.test(hayUpper)) return 'Router';
            if (/^(C9200|C9300|C9400|C9500|C9600|C9606|N9K|N3K|WS-C|IE-|CBS|CE68|CE88|S57)/.test(skuUpper) || /\bSWITCH\b/.test(hayUpper)) return 'Switch';
            const pText = String(promptText || DEFAULT_AI_CATEGORY_PROMPT);
            const hayLow = hayUpper.toLocaleLowerCase('tr-TR');
            let bestCat = null, bestScore = 0;
            for (const line of pText.split(/\r?\n/)) {
                const m = line.match(/^\s*[-*•]?\s*([^:]+):\s*(.+)$/);
                if (!m) continue;
                const canonicalCat = HARDWARE_GROUP_ORDER.find(c => c.toLocaleLowerCase('tr-TR') === m[1].trim().toLocaleLowerCase('tr-TR'));
                if (!canonicalCat) continue;
                let score = 0;
                for (const kw of m[2].split(/[,;]+/).map(k => k.trim().toLocaleLowerCase('tr-TR')).filter(Boolean)) {
                    if (skuUpper.toLocaleLowerCase('tr-TR').startsWith(kw)) score += 35;
                    else if (skuUpper.toLocaleLowerCase('tr-TR').includes(kw)) score += 24;
                    else if (hayLow.includes(kw)) score += 12;
                }
                if (score > bestScore) { bestScore = score; bestCat = canonicalCat; }
            }
            if (bestCat && bestScore > 0) return bestCat;
            if (/POWER\s*SUPPLY|POWER\s*INJECTOR|GÜÇ\s*KAYNAĞI/.test(hayUpper)) return 'Güç Üniteleri';
            return 'Modüller & Kartlar';
        }

        function migrateDatabaseSchema(parsed) {
            const fresh = getInitialDatabase();
            if (!parsed.settings.categoryPrompt || !parsed.settings.taxonomyV32Migrated) {
                parsed.settings.categoryPrompt = DEFAULT_AI_CATEGORY_PROMPT;
            }
            if (!parsed.settings.tcmbBaseUSD || Number.isNaN(Number(parsed.settings.tcmbBaseUSD))) parsed.settings.tcmbBaseUSD = Number(parsed.settings.effectiveUSD) || BASE_TCMB_USD;
            if (!parsed.settings.tcmbBaseEUR || Number.isNaN(Number(parsed.settings.tcmbBaseEUR))) parsed.settings.tcmbBaseEUR = Number(parsed.settings.effectiveEUR) || BASE_TCMB_EUR;
            if (parsed.settings.lastRateSyncAt === undefined) parsed.settings.lastRateSyncAt = 0;
            if (!parsed.settings.rateSourceLabel) parsed.settings.rateSourceLabel = 'TCMB Efektif Satış';
            if (parsed.settings.tcmbBulletinDate === undefined) parsed.settings.tcmbBulletinDate = '';
            if (!parsed.settings.bankName) parsed.settings.bankName = 'Garanti BBVA Kurumsal — Maslak Ticari Şube';
            if (!parsed.settings.ibanUSD) parsed.settings.ibanUSD = 'TR42 0006 2000 4120 0009 0845 12 (USD)';
            if (!parsed.settings.ibanTRY) parsed.settings.ibanTRY = 'TR89 0006 2000 4120 0006 2910 44 (TRY)';
            if (!parsed.settings.salesWhatsapp || parsed.settings.salesWhatsapp === '905320000000') parsed.settings.salesWhatsapp = '905531767427';
            if (!parsed.settings.salesEmail || parsed.settings.salesEmail === 'satis@e-corptech.com') parsed.settings.salesEmail = 'Cinar.solutions@gmail.com';
            if (parsed.settings.alertWebhookUrl === undefined) parsed.settings.alertWebhookUrl = '';
            if (parsed.settings.autoDispatchModal === undefined) parsed.settings.autoDispatchModal = true;
            const gplMap = {};
            fresh.inventory.forEach(fi => { gplMap[fi.sku] = fi.listPriceUSD; });

            parsed.inventory.forEach(p => {
                if (!parsed.settings.taxonomyV32Migrated || !HARDWARE_GROUP_ORDER.includes(p.category)) {
                    p.category = classifyProductByPrompt(p, parsed.settings.categoryPrompt);
                }
                if (!p.listPriceUSD && gplMap[p.sku]) {
                    p.listPriceUSD = gplMap[p.sku];
                }
                p.icon = getCategoryIcon(p.category);
            });
            parsed.settings.taxonomyV32Migrated = true;

            if (!parsed.settings.schemaV9Ready) {
                ["SFP-H10GB-CU3M", "PWR-C1-715WAC-P", "C9200L-24P-4G-E", "C9200L-48P-4X-E", "C9200L-48T-4G-E", "C9300L-24P-4X-E", "C9300L-48P-4X-E", "C9300-24P-E", "C9500-48Y4C-A", "CBS250-48T-4X-EU", "IE-3300-8P2S-E", "S5735-L48P4XE-A-V2", "C8200-1N-4T", "FPR1120-NGFW-K9", "CW9166I-ROW", "GLC-LH-SMD", "SFP-25G-SR-S", "C9300-NM-8X"].forEach(reqSku => {
                    if (!parsed.inventory.some(x => x.sku === reqSku)) {
                        const sample = fresh.inventory.find(x => x.sku === reqSku);
                        if (sample) parsed.inventory.push(sample);
                    }
                });
                parsed.settings.schemaV9Ready = true;
            }
            if (Array.isArray(parsed.orders)) {
                parsed.orders.forEach(o => {
                    if (o.status === 'Ekspres Kuryede') o.status = 'Sevkiyatta / Kargoda';
                });
            }
            delete parsed.settings.expressCourierActive;
            delete parsed.settings.courierHours;
            delete parsed.settings.courierMinUSD;
            return parsed;
        }

        function loadState() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('ecorptech_unified_b2b_v1');
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && parsed.inventory && parsed.orders && parsed.settings) {
                        return migrateDatabaseSchema(parsed);
                    }
                }
            } catch (err) {
                console.warn('localStorage okunamadı:', err);
            }
            const fresh = getInitialDatabase();
            localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
            return fresh;
        }

        function saveState() {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
            } catch (err) {
                showToast('Depolama kotası aşıldı; görsel boyutunu küçültün veya URL kullanın.');
            }
            refreshAllUI();
        }

        window.addEventListener('storage', (e) => {
            if (e.key === STORAGE_KEY) {
                db = loadState();
                refreshAllUI();
            }
        });

        function resetDemoDatabase() {
            db = getInitialDatabase();
            cart = [];
            selectedProductIds.clear();
            saveState();
            showToast('Tüm katalog, kur ve sipariş verileri fabrika ayarlarına sıfırlandı.');
        }

        // Görsel & Güvenlik Yardımcıları (HTTPS Zorlama ve XSS Koruması)
        function escapeAttr(str) {
            return String(str ?? '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        function sanitizeImageUrl(rawUrl) {
            const u = String(rawUrl || '').trim();
            if (!u) return '';
            if (u.startsWith('data:image/')) {
                return /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(u) ? u : '';
            }
            if (u.startsWith('http://')) {
                return 'https://' + u.slice(7);
            }
            if (u.startsWith('https://') || u.startsWith('/')) {
                return u;
            }
            return '';
        }

        function renderProductThumb(p, cls = 'w-11 h-11 rounded-xl') {
            const safeImg = p ? sanitizeImageUrl(p.imageUrl) : '';
            const altText = escapeAttr((p && (p.title || p.sku)) || 'Kurumsal Donanım');
            const iconName = escapeAttr((p && p.icon) || 'box');
            if (safeImg) {
                return `<img src="${escapeAttr(safeImg)}" alt="${altText}" loading="lazy" decoding="async" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" class="${cls} object-contain p-0.5 border border-slate-200 dark:border-cyber-700 bg-white shrink-0"><div class="${cls} hidden items-center justify-center bg-slate-100 dark:bg-cyber-900 border border-slate-200 dark:border-cyber-700 text-cyan-500 shrink-0"><i data-lucide="${iconName}" class="w-5 h-5"></i></div>`;
            }
            return `<div class="${cls} flex items-center justify-center bg-slate-100 dark:bg-cyber-900 border border-slate-200 dark:border-cyber-700 text-slate-400 shrink-0"><i data-lucide="${iconName}" class="w-5 h-5"></i></div>`;
        }

        function handleProductImageUrlInput(val) {
            modalImageData = sanitizeImageUrl(val);
            updateProductImagePreview();
        }

        function clearProductImageInput() {
            modalImageData = '';
            document.getElementById('ap-image-url').value = '';
            document.getElementById('ap-image-file').value = '';
            updateProductImagePreview();
        }

        function updateProductImagePreview() {
            const img = document.getElementById('ap-image-preview');
            const ph = document.getElementById('ap-image-placeholder');
            if (modalImageData) {
                img.src = modalImageData;
                img.classList.remove('hidden');
                ph.classList.add('hidden');
            } else {
                img.src = '';
                img.classList.add('hidden');
                ph.classList.remove('hidden');
            }
        }

        async function handleProductImageFile(input) {
            const file = input.files && input.files[0];
            if (!file) return;
            await processSingleModalBlobUpload(file);
            input.value = '';
        }

        // Bayi & İskonto
        function getActiveDealer() {
            if (!activeDealerId) return null;
            return db.dealers.find(d => d.id === activeDealerId) || null;
        }

        function getTierInfo(tierKey) {
            const t = db.settings.tiers;
            if (tierKey === 'integrator') return { label: 'SİSTEM ENTEGRATÖRÜ', pct: Number(t.integrator) || 14, color: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40' };
            if (tierKey === 'gold') return { label: 'GOLD PARTNER', pct: Number(t.gold) || 8, color: 'bg-amber-500/20 text-amber-300 border-amber-400/40' };
            return { label: 'STANDART KURUMSAL', pct: Number(t.standard) || 3, color: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40' };
        }

        function getDealerNetUSD(listPriceUSD) {
            const dealer = getActiveDealer();
            if (!dealer) return listPriceUSD;
            const { pct } = getTierInfo(dealer.tier);
            return +(listPriceUSD * (1 - pct / 100)).toFixed(2);
        }

        function toggleTheme() {
            const isDark = document.documentElement.classList.toggle('dark');
            try { localStorage.setItem('ecorp_user_theme', isDark ? 'dark' : 'light'); } catch (e) {}
            const metaTheme = document.getElementById('meta-theme-color');
            if (metaTheme) metaTheme.setAttribute('content', isDark ? '#040812' : '#F8FAFC');
        }

        function setCurrency(curr) {
            displayCurrency = curr;
            const activeCls = 'px-2.5 py-1 rounded-md font-mono font-bold text-[11px] bg-cyan-500 text-slate-950 transition-all';
            const idleCls = 'px-2.5 py-1 rounded-md font-mono font-bold text-[11px] text-slate-300 hover:text-white transition-all';
            document.getElementById('sf-curr-usd').className = curr === 'USD' ? activeCls : idleCls;
            document.getElementById('sf-curr-try').className = curr === 'TRY' ? activeCls : idleCls;
            const admActive = 'px-2.5 py-1.5 rounded-lg font-mono font-bold text-xs bg-cyan-500 text-slate-950 shadow-sm transition-all';
            const admIdle = 'px-2.5 py-1.5 rounded-lg font-mono font-bold text-xs text-slate-600 dark:text-slate-300 transition-all';
            const admUsd = document.getElementById('adm-curr-usd'), admTry = document.getElementById('adm-curr-try');
            if (admUsd && admTry) {
                admUsd.className = curr === 'USD' ? admActive : admIdle;
                admTry.className = curr === 'TRY' ? admActive : admIdle;
            }
            refreshAllUI();
        }

        function formatMoney(usdAmount, customRate) {
            const rate = customRate || db.settings.effectiveUSD;
            if (displayCurrency === 'USD') return '$' + usdAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            return (usdAmount * rate).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
        }

        function formatAltMoney(usdAmount, customRate) {
            const rate = customRate || db.settings.effectiveUSD;
            if (displayCurrency === 'USD') return '≈ ' + (usdAmount * rate).toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) + ' ₺';
            return '≈ $' + usdAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        }

        // Auth & e-corptech.com/panel İzole Güvenlik Katmanı
        function timingSafeEqualHex(a, b) {
            if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
            let diff = 0;
            for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
            return diff === 0;
        }

        async function derivePbkdf2Hex(plain) {
            const enc = new TextEncoder();
            const key = await crypto.subtle.importKey('raw', enc.encode(plain), { name: 'PBKDF2' }, false, ['deriveBits']);
            const bits = await crypto.subtle.deriveBits(
                { name: 'PBKDF2', salt: enc.encode(ADMIN_PBKDF2_SALT), iterations: ADMIN_PBKDF2_ITER, hash: 'SHA-256' },
                key,
                256
            );
            return Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('');
        }

        function isAdminSessionValid() {
            if (!isAdminHost()) return false;
            try {
                const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
                if (!raw) return false;
                const sess = JSON.parse(raw);
                const now = Date.now();
                if (!sess || sess.host !== window.location.hostname.toLowerCase() || sess.route !== '/panel' || !sess.token || sess.token.length !== 64) return false;
                if (now - sess.createdAt > ADMIN_MAX_SESSION_MS || now - sess.lastActiveAt > ADMIN_IDLE_LIMIT_MS) {
                    sessionStorage.removeItem(ADMIN_SESSION_KEY);
                    return false;
                }
                return true;
            } catch (e) {
                return false;
            }
        }

        function touchAdminSession() {
            if (!isAdminAuthenticated || !isAdminHost()) return;
            try {
                const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
                if (!raw) return;
                const sess = JSON.parse(raw);
                sess.lastActiveAt = Date.now();
                sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(sess));
            } catch (e) {}
        }

        function createAdminSession() {
            const bytes = new Uint8Array(32);
            crypto.getRandomValues(bytes);
            const token = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
            const now = Date.now();
            sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify({
                token,
                host: window.location.hostname.toLowerCase(),
                route: '/panel',
                createdAt: now,
                lastActiveAt: now
            }));
            isAdminAuthenticated = true;
        }

        function getAdminLockState() {
            try {
                return JSON.parse(localStorage.getItem(ADMIN_LOCK_KEY) || '{"fails":0,"until":0}');
            } catch (e) {
                return { fails: 0, until: 0 };
            }
        }

        function openAuthModal() {
            const dlErr = document.getElementById('dl-error');
            if (dlErr) dlErr.classList.add('hidden');
            const m = document.getElementById('auth-modal');
            if (!m) return;
            m.classList.remove('hidden'); m.classList.add('flex');
            safeCreateIcons();
        }
        function closeAuthModal() { const m = document.getElementById('auth-modal'); if (!m) return; m.classList.add('hidden'); m.classList.remove('flex'); }
        function toggleAdminPassVisibility() { const i = document.getElementById('adm-login-pass'); if (i) i.type = i.type === 'password' ? 'text' : 'password'; }

        async function submitAdminLogin(e) {
            e.preventDefault();
            if (!isAdminHost()) return;

            const errEl = document.getElementById('adm-login-error');
            const btn = document.getElementById('adm-login-submit-btn');
            const hp = document.getElementById('adm-hp-trap');

            const lock = getAdminLockState();
            const now = Date.now();
            if (lock.until > now) {
                const remainMin = Math.ceil((lock.until - now) / 60000);
                errEl.textContent = `Çok fazla hatalı deneme. Güvenlik kilidi ${remainMin} dakika sonra açılacak.`;
                errEl.classList.remove('hidden');
                return;
            }

            if (!window.isSecureContext || !window.crypto || !window.crypto.subtle) {
                errEl.textContent = 'Yönetici girişi yalnızca güvenli HTTPS bağlantısı üzerinden yapılabilir.';
                errEl.classList.remove('hidden');
                return;
            }

            if (hp && hp.value.trim() !== '') {
                localStorage.setItem(ADMIN_LOCK_KEY, JSON.stringify({ fails: ADMIN_MAX_ATTEMPTS, until: now + ADMIN_LOCKOUT_MS }));
                return;
            }

            btn.disabled = true;
            const u = document.getElementById('adm-login-user').value.trim();
            const p = document.getElementById('adm-login-pass').value;

            const [uHash, pHash] = await Promise.all([derivePbkdf2Hex(u), derivePbkdf2Hex(p)]);
            const activeUserDigest = (db && db.settings && db.settings.adminAccount && db.settings.adminAccount.userDigest) || ADMIN_USER_DIGEST;
            const activePassDigest = (db && db.settings && db.settings.adminAccount && db.settings.adminAccount.passDigest) || ADMIN_PASS_DIGEST;
            const ok = timingSafeEqualHex(uHash, activeUserDigest) && timingSafeEqualHex(pHash, activePassDigest);

            if (ok) {
                localStorage.removeItem(ADMIN_LOCK_KEY);
                document.getElementById('adm-login-pass').value = '';
                errEl.classList.add('hidden');
                createAdminSession();
                btn.disabled = false;
                switchAppMode('admin');
                showToast('Yönetim Komuta Merkezine güvenli giriş yapıldı.');
            } else {
                await new Promise(r => setTimeout(r, 650));
                const fails = (lock.until && lock.until <= now ? 0 : lock.fails) + 1;
                const until = fails >= ADMIN_MAX_ATTEMPTS ? now + ADMIN_LOCKOUT_MS : 0;
                localStorage.setItem(ADMIN_LOCK_KEY, JSON.stringify({ fails, until }));
                errEl.textContent = until
                    ? '5 hatalı deneme tespit edildi. Giriş 15 dakika süreyle kilitlendi.'
                    : `Kimlik bilgisi doğrulanamadı. Kalan deneme hakkı: ${ADMIN_MAX_ATTEMPTS - fails}`;
                errEl.classList.remove('hidden');
                btn.disabled = false;
            }
        }

        function logoutAdmin(reasonMsg) {
            isAdminAuthenticated = false;
            sessionStorage.removeItem(ADMIN_SESSION_KEY);
            document.documentElement.classList.remove('panel-authenticated', 'panel-preview-store');
            if (isAdminHost()) {
                appMode = 'gateway';
                document.getElementById('admin-app')?.classList.add('hidden');
                document.getElementById('admin-floating-bar')?.classList.add('hidden');
                document.getElementById('storefront-app')?.classList.add('hidden');
                const gw = document.getElementById('admin-gateway');
                if (gw) { gw.classList.remove('hidden'); gw.classList.add('flex'); }
                showToast(reasonMsg || 'Yönetici oturumu güvenli şekilde kapatıldı.');
            }
        }

        function switchAppMode(mode) {
            if (!isAdminHost()) return;
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu, lütfen yeniden giriş yapın.'); return; }
            appMode = mode;
            document.documentElement.classList.add('panel-authenticated');
            const gw = document.getElementById('admin-gateway');
            const sf = document.getElementById('storefront-app');
            const adm = document.getElementById('admin-app');
            const fb = document.getElementById('admin-floating-bar');
            if (gw) { gw.classList.add('hidden'); gw.classList.remove('flex'); }
            if (mode === 'admin') {
                document.documentElement.classList.remove('panel-preview-store');
                sf.classList.add('hidden'); fb.classList.add('hidden'); adm.classList.remove('hidden');
                window.scrollTo({ top: 0 });
            } else {
                document.documentElement.classList.add('panel-preview-store');
                adm.classList.add('hidden'); sf.classList.remove('hidden'); fb.classList.remove('hidden');
            }
            refreshAllUI();
        }
        function quickLoginDealer(username) {
            const d = db.dealers.find(x => x.username === username); if (!d) return;
            activeDealerId = d.id; sessionStorage.setItem('ecorp_dealer_id', d.id);
            syncCartCompanyWithDealer(); closeAuthModal(); refreshAllUI();
            const tier = getTierInfo(d.tier);
            showToast(`${d.company} (${tier.label} · %${tier.pct}) olarak giriş yapıldı.`);
        }
        function submitDealerLogin(e) {
            e.preventDefault();
            const u = document.getElementById('dl-user').value.trim().toLowerCase(), p = document.getElementById('dl-pass').value;
            const found = db.dealers.find(d => d.username.toLowerCase() === u && d.pass === p);
            if (!found) { document.getElementById('dl-error').classList.remove('hidden'); return; }
            activeDealerId = found.id; sessionStorage.setItem('ecorp_dealer_id', found.id);
            syncCartCompanyWithDealer(); closeAuthModal(); refreshAllUI();
            showToast(`${found.company} oturumu açıldı.`);
        }
        function toggleDealerRegisterForm() {
            const reg = document.getElementById('dealer-register-form'), log = document.getElementById('dealer-login-form'), btn = document.getElementById('toggle-reg-btn');
            const h = reg.classList.contains('hidden');
            reg.classList.toggle('hidden', !h); log.classList.toggle('hidden', h);
            btn.textContent = h ? '← Mevcut Bayi Hesabıyla Giriş Yap' : 'Yeni Kurumsal Bayi Hesabı Oluştur →';
        }
        function submitDealerRegister(e) {
            e.preventDefault();
            const newDealer = { id: 'd' + Date.now(), username: document.getElementById('dr-user').value.trim().toLowerCase(), pass: document.getElementById('dr-pass').value, company: document.getElementById('dr-company').value.trim(), vkn: document.getElementById('dr-vkn').value.trim(), contact: document.getElementById('dr-contact').value.trim(), tier: 'standard' };
            db.dealers.unshift(newDealer);
            db.notifications.unshift({ id: Date.now(), icon: 'building-2', color: 'text-emerald-400', title: `Yeni B2B Bayi Başvurusu: ${newDealer.company}`, desc: `${newDealer.vkn} · Yetkili: ${newDealer.contact}`, time: 'Az önce', tab: 'settings' });
            activeDealerId = newDealer.id; sessionStorage.setItem('ecorp_dealer_id', newDealer.id);
            saveState(); syncCartCompanyWithDealer(); closeAuthModal();
            showToast(`${newDealer.company} bayi kaydı oluşturuldu.`);
            notifyDealerRegistrationChannels(newDealer, false);
        }
        function logoutDealer() { activeDealerId = null; sessionStorage.removeItem('ecorp_dealer_id'); refreshAllUI(); showToast('Bayi oturumu kapatıldı.'); }
        function syncCartCompanyWithDealer() {
            const d = getActiveDealer();
            if (d) {
                document.getElementById('cart-comp-name').value = d.company;
                document.getElementById('cart-comp-vkn').value = d.vkn;
                document.getElementById('cart-comp-contact').value = d.contact;
                document.getElementById('cart-dealer-pill').textContent = `%${getTierInfo(d.tier).pct} Bayi İskontolu`;
            } else document.getElementById('cart-dealer-pill').textContent = '';
        }

        // Vitrin
        function renderStoreHeaderAndDealerBanner() {
            const s = db.settings;
            const usdStr = s.effectiveUSD.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
            const eurStr = s.effectiveEUR.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
            document.getElementById('sf-top-usd').textContent = '1 USD = ' + usdStr;
            document.getElementById('sf-top-eur').textContent = '1 EUR = ' + eurStr;
            const srcLbl = document.getElementById('sf-rate-source-label');
            if (srcLbl) srcLbl.textContent = s.rateMode === 'auto' ? 'TCMB EFEKTİF SATIŞ:' : 'SABİT KAMPANYA KURU:';
            const syncTop = document.getElementById('sf-top-rate-sync');
            if (syncTop) {
                if (s.rateMode === 'auto' && s.lastRateSyncAt > 0) {
                    const dt = new Date(s.lastRateSyncAt);
                    const hhmm = dt.toTimeString().slice(0, 5);
                    syncTop.textContent = `TCMB ${hhmm} · Saatlik Oto`;
                } else if (s.rateMode === 'auto') {
                    syncTop.textContent = 'TCMB Senkron · Saatlik Oto';
                } else {
                    syncTop.textContent = 'Manuel Sabit Kur';
                }
            }

            document.getElementById('hero-sku-count').textContent = db.inventory.filter(p => p.active).length + ' SKU';
            const dealer = getActiveDealer(), slot = document.getElementById('dealer-header-slot'), banner = document.getElementById('dealer-welcome-banner'), heroCta = document.getElementById('hero-dealer-cta');
            if (dealer) {
                const tier = getTierInfo(dealer.tier);
                const myOrders = db.orders.filter(o => o.dealerId === dealer.id || o.company.toLowerCase() === dealer.company.toLowerCase());
                slot.innerHTML = `<div class="inline-flex items-center gap-1"><button type="button" onclick="openDealerOrdersModal()" class="flex items-center gap-2 px-3 py-2 rounded-l-xl rounded-r-md bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-bold text-xs" title="Siparişlerim & Proforma"><i data-lucide="building-2" class="w-4 h-4"></i><span class="hidden lg:inline max-w-[125px] truncate">${escapeAttr(dealer.company)}</span><span class="px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-mono text-[10px] font-black">-%${tier.pct}</span></button><button type="button" onclick="openDealerProfileModal()" aria-label="Bayi Hesap ve Şifre Ayarları" title="Hesap Bilgilerim & Şifre Değiştir" class="p-2 rounded-r-xl rounded-l-md bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300"><i data-lucide="user-cog" class="w-4 h-4"></i></button></div>`;
                banner.classList.remove('hidden');
                document.getElementById('dw-company').textContent = dealer.company;
                const tb = document.getElementById('dw-tier-badge'); tb.textContent = tier.label; tb.className = `px-2.5 py-0.5 rounded-full text-[10px] font-mono font-extrabold uppercase border ${tier.color}`;
                document.getElementById('dw-discount-badge').textContent = `%${tier.pct} Net Partner İskontosu Aktif`;
                document.getElementById('dw-meta').textContent = `${dealer.vkn} · Yetkili: ${dealer.contact}`;
                document.getElementById('dw-order-count').textContent = myOrders.length;
                heroCta.innerHTML = `<i data-lucide="file-clock" class="w-4 h-4 text-emerald-500"></i> Siparişlerim & Proforma (${myOrders.length})`;
                heroCta.setAttribute('onclick', 'openDealerOrdersModal()');
                syncCartCompanyWithDealer();
            } else {
                slot.innerHTML = `<button onclick="openAuthModal('dealer')" class="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-900 dark:bg-cyber-800 hover:bg-slate-800 text-white border border-slate-700 font-bold text-xs"><i data-lucide="user-check" class="w-4 h-4 text-cyan-400"></i><span>B2B Bayi Girişi</span></button>`;
                banner.classList.add('hidden');
                heroCta.innerHTML = `<i data-lucide="key-round" class="w-4 h-4 text-cyan-500"></i> B2B Bayi Girişi / Başvurusu`;
                heroCta.setAttribute('onclick', "openAuthModal('dealer')");
            }
        }

        function openCategoryStoreWindow(initialGroup) {
            const url = initialGroup ? `/magaza/?kategori=${encodeURIComponent(initialGroup)}` : '/magaza/';
            window.location.href = url;
        }

        function toggleSideConfigurator(forceOpen) {
            const body = document.getElementById('side-cfg-body');
            const lbl = document.getElementById('side-cfg-toggle-label');
            const btn = document.getElementById('side-cfg-toggle-btn');
            const icn = document.getElementById('side-cfg-toggle-icon');
            if (!body) return;
            const willOpen = typeof forceOpen === 'boolean' ? forceOpen : body.classList.contains('hidden');
            body.classList.toggle('hidden', !willOpen);
            if (btn) btn.setAttribute('aria-expanded', String(willOpen));
            if (lbl) lbl.textContent = willOpen ? 'Yan Uygulamayı Küçült' : 'Yan Uygulamayı Aç';
            if (icn) icn.style.transform = willOpen ? 'rotate(180deg)' : 'rotate(0deg)';
            if (willOpen) updateConfigurator();
        }

        function openSideConfiguratorAndScroll() {
            toggleSideConfigurator(true);
            document.getElementById('ai-configurator')?.scrollIntoView({ behavior: 'smooth' });
        }

        function renderStoreCategories() {
            const isApSelected = storeCategory === AP_PARENT_KEY || AP_SUBCATEGORIES.includes(storeCategory);
            const isSpareSelected = storeCategory === SPARE_PARENT_CATEGORY || SPARE_SUBCATEGORIES.includes(storeCategory);

            const apSubItems = [
                { key: AP_PARENT_KEY, label: 'Tüm AP & Controller' },
                { key: 'Access Point', label: 'Access Point' },
                { key: 'Controller', label: 'Controller' }
            ];
            const spareSubItems = [
                { key: SPARE_PARENT_CATEGORY, label: 'Tüm Yedek Parça / DAC' },
                { key: 'Güç Üniteleri', label: 'Güç Üniteleri' },
                { key: 'DAC Kablolar', label: 'DAC Kablolar' },
                { key: 'Modüller & Kartlar', label: 'Modüller & Kartlar' }
            ];

            const buildDropdownMenuHtml = (parentKey, baseDisplayName, isSelected, subItems) => {
                const activeSub = subItems.slice(1).find(s => s.key === storeCategory);
                const btnLabel = activeSub ? `${baseDisplayName}: ${activeSub.label}` : baseDisplayName;
                const rows = subItems.map((sb, idx) => {
                    const cnt = db.inventory.filter(p => p.active && productMatchesCategorySelection(p, sb.key)).length;
                    const sAct = storeCategory === sb.key;
                    const prefix = idx === 0 ? '' : '↳ ';
                    return `<button type="button" onclick="setStoreCategory('${escapeAttr(sb.key)}', true)" class="w-full text-left px-3 py-2 rounded-xl text-xs transition-colors flex items-center justify-between gap-2 ${sAct ? 'bg-cyan-500 text-slate-950 font-extrabold' : 'font-semibold text-slate-700 dark:text-slate-200 hover:bg-cyan-500/15 hover:text-cyan-600 dark:hover:text-cyan-300'}"><span>${prefix}${escapeAttr(sb.label)}</span><span class="font-mono text-[10px] opacity-80">${cnt}</span></button>`;
                }).join('');
                return `
                    <div class="relative group">
                        <button type="button" onclick="setStoreCategory('${escapeAttr(parentKey)}', true)" class="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors inline-flex items-center gap-1 ${isSelected ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-cyan-500'}">
                            <span>${escapeAttr(btnLabel)}</span>
                            <i data-lucide="chevron-down" class="w-3.5 h-3.5"></i>
                        </button>
                        <div class="hidden lg:group-hover:block absolute left-0 top-full pt-1.5 z-50 min-w-[230px]">
                            <div class="bg-white dark:bg-cyber-900 border border-slate-200 dark:border-cyber-700 rounded-2xl shadow-2xl p-1.5 space-y-0.5">
                                ${rows}
                            </div>
                        </div>
                    </div>`;
            };

            const navEl = document.getElementById('nav-categories');
            if (navEl) {
                navEl.innerHTML = CATEGORIES.map(cat => {
                    if (cat === 'Tümü') {
                        return `<a href="/magaza/" class="px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap transition-colors bg-orange-500/15 text-orange-600 dark:text-orange-400 border border-orange-500/30 hover:bg-orange-500 hover:text-white inline-flex items-center gap-1" title="Kategori Mağazasını Aç"><span>Tümü (Mağaza)</span><i data-lucide="store" class="w-3 h-3"></i></a>`;
                    }
                    if (cat === AP_PARENT_KEY) return buildDropdownMenuHtml(AP_PARENT_KEY, 'Access Point', isApSelected, apSubItems);
                    if (cat === SPARE_PARENT_CATEGORY) return buildDropdownMenuHtml(SPARE_PARENT_CATEGORY, SPARE_PARENT_CATEGORY, isSpareSelected, spareSubItems);
                    const isAct = cat === storeCategory;
                    return `<button type="button" onclick="setStoreCategory('${escapeAttr(cat)}', true)" class="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${isAct ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-cyan-500'}">${escapeAttr(cat)}</button>`;
                }).join('') + `<a href="/simulator/" class="ml-auto px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500 hover:text-slate-950 inline-flex items-center gap-1.5"><i data-lucide="box" class="w-3.5 h-3.5"></i><span>Ağ Topoloji Simülatörü</span></a>`;
            }

            const activeSubList = isApSelected ? apSubItems : (isSpareSelected ? spareSubItems : null);
            const buildSubStripHtml = (scrollOnSelect) => !activeSubList ? '' : (`<span class="font-mono text-[10px] font-bold text-cyan-700 dark:text-cyan-400 uppercase mr-1">Alt Kategori:</span>` + activeSubList.map(sb => {
                const cnt = db.inventory.filter(p => p.active && productMatchesCategorySelection(p, sb.key)).length;
                const sAct = storeCategory === sb.key;
                return `<button type="button" onclick="setStoreCategory('${escapeAttr(sb.key)}', ${scrollOnSelect ? 'true' : 'false'})" class="px-2.5 py-1 rounded-lg font-bold text-[11px] whitespace-nowrap transition-all ${sAct ? 'bg-cyan-600 text-white shadow-sm' : 'bg-white dark:bg-cyber-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-cyber-700 hover:border-cyan-500'}">${escapeAttr(sb.label)} <span class="font-mono text-[10px] opacity-80">(${cnt})</span></button>`;
            }).join(''));

            const navSub = document.getElementById('nav-spare-subbar');
            if (navSub) {
                navSub.classList.toggle('hidden', !activeSubList);
                navSub.innerHTML = activeSubList ? buildSubStripHtml(true) : '';
            }

            const pillsEl = document.getElementById('catalog-pills');
            if (pillsEl) {
                pillsEl.innerHTML = CATEGORIES.map(cat => {
                    if (cat === 'Tümü') {
                        return `<a href="/magaza/" class="px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap border transition-all bg-orange-500 hover:bg-orange-600 text-white border-orange-500 shadow-sm inline-flex items-center gap-1.5" title="Tüm Kategorileri Mağazada Gör"><span>Tümü · Kategori Mağazası</span><i data-lucide="store" class="w-3.5 h-3.5"></i></a>`;
                    }
                    const isAct = cat === storeCategory || (cat === AP_PARENT_KEY && isApSelected) || (cat === SPARE_PARENT_CATEGORY && isSpareSelected);
                    const label = cat === AP_PARENT_KEY ? 'Access Point ▾' : (cat === SPARE_PARENT_CATEGORY ? `${cat} ▾` : cat);
                    return `<button type="button" onclick="setStoreCategory('${escapeAttr(cat)}', false)" class="px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all ${isAct ? 'bg-slate-900 dark:bg-cyan-500 text-white dark:text-slate-950 border-slate-900 dark:border-cyan-500 shadow-sm' : 'bg-white dark:bg-cyber-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-cyber-800 hover:border-cyan-500/50'}">${escapeAttr(label)}</button>`;
                }).join('');
            }

            const catSub = document.getElementById('catalog-spare-subpills');
            if (catSub) {
                catSub.classList.toggle('hidden', !activeSubList);
                catSub.innerHTML = activeSubList ? buildSubStripHtml(false) : '';
            }
            safeCreateIcons();
        }

        function setStoreCategory(cat, scrollToCatalog = false) {
            if (cat === 'Tümü') {
                openCategoryStoreWindow();
                return;
            }
            storeCategory = cat;
            renderStoreCategories();
            renderStoreCatalog();
            if (scrollToCatalog) {
                document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
        function setCatalogViewMode(mode) {
            catalogViewMode = mode;
            const bG = document.getElementById('view-btn-grid'), bT = document.getElementById('view-btn-table');
            if (mode === 'grid') {
                bG.className = 'px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 bg-cyan-500 text-slate-950 transition-all';
                bT.className = 'px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all';
            } else {
                bT.className = 'px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 bg-cyan-500 text-slate-950 transition-all';
                bG.className = 'px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all';
                document.getElementById('catalog-section').scrollIntoView({ behavior: 'smooth' });
            }
            renderStoreCatalog();
        }
        let activeSuggestionIndex = -1;

        function normalizeSearchText(str) {
            return String(str || '')
                .toLocaleLowerCase('tr-TR')
                .replace(/ı/g, 'i')
                .replace(/ğ/g, 'g')
                .replace(/ü/g, 'u')
                .replace(/ş/g, 's')
                .replace(/ö/g, 'o')
                .replace(/ç/g, 'c');
        }

        function scoreInStockProduct(p, rawQuery) {
            if (!p || !p.active || Number(p.stock) <= 0) return 0;
            const qNorm = normalizeSearchText(rawQuery).trim();
            if (!qNorm) return 0;
            const tokens = qNorm.split(/\s+/).filter(Boolean);

            const skuN = normalizeSearchText(p.sku);
            const brandN = normalizeSearchText(p.brand);
            const catN = normalizeSearchText(p.category);
            const titleN = normalizeSearchText(p.title);
            const specN = normalizeSearchText(p.spec);
            const portsN = normalizeSearchText(p.ports);
            const compatN = normalizeSearchText(p.compatible);
            const tagsN = normalizeSearchText((p.tags || []).join(' '));
            const fullHaystack = `${skuN} ${brandN} ${catN} ${titleN} ${specN} ${portsN} ${compatN} ${tagsN}`;

            if (!tokens.every(t => fullHaystack.includes(t))) return 0;

            let score = 10 + Math.min(20, Number(p.stock) || 0);
            if (skuN === qNorm) score += 1000;
            else if (skuN.startsWith(qNorm)) score += 600;
            else if (skuN.includes(qNorm)) score += 350;

            if (brandN.startsWith(qNorm) || titleN.startsWith(qNorm)) score += 220;
            else if (titleN.includes(qNorm)) score += 150;

            if (catN.includes(qNorm) || tagsN.includes(qNorm)) score += 90;
            if (specN.includes(qNorm) || portsN.includes(qNorm)) score += 50;
            return score;
        }

        function getMatchingInStockProducts(rawQuery) {
            return db.inventory
                .map(p => ({ product: p, score: scoreInStockProduct(p, rawQuery) }))
                .filter(entry => entry.score > 0)
                .sort((a, b) => b.score - a.score)
                .map(entry => entry.product);
        }

        function highlightMatchText(text, rawQuery) {
            const safeText = escapeAttr(text);
            const cleanQ = String(rawQuery || '').trim();
            if (!cleanQ) return safeText;
            const escapedRegex = cleanQ.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            try {
                return safeText.replace(new RegExp(`(${escapedRegex})`, 'gi'), '<mark class="bg-cyan-500/25 text-cyan-700 dark:text-cyan-300 rounded px-0.5 font-bold">$1</mark>');
            } catch (e) {
                return safeText;
            }
        }

        function closeSearchDropdowns() {
            activeSuggestionIndex = -1;
            ['desktop-search-dropdown', 'mobile-search-dropdown'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.classList.add('hidden');
            });
        }

        function openSearchSuggestionsIfReady(source) {
            if (storeSearchQuery.trim().length > 0) {
                renderSearchSuggestions(source);
            }
        }

        function renderSearchSuggestions(source = 'desktop') {
            const q = storeSearchQuery.trim();
            const targetId = source === 'mobile' ? 'mobile-search-dropdown' : 'desktop-search-dropdown';
            const otherId = source === 'mobile' ? 'desktop-search-dropdown' : 'mobile-search-dropdown';
            const box = document.getElementById(targetId);
            const otherBox = document.getElementById(otherId);
            if (otherBox) otherBox.classList.add('hidden');
            if (!box) return;

            if (!q) {
                box.classList.add('hidden');
                return;
            }

            const matches = getMatchingInStockProducts(q);
            const topItems = matches.slice(0, 6);

            if (topItems.length === 0) {
                box.innerHTML = `
                    <div class="p-4 text-center text-xs text-slate-500 dark:text-slate-400">
                        <span class="font-bold text-slate-800 dark:text-slate-200">"${escapeAttr(q)}"</span> ile eşleşen stokta hazır ürün bulunamadı.
                    </div>`;
                box.classList.remove('hidden');
                return;
            }

            const rowsHtml = topItems.map((p, idx) => {
                const netUSD = getDealerNetUSD(p.priceUSD);
                const isSelected = idx === activeSuggestionIndex;
                const stockBadge = p.stock <= 5
                    ? `<span class="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 font-mono text-[10px] font-bold">Son ${p.stock} Adet</span>`
                    : `<span class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono text-[10px] font-bold">Stok: ${p.stock}</span>`;

                return `
                    <div role="option" aria-selected="${isSelected}" onclick="selectSearchSuggestion(${p.id})"
                         class="cursor-pointer px-3.5 py-2.5 flex items-center justify-between gap-3 border-b border-slate-100 dark:border-cyber-800 transition-colors ${isSelected ? 'bg-cyan-500/10' : 'hover:bg-slate-50 dark:hover:bg-cyber-850'}">
                        <div class="flex items-center gap-3 min-w-0">
                            ${renderProductThumb(p, 'w-10 h-10 rounded-xl')}
                            <div class="min-w-0">
                                <div class="flex flex-wrap items-center gap-1.5">
                                    <span class="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400">${highlightMatchText(p.sku, q)}</span>
                                    <span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-cyber-800 text-[10px] font-mono font-bold text-slate-600 dark:text-slate-300">${escapeAttr(p.brand)}</span>
                                    ${stockBadge}
                                </div>
                                <div class="text-xs font-semibold text-slate-900 dark:text-white truncate mt-0.5">${highlightMatchText(p.title, q)}</div>
                            </div>
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                            <div class="text-right">
                                <div class="font-mono text-xs font-black text-slate-900 dark:text-white">${formatMoney(netUSD)}</div>
                                <div class="text-[10px] font-mono text-slate-400">+KDV</div>
                            </div>
                            <button type="button" aria-label="${escapeAttr(p.sku)} Sepete Ekle" onclick="event.stopPropagation(); addToCart(${p.id}, 1);"
                                class="p-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500 text-cyan-700 dark:text-cyan-300 hover:text-slate-950 transition-colors" title="Hızlı Sepete Ekle">
                                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                            </button>
                        </div>
                    </div>`;
            }).join('');

            box.innerHTML = `
                <div class="px-3.5 py-2 bg-slate-50 dark:bg-cyber-950 border-b border-slate-200 dark:border-cyber-800 flex items-center justify-between text-[10px] font-mono">
                    <span class="font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> STOKTAKİ ÖNERİLEN ÜRÜNLER
                    </span>
                    <span class="text-cyan-600 dark:text-cyan-400 font-bold">${matches.length} Eşleşme</span>
                </div>
                <div class="max-h-80 overflow-y-auto">${rowsHtml}</div>
                <button type="button" onclick="scrollToCatalogResults()"
                    class="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100 dark:bg-cyber-950 dark:hover:bg-cyber-850 text-cyan-600 dark:text-cyan-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors">
                    <span>Stoktaki ${matches.length} Ürünü Katalogda Gör</span>
                    <i data-lucide="arrow-down" class="w-3.5 h-3.5"></i>
                </button>`;
            box.classList.remove('hidden');
            safeCreateIcons();
        }

        function selectSearchSuggestion(productId) {
            const p = db.inventory.find(x => x.id === productId);
            if (!p) return;
            closeSearchDropdowns();
            openStoreProductModal(p.id);
        }

        function scrollToCatalogResults() {
            closeSearchDropdowns();
            const sec = document.getElementById('catalog-section');
            if (sec) sec.scrollIntoView({ behavior: 'smooth' });
        }

        function handleSearchKeydown(e, source) {
            const matches = getMatchingInStockProducts(storeSearchQuery.trim()).slice(0, 6);
            if (e.key === 'Escape') {
                closeSearchDropdowns();
                return;
            }
            if (!matches.length) return;
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                activeSuggestionIndex = (activeSuggestionIndex + 1) % matches.length;
                renderSearchSuggestions(source);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                activeSuggestionIndex = activeSuggestionIndex <= 0 ? matches.length - 1 : activeSuggestionIndex - 1;
                renderSearchSuggestions(source);
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (activeSuggestionIndex >= 0 && matches[activeSuggestionIndex]) {
                    selectSearchSuggestion(matches[activeSuggestionIndex].id);
                } else {
                    scrollToCatalogResults();
                }
            }
        }

        document.addEventListener('click', (e) => {
            const dw = document.getElementById('desktop-search-wrap');
            const mw = document.getElementById('mobile-search-wrap');
            if ((dw && dw.contains(e.target)) || (mw && mw.contains(e.target))) return;
            closeSearchDropdowns();
        });

        function handleStoreSearch(val, source = 'desktop') {
            storeSearchQuery = val;
            activeSuggestionIndex = -1;
            const d = document.getElementById('desktop-search'), m = document.getElementById('mobile-search');
            if (d && d.value !== val) d.value = val;
            if (m && m.value !== val) m.value = val;
            const clearBtn = document.getElementById('clear-search-btn');
            if (clearBtn) clearBtn.classList.toggle('hidden', val.trim().length === 0);


            renderStoreCatalog();
            if (val.trim().length > 0) renderSearchSuggestions(source);
            else closeSearchDropdowns();
        }

        function resetStoreFilters() {
            storeCategory = 'Switch'; storeSearchQuery = '';
            document.getElementById('brand-filter').value = 'ALL'; document.getElementById('sort-filter').value = 'featured';
            closeSearchDropdowns();
            updatePageSeoMeta(null);
            if (window.history && window.location.search) {
                window.history.replaceState({}, '', window.location.pathname);
            }
            handleStoreSearch(''); renderStoreCategories(); renderStoreCatalog();
        }

        function isCiscoSwitchSimulatable(p) {
            return Boolean(p && p.category === 'Switch' && String(p.brand || '').trim().toLowerCase() === 'cisco');
        }

        function renderStoreProductCardHtml(p, dealer, tierInfo) {
            const isCompared = compareList.includes(p.id), netUSD = getDealerNetUSD(p.priceUSD), outOfStock = p.stock <= 0;
            const stockLabel = outOfStock ? 'Tükendi (Proje Siparişi)' : (p.stock <= 5 ? `Kritik Stok (${p.stock} Adet)` : `Stokta (${p.stock} Adet)`);
            const stockCls = outOfStock ? 'text-rose-500' : (p.stock <= 5 ? 'text-amber-500' : 'text-emerald-600 dark:text-emerald-400');
            const hasGpl = Number(p.listPriceUSD) > Number(p.priceUSD);
            const gplOffPct = hasGpl ? Math.round((1 - p.priceUSD / p.listPriceUSD) * 100) : 0;

            const safeCardImg = sanitizeImageUrl(p.imageUrl);
            const visualBox = safeCardImg
                ? `<div class="w-full h-full bg-white flex items-center justify-center p-2"><img src="${escapeAttr(safeCardImg)}" alt="${escapeAttr(p.title + ' - ' + p.sku)}" loading="lazy" decoding="async" onerror="this.parentElement.remove();" class="max-w-full max-h-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"></div>`
                : `<i data-lucide="${escapeAttr(p.icon || getCategoryIcon(p.category))}" class="w-10 h-10 text-slate-400 dark:text-slate-500 group-hover:text-cyan-500 group-hover:scale-110 transition-all"></i><span class="mt-2 text-[10px] font-mono text-slate-400 group-hover:text-cyan-500">Teknik Detay & Uyumluluk →</span>`;

            return `
                <article class="bg-white dark:bg-cyber-900 border border-slate-200 dark:border-cyber-800 hover:border-cyan-500/60 rounded-2xl p-5 flex flex-col justify-between transition-all hover:shadow-xl hover:shadow-cyan-500/5 group">
                    <div>
                        <div class="flex items-center justify-between gap-2 mb-3">
                            <div class="flex items-center gap-1.5">
                                <span class="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-cyber-800 text-slate-800 dark:text-slate-200 font-mono font-bold text-[11px]">${escapeAttr(p.brand)}</span>
                                <span class="px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 font-mono font-semibold text-[10px]">${escapeAttr(p.category)}</span>
                            </div>
                            <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold ${stockCls}">
                                <span class="w-1.5 h-1.5 rounded-full ${outOfStock ? 'bg-rose-500' : (p.stock <= 5 ? 'bg-amber-500' : 'bg-emerald-400')}"></span>
                                ${stockLabel}
                            </span>
                        </div>

                        <div onclick="openStoreProductModal(${p.id})" class="cursor-pointer h-32 rounded-xl bg-slate-50 dark:bg-cyber-950 border border-slate-100 dark:border-cyber-800 flex flex-col items-center justify-center relative overflow-hidden mb-3.5 group-hover:border-cyan-500/30 transition-colors">
                            ${visualBox}
                        </div>

                        <div class="flex items-center justify-between gap-1.5">
                            <span class="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400">${escapeAttr(p.sku)}</span>
                            ${getResolvedProductConfigOptions(p).length ? `<span class="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-300 font-mono text-[9px] font-bold" title="Yedek Power, Stack Kit, SFP gibi uyumlu donanımlar seçilebilir">⚙ ${getResolvedProductConfigOptions(p).length} Aksesuar</span>` : ''}
                        </div>
                        <h3 class="font-bold text-sm text-slate-900 dark:text-white mt-1 line-clamp-2"><a href="/?sku=${encodeURIComponent(p.sku)}" onclick="openStoreProductModal(${p.id}); return false;" class="hover:text-cyan-500 transition-colors">${escapeAttr(p.title)}</a></h3>
                        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">${escapeAttr(p.spec)}</p>
                    </div>

                    <div class="mt-5 pt-3.5 border-t border-slate-100 dark:border-cyber-800">
                        <div class="flex items-baseline justify-between mb-3">
                            <div>
                                ${hasGpl ? `<div class="text-[11px] font-mono text-slate-400 flex items-center gap-1.5"><span class="line-through">List: ${formatMoney(p.listPriceUSD)}</span><span class="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 text-[9px] font-bold">-%${gplOffPct} GPL</span></div>` : ''}
                                ${dealer ? `<div class="text-[11px] font-mono text-slate-400 line-through">Our Price: ${formatMoney(p.priceUSD)}</div>` : ''}
                                <div class="text-lg font-black font-mono text-slate-900 dark:text-white flex items-center gap-1.5">
                                    ${formatMoney(netUSD)}
                                    ${dealer ? `<span class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500 text-[10px] font-bold">-%${tierInfo.pct}</span>` : ''}
                                </div>
                                <div class="text-[11px] font-mono text-slate-400">${formatAltMoney(netUSD)}</div>
                            </div>
                            <span class="text-[10px] font-mono text-slate-400">+KDV</span>
                        </div>

                        <div class="flex items-center gap-2">
                            <button type="button" onclick="addToCart(${p.id}, 1)" class="flex-1 py-2.5 px-3 rounded-xl ${outOfStock ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30' : 'bg-slate-900 dark:bg-cyan-500 hover:bg-cyan-600 dark:hover:bg-cyan-400 text-white dark:text-slate-950'} font-extrabold text-xs transition-colors flex items-center justify-center gap-1.5">
                                <i data-lucide="${outOfStock ? 'file-clock' : (getResolvedProductConfigOptions(p).length ? 'sliders-horizontal' : 'plus')}" class="w-3.5 h-3.5"></i>
                                ${outOfStock ? 'Proje Teklifi Ekle' : (getResolvedProductConfigOptions(p).length ? 'Konfigüre Et & Ekle' : 'Sepete Ekle')}
                            </button>
                            ${isCiscoSwitchSimulatable(p) ? `<a href="/simulator/?sku=${encodeURIComponent(p.sku)}" title="${escapeAttr(p.sku)} Ağ Topoloji Simülatöründe İncele" class="px-2.5 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 hover:text-slate-950 font-mono font-extrabold text-xs transition-colors flex items-center justify-center">SIM</a>` : ''}
                            <button type="button" onclick="toggleCompare(${p.id})" title="Karşılaştır" aria-label="${escapeAttr(p.sku)} karşılaştırmaya ekle" class="p-2.5 rounded-xl border transition-colors ${isCompared ? 'bg-cyan-500/20 border-cyan-500 text-cyan-500' : 'border-slate-200 dark:border-cyber-700 text-slate-500 hover:text-cyan-500'}">
                                <i data-lucide="git-compare" class="w-4 h-4"></i>
                            </button>
                        </div>
                    </div>
                </article>`;
        }

        function renderStoreTableRowHtml(p, dealer, tierInfo) {
            const netUSD = getDealerNetUSD(p.priceUSD);
            const hasGpl = Number(p.listPriceUSD) > Number(p.priceUSD);
            return `
                <tr class="hover:bg-slate-50 dark:hover:bg-cyber-850 transition-colors">
                    <td class="p-3.5">
                        <div class="flex items-center gap-3">
                            ${renderProductThumb(p, 'w-11 h-11 rounded-xl')}
                            <div>
                                <div onclick="openStoreProductModal(${p.id})" class="cursor-pointer font-mono font-bold text-cyan-600 dark:text-cyan-400 hover:underline">${escapeAttr(p.sku)}</div>
                                <div class="font-semibold text-slate-900 dark:text-white">${escapeAttr(p.title)}</div>
                            </div>
                        </div>
                    </td>
                    <td class="p-3.5"><span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-cyber-800 font-mono font-bold text-[10px]">${escapeAttr(p.brand)}</span><div class="text-cyan-600 dark:text-cyan-400 font-mono font-bold text-[11px] mt-0.5">${escapeAttr(p.category)}</div></td>
                    <td class="p-3.5 font-mono font-bold ${p.stock === 0 ? 'text-rose-500' : (p.stock <= 5 ? 'text-amber-500' : 'text-emerald-500')}">${p.stock === 0 ? 'Tükendi (0)' : p.stock + ' Adet'}</td>
                    <td class="p-3.5 font-mono text-slate-500">
                        ${hasGpl ? `<div class="line-through text-[11px] text-slate-400">GPL: ${formatMoney(p.listPriceUSD)}</div>` : ''}
                        <div class="${dealer ? 'line-through text-xs' : 'font-bold text-slate-900 dark:text-white'}">Our: ${formatMoney(p.priceUSD)}</div>
                    </td>
                    <td class="p-3.5 font-mono"><div class="font-black text-slate-900 dark:text-white">${formatMoney(netUSD)}</div>${dealer ? `<span class="text-[10px] text-emerald-500 font-bold">-%${tierInfo.pct} Partner Fiyatı</span>` : `<span class="text-[10px] text-slate-400">Bayi girişiyle indirimli</span>`}</td>
                    <td class="p-3.5 text-center"><input type="number" min="0" value="0" aria-label="${escapeAttr(p.sku)} sipariş adedi" data-bulk-id="${p.id}" class="bulk-qty-input w-20 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-700 font-mono font-bold text-center"></td>
                    <td class="p-3.5 text-right"><button type="button" onclick="addToCart(${p.id}, 1)" class="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500 text-cyan-600 dark:text-cyan-300 hover:text-slate-950 font-bold text-xs">+1 Ekle</button></td>
                </tr>`;
        }

        function renderStoreCatalog() {
            const brandVal = document.getElementById('brand-filter').value, sortVal = document.getElementById('sort-filter').value;
            const q = storeSearchQuery.trim(), dealer = getActiveDealer(), tierInfo = dealer ? getTierInfo(dealer.tier) : null;
            let list = db.inventory.filter(p => {
                if (!p.active) return false;
                const mCat = q ? true : productMatchesCategorySelection(p, storeCategory);
                const mBrand = brandVal === 'ALL' || p.brand === brandVal;
                const mQ = !q ? true : (scoreInStockProduct(p, q) > 0);
                return mCat && mBrand && mQ;
            });

            if (q && sortVal === 'featured') {
                list.sort((a, b) => scoreInStockProduct(b, q) - scoreInStockProduct(a, q));
            } else if (sortVal === 'featured') {
                list.sort((a, b) => {
                    const ia = HARDWARE_GROUP_ORDER.indexOf(a.category);
                    const ib = HARDWARE_GROUP_ORDER.indexOf(b.category);
                    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
                });
            }
            if (sortVal === 'price-asc') list.sort((a, b) => a.priceUSD - b.priceUSD);
            if (sortVal === 'price-desc') list.sort((a, b) => b.priceUSD - a.priceUSD);
            if (sortVal === 'stock-desc') list.sort((a, b) => b.stock - a.stock);

            const HOME_PREVIEW_LIMIT = 8;
            const totalMatchedCount = list.length;
            const totalActiveCatalog = db.inventory.filter(p => p.active).length;
            const isHomePreviewLimited = totalMatchedCount > HOME_PREVIEW_LIMIT;
            const displayList = isHomePreviewLimited ? list.slice(0, HOME_PREVIEW_LIMIT) : list;

            document.getElementById('catalog-count').textContent = isHomePreviewLimited
                ? `${displayList.length} / ${totalMatchedCount}`
                : String(totalMatchedCount);

            const grid = document.getElementById('products-grid'), tableWrap = document.getElementById('products-b2b-table-wrap'), empty = document.getElementById('empty-state');
            const moreCta = document.getElementById('home-more-products-cta');
            if (totalMatchedCount === 0) {
                grid.classList.add('hidden'); tableWrap.classList.add('hidden'); empty.classList.remove('hidden');
                if (moreCta) moreCta.classList.add('hidden');
                return;
            }
            empty.classList.add('hidden');
            if (moreCta) {
                moreCta.classList.remove('hidden');
                const catMap = { 'Switch': 'switch', 'Server & Storage': 'server', 'AP_ALL': 'wireless', 'Access Point': 'ap_only', 'Controller': 'controller', 'SFP / Gbic': 'sfp', 'Router': 'router', 'IP Telefon': 'ipphone', 'Yedek Parça / DAC Kablo': 'spare', 'Güç Üniteleri': 'psu', 'DAC Kablolar': 'dac', 'Modüller & Kartlar': 'modules' };
                const targetSlug = catMap[storeCategory] || 'all';
                const targetUrl = q
                    ? `/magaza/?q=${encodeURIComponent(q)}`
                    : (targetSlug === 'all' ? '/magaza/' : `/magaza/?kategori=${encodeURIComponent(targetSlug)}`);
                const linkEl = document.getElementById('home-more-products-link');
                const txtEl = document.getElementById('home-more-products-text');
                const btnLbl = document.getElementById('home-more-products-btn-label');
                if (linkEl) linkEl.setAttribute('href', targetUrl);
                if (txtEl) {
                    if (q && isHomePreviewLimited) {
                        txtEl.textContent = `"${q}" araması için ilk ${displayList.length} sonuç gösteriliyor. Toplam ${totalMatchedCount} eşleşen ürünün devamı için mağazaya geçin.`;
                    } else if (isHomePreviewLimited) {
                        txtEl.textContent = `${storeCategory} kategorisinden öne çıkan ilk ${displayList.length} ürün gösteriliyor. Kalan ${totalMatchedCount - displayList.length} ${storeCategory} ürünü ve toplam ${totalActiveCatalog} stoklu donanım için mağazaya geçin.`;
                    } else {
                        txtEl.textContent = `Tüm ${totalActiveCatalog} kurumsal donanım, teknik tablo, sayfalama ve seri filtreleri için mağazaya geçin.`;
                    }
                }
                if (btnLbl) {
                    if (q && isHomePreviewLimited) {
                        btnLbl.textContent = `Devamını Mağazada Gör (${totalMatchedCount} Sonuç) →`;
                    } else if (isHomePreviewLimited) {
                        btnLbl.textContent = `Devamını Mağazada Gör (${totalMatchedCount} ${storeCategory}) →`;
                    } else {
                        btnLbl.textContent = `Tüm Ürünleri Mağazada Gör (${totalActiveCatalog} SKU) →`;
                    }
                }
            }

            list = displayList;
            const useGroupedView = false;

            if (catalogViewMode === 'grid') {
                tableWrap.classList.add('hidden'); grid.classList.remove('hidden');
                if (useGroupedView) {
                    grid.className = 'space-y-8 mt-3';
                    grid.innerHTML = HARDWARE_GROUP_ORDER.map(catKey => {
                        const groupItems = list.filter(p => p.category === catKey);
                        if (!groupItems.length) return '';
                        const meta = CATEGORY_META[catKey] || { title: catKey, icon: 'box', badge: 'Kurumsal' };
                        return `
                            <div class="space-y-3.5">
                                <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-cyber-800">
                                    <div class="flex items-center gap-2.5">
                                        <div class="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                                            <i data-lucide="${meta.icon}" class="w-4 h-4"></i>
                                        </div>
                                        <div class="flex flex-wrap items-center gap-2">
                                            <h3 class="font-black text-sm sm:text-base text-slate-900 dark:text-white">${escapeAttr(meta.title)}</h3>
                                            <span class="px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-cyber-800 text-slate-700 dark:text-slate-300 font-mono text-[10px] font-bold">${groupItems.length} SKU</span>
                                            <span class="hidden sm:inline-block px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 font-mono text-[10px]">${escapeAttr(meta.badge)}</span>
                                        </div>
                                    </div>
                                    <button type="button" onclick="setStoreCategory('${catKey}')" class="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1">
                                        <span>Sadece ${escapeAttr(catKey)} Gör</span>
                                        <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                                    </button>
                                </div>
                                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                                    ${groupItems.map(p => renderStoreProductCardHtml(p, dealer, tierInfo)).join('')}
                                </div>
                            </div>`;
                    }).join('');
                } else {
                    grid.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mt-2';
                    grid.innerHTML = list.map(p => renderStoreProductCardHtml(p, dealer, tierInfo)).join('');
                }
            } else {
                grid.classList.add('hidden'); tableWrap.classList.remove('hidden');
                if (useGroupedView) {
                    document.getElementById('products-b2b-tbody').innerHTML = HARDWARE_GROUP_ORDER.map(catKey => {
                        const groupItems = list.filter(p => p.category === catKey);
                        if (!groupItems.length) return '';
                        const meta = CATEGORY_META[catKey] || { title: catKey, icon: 'box' };
                        return `
                            <tr class="bg-slate-100/90 dark:bg-cyber-950 border-y border-slate-200 dark:border-cyber-800">
                                <td colspan="7" class="px-4 py-2 font-mono font-extrabold text-xs text-cyan-700 dark:text-cyan-300">
                                    ${escapeAttr(meta.title)} (${groupItems.length} SKU)
                                </td>
                            </tr>
                            ${groupItems.map(p => renderStoreTableRowHtml(p, dealer, tierInfo)).join('')}`;
                    }).join('');
                } else {
                    document.getElementById('products-b2b-tbody').innerHTML = list.map(p => renderStoreTableRowHtml(p, dealer, tierInfo)).join('');
                }
            }
            safeCreateIcons();
        }

        function addBulkTableItemsToCart() {
            let added = 0;
            document.querySelectorAll('.bulk-qty-input').forEach(inp => {
                const qty = parseInt(inp.value, 10) || 0;
                if (qty > 0) { addToCart(Number(inp.dataset.bulkId), qty, true); added += qty; inp.value = 0; }
            });
            if (!added) { showToast('Lütfen en az bir SKU için adet girin.'); return; }
            updateCartUI(); toggleCart(true); showToast(`${added} adet donanım toplu olarak sepete eklendi.`);
        }

        function updatePageSeoMeta(product) {
            if (isAdminHost()) return;
            const defaultTitle = 'Enterprise Corporation Technology — Next-Gen Enterprise Solutions';
            const defaultDesc = 'Enterprise Corporation Technology — Next-Gen Enterprise Solutions: Cisco Switch, AI Sunucu, Wi-Fi 7, SFP+ B2B stok, proforma ve Cisco CLI destekli Ağ Topoloji Simülatörü.';
            const defaultUrl = 'https://e-corptech.com/';
            const defaultImage = 'https://e-corptech.com/assets/og-banner.png?v=2026v35';

            const title = product ? `${product.title} (${product.sku}) | Enterprise Corporation Technology` : defaultTitle;
            const desc = product ? `${product.sku} - ${product.title}: ${product.spec}. Stok durumu: ${product.stock > 0 ? product.stock + ' Adet' : 'Proje Siparişi'}. Kurumsal B2B bayi iskontosu ve anında resmi proforma.` : defaultDesc;
            const url = product ? `https://e-corptech.com/?sku=${encodeURIComponent(product.sku)}` : defaultUrl;
            let image = defaultImage;
            if (product) {
                const rawImg = sanitizeImageUrl(product.imageUrl);
                if (rawImg && !rawImg.startsWith('data:')) image = rawImg.startsWith('/') ? 'https://e-corptech.com' + rawImg : rawImg;
            }

            document.title = title;
            document.getElementById('dynamic-meta-desc')?.setAttribute('content', desc);
            document.getElementById('dynamic-canonical')?.setAttribute('href', url);
            document.getElementById('dynamic-og-title')?.setAttribute('content', title);
            document.getElementById('dynamic-og-desc')?.setAttribute('content', desc);
            document.getElementById('dynamic-og-url')?.setAttribute('content', url);
            document.getElementById('dynamic-og-image')?.setAttribute('content', image);
            document.getElementById('dynamic-tw-title')?.setAttribute('content', title);
            document.getElementById('dynamic-tw-desc')?.setAttribute('content', desc);
            document.getElementById('dynamic-tw-image')?.setAttribute('content', image);
        }

        function syncDynamicCatalogSchema() {
            if (isAdminHost()) return;
            const scriptEl = document.getElementById('dynamic-catalog-schema');
            if (!scriptEl) return;
            try {
                const parsed = JSON.parse(scriptEl.textContent);
                const activeProds = db.inventory.filter(p => p.active);
                const catalogNode = parsed['@graph']?.find(n => n['@type'] === 'ItemList');
                if (catalogNode) {
                    catalogNode.numberOfItems = activeProds.length;
                    catalogNode.itemListElement = activeProds.map((p, i) => ({
                        '@type': 'ListItem',
                        position: i + 1,
                        item: {
                            '@type': 'Product',
                            '@id': `https://e-corptech.com/?sku=${encodeURIComponent(p.sku)}#product`,
                            sku: p.sku,
                            mpn: p.sku,
                            name: p.title,
                            description: p.spec,
                            category: p.category,
                            image: (function(u){ return !u || u.startsWith('data:') ? 'https://e-corptech.com/assets/og-banner.png?v=2026v35' : (u.startsWith('/') ? 'https://e-corptech.com' + u : u); })(sanitizeImageUrl(p.imageUrl)),
                            brand: { '@type': 'Brand', name: p.brand },
                            offers: {
                                '@type': 'Offer',
                                url: `https://e-corptech.com/?sku=${encodeURIComponent(p.sku)}`,
                                priceCurrency: 'USD',
                                price: String(p.priceUSD),
                                priceValidUntil: '2027-12-31',
                                itemCondition: 'https://schema.org/NewCondition',
                                availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
                                seller: { '@id': 'https://e-corptech.com/#organization' }
                            }
                        }
                    }));
                    scriptEl.textContent = JSON.stringify(parsed);
                }
            } catch (e) {}
        }

        function openStoreProductModal(id) {
            const p = db.inventory.find(x => x.id === id); if (!p) return;
            updatePageSeoMeta(p);
            if (!isAdminHost() && window.history) {
                window.history.replaceState({}, '', `/?sku=${encodeURIComponent(p.sku)}`);
            }
            const netUSD = getDealerNetUSD(p.priceUSD), dealer = getActiveDealer();
            const safeModalImg = sanitizeImageUrl(p.imageUrl);
            const imgHtml = safeModalImg
                ? `<div class="mb-4 rounded-2xl overflow-hidden border border-slate-200 dark:border-cyber-700 bg-white p-3 max-h-64 flex items-center justify-center"><img src="${escapeAttr(safeModalImg)}" alt="${escapeAttr(p.title + ' - ' + p.sku)}" loading="lazy" decoding="async" class="max-h-56 max-w-full object-contain"></div>`
                : '';
            document.getElementById('store-product-modal-content').innerHTML = `
                <div class="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-cyber-800 pb-4">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="px-2.5 py-0.5 rounded bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 font-mono text-xs font-bold">${p.brand}</span>
                            <span class="font-mono text-xs font-bold text-slate-500">${p.sku}</span>
                            <span class="font-mono text-xs font-bold ${p.stock > 0 ? 'text-emerald-500' : 'text-rose-500'}">· Stok: ${p.stock} Adet</span>
                        </div>
                        <h3 class="text-xl font-black text-slate-900 dark:text-white mt-1.5">${p.title}</h3>
                    </div>
                    <button onclick="closeStoreProductModal()" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"><i data-lucide="x" class="w-5 h-5"></i></button>
                </div>
                <div class="py-5 space-y-4 text-sm">
                    ${imgHtml}
                    <p class="text-slate-600 dark:text-slate-300">${p.spec}</p>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
                        <div class="p-3 rounded-xl bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800"><div class="text-slate-400 text-[10px]">PORT / ARABİRİM</div><div class="font-bold text-slate-900 dark:text-white mt-0.5">${p.ports || p.spec}</div></div>
                        <div class="p-3 rounded-xl bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800"><div class="text-slate-400 text-[10px]">KAPASİTE / PERFORMANS</div><div class="font-bold text-slate-900 dark:text-white mt-0.5">${p.throughput || 'Kurumsal Hat Hızı'}</div></div>
                        <div class="p-3 rounded-xl bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800"><div class="text-slate-400 text-[10px]">GÜÇ & PSU</div><div class="font-bold text-slate-900 dark:text-white mt-0.5">${p.power || 'Redundant Kurumsal PSU'}</div></div>
                        <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30"><div class="text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">UYUMLU AKSESUAR</div><div class="font-bold text-slate-900 dark:text-white mt-0.5">${p.compatible || 'Orijinal SFP / Rack Kit'}</div></div>
                    </div>
                </div>
                <div class="pt-4 border-t border-slate-200 dark:border-cyber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        ${Number(p.listPriceUSD) > Number(p.priceUSD) ? `<div class="text-xs font-mono text-slate-400 line-through">Global List Price (GPL): ${formatMoney(p.listPriceUSD)}</div>` : ''}${dealer ? `<div class="text-xs font-mono text-slate-400 line-through">Our Price: ${formatMoney(p.priceUSD)}</div>` : ''}
                        <div class="text-2xl font-black font-mono text-cyan-600 dark:text-cyan-400">${formatMoney(netUSD)} <span class="text-xs font-normal text-slate-400">+KDV</span></div>
                    </div>
                    <div class="flex flex-wrap items-center gap-2.5">
                        ${isCiscoSwitchSimulatable(p) ? `<a href="/simulator/?sku=${encodeURIComponent(p.sku)}" class="px-4 py-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500 border border-cyan-500/40 text-cyan-700 dark:text-cyan-300 hover:text-slate-950 font-mono font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors"><i data-lucide="box" class="w-4 h-4"></i> Ağ Topoloji Simülatörü</a>` : ''}
                        <button onclick="addToCart(${p.id}, 1); closeStoreProductModal();" class="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-extrabold text-sm">Sepete & Teklife Ekle</button>
                    </div>
                </div>
            `;
            const m = document.getElementById('store-product-modal'); m.classList.remove('hidden'); m.classList.add('flex'); safeCreateIcons();
        }
        function closeStoreProductModal() {
            const m = document.getElementById('store-product-modal');
            m.classList.add('hidden'); m.classList.remove('flex');
            updatePageSeoMeta(null);
            if (!isAdminHost() && window.history && window.location.search.includes('sku=')) {
                window.history.replaceState({}, '', window.location.pathname);
            }
        }

        // Konfigüratör & Topoloji
        const CFG_DATA = {
            gpus: [
                { id: 0, name: '8x NVIDIA Blackwell B200', vram: '1440GB HBM3e', slots: 8, uSize: '8U Liquid/Air', watts: 11500, price: 325000, badge: 'Amiral Gemisi' },
                { id: 1, name: '8x NVIDIA Hopper H200', vram: '1128GB HBM3e', slots: 8, uSize: '6U Rack', watts: 8400, price: 228000, badge: 'LLM Standart' },
                { id: 2, name: '4x NVIDIA L40S Ada', vram: '192GB GDDR6', slots: 4, uSize: '4U Rack', watts: 2600, price: 46500, badge: 'RAG & Çıkarım' }
            ],
            cpus: [{ name: '2x AMD EPYC 9554 (128C)', watts: 720, price: 0 }, { name: '2x Xeon Platinum 8592+ (128C)', watts: 700, price: 3400 }, { name: '2x AMD EPYC 9754 (256C)', watts: 760, price: 5800 }],
            rams: [{ name: '512 GB DDR5 ECC', watts: 120, price: 0 }, { name: '1.5 TB DDR5 5600MHz', watts: 240, price: 4200 }, { name: '3.0 TB DDR5 5600MHz', watts: 420, price: 9600 }],
            storages: [{ name: '15.3 TB (4x 3.84TB NVMe)', bays: 4, watts: 80, price: 0 }, { name: '61.4 TB (8x 7.68TB Gen5)', bays: 8, watts: 160, price: 5100 }, { name: '245 TB (16x 15.36TB Gen5)', bays: 12, watts: 280, price: 14900 }],
            nics: [{ name: '2x 100GbE RoCEv2', short: '100GbE RoCE', watts: 50, price: 0 }, { name: 'ConnectX-7 400G NDR', short: '400G NDR', watts: 95, price: 2600 }, { name: '4x BlueField-3 400G DPU', short: '4x 400G DPU', watts: 260, price: 8400 }]
        };
        let selectedGpuIdx = 0, wizScale = '100', wizUsersCount = 100, wizNeed = 'office';
        let wizCustomQtyOverrides = {};

        function selectGpu(idx) { selectedGpuIdx = idx; updateConfigurator(); }
        function applyPreset(type) {
            if (type === 'llm') { selectedGpuIdx = 0; document.getElementById('cfg-cpu').value = '2'; document.getElementById('cfg-ram').value = '2'; document.getElementById('cfg-storage').value = '2'; document.getElementById('cfg-nic').value = '2'; }
            else { selectedGpuIdx = 2; document.getElementById('cfg-cpu').value = '0'; document.getElementById('cfg-ram').value = '0'; document.getElementById('cfg-storage').value = '1'; document.getElementById('cfg-nic').value = '0'; }
            updateConfigurator();
        }
        function getCurrentRackBuild() {
            const gpu = CFG_DATA.gpus[selectedGpuIdx], cpu = CFG_DATA.cpus[Number(document.getElementById('cfg-cpu').value)], ram = CFG_DATA.rams[Number(document.getElementById('cfg-ram').value)], sto = CFG_DATA.storages[Number(document.getElementById('cfg-storage').value)], nic = CFG_DATA.nics[Number(document.getElementById('cfg-nic').value)];
            const baseUSD = gpu.price + cpu.price + ram.price + sto.price + nic.price;
            return { gpu, cpu, ram, sto, nic, baseUSD, netUSD: getDealerNetUSD(baseUSD), totalWatts: gpu.watts + cpu.watts + ram.watts + sto.watts + nic.watts };
        }
        function updateConfigurator() {
            const wrap = document.getElementById('cfg-gpu-options'); if (!wrap) return;
            wrap.innerHTML = CFG_DATA.gpus.map((g, idx) => `<button type="button" onclick="selectGpu(${idx})" class="p-3.5 rounded-2xl border text-left transition-all ${idx === selectedGpuIdx ? 'border-cyan-500 bg-cyan-500/10' : 'border-slate-200 dark:border-cyber-700 bg-slate-50 dark:bg-cyber-950'}"><div class="flex items-center justify-between gap-1 mb-1"><span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded ${idx === selectedGpuIdx ? 'bg-cyan-500 text-slate-950' : 'bg-slate-200 dark:bg-cyber-800 text-slate-500'}">${g.badge}</span><span class="text-[10px] font-mono text-slate-400">${g.uSize}</span></div><div class="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white mt-1">${g.name}</div><div class="text-[11px] font-mono text-cyan-600 dark:text-cyan-400 mt-0.5">${g.vram}</div><div class="text-xs font-mono font-bold text-slate-600 dark:text-slate-300 mt-2">${formatMoney(getDealerNetUSD(g.price))}</div></button>`).join('');
            const b = getCurrentRackBuild(), kw = (b.totalWatts / 1000).toFixed(1);
            document.getElementById('cfg-u-badge').textContent = b.gpu.uSize;
            document.getElementById('rack-gpu-label').textContent = `${b.gpu.name} (${b.gpu.vram})`;
            document.getElementById('rack-cpu-label').textContent = b.cpu.name; document.getElementById('rack-ram-label').textContent = b.ram.name; document.getElementById('rack-nic-label').textContent = b.nic.short;
            document.getElementById('rack-gpu-slots').innerHTML = Array.from({ length: 8 }, (_, i) => `<div class="h-11 rounded border ${i < b.gpu.slots ? 'bg-gradient-to-t from-cyan-600/40 to-cyan-400/20 border-cyan-400' : 'bg-slate-900 border-slate-800 opacity-40'} flex flex-col items-center justify-between py-1"><span class="w-1.5 h-1.5 rounded-full ${i < b.gpu.slots ? 'bg-emerald-400 led-pulse' : 'bg-slate-700'}"></span><span class="text-[8px] font-mono text-slate-300">${i < b.gpu.slots ? 'G' + (i + 1) : '-'}</span></div>`).join('');
            document.getElementById('rack-nvme-bays').innerHTML = Array.from({ length: 12 }, (_, i) => `<div class="w-2.5 h-5 rounded-sm border ${i < b.sto.bays ? 'bg-emerald-500/20 border-emerald-400' : 'bg-slate-950 border-slate-800'}"></div>`).join('');
            document.getElementById('cfg-power-text').textContent = `${kw} kW / ${b.gpu.slots === 8 ? '6x 3000W Titanium PSU' : '2x 2400W Titanium PSU'}`;
            document.getElementById('cfg-power-bar').style.width = Math.min(96, Math.round((b.totalWatts / (b.gpu.slots === 8 ? 16000 : 5000)) * 100)) + '%';
            document.getElementById('cfg-total-price').textContent = formatMoney(b.netUSD);
        }
        function addConfiguredServerToCart() {
            const b = getCurrentRackBuild();
            cart.push({ id: 'custom-' + Date.now(), sku: `ECORP-AI-${b.gpu.slots}G-${Date.now().toString().slice(-4)}`, title: `Özel Sunucu: ${b.gpu.name} (${b.gpu.uSize})`, listUSD: b.baseUSD, qty: 1 });
            updateCartUI(); toggleCart(true); showToast('Özel AI sunucu sepete eklendi.');
        }

        let wizModelSwaps = {};

        function resetWizardCustomOverrides() {
            wizCustomQtyOverrides = {};
            wizModelSwaps = {};
            document.getElementById('wiz-reset-overrides-btn')?.classList.add('hidden');
        }

        function swapWizardSlotModel(slotKey, newSku) {
            if (!newSku) delete wizModelSwaps[slotKey];
            else wizModelSwaps[slotKey] = newSku;
            wizCustomQtyOverrides = {};
            document.getElementById('wiz-reset-overrides-btn')?.classList.remove('hidden');
            renderWizard();
        }

        function handleWizardUsersSlider(val) {
            wizUsersCount = Math.max(15, parseInt(val, 10) || 100);
            wizScale = String(wizUsersCount);
            const badge = document.getElementById('wiz-users-badge');
            if (badge) badge.textContent = `${wizUsersCount} Çalışan / Uç`;
            document.querySelectorAll('.wiz-scale-btn').forEach(btn => {
                const match = Number(btn.dataset.scale) === wizUsersCount;
                btn.className = `wiz-scale-btn py-1.5 px-2 rounded-lg font-mono text-[11px] font-bold border transition-all ${match ? 'border-cyan-400 bg-cyan-500/20 text-white' : 'border-slate-700 bg-slate-800/60 text-slate-300'}`;
            });
            resetWizardCustomOverrides();
            renderWizard();
        }

        function setWizardScale(s) {
            wizScale = s;
            wizUsersCount = parseInt(s, 10) || 100;
            const slider = document.getElementById('wiz-users-slider');
            if (slider) slider.value = Math.min(1000, wizUsersCount);
            const badge = document.getElementById('wiz-users-badge');
            if (badge) badge.textContent = s === '600' ? '600+ Çalışan / Uç' : `${wizUsersCount} Çalışan / Uç`;
            document.querySelectorAll('.wiz-scale-btn').forEach(btn => {
                btn.className = `wiz-scale-btn py-1.5 px-2 rounded-lg font-mono text-[11px] font-bold border transition-all ${btn.dataset.scale === s ? 'border-cyan-400 bg-cyan-500/20 text-white' : 'border-slate-700 bg-slate-800/60 text-slate-300'}`;
            });
            resetWizardCustomOverrides();
            renderWizard();
        }

        function setWizardNeed(n) {
            wizNeed = n;
            document.querySelectorAll('.wiz-need-btn').forEach(btn => {
                btn.className = `wiz-need-btn py-2.5 px-3 rounded-xl text-xs font-semibold border text-left flex items-center gap-2 transition-all ${btn.dataset.need === n ? 'border-cyan-400 bg-cyan-500/20 text-white' : 'border-slate-700 bg-slate-800/60 text-slate-300'}`;
            });
            const camEl = document.getElementById('wiz-cameras');
            const phEl = document.getElementById('wiz-phones');
            const wfEl = document.getElementById('wiz-wifi-tier');
            const wanEl = document.getElementById('wiz-wan-sec');
            if (n === 'factory') {
                if (camEl && camEl.value === '0') camEl.value = '64';
                if (wfEl) wfEl.value = 'wifi6';
            } else if (n === 'hospitality') {
                if (phEl && phEl.value === '0') phEl.value = '40';
                if (wfEl) wfEl.value = 'wifi7';
            } else if (n === 'branch') {
                if (wanEl) wanEl.value = 'fw_router';
            } else if (n === 'dc' || n === 'ai_cluster') {
                if (camEl) camEl.value = '0';
                if (phEl) phEl.value = '0';
                if (wfEl) wfEl.value = 'none';
            }
            resetWizardCustomOverrides();
            renderWizard();
        }

        function applyArchitectSamplePrompt(presetKey) {
            const samples = {
                office: '3 katlı genel merkez binasında 120 çalışan, 16 güvenlik kamerası, 15 masaüstü IP telefon, hızlı Wi-Fi 7 ve güvenlik duvarı, stoktan hemen teslim',
                factory: '4 bölümlü fabrika ve üretim sahasında 80 bilgisayar, 64 PoE IP güvenlik kamerası, kablosuz ağ, şube router ve yedekli güvenlik duvarı',
                hospitality: '8 katlı otel ve hastane kampüsünde 260 kullanıcı, 32 kamera, 100 adet masaüstü IP telefon, merkezi yönetimli Wi-Fi ve tam yedekli altyapı',
                dc_ai: 'Veri merkezi odasında yapay zeka GPU sunucu kümesi, yedekli 100G fiber optik omurga switch ve kabin içi yüksek hızlı bağlantılar'
            };
            const inp = document.getElementById('wiz-ai-prompt');
            if (inp) {
                inp.value = samples[presetKey] || samples.office;
                analyzeArchitectPrompt();
            }
        }

        function analyzeArchitectPrompt() {
            const raw = (document.getElementById('wiz-ai-prompt')?.value || '').trim();
            if (!raw) { showToast('Lütfen müşterinizin ihtiyacını kısaca yazın.'); return; }
            const t = raw.toLocaleLowerCase('tr-TR');

            let scenario = 'office';
            if (/(gpu|blackwell|b200|h200|yapay zeka|ai sunucu|llm)/i.test(t)) scenario = 'ai_cluster';
            else if (/(veri merkezi|sunucu odası|data center|100g|spine|sanallaştırma)/i.test(t)) scenario = 'dc';
            else if (/(otel|hastane|okul|üniversite|yurt|klinik|kampüs)/i.test(t)) scenario = 'hospitality';
            else if (/(fabrika|üretim|depo|antrepo|saha|osb|şantiye)/i.test(t)) scenario = 'factory';
            else if (/(şube|mağaza|market|zincir|acente)/i.test(t)) scenario = 'branch';

            const userM = t.match(/(\d+)\s*(kişi|çalışan|personel|kullanıcı|bilgisayar|pc|uç|oda)/i);
            let users = userM ? parseInt(userM[1], 10) : 100;
            users = Math.min(1000, Math.max(15, users));

            const floorM = t.match(/(\d+)\s*(kat|katlı|bölüm|blok|bina|kabin)/i);
            if (floorM) {
                const fn = parseInt(floorM[1], 10);
                const fv = fn >= 12 ? '14' : (fn >= 7 ? '8' : (fn >= 4 ? '4' : (fn >= 2 ? '2' : '1')));
                const fEl = document.getElementById('wiz-floors');
                if (fEl) fEl.value = fv;
            }

            const camM = t.match(/(\d+)\s*(kamera|ip\s*kamera|cctv)/i);
            const camEl = document.getElementById('wiz-cameras');
            if (camEl) {
                if (camM) {
                    const cn = parseInt(camM[1], 10);
                    camEl.value = cn >= 90 ? '120' : (cn >= 48 ? '64' : (cn >= 24 ? '32' : (cn > 0 ? '16' : '0')));
                } else if (/(kamera yok|kamerasız)/i.test(t)) camEl.value = '0';
                else if (/(kamera|cctv)/i.test(t)) camEl.value = '32';
            }

            const phM = t.match(/(\d+)\s*(adet\s*)?(masaüstü\s*)?(ip\s*)?(telefon|dahili)/i);
            const phEl = document.getElementById('wiz-phones');
            if (phEl) {
                if (phM) {
                    const pn = parseInt(phM[1], 10);
                    phEl.value = pn >= 70 ? '100' : (pn >= 25 ? '40' : (pn > 0 ? '15' : '0'));
                } else if (/(ip telefon|masa telefonu|santral)/i.test(t)) phEl.value = '40';
                else phEl.value = '0';
            }

            const wfEl = document.getElementById('wiz-wifi-tier');
            if (wfEl) {
                if (/(wifi yok|wi-fi yok|kablosuz istemiyor|sadece kablolu)/i.test(t)) wfEl.value = 'none';
                else if (/(ekonomik|uygun fiyat|wi-fi 6\b)/i.test(t) && !/wi-fi 7|wifi 7/i.test(t)) wfEl.value = 'wifi6';
                else wfEl.value = 'wifi7';
            }

            const wanEl = document.getElementById('wiz-wan-sec');
            if (wanEl) {
                if (/(firewall yok|mevcut firewall|sadece switch)/i.test(t)) wanEl.value = 'lan_only';
                else if (/(router|sd-wan|şube|metro)/i.test(t)) wanEl.value = 'fw_router';
                else wanEl.value = 'fw_only';
            }

            const polEl = document.getElementById('wiz-stock-policy');
            if (polEl) {
                if (/(ekonomik|ucuz|uygun|bütçe|yenilenmiş|-rf)/i.test(t)) polEl.value = 'economy_rf';
                else if (/(üst segment|premium|modüler)/i.test(t)) polEl.value = 'enterprise_new';
                else polEl.value = 'stock_first';
            }

            const haEl = document.getElementById('wiz-ha-mode');
            if (haEl) haEl.value = /(tekil|basit|ekonomik kurulum)/i.test(t) ? 'single' : 'ha';

            const brEl = document.getElementById('wiz-brand-pref');
            if (brEl) {
                if (/huawei/i.test(t) && !/cisco/i.test(t)) brEl.value = 'Huawei';
                else if (/cisco/i.test(t) && !/huawei/i.test(t)) brEl.value = 'Cisco';
                else brEl.value = 'hybrid';
            }

            wizNeed = scenario;
            document.querySelectorAll('.wiz-need-btn').forEach(btn => {
                btn.className = `wiz-need-btn py-2.5 px-3 rounded-xl text-xs font-semibold border text-left flex items-center gap-2 transition-all ${btn.dataset.need === scenario ? 'border-cyan-400 bg-cyan-500/20 text-white' : 'border-slate-700 bg-slate-800/60 text-slate-300'}`;
            });
            handleWizardUsersSlider(users);

            const insight = document.getElementById('wiz-ai-insight');
            if (insight) {
                insight.innerHTML = `<strong>✓ Talep Analiz Edildi:</strong> ${users} çalışan/uç, ${document.getElementById('wiz-floors')?.value} kat/bölüm, ${document.getElementById('wiz-cameras')?.value} IP kamera ve ${document.getElementById('wiz-phones')?.value} IP telefon ihtiyacına göre <strong>canlı depo stoklu ve %100 parça uyumlu</strong> paket oluşturuldu.`;
                insight.classList.remove('hidden');
            }
            showToast('İhtiyaç analizi tamamlandı, stok uyumlu çözüm paketi hazır.');
        }

        function profileTopologyHardware(p) {
            const sku = String(p.sku || '').toUpperCase();
            const cat = String(p.category || '');
            const brand = String(p.brand || 'Cisco');
            const hay = `${sku} ${p.title || ''} ${p.spec || ''} ${p.ports || ''}`.toUpperCase();
            const isRf = sku.endsWith('-RF') || /REMANUFACTURED|YENİLENMİŞ/.test(hay);
            const prof = {
                p, sku, cat, brand, stock: Math.max(0, Number(p.stock) || 0),
                price: Number(p.priceUSD) || 0, isRf,
                role: 'other', rj45Ports: 0, poeWatts: 0,
                uplinkType: 'none', uplinkSpeed: 0, uplinkPorts: 0,
                stackFam: 'none', psuFam: 'none'
            };

            if (cat === 'Server & Storage' || cat === 'Server') { prof.role = 'ai_server'; return prof; }
            if (cat === 'IP Telefon' || sku.startsWith('CP-')) { prof.role = 'ip_phone'; prof.poeWatts = 9; return prof; }
            if (cat === 'Güvenlik' || /^(FPR|FMC|ASA)/.test(sku)) {
                prof.role = sku.startsWith('FMC') ? 'fmc' : 'firewall';
                prof.uplinkSpeed = /(10G|2130|4115)/.test(hay) ? 10 : 1;
                prof.uplinkPorts = sku.includes('4115') ? 8 : 4;
                return prof;
            }
            if (cat === 'Router') {
                prof.role = 'router';
                prof.uplinkSpeed = /(2X|10G)/.test(hay) ? 10 : 1;
                prof.uplinkPorts = 2;
                return prof;
            }
            if (cat === 'Controller') { prof.role = 'wlc'; prof.uplinkSpeed = 10; return prof; }
            if (cat === 'Access Point' || cat === 'AP') {
                if (sku.startsWith('C9800')) { prof.role = 'wlc'; prof.uplinkSpeed = 10; }
                else if (/AXW|WALLPLATE/.test(hay)) { prof.role = 'ap_wallplate'; prof.poeWatts = 18; }
                else if (/9176|8771|WI-FI 7/.test(hay)) { prof.role = 'ap_wifi7'; prof.poeWatts = 30; }
                else if (/9166|WI-FI 6|9130|9120|9115|9105/.test(hay)) { prof.role = 'ap_wifi6'; prof.poeWatts = 22; }
                else { prof.role = 'ap_ac'; prof.poeWatts = 16; }
                return prof;
            }
            if (cat === 'SFP / Gbic' || cat === 'SFP') {
                if (/100G|QSFP/.test(sku)) prof.role = 'qsfp_100g';
                else if (/25G/.test(sku)) prof.role = 'sfp_25g';
                else if (/10G/.test(sku)) prof.role = 'sfp_10g';
                else prof.role = 'sfp_1g';
                return prof;
            }
            if (cat === 'DAC Kablolar' || cat === 'DAC Kablo' || sku.includes('STACK-KIT')) {
                if (sku.includes('C9300-STACK-KIT')) prof.role = 'stack_kit_c9300';
                else if (sku.includes('C9200L-STACK-KIT')) prof.role = 'stack_kit_c9200l';
                else if (sku.includes('STACK-T1')) prof.role = 'stack_cable_t1';
                else if (sku.includes('STACK-T4')) prof.role = 'stack_cable_t4';
                else if (sku.includes('CAB-SPWR')) prof.role = 'stack_power_cable';
                else prof.role = 'dac_10g';
                return prof;
            }
            if (['Güç Üniteleri', 'Modüller & Kartlar', 'Aksesuar'].includes(cat)) {
                if (sku.startsWith('CP-')) { prof.role = 'ip_phone'; prof.poeWatts = 9; }
                else if (sku.includes('C9300-NM-8X')) prof.role = 'nm_c9300_10g';
                else if (sku.includes('C9300X-NM-8Y')) prof.role = 'nm_c9300_25g';
                else if (sku.includes('C9300-NM-4G')) prof.role = 'nm_c9300_1g';
                else if (sku.includes('C9200-NM-4X')) prof.role = 'nm_c9200_10g';
                else if (sku.includes('C9200-NM-4G')) prof.role = 'nm_c9200_1g';
                else if (sku.includes('PWR-C1-1100')) prof.role = 'psu_c1_1100';
                else if (sku.includes('PWR-C1-715')) prof.role = 'psu_c1_715';
                else if (sku.includes('PWR-C1-350')) prof.role = 'psu_c1_350';
                else if (sku.includes('PWR-C5-1KW')) prof.role = 'psu_c5_1000';
                else if (sku.includes('PWR-C5-600')) prof.role = 'psu_c5_600';
                else if (sku.includes('PWR-C5-125')) prof.role = 'psu_c5_125';
                else if (sku.includes('PWR-C6-1KW')) prof.role = 'psu_c6_1000';
                else if (sku.includes('PWR-C6-125')) prof.role = 'psu_c6_125';
                else if (sku.includes('C9K-PWR-650')) prof.role = 'psu_c4_650';
                else if (sku.includes('PWR-IE170W')) prof.role = 'psu_ie_170';
                return prof;
            }
            if (cat === 'Switch') {
                if (/^(N9K-|N3K-|CE68|C9500-|C9606)|3850-48XS/.test(sku)) {
                    if (/C9336C|C9606/.test(sku)) {
                        prof.role = 'dc_spine'; prof.uplinkSpeed = 100; prof.uplinkPorts = 36;
                    } else {
                        prof.role = 'core_switch';
                        prof.uplinkSpeed = /C9500|YC-/.test(sku) ? 25 : 10;
                        prof.uplinkPorts = /93216|93360/.test(sku) ? 96 : 48;
                        if (sku.startsWith('C9500')) prof.psuFam = 'c4_650';
                    }
                    return prof;
                }
                if (sku.startsWith('IE-')) {
                    prof.role = 'industrial_switch';
                    prof.rj45Ports = sku.includes('24P') ? 24 : (sku.includes('8P') ? 8 : 4);
                    prof.poeWatts = prof.rj45Ports >= 8 ? 240 : 65;
                    prof.uplinkType = 'fixed'; prof.uplinkSpeed = 1; prof.uplinkPorts = sku.includes('4S') ? 4 : 2;
                    prof.psuFam = 'ie_170';
                    return prof;
                }
                prof.role = 'access_switch';
                prof.rj45Ports = sku.includes('48') ? 48 : 24;
                if (sku.includes('48U')) prof.poeWatts = 1100;
                else if (sku.includes('24U')) prof.poeWatts = 830;
                else if (/48P|48PXG/.test(sku)) prof.poeWatts = brand === 'Huawei' ? 380 : (sku.startsWith('C9300L') ? 505 : 740);
                else if (sku.includes('24P')) prof.poeWatts = sku.startsWith('C9300L') ? 505 : (sku.startsWith('C9300-') ? 445 : 370);
                else prof.poeWatts = 0;

                if (sku.startsWith('C9300-')) {
                    prof.uplinkType = 'modular_c9300'; prof.uplinkSpeed = 10; prof.uplinkPorts = 8;
                    prof.stackFam = 'c9300_t1';
                    prof.psuFam = sku.includes('U-') ? 'c1_1100' : (sku.includes('P-') ? 'c1_715' : 'c1_350');
                } else if (sku.startsWith('C9300L-')) {
                    prof.uplinkType = 'fixed'; prof.uplinkSpeed = sku.includes('4X') ? 10 : 1; prof.uplinkPorts = 4;
                    prof.stackFam = 'c9300l'; prof.psuFam = 'c1_715';
                } else if (sku.startsWith('C9200-')) {
                    prof.uplinkType = 'modular_c9200'; prof.uplinkSpeed = 10; prof.uplinkPorts = 4;
                    prof.stackFam = 'c9200_t4'; prof.psuFam = sku.includes('P-') ? 'c6_1000' : 'c6_125';
                } else if (sku.startsWith('C9200L-')) {
                    prof.uplinkType = 'fixed'; prof.uplinkSpeed = sku.includes('4X') ? 10 : 1; prof.uplinkPorts = 4;
                    prof.stackFam = 'c9200l_t4'; prof.psuFam = sku.includes('P') ? 'c5_1000' : 'c5_125';
                } else if (sku.startsWith('S5735')) {
                    prof.uplinkType = 'fixed'; prof.uplinkSpeed = 10; prof.uplinkPorts = 4;
                    prof.stackFam = 'huawei_istack'; prof.psuFam = 'internal';
                } else {
                    prof.uplinkType = 'fixed'; prof.uplinkSpeed = sku.includes('4X') ? 10 : 1; prof.uplinkPorts = 4;
                }
            }
            return prof;
        }

        function scoreCandidateForPolicy(prof, neededQty, policy, brandPref) {
            let s = 0;
            if (prof.stock >= neededQty) s += 500;
            else if (prof.stock > 0) s += 150 + Math.min(120, prof.stock * 5);
            else if (policy === 'stock_first') s -= 1000;

            if (brandPref !== 'hybrid') {
                if (prof.brand === brandPref) s += 220;
                else s -= 120;
            }
            if (policy === 'economy_rf') {
                s += Math.max(0, 200 - (prof.price / 80));
                if (prof.isRf) s += 60;
            } else if (policy === 'enterprise_new') {
                if (prof.isRf) s -= 280;
                if (prof.uplinkSpeed >= 10) s += 90;
                if (prof.sku.startsWith('C9300') || prof.sku.startsWith('C9500')) s += 80;
            } else {
                if (prof.isRf) s -= 90;
                if (prof.uplinkSpeed >= 10) s += 45;
                s += Math.max(0, 120 - (prof.price / 150));
            }
            return s;
        }

        function adjustWizardItemQty(sku, delta) {
            const baseBundle = getWizardBundle(true);
            const found = baseBundle.items.find(x => x.product.sku === sku);
            const currentQty = wizCustomQtyOverrides[sku] !== undefined ? wizCustomQtyOverrides[sku] : (found ? found.qty : 1);
            wizCustomQtyOverrides[sku] = Math.max(0, currentQty + delta);
            document.getElementById('wiz-reset-overrides-btn')?.classList.remove('hidden');
            renderWizard();
        }

        function getWizardBundle(ignoreOverrides = false) {
            const activeProfiles = db.inventory.filter(p => p.active !== false).map(profileTopologyHardware);
            const users = wizUsersCount || 100;
            const floors = parseInt(document.getElementById('wiz-floors')?.value || '2', 10);
            const wifiTier = document.getElementById('wiz-wifi-tier')?.value || 'wifi7';
            const cameras = parseInt(document.getElementById('wiz-cameras')?.value || '0', 10);
            const phones = parseInt(document.getElementById('wiz-phones')?.value || '0', 10);
            const wanSec = document.getElementById('wiz-wan-sec')?.value || 'fw_only';
            const policy = document.getElementById('wiz-stock-policy')?.value || 'stock_first';
            const isHA = (document.getElementById('wiz-ha-mode')?.value || 'ha') === 'ha';
            const brandPref = document.getElementById('wiz-brand-pref')?.value || 'hybrid';
            const mediaPref = document.getElementById('wiz-media-pref')?.value || 'mixed';
            const scenario = ['office', 'factory', 'hospitality', 'branch', 'dc', 'ai_cluster'].includes(wizNeed) ? wizNeed : 'office';

            const pickSlot = (slotKey, candidates, neededQty) => {
                const valid = candidates.filter(Boolean);
                if (!valid.length) return { chosen: null, alternatives: [] };
                const sorted = [...valid].sort((a, b) => scoreCandidateForPolicy(b, neededQty, policy, brandPref) - scoreCandidateForPolicy(a, neededQty, policy, brandPref));
                let chosen = sorted[0];
                if (wizModelSwaps[slotKey]) {
                    const manual = sorted.find(x => x.sku === wizModelSwaps[slotKey]);
                    if (manual) chosen = manual;
                }
                return { chosen, alternatives: sorted.filter(x => x.stock > 0 || x.sku === chosen.sku).slice(0, 8) };
            };

            const rawEntries = [];
            const advisorNotes = [];
            const pushEntry = (slotKey, role, guideWhy, profObj, qty, alternatives = []) => {
                if (!profObj || !profObj.p || qty <= 0) return;
                rawEntries.push({
                    slotKey,
                    role,
                    guideWhy,
                    prof: profObj,
                    product: profObj.p,
                    qty: Math.ceil(qty),
                    alternatives: alternatives.map(a => a.p)
                });
            };

            const pushStockSplitAccessory = (role, guideWhy, poolRoles, neededQty) => {
                if (neededQty <= 0) return;
                const cands = activeProfiles
                    .filter(x => poolRoles.includes(x.role))
                    .sort((a, b) => scoreCandidateForPolicy(b, neededQty, policy, 'hybrid') - scoreCandidateForPolicy(a, neededQty, policy, 'hybrid'));
                if (!cands.length) return;
                if (policy !== 'stock_first' || cands[0].stock >= neededQty) {
                    pushEntry('', role, guideWhy, cands[0], neededQty, []);
                    return;
                }
                let rem = neededQty;
                for (const c of cands) {
                    if (rem <= 0) break;
                    const take = c.stock > 0 ? Math.min(rem, c.stock) : 0;
                    if (take > 0) {
                        pushEntry('', role, guideWhy, c, take, []);
                        rem -= take;
                    }
                }
                if (rem > 0) pushEntry('', role, guideWhy, cands[0], rem, []);
            };

            let title = '', desc = '', layers = [];
            let requiredDataPorts = 0, requiredPoePorts = 0, requiredPoeWatts = 0;

            if (scenario === 'dc' || scenario === 'ai_cluster') {
                const gwUnit = isHA ? 2 : 1;
                if (wanSec !== 'lan_only') {
                    const fwPool = activeProfiles.filter(x => x.role === 'firewall' && x.uplinkSpeed >= 10);
                    const fwPick = pickSlot('firewall', fwPool.length ? fwPool : activeProfiles.filter(x => x.role === 'firewall'), gwUnit);
                    pushEntry('firewall', 'Veri Merkezi Güvenlik Duvarı', 'Sunucu ve veri merkezi trafiğini dış siber saldırılara karşı korur.', fwPick.chosen, gwUnit, fwPick.alternatives);
                }

                const spinePick = pickSlot('spine', activeProfiles.filter(x => x.role === 'dc_spine'), gwUnit);
                if (scenario === 'ai_cluster') {
                    const srvQty = users >= 400 ? 3 : (users >= 150 ? 2 : 1);
                    const srvPick = pickSlot('ai_server', activeProfiles.filter(x => x.role === 'ai_server'), srvQty);
                    pushEntry('ai_server', 'Yapay Zeka (AI) GPU Sunucu', 'Büyük dil modeli (LLM) ve yoğun yapay zeka iş yüklerini çalıştıran ana GPU sistemi.', srvPick.chosen, srvQty, srvPick.alternatives);
                    pushEntry('spine', '100G Yüksek Hızlı AI Omurga Switch', 'GPU sunucuları birbirine darboğaz olmadan 100G hızında bağlar.', spinePick.chosen, gwUnit, spinePick.alternatives);
                    pushStockSplitAccessory('100G Fiber Optik Modül (QSFP28)', 'Sunucu ve 100G omurga switch arasındaki yüksek hızlı optik bağlantı uçları.', ['qsfp_100g'], srvQty * 8);
                    pushStockSplitAccessory('Kabin İçi Yönetim Kablosu (10G DAC)', 'Aynı kabin içindeki yönetim ve depolama bağlantıları için hazır kablo.', ['dac_10g'], srvQty * 4);

                    title = `${srvQty} Adet AI GPU Sunucu & 100G Veri Merkezi Paketi`;
                    desc = `${isHA ? 'Çift omurga yedekli' : 'Standart'} yüksek hızlı yapay zeka sunucu ve optik bağlantı çözümü`;
                    advisorNotes.push(`Yapay zeka iş yükleri için depoda hazır bulunan ${srvQty} adet GPU sunucu ve bunları 100G hızda bağlayan ${gwUnit} adet yüksek kapasiteli omurga switch seçildi.`);
                    advisorNotes.push(`Her GPU sunucunun yüksek hızlı veri aktarımı için ${srvQty * 8} adet 100G QSFP28 optik modül ve kabin içi yönetim kabloları eksiksiz eklendi.`);
                    layers = [
                        { layer: '1. GÜVENLİK KAPISI', label: wanSec !== 'lan_only' ? 'Veri Merkezi Firewall' : 'Mevcut Güvenlik' },
                        { layer: '2. 100G AI OMURGA', label: `${gwUnit}× ${spinePick.chosen?.sku || '100G Switch'}` },
                        { layer: '3. OPTİK BAĞLANTI', label: `${srvQty * 8}× 100G QSFP28 Modül` },
                        { layer: '4. AI GPU SUNUCU', label: `${srvQty}× ${srvPick.chosen?.sku || 'GPU Server'}` }
                    ];
                } else {
                    const leafQty = Math.max(2, Math.min(8, Math.ceil(users / 90)));
                    const leafPick = pickSlot('core_leaf', activeProfiles.filter(x => x.role === 'core_switch'), leafQty);
                    pushEntry('spine', '100G Merkez Omurga (Spine) Switch', 'Tüm sunucu kabinlerini birbirine 100G hızla bağlayan ana merkez switch.', spinePick.chosen, gwUnit, spinePick.alternatives);
                    pushEntry('core_leaf', 'Sunucu Kabini (10G/25G) Switch', 'Kabinlerdeki fiziksel sunucu ve depolama ünitelerinin bağlandığı yüksek hızlı switch.', leafPick.chosen, leafQty, leafPick.alternatives);
                    if (isHA && leafPick.chosen?.psuFam === 'c4_650') {
                        pushStockSplitAccessory('Sunucu Switch Yedek Güç Kaynağı (PSU)', 'Elektrik arızasında kabin switchlerinin kapanmasını önler.', ['psu_c4_650'], leafQty);
                    }
                    const qsfpLinks = gwUnit * leafQty * 2;
                    pushStockSplitAccessory('100G Omurga Optik Modül (QSFP28)', 'Her kabin-omurga 100G fiber hattının iki ucu için karşılıklı optik modül.', ['qsfp_100g'], qsfpLinks);
                    if (mediaPref === 'fiber') {
                        const sfpRole = leafPick.chosen?.uplinkSpeed === 25 ? ['sfp_25g'] : ['sfp_10g'];
                        pushStockSplitAccessory('Sunucu Fiber Optik Modül', 'Sunucuların kabin switchlerine fiber bağlantısı için optik uçlar.', sfpRole, leafQty * 8);
                    } else {
                        pushStockSplitAccessory('Kabin İçi Sunucu Kablosu (10G DAC)', 'Sunucuları aynı kabindeki switchlere ek modül gerektirmeden doğrudan bağlar.', ['dac_10g'], leafQty * 8);
                    }
                    requiredDataPorts = leafQty * 48;
                    title = `${leafQty} Sunucu Kabini · 10G/25G/100G Veri Merkezi Ağı`;
                    desc = `${isHA ? 'Çift merkez yedekli' : 'Standart'} sunucu odası ve veri merkezi anahtarlama paketi`;
                    advisorNotes.push(`${leafQty} kabinde toplam ${leafQty * 48} adet yüksek hızlı (10G/25G) sunucu portu sunan kabin switchleri ve ${gwUnit} adet 100G merkez omurga seçildi.`);
                    advisorNotes.push(`Kabinler ile merkez omurga arasındaki her 100G fiber bağlantının iki ucu için toplam ${qsfpLinks} adet uyumlu QSFP28 optik modül otomatik hesaplandı.`);
                    layers = [
                        { layer: '1. DIŞ GÜVENLİK', label: wanSec !== 'lan_only' ? '10G NGFW Firewall' : 'İç Veri Merkezi' },
                        { layer: '2. 100G MERKEZ OMURGA', label: `${gwUnit}× ${spinePick.chosen?.sku || 'Spine'}` },
                        { layer: '3. SUNUCU KABİNLERİ', label: `${leafQty}× ${leafPick.chosen?.sku || 'Leaf Switch'}` },
                        { layer: '4. SUNUCU BAĞLANTISI', label: mediaPref === 'fiber' ? 'Fiber Optik SFP+/SFP28' : 'Kabin İçi Hazır DAC Kablo' }
                    ];
                }
            } else {
                const gwQty = (isHA && users >= 80 && scenario !== 'branch') ? 2 : 1;

                let apCount = 0;
                let apPick = { chosen: null, alternatives: [] };
                if (wifiTier !== 'none') {
                    const usersPerAp = scenario === 'hospitality' ? 18 : (scenario === 'factory' ? 30 : 25);
                    apCount = Math.max(floors, Math.ceil(users / usersPerAp));
                    const apPool = wifiTier === 'wifi7'
                        ? activeProfiles.filter(x => x.role === 'ap_wifi7' || x.role === 'ap_wifi6')
                        : activeProfiles.filter(x => x.role === 'ap_wifi6' || x.role === 'ap_ac');
                    apPick = pickSlot('ap', apPool, apCount);
                }

                let phonePick = { chosen: null, alternatives: [] };
                if (phones > 0) {
                    phonePick = pickSlot('ip_phone', activeProfiles.filter(x => x.role === 'ip_phone'), phones);
                }

                let indSwQty = 0;
                let indPick = { chosen: null, alternatives: [] };
                let mainBuildingCameras = cameras;
                if (scenario === 'factory' && cameras >= 16) {
                    const fieldCams = Math.min(cameras, Math.ceil(cameras * 0.4));
                    mainBuildingCameras = cameras - fieldCams;
                    indPick = pickSlot('ind_switch', activeProfiles.filter(x => x.role === 'industrial_switch'), Math.ceil(fieldCams / 7));
                    if (indPick.chosen) {
                        const usableIndPorts = Math.max(4, indPick.chosen.rj45Ports);
                        indSwQty = Math.max(1, Math.ceil(fieldCams / usableIndPorts));
                    }
                }

                const apUnitWatts = apPick.chosen ? apPick.chosen.poeWatts : 25;
                requiredPoePorts = apCount + mainBuildingCameras + phones;
                requiredDataPorts = users + requiredPoePorts;
                requiredPoeWatts = Math.ceil(((apCount * apUnitWatts) + (mainBuildingCameras * 15) + (phones * 9)) * 1.20);
                const targetTotalPorts = Math.ceil(requiredDataPorts * 1.15);

                let swPool = activeProfiles.filter(x => x.role === 'access_switch');
                if (requiredPoePorts > 0) {
                    swPool = swPool.filter(x => x.poeWatts > 0);
                }
                const prefer24Port = (targetTotalPorts <= 24 && floors === 1);
                const filteredSwPool = swPool.filter(x => prefer24Port ? x.rj45Ports <= 24 : x.rj45Ports >= 48);
                const effectiveSwPool = filteredSwPool.length ? filteredSwPool : swPool;

                const estSwQty = Math.max(floors, Math.ceil(targetTotalPorts / (prefer24Port ? 22 : 44)));
                const swPick = pickSlot('access_switch', effectiveSwPool, estSwQty);
                const chosenSw = swPick.chosen;

                let swQty = floors;
                if (chosenSw) {
                    const byPorts = Math.ceil(targetTotalPorts / Math.max(1, chosenSw.rj45Ports));
                    const byPoe = requiredPoeWatts > 0 && chosenSw.poeWatts > 0
                        ? Math.ceil(requiredPoeWatts / chosenSw.poeWatts)
                        : 1;
                    swQty = Math.max(floors, byPorts, byPoe);
                }

                let rtrPick = { chosen: null, alternatives: [] };
                let fwPick = { chosen: null, alternatives: [] };
                if (wanSec === 'fw_router' || scenario === 'branch') {
                    const rtrPool = activeProfiles.filter(x => x.role === 'router' && (users > 200 ? x.uplinkSpeed >= 10 : true));
                    rtrPick = pickSlot('router', rtrPool.length ? rtrPool : activeProfiles.filter(x => x.role === 'router'), gwQty);
                    pushEntry('router', 'Kurumsal İnternet & Şube Router', 'Kurumun dış internet / Metro Ethernet hattını karşılar ve şube bağlantısını yönetir.', rtrPick.chosen, gwQty, rtrPick.alternatives);
                }
                if (wanSec !== 'lan_only') {
                    const fwPool = activeProfiles.filter(x => x.role === 'firewall' && (users >= 220 ? x.uplinkSpeed >= 10 : true));
                    fwPick = pickSlot('firewall', fwPool.length ? fwPool : activeProfiles.filter(x => x.role === 'firewall'), gwQty);
                    pushEntry('firewall', 'İnternet Güvenlik Duvarı (Firewall)', 'Kurum ağını siber saldırılara karşı korur, departman ve misafir internetini güvenle ayırır.', fwPick.chosen, gwQty, fwPick.alternatives);
                }

                const totalEdgeSwitches = swQty + indSwQty;
                const linksPerSwitch = isHA && totalEdgeSwitches >= 2 ? 2 : 1;
                const totalUplinkLines = totalEdgeSwitches * linksPerSwitch;
                const needsCoreSwitch = (floors >= 3 || totalEdgeSwitches >= 4 || totalUplinkLines > 4);
                let corePick = { chosen: null, alternatives: [] };
                const coreQty = needsCoreSwitch ? (isHA && totalEdgeSwitches >= 4 ? 2 : 1) : 0;

                if (needsCoreSwitch) {
                    corePick = pickSlot('core_switch', activeProfiles.filter(x => x.role === 'core_switch'), coreQty);
                    pushEntry('core_switch', 'Merkez Sistem Odası Toplama (Omurga) Switch', `${floors} ayrı kat/bölümden gelen tüm fiber optik kabloları merkez odada yüksek hızla tek noktada toplar.`, corePick.chosen, coreQty, corePick.alternatives);
                    if (isHA && corePick.chosen?.psuFam === 'c4_650') {
                        pushStockSplitAccessory('Merkez Switch Yedek Güç Kaynağı', 'Merkez toplama switchinin kesintisiz çalışması için 2. güç ünitesi.', ['psu_c4_650'], coreQty);
                    }
                }

                if (chosenSw) {
                    if (policy === 'stock_first' && chosenSw.stock > 0 && chosenSw.stock < swQty && !wizModelSwaps['access_switch']) {
                        const firstTake = chosenSw.stock;
                        const remSw = swQty - firstTake;
                        pushEntry('access_switch', 'Kat & Ofis Dağıtım Switch (Ana Parti)', 'Bilgisayar, kamera, Wi-Fi ve telefonlara ağ bağlantısı ve PoE elektrik dağıtır.', chosenSw, firstTake, swPick.alternatives);
                        const secondCand = effectiveSwPool
                            .filter(x => x.sku !== chosenSw.sku && x.stock >= remSw && x.rj45Ports >= chosenSw.rj45Ports)
                            .sort((a, b) => scoreCandidateForPolicy(b, remSw, policy, brandPref) - scoreCandidateForPolicy(a, remSw, policy, brandPref))[0];
                        if (secondCand) {
                            pushEntry('access_switch_2', 'Kat & Ofis Dağıtım Switch (Tamamlayıcı Stok)', 'İlk modelin depo stoğunu aşan katlar için tam uyumlu ikinci hazır stok modeli.', secondCand, remSw, []);
                            advisorNotes.push(`Depoda ${firstTake} adet ${chosenSw.sku} bulunduğu için kalan ${remSw} adet ihtiyaç, bekleme olmaması adına tam uyumlu stoktaki ${secondCand.sku} modeliyle tamamlandı.`);
                        } else {
                            pushEntry('access_switch', 'Kat & Ofis Dağıtım Switch', 'Bilgisayar, kamera, Wi-Fi ve telefonlara ağ ve PoE elektrik dağıtır.', chosenSw, remSw, swPick.alternatives);
                        }
                    } else {
                        pushEntry('access_switch', 'Kat & Ofis Dağıtım Switch', `Bilgisayar, IP kamera ve Wi-Fi cihazlarına hem ağ bağlantısı hem PoE elektrik dağıtır (${chosenSw.rj45Ports} Port${chosenSw.poeWatts ? `, ${chosenSw.poeWatts}W PoE` : ''}).`, chosenSw, swQty, swPick.alternatives);
                    }

                    if (chosenSw.uplinkType === 'modular_c9300') {
                        pushStockSplitAccessory(
                            'Zorunlu 10G Fiber Uplink Yuva Kartı',
                            `${chosenSw.sku} modüler bir switch olduğu için fiber/DAC kabloların takılabilmesi adına her cihaza 1 adet takılması zorunludur.`,
                            ['nm_c9300_10g', 'nm_c9300_25g'],
                            swQty
                        );
                    } else if (chosenSw.uplinkType === 'modular_c9200') {
                        pushStockSplitAccessory(
                            'Zorunlu 10G Fiber Uplink Yuva Kartı',
                            `${chosenSw.sku} şasisine 10G fiber kablo takabilmek için zorunlu orijinal genişleme modülü.`,
                            ['nm_c9200_10g', 'nm_c9200_1g'],
                            swQty
                        );
                    }

                    if (isHA && chosenSw.psuFam !== 'internal' && chosenSw.psuFam !== 'none') {
                        const psuMap = {
                            c1_1100: ['psu_c1_1100'],
                            c1_715:  ['psu_c1_715', 'psu_c1_1100'],
                            c1_350:  ['psu_c1_350', 'psu_c1_715'],
                            c5_1000: ['psu_c5_1000', 'psu_c5_600'],
                            c5_125:  ['psu_c5_125'],
                            c6_1000: ['psu_c6_1000'],
                            c6_125:  ['psu_c6_125']
                        };
                        const allowedPsus = psuMap[chosenSw.psuFam] || [];
                        if (allowedPsus.length) {
                            pushStockSplitAccessory(
                                'Yedek Güç Kaynağı (2. Hot-Plug PSU)',
                                `${chosenSw.sku} cihazının kendi güç kaynağı arızalansa dahi kameraların ve ağın kapanmaması için birebir uyumlu 2. güç ünitesi.`,
                                allowedPsus,
                                swQty
                            );
                        }
                    }

                    const switchesPerFloor = swQty / Math.max(1, floors);
                    if (isHA && switchesPerFloor > 1) {
                        if (chosenSw.stackFam === 'c9300_t1') {
                            pushStockSplitAccessory(
                                'Kat İçi Switch Birleştirme (StackWise-480) Kablosu',
                                'Aynı kat kabinindeki birden fazla C9300 switchi tek bir cihaz gibi yedekli çalıştırır.',
                                ['stack_kit_c9300', 'stack_cable_t1'],
                                swQty
                            );
                        } else if (chosenSw.stackFam === 'c9200l_t4') {
                            pushStockSplitAccessory(
                                'Kat İçi Switch Birleştirme (C9200L Stack) Kiti',
                                'Aynı kabindeki C9200L switchleri yüksek hızlı yığın (stack) olarak birleştirir.',
                                ['stack_kit_c9200l'],
                                swQty
                            );
                        }
                    }
                }

                if (indSwQty > 0 && indPick.chosen) {
                    pushEntry('ind_switch', 'Zorlu Ortam / Saha Kamera Switch (Endüstriyel)', 'Üretim sahası, dış ortam panosu ve tozlu/sıcak noktalardaki IP kameraları güvenle besler.', indPick.chosen, indSwQty, indPick.alternatives);
                    if (isHA) {
                        pushStockSplitAccessory('Endüstriyel Saha Switch Güç Kaynağı', 'Endüstriyel saha switchleri için uyumlu AC/DC pano güç beslemesi.', ['psu_ie_170'], Math.min(indSwQty, 2));
                    }
                }

                const swSpeed = chosenSw ? chosenSw.uplinkSpeed : 10;
                if (mediaPref === 'dac' && floors === 1) {
                    pushStockSplitAccessory('Kabin İçi Hazır Bağlantı Kablosu (10G DAC)', 'Aynı kabin içindeki switch ve güvenlik duvarını ek optik modül gerektirmeden birbirine bağlar.', ['dac_10g'], Math.max(2, swQty * linksPerSwitch));
                } else {
                    const floorFiberEnds = swQty * linksPerSwitch * 2;
                    if (swSpeed === 1) {
                        pushStockSplitAccessory(
                            '1G Fiber Optik Bağlantı Modülü (SFP)',
                            `Seçilen ${chosenSw?.sku || 'switch'} 1G SFP fiber yuvasına sahip olduğu için her fiber hattın iki ucuna tam uyumlu 1G optik modül.`,
                            ['sfp_1g'],
                            floorFiberEnds
                        );
                    } else {
                        pushStockSplitAccessory(
                            '10G Fiber Optik Bağlantı Modülü (SFP+)',
                            'Kat kabinleri ile merkez sistem odası arasındaki her 10G fiber hattın iki ucuna (kat + merkez) takılan orijinal optik modül.',
                            ['sfp_10g'],
                            floorFiberEnds
                        );
                    }
                    if (indSwQty > 0) {
                        pushStockSplitAccessory('Saha Kabini 1G Fiber Optik Modül (SFP)', 'Üretim sahasındaki endüstriyel kamera panolarını merkeze fiberle bağlayan 1G optik uçlar.', ['sfp_1g'], indSwQty * 2);
                    }
                    if (mediaPref === 'mixed' && (needsCoreSwitch || wanSec !== 'lan_only')) {
                        pushStockSplitAccessory('Merkez Kabin İçi Kısa Kablo (10G DAC)', 'Merkez sistem odasındaki güvenlik duvarı, router ve omurga switch arasındaki kabin içi bağlantı.', ['dac_10g'], Math.max(2, gwQty * 2));
                    }
                }

                if (apCount > 0 && apPick.chosen) {
                    if (policy === 'stock_first' && apPick.chosen.stock > 0 && apPick.chosen.stock < apCount && !wizModelSwaps['ap']) {
                        const take1 = apPick.chosen.stock;
                        const remAp = apCount - take1;
                        pushEntry('ap', 'Tavan Tipi Kablosuz Wi-Fi Noktası (Ana Alanlar)', 'Ofis ve yoğun ortak alanlarda kesintisiz kablosuz internet sağlar.', apPick.chosen, take1, apPick.alternatives);
                        const ap2 = activeProfiles.filter(x => (x.role === 'ap_wifi6' || x.role === 'ap_ac') && x.sku !== apPick.chosen.sku && x.stock >= remAp)[0];
                        if (ap2) {
                            pushEntry('ap_2', 'Kablosuz Wi-Fi Noktası (Tamamlayıcı Kat Stoğu)', 'Tüm Wi-Fi cihazlarının bugün depodan eksiksiz çıkması için uyumlu ikinci hazır stok modeli.', ap2, remAp, []);
                        } else {
                            pushEntry('ap', 'Kablosuz Wi-Fi Erişim Noktası', 'Kat genelinde kurumsal kablosuz kapsama sağlar.', apPick.chosen, remAp, apPick.alternatives);
                        }
                    } else {
                        pushEntry('ap', 'Kurumsal Kablosuz Wi-Fi Erişim Noktası', `Bina genelinde ${users} kullanıcının kopmadan dolaşabilmesi için hesaplanmış PoE beslemeli kablosuz erişim noktası.`, apPick.chosen, apCount, apPick.alternatives);
                    }

                    if (apCount >= 12 && apPick.chosen.brand === 'Cisco') {
                        const wlcPick = pickSlot('wlc', activeProfiles.filter(x => x.role === 'wlc'), 1);
                        if (wlcPick.chosen && wlcPick.chosen.stock >= 1) {
                            pushEntry('wlc', 'Merkezi Kablosuz Ağ (Wi-Fi) Yönetim Cihazı', `${apCount} adet Wi-Fi noktasını tek ekrandan yönetir; katlar arası gezerken bağlantının kopmasını engeller.`, wlcPick.chosen, 1, wlcPick.alternatives);
                        }
                    }
                }

                if (phones > 0 && phonePick.chosen) {
                    pushEntry('ip_phone', 'Kurumsal Masaüstü IP Telefon', 'Switch üzerinden PoE elektrik alarak çalışan, ek adaptör gerektirmeyen HD sesli kurumsal masa telefonu.', phonePick.chosen, phones, phonePick.alternatives);
                }

                const scenNames = {
                    office: 'Ofis & Genel Merkez',
                    factory: 'Fabrika, Saha & CCTV',
                    hospitality: 'Otel, Hastane & Kampüs',
                    branch: 'Şube & Mağaza'
                };
                title = `${scenNames[scenario]} Paketi (${users} Çalışan${cameras ? ` · ${cameras} Kamera` : ''}${phones ? ` · ${phones} IP Tel` : ''})`;
                desc = `${floors} kat/dağıtım noktasında ${isHA ? 'çift güç ve yedeklilik korumalı' : 'ekonomik'} %100 parça uyumlu kurumsal çözüm`;

                const totalProvidedPorts = (chosenSw ? chosenSw.rj45Ports * swQty : 0) + (indPick.chosen ? indPick.chosen.rj45Ports * indSwQty : 0);
                const totalProvidedPoe = (chosenSw ? chosenSw.poeWatts * swQty : 0) + (indPick.chosen ? indPick.chosen.poeWatts * indSwQty : 0);

                advisorNotes.push(`Port & Büyüme Hesabı: ${users} bilgisayar${apCount ? ` + ${apCount} Wi-Fi` : ''}${cameras ? ` + ${cameras} kamera` : ''}${phones ? ` + ${phones} telefon` : ''} için gereken ${requiredDataPorts} ağ girişine karşılık toplam ${totalProvidedPorts} port sunularak ileride eklenecek cihazlar için güvenli boş kapasite bırakıldı.`);
                if (requiredPoeWatts > 0) {
                    advisorNotes.push(`Elektrik (PoE) Uyumu: Kamera, Wi-Fi ve telefonların çekeceği ~${requiredPoeWatts}W güç ihtiyacına karşılık seçilen switchler toplam ${totalProvidedPoe.toLocaleString('tr-TR')}W PoE gücü sağlar; cihazlar güç yetersizliğinden kapanmaz.`);
                }
                if (chosenSw?.uplinkType.startsWith('modular_')) {
                    advisorNotes.push(`Eksiksiz Parça Kontrolü: Seçilen ${chosenSw.sku} modüler yapıda olduğu için zorunlu fiber yuva kartları, ${isHA ? 'uyumlu 2. yedek güç kaynakları ve ' : ''}her fiber hattın iki ucu için uyumlu optik modüller pakete otomatik dahil edildi.`);
                } else {
                    advisorNotes.push(`Eksiksiz Parça Kontrolü: Seçilen ${chosenSw?.sku || 'switch'} dahili fiber çıkışlara sahip olduğu için ek yuva kartı maliyeti çıkarmaz; uyumlu ${swSpeed}G optik modüller${isHA ? ' ve yedek güç aksesuarları' : ''} birebir eşleştirildi.`);
                }

                layers = [
                    { layer: '1. İNTERNET & GÜVENLİK', label: wanSec === 'lan_only' ? 'Mevcut Dış Hat' : `${fwPick.chosen?.sku || ''}${rtrPick.chosen ? ' + Router' : ''}` },
                    { layer: '2. MERKEZ TOPLAMA', label: needsCoreSwitch ? `${coreQty}× ${corePick.chosen?.sku || 'Omurga'}` : 'Doğrudan Merkez Kabin' },
                    { layer: '3. KAT & SAHA DAĞITIM', label: `${swQty}× ${chosenSw?.sku || 'Switch'}${indSwQty ? ` + ${indSwQty}× Saha` : ''}` },
                    { layer: '4. WI-FI & UÇ CİHAZLAR', label: `${apCount ? apCount + ' Wi-Fi' : 'Kablolu'}${cameras ? ` · ${cameras} Kam.` : ''}${phones ? ` · ${phones} Tel.` : ''}` }
                ];
            }

            // SFP/GBIC upsell: her switch alımında uyumlu optik modül (SFP/GBIC/QSFP) pazarlaması kritiktir.
            const _swEntries = rawEntries.filter(e => {
                const pr = profileTopologyHardware(e.product);
                return pr.role === 'access_switch' || pr.role === 'industrial_switch' ||
                       pr.role === 'core_switch' || pr.role === 'dc_spine' || pr.role === 'core_leaf';
            });
            const _totalSwitches = _swEntries.reduce((s, e) => s + (e.qty || 0), 0);
            if (_totalSwitches > 0) {
                const _maxSpeed = Math.max(..._swEntries.map(e => profileTopologyHardware(e.product).uplinkSpeed || 0), 1);
                let _pool, _label;
                if (_maxSpeed >= 100) { _pool = ['qsfp_100g']; _label = '100G QSFP28'; }
                else if (_maxSpeed >= 25) { _pool = ['sfp_25g', 'sfp_10g']; _label = '25G SFP28'; }
                else if (_maxSpeed >= 10) { _pool = ['sfp_10g']; _label = '10G SFP+'; }
                else { _pool = ['sfp_1g']; _label = '1G SFP/GBIC'; }
                pushStockSplitAccessory(
                    `Switch Uplink ${_label} Modülü (Ek Satış Fırsatı)`,
                    `Seçilen ${_totalSwitches} adet switch'in boş fiber uplink yuvalarına takılabilen uyumlu ${_label} optik modül (SFP/GBIC). Mevcut fiber altyapıya bağlanma ve gelecekteki genişleme için her switch başına en az 2 adet önerilir.`,
                    _pool,
                    Math.max(2, _totalSwitches * 2)
                );
                advisorNotes.push(`SFP/GBIC Fırsatı: Seçilen ${_totalSwitches} adet switch için uyumlu ${_label} SFP/GBIC optik modüller pakete eklendi; mevcut fiber altyapıya bağlanma ve gelecekteki genişleme için kritik aksesuardır.`);
            }

            const mergedMap = new Map();
            rawEntries.forEach(e => {
                const k = e.product.sku;
                if (mergedMap.has(k)) {
                    mergedMap.get(k).qty += e.qty;
                } else {
                    mergedMap.set(k, { ...e });
                }
            });

            const finalItems = [];
            mergedMap.forEach((val, sku) => {
                const effectiveQty = (!ignoreOverrides && wizCustomQtyOverrides[sku] !== undefined) ? wizCustomQtyOverrides[sku] : val.qty;
                if (effectiveQty > 0) finalItems.push({ ...val, recommendedQty: val.qty, qty: effectiveQty });
            });

            let providedPorts = 0, providedPoeW = 0, inStockLines = 0, totalPhysicalPieces = 0, allInStock = true;
            finalItems.forEach(it => {
                const pr = profileTopologyHardware(it.product);
                totalPhysicalPieces += it.qty;
                if (it.product.stock >= it.qty) inStockLines++;
                else allInStock = false;
                if (pr.role === 'access_switch' || pr.role === 'industrial_switch') {
                    providedPorts += pr.rj45Ports * it.qty;
                    providedPoeW += pr.poeWatts * it.qty;
                } else if (pr.role === 'core_switch' || pr.role === 'dc_spine') {
                    if (!providedPorts) providedPorts += pr.uplinkPorts * it.qty;
                }
            });

            return {
                title,
                desc,
                items: finalItems,
                layers,
                advisorNotes,
                telemetry: {
                    portsLabel: providedPorts > 0
                        ? `${providedPorts} Port${requiredDataPorts ? ` (İhtiyaç: ${requiredDataPorts})` : ''}`
                        : 'Yüksek Hızlı Optik',
                    powerLabel: requiredPoeWatts > 0
                        ? `${providedPoeW.toLocaleString('tr-TR')}W (İhtiyaç: ${requiredPoeWatts}W)`
                        : (providedPoeW > 0 ? `${providedPoeW.toLocaleString('tr-TR')}W PoE Hazır` : 'AC Standart Besleme'),
                    throughputLabel: `${inStockLines}/${finalItems.length} Kalem (${totalPhysicalPieces} Parça)`,
                    allInStock
                }
            };
        }

        function renderWizard() {
            const titleEl = document.getElementById('wiz-package-title');
            if (!titleEl) return;
            const b = getWizardBundle(false);
            titleEl.textContent = b.title;
            document.getElementById('wiz-package-desc').textContent = b.desc;

            const stockBadge = document.getElementById('wiz-stock-readiness');
            if (stockBadge) {
                stockBadge.textContent = b.telemetry.allInStock ? '✓ %100 Depo Stoklu · Hemen Teslim' : '⚡ Stok + Kısmi Proje Tedarik';
                stockBadge.className = b.telemetry.allInStock
                    ? 'px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono text-[10px] font-bold'
                    : 'px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-mono text-[10px] font-bold';
            }

            const layersEl = document.getElementById('wiz-topology-layers');
            if (layersEl) {
                layersEl.innerHTML = b.layers.map(l => `
                    <div class="p-2.5 rounded-xl bg-slate-900/80 border border-cyan-500/20">
                        <div class="text-[9px] font-mono text-cyan-400 font-bold">${escapeAttr(l.layer)}</div>
                        <div class="text-[11px] text-white font-semibold truncate mt-0.5" title="${escapeAttr(l.label)}">${escapeAttr(l.label)}</div>
                    </div>`).join('');
            }

            const guideEl = document.getElementById('wiz-advisor-guide');
            if (guideEl) {
                const _sfpNote = (b.advisorNotes || []).find(n => /SFP\/GBIC Fırsatı/.test(n));
                const _otherNotes = (b.advisorNotes || []).filter(n => !/SFP\/GBIC Fırsatı/.test(n));
                guideEl.innerHTML = `
                    <div class="font-mono text-[10px] font-bold uppercase text-cyan-400 flex items-center gap-1.5">
                        <i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-emerald-400"></i>
                        Kurum &amp; Bayi Çözüm Kılavuzu — Neden Bu Paket Önerildi?
                    </div>
                    ${_sfpNote ? `<div class="mt-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11px] leading-snug flex items-start gap-2">
                        <i data-lucide="sparkles" class="w-4 h-4 text-amber-400 shrink-0 mt-0.5"></i>
                        <span><strong class="text-amber-300">SFP/GBIC Satış Fırsatı:</strong> ${escapeAttr(_sfpNote.replace(/^SFP\/GBIC Fırsatı:\s*/, ''))}</span>
                    </div>` : ''}
                    <ul class="space-y-1 text-[11px] text-slate-300 leading-relaxed list-disc pl-4 mt-2">
                        ${_otherNotes.map(n => `<li>${escapeAttr(n)}</li>`).join('')}
                    </ul>`;
            }

            let totalNetUSD = 0, totalGplUSD = 0;
            document.getElementById('wiz-items-list').innerHTML = b.items.map(e => {
                const unitNet = getDealerNetUSD(e.product.priceUSD);
                const unitGpl = Number(e.product.listPriceUSD) > unitNet ? Number(e.product.listPriceUSD) : e.product.priceUSD;
                const lineNet = unitNet * e.qty;
                totalNetUSD += lineNet;
                totalGplUSD += unitGpl * e.qty;
                const stockOk = e.product.stock >= e.qty;

                const hasAlts = e.slotKey && Array.isArray(e.alternatives) && e.alternatives.length > 1;
                const altSelectHtml = hasAlts ? `
                    <div class="mt-1.5 flex items-center gap-1.5">
                        <span class="text-[10px] font-mono text-slate-400">Stoktaki Alternatif:</span>
                        <select onchange="swapWizardSlotModel('${escapeAttr(e.slotKey)}', this.value)" aria-label="${escapeAttr(e.role)} alternatif model seç"
                            class="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-700 hover:border-cyan-500 text-[10px] font-mono text-cyan-300 max-w-[250px]">
                            ${e.alternatives.map(alt => `<option value="${escapeAttr(alt.sku)}" ${alt.sku === e.product.sku ? 'selected' : ''}>${escapeAttr(alt.sku)} (Stok: ${alt.stock} · $${Number(getDealerNetUSD(alt.priceUSD)).toLocaleString('tr-TR', { maximumFractionDigits: 0 })})</option>`).join('')}
                        </select>
                    </div>` : '';

                return `
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 hover:border-cyan-500/30 rounded-xl px-3.5 py-3 transition-colors">
                        <div class="flex items-start gap-3 min-w-0 flex-1">
                            ${renderProductThumb(e.product, 'w-10 h-10 rounded-lg mt-0.5')}
                            <div class="min-w-0 flex-1">
                                <div class="flex flex-wrap items-center gap-1.5">
                                    <span class="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-mono text-[9px] font-bold">${escapeAttr(e.role)}</span>
                                    <span onclick="openStoreProductModal(${e.product.id})" class="cursor-pointer font-mono text-xs font-bold text-white hover:text-cyan-400 underline decoration-dotted">${escapeAttr(e.product.sku)}</span>
                                    <span class="px-1.5 py-0.5 rounded font-mono text-[10px] font-bold ${stockOk ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-300'}">${stockOk ? `✓ Stokta ${e.product.stock} Adet` : `Depoda ${e.product.stock} / Kalanı Sipariş`}</span>
                                </div>
                                <p class="text-xs font-semibold text-slate-200 truncate mt-0.5">${escapeAttr(e.product.title)}</p>
                                ${e.guideWhy ? `<p class="text-[11px] text-slate-400 leading-snug mt-0.5">${escapeAttr(e.guideWhy)}</p>` : ''}
                                ${altSelectHtml}
                            </div>
                        </div>
                        <div class="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-12 sm:pl-0">
                            <div class="inline-flex items-center rounded-lg bg-slate-950 border border-slate-700 font-mono text-xs">
                                <button type="button" onclick="adjustWizardItemQty('${escapeAttr(e.product.sku)}', -1)" class="px-2.5 py-1 text-slate-400 hover:text-white font-bold">-</button>
                                <span class="px-2.5 py-1 text-cyan-300 font-black">${e.qty}</span>
                                <button type="button" onclick="adjustWizardItemQty('${escapeAttr(e.product.sku)}', 1)" class="px-2.5 py-1 text-slate-400 hover:text-white font-bold">+</button>
                            </div>
                            <div class="text-right min-w-[96px]">
                                <div class="font-mono text-xs font-black text-white">${formatMoney(lineNet)}</div>
                                <div class="font-mono text-[10px] text-slate-500">${formatMoney(unitNet)} / ad.</div>
                            </div>
                        </div>
                    </div>`;
            }).join('');

            const savedPct = totalGplUSD > totalNetUSD ? Math.round((1 - totalNetUSD / totalGplUSD) * 100) : 0;
            const kPorts = document.getElementById('wiz-kpi-ports');
            const kPower = document.getElementById('wiz-kpi-power');
            const kTp = document.getElementById('wiz-kpi-throughput');
            const kSav = document.getElementById('wiz-kpi-savings');
            if (kPorts) kPorts.textContent = b.telemetry.portsLabel;
            if (kPower) kPower.textContent = b.telemetry.powerLabel;
            if (kTp) kTp.textContent = b.telemetry.throughputLabel;
            if (kSav) kSav.textContent = savedPct > 0 ? `-%${savedPct} Liste Avantajı` : 'Net B2B Fiyat';

            const gplEl = document.getElementById('wiz-gpl-total');
            if (gplEl) gplEl.textContent = totalGplUSD > totalNetUSD ? `Liste: ${formatMoney(totalGplUSD)}` : '';
            document.getElementById('wiz-total-price').textContent = formatMoney(totalNetUSD);
            const altEl = document.getElementById('wiz-total-alt');
            if (altEl) altEl.textContent = formatAltMoney(totalNetUSD);
            safeCreateIcons();
        }

        function exportWizardBomCsv() {
            if (!isAdminHost() || !isAdminAuthenticated) { showToast('Güvenlik politikası gereği siteden dosya indirme işlemi kapatılmıştır.'); return; } 
            const b = getWizardBundle(false);
            if (!b.items.length) { showToast('İndirilecek kalem yok.'); return; }
            const sep = ';';
            const escCsv = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
            const header = ['Sistemdeki_Gorevi', 'Neden_Secildi_Kilavuz', 'SKU', 'Marka', 'Urun_Adi', 'Onerilen_Adet', 'Depo_Stogu', 'Liste_USD', 'Birim_Net_USD', 'Satir_Toplam_USD'].join(sep);
            const rows = b.items.map(e => {
                const net = getDealerNetUSD(e.product.priceUSD);
                const gpl = e.product.listPriceUSD || e.product.priceUSD;
                return [
                    escCsv(e.role),
                    escCsv(e.guideWhy || ''),
                    escCsv(e.product.sku),
                    escCsv(e.product.brand),
                    escCsv(e.product.title),
                    e.qty,
                    e.product.stock,
                    gpl.toFixed(2),
                    net.toFixed(2),
                    (net * e.qty).toFixed(2)
                ].join(sep);
            });
            const blob = new Blob(['\uFEFF' + [header, ...rows].join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8;' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `ecorptech_cozum_kilavuzu_BOM_${Date.now().toString().slice(-5)}.csv`;
            a.click();
            showToast('Açıklamalı Excel (CSV) çözüm ve malzeme listesi indirildi.');
        }

        function printWizardCustomerGuide() {
            const b = getWizardBundle(false);
            if (!b.items.length) { showToast('Yazdırılacak paket bulunamadı.'); return; }
            let totalUSD = 0;
            const rowsHtml = b.items.map((e, i) => {
                const net = getDealerNetUSD(e.product.priceUSD);
                const line = net * e.qty;
                totalUSD += line;
                return `<tr>
                    <td style="padding:8px;border:1px solid #cbd5e1;font-weight:700;">${i + 1}. ${escapeAttr(e.role)}</td>
                    <td style="padding:8px;border:1px solid #cbd5e1;font-family:monospace;font-weight:700;">${escapeAttr(e.product.sku)}</td>
                    <td style="padding:8px;border:1px solid #cbd5e1;"><strong>${escapeAttr(e.product.title)}</strong><br><span style="color:#475569;font-size:11px;">${escapeAttr(e.guideWhy || '')}</span></td>
                    <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">${e.qty}</td>
                    <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;">${e.product.stock >= e.qty ? 'Stokta Hazır' : 'Kısmi Stok'}</td>
                    <td style="padding:8px;border:1px solid #cbd5e1;text-align:right;font-family:monospace;font-weight:700;">$${line.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                </tr>`;
            }).join('');

            const w = window.open('', '_blank');
            if (!w) { showToast('Açılır pencere engellendi, lütfen tarayıcıdan izin verin.'); return; }
            w.document.write(`<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8"><title>${escapeAttr(b.title)} — Çözüm Kılavuzu</title>
                <style>body{font-family:system-ui,-apple-system,sans-serif;color:#0f172a;padding:28px;max-width:960px;margin:auto;font-size:12px;}h1{font-size:20px;margin:0 0 4px;}table{width:100%;border-collapse:collapse;margin-top:14px;}th{background:#0f172a;color:#fff;padding:9px;text-align:left;font-size:11px;}.box{background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:14px;margin-top:14px;}</style>
                </head><body>
                <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #0891b2;padding-bottom:12px;">
                    <div><h1>Enterprise Corporation Technology — Kurumsal Çözüm Kılavuzu</h1><div style="color:#475569;">${escapeAttr(b.title)} · ${escapeAttr(b.desc)}</div></div>
                    <div style="text-align:right;font-family:monospace;"><strong>e-corptech.com</strong><br>${new Date().toLocaleDateString('tr-TR')}</div>
                </div>
                <div class="box"><strong>Neden Bu Mimari Önerildi?</strong><ul style="margin:6px 0 0;padding-left:18px;line-height:1.6;">${(b.advisorNotes || []).map(n => `<li>${escapeAttr(n)}</li>`).join('')}</ul></div>
                <table><thead><tr><th>Sistemdeki Görevi</th><th>Model / SKU</th><th>Ürün &amp; Kullanım Amacı</th><th>Adet</th><th>Teslimat</th><th>Toplam (USD)</th></tr></thead><tbody>${rowsHtml}</tbody></table>
                <div style="margin-top:16px;text-align:right;font-size:15px;font-family:monospace;"><strong>KDV Hariç Net Paket Toplamı: $${totalUSD.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD</strong> (≈ ${(totalUSD * db.settings.effectiveUSD).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺)</div>
                <script>window.onload=function(){window.print();};<\/script></body></html>`);
            w.document.close();
        }

        function createDirectWizardProforma() {
            const b = getWizardBundle(false);
            if (!b.items.length) { showToast('Paket boş.'); return; }
            const dealer = getActiveDealer();
            const orderId = 'ECP-2026-' + Math.floor(8950 + Math.random() * 999);
            const items = b.items.map(e => ({
                sku: e.product.sku,
                title: `${e.product.title} [${e.role}]`,
                qty: e.qty,
                unitUSD: getDealerNetUSD(e.product.priceUSD)
            }));
            db.orders.unshift({
                id: orderId,
                date: new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toTimeString().slice(0, 5),
                dealerId: dealer ? dealer.id : null,
                company: dealer ? dealer.company : 'Kurumsal Proje Müşterisi (Çözüm Kılavuzu)',
                vkn: dealer ? dealer.vkn : 'Kurumsal Vergi Mükellefi',
                contact: dealer ? dealer.contact : 'BT & Satınalma Birimi',
                projectRef: b.title,
                lockedRate: db.settings.effectiveUSD,
                status: 'Proforma Onaylandı',
                items
            });
            db.notifications.unshift({ id: Date.now(), icon: 'file-spreadsheet', color: 'text-amber-400', title: `Çözüm Kılavuzu Proforması: ${orderId}`, desc: `${db.orders[0].company} · ${items.length} kalem BOM`, time: 'Az önce', tab: 'orders' });
            saveState();
            triggerBackgroundWebhookAlert('Yeni Çözüm Kılavuzu Proforması (' + orderId + ')', buildOrderSummaryText(db.orders[0]), db.orders[0]);
            openProformaPreview(orderId);
            showToast(`${orderId} numaralı resmi proforma oluşturuldu.`);
        }

        function addWizardBundleToCart() {
            const b = getWizardBundle(false);
            if (!b.items.length) { showToast('Pakette eklenecek donanım yok.'); return; }
            b.items.forEach(e => addToCart(e.product.id, e.qty, true));
            updateCartUI();
            toggleCart(true);
            showToast(`${b.items.length} uyumlu donanım kalemi ayrı stok satırları olarak sepete eklendi.`);
        }

        function submitPreSalesRequest(source) {
            const dealer = getActiveDealer(), comp = dealer ? dealer.company : 'Kurumsal B2B Portal Ziyaretçisi', vkn = dealer ? dealer.vkn : 'B2B Portal', contact = dealer ? dealer.contact : 'Satın Alma', defaultDisc = dealer ? getTierInfo(dealer.tier).pct : 5;
            let req;
            if (source === 'rack') {
                const b = getCurrentRackBuild();
                req = { id: 'REQ-AI-' + Math.floor(420 + Math.random() * 500), type: '3D AI Rack Yapılandırıcı', dealerId: dealer ? dealer.id : null, company: comp, vkn, contact, title: `${b.gpu.name} (${b.gpu.uSize}) Özel AI Kümesi`, specs: [b.gpu.name, b.cpu.name, b.ram.name, b.sto.name, b.nic.short], powerKw: `${(b.totalWatts / 1000).toFixed(1)} kW`, baseUSD: b.baseUSD, discountPct: defaultDisc, engineerApproved: false, converted: false };
            } else {
                const b = getWizardBundle(false);
                req = {
                    id: 'REQ-TOP-' + Math.floor(420 + Math.random() * 500),
                    type: 'AI Çözüm & Topoloji Mimarı',
                    dealerId: dealer ? dealer.id : null,
                    company: comp, vkn, contact,
                    title: b.title,
                    specs: b.items.map(e => `${e.qty}x ${e.product.sku} (${e.role})`),
                    bomItems: b.items.map(e => ({ sku: e.product.sku, title: `${e.product.title} [${e.role}]`, qty: e.qty, listUnitUSD: e.product.priceUSD })),
                    powerKw: `${b.telemetry.portsLabel} · ${b.telemetry.powerLabel}`,
                    baseUSD: b.items.reduce((s, e) => s + e.product.priceUSD * e.qty, 0),
                    discountPct: defaultDisc,
                    engineerApproved: false,
                    converted: false
                };
            }
            db.aiRequests.unshift(req);
            db.notifications.unshift({ id: Date.now(), icon: 'cpu', color: 'text-cyan-400', title: `Yeni Pre-Sales Talebi: ${req.id}`, desc: `${comp} özel mimari proje talebi gönderdi.`, time: 'Az önce', tab: 'ailab' });
            saveState();
            showToast(`${req.id} Yönetim Komuta Merkezine iletildi.`);
            notifyAiRequestChannels(req, false);
        }

        // Karşılaştırma
        function toggleCompare(id) { const i = compareList.indexOf(id); if (i > -1) compareList.splice(i, 1); else if (compareList.length >= 4) { showToast('En fazla 4 ürün karşılaştırabilirsiniz.'); return; } else compareList.push(id); updateCompareBar(); renderStoreCatalog(); }
        function clearCompare() { compareList = []; updateCompareBar(); renderStoreCatalog(); }
        function updateCompareBar() {
            const bar = document.getElementById('compare-bar'), badge = document.getElementById('header-compare-badge');
            compareList = compareList.filter(id => db.inventory.some(p => p.id === id && p.active));
            document.getElementById('compare-count').textContent = compareList.length; badge.textContent = compareList.length;
            if (compareList.length > 0 && appMode === 'store') {
                badge.classList.remove('hidden'); bar.classList.remove('translate-y-full');
                document.getElementById('compare-chips').innerHTML = compareList.map(id => { const p = db.inventory.find(x => x.id === id); return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 font-mono text-xs whitespace-nowrap">${p.sku}<button onclick="toggleCompare(${p.id})" class="text-slate-400 hover:text-white">×</button></span>`; }).join('');
            } else { if (!compareList.length) badge.classList.add('hidden'); bar.classList.add('translate-y-full'); }
        }
        function openCompareModal() {
            if (compareList.length < 2) { showToast('En az 2 ürün seçin.'); return; }
            const items = compareList.map(id => db.inventory.find(p => p.id === id)).filter(Boolean);
            document.getElementById('compare-modal-body').innerHTML = `<table class="w-full text-left border-collapse min-w-[640px] text-xs"><thead><tr><th class="p-3 bg-slate-100 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800 font-mono uppercase text-slate-500 w-40">Kriter</th>${items.map(p => `<th class="p-3 bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800 align-top"><div class="flex items-center gap-2 mb-1.5">${renderProductThumb(p, 'w-10 h-10 rounded-lg')}<div class="font-mono text-cyan-600 dark:text-cyan-400 font-bold">${p.sku}</div></div><div class="font-bold text-slate-900 dark:text-white text-sm">${p.title}</div><div class="font-mono font-black text-base text-emerald-600 dark:text-emerald-400 mt-2">${formatMoney(getDealerNetUSD(p.priceUSD))}</div></th>`).join('')}</tr></thead><tbody>${['brand', 'stock', 'spec'].map(k => `<tr><td class="p-3 border border-slate-200 dark:border-cyber-800 font-bold uppercase">${k}</td>${items.map(p => `<td class="p-3 border border-slate-200 dark:border-cyber-800">${k === 'stock' ? p.stock + ' Adet' : p[k]}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
            const m = document.getElementById('compare-modal'); m.classList.remove('hidden'); m.classList.add('flex'); safeCreateIcons();
        }
        function closeCompareModal() { const m = document.getElementById('compare-modal'); m.classList.add('hidden'); m.classList.remove('flex'); }

        // Sepet & Proforma
        function addToCart(pid, qty = 1, silent = false, skipConfig = false) {
            const p = db.inventory.find(x => x.id === pid); if (!p) return;
            if (!silent && !skipConfig) {
                const cfgOpts = getResolvedProductConfigOptions(p);
                if (cfgOpts.length > 0) {
                    openProductConfigModal(pid, qty);
                    return;
                }
            }
            const ex = cart.find(c => c.id === p.id);
            if (ex) ex.qty += qty; else cart.push({ id: p.id, sku: p.sku, title: p.title, listUSD: p.priceUSD, qty });
            updateCartUI(); if (!silent) showToast(`${qty}x ${p.sku} sepete eklendi.`);
        }
        function changeCartQty(id, delta) {
            const it = cart.find(c => String(c.id) === String(id)); if (!it) return;
            it.qty += delta; if (it.qty <= 0) cart = cart.filter(c => String(c.id) !== String(id));
            updateCartUI();
        }
        function getCartItemNetUSD(item) { const live = db.inventory.find(p => p.id === item.id); return getDealerNetUSD(live ? live.priceUSD : item.listUSD); }
        function updateCartUI() {
            try { localStorage.setItem('ecorp_shared_cart_v1', JSON.stringify(cart)); } catch (e) {}
            document.getElementById('cart-count-badge').textContent = cart.reduce((s, i) => s + i.qty, 0);
            document.getElementById('cart-rate-subtitle').textContent = `1 USD = ${db.settings.effectiveUSD.toFixed(2)} ₺ · %20 KDV`;
            const c = document.getElementById('cart-items-container');
            if (!cart.length) c.innerHTML = `<div class="h-full flex flex-col items-center justify-center text-center py-12 text-slate-400"><i data-lucide="package-open" class="w-12 h-12 mb-3 opacity-40"></i><p class="font-bold text-sm">Sepetiniz Boş</p></div>`;
            else c.innerHTML = cart.map(item => {
                const prod = db.inventory.find(p => p.id === item.id);
                return `<div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800 space-y-2"><div class="flex items-start justify-between gap-2"><div class="flex items-center gap-2.5">${renderProductThumb(prod, 'w-10 h-10 rounded-lg')}<div><span class="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400">${item.sku}</span><h4 class="font-bold text-xs text-slate-900 dark:text-white line-clamp-1">${item.title}</h4></div></div><button onclick="changeCartQty('${item.id}', -999)" class="text-slate-400 hover:text-rose-500"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button></div><div class="flex items-center justify-between pt-1"><div class="inline-flex items-center rounded-lg border border-slate-200 dark:border-cyber-700 overflow-hidden font-mono text-xs"><button onclick="changeCartQty('${item.id}', -1)" class="px-2.5 py-1 bg-white dark:bg-cyber-900 font-bold">-</button><span class="px-3 py-1 font-bold">${item.qty}</span><button onclick="changeCartQty('${item.id}', 1)" class="px-2.5 py-1 bg-white dark:bg-cyber-900 font-bold">+</button></div><div class="font-mono font-bold text-xs sm:text-sm">${formatMoney(getCartItemNetUSD(item) * item.qty)}</div></div></div>`;
            }).join('');
            const sub = cart.reduce((s, i) => s + getCartItemNetUSD(i) * i.qty, 0), tax = sub * 0.20, grand = sub + tax;
            document.getElementById('cart-sub-primary').textContent = formatMoney(sub); document.getElementById('cart-tax-primary').textContent = formatMoney(tax);
            document.getElementById('cart-total-usd').textContent = '$' + grand.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            document.getElementById('cart-total-try').textContent = '≈ ' + (grand * db.settings.effectiveUSD).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
            safeCreateIcons();
        }
        function toggleCart(open) {
            const ov = document.getElementById('cart-overlay'), dr = document.getElementById('cart-drawer');
            if (open) { syncCartCompanyWithDealer(); updateCartUI(); ov.classList.remove('hidden'); setTimeout(() => dr.classList.remove('translate-x-full'), 10); }
            else { dr.classList.add('translate-x-full'); setTimeout(() => ov.classList.add('hidden'), 280); }
        }
        function toggleCartQuickOrderPad() {
            document.getElementById('cart-quick-pad')?.classList.toggle('hidden');
        }

        function applyCartQuickOrderPad() {
            const raw = (document.getElementById('cart-quick-textarea')?.value || '').trim();
            if (!raw) { showToast('Lütfen her satıra SKU ve Adet girin.'); return; }
            let addedLines = 0, missed = [];
            raw.split(/\r?\n/).forEach(line => {
                const clean = line.trim();
                if (!clean) return;
                const parts = clean.split(/[\t;,]|\s+x\s+|\s+/i).map(s => s.trim()).filter(Boolean);
                if (!parts.length) return;
                const skuQ = parts[0].toUpperCase();
                const qty = Math.max(1, parseInt(parts[1], 10) || 1);
                const found = db.inventory.find(p => p.active && (p.sku.toUpperCase() === skuQ || p.sku.toUpperCase().includes(skuQ)));
                if (found) {
                    addToCart(found.id, qty, true);
                    addedLines++;
                } else {
                    missed.push(skuQ);
                }
            });
            updateCartUI();
            if (addedLines > 0) {
                document.getElementById('cart-quick-textarea').value = '';
                document.getElementById('cart-quick-pad')?.classList.add('hidden');
                showToast(`${addedLines} SKU kalemi sepete aktarıldı${missed.length ? ` (Bulunamayan: ${missed.join(', ')})` : ''}.`);
            } else {
                showToast(`Eşleşen aktif SKU bulunamadı: ${missed.join(', ')}`);
            }
        }

        function submitCartOrder(openPrintable) {
            if (!cart.length) { showToast('Sepetiniz boş.'); return; }
            const comp = document.getElementById('cart-comp-name').value.trim();
            if (!comp) { showToast('Firma Ünvanı girin.'); return; }
            const dealer = getActiveDealer(), orderId = 'ECP-2026-' + Math.floor(8950 + Math.random() * 999);
            const projRef = document.getElementById('cart-project-ref')?.value.trim() || '';
            const items = cart.map(item => {
                const inv = db.inventory.find(p => p.id === item.id);
                if (inv && inv.stock > 0) inv.stock = Math.max(0, inv.stock - item.qty);
                return { sku: item.sku, title: item.title, qty: item.qty, unitUSD: getCartItemNetUSD(item) };
            });
            db.orders.unshift({
                id: orderId,
                date: new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toTimeString().slice(0, 5),
                dealerId: dealer ? dealer.id : null,
                company: comp,
                vkn: document.getElementById('cart-comp-vkn').value.trim() || 'Kurumsal',
                contact: document.getElementById('cart-comp-contact').value.trim() || 'Satın Alma',
                projectRef: projRef,
                createdAtMs: Date.now(),
                lockedRate: db.settings.effectiveUSD,
                status: openPrintable ? 'Havale/EFT Bekleniyor' : 'Teklif İnceleniyor',
                items
            });
            const createdOrder = db.orders[0];
            db.notifications.unshift({ id: Date.now(), icon: 'shopping-bag', color: 'text-cyan-400', title: `Yeni B2B Sipariş: ${orderId}`, desc: `${comp} · ${items.length} kalem`, time: 'Az önce', tab: 'orders' });
            cart = [];
            if (document.getElementById('cart-project-ref')) document.getElementById('cart-project-ref').value = '';
            saveState(); toggleCart(false);
            const summaryTxt = buildOrderSummaryText(createdOrder);
            triggerBackgroundWebhookAlert(`Yeni B2B Sipariş (${orderId})`, summaryTxt, createdOrder);
            if (openPrintable) {
                openProformaPreview(orderId);
            } else if (db.settings.autoDispatchModal !== false) {
                openDispatchAlertModal(`B2B Sipariş Kaydedildi (${orderId})`, `e-corptech Yeni B2B Sipariş - ${orderId} (${comp})`, summaryTxt);
            }
            showToast(`${orderId} kurumsal sipariş sistemine kaydedildi.`);
        }

        function openDealerOrdersModal() {
            const dealer = getActiveDealer(); if (!dealer) { openAuthModal('dealer'); return; }
            const myOrders = db.orders.filter(o => o.dealerId === dealer.id || o.company.toLowerCase() === dealer.company.toLowerCase());
            document.getElementById('dealer-orders-body').innerHTML = myOrders.length ? myOrders.map(o => {
                const canNotifyPay = ['Teklif İnceleniyor', 'Proforma Onaylandı', 'Havale/EFT Bekleniyor'].includes(o.status);
                return `<div class="p-4 rounded-2xl bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div class="space-y-1">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="font-mono font-black text-sm text-cyan-600 dark:text-cyan-400">${escapeAttr(o.id)}</span>
                            ${renderStatusBadge(o.status)}
                            ${o.approvedAt ? `<span class="text-[10px] font-mono text-emerald-500 font-bold">✓ Onay: ${escapeAttr(o.approvedAt)}</span>` : ''}
                        </div>
                        <div class="text-xs text-slate-500">${o.items.map(i => `${i.qty}x ${escapeAttr(i.sku)}`).join(' · ')}</div>
                        ${o.trackingInfo ? `<div class="text-[11px] font-mono text-cyan-600 dark:text-cyan-300 font-bold">🚚 Kargo / Sevkiyat: ${escapeAttr(o.trackingInfo)}</div>` : ''}
                        ${o.paymentNotice?.note ? `<div class="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">💳 Ödeme Bildirildi: ${escapeAttr(o.paymentNotice.note)} (${escapeAttr(o.paymentNotice.notifiedAt || '')})</div>` : ''}
                        ${o.adminNote ? `<div class="text-[11px] text-amber-600 dark:text-amber-300">Not: ${escapeAttr(o.adminNote)}</div>` : ''}
                    </div>
                    <div class="flex flex-wrap items-center gap-2 shrink-0">
                        <div class="font-mono font-black mr-1">${formatMoney(calcOrderGrandUSD(o), o.lockedRate)}</div>
                        ${canNotifyPay ? `<button type="button" onclick="submitDealerPaymentNotice('${escapeAttr(o.id)}')" class="px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-bold text-xs">Ödeme Bildir</button>` : ''}
                        <button type="button" onclick="openProformaPreview('${escapeAttr(o.id)}')" class="px-3.5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-extrabold text-xs">Proforma</button>
                    </div>
                </div>`;
            }).join('') : `<div class="py-12 text-center text-slate-400">Sipariş bulunamadı.</div>`;
            const m = document.getElementById('dealer-orders-modal'); m.classList.remove('hidden'); m.classList.add('flex'); safeCreateIcons();
        }
        function closeDealerOrdersModal() { const m = document.getElementById('dealer-orders-modal'); m.classList.add('hidden'); m.classList.remove('flex'); }

        let currentOpenProformaId = null;
        function openProformaPreview(orderId) {
            const ord = db.orders.find(o => o.id === orderId); if (!ord) return;
            currentOpenProformaId = ord.id;
            const sub = ord.items.reduce((s, i) => s + i.qty * i.unitUSD, 0), tax = sub * 0.20, grand = sub + tax;
            const bankName = db.settings.bankName || 'Garanti BBVA Kurumsal — Maslak Ticari Şube';
            const ibanUSD = db.settings.ibanUSD || 'TR42 0006 2000 4120 0009 0845 12 (USD)';
            const ibanTRY = db.settings.ibanTRY || 'TR89 0006 2000 4120 0006 2910 44 (TRY)';

            document.getElementById('proforma-printable').innerHTML = `
                <div class="flex flex-col sm:flex-row justify-between items-start gap-4 border-b-2 border-slate-900 pb-5">
                    <div>
                        <div class="text-2xl font-black text-slate-900 tracking-tight">e-corp<span class="text-cyan-600">tech</span></div>
                        <div class="text-xs font-bold text-slate-800 mt-0.5">${escapeAttr(db.settings.adminAccount?.companyLegal || 'E-CORPTECH TEKNOLOJİ VE BİLİŞİM A.Ş.')}</div>
                        <div class="text-[11px] text-slate-500 mt-0.5">${escapeAttr(db.settings.adminAccount?.companyAddress || 'Maslak Teknoloji Kampüsü, Sarıyer / İstanbul')} · ${escapeAttr(db.settings.adminAccount?.companyTax || 'Maslak V.D. 3240918273')}</div>
                        <div class="text-[11px] font-mono text-slate-700 mt-0.5">Tel / WhatsApp: +${normalizeWhatsappPhone(db.settings.salesWhatsapp)} · E-posta: ${escapeAttr(db.settings.salesEmail || 'Cinar.solutions@gmail.com')}</div>
                    </div>
                    <div class="sm:text-right font-mono text-xs space-y-1">
                        <div class="inline-block px-3 py-1 bg-slate-900 text-white font-bold rounded">RESMİ B2B PROFORMA FATURA</div>
                        <div>Belge No: <strong>${escapeAttr(ord.id)}</strong> · Tarih: <strong>${escapeAttr(ord.date)}</strong></div>
                        <div>Sabitlenen Kur: <strong>1 USD = ${ord.lockedRate.toFixed(2)} TL</strong> (24 Saat Opsiyonlu)</div>
                    </div>
                </div>

                <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <div class="text-[10px] font-mono uppercase text-slate-400 font-bold">MÜŞTERİ / BAYİ CARİ BİLGİLERİ</div>
                        <strong class="text-sm text-slate-900 block mt-0.5">${escapeAttr(ord.company)}</strong>
                        <div class="font-mono text-slate-600 mt-0.5">${escapeAttr(ord.vkn)}</div>
                        <div class="text-slate-600 mt-0.5">İlgili: ${escapeAttr(ord.contact)}</div>
                    </div>
                    <div class="sm:text-right">
                        <div class="text-[10px] font-mono uppercase text-slate-400 font-bold">SEVKIYAT &amp; REFERANS</div>
                        <div class="font-bold text-cyan-700 mt-0.5">${escapeAttr(ord.status)}</div>
                        ${ord.projectRef ? `<div class="font-mono text-slate-700 mt-0.5">Ref: ${escapeAttr(ord.projectRef)}</div>` : ''}
                        <div class="text-[11px] text-slate-500 mt-0.5">%100 Orijinal Kapalı Kutu · Distribütör Garantili</div>
                    </div>
                </div>

                <table class="w-full text-left border-collapse text-xs">
                    <thead>
                        <tr class="bg-slate-900 text-white font-mono text-[11px]">
                            <th class="p-2.5">SKU / MODEL</th>
                            <th class="p-2.5">DONANIM AÇIKLAMASI</th>
                            <th class="p-2.5 text-center">ADET</th>
                            <th class="p-2.5 text-right">BİRİM NET ($)</th>
                            <th class="p-2.5 text-right">SATIR TOPLAM ($)</th>
                            <th class="p-2.5 text-right">TL KARŞILIĞI</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-200 border border-slate-200">
                        ${ord.items.map(it => {
                            const prod = db.inventory.find(p => p.sku === it.sku);
                            const lUSD = it.qty * it.unitUSD;
                            return `<tr>
                                <td class="p-2.5 font-mono font-bold">
                                    <div class="flex items-center gap-2">
                                        ${prod && sanitizeImageUrl(prod.imageUrl) ? `<img src="${escapeAttr(sanitizeImageUrl(prod.imageUrl))}" alt="${escapeAttr(it.title)}" class="w-7 h-7 rounded object-cover">` : ''}
                                        <span>${escapeAttr(it.sku)}</span>
                                    </div>
                                </td>
                                <td class="p-2.5">${escapeAttr(it.title)}</td>
                                <td class="p-2.5 text-center font-mono font-bold">${it.qty}</td>
                                <td class="p-2.5 text-right font-mono">$${it.unitUSD.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                <td class="p-2.5 text-right font-mono font-bold">$${lUSD.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                <td class="p-2.5 text-right font-mono">${(lUSD * ord.lockedRate).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺</td>
                            </tr>`;
                        }).join('')}
                    </tbody>
                </table>

                <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                    <div class="sm:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-4 text-[11px] space-y-1.5">
                        <div class="font-mono font-bold text-slate-800 uppercase">Kurumsal Banka Havale / EFT Bilgileri</div>
                        <div class="font-semibold text-slate-700">${escapeAttr(bankName)} · Alıcı: E-Corptech Teknoloji A.Ş.</div>
                        <div class="font-mono text-slate-700">USD: <strong>${escapeAttr(ibanUSD)}</strong></div>
                        <div class="font-mono text-slate-700">TRY: <strong>${escapeAttr(ibanTRY)}</strong></div>
                        <div class="text-slate-500 pt-1 border-t border-slate-200">Açıklama kısmına <strong>${escapeAttr(ord.id)}</strong> belge numarasını yazınız. Stoklu ürünler ödeme onayıyla aynı gün sevk edilir.</div>
                    </div>
                    <div class="sm:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-4 font-mono text-xs space-y-1.5">
                        <div class="flex justify-between"><span>Ara Toplam (Net):</span><strong>$${sub.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div>
                        <div class="flex justify-between"><span>KDV (%20):</span><strong>$${tax.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div>
                        <div class="border-t border-slate-300 pt-2 flex justify-between text-sm font-black text-slate-900"><span>GENEL TOPLAM:</span><span>$${grand.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
                        <div class="flex justify-between text-cyan-700 font-bold"><span>SABİT KUR TOPLAM:</span><span>${(grand * ord.lockedRate).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺</span></div>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-6 pt-4 border-t border-slate-200 text-[11px] text-slate-500">
                    <div><strong>E-Corptech Teknoloji A.Ş.</strong><div class="mt-6 border-t border-dashed border-slate-300 pt-1">Satış &amp; Pre-Sales Onayı / Kaşe</div></div>
                    <div class="text-right"><strong>${escapeAttr(ord.company)}</strong><div class="mt-6 border-t border-dashed border-slate-300 pt-1">Müşteri Sipariş Onayı / Kaşe &amp; İmza</div></div>
                </div>
            `;
            const isAdm = isAdminHost() && isAdminAuthenticated;
            const delBtn = document.getElementById('proforma-admin-delete-btn'); if (delBtn) delBtn.classList.toggle('hidden', !isAdm);
            const appBtn = document.getElementById('proforma-admin-approve-btn'); if (appBtn) appBtn.classList.toggle('hidden', !(isAdm && ord.status === 'Teklif İnceleniyor'));
            const m = document.getElementById('proforma-modal'); m.classList.remove('hidden'); m.classList.add('flex'); safeCreateIcons();
        }
        function closeProformaModal() { const m = document.getElementById('proforma-modal'); m.classList.add('hidden'); m.classList.remove('flex'); }

        // Admin
        function toggleAdminMobileSidebar(open) { const sb = document.getElementById('adm-sidebar'), ov = document.getElementById('adm-sidebar-overlay'); ov.classList.toggle('hidden', !open); sb.classList.toggle('-translate-x-full', !open); }
        function switchAdminTab(tabId) {
            activeAdminTab = tabId;
            document.querySelectorAll('.adm-panel').forEach(p => p.classList.add('hidden'));
            document.getElementById('adm-tab-' + tabId).classList.remove('hidden');
            document.querySelectorAll('.adm-nav-btn').forEach(btn => btn.className = 'adm-nav-btn w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-cyber-800 transition-all border border-transparent');
            const ab = document.getElementById('adm-nav-' + tabId);
            if (ab) ab.className = 'adm-nav-btn w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all bg-gradient-to-r from-cyan-500/15 to-blue-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30';
            toggleAdminMobileSidebar(false); renderAdminAll(); if (tabId === 'aicommand' && typeof refreshAiCommandStatus === 'function') refreshAiCommandStatus(); if (tabId === 'adstudio' && typeof initAdStudioTab === 'function') initAdStudioTab();
        }
        function handleAdminGlobalSearch(q) {
            const val = q.trim();
            if (val.length > 1) {
                const mo = db.orders.some(o => o.id.toLowerCase().includes(val.toLowerCase()) || o.company.toLowerCase().includes(val.toLowerCase()));
                if (mo && activeAdminTab !== 'orders') switchAdminTab('orders');
                else if (!mo && activeAdminTab !== 'catalog') switchAdminTab('catalog');
            }
            if (document.getElementById('adm-cat-search') && activeAdminTab === 'catalog') document.getElementById('adm-cat-search').value = val;
            renderAdminAll();
        }
        function calcOrderGrandUSD(o) { return o.items.reduce((s, i) => s + i.qty * i.unitUSD, 0) * 1.20; }
        function renderStatusBadge(st) {
            const map = { 'Teklif İnceleniyor': 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30', 'Proforma Onaylandı': 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30', 'Havale/EFT Bekleniyor': 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30', 'Sevkiyatta / Kargoda': 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/30', 'Teslim Edildi': 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30', 'Teklif Reddedildi / İptal': 'bg-rose-500/15 text-rose-500 border-rose-500/30' };
            return `<span class="px-2.5 py-1 rounded-full border font-mono text-[10px] font-bold whitespace-nowrap ${map[st] || map['Teklif İnceleniyor']}">${st}</span>`;
        }

        const CHART_SERIES = { monthly: { labels: ['Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'], valuesUSD: [410000, 485000, 530000, 620000, 790000, 945000] }, weekly: { labels: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'], valuesUSD: [142000, 198000, 165000, 248000, 312000, 115000] } };
        const CATEGORY_SHARES = [{ name: 'AI GPU Sunucular', pct: 54, color: 'bg-cyan-400' }, { name: 'Cisco & Huawei Switch', pct: 24, color: 'bg-blue-500' }, { name: 'Firewall & Güvenlik', pct: 13, color: 'bg-emerald-400' }, { name: 'Optik SFP', pct: 9, color: 'bg-amber-400' }];

        function renderAdminOverview() {
            const s = db.settings, usdStr = s.effectiveUSD.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
            document.getElementById('adm-header-usd').textContent = usdStr; document.getElementById('adm-sidebar-rate').textContent = '1 USD = ' + usdStr;
            const syncClock = s.lastRateSyncAt ? new Date(s.lastRateSyncAt).toTimeString().slice(0, 5) : 'Saatlik Oto';
            document.getElementById('adm-sidebar-buffer').textContent = s.rateMode === 'auto'
                ? `TCMB Efektif (${(s.tcmbBaseUSD || BASE_TCMB_USD).toFixed(2)}₺) + %${Number(s.rateBufferPct).toFixed(2)} · ${syncClock}`
                : 'Manuel Sabitlenmiş Kur';
            document.getElementById('adm-notif-dot').textContent = db.notifications.length;
            const pill = document.getElementById('adm-sidebar-rate-mode-pill');
            if (pill) {
                pill.textContent = s.rateMode === 'auto' ? 'TCMB Saatlik' : 'Manuel Kur';
                pill.className = s.rateMode === 'auto' ? 'px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[9px]' : 'px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 text-[9px]';
            }
            const totalOrdersUSD = db.orders.reduce((sum, o) => sum + calcOrderGrandUSD(o), 0) + 860000;
            document.getElementById('kpi-revenue').textContent = formatMoney(totalOrdersUSD); document.getElementById('kpi-revenue-sec').textContent = formatAltMoney(totalOrdersUSD);
            const pending = db.orders.filter(o => o.status !== 'Teslim Edildi');
            document.getElementById('kpi-proforma').textContent = formatMoney(pending.reduce((sum, o) => sum + calcOrderGrandUSD(o), 0));
            document.getElementById('kpi-proforma-count').textContent = `${pending.length} açık B2B sipariş`;
            const activeAi = db.aiRequests.filter(r => !r.converted);
            document.getElementById('kpi-ailab').textContent = `${activeAi.length} Aktif Proje`; document.getElementById('kpi-dealers').textContent = `${db.dealers.length} Kurumsal Bayi`;
            document.getElementById('adm-badge-catalog').textContent = db.inventory.length; document.getElementById('adm-badge-orders').textContent = pending.length; document.getElementById('adm-badge-ailab').textContent = activeAi.length;
            const series = CHART_SERIES[chartPeriod], maxVal = Math.max(...series.valuesUSD);
            document.getElementById('revenue-bars-container').innerHTML = series.valuesUSD.map((v, i) => `<div class="flex-1 flex flex-col items-center justify-end h-full group relative"><div class="opacity-0 group-hover:opacity-100 transition-opacity mb-1.5 px-2 py-1 rounded bg-slate-900 text-white font-mono text-[10px] whitespace-nowrap shadow-lg pointer-events-none">${formatMoney(v)}</div><div style="height:${Math.max(14, Math.round((v / maxVal) * 100))}%" class="bar-grow w-full max-w-[44px] rounded-t-xl ${i === series.valuesUSD.length - 1 ? 'bg-gradient-to-t from-cyan-600 to-cyan-400' : 'bg-slate-200 dark:bg-cyber-800'}"></div></div>`).join('');
            document.getElementById('revenue-labels-container').innerHTML = series.labels.map(l => `<span class="flex-1 text-center">${l}</span>`).join('');
            document.getElementById('category-share-list').innerHTML = CATEGORY_SHARES.map(c => `<div><div class="flex justify-between text-xs mb-1"><span class="font-semibold">${c.name}</span><span class="font-mono font-bold">%${c.pct}</span></div><div class="w-full h-2 rounded-full bg-slate-200 dark:bg-cyber-800 overflow-hidden"><div class="h-full ${c.color}" style="width:${c.pct}%"></div></div></div>`).join('');
            const tierSummaryEl = document.getElementById('overview-partner-tier-summary');
            if (tierSummaryEl) {
                const cntStd = db.dealers.filter(d => d.tier === 'standard').length;
                const cntGold = db.dealers.filter(d => d.tier === 'gold').length;
                const cntEnt = db.dealers.filter(d => d.tier === 'integrator').length;
                tierSummaryEl.innerHTML = `
                    <div class="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs font-mono">
                        <span class="text-slate-400">TCMB USD / EUR:</span>
                        <strong class="text-cyan-300">${s.effectiveUSD.toFixed(2)} ₺ / ${s.effectiveEUR.toFixed(2)} ₺</strong>
                    </div>
                    <div class="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs">
                        <div><div class="font-bold text-cyan-400">Sistem Entegratörü</div><div class="text-[11px] text-slate-400">${cntEnt} kayıtlı partner</div></div>
                        <span class="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 font-mono font-black text-xs">-%${s.tiers.integrator}</span>
                    </div>
                    <div class="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs">
                        <div><div class="font-bold text-amber-400">Gold Partner</div><div class="text-[11px] text-slate-400">${cntGold} kayıtlı partner</div></div>
                        <span class="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 font-mono font-black text-xs">-%${s.tiers.gold}</span>
                    </div>
                    <div class="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs">
                        <div><div class="font-bold text-emerald-400">Standart Kurumsal</div><div class="text-[11px] text-slate-400">${cntStd} kayıtlı partner</div></div>
                        <span class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 font-mono font-black text-xs">-%${s.tiers.standard}</span>
                    </div>`;
            }
            const low = db.inventory.filter(p => p.stock <= 5);
            document.getElementById('critical-stock-list').innerHTML = low.length ? low.slice(0, 5).map(p => `<div class="p-3 rounded-2xl bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800 flex items-center justify-between gap-3"><div class="min-w-0"><div class="font-mono font-bold text-xs">${p.sku} <span class="text-amber-500">(${p.stock})</span></div><p class="text-xs text-slate-500 truncate">${p.title}</p></div><button onclick="quickRestockItem(${p.id})" class="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500 hover:text-slate-950 text-cyan-600 dark:text-cyan-400 font-bold text-xs shrink-0">+15</button></div>`).join('') : `<div class="p-6 text-center text-xs text-emerald-500 font-bold">Kritik stok yok.</div>`;
            document.getElementById('overview-orders-tbody').innerHTML = db.orders.slice(0, 5).map(o => `<tr class="hover:bg-slate-50 dark:hover:bg-cyber-850"><td class="py-3 pr-3 font-mono font-bold text-cyan-600 dark:text-cyan-400">${o.id}</td><td class="py-3 px-3 font-semibold">${o.company}</td><td class="py-3 px-3 font-mono font-bold">${formatMoney(calcOrderGrandUSD(o), o.lockedRate)}</td><td class="py-3 px-3">${renderStatusBadge(o.status)}</td><td class="py-3 pl-3 text-right"><button onclick="openProformaPreview('${o.id}')" class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-cyber-800 font-semibold text-xs">Proforma</button></td></tr>`).join('');
        }
        function setChartPeriod(p) { chartPeriod = p; document.getElementById('chart-btn-monthly').className = p === 'monthly' ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-cyan-500 text-slate-950' : 'px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300'; document.getElementById('chart-btn-weekly').className = p === 'weekly' ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-cyan-500 text-slate-950' : 'px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300'; renderAdminOverview(); }
        function quickRestockItem(id) { const p = db.inventory.find(x => x.id === id); if (!p) return; p.stock += 15; saveState(); showToast(`${p.sku} +15 stok eklendi.`); }

        // Admin Katalog + Toplu Seçim
        function toggleSelectProduct(id, checked) {
            if (checked) selectedProductIds.add(id); else selectedProductIds.delete(id);
            updateBulkActionsBar();
        }
        function toggleSelectAllCatalog(checked) {
            const rows = document.querySelectorAll('.adm-row-check');
            rows.forEach(cb => {
                const id = Number(cb.dataset.id);
                cb.checked = checked;
                if (checked) selectedProductIds.add(id); else selectedProductIds.delete(id);
            });
            updateBulkActionsBar();
        }
        function updateBulkActionsBar() {
            const bar = document.getElementById('bulk-actions-bar');
            document.getElementById('bulk-selected-count').textContent = selectedProductIds.size;
            bar.classList.toggle('hidden', selectedProductIds.size === 0);
        }
        function applyBulkPricePct() {
            const pct = parseFloat(document.getElementById('bulk-price-pct').value) || 0;
            db.inventory.forEach(p => { if (selectedProductIds.has(p.id)) p.priceUSD = Math.max(1, +(p.priceUSD * (1 + pct / 100)).toFixed(2)); });
            saveState(); showToast(`${selectedProductIds.size} SKU fiyatına %${pct} uygulandı.`);
        }
        function applyBulkStockDelta() {
            const delta = parseInt(document.getElementById('bulk-stock-delta').value, 10) || 0;
            db.inventory.forEach(p => { if (selectedProductIds.has(p.id)) p.stock = Math.max(0, p.stock + delta); });
            saveState(); showToast(`${selectedProductIds.size} SKU stoğu ${delta >= 0 ? '+' : ''}${delta} güncellendi.`);
        }
        function applyBulkPublish(active) {
            db.inventory.forEach(p => { if (selectedProductIds.has(p.id)) p.active = active; });
            saveState(); showToast(`${selectedProductIds.size} SKU ${active ? 'yayına alındı' : 'gizlendi'}.`);
        }
        function applyBulkDelete() {
            const count = selectedProductIds.size;
            db.inventory = db.inventory.filter(p => !selectedProductIds.has(p.id));
            selectedProductIds.clear();
            saveState(); showToast(`${count} SKU silindi.`);
        }

        function sanitizeAdminCatalogSearchAutofill() {
            const el = document.getElementById('adm-cat-search');
            if (!el) return '';
            if (!el.dataset.userTyped && el.value.trim().toLowerCase() === 'admin') {
                el.value = '';
            }
            return el.value.toLowerCase().trim();
        }

        function handleAdminCatalogSearchInput(el) {
            if (el && !el.dataset.userTyped && el.value.trim().toLowerCase() === 'admin') {
                el.value = '';
                return;
            }
            renderAdminCatalogTable();
        }

        function calcProductGplDiscountPct(p) {
            const gpl = Number(p?.listPriceUSD) || 0;
            const our = Number(p?.priceUSD) || 0;
            if (gpl <= 0 || our >= gpl) return 0;
            return Math.round(((1 - our / gpl) * 100) * 10) / 10;
        }

        async function inlineApplyIndividualDiscount(id, rawPct) {
            const p = db.inventory.find(x => x.id === id);
            if (!p) return;
            const pct = Math.min(95, Math.max(0, parseFloat(rawPct) || 0));
            const baseGpl = Number(p.listPriceUSD) > 0 ? Number(p.listPriceUSD) : (Number(p.priceUSD) || 0);
            if (baseGpl <= 0) return;
            if (!(Number(p.listPriceUSD) > 0)) p.listPriceUSD = baseGpl;
            p.priceUSD = pct === 0 ? baseGpl : Math.max(1, Math.round(baseGpl * (1 - pct / 100)));
            saveState();
            if (cloudD1.d1Bound && getCloudAdminToken()) await pushAdminStateToD1Now(false);
            showToast(`${p.sku} bireysel iskontosu -%${pct} ($${p.priceUSD.toLocaleString('tr-TR')}) olarak kaydedildi.`);
        }

        async function inlineUpdateGplPrice(id, rawGpl) {
            const p = db.inventory.find(x => x.id === id);
            const gpl = parseFloat(rawGpl);
            if (!p || !(gpl >= 0)) return;
            p.listPriceUSD = gpl;
            saveState();
            if (cloudD1.d1Bound && getCloudAdminToken()) await pushAdminStateToD1Now(false);
            showToast(`${p.sku} GPL liste fiyatı güncellendi.`);
        }

        function renderAdminCatalogTable() {
            const q = sanitizeAdminCatalogSearchAutofill();
            const brand = document.getElementById('adm-cat-brand')?.value || 'ALL';
            const cat = document.getElementById('adm-cat-category')?.value || 'ALL';
            const stockF = document.getElementById('adm-cat-stock')?.value || 'ALL';
            const filtered = db.inventory.filter(p => {
                const mQ = !q || p.sku.toLowerCase().includes(q) || p.title.toLowerCase().includes(q) || p.spec.toLowerCase().includes(q);
                const mB = brand === 'ALL' || p.brand === brand;
                const mC = productMatchesCategorySelection(p, cat);
                let mS = true;
                if (stockF === 'instock') mS = p.stock > 5;
                if (stockF === 'critical') mS = p.stock >= 1 && p.stock <= 5;
                if (stockF === 'out') mS = p.stock === 0;
                return mQ && mB && mC && mS;
            });
            const tbody = document.getElementById('adm-catalog-tbody');
            if (!filtered.length) { tbody.innerHTML = `<tr><td colspan="9" class="p-10 text-center text-slate-400">Eşleşen donanım bulunamadı.</td></tr>`; return; }
            tbody.innerHTML = filtered.map(p => {
                const tl = (p.priceUSD * db.settings.effectiveUSD).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
                const checked = selectedProductIds.has(p.id) ? 'checked' : '';
                const indDisc = calcProductGplDiscountPct(p);
                const isSubSpare = SPARE_SUBCATEGORIES.includes(p.category);
                const isSubAp = p.category === 'Controller';
                return `
                    <tr class="hover:bg-slate-50/80 dark:hover:bg-cyber-850 transition-colors ${!p.active ? 'opacity-50' : ''}">
                        <td class="p-4"><input type="checkbox" ${checked} data-id="${p.id}" onchange="toggleSelectProduct(${p.id}, this.checked)" class="adm-row-check w-4 h-4 accent-cyan-500 rounded"></td>
                        <td class="p-4 max-w-xs">
                            <div class="flex items-center gap-3">
                                ${renderProductThumb(p, 'w-11 h-11 rounded-xl')}
                                <div class="min-w-0">
                                    <div class="flex items-center gap-1.5">
                                        <span class="font-mono font-bold text-cyan-600 dark:text-cyan-400">${escapeAttr(p.sku)}</span>
                                        ${Array.isArray(p.configOptions) && p.configOptions.length ? `<span class="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300 font-mono text-[9px] font-bold">⚙ ${p.configOptions.length} Config</span>` : ''}
                                    </div>
                                    <div class="font-bold text-slate-900 dark:text-white truncate">${escapeAttr(p.title)}</div>
                                </div>
                            </div>
                        </td>
                        <td class="p-4">
                            <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-cyber-800 font-mono font-bold text-[11px]">${escapeAttr(p.brand)}</span>
                            ${isSubSpare ? `<div class="text-[10px] font-mono text-slate-400 mt-1">Yedek Parça / DAC</div>` : (isSubAp ? `<div class="text-[10px] font-mono text-slate-400 mt-1">Access Point ▾</div>` : '')}
                            <div class="font-semibold text-cyan-700 dark:text-cyan-300 mt-0.5">${escapeAttr(p.category)}</div>
                        </td>
                        <td class="p-4"><div class="inline-flex items-center gap-1.5"><button onclick="adjustStock(${p.id}, -1)" class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-cyber-800 font-mono font-bold">-</button><span class="px-2 py-1 rounded-lg border font-mono font-bold min-w-[40px] text-center">${p.stock}</span><button onclick="adjustStock(${p.id}, 1)" class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-cyber-800 font-mono font-bold">+</button></div></td>
                        <td class="p-4">
                            <div class="flex items-center gap-1.5 mb-1.5">
                                <span class="text-[10px] font-mono text-slate-400 w-9">GPL$:</span>
                                <input type="number" step="0.01" min="0" value="${p.listPriceUSD || p.priceUSD}" onchange="inlineUpdateGplPrice(${p.id}, this.value)" class="w-24 px-2 py-0.5 rounded-lg bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800 font-mono text-[11px] text-slate-500">
                            </div>
                            <div class="flex flex-wrap items-center gap-1.5">
                                <div class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30" title="Bu ürüne özel GPL üzerinden bireysel iskonto (%)">
                                    <span class="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400">-%</span>
                                    <input type="number" step="0.5" min="0" max="95" value="${indDisc}" onchange="inlineApplyIndividualDiscount(${p.id}, this.value)" aria-label="${escapeAttr(p.sku)} bireysel iskonto yüzdesi" class="w-12 bg-transparent font-mono font-black text-xs text-emerald-700 dark:text-emerald-300 text-center focus:outline-none">
                                </div>
                                <div class="inline-flex items-center gap-1">
                                    <span class="text-[10px] font-mono text-cyan-500 font-bold">Our$:</span>
                                    <input type="number" step="1" min="1" value="${p.priceUSD}" onchange="inlineUpdatePrice(${p.id}, this.value)" class="w-24 px-2 py-1 rounded-lg bg-slate-50 dark:bg-cyber-950 border border-cyan-500/40 font-mono font-bold">
                                </div>
                            </div>
                        </td>
                        <td class="p-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">${tl}</td>
                        <td class="p-4 text-center"><button onclick="toggleProductActive(${p.id})" class="w-10 h-5 rounded-full p-0.5 inline-flex items-center ${p.active ? 'bg-emerald-500 justify-end' : 'bg-slate-400 dark:bg-cyber-700 justify-start'}"><span class="w-4 h-4 rounded-full bg-white shadow"></span></button></td>
                        <td class="p-4 text-right"><div class="inline-flex items-center gap-1"><button onclick="openAdminProductModal(${p.id})" class="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-cyber-800 text-slate-500 hover:text-cyan-500" title="SKU Düzenle"><i data-lucide="edit-3" class="w-4 h-4"></i></button><button onclick="deleteAdminProduct(${p.id})" class="p-2 rounded-lg hover:bg-rose-500/10 text-slate-400 hover:text-rose-500" title="Çöp Kutusuna Taşı"><i data-lucide="trash-2" class="w-4 h-4"></i></button></div></td>
                    </tr>
                `;
            }).join('');
            updateBulkActionsBar();
            if (typeof refreshMissingImageToolbarBadge === 'function') refreshMissingImageToolbarBadge();
            if (!document.getElementById('bulk-discount-drawer')?.classList.contains('hidden')) previewBulkDiscountImpact();
            safeCreateIcons();
        }

        function adjustStock(id, d) { const p = db.inventory.find(x => x.id === id); if (!p) return; p.stock = Math.max(0, p.stock + d); saveState(); }
        async function inlineUpdatePrice(id, val) {
            const p = db.inventory.find(x => x.id === id), n = parseFloat(val);
            if (p && n > 0) {
                p.priceUSD = n;
                saveState();
                if (cloudD1.d1Bound && getCloudAdminToken()) await pushAdminStateToD1Now(false);
                showToast(`${p.sku} satış fiyatı güncellendi.`);
            }
        }
        function toggleProductActive(id) { const p = db.inventory.find(x => x.id === id); if (!p) return; p.active = !p.active; saveState(); }
        function deleteAdminProduct(id) { db.inventory = db.inventory.filter(x => x.id !== id); selectedProductIds.delete(id); saveState(); showToast('SKU silindi.'); }
        function getCategoryIcon(cat) {
            return {
                'Switch': 'network',
                'Server & Storage': 'server',
                'Access Point': 'wifi',
                'Controller': 'sliders-horizontal',
                'SFP / Gbic': 'plug-zap',
                'Router': 'router',
                'IP Telefon': 'phone',
                'Yedek Parça / DAC Kablo': 'cable',
                'Güç Üniteleri': 'zap',
                'DAC Kablolar': 'cable',
                'Modüller & Kartlar': 'cpu'
            }[cat] || 'box';
        }

        function autoDetectModalCategory() {
            const sku = document.getElementById('ap-sku')?.value.trim() || '';
            const brand = document.getElementById('ap-brand')?.value || '';
            const title = document.getElementById('ap-title')?.value.trim() || '';
            const spec = document.getElementById('ap-spec')?.value.trim() || '';
            const detected = classifyProductByPrompt({ sku, brand, title, spec }, db.settings.categoryPrompt);
            const sel = document.getElementById('ap-category');
            if (sel) sel.value = detected;
            showToast(`AI Kategori Ajanı: "${detected}" türü seçildi.`);
            return detected;
        }

        let _admModalSim3dDraft = null;

        function syncModalIndividualDiscount(source) {
            const gplEl = document.getElementById('ap-list-price');
            const discEl = document.getElementById('ap-discount-pct');
            const priceEl = document.getElementById('ap-price');
            if (!gplEl || !discEl || !priceEl) return;
            const gpl = parseFloat(gplEl.value) || 0;
            if (source === 'disc' || source === 'gpl') {
                const pct = Math.min(95, Math.max(0, parseFloat(discEl.value) || 0));
                if (gpl > 0 && (source === 'disc' || pct > 0)) {
                    priceEl.value = pct === 0 ? gpl : Math.max(1, Math.round(gpl * (1 - pct / 100)));
                }
            } else if (source === 'price' && gpl > 0) {
                const our = parseFloat(priceEl.value) || 0;
                discEl.value = our < gpl ? Math.round(((1 - our / gpl) * 100) * 10) / 10 : 0;
            }
        }

        function openAdminProductModal(editId) {
            const m = document.getElementById('admin-product-modal');
            document.getElementById('adm-product-form').reset();
            _admModalSim3dDraft = null;
            if (editId) {
                const p = db.inventory.find(x => x.id === editId); if (!p) return;
                document.getElementById('adm-prod-modal-title').textContent = `SKU Düzenle: ${p.sku}`;
                document.getElementById('ap-id').value = p.id;
                document.getElementById('ap-sku').value = p.sku;
                document.getElementById('ap-brand').value = p.brand;
                document.getElementById('ap-title').value = p.title;
                document.getElementById('ap-category').value = HARDWARE_GROUP_ORDER.includes(p.category) ? p.category : 'AUTO';
                document.getElementById('ap-list-price').value = p.listPriceUSD || '';
                document.getElementById('ap-price').value = p.priceUSD;
                const dEl = document.getElementById('ap-discount-pct');
                if (dEl) dEl.value = calcProductGplDiscountPct(p) || '';
                document.getElementById('ap-stock').value = p.stock;
                document.getElementById('ap-spec').value = p.spec;
                modalImageData = p.imageUrl || '';
                document.getElementById('ap-image-url').value = modalImageData;
                _admModalSim3dDraft = p.sim3dProfile || null;
                if (typeof renderModal3dResearchBox === 'function') renderModal3dResearchBox(_admModalSim3dDraft);
                initAdminModalConfigEditor(p.configOptions || [], p.sku);
            } else {
                document.getElementById('adm-prod-modal-title').textContent = 'Yeni Donanım / SKU Tanımla';
                document.getElementById('ap-id').value = '';
                document.getElementById('ap-category').value = 'AUTO';
                modalImageData = '';
                if (typeof renderModal3dResearchBox === 'function') renderModal3dResearchBox(null);
                initAdminModalConfigEditor([], '');
            }
            updateProductImagePreview(); m.classList.remove('hidden'); m.classList.add('flex'); safeCreateIcons();
        }
        function closeAdminProductModal() { const m = document.getElementById('admin-product-modal'); m.classList.add('hidden'); m.classList.remove('flex'); }

        function saveAdminProductForm(e) {
            e.preventDefault();
            const editId = document.getElementById('ap-id').value;
            const sku = document.getElementById('ap-sku').value.trim().toUpperCase();
            const brand = document.getElementById('ap-brand').value;
            const title = document.getElementById('ap-title').value.trim();
            const spec = document.getElementById('ap-spec').value.trim();
            let cat = document.getElementById('ap-category').value;
            if (!cat || cat === 'AUTO' || !HARDWARE_GROUP_ORDER.includes(cat)) {
                cat = classifyProductByPrompt({ sku, brand, title, spec }, db.settings.categoryPrompt);
            }
            const priceUSD = parseFloat(document.getElementById('ap-price').value) || 100;
            const listPriceUSD = parseFloat(document.getElementById('ap-list-price').value) || 0;
            const prevProd = editId ? db.inventory.find(x => String(x.id) === String(editId)) : null;
            const cfgOpts = getAdminModalConfigDraft().filter(c => c.sku && c.sku.toUpperCase() !== sku);

            const payload = {
                sku, brand, title, category: cat,
                listPriceUSD, priceUSD,
                stock: parseInt(document.getElementById('ap-stock').value, 10) || 0,
                spec,
                ports: (_admModalSim3dDraft && _admModalSim3dDraft.portsSummary) || (prevProd && prevProd.ports) || spec.split('·')[0].trim() || cat,
                compatible: cfgOpts.length ? cfgOpts.map(c => c.sku).slice(0, 3).join(' · ') : ((prevProd && prevProd.compatible) || 'Orijinal Aksesuar & SFP'),
                configOptions: cfgOpts,
                sim3dProfile: _admModalSim3dDraft || (prevProd ? prevProd.sim3dProfile : undefined),
                imageUrl: sanitizeImageUrl(modalImageData || document.getElementById('ap-image-url').value),
                icon: getCategoryIcon(cat),
                tags: [cat, brand],
                active: prevProd ? prevProd.active !== false : true
            };
            if (editId) {
                const idx = db.inventory.findIndex(x => String(x.id) === String(editId));
                if (idx > -1) db.inventory[idx] = { ...db.inventory[idx], ...payload };
                showToast(`${payload.sku} (${cat}) güncellendi.`);
            } else {
                db.inventory.unshift({ id: Date.now(), ...payload });
                showToast(`${payload.sku} otomatik olarak "${cat}" kategorisine eklendi.`);
            }
            saveState(); closeAdminProductModal(); switchAdminTab('catalog');
        }

        // AI Kategori Prompt Çekmecesi Kontrolleri
        function toggleCategoryPromptDrawer(forceOpen) {
            const dr = document.getElementById('ai-category-prompt-drawer');
            if (!dr) return;
            const inp = document.getElementById('adm-category-prompt-input');
            if (inp) inp.value = db.settings.categoryPrompt || DEFAULT_AI_CATEGORY_PROMPT;
            if (typeof forceOpen === 'boolean') dr.classList.toggle('hidden', !forceOpen);
            else dr.classList.toggle('hidden');
            safeCreateIcons();
        }

        function resetCategoryPromptDefault() {
            db.settings.categoryPrompt = DEFAULT_AI_CATEGORY_PROMPT;
            const inp = document.getElementById('adm-category-prompt-input');
            if (inp) inp.value = DEFAULT_AI_CATEGORY_PROMPT;
            saveState();
            showToast('AI kategori promptu varsayılan kurallara sıfırlandı.');
        }

        function saveCategoryPromptOnly() {
            const inp = document.getElementById('adm-category-prompt-input');
            if (inp && inp.value.trim()) {
                db.settings.categoryPrompt = inp.value.trim();
                saveState();
                showToast('AI Otomatik Kategori Promptu kaydedildi.');
            }
        }

        function runAutoCategorizeAllInventory() {
            const inp = document.getElementById('adm-category-prompt-input');
            if (inp && inp.value.trim()) {
                db.settings.categoryPrompt = inp.value.trim();
            }
            const promptText = db.settings.categoryPrompt || DEFAULT_AI_CATEGORY_PROMPT;
            const dist = {};
            db.inventory.forEach(p => {
                const aiCat = classifyProductByPrompt(p, promptText);
                p.category = aiCat;
                p.icon = getCategoryIcon(aiCat);
                dist[aiCat] = (dist[aiCat] || 0) + 1;
            });
            saveState();
            const summary = Object.entries(dist).map(([k, v]) => `${k}: ${v}`).join(' · ');
            showToast(`Katalog otomatik kategorize edildi (${summary})`);
        }

        // Toplu CSV / JSON İçe-Dışa Aktarma (Tekil Ürün Formuyla %100 Birebir Uyumlu)
        const BULK_CSV_HEADERS = [
            'sku', 'brand', 'title', 'category', 'listPriceUSD', 'priceUSD',
            'stock', 'spec', 'ports', 'compatible', 'imageUrl', 'configOptions', 'active'
        ];

        function csvEscapeCell(val, sep = ';') {
            const s = String(val ?? '').replace(/\r?\n/g, ' ').trim();
            if (s.includes(sep) || s.includes('"') || s.includes('\n')) {
                return '"' + s.replace(/"/g, '""') + '"';
            }
            return s;
        }

        function serializeConfigOptionsForCsv(opts) {
            if (!Array.isArray(opts) || !opts.length) return '';
            return opts
                .filter(o => o && o.sku)
                .map(o => `${String(o.sku).trim().toUpperCase()}|${String(o.group || 'Aksesuar / Lisans').replace(/[|;]/g, ' ').trim()}|${o.required ? 'required' : 'optional'}|${Math.max(1, parseInt(o.defaultQty, 10) || 1)}`)
                .join(' || ');
        }

        function parseConfigOptionsFromCsv(rawVal, ownSku) {
            if (Array.isArray(rawVal)) {
                return rawVal
                    .filter(x => x && x.sku && String(x.sku).toUpperCase() !== ownSku)
                    .map(x => ({
                        sku: String(x.sku).trim().toUpperCase(),
                        group: String(x.group || 'Aksesuar / Lisans').trim(),
                        required: Boolean(x.required),
                        defaultQty: Math.max(1, parseInt(x.defaultQty, 10) || 1),
                        note: String(x.note || '')
                    }));
            }
            const raw = String(rawVal || '').trim();
            if (!raw) return null;
            if (raw.startsWith('[')) {
                try {
                    const arr = JSON.parse(raw);
                    if (Array.isArray(arr)) {
                        return arr.filter(x => x && x.sku && String(x.sku).toUpperCase() !== ownSku).map(x => ({
                            sku: String(x.sku).trim().toUpperCase(),
                            group: String(x.group || 'Aksesuar / Lisans').trim(),
                            required: Boolean(x.required),
                            defaultQty: Math.max(1, parseInt(x.defaultQty, 10) || 1),
                            note: String(x.note || '')
                        }));
                    }
                } catch (e) {}
            }
            const parts = raw.split(/\s*\|\|\s*/).map(s => s.trim()).filter(Boolean);
            const parsed = [];
            for (const part of parts) {
                const segs = part.split('|').map(s => s.trim());
                const accSku = String(segs[0] || '').toUpperCase();
                if (!accSku || accSku === ownSku) continue;
                const grp = segs[1] || 'Aksesuar / Lisans';
                const reqRaw = String(segs[2] || 'optional').toLowerCase();
                const required = reqRaw === 'required' || reqRaw === 'zorunlu' || reqRaw === 'true' || reqRaw === '1';
                const defaultQty = Math.max(1, parseInt(segs[3], 10) || 1);
                const linked = db.inventory.find(x => x.sku.toUpperCase() === accSku);
                parsed.push({
                    sku: accSku,
                    group: grp,
                    required,
                    defaultQty,
                    note: linked ? linked.spec : ''
                });
            }
            return parsed;
        }

        function parseBulkNumber(rawVal, fallback = NaN) {
            if (rawVal === undefined || rawVal === null) return fallback;
            let s = String(rawVal).trim();
            if (!s) return fallback;
            s = s.replace(/[$₺€\s]/g, '');
            // Hem "15.376,80" (TR) hem "15,376.80" (US) hem "4290,50" formatlarını hatasız ayrıştır
            if (s.includes(',') && s.includes('.')) {
                if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
                    s = s.replace(/\./g, '').replace(',', '.');
                } else {
                    s = s.replace(/,/g, '');
                }
            } else if (s.includes(',')) {
                const afterComma = s.split(',').pop();
                s = afterComma.length <= 2 ? s.replace(',', '.') : s.replace(/,/g, '');
            }
            const num = parseFloat(s);
            return Number.isFinite(num) ? num : fallback;
        }

        function buildSampleCsvText() {
            const sep = ';';
            const rows = [
                BULK_CSV_HEADERS.join(sep),
                [
                    'C9300-48P-A', 'Cisco', 'Cisco Catalyst 9300 48-Port PoE+ Network Advantage Switch', 'Switch',
                    '15376.80', '4290', '24', '48x 1G PoE+ (740W) · Modüler Uplink · 480 Gbps StackWise',
                    '48x 1G PoE+ RJ45 + Modüler NM Slot', 'C9300-NM-8X & SFP-10G-SR-S', '',
                    'C9300-NM-8X|Uplink / Ağ Kartı|required|1 || PWR-C1-715WAC-P|Yedek Güç (PSU)|optional|1 || C9300-STACK-KIT|Stack Kit|optional|1 || SFP-10G-SR-S|Optik Modül (SFP/QSFP)|optional|2',
                    'true'
                ].map(v => csvEscapeCell(v, sep)).join(sep),
                [
                    'SFP-H25GB-CU2M', 'Cisco', 'Cisco 25GBASE-CU SFP28 2 Metre Twinax DAC Kablo', 'AUTO',
                    '340.00', '69', '40', '25G SFP28 Pasif Bakır Twinax DAC · 2m Uzunluk',
                    'Çift Uçlu SFP28 Direct Attach', 'Catalyst 9500 & Nexus SFP28 Portlar', '', '', 'true'
                ].map(v => csvEscapeCell(v, sep)).join(sep),
                [
                    'GLC-LH-SMD', 'Cisco', 'Cisco 1000BASE-LX/LH SFP 1310nm 10km Singlemode Optik Modül', 'SFP',
                    '995.00', '95', '95', '1 Gbps · SMF 10km / MMF 550m · LC Duplex · DOM Destekli',
                    'LC Duplex Optik', 'Catalyst 9200L/9300/8200 SFP Portlar', '', '', 'true'
                ].map(v => csvEscapeCell(v, sep)).join(sep)
            ];
            return rows.join('\r\n');
        }

        function openBulkImportModal() {
            document.getElementById('bulk-import-report').classList.add('hidden');
            const m = document.getElementById('bulk-import-modal');
            m.classList.remove('hidden'); m.classList.add('flex');
            safeCreateIcons();
        }
        function closeBulkImportModal() {
            const m = document.getElementById('bulk-import-modal');
            m.classList.add('hidden'); m.classList.remove('flex');
        }
        function fillSampleBulkText() {
            document.getElementById('bulk-import-textarea').value = buildSampleCsvText();
            showToast('Tekil ürün formuyla birebir uyumlu 13 sütunlu örnek CSV dolduruldu.');
        }
        function downloadSampleCsv() {
            if (!isAdminHost() || !isAdminAuthenticated) { showToast('Güvenlik politikası gereği siteden dosya indirme işlemi kapatılmıştır.'); return; } 
            const csv = '\uFEFF' + buildSampleCsvText() + '\r\n';
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'ecorptech_urun_yukleme_sablonu.csv';
            a.click();
            showToast('Excel uyumlu örnek CSV şablonu indirildi.');
        }
        function exportCurrentCatalogCsv() {
            if (!isAdminHost() || !isAdminAuthenticated) { showToast('Güvenlik politikası gereği siteden dosya indirme işlemi kapatılmıştır.'); return; } 
            const sep = ';';
            const lines = [BULK_CSV_HEADERS.join(sep)];
            db.inventory.forEach(p => {
                lines.push([
                    p.sku, p.brand, p.title, p.category,
                    p.listPriceUSD || 0, p.priceUSD || 0, p.stock || 0,
                    p.spec || '', p.ports || '', p.compatible || '',
                    p.imageUrl || '', serializeConfigOptionsForCsv(p.configOptions),
                    p.active !== false ? 'true' : 'false'
                ].map(v => csvEscapeCell(v, sep)).join(sep));
            });
            const blob = new Blob(['\uFEFF' + lines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8;' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'ecorptech_mevcut_katalog.csv';
            a.click();
            showToast(`${db.inventory.length} ürünlü mevcut katalog Excel uyumlu CSV olarak indirildi.`);
        }
        function exportCatalogJson() {
            if (!isAdminHost() || !isAdminAuthenticated) { showToast('Güvenlik politikası gereği siteden dosya indirme işlemi kapatılmıştır.'); return; } 
            const blob = new Blob([JSON.stringify(db.inventory, null, 2)], { type: 'application/json' });
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ecorptech_katalog.json'; a.click();
        }
        function handleBulkFileUpload(input) {
            const f = input.files && input.files[0];
            if (!f) return;
            const nameLow = String(f.name || '').toLowerCase();
            if (nameLow.endsWith('.xlsx') || nameLow.endsWith('.xls')) {
                showToast('Excel (.xlsx) dosyasını önce Farklı Kaydet -> CSV UTF-8 olarak kaydedin veya hücreleri kopyalayıp metin kutusuna yapıştırın.');
                input.value = '';
                return;
            }
            const r = new FileReader();
            r.onload = ev => {
                document.getElementById('bulk-import-textarea').value = String(ev.target.result || '').replace(/^\uFEFF/, '');
                const rep = document.getElementById('bulk-import-report');
                if (rep) {
                    rep.className = 'p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 font-mono text-xs';
                    rep.textContent = `Dosya okundu: ${f.name}. Aktarımı tamamlamak için sağ alttaki "İçe Aktar & Güncelle" butonuna basın.`;
                    rep.classList.remove('hidden');
                }
                input.value = '';
                showToast(`${f.name} okundu. "İçe Aktar & Güncelle" butonuna basın.`);
            };
            r.onerror = () => {
                showToast('Dosya okunamadı. Lütfen UTF-8 CSV veya JSON dosyası seçin.');
                input.value = '';
            };
            r.readAsText(f, 'UTF-8');
        }
        function parseCsvLine(line, sep) {
            const out = []; let cur = '', q = false;
            for (let i = 0; i < line.length; i++) {
                const ch = line[i];
                if (ch === '"') {
                    if (q && line[i + 1] === '"') { cur += '"'; i++; continue; }
                    q = !q;
                    continue;
                }
                if (ch === sep && !q) { out.push(cur.trim()); cur = ''; continue; }
                cur += ch;
            }
            out.push(cur.trim());
            return out;
        }
        function normalizeBulkHeaderKey(rawHeader) {
            const h = String(rawHeader || '').replace(/^\uFEFF/, '').trim().toLowerCase().replace(/[\s_\-\(\)\*]+/g, '');
            const map = {
                'sku': 'sku', 'modelkodu': 'sku', 'skumodelkodu': 'sku', 'kod': 'sku', 'partnumber': 'sku',
                'brand': 'brand', 'marka': 'brand',
                'title': 'title', 'uruntambasligi': 'title', 'ürünadı': 'title', 'urunadi': 'title', 'baslik': 'title', 'başlık': 'title', 'name': 'title',
                'category': 'category', 'kategori': 'category', 'donanimturu': 'category', 'donanımtürü': 'category', 'tur': 'category', 'tür': 'category',
                'listpriceusd': 'listpriceusd', 'gpl': 'listpriceusd', 'gpllistprice': 'listpriceusd', 'listefiyati': 'listpriceusd', 'listprice': 'listpriceusd',
                'priceusd': 'priceusd', 'price': 'priceusd', 'ourprice': 'priceusd', 'fiyat': 'priceusd', 'satisfiyati': 'priceusd',
                'stock': 'stock', 'stok': 'stock', 'stokadedi': 'stock', 'adet': 'stock', 'qty': 'stock',
                'spec': 'spec', 'kisateknikozet': 'spec', 'kısatekniközet': 'spec', 'teknikozet': 'spec', 'aciklama': 'spec', 'açıklama': 'spec', 'description': 'spec',
                'ports': 'ports', 'port': 'ports', 'portarabirim': 'ports', 'arabirim': 'ports',
                'compatible': 'compatible', 'compat': 'compatible', 'uyumlumodulaksesuar': 'compatible', 'uyumluaksesuar': 'compatible', 'uyumlu': 'compatible',
                'imageurl': 'imageurl', 'image': 'imageurl', 'gorsel': 'imageurl', 'görsel': 'imageurl', 'gorselurl': 'imageurl', 'urungorseli': 'imageurl',
                'configoptions': 'configoptions', 'config': 'configoptions', 'konfigurator': 'configoptions', 'aksesuarbaglantisi': 'configoptions',
                'active': 'active', 'yayin': 'active', 'yayın': 'active', 'yayinda': 'active', 'aktif': 'active'
            };
            return map[h] || h;
        }
        async function runBulkImport() {
            const rep = document.getElementById('bulk-import-report');
            const showBulkErr = (msg) => {
                if (rep) {
                    rep.className = 'p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 font-mono text-xs whitespace-pre-line';
                    rep.textContent = msg;
                    rep.classList.remove('hidden');
                }
                showToast(msg);
            };

            const raw = String(document.getElementById('bulk-import-textarea').value || '').replace(/^\uFEFF/, '').trim();
            if (!raw) { showBulkErr('Lütfen bir CSV/JSON dosyası seçin veya metin kutusuna veri yapıştırın.'); return; }
            const useAiCat = document.getElementById('bulk-auto-categorize')?.checked ?? true;
            let rows = [];
            try {
                if (raw.startsWith('[') || raw.startsWith('{')) {
                    const parsedJson = JSON.parse(raw);
                    const rawArr = Array.isArray(parsedJson) ? parsedJson : (Array.isArray(parsedJson?.inventory) ? parsedJson.inventory : []);
                    if (!rawArr.length) {
                        showBulkErr('JSON dosyasında ürün dizisi bulunamadı.');
                        return;
                    }
                    rows = rawArr.map(item => {
                        const norm = {};
                        Object.keys(item || {}).forEach(k => { norm[normalizeBulkHeaderKey(k)] = item[k]; });
                        return norm;
                    });
                } else {
                    const lines = raw.split(/\r?\n/).filter(l => l.trim().length > 0);
                    if (lines.length < 2) {
                        showBulkErr('En az 1 başlık satırı ve 1 ürün satırı gereklidir.');
                        return;
                    }
                    const headerLine = lines[0];
                    const sep = headerLine.includes('\t') ? '\t' : (headerLine.includes(';') ? ';' : ',');
                    const headers = parseCsvLine(headerLine, sep).map(normalizeBulkHeaderKey);
                    if (!headers.includes('sku')) {
                        showBulkErr('Hata: Başlık satırında "sku" (veya Part Number / Model Kodu) sütunu bulunamadı. Lütfen Örnek CSV şablonunu kullanın.');
                        return;
                    }
                    for (let i = 1; i < lines.length; i++) {
                        const cols = parseCsvLine(lines[i], sep);
                        const obj = {};
                        headers.forEach((h, idx) => { obj[h] = cols[idx] ?? ''; });
                        rows.push(obj);
                    }
                }
            } catch (e) {
                showBulkErr('Veri ayrıştırılamadı: ' + e.message);
                return;
            }

            let added = 0, updated = 0, skipped = 0;
            const warnings = [];
            rows.forEach((r, rowIdx) => {
                const sku = String(r.sku || '').trim().toUpperCase();
                if (!sku) {
                    skipped++;
                    warnings.push(`Satır ${rowIdx + 2}: SKU boş olduğu için atlandı.`);
                    return;
                }
                const existing = db.inventory.find(p => p.sku.toUpperCase() === sku);
                const brand = String(r.brand || (existing ? existing.brand : 'Cisco')).trim() || 'Cisco';
                const title = String(r.title || (existing ? existing.title : sku)).trim() || sku;
                const spec = String(r.spec || (existing ? existing.spec : 'Kurumsal B2B Donanım')).trim() || 'Kurumsal B2B Donanım';
                const ports = String(r.ports || (existing ? existing.ports : 'Kurumsal Port')).trim() || 'Kurumsal Port';
                const compatible = String(r.compatible || (existing ? existing.compatible : 'Orijinal SFP / Kablo')).trim() || 'Orijinal SFP / Kablo';

                const parsedPrice = parseBulkNumber(r.priceUSD ?? r.priceusd, existing ? existing.priceUSD : 100);
                const priceUSD = (!Number.isNaN(parsedPrice) && parsedPrice > 0) ? parsedPrice : (existing ? existing.priceUSD : 100);
                const parsedGpl = parseBulkNumber(r.listPriceUSD ?? r.listpriceusd, existing ? (existing.listPriceUSD || 0) : 0);
                const listPriceUSD = (!Number.isNaN(parsedGpl) && parsedGpl >= 0) ? parsedGpl : (existing ? (existing.listPriceUSD || 0) : 0);
                const parsedStock = parseBulkNumber(r.stock, existing ? existing.stock : 0);
                const stock = (!Number.isNaN(parsedStock) && parsedStock >= 0) ? Math.round(parsedStock) : (existing ? existing.stock : 0);

                const rawImg = r.imageUrl ?? r.imageurl ?? '';
                const imageUrl = rawImg ? sanitizeImageUrl(rawImg) : (existing ? existing.imageUrl : '');
                const rawActive = r.active;
                const active = (rawActive !== undefined && String(rawActive).trim() !== '')
                    ? !['false', '0', 'hayır', 'hayir', 'pasif', 'no'].includes(String(rawActive).trim().toLowerCase())
                    : (existing ? existing.active : true);

                const rawCat = String(r.category || '').trim();
                const hasValidExplicitCat = HARDWARE_GROUP_ORDER.some(c => c.toLowerCase() === rawCat.toLowerCase());
                const canonicalExplicitCat = hasValidExplicitCat ? HARDWARE_GROUP_ORDER.find(c => c.toLowerCase() === rawCat.toLowerCase()) : '';
                const resolvedCat = (canonicalExplicitCat && rawCat.toUpperCase() !== 'AUTO')
                    ? canonicalExplicitCat
                    : ((useAiCat || !canonicalExplicitCat)
                        ? classifyProductByPrompt({ sku, brand, title, spec }, db.settings.categoryPrompt)
                        : (existing ? existing.category : 'Aksesuar'));

                const parsedConfig = parseConfigOptionsFromCsv(r.configOptions ?? r.configoptions, sku);

                if (existing) {
                    existing.brand = brand;
                    existing.category = resolvedCat;
                    existing.icon = getCategoryIcon(resolvedCat);
                    existing.title = title;
                    existing.spec = spec;
                    existing.ports = ports;
                    existing.compatible = compatible;
                    existing.listPriceUSD = listPriceUSD;
                    existing.priceUSD = priceUSD;
                    existing.stock = stock;
                    if (rawImg) existing.imageUrl = imageUrl;
                    if (parsedConfig !== null) existing.configOptions = parsedConfig;
                    existing.active = active;
                    updated++;
                } else {
                    db.inventory.unshift({
                        id: Date.now() + Math.floor(Math.random() * 10000) + rowIdx,
                        sku,
                        brand,
                        category: resolvedCat,
                        title,
                        spec,
                        ports,
                        compatible,
                        listPriceUSD,
                        priceUSD,
                        stock,
                        imageUrl,
                        configOptions: parsedConfig || [],
                        active,
                        icon: getCategoryIcon(resolvedCat),
                        tags: [resolvedCat, brand]
                    });
                    added++;
                }
            });
            saveState();
            let d1Note = '';
            if (cloudD1.d1Bound && getCloudAdminToken()) {
                const pushed = await pushAdminStateToD1Now(false);
                d1Note = pushed ? ' · Cloudflare D1 Bulut Veritabanına Kaydedildi ✓' : ' · (Yerel kaydedildi, D1 senkronu bekliyor)';
            }
            if (rep) {
                rep.className = 'p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-mono text-xs whitespace-pre-line';
                rep.textContent = `✓ Tamamlandı: ${added} yeni ürün eklendi, ${updated} ürün güncellendi, ${skipped} satır atlandı${d1Note}` + (warnings.length ? `\n${warnings.slice(0, 5).join('\n')}` : '');
                rep.classList.remove('hidden');
            }
            showToast(`Toplu yükleme tamamlandı: +${added} eklendi, ${updated} güncellendi.`);
        }

        // Siparişler & AI Lab & Ayarlar
        let selectedOrderIds = new Set();

        function isOrderRateExpired(ord) {
            const ts = Number(ord?.createdAtMs) || 0;
            if (!ts) return false;
            return (Date.now() - ts) > (24 * 60 * 60 * 1000) && ['Teklif İnceleniyor', 'Proforma Onaylandı', 'Havale/EFT Bekleniyor'].includes(ord.status);
        }

        function toggleSelectOrder(ordId, checked) {
            if (checked) selectedOrderIds.add(ordId); else selectedOrderIds.delete(ordId);
            updateOrdersBulkBar();
        }

        function toggleSelectAllOrders(checked) {
            document.querySelectorAll('.adm-ord-check').forEach(cb => {
                const id = cb.dataset.id;
                cb.checked = checked;
                if (checked) selectedOrderIds.add(id); else selectedOrderIds.delete(id);
            });
            updateOrdersBulkBar();
        }

        function updateOrdersBulkBar() {
            const bar = document.getElementById('orders-bulk-bar');
            const cnt = document.getElementById('orders-selected-count');
            if (cnt) cnt.textContent = selectedOrderIds.size;
            if (bar) bar.classList.toggle('hidden', selectedOrderIds.size === 0);
        }

        function renderAdminOrders() {
            document.getElementById('adm-order-status-pills').innerHTML = ['ALL', ...ORDER_STATUSES].map(st => {
                const cnt = st === 'ALL' ? db.orders.length : db.orders.filter(o => o.status === st).length;
                const isPendingQuote = st === 'Teklif İnceleniyor' && cnt > 0;
                return `<button type="button" onclick="setAdminOrderStatusFilter('${st}')" class="px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all ${st === adminOrderStatusFilter ? 'bg-cyan-500 text-slate-950 border-cyan-500' : (isPendingQuote ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40' : 'bg-white dark:bg-cyber-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-cyber-800')}">${st === 'ALL' ? `Tümü (${cnt})` : `${st} (${cnt})`}</button>`;
            }).join('');

            const q = (document.getElementById('global-admin-search')?.value || '').toLowerCase().trim();
            const list = db.orders.filter(o => (adminOrderStatusFilter === 'ALL' || o.status === adminOrderStatusFilter) && (!q || o.id.toLowerCase().includes(q) || o.company.toLowerCase().includes(q) || String(o.vkn || '').toLowerCase().includes(q)));
            const tbody = document.getElementById('adm-orders-tbody');
            if (!list.length) {
                tbody.innerHTML = `<tr><td colspan="8" class="p-10 text-center text-slate-400">Bu filtrede sipariş veya teklif bulunamadı.</td></tr>`;
                updateOrdersBulkBar();
                return;
            }

            tbody.innerHTML = list.map(o => {
                const chk = selectedOrderIds.has(o.id) ? 'checked' : '';
                const isPending = o.status === 'Teklif İnceleniyor';
                const isRejected = o.status === 'Teklif Reddedildi / İptal';
                const rateExpired = isOrderRateExpired(o);

                return `<tr class="hover:bg-slate-50/80 dark:hover:bg-cyber-850 transition-colors ${isRejected ? 'opacity-60' : ''}">
                    <td class="p-4"><input type="checkbox" ${chk} data-id="${escapeAttr(o.id)}" onchange="toggleSelectOrder('${escapeAttr(o.id)}', this.checked)" class="adm-ord-check w-4 h-4 accent-cyan-500 rounded"></td>
                    <td class="p-4 font-mono font-bold text-cyan-600 dark:text-cyan-400">
                        ${escapeAttr(o.id)}
                        <div class="text-[10px] text-slate-400">${escapeAttr(o.date)}</div>
                        ${o.approvedAt ? `<div class="text-[9px] text-emerald-500 font-bold mt-0.5">✓ Onay: ${escapeAttr(o.approvedAt)}</div>` : ''}
                    </td>
                    <td class="p-4">
                        <div class="font-bold text-slate-900 dark:text-white">${escapeAttr(o.company)}</div>
                        <div class="text-[10px] font-mono text-slate-500 mt-0.5">${escapeAttr(o.vkn)}</div>
                        ${o.contact ? `<div class="text-[10px] text-slate-400">Yetkili: ${escapeAttr(o.contact)}</div>` : ''}
                    </td>
                    <td class="p-4 font-mono text-[11px] space-y-1">
                        <div>${(o.items || []).map(i => `${i.qty}x ${escapeAttr(i.sku)} <span class="text-slate-400">($${Number(i.unitUSD).toLocaleString('tr-TR')})</span>`).join('<br>')}</div>
                        ${o.paymentNotice?.note ? `<div class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[10px] font-bold">💳 Ödeme Bildirimi: ${escapeAttr(o.paymentNotice.note)}</div>` : ''}
                        ${o.trackingInfo ? `<div class="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 text-[10px] font-bold">🚚 ${escapeAttr(o.trackingInfo)}</div>` : ''}
                        ${o.adminNote ? `<div class="text-[10px] text-amber-600 dark:text-amber-300">Not: ${escapeAttr(o.adminNote)}</div>` : ''}
                    </td>
                    <td class="p-4 font-mono">
                        <div class="font-bold">1$ = ${Number(o.lockedRate).toFixed(2)} ₺</div>
                        ${rateExpired
                            ? `<button type="button" onclick="runAdminOrderAction('${escapeAttr(o.id)}', 'refresh_rate')" class="mt-1 px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500 text-amber-600 dark:text-amber-300 hover:text-slate-950 text-[9px] font-bold">⚠ 24s Doldu · Kuru Yenile</button>`
                            : `<span class="text-[10px] text-emerald-500">24s Sabit Kur</span>`}
                    </td>
                    <td class="p-4 font-mono font-black">${formatMoney(calcOrderGrandUSD(o), o.lockedRate)}</td>
                    <td class="p-4">
                        <select onchange="updateOrderStatus('${escapeAttr(o.id)}', this.value)" class="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-700 text-xs font-bold">
                            ${ORDER_STATUSES.map(st => `<option value="${st}" ${st === o.status ? 'selected' : ''}>${st}</option>`).join('')}
                        </select>
                    </td>
                    <td class="p-4 text-right">
                        <div class="inline-flex flex-wrap items-center justify-end gap-1.5">
                            ${isPending ? `<button type="button" onclick="runAdminOrderAction('${escapeAttr(o.id)}', 'approve')" class="px-2.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1 shadow-sm" title="Teklifi Onayla"><i data-lucide="check" class="w-3.5 h-3.5"></i> Onayla</button>` : ''}
                            <button type="button" onclick="openOrderReviseModal('${escapeAttr(o.id)}')" title="Fiyat Revize / Özel İskonto / Kargo Takip No Gir" class="px-2.5 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500 text-indigo-700 dark:text-indigo-300 hover:text-white font-bold text-xs inline-flex items-center gap-1 transition-colors">
                                <i data-lucide="sliders-horizontal" class="w-3.5 h-3.5"></i> Revize
                            </button>
                            <button type="button" onclick="openProformaPreview('${escapeAttr(o.id)}')" class="px-2.5 py-1.5 rounded-xl bg-slate-900 dark:bg-cyan-500 text-white dark:text-slate-950 font-extrabold text-xs">Proforma</button>
                            <button type="button" onclick="sendOrderWhatsapp('${escapeAttr(o.id)}')" title="WhatsApp Özeti" class="p-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 text-emerald-600 dark:text-emerald-400 hover:text-slate-950 transition-colors"><i data-lucide="message-circle" class="w-3.5 h-3.5"></i></button>
                            ${!isRejected ? `<button type="button" onclick="runAdminOrderAction('${escapeAttr(o.id)}', 'reject')" title="Teklifi İptal Et & Stokları İade Et" class="p-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-600 dark:text-amber-300 hover:text-slate-950 transition-colors"><i data-lucide="x-circle" class="w-3.5 h-3.5"></i></button>` : ''}
                            <button type="button" onclick="deleteAdminOrder('${escapeAttr(o.id)}')" title="Siparişi Sil (Çöp Kutusuna Taşı)" class="p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white transition-colors"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                        </div>
                    </td>
                </tr>`;
            }).join('');
            updateOrdersBulkBar();
            safeCreateIcons();
        }
        function setAdminOrderStatusFilter(st) { adminOrderStatusFilter = st; renderAdminOrders(); }
        function updateOrderStatus(id, st) { const o = db.orders.find(x => x.id === id); if (!o) return; o.status = st; saveState(); showToast(`${id} -> ${st}`); }
        function openManualOrderModal() { document.getElementById('mo-product').innerHTML = db.inventory.map(p => `<option value="${p.id}">${p.sku} — ${p.title}</option>`).join(''); const m = document.getElementById('manual-order-modal'); m.classList.remove('hidden'); m.classList.add('flex'); }
        function closeManualOrderModal() { const m = document.getElementById('manual-order-modal'); m.classList.add('hidden'); m.classList.remove('flex'); }
        function createManualAdminProforma(e) {
            e.preventDefault();
            const prod = db.inventory.find(p => p.id === Number(document.getElementById('mo-product').value)) || db.inventory[0];
            const qty = Math.max(1, parseInt(document.getElementById('mo-qty').value, 10) || 1), id = 'ECP-2026-' + Math.floor(8950 + Math.random() * 999);
            db.orders.unshift({ id, date: new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toTimeString().slice(0, 5), dealerId: null, company: document.getElementById('mo-company').value.trim(), vkn: document.getElementById('mo-vkn').value.trim(), contact: document.getElementById('mo-contact').value.trim(), lockedRate: db.settings.effectiveUSD, status: 'Proforma Onaylandı', items: [{ sku: prod.sku, title: prod.title, qty, unitUSD: prod.priceUSD }] });
            saveState(); closeManualOrderModal(); switchAdminTab('orders'); openProformaPreview(id);
        }

        function renderAdminAiLab() {
            document.getElementById('adm-ailab-grid').innerHTML = db.aiRequests.map(req => {
                const net = req.baseUSD * (1 - req.discountPct / 100);
                return `<div class="bg-white dark:bg-cyber-900 border border-slate-200 dark:border-cyber-800 rounded-3xl p-6 space-y-4">
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2">
                            <span class="font-mono font-bold text-cyan-500 text-xs">${escapeAttr(req.id)}</span>
                            <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-cyber-800 font-mono text-[10px] text-slate-500">${escapeAttr(req.type || 'Pre-Sales')}</span>
                        </div>
                        <div class="flex items-center gap-1.5">
                            <button type="button" onclick="sendAiReqWhatsapp('${escapeAttr(req.id)}')" title="WhatsApp ile İlet" class="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500 hover:text-slate-950 transition-colors"><i data-lucide="message-circle" class="w-3.5 h-3.5"></i></button>
                            <button type="button" onclick="sendAiReqEmail('${escapeAttr(req.id)}')" title="E-posta Özeti" class="p-1.5 rounded-lg bg-cyan-500/15 text-cyan-500 hover:bg-cyan-500 hover:text-slate-950 transition-colors"><i data-lucide="mail" class="w-3.5 h-3.5"></i></button>
                            ${req.engineerApproved ? `<span class="text-emerald-500 font-mono text-xs font-bold">Onaylı</span>` : `<button type="button" onclick="approveAiRequest('${escapeAttr(req.id)}')" class="px-2.5 py-1 rounded bg-amber-500/20 text-amber-400 font-mono text-xs font-bold">Onayla</button>`}
                            <button type="button" onclick="deleteAiRequest('${escapeAttr(req.id)}')" title="Talebi Çöp Kutusuna Taşı" class="p-1.5 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-colors"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                        </div>
                    </div>
                    <div>
                        <h3 class="font-black text-base sm:text-lg text-slate-900 dark:text-white">${escapeAttr(req.title)}</h3>
                        <p class="text-xs text-slate-500 font-mono mt-0.5">${escapeAttr(req.company)} · ${escapeAttr(req.contact || '')} · ${escapeAttr(req.powerKw || '')}</p>
                    </div>
                    <div class="flex flex-wrap gap-1.5">${(req.specs || []).map(sp => `<span class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800 font-mono text-[10px]">${escapeAttr(sp)}</span>`).join('')}</div>
                    <div class="flex justify-between items-center pt-3 border-t border-slate-200 dark:border-cyber-800">
                        <div class="flex items-center gap-1.5 text-xs font-mono"><span class="text-slate-400">Özel İskonto %:</span><input type="number" value="${req.discountPct}" onchange="updateAiDiscount('${escapeAttr(req.id)}', this.value)" class="w-16 px-2 py-1 rounded bg-slate-100 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-700 font-mono font-bold text-xs text-center"></div>
                        <span class="font-mono font-black text-base text-cyan-500">${formatMoney(net)}</span>
                    </div>
                    ${req.converted ? `<div class="text-center text-emerald-500 font-bold text-xs py-2">Proformaya Dönüştürüldü ✓</div>` : `<button type="button" onclick="convertAiReqToProforma('${escapeAttr(req.id)}')" class="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs">Resmi Proformaya Dönüştür</button>`}
                </div>`;
            }).join('');
            safeCreateIcons();
        }
        function approveAiRequest(id) { const r = db.aiRequests.find(x => x.id === id); if (r) { r.engineerApproved = true; saveState(); } }
        function updateAiDiscount(id, v) { const r = db.aiRequests.find(x => x.id === id); if (r) { r.discountPct = Math.min(40, Math.max(0, parseFloat(v) || 0)); saveState(); } }
        function convertAiReqToProforma(id) {
            const r = db.aiRequests.find(x => x.id === id); if (!r) return;
            r.engineerApproved = true; r.converted = true;
            const pid = 'ECP-2026-' + Math.floor(9000 + Math.random() * 900);
            const proformaItems = (Array.isArray(r.bomItems) && r.bomItems.length > 0)
                ? r.bomItems.map(bi => ({
                    sku: bi.sku,
                    title: bi.title,
                    qty: bi.qty,
                    unitUSD: +(bi.listUnitUSD * (1 - r.discountPct / 100)).toFixed(2)
                }))
                : [{ sku: r.id, title: r.title, qty: 1, unitUSD: +(r.baseUSD * (1 - r.discountPct / 100)).toFixed(2) }];

            db.orders.unshift({
                id: pid,
                date: new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toTimeString().slice(0, 5),
                dealerId: r.dealerId || null,
                company: r.company,
                vkn: r.vkn,
                contact: r.contact,
                projectRef: r.id + ' · ' + r.title,
                lockedRate: db.settings.effectiveUSD,
                status: 'Proforma Onaylandı',
                items: proformaItems
            });
            saveState(); openProformaPreview(pid);
        }

        // =====================================================================
        // TCMB EFEKTİF SATIŞ (BanknoteSelling) CANLI & SAATLİK OTOMATİK MOTORU
        // =====================================================================
        let _tcmbSyncInFlight = false;
        let _tcmbHourlyTimer = null;

        function parseTcmbTodayXml(xmlText) {
            if (!xmlText || !xmlText.includes('<Currency')) return null;
            const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
            if (doc.querySelector('parsererror')) return null;

            const rootEl = doc.querySelector('Tarih_Date');
            const bulletinDate = rootEl ? (rootEl.getAttribute('Tarih') || rootEl.getAttribute('Date') || '') : '';

            function extractEffectiveSelling(code) {
                const node = doc.querySelector(`Currency[Kod="${code}"], Currency[CurrencyCode="${code}"]`);
                if (!node) return null;
                const unitTxt = (node.querySelector('Unit')?.textContent || '1').trim();
                const unit = Math.max(1, parseFloat(unitTxt.replace(',', '.')) || 1);
                // Öncelik 1: TCMB Efektif Satış (BanknoteSelling) -> Öncelik 2: Döviz Satış (ForexSelling)
                const rawBanknote = (node.querySelector('BanknoteSelling')?.textContent || '').trim();
                const rawForex = (node.querySelector('ForexSelling')?.textContent || '').trim();
                const rawVal = rawBanknote || rawForex;
                if (!rawVal) return null;
                const parsed = parseFloat(rawVal.replace(',', '.'));
                if (Number.isNaN(parsed) || parsed <= 1) return null;
                return +(parsed / unit).toFixed(4);
            }

            const usdEff = extractEffectiveSelling('USD');
            const eurEff = extractEffectiveSelling('EUR');
            if (!usdEff || !eurEff) return null;
            return {
                usd: usdEff,
                eur: eurEff,
                bulletinDate,
                source: 'TCMB Efektif Satış (today.xml)'
            };
        }

        async function fetchWithTimeoutText(url, timeoutMs = 4800) {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), timeoutMs);
            try {
                const resp = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
                clearTimeout(timer);
                if (!resp.ok) return null;
                return await resp.text();
            } catch (e) {
                clearTimeout(timer);
                return null;
            }
        }

        async function fetchLiveTcmbEffectiveRates() {
            const cacheBust = Math.floor(Date.now() / 60000);
            const tcmbUrl = `https://www.tcmb.gov.tr/kurlar/today.xml?t=${cacheBust}`;

            // Katman 1 & 2: Resmi TCMB today.xml Efektif Satış (BanknoteSelling) CORS röleleri
            const xmlRelays = [
                `https://api.allorigins.win/raw?url=${encodeURIComponent(tcmbUrl)}`,
                `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent('https://www.tcmb.gov.tr/kurlar/today.xml')}`
            ];

            for (const relay of xmlRelays) {
                const xmlTxt = await fetchWithTimeoutText(relay, 4800);
                const parsed = parseTcmbTodayXml(xmlTxt);
                if (parsed) return parsed;
            }

            // Katman 3: Truncgil Finans TCMB Efektif Satış JSON aynası
            const truncgilTxt = await fetchWithTimeoutText(`https://finans.truncgil.com/v4/today.json?t=${cacheBust}`, 4200);
            if (truncgilTxt) {
                try {
                    const tj = JSON.parse(truncgilTxt);
                    const usdObj = tj.USD || tj.usd;
                    const eurObj = tj.EUR || tj.eur;
                    const parseTrNum = (v) => {
                        if (typeof v === 'number') return v;
                        if (!v) return NaN;
                        const s = String(v).trim();
                        if (s.includes(',') && s.includes('.')) return parseFloat(s.replace(/\./g, '').replace(',', '.'));
                        return parseFloat(s.replace(',', '.'));
                    };
                    const uVal = parseTrNum(usdObj?.EfektifSatis || usdObj?.Selling || usdObj?.Satis);
                    const eVal = parseTrNum(eurObj?.EfektifSatis || eurObj?.Selling || eurObj?.Satis);
                    if (!Number.isNaN(uVal) && uVal > 1 && !Number.isNaN(eVal) && eVal > 1) {
                        return {
                            usd: +uVal.toFixed(4),
                            eur: +eVal.toFixed(4),
                            bulletinDate: tj.Update_Date || '',
                            source: 'TCMB Efektif Satış (Finans Aynası)'
                        };
                    }
                } catch (e) {}
            }

            // Katman 4: Frankfurter (ECB Merkez Bankası Kurları + Efektif Satış Makası +%0.35)
            const [ecbUsdTxt, ecbEurTxt] = await Promise.all([
                fetchWithTimeoutText('https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY', 4000),
                fetchWithTimeoutText('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=TRY', 4000)
            ]);
            if (ecbUsdTxt && ecbEurTxt) {
                try {
                    const uj = JSON.parse(ecbUsdTxt);
                    const ej = JSON.parse(ecbEurTxt);
                    const uMid = Number(uj?.rates?.TRY);
                    const eMid = Number(ej?.rates?.TRY);
                    if (uMid > 1 && eMid > 1) {
                        return {
                            usd: +(uMid * 1.0035).toFixed(4),
                            eur: +(eMid * 1.0035).toFixed(4),
                            bulletinDate: uj.date || '',
                            source: 'Merkez Bankası Parite + Efektif Satış Makası'
                        };
                    }
                } catch (e) {}
            }

            // Katman 5: Open ER-API Yedek Parite
            const erTxt = await fetchWithTimeoutText('https://open.er-api.com/v6/latest/USD', 4000);
            if (erTxt) {
                try {
                    const erj = JSON.parse(erTxt);
                    const uTry = Number(erj?.rates?.TRY);
                    const uEur = Number(erj?.rates?.EUR);
                    if (uTry > 1 && uEur > 0) {
                        const eTry = uTry / uEur;
                        return {
                            usd: +(uTry * 1.0035).toFixed(4),
                            eur: +(eTry * 1.0035).toFixed(4),
                            bulletinDate: '',
                            source: 'Küresel Bankalararası Efektif Satış Yedeği'
                        };
                    }
                } catch (e) {}
            }
            return null;
        }

        function recomputeAutoEffectiveRates() {
            const s = db.settings;
            const baseU = Number(s.tcmbBaseUSD) || BASE_TCMB_USD;
            const baseE = Number(s.tcmbBaseEUR) || BASE_TCMB_EUR;
            const buf = Number(s.rateBufferPct) || 0;
            if (s.rateMode === 'auto') {
                s.effectiveUSD = +(baseU * (1 + buf / 100)).toFixed(2);
                s.effectiveEUR = +(baseE * (1 + buf / 100)).toFixed(2);
            }
        }

        async function syncTcmbEffectiveRates(forceManual = false) {
            if (_tcmbSyncInFlight) return;
            const s = db.settings;
            const now = Date.now();
            const ageMs = now - (Number(s.lastRateSyncAt) || 0);

            if (!forceManual && ageMs < TCMB_SYNC_INTERVAL_MS && Number(s.tcmbBaseUSD) > 1 && s.lastRateSyncAt > 0) {
                updateTcmbCountdownLabels();
                return;
            }

            _tcmbSyncInFlight = true;
            const btn = document.getElementById('tcmb-sync-now-btn');
            if (btn) {
                btn.disabled = true;
                btn.classList.add('opacity-70');
            }

            const result = await fetchLiveTcmbEffectiveRates();
            _tcmbSyncInFlight = false;
            if (btn) {
                btn.disabled = false;
                btn.classList.remove('opacity-70');
            }

            if (result) {
                s.tcmbBaseUSD = result.usd;
                s.tcmbBaseEUR = result.eur;
                s.lastRateSyncAt = Date.now();
                s.rateSourceLabel = result.source;
                s.tcmbBulletinDate = result.bulletinDate || '';
                recomputeAutoEffectiveRates();
                saveState();
                if (forceManual) {
                    showToast(`TCMB Efektif Satış güncellendi: 1 USD = ${s.tcmbBaseUSD.toFixed(4)} ₺ (${s.rateSourceLabel})`);
                }
            } else {
                updateTcmbCountdownLabels();
                if (forceManual) {
                    showToast('Canlı kur servislerine şu an erişilemedi; son doğrulanmış kur korunuyor.');
                }
            }
        }

        function updateTcmbCountdownLabels() {
            const s = db.settings;
            const lastEl = document.getElementById('tcmb-last-sync-text');
            const nextEl = document.getElementById('tcmb-next-sync-text');
            const srcEl = document.getElementById('tcmb-sync-source-badge');
            if (srcEl) {
                srcEl.textContent = `Kaynak: ${s.rateSourceLabel || 'TCMB Efektif Satış'}${s.tcmbBulletinDate ? ' (' + s.tcmbBulletinDate + ')' : ''}`;
            }
            if (lastEl) {
                if (s.lastRateSyncAt > 0) {
                    const dt = new Date(s.lastRateSyncAt);
                    lastEl.textContent = dt.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
                } else {
                    lastEl.textContent = 'Bekleniyor...';
                }
            }
            if (nextEl) {
                if (s.lastRateSyncAt > 0) {
                    const remainMs = Math.max(0, TCMB_SYNC_INTERVAL_MS - (Date.now() - s.lastRateSyncAt));
                    const remainMin = Math.max(1, Math.ceil(remainMs / 60000));
                    nextEl.textContent = `${remainMin} dk sonra`;
                } else {
                    nextEl.textContent = 'Şimdi';
                }
            }
        }

        function startHourlyTcmbRateScheduler() {
            if (_tcmbHourlyTimer) clearInterval(_tcmbHourlyTimer);
            // İlk açılışta 1 saatten eskiyse veya henüz çekilmediyse hemen TCMB Efektif Satış kurunu çek
            syncTcmbEffectiveRates(false);
            // Her 60 saniyede bir yaş kontrolü yap; 60 dakika dolduğunda saatlik otomatik güncelle
            _tcmbHourlyTimer = setInterval(() => {
                const age = Date.now() - (Number(db.settings.lastRateSyncAt) || 0);
                if (age >= TCMB_SYNC_INTERVAL_MS) {
                    syncTcmbEffectiveRates(false);
                } else {
                    updateTcmbCountdownLabels();
                }
            }, 60 * 1000);

            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'visible') {
                    const age = Date.now() - (Number(db.settings.lastRateSyncAt) || 0);
                    if (age >= TCMB_SYNC_INTERVAL_MS) syncTcmbEffectiveRates(false);
                    else updateTcmbCountdownLabels();
                }
            });
        }

        function renderAdminSettings() {
            const s = db.settings;
            const autoBtn = document.getElementById('rate-mode-auto');
            const manBtn = document.getElementById('rate-mode-manual');
            if (autoBtn && manBtn) {
                autoBtn.className = s.rateMode === 'auto'
                    ? 'p-3.5 rounded-2xl border-2 border-cyan-500 bg-cyan-500/10 text-left transition-all'
                    : 'p-3.5 rounded-2xl border border-slate-200 dark:border-cyber-700 bg-slate-50 dark:bg-cyber-950 text-left transition-all';
                manBtn.className = s.rateMode === 'manual'
                    ? 'p-3.5 rounded-2xl border-2 border-amber-500 bg-amber-500/10 text-left transition-all'
                    : 'p-3.5 rounded-2xl border border-slate-200 dark:border-cyber-700 bg-slate-50 dark:bg-cyber-950 text-left transition-all';
            }

            const baseU = Number(s.tcmbBaseUSD) || BASE_TCMB_USD;
            const baseE = Number(s.tcmbBaseEUR) || BASE_TCMB_EUR;
            const autoSub = document.getElementById('rate-mode-auto-sub');
            if (autoSub) autoSub.textContent = `Efektif: ${baseU.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ₺ + Marj`;
            const liveU = document.getElementById('tcmb-live-base-usd');
            const liveE = document.getElementById('tcmb-live-base-eur');
            if (liveU) liveU.textContent = `${baseU.toLocaleString('tr-TR', { minimumFractionDigits: 4, maximumFractionDigits: 4 })} ₺`;
            if (liveE) liveE.textContent = `${baseE.toLocaleString('tr-TR', { minimumFractionDigits: 4, maximumFractionDigits: 4 })} ₺`;
            updateTcmbCountdownLabels();

            document.getElementById('auto-rate-controls').classList.toggle('hidden', s.rateMode !== 'auto');
            document.getElementById('manual-rate-controls').classList.toggle('hidden', s.rateMode === 'auto');
            document.getElementById('rate-buffer-slider').value = s.rateBufferPct;
            document.getElementById('buffer-val-label').textContent = '+%' + Number(s.rateBufferPct).toFixed(2);
            const manUsdInp = document.getElementById('manual-usd-input');
            const manEurInp = document.getElementById('manual-eur-input');
            if (manUsdInp && document.activeElement !== manUsdInp) manUsdInp.value = s.effectiveUSD;
            if (manEurInp && document.activeElement !== manEurInp) manEurInp.value = s.effectiveEUR;

            document.getElementById('settings-applied-rate').textContent = `1 USD = ${s.effectiveUSD.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺`;
            const appEur = document.getElementById('settings-applied-eur-rate');
            if (appEur) appEur.textContent = `1 EUR = ${s.effectiveEUR.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺`;

            document.getElementById('tier-std').value = s.tiers.standard; document.getElementById('tier-gold').value = s.tiers.gold; document.getElementById('tier-ent').value = s.tiers.integrator;
            if (document.getElementById('set-bank-name')) document.getElementById('set-bank-name').value = s.bankName || '';
            if (document.getElementById('set-iban-usd')) document.getElementById('set-iban-usd').value = s.ibanUSD || '';
            if (document.getElementById('set-iban-try')) document.getElementById('set-iban-try').value = s.ibanTRY || '';
            if (document.getElementById('set-sales-wa')) document.getElementById('set-sales-wa').value = s.salesWhatsapp || '';
            if (document.getElementById('set-sales-email')) document.getElementById('set-sales-email').value = s.salesEmail || '';
            if (document.getElementById('set-alert-webhook')) document.getElementById('set-alert-webhook').value = s.alertWebhookUrl || '';
            if (document.getElementById('set-auto-dispatch-modal')) document.getElementById('set-auto-dispatch-modal').checked = s.autoDispatchModal !== false;
            document.getElementById('adm-dealers-list').innerHTML = db.dealers.map(d => `<div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800 flex items-center justify-between gap-3 text-xs"><div class="min-w-0"><div class="font-bold truncate">${escapeAttr(d.company)}</div><div class="font-mono text-[10px] text-slate-500 truncate">${escapeAttr(d.username)} · ${escapeAttr(d.vkn)}</div></div><div class="flex items-center gap-1.5 shrink-0"><button type="button" onclick="notifyDealerRegistrationChannelsById('${escapeAttr(d.id)}')" title="Bayi Bilgisini WhatsApp / E-posta İlet" class="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500 hover:text-slate-950 transition-colors"><i data-lucide="message-circle" class="w-3.5 h-3.5"></i></button><select onchange="changeDealerTier('${d.id}', this.value)" class="px-2.5 py-1.5 rounded-xl bg-white dark:bg-cyber-900 border border-slate-200 dark:border-cyber-700 font-bold text-xs"><option value="standard" ${d.tier === 'standard' ? 'selected' : ''}>Standart</option><option value="gold" ${d.tier === 'gold' ? 'selected' : ''}>Gold</option><option value="integrator" ${d.tier === 'integrator' ? 'selected' : ''}>Entegratör</option></select></div></div>`).join('');
            safeCreateIcons();
        }
        function setRateMode(m) {
            db.settings.rateMode = m;
            if (m === 'manual') {
                const manUsdInp = document.getElementById('manual-usd-input');
                const manEurInp = document.getElementById('manual-eur-input');
                if (manUsdInp) manUsdInp.value = db.settings.effectiveUSD;
                if (manEurInp) manEurInp.value = db.settings.effectiveEUR;
            }
            handleRateControlsInput();
            if (m === 'auto') syncTcmbEffectiveRates(false);
        }
        function handleRateControlsInput() {
            const s = db.settings;
            if (s.rateMode === 'auto') {
                s.rateBufferPct = parseFloat(document.getElementById('rate-buffer-slider').value) || 0;
                recomputeAutoEffectiveRates();
            } else {
                const baseU = Number(s.tcmbBaseUSD) || BASE_TCMB_USD;
                const baseE = Number(s.tcmbBaseEUR) || BASE_TCMB_EUR;
                s.effectiveUSD = Math.max(1, parseFloat(document.getElementById('manual-usd-input').value) || baseU);
                s.effectiveEUR = Math.max(1, parseFloat(document.getElementById('manual-eur-input').value) || baseE);
            }
            saveState();
        }
        function saveTierDiscounts() { db.settings.tiers = { standard: +document.getElementById('tier-std').value || 0, gold: +document.getElementById('tier-gold').value || 0, integrator: +document.getElementById('tier-ent').value || 0 }; saveState(); showToast('Bayi iskonto oranları kaydedildi.'); }
        function changeDealerTier(id, tier) { const d = db.dealers.find(x => x.id === id); if (d) { d.tier = tier; saveState(); } }

        function saveBankAndProformaSettings() {
            db.settings.bankName = document.getElementById('set-bank-name')?.value.trim() || db.settings.bankName;
            db.settings.ibanUSD = document.getElementById('set-iban-usd')?.value.trim() || db.settings.ibanUSD;
            db.settings.ibanTRY = document.getElementById('set-iban-try')?.value.trim() || db.settings.ibanTRY;
            saveState();
            showToast('Kurumsal banka ve proforma bilgileri güncellendi.');
        }

        // =====================================================================
        // WHATSAPP, E-POSTA & WEBHOOK KURUMSAL BİLDİRİM OTOMASYONU
        // =====================================================================
        let _lastDispatchSummary = '';

        function normalizeWhatsappPhone(raw) {
            const digits = String(raw || '').replace(/\D+/g, '');
            if (!digits) return '905531767427';
            if (digits.startsWith('0') && digits.length === 11) return '9' + digits;
            if (digits.length === 10 && digits.startsWith('5')) return '90' + digits;
            return digits;
        }

        function saveAlertChannelSettings() {
            const waInp = document.getElementById('set-sales-wa');
            const emInp = document.getElementById('set-sales-email');
            const whInp = document.getElementById('set-alert-webhook');
            const mdInp = document.getElementById('set-auto-dispatch-modal');
            if (waInp) db.settings.salesWhatsapp = normalizeWhatsappPhone(waInp.value);
            if (emInp) db.settings.salesEmail = emInp.value.trim() || 'Cinar.solutions@gmail.com';
            if (whInp) db.settings.alertWebhookUrl = whInp.value.trim();
            if (mdInp) db.settings.autoDispatchModal = Boolean(mdInp.checked);
            saveState();
            showToast('WhatsApp, E-posta ve Webhook bildirim ayarları kaydedildi.');
        }

        function buildWhatsappUrl(summaryText) {
            const phone = normalizeWhatsappPhone(db.settings.salesWhatsapp || '905531767427');
            return `https://wa.me/${phone}?text=${encodeURIComponent(summaryText)}`;
        }

        function buildMailtoUrl(subject, summaryText) {
            const email = (db.settings.salesEmail || 'Cinar.solutions@gmail.com').trim();
            return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summaryText)}`;
        }

        async function triggerBackgroundWebhookAlert(eventTitle, summaryText, rawData) {
            const url = (db.settings.alertWebhookUrl || '').trim();
            if (!url || !/^https:\/\//i.test(url)) return;
            try {
                await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({
                        _subject: `[e-corptech B2B] ${eventTitle}`,
                        event: eventTitle,
                        text: summaryText,
                        content: summaryText,
                        message: summaryText,
                        timestamp: new Date().toISOString(),
                        data: rawData || {}
                    })
                });
            } catch (e) {}
        }

        function openDispatchAlertModal(modalTitle, mailSubject, summaryText) {
            _lastDispatchSummary = summaryText;
            const m = document.getElementById('dispatch-alert-modal');
            if (!m) return;
            document.getElementById('dispatch-modal-title').textContent = modalTitle;
            document.getElementById('dispatch-modal-preview').textContent = summaryText;
            document.getElementById('dispatch-wa-link').setAttribute('href', buildWhatsappUrl(summaryText));
            document.getElementById('dispatch-mail-link').setAttribute('href', buildMailtoUrl(mailSubject, summaryText));
            m.classList.remove('hidden');
            m.classList.add('flex');
            safeCreateIcons();
        }

        function closeDispatchAlertModal() {
            const m = document.getElementById('dispatch-alert-modal');
            if (!m) return;
            m.classList.add('hidden');
            m.classList.remove('flex');
        }

        function copyDispatchSummaryText() {
            if (!_lastDispatchSummary) return;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(_lastDispatchSummary).then(() => showToast('Talep özeti panoya kopyalandı.'));
            }
        }

        function buildOrderSummaryText(ord) {
            if (!ord) return '';
            const sub = ord.items.reduce((s, i) => s + i.qty * i.unitUSD, 0);
            const tax = sub * 0.20;
            const grandUSD = sub + tax;
            const grandTRY = grandUSD * ord.lockedRate;
            const lines = [
                `*e-corptech B2B Sipariş / Proforma Bildirimi*`,
                `Belge No: ${ord.id}`,
                `Tarih: ${ord.date}`,
                `Firma: ${ord.company}`,
                `VKN / VD: ${ord.vkn}`,
                `Yetkili: ${ord.contact}`,
                ord.projectRef ? `Proje / PO Ref: ${ord.projectRef}` : null,
                `Durum: ${ord.status}`,
                `Sabitlenen Kur: 1 USD = ${ord.lockedRate.toFixed(2)} TL`,
                `--- Donanım Kalemleri ---`,
                ...ord.items.map(it => `• ${it.qty}x ${it.sku} (${it.title}) — Birim: $${it.unitUSD.toFixed(2)}`),
                `-------------------------`,
                `KDV Dahil Toplam: $${grandUSD.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (≈ ${grandTRY.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TL)`
            ].filter(Boolean);
            return lines.join('\n');
        }

        function sendOrderWhatsapp(orderId) {
            const ord = db.orders.find(o => o.id === orderId);
            if (!ord) return;
            window.open(buildWhatsappUrl(buildOrderSummaryText(ord)), '_blank', 'noopener');
        }

        function sendOrderEmail(orderId) {
            const ord = db.orders.find(o => o.id === orderId);
            if (!ord) return;
            window.location.href = buildMailtoUrl(`e-corptech B2B Proforma / Sipariş - ${ord.id} (${ord.company})`, buildOrderSummaryText(ord));
        }

        function sendCurrentProformaWhatsapp() {
            if (currentOpenProformaId) sendOrderWhatsapp(currentOpenProformaId);
        }

        function sendCurrentProformaEmail() {
            if (currentOpenProformaId) sendOrderEmail(currentOpenProformaId);
        }

        function buildAiReqSummaryText(req) {
            if (!req) return '';
            const netUSD = req.baseUSD * (1 - (req.discountPct || 0) / 100);
            return [
                `*e-corptech Pre-Sales Mimari Proje Talebi*`,
                `Talep Kodu: ${req.id} (${req.type || 'Pre-Sales'})`,
                `Firma: ${req.company}`,
                `VKN / Yetkili: ${req.vkn || '-'} · ${req.contact || '-'}`,
                `Mimari Başlık: ${req.title}`,
                `Kapasite / Güç: ${req.powerKw || '-'}`,
                `--- Bileşenler / BOM ---`,
                ...(req.specs || []).map(s => `• ${s}`),
                `------------------------`,
                `Liste Toplamı: $${req.baseUSD.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                `Önerilen Net (%${req.discountPct} İskonto): $${netUSD.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} + KDV`
            ].join('\n');
        }

        function notifyAiRequestChannels(req, forceOpen) {
            const summary = buildAiReqSummaryText(req);
            triggerBackgroundWebhookAlert(`Yeni Pre-Sales Talebi (${req.id})`, summary, req);
            if (forceOpen || db.settings.autoDispatchModal !== false) {
                openDispatchAlertModal(`Pre-Sales Proje Talebi (${req.id})`, `e-corptech Pre-Sales Proje İskonto Talebi - ${req.id}`, summary);
            }
        }

        function sendAiReqWhatsapp(reqId) {
            const req = db.aiRequests.find(r => r.id === reqId);
            if (!req) return;
            window.open(buildWhatsappUrl(buildAiReqSummaryText(req)), '_blank', 'noopener');
        }

        function sendAiReqEmail(reqId) {
            const req = db.aiRequests.find(r => r.id === reqId);
            if (!req) return;
            window.location.href = buildMailtoUrl(`e-corptech Pre-Sales Proje Talebi - ${req.id} (${req.company})`, buildAiReqSummaryText(req));
        }

        function notifyDealerRegistrationChannels(dealer, forceOpen) {
            if (!dealer) return;
            const tier = getTierInfo(dealer.tier);
            const summary = [
                `*e-corptech Yeni B2B Kurumsal Bayi Kaydı*`,
                `Firma Ünvanı: ${dealer.company}`,
                `Vergi Dairesi / VKN: ${dealer.vkn}`,
                `Yetkili: ${dealer.contact}`,
                `Kullanıcı Adı: ${dealer.username}`,
                `Başlangıç Kademesi: ${tier.label} (-%${tier.pct})`
            ].join('\n');
            triggerBackgroundWebhookAlert(`Yeni B2B Bayi Başvurusu (${dealer.company})`, summary, { company: dealer.company, vkn: dealer.vkn, contact: dealer.contact, username: dealer.username, tier: dealer.tier });
            if (forceOpen || db.settings.autoDispatchModal !== false) {
                openDispatchAlertModal('Kurumsal Bayi Kaydınız Tamamlandı', `e-corptech Yeni B2B Bayi Başvurusu - ${dealer.company}`, summary);
            }
        }

        function notifyDealerRegistrationChannelsById(dealerId) {
            const d = db.dealers.find(x => x.id === dealerId);
            if (d) notifyDealerRegistrationChannels(d, true);
        }

        function sendTestAlertNotification() {
            saveAlertChannelSettings();
            const sampleSummary = [
                `*e-corptech Bildirim Otomasyonu Testi*`,
                `Portal: https://e-corptech.com/panel`,
                `Aktif TCMB Efektif Kur: 1 USD = ${db.settings.effectiveUSD.toFixed(2)} TL`,
                `WhatsApp Hattı: +${normalizeWhatsappPhone(db.settings.salesWhatsapp)}`,
                `Satış E-posta: ${db.settings.salesEmail}`,
                `Durum: Sipariş, Proforma, Topoloji ve Bayi bildirim kanalları aktif.`
            ].join('\n');
            triggerBackgroundWebhookAlert('Test Bildirimi', sampleSummary, { test: true });
            openDispatchAlertModal('Bildirim Kanalları Test Özeti', 'e-corptech B2B Bildirim Testi', sampleSummary);
        }

        function exportOrdersCsv() {
            if (!isAdminHost() || !isAdminAuthenticated) { showToast('Güvenlik politikası gereği siteden dosya indirme işlemi kapatılmıştır.'); return; } 
            if (!db.orders.length) { showToast('Dışa aktarılacak sipariş yok.'); return; }
            const header = 'Belge_No,Tarih,Firma_Unvani,VKN,Yetkili,Sabit_Kur_TL,KDV_Dahil_USD,KDV_Dahil_TL,Durum,Kalemler';
            const rows = db.orders.map(o => {
                const grandUSD = calcOrderGrandUSD(o);
                const grandTRY = grandUSD * o.lockedRate;
                const itemsTxt = o.items.map(i => `${i.qty}x ${i.sku}`).join(' | ');
                return `"${o.id}","${o.date}","${o.company.replace(/"/g, '""')}","${o.vkn.replace(/"/g, '""')}","${o.contact.replace(/"/g, '""')}",${o.lockedRate.toFixed(2)},${grandUSD.toFixed(2)},${grandTRY.toFixed(2)},"${o.status}","${itemsTxt.replace(/"/g, '""')}"`;
            });
            const blob = new Blob(['\uFEFF' + [header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `ecorptech_siparisler_${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            showToast('B2B sipariş ve proforma raporu (CSV) indirildi.');
        }

        function exportFullSystemBackup() {
            if (!isAdminHost() || !isAdminAuthenticated) { showToast('Güvenlik politikası gereği siteden dosya indirme işlemi kapatılmıştır.'); return; } 
            const payload = {
                exportedAt: new Date().toISOString(),
                platform: 'e-corptech-b2b-v2',
                database: db
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `ecorptech_tam_sistem_yedegi_${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            showToast('Tam sistem yedeği (.json) indirildi.');
        }

        function importFullSystemBackup(input) {
            const file = input.files && input.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function (ev) {
                try {
                    const parsed = JSON.parse(ev.target.result);
                    const candidate = parsed.database || parsed;
                    if (!candidate || !Array.isArray(candidate.inventory) || !candidate.settings) {
                        showToast('Geçersiz yedek dosyası formatı.');
                        return;
                    }
                    db = migrateDatabaseSchema(candidate);
                    saveState();
                    showToast(`Sistem yedeği yüklendi (${db.inventory.length} SKU, ${db.orders.length} sipariş).`);
                } catch (err) {
                    showToast('Yedek okunamadı: ' + err.message);
                }
            };
            reader.readAsText(file, 'UTF-8');
        }

        function toggleNotifications(open) { const ov = document.getElementById('notif-overlay'), dr = document.getElementById('notif-drawer'); if (open) { renderNotifications(); ov.classList.remove('hidden'); setTimeout(() => dr.classList.remove('translate-x-full'), 10); } else { dr.classList.add('translate-x-full'); setTimeout(() => ov.classList.add('hidden'), 280); } }
        function renderNotifications() { document.getElementById('notif-list').innerHTML = db.notifications.map(n => `<div onclick="toggleNotifications(false); switchAdminTab('${n.tab}');" class="cursor-pointer p-3.5 rounded-2xl bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800 space-y-1"><div class="font-bold flex items-center gap-1.5"><i data-lucide="${n.icon}" class="w-3.5 h-3.5 ${n.color}"></i>${n.title}</div><p class="text-slate-500">${n.desc}</p></div>`).join(''); safeCreateIcons(); }

        let toastTimer;
        function showToast(msg) { const t = document.getElementById('toast'); document.getElementById('toast-msg').textContent = msg; t.classList.remove('translate-y-24', 'opacity-0'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('translate-y-24', 'opacity-0'), 3400); }

        function renderAdminAll() {
            if (!isAdminHost() || !isAdminAuthenticated || !document.getElementById('admin-app')) return;
            renderAdminOverview(); renderAdminCatalogTable(); renderAdminOrders(); renderAdminAiLab(); renderAdminSettings();
            if (typeof renderAdminTrash === 'function') renderAdminTrash();
        }
        function refreshAllUI() {
            renderStoreHeaderAndDealerBanner(); renderStoreCategories(); renderStoreCatalog(); updateConfigurator(); renderWizard(); updateCartUI(); updateCompareBar(); syncDynamicCatalogSchema(); renderAdminAll(); safeCreateIcons();
        }

        function handleInitialSeoUrlParams() {
            if (isAdminHost()) return;
            try {
                const params = new URLSearchParams(window.location.search);
                const skuParam = params.get('sku');
                const qParam = params.get('q');
                const catParam = params.get('cat');

                if (catParam && CATEGORIES.includes(catParam) && catParam !== 'Tümü') {
                    storeCategory = catParam;
                    renderStoreCategories();
                    renderStoreCatalog();
                    setTimeout(() => document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' }), 120);
                }
                if (window.location.hash === '#ai-configurator') {
                    toggleSideConfigurator(true);
                }
                if (qParam) {
                    storeSearchQuery = qParam;
                    const d = document.getElementById('desktop-search'), m = document.getElementById('mobile-search');
                    if (d) d.value = qParam;
                    if (m) m.value = qParam;
                    document.getElementById('clear-search-btn')?.classList.remove('hidden');
                    renderStoreCatalog();
                    document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                }
                try {
                    const simNewProds = JSON.parse(localStorage.getItem('ecorp_sim_new_catalog_items_v1') || '[]');
                    if (Array.isArray(simNewProds) && simNewProds.length > 0) {
                        let addedAnyNew = false;
                        simNewProds.forEach(np => {
                            if (!np || !np.sku) return;
                            const exists = db.inventory.some(p => String(p.sku || '').toUpperCase() === String(np.sku).toUpperCase());
                            if (!exists) {
                                const resolvedCat = HARDWARE_GROUP_ORDER.includes(np.category)
                                    ? np.category
                                    : classifyProductByPrompt(np, db.settings.categoryPrompt);
                                db.inventory.unshift({
                                    id: np.id || (Date.now() + Math.floor(Math.random() * 9999)),
                                    sku: String(np.sku).toUpperCase(),
                                    brand: np.brand || 'Cisco',
                                    category: resolvedCat,
                                    title: np.title || np.sku,
                                    spec: np.spec || 'Cisco Simülatör · Yeni Ürün / Proje Tedarik',
                                    ports: np.ports || np.spec || resolvedCat,
                                    compatible: np.compatible || 'Cisco Resmi Uyumlu',
                                    listPriceUSD: Number(np.listPriceUSD) || Math.round((Number(np.priceUSD) || 250) * 1.35),
                                    priceUSD: Math.max(1, Number(np.priceUSD) || 250),
                                    stock: Math.max(0, Number(np.stock) || 0),
                                    imageUrl: np.imageUrl || '',
                                    configOptions: [],
                                    active: true,
                                    icon: getCategoryIcon(resolvedCat),
                                    tags: [resolvedCat, np.brand || 'Cisco', 'Proje Tedarik']
                                });
                                addedAnyNew = true;
                            }
                        });
                        if (addedAnyNew) _localSaveStateOrig();
                    }

                    const extCart = JSON.parse(localStorage.getItem('ecorp_shared_cart_v1') || '[]');
                    const fromOpenCart = params.get('openCart') === '1';
                    if (Array.isArray(extCart) && extCart.length > 0 && (cart.length === 0 || fromOpenCart)) {
                        if (fromOpenCart) cart = [];
                        extCart.forEach(ec => {
                            const prod = db.inventory.find(p => String(p.sku || '').toUpperCase() === String(ec.sku || '').toUpperCase() || p.id === ec.id);
                            const q = Math.max(1, Number(ec.qty) || 1);
                            if (prod) addToCart(prod.id, q, true, true);
                            else if (ec.sku) cart.push({ id: ec.id || ('sim-' + ec.sku), sku: ec.sku, title: ec.title || ec.sku, listUSD: Number(ec.listUSD) || 0, qty: q });
                        });
                        updateCartUI();
                    }
                } catch (e) {}
                if (params.get('openCart') === '1') {
                    setTimeout(() => toggleCart(true), 150);
                }
                if (skuParam) {
                    const targetProd = db.inventory.find(p => p.active && p.sku.toLowerCase() === skuParam.trim().toLowerCase());
                    if (targetProd) openStoreProductModal(targetProd.id);
                }
            } catch (e) {}
        }

        function initHostSecurityRouting() {
            const curHost = (window.location.hostname || '').toLowerCase();
            if (LEGACY_TEST_PANEL_HOSTS.includes(curHost) && isPanelRoutePath()) {
                window.location.replace('https://e-corptech.com/panel' + (window.location.search || ''));
                return;
            }
            if (!isAdminHost()) {
                document.documentElement.classList.remove('is-panel-route', 'panel-authenticated', 'panel-preview-store');
                ['admin-gateway', 'admin-app', 'admin-floating-bar', 'admin-unsaved-dock', 'admin-product-modal', 'image-studio-modal', 'order-revise-modal', 'bulk-import-modal', 'manual-order-modal', 'admin-dealer-edit-modal', 'notif-overlay', 'notif-drawer'].forEach(id => {
                    const el = document.getElementById(id);
                    if (el) el.remove();
                });
                if (isPanelRoutePath()) {
                    window.location.replace('/');
                }
                return;
            }
            document.documentElement.classList.add('is-panel-route');

            if (window.location.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(window.location.hostname)) {
                window.location.replace('https://' + window.location.host + window.location.pathname + window.location.search);
                return;
            }
            document.title = 'e-corptech | Yönetim Komuta Merkezi';
            const robotsMeta = document.querySelector('meta[name="robots"]');
            if (robotsMeta) robotsMeta.setAttribute('content', 'noindex, nofollow, noarchive, nosnippet');
            const gbotMeta = document.querySelector('meta[name="googlebot"]');
            if (gbotMeta) gbotMeta.setAttribute('content', 'noindex, nofollow, noarchive, nosnippet');

            ['mousedown', 'keydown', 'touchstart'].forEach(evt => {
                window.addEventListener(evt, touchAdminSession, { passive: true });
            });
            setInterval(() => {
                if (isAdminAuthenticated && !isAdminSessionValid()) {
                    logoutAdmin('30 dakika hareketsizlik nedeniyle oturum otomatik sonlandırıldı.');
                }
            }, 30000);

            if (isAdminSessionValid()) {
                isAdminAuthenticated = true;
                switchAppMode('admin');
            } else {
                document.getElementById('storefront-app')?.classList.add('hidden');
                const gw = document.getElementById('admin-gateway');
                if (gw) { gw.classList.remove('hidden'); gw.classList.add('flex'); }
            }
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
                e.preventDefault();
                const target = (isAdminHost() && appMode === 'admin') ? document.getElementById('global-admin-search') : document.getElementById('desktop-search');
                if (target) target.focus();
            }
        });


        function toggleWhatsappWidget(forceState) {
            const pop = document.getElementById('ecorp-wa-popup');
            if (!pop) return;
            const willOpen = typeof forceState === 'boolean' ? forceState : pop.classList.contains('hidden');
            pop.classList.toggle('hidden', !willOpen);
            const telEl = document.getElementById('ecorp-wa-tel-link');
            const mailEl = document.getElementById('ecorp-wa-mail-link');
            const activeWa = normalizeWhatsappPhone(db?.settings?.salesWhatsapp || '905531767427');
            const activeMail = (db?.settings?.salesEmail || 'Cinar.solutions@gmail.com').trim();
            if (telEl) {
                telEl.href = 'tel:+' + activeWa;
                telEl.innerHTML = `<i data-lucide="phone" class="w-3 h-3"></i> +${activeWa}`;
            }
            if (mailEl) {
                mailEl.href = 'mailto:' + activeMail;
                mailEl.textContent = activeMail;
            }
            safeCreateIcons();
        }

        function setWhatsappQuickTopic(msg) {
            const box = document.getElementById('ecorp-wa-message');
            if (box) {
                box.value = msg;
                box.focus();
            }
        }

        function launchWhatsappWidgetChat() {
            const msg = (document.getElementById('ecorp-wa-message')?.value || '').trim() || 'Merhaba, e-corptech B2B portalı üzerinden bilgi almak istiyorum.';
            const url = buildWhatsappUrl(msg);
            window.open(url, '_blank', 'noopener');
            toggleWhatsappWidget(false);
        }

        // =====================================================================
        // PANEL YÖNETİCİ & B2B BAYİ KİMLİK, ŞİFRE VE BİLGİ YÖNETİMİ MODÜLÜ
        // =====================================================================
        const DEALER_HASH_SALT = 'ecorptech-b2b-dealer-salt-2026-v1';

        async function hashDealerPassword(plain) {
            const raw = DEALER_HASH_SALT + '::' + String(plain || '');
            if (window.crypto && window.crypto.subtle) {
                const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
                return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
            }
            let h1 = 0xdeadbeef ^ raw.length, h2 = 0x41c6ce57 ^ raw.length;
            for (let i = 0; i < raw.length; i++) {
                const ch = raw.charCodeAt(i);
                h1 = Math.imul(h1 ^ ch, 2654435761);
                h2 = Math.imul(h2 ^ ch, 1597334677);
            }
            h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
            h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
            return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
        }

        async function verifyDealerPassword(dealer, plainInput) {
            if (!dealer) return false;
            if (dealer.passHash) {
                const candidate = await hashDealerPassword(plainInput);
                return timingSafeEqualHex(candidate, dealer.passHash);
            }
            return dealer.pass === plainInput;
        }

        function ensureAccountSchemaDefaults() {
            if (!db.settings.adminAccount) {
                db.settings.adminAccount = {
                    displayName: 'Sistem Yöneticisi',
                    roleTitle: 'Tam Yetkili Komuta',
                    companyLegal: 'E-CORPTECH TEKNOLOJİ VE BİLİŞİM A.Ş.',
                    companyTax: 'Maslak V.D. 3240918273',
                    companyAddress: 'Maslak Teknoloji Kampüsü, Sarıyer / İstanbul',
                    userDigest: ADMIN_USER_DIGEST,
                    passDigest: ADMIN_PASS_DIGEST
                };
            }
            if (db.settings.showDemoQuickLogin === undefined) {
                db.settings.showDemoQuickLogin = true;
            }
            if (Array.isArray(db.dealers)) {
                db.dealers.forEach(d => {
                    if (d.active === undefined) d.active = true;
                    if (d.email === undefined) d.email = '';
                    if (d.phone === undefined) d.phone = '';
                    if (d.address === undefined) d.address = '';
                });
            }
        }

        function syncDemoQuickLoginBox() {
            ensureAccountSchemaDefaults();
            const qBox = document.getElementById('dealer-demo-quickbox');
            if (qBox) qBox.classList.toggle('hidden', db.settings.showDemoQuickLogin === false);
        }

        function toggleDemoQuickLoginSetting(checked) {
            ensureAccountSchemaDefaults();
            db.settings.showDemoQuickLogin = Boolean(checked);
            saveState();
            syncDemoQuickLoginBox();
            showToast(checked ? 'Demo hızlı giriş kutusu aktif edildi.' : 'Demo hızlı giriş kutusu gizlendi.');
        }

        const _origOpenAuthModal = openAuthModal;
        openAuthModal = function () {
            syncDemoQuickLoginBox();
            _origOpenAuthModal();
        };

        quickLoginDealer = function (keyOrId) {
            ensureAccountSchemaDefaults();
            const d = db.dealers.find(x => x.id === keyOrId || x.username === keyOrId);
            if (!d) {
                showToast('Demo bayi hesabı bulunamadı.');
                return;
            }
            if (d.active === false) {
                showToast('Bu bayi hesabı yönetici tarafından pasife alınmıştır.');
                return;
            }
            activeDealerId = d.id;
            sessionStorage.setItem('ecorp_dealer_id', d.id);
            syncCartCompanyWithDealer();
            closeAuthModal();
            refreshAllUI();
            const tier = getTierInfo(d.tier);
            showToast(`${d.company} (${tier.label} · %${tier.pct}) olarak giriş yapıldı.`);
        };

        submitDealerLogin = async function (e) {
            e.preventDefault();
            ensureAccountSchemaDefaults();
            const u = document.getElementById('dl-user').value.trim().toLowerCase();
            const p = document.getElementById('dl-pass').value;
            const errBox = document.getElementById('dl-error');
            const found = db.dealers.find(d => d.username.toLowerCase() === u || (d.email && d.email.toLowerCase() === u));
            if (!found || found.active === false) {
                errBox.textContent = found && found.active === false
                    ? 'Bu bayi hesabı pasif durumdadır. Lütfen kurumsal satış masamızla iletişime geçin.'
                    : 'Bayi kullanıcı adı veya parola hatalı.';
                errBox.classList.remove('hidden');
                return;
            }
            const valid = await verifyDealerPassword(found, p);
            if (!valid) {
                errBox.textContent = 'Bayi kullanıcı adı veya parola hatalı.';
                errBox.classList.remove('hidden');
                return;
            }
            if (!found.passHash && found.pass) {
                found.passHash = await hashDealerPassword(p);
                delete found.pass;
                saveState();
            }
            errBox.classList.add('hidden');
            document.getElementById('dl-pass').value = '';
            activeDealerId = found.id;
            sessionStorage.setItem('ecorp_dealer_id', found.id);
            syncCartCompanyWithDealer();
            closeAuthModal();
            refreshAllUI();
            showToast(`${found.company} oturumu güvenli şekilde açıldı.`);
        };

        submitDealerRegister = async function (e) {
            e.preventDefault();
            ensureAccountSchemaDefaults();
            const desiredUser = document.getElementById('dr-user').value.trim().toLowerCase();
            if (desiredUser.length < 3) {
                showToast('Kullanıcı adı en az 3 karakter olmalıdır.');
                return;
            }
            if (db.dealers.some(d => d.username.toLowerCase() === desiredUser)) {
                showToast('Bu kullanıcı adı zaten kayıtlı. Lütfen farklı bir kullanıcı adı seçin.');
                return;
            }
            const rawPass = document.getElementById('dr-pass').value;
            if (rawPass.length < 6) {
                showToast('Parola en az 6 karakter olmalıdır.');
                return;
            }
            const passHash = await hashDealerPassword(rawPass);
            const newDealer = {
                id: 'd' + Date.now(),
                username: desiredUser,
                passHash,
                company: document.getElementById('dr-company').value.trim(),
                vkn: document.getElementById('dr-vkn').value.trim(),
                contact: document.getElementById('dr-contact').value.trim(),
                email: (document.getElementById('dr-email')?.value || '').trim(),
                phone: (document.getElementById('dr-phone')?.value || '').trim(),
                address: '',
                tier: 'standard',
                active: true
            };
            db.dealers.unshift(newDealer);
            db.notifications.unshift({
                id: Date.now(),
                icon: 'building-2',
                color: 'text-emerald-400',
                title: `Yeni B2B Bayi Başvurusu: ${newDealer.company}`,
                desc: `${newDealer.vkn} · Yetkili: ${newDealer.contact}`,
                time: 'Az önce',
                tab: 'settings'
            });
            activeDealerId = newDealer.id;
            sessionStorage.setItem('ecorp_dealer_id', newDealer.id);
            saveState();
            syncCartCompanyWithDealer();
            closeAuthModal();
            showToast(`${newDealer.company} bayi kaydı oluşturuldu.`);
            notifyDealerRegistrationChannels(newDealer, false);
        };

        // --- BAYİ SELF-SERVİS HESAP, CARİ BİLGİ & ŞİFRE GÜNCELLEME ---
        function splitLegacyVknParts(d) {
            if (d?.taxOffice && d?.taxNumber) return { taxOffice: d.taxOffice, taxNumber: d.taxNumber };
            const raw = String(d?.vkn || '').trim();
            const numM = raw.match(/(\d{10,11})/);
            const taxNumber = d?.taxNumber || (numM ? numM[1] : '');
            let taxOffice = d?.taxOffice || raw.replace(taxNumber, '').replace(/[\/·|-]+/g, ' ').replace(/V\.?D\.?/gi, '').trim();
            if (!taxOffice && raw && !taxNumber) taxOffice = raw;
            return { taxOffice, taxNumber };
        }

        function formatCombinedVkn(taxOffice, taxNumber, fallback = '') {
            const off = String(taxOffice || '').trim();
            const num = String(taxNumber || '').replace(/\s+/g, '');
            if (off && num) return `${off}${/v\.?d\.?|vergi/i.test(off) ? '' : ' V.D.'} / ${num}`;
            return off || num || fallback;
        }

        function formatDealerConsentsBadgesHtml(d) {
            const c = d?.consents;
            if (!c) return '';
            const chs = [];
            if (c.email) chs.push('Mail');
            if (c.phone) chs.push('Tel/SMS');
            if (c.whatsapp) chs.push('WhatsApp');
            const mktTxt = chs.length ? `İleti İzni: ${chs.join(', ')}` : 'Ticari İleti: Yok';
            return `<div class="flex flex-wrap items-center gap-1.5 mt-1 font-mono text-[10px]">
                <span class="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 font-bold">KVKK &amp; Sözleşme ✓</span>
                <span class="px-1.5 py-0.5 rounded ${chs.length ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold' : 'bg-slate-200 dark:bg-cyber-800 text-slate-500'}">${mktTxt}</span>
            </div>`;
        }

        function openDealerProfileModal() {
            ensureAccountSchemaDefaults();
            const d = getActiveDealer();
            if (!d) { openAuthModal('dealer'); return; }
            const tier = getTierInfo(d.tier);
            const parts = splitLegacyVknParts(d);
            document.getElementById('dp-tier-label').textContent = `${tier.label} · %${tier.pct} Net Partner İskontosu`;
            document.getElementById('dp-company').value = d.company || '';
            if (document.getElementById('dp-tax-office')) document.getElementById('dp-tax-office').value = parts.taxOffice;
            if (document.getElementById('dp-tax-number')) document.getElementById('dp-tax-number').value = parts.taxNumber;
            document.getElementById('dp-vkn').value = formatCombinedVkn(parts.taxOffice, parts.taxNumber, d.vkn || '');
            document.getElementById('dp-contact').value = d.contact || '';
            document.getElementById('dp-email').value = d.email || '';
            document.getElementById('dp-phone').value = d.phone || '';
            document.getElementById('dp-address').value = d.address || '';
            document.getElementById('dp-username').value = d.username || '';
            document.getElementById('dp-cur-pass').value = '';
            document.getElementById('dp-new-pass').value = '';
            document.getElementById('dp-new-pass2').value = '';
            const fb = document.getElementById('dp-feedback');
            if (fb) fb.classList.add('hidden');
            const m = document.getElementById('dealer-profile-modal');
            if (!m) return;
            m.classList.remove('hidden'); m.classList.add('flex');
            safeCreateIcons();
        }

        function closeDealerProfileModal() {
            const m = document.getElementById('dealer-profile-modal');
            if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
        }

        async function submitDealerSelfProfileUpdate(e) {
            e.preventDefault();
            ensureAccountSchemaDefaults();
            const d = getActiveDealer();
            if (!d) return;
            const fb = document.getElementById('dp-feedback');
            const showFb = (msg, ok) => {
                if (!fb) return;
                fb.textContent = msg;
                fb.className = `p-3 rounded-xl font-semibold text-xs ${ok ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-500' : 'bg-rose-500/15 border border-rose-500/30 text-rose-500'}`;
                fb.classList.remove('hidden');
            };

            const newUsername = document.getElementById('dp-username').value.trim().toLowerCase();
            const curPass = document.getElementById('dp-cur-pass').value;
            const newPass = document.getElementById('dp-new-pass').value;
            const newPass2 = document.getElementById('dp-new-pass2').value;

            if (newUsername.length < 3) {
                showFb('Kullanıcı adı en az 3 karakter olmalıdır.', false);
                return;
            }
            if (db.dealers.some(x => x.id !== d.id && x.username.toLowerCase() === newUsername)) {
                showFb('Bu kullanıcı adı başka bir kurumsal bayi tarafından kullanılıyor.', false);
                return;
            }

            const usernameChanged = newUsername !== d.username.toLowerCase();
            if (usernameChanged || newPass) {
                if (!curPass) {
                    showFb('Kullanıcı adı veya parola değişikliği için mevcut şifrenizi girmelisiniz.', false);
                    return;
                }
                const passOk = await verifyDealerPassword(d, curPass);
                if (!passOk) {
                    showFb('Mevcut şifreniz doğrulanamadı.', false);
                    return;
                }
                if (newPass) {
                    if (newPass.length < 6) {
                        showFb('Yeni şifre en az 6 karakter olmalıdır.', false);
                        return;
                    }
                    if (newPass !== newPass2) {
                        showFb('Yeni şifre ile şifre tekrarı eşleşmiyor.', false);
                        return;
                    }
                    d.passHash = await hashDealerPassword(newPass);
                    delete d.pass;
                }
                d.username = newUsername;
            }

            const dpOff = (document.getElementById('dp-tax-office')?.value || '').trim();
            const dpNum = (document.getElementById('dp-tax-number')?.value || '').replace(/\D+/g, '');
            d.company = document.getElementById('dp-company').value.trim();
            d.taxOffice = dpOff;
            d.taxNumber = dpNum;
            d.vkn = formatCombinedVkn(dpOff, dpNum, document.getElementById('dp-vkn').value.trim());
            d.contact = document.getElementById('dp-contact').value.trim();
            d.email = document.getElementById('dp-email').value.trim();
            d.phone = document.getElementById('dp-phone').value.trim();
            d.address = document.getElementById('dp-address').value.trim();

            saveState();
            syncCartCompanyWithDealer();
            showToast('Bayi hesap, cari ve giriş bilgileriniz güncellendi.');
            closeDealerProfileModal();
        }

        // --- ADMİN PANELİ YÖNETİCİ PROFİLİ, KURUMSAL KİMLİK & PBKDF2 ŞİFRE DEĞİŞTİRME ---
        function openAdminProfileSettingsSection() {
            switchAdminTab('settings');
            setTimeout(() => {
                document.getElementById('adm-account-settings-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 80);
        }

        function toggleAdminCredsPassVisibility() {
            ['adm-chg-cur-pass', 'adm-chg-new-pass', 'adm-chg-new-pass2'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.type = el.type === 'password' ? 'text' : 'password';
            });
        }

        function syncAdminAccountUI() {
            ensureAccountSchemaDefaults();
            const adm = db.settings.adminAccount;
            const setValIfIdle = (id, val) => {
                const el = document.getElementById(id);
                if (el && document.activeElement !== el) el.value = val || '';
            };
            setValIfIdle('set-adm-display', adm.displayName);
            setValIfIdle('set-adm-role', adm.roleTitle);
            setValIfIdle('set-comp-legal', adm.companyLegal);
            setValIfIdle('set-comp-tax', adm.companyTax);
            setValIfIdle('set-comp-addr', adm.companyAddress);

            const demoChk = document.getElementById('set-show-demo-quicklogin');
            if (demoChk) demoChk.checked = db.settings.showDemoQuickLogin !== false;

            const sbUser = document.getElementById('adm-sidebar-user-label');
            const sbRole = document.getElementById('adm-sidebar-role-label');
            const sbAvatar = document.getElementById('adm-sidebar-avatar');
            if (sbUser) sbUser.textContent = adm.displayName || 'Sistem Yöneticisi';
            if (sbRole) sbRole.textContent = adm.roleTitle || 'Tam Yetkili Komuta';
            if (sbAvatar) {
                const parts = String(adm.displayName || 'AD').trim().split(/\s+/);
                sbAvatar.textContent = (parts[0]?.[0] || 'A').toUpperCase() + (parts[1]?.[0] || (parts[0]?.[1] || 'D')).toUpperCase();
            }
        }

        function saveAdminProfileInfo() {
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            ensureAccountSchemaDefaults();
            const adm = db.settings.adminAccount;
            adm.displayName = document.getElementById('set-adm-display')?.value.trim() || adm.displayName;
            adm.roleTitle = document.getElementById('set-adm-role')?.value.trim() || adm.roleTitle;
            adm.companyLegal = document.getElementById('set-comp-legal')?.value.trim() || adm.companyLegal;
            adm.companyTax = document.getElementById('set-comp-tax')?.value.trim() || adm.companyTax;
            adm.companyAddress = document.getElementById('set-comp-addr')?.value.trim() || adm.companyAddress;
            saveState();
            syncAdminAccountUI();
            showToast('Panel yönetici profili ve proforma resmi firma bilgileri kaydedildi.');
        }

        async function changeAdminCredentials(e) {
            e.preventDefault();
            if (!isAdminSessionValid()) { logoutAdmin('Güvenlik oturumu sona erdi.'); return; }
            ensureAccountSchemaDefaults();

            const fb = document.getElementById('adm-chg-feedback');
            const showFb = (msg, ok) => {
                if (!fb) return;
                fb.textContent = msg;
                fb.className = `p-2.5 rounded-xl font-semibold text-xs ${ok ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-500' : 'bg-rose-500/15 border border-rose-500/30 text-rose-500'}`;
                fb.classList.remove('hidden');
            };

            const curPass = document.getElementById('adm-chg-cur-pass').value;
            const newUser = document.getElementById('adm-chg-new-user').value.trim();
            const newPass = document.getElementById('adm-chg-new-pass').value;
            const newPass2 = document.getElementById('adm-chg-new-pass2').value;

            if (!newUser && !newPass) {
                showFb('Güncellemek için yeni bir yönetici kullanıcı adı veya yeni bir parola girin.', false);
                return;
            }
            if (newUser && newUser.length < 3) {
                showFb('Yeni yönetici kullanıcı adı en az 3 karakter olmalıdır.', false);
                return;
            }
            if (newPass) {
                if (newPass.length < 8) {
                    showFb('Yeni yönetici parolası en az 8 karakter olmalıdır.', false);
                    return;
                }
                if (newPass !== newPass2) {
                    showFb('Yeni yönetici parolası ile parola tekrarı eşleşmiyor.', false);
                    return;
                }
            }

            const curPassHash = await derivePbkdf2Hex(curPass);
            const activePassDigest = db.settings.adminAccount.passDigest || ADMIN_PASS_DIGEST;
            if (!timingSafeEqualHex(curPassHash, activePassDigest)) {
                showFb('Mevcut yönetici parolası hatalı! Lütfen mevcut parolanızı kontrol edin.', false);
                return;
            }

            if (newUser) {
                db.settings.adminAccount.userDigest = await derivePbkdf2Hex(newUser);
            }
            if (newPass) {
                db.settings.adminAccount.passDigest = await derivePbkdf2Hex(newPass);
            }
            db.settings.adminAccount.updatedAt = new Date().toISOString();
            saveState();

            document.getElementById('adm-chg-cur-pass').value = '';
            document.getElementById('adm-chg-new-user').value = '';
            document.getElementById('adm-chg-new-pass').value = '';
            document.getElementById('adm-chg-new-pass2').value = '';
            showFb('Yönetici giriş bilgileriniz PBKDF2-SHA256 ile güvenli şekilde güncellendi.', true);
            showToast('Panel yönetici kullanıcı adı / şifresi güncellendi.');
        }

        // --- ADMİN PANELİ BAYİ EKLE / DÜZENLE / ŞİFRE SIFIRLA ---
        const _origRenderAdminSettings = renderAdminSettings;
        renderAdminSettings = function () {
            ensureAccountSchemaDefaults();
            _origRenderAdminSettings();
            syncAdminAccountUI();
            syncDemoQuickLoginBox();
            const listEl = document.getElementById('adm-dealers-list');
            if (listEl) {
                listEl.innerHTML = db.dealers.map(d => `
                    <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-cyber-950 border ${d.active === false ? 'border-rose-500/40 opacity-75' : 'border-slate-200 dark:border-cyber-800'} flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-2">
                                <span class="font-bold truncate text-slate-900 dark:text-white">${escapeAttr(d.company)}</span>
                                ${d.active === false ? '<span class="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 font-mono text-[9px] font-bold">PASİF</span>' : ''}
                            </div>
                            <div class="font-mono text-[10px] text-slate-500 truncate mt-0.5">
                                Kullanıcı: <strong class="text-cyan-600 dark:text-cyan-400">${escapeAttr(d.username)}</strong> · ${escapeAttr(d.vkn)} · Yetkili: ${escapeAttr(d.contact || '—')}
                            </div>
                            ${(d.email || d.phone) ? `<div class="font-mono text-[10px] text-slate-400 truncate mt-0.5">${escapeAttr(d.email || '')}${d.email && d.phone ? ' · ' : ''}${escapeAttr(d.phone || '')}</div>` : ''}${formatDealerConsentsBadgesHtml(d)}
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button type="button" onclick="openAdminDealerEditModal('${escapeAttr(d.id)}')" title="Bayi Bilgilerini, Kullanıcı Adını & Şifresini Düzenle" class="px-2.5 py-1.5 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 font-bold transition-colors flex items-center gap-1">
                                <i data-lucide="pencil" class="w-3.5 h-3.5"></i> Düzenle
                            </button>
                            <button type="button" onclick="notifyDealerRegistrationChannelsById('${escapeAttr(d.id)}')" title="WhatsApp / E-posta İlet" class="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500 hover:text-slate-950 transition-colors">
                                <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
                            </button>
                            <select onchange="changeDealerTier('${escapeAttr(d.id)}', this.value)" aria-label="Bayi Kademesi" class="px-2.5 py-1.5 rounded-xl bg-white dark:bg-cyber-900 border border-slate-200 dark:border-cyber-700 font-bold text-xs">
                                <option value="standard" ${d.tier === 'standard' ? 'selected' : ''}>Standart</option>
                                <option value="gold" ${d.tier === 'gold' ? 'selected' : ''}>Gold</option>
                                <option value="integrator" ${d.tier === 'integrator' ? 'selected' : ''}>Entegratör</option>
                            </select>
                        </div>
                    </div>
                `).join('');
                safeCreateIcons();
            }
        };

        function openAdminDealerEditModal(dealerId) {
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            ensureAccountSchemaDefaults();
            const isEdit = Boolean(dealerId);
            const d = isEdit ? db.dealers.find(x => x.id === dealerId) : null;
            document.getElementById('adm-dl-modal-title').textContent = isEdit ? `Bayi Düzenle: ${d?.company || ''}` : 'Yeni Kurumsal B2B Bayi Ekle';
            document.getElementById('adm-dl-id').value = d ? d.id : '';
            const admTax = d ? splitLegacyVknParts(d) : { taxOffice: '', taxNumber: '' };
            document.getElementById('adm-dl-company').value = d ? d.company : '';
            if (document.getElementById('adm-dl-tax-office')) document.getElementById('adm-dl-tax-office').value = admTax.taxOffice;
            if (document.getElementById('adm-dl-tax-number')) document.getElementById('adm-dl-tax-number').value = admTax.taxNumber;
            document.getElementById('adm-dl-vkn').value = d ? d.vkn : '';
            document.getElementById('adm-dl-contact').value = d ? d.contact : '';
            document.getElementById('adm-dl-email').value = d ? (d.email || '') : '';
            document.getElementById('adm-dl-phone').value = d ? (d.phone || '') : '';
            document.getElementById('adm-dl-address').value = d ? (d.address || '') : '';
            document.getElementById('adm-dl-tier').value = d ? d.tier : 'standard';
            document.getElementById('adm-dl-active').value = d && d.active === false ? 'false' : 'true';
            document.getElementById('adm-dl-user').value = d ? d.username : '';
            const passInput = document.getElementById('adm-dl-pass');
            passInput.value = '';
            passInput.required = !isEdit;
            passInput.placeholder = isEdit ? 'Değiştirmemek için boş bırakın' : 'İlk giriş parolası (en az 6 karakter)';
            document.getElementById('adm-dl-delete-btn').classList.toggle('hidden', !isEdit);

            const m = document.getElementById('admin-dealer-edit-modal');
            if (!m) return;
            m.classList.remove('hidden'); m.classList.add('flex');
            safeCreateIcons();
        }

        function closeAdminDealerEditModal() {
            const m = document.getElementById('admin-dealer-edit-modal');
            if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
        }

        async function saveAdminDealerForm(e) {
            e.preventDefault();
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            ensureAccountSchemaDefaults();

            const id = document.getElementById('adm-dl-id').value;
            const username = document.getElementById('adm-dl-user').value.trim().toLowerCase();
            const rawPass = document.getElementById('adm-dl-pass').value;

            if (username.length < 3) {
                showToast('Bayi kullanıcı adı en az 3 karakter olmalıdır.');
                return;
            }
            if (db.dealers.some(x => x.id !== id && x.username.toLowerCase() === username)) {
                showToast('Bu kullanıcı adı başka bir bayide tanımlı!');
                return;
            }

            if (id) {
                const d = db.dealers.find(x => x.id === id);
                if (!d) return;
                if (rawPass && rawPass.length < 6) {
                    showToast('Yeni bayi parolası en az 6 karakter olmalıdır.');
                    return;
                }
                const aOff = (document.getElementById('adm-dl-tax-office')?.value || '').trim();
                const aNum = (document.getElementById('adm-dl-tax-number')?.value || '').replace(/\D+/g, '');
                d.company = document.getElementById('adm-dl-company').value.trim();
                d.taxOffice = aOff;
                d.taxNumber = aNum;
                d.vkn = formatCombinedVkn(aOff, aNum);
                d.contact = document.getElementById('adm-dl-contact').value.trim();
                d.email = document.getElementById('adm-dl-email').value.trim();
                d.phone = document.getElementById('adm-dl-phone').value.trim();
                d.address = document.getElementById('adm-dl-address').value.trim();
                d.tier = document.getElementById('adm-dl-tier').value;
                d.active = document.getElementById('adm-dl-active').value === 'true';
                d.username = username;
                if (rawPass) {
                    d.passHash = await hashDealerPassword(rawPass);
                    delete d.pass;
                }
                if (!d.active && activeDealerId === d.id) {
                    activeDealerId = null;
                    sessionStorage.removeItem('ecorp_dealer_id');
                }
                showToast(`${d.company} bilgileri güncellendi.`);
            } else {
                if (!rawPass || rawPass.length < 6) {
                    showToast('Yeni bayi için en az 6 karakterli bir parola girin.');
                    return;
                }
                const passHash = await hashDealerPassword(rawPass);
                db.dealers.unshift({
                    id: 'd' + Date.now(),
                    username,
                    passHash,
                    company: document.getElementById('adm-dl-company').value.trim(),
                    taxOffice: (document.getElementById('adm-dl-tax-office')?.value || '').trim(),
                    taxNumber: (document.getElementById('adm-dl-tax-number')?.value || '').replace(/\D+/g, ''),
                    vkn: formatCombinedVkn(document.getElementById('adm-dl-tax-office')?.value, document.getElementById('adm-dl-tax-number')?.value),
                    contact: document.getElementById('adm-dl-contact').value.trim(),
                    email: document.getElementById('adm-dl-email').value.trim(),
                    phone: document.getElementById('adm-dl-phone').value.trim(),
                    address: document.getElementById('adm-dl-address').value.trim(),
                    tier: document.getElementById('adm-dl-tier').value,
                    active: document.getElementById('adm-dl-active').value === 'true'
                });
                showToast('Yeni B2B bayi hesabı oluşturuldu.');
            }
            saveState();
            closeAdminDealerEditModal();
        }

        function deleteAdminDealer() {
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            const id = document.getElementById('adm-dl-id').value;
            if (!id) return;
            const d = db.dealers.find(x => x.id === id);
            if (!d) return;
            if (!confirm(`${d.company} bayi kaydını silmek istediğinize emin misiniz?`)) return;
            db.dealers = db.dealers.filter(x => x.id !== id);
            if (activeDealerId === id) {
                activeDealerId = null;
                sessionStorage.removeItem('ecorp_dealer_id');
            }
            saveState();
            closeAdminDealerEditModal();
            showToast('Bayi kaydı silindi.');
        }

        // =====================================================================
        // CLOUDFLARE D1 + PAGES FUNCTIONS CANLI BULUT SENKRONİZASYON MOTORU
        // =====================================================================
        const CLOUD_ADMIN_TOKEN_KEY = 'ecorp_cloud_adm_tok_v1';
        const CLOUD_DEALER_TOKEN_KEY = 'ecorp_cloud_dlr_tok_v1';
        const GUEST_ORDERS_SESSION_KEY = 'ecorp_guest_orders_v1';
        const CLOUD_POLL_INTERVAL_MS = 15000;

        let cloudD1 = { checked: false, d1Bound: false, syncing: false, version: 0, role: 'guest', lastSyncAt: 0 };
        let _suppressCloudPush = false;
        let _cloudPushTimer = null;
        let _cloudPollTimer = null;

        function getCloudAdminToken() { try { return sessionStorage.getItem(CLOUD_ADMIN_TOKEN_KEY) || ''; } catch (e) { return ''; } }
        function setCloudAdminToken(tok) { try { if (tok) sessionStorage.setItem(CLOUD_ADMIN_TOKEN_KEY, tok); else sessionStorage.removeItem(CLOUD_ADMIN_TOKEN_KEY); } catch (e) {} }
        function getCloudDealerToken() { try { return sessionStorage.getItem(CLOUD_DEALER_TOKEN_KEY) || ''; } catch (e) { return ''; } }
        function setCloudDealerToken(tok) { try { if (tok) sessionStorage.setItem(CLOUD_DEALER_TOKEN_KEY, tok); else sessionStorage.removeItem(CLOUD_DEALER_TOKEN_KEY); } catch (e) {} }
        function getGuestSessionOrders() { try { return JSON.parse(sessionStorage.getItem(GUEST_ORDERS_SESSION_KEY) || '[]'); } catch (e) { return []; } }
        function rememberGuestSessionOrder(ord) {
            if (!ord || !ord.id) return;
            try {
                const list = getGuestSessionOrders().filter(x => x.id !== ord.id);
                list.unshift(ord);
                sessionStorage.setItem(GUEST_ORDERS_SESSION_KEY, JSON.stringify(list.slice(0, 20)));
            } catch (e) {}
        }

        async function cloudApiFetch(path, method = 'GET', bodyObj = null, timeoutMs = 8000) {
            if (window.location.protocol === 'file:') return { ok: false, d1Bound: false, offlineFile: true };
            const headers = { 'Accept': 'application/json' };
            const admTok = getCloudAdminToken(), dlrTok = getCloudDealerToken();
            if (admTok) headers['X-Admin-Token'] = admTok;
            if (dlrTok) headers['X-Dealer-Token'] = dlrTok;
            if (bodyObj !== null) headers['Content-Type'] = 'application/json';
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), timeoutMs);
            try {
                const res = await fetch(path, { method, headers, body: bodyObj !== null ? JSON.stringify(bodyObj) : undefined, signal: ctrl.signal, cache: 'no-store' });
                clearTimeout(timer);
                if (!(res.headers.get('content-type') || '').includes('application/json')) return { ok: false, d1Bound: false, status: res.status, notJson: true };
                const data = await res.json();
                data._httpStatus = res.status;
                return data;
            } catch (err) {
                clearTimeout(timer);
                return { ok: false, networkError: true, message: String(err?.message || err) };
            }
        }

        function updateCloudD1StatusUI() {
            const pill = document.getElementById('adm-d1-sync-pill');
            const dot = document.getElementById('adm-d1-sync-dot');
            const lbl = document.getElementById('adm-d1-sync-label');
            const setBadge = document.getElementById('settings-d1-badge');
            const setDesc = document.getElementById('settings-d1-desc');

            if (cloudD1.syncing) {
                if (pill) pill.className = 'hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/40 font-mono text-[11px] font-bold text-cyan-600 dark:text-cyan-300 transition-all';
                if (dot) dot.className = 'w-2 h-2 rounded-full bg-cyan-400 animate-ping';
                if (lbl) lbl.textContent = 'D1 Kaydediliyor...';
                if (setBadge) { setBadge.className = 'px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-600 dark:text-cyan-300 font-mono text-[10px] font-bold'; setBadge.textContent = 'D1 SENKRONİZE EDİLİYOR...'; }
                return;
            }
            if (cloudD1.d1Bound) {
                const timeTxt = cloudD1.lastSyncAt ? new Date(cloudD1.lastSyncAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'Canlı';
                if (pill) pill.className = 'hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-300 transition-all';
                if (dot) dot.className = 'w-2 h-2 rounded-full bg-emerald-400';
                if (lbl) lbl.textContent = 'D1 Canlı Bulut';
                if (setBadge) { setBadge.className = 'px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 font-mono text-[10px] font-bold'; setBadge.textContent = `CLOUDFLARE D1 AKTİF · ${timeTxt}`; }
                if (setDesc) setDesc.textContent = `Cloudflare D1 bulut veritabanı aktif (${db.inventory.length} SKU, ${db.dealers.length} Bayi, ${db.orders.length} Sipariş). Yaptığınız tüm değişiklikler tüm cihazlarda anında yayınlanır.`;
            } else {
                if (pill) pill.className = 'hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 font-mono text-[11px] font-bold text-amber-600 dark:text-amber-300 transition-all';
                if (dot) dot.className = 'w-2 h-2 rounded-full bg-amber-400';
                if (lbl) lbl.textContent = 'Yerel Mod (D1 Bağlayın)';
                if (setBadge) { setBadge.className = 'px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-300 font-mono text-[10px] font-bold'; setBadge.textContent = 'YEREL MOD · D1 BAĞLANTISI BEKLENİYOR'; }
                if (setDesc) setDesc.textContent = 'Cloudflare Pages -> Settings -> Bindings menüsünden DB adıyla D1 veritabanınızı bağladığınızda tüm cihazlarda gerçek zamanlı bulut senkronizasyonu otomatik devreye girer.';
            }
        }

        function applyCloudStateToLocal(remoteState, version, role) {
            if (!remoteState || !remoteState.inventory || !remoteState.settings) return;
            _suppressCloudPush = true;
            try {
                const merged = {
                    settings: { ...db.settings, ...remoteState.settings, schemaV9Ready: true },
                    inventory: remoteState.inventory,
                    dealers: Array.isArray(remoteState.dealers) ? remoteState.dealers : [],
                    orders: Array.isArray(remoteState.orders) ? remoteState.orders : [],
                    aiRequests: Array.isArray(remoteState.aiRequests) ? remoteState.aiRequests : [],
                    notifications: Array.isArray(remoteState.notifications) ? remoteState.notifications : [],
                    trash: Array.isArray(remoteState.trash) ? remoteState.trash : (Array.isArray(db.trash) ? db.trash : [])
                };
                if (role === 'guest') {
                    getGuestSessionOrders().forEach(go => { if (!merged.orders.some(x => x.id === go.id)) merged.orders.push(go); });
                }
                db = migrateDatabaseSchema(merged);
                try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch (e) {}
                cloudD1.version = Number(version) || Date.now();
                cloudD1.role = role || 'guest';
                cloudD1.lastSyncAt = Date.now();
                refreshAllUI();
                updateCloudD1StatusUI();
            } finally {
                _suppressCloudPush = false;
            }
        }

        async function pullCloudState(onlyIfChanged = false, manualToast = false) {
            if (cloudD1.syncing || _cloudPushTimer || (typeof hasUnsavedAdminChanges === 'function' && hasUnsavedAdminChanges() && onlyIfChanged && !manualToast)) return false;
            const expectedRole = (isAdminHost() && isAdminAuthenticated && getCloudAdminToken()) ? 'admin' : (activeDealerId && getCloudDealerToken() ? 'dealer' : 'guest');
            const qs = onlyIfChanged && cloudD1.version > 0 ? `?since=${encodeURIComponent(cloudD1.version)}&role=${encodeURIComponent(expectedRole)}` : '';
            const res = await cloudApiFetch(`/api/state${qs}`, 'GET');
            cloudD1.checked = true;

            if (!res || res.networkError || res.notJson || res.offlineFile) {
                updateCloudD1StatusUI();
                if (manualToast) showToast('Bulut API uç noktasına erişilemedi (Yerel mod aktif).');
                return false;
            }
            if (res.d1Bound === false) {
                cloudD1.d1Bound = false;
                updateCloudD1StatusUI();
                if (manualToast) showToast('Cloudflare D1 (DB) henüz bağlanmamış. Pages Settings -> Bindings üzerinden DB bağlayın.');
                return false;
            }
            cloudD1.d1Bound = true;

            if (isAdminHost() && isAdminAuthenticated && (!getCloudAdminToken() || res.role !== 'admin')) {
                setCloudAdminToken('');
                logoutAdmin('Cloudflare D1 bulut yetki anahtarınızı yenilemek için lütfen tekrar giriş yapın.');
                return false;
            }
            if (!isAdminHost() && activeDealerId && getCloudDealerToken() && res.role !== 'dealer') {
                setCloudDealerToken('');
                activeDealerId = null;
                sessionStorage.removeItem('ecorp_dealer_id');
            }
            if (res.ok && !res.unchanged && res.state) {
                applyCloudStateToLocal(res.state, res.version, res.role);
                if (manualToast) showToast('Cloudflare D1 bulut veritabanından en güncel veriler çekildi.');
            } else {
                cloudD1.lastSyncAt = Date.now();
                updateCloudD1StatusUI();
                if (manualToast) showToast('Verileriniz Cloudflare D1 bulut veritabanı ile zaten güncel.');
            }
            return true;
        }

        async function pushAdminStateToD1Now(manualCommit = false) {
            // Otomatik arka plan çağrılarını (manualCommit === false) beklemeye al: kullanıcı "Değişiklikleri Kaydet" tuşuna basana kadar D1'e yazma!
            if (!manualCommit && isAdminHost() && isAdminAuthenticated) {
                if (typeof updateAdminHistoryAndSaveUI === 'function') updateAdminHistoryAndSaveUI();
                return false;
            }
            if (!cloudD1.d1Bound || !getCloudAdminToken() || !isAdminSessionValid()) {
                if (manualCommit && !cloudD1.d1Bound) showToast('Yerel tarayıcı belleğine kaydedildi (Cloudflare D1 bağlı değil).');
                return false;
            }
            cloudD1.syncing = true;
            updateCloudD1StatusUI();
            const res = await cloudApiFetch('/api/admin/state', 'PUT', { state: db }, 18000);
            cloudD1.syncing = false;

            if (res && res.ok && res.d1Bound) {
                cloudD1.version = Number(res.version) || Date.now();
                cloudD1.lastSyncAt = Date.now();
                updateCloudD1StatusUI();
                if (manualCommit) showToast('✓ Tüm değişiklikler Cloudflare D1 veritabanına kalıcı olarak kaydedildi.');
                return true;
            }
            if (res && res._httpStatus === 401) {
                setCloudAdminToken('');
                logoutAdmin('Yönetici oturumu sona erdi, lütfen yeniden giriş yapın.');
                return false;
            }
            updateCloudD1StatusUI();
            if (manualCommit) showToast('D1 bulut kaydı sırasında bağlantı hatası oluştu.');
            return false;
        }

        function forcePushLocalStateToD1() {
            if (typeof commitAdminChangesToCloud === 'function') commitAdminChangesToCloud();
            else pushAdminStateToD1Now(true);
        }

        function scheduleAdminCloudPush() {
            // Değişiklikler artık otomatik olarak değil, yönetici "Değişiklikleri Kaydet" butonuna bastığında kalıcı kaydedilir
            if (typeof updateAdminHistoryAndSaveUI === 'function') updateAdminHistoryAndSaveUI();
        }

        const _localSaveStateOrig = saveState;
        saveState = function (actionLabel) {
            if (typeof recordAdminStateMutation === 'function') {
                recordAdminStateMutation(actionLabel);
            }
            _localSaveStateOrig();
            if (typeof updateAdminHistoryAndSaveUI === 'function') {
                updateAdminHistoryAndSaveUI();
            }
        };

        const _localSubmitAdminLoginOrig = submitAdminLogin;
        submitAdminLogin = async function (e) {
            e.preventDefault();
            if (!isAdminHost()) return;
            const errEl = document.getElementById('adm-login-error');
            const btn = document.getElementById('adm-login-submit-btn');
            const hp = document.getElementById('adm-hp-trap');
            if (!window.isSecureContext || !window.crypto || !window.crypto.subtle) {
                errEl.textContent = 'Yönetici girişi yalnızca güvenli HTTPS bağlantısı üzerinden yapılabilir.';
                errEl.classList.remove('hidden');
                return;
            }
            btn.disabled = true;
            const u = document.getElementById('adm-login-user').value.trim();
            const p = document.getElementById('adm-login-pass').value;
            const [uHash, pHash] = await Promise.all([derivePbkdf2Hex(u), derivePbkdf2Hex(p)]);
            const cloudRes = await cloudApiFetch('/api/admin/login', 'POST', { uHash, pHash, hp: hp ? hp.value : '' });
            if (cloudRes && cloudRes.d1Bound === true) {
                cloudD1.checked = true;
                cloudD1.d1Bound = true;
                btn.disabled = false;
                if (cloudRes.ok && cloudRes.adminToken) {
                    localStorage.removeItem(ADMIN_LOCK_KEY);
                    document.getElementById('adm-login-pass').value = '';
                    errEl.classList.add('hidden');
                    setCloudAdminToken(cloudRes.adminToken);
                    createAdminSession();
                    if (cloudRes.state) applyCloudStateToLocal(cloudRes.state, cloudRes.version, 'admin');
                    switchAppMode('admin');
                    updateCloudD1StatusUI();
                    showToast('Yönetim Komuta Merkezine (Cloudflare D1 Canlı Bulut) giriş yapıldı.');
                } else {
                    errEl.textContent = cloudRes.error || 'Kimlik bilgisi doğrulanamadı.';
                    errEl.classList.remove('hidden');
                }
                return;
            }
            btn.disabled = false;
            return _localSubmitAdminLoginOrig(e);
        };

        const _localLogoutAdminOrig = logoutAdmin;
        logoutAdmin = function (reasonMsg) {
            if (getCloudAdminToken()) { cloudApiFetch('/api/admin/logout', 'POST', {}); setCloudAdminToken(''); }
            _localLogoutAdminOrig(reasonMsg);
        };

        const _localChangeAdminCredentialsOrig = changeAdminCredentials;
        changeAdminCredentials = async function (e) {
            if (!cloudD1.d1Bound || !getCloudAdminToken()) return _localChangeAdminCredentialsOrig(e);
            e.preventDefault();
            if (!isAdminSessionValid()) { logoutAdmin('Güvenlik oturumu sona erdi.'); return; }
            const fb = document.getElementById('adm-chg-feedback');
            const showFb = (msg, ok) => {
                if (!fb) return;
                fb.textContent = msg;
                fb.className = `p-2.5 rounded-xl font-semibold text-xs ${ok ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-500' : 'bg-rose-500/15 border border-rose-500/30 text-rose-500'}`;
                fb.classList.remove('hidden');
            };
            const curPass = document.getElementById('adm-chg-cur-pass').value;
            const newUser = document.getElementById('adm-chg-new-user').value.trim();
            const newPass = document.getElementById('adm-chg-new-pass').value;
            const newPass2 = document.getElementById('adm-chg-new-pass2').value;
            if (!newUser && !newPass) { showFb('Yeni bir kullanıcı adı veya parola girin.', false); return; }
            if (newUser && newUser.length < 3) { showFb('Kullanıcı adı en az 3 karakter olmalıdır.', false); return; }
            if (newPass && (newPass.length < 8 || newPass !== newPass2)) { showFb('Yeni parola en az 8 karakter olmalı ve tekrarıyla eşleşmelidir.', false); return; }

            const res = await cloudApiFetch('/api/admin/credentials', 'POST', {
                curPassHash: await derivePbkdf2Hex(curPass),
                newUserDigest: newUser ? await derivePbkdf2Hex(newUser) : '',
                newPassDigest: newPass ? await derivePbkdf2Hex(newPass) : ''
            });
            if (res && res.ok) {
                ['adm-chg-cur-pass', 'adm-chg-new-user', 'adm-chg-new-pass', 'adm-chg-new-pass2'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
                showFb('Yönetici giriş bilgileriniz Cloudflare D1 veritabanında PBKDF2-SHA256 ile güncellendi.', true);
                showToast('Bulut yönetici kullanıcı adı / şifresi güncellendi.');
            } else {
                showFb((res && res.error) || 'Mevcut yönetici parolası doğrulanamadı!', false);
            }
        };

        const _localSubmitDealerLoginOrig = submitDealerLogin;
        submitDealerLogin = async function (e) {
            if (!cloudD1.d1Bound) return _localSubmitDealerLoginOrig(e);
            e.preventDefault();
            const u = document.getElementById('dl-user').value.trim().toLowerCase();
            const p = document.getElementById('dl-pass').value;
            const errBox = document.getElementById('dl-error');
            const res = await cloudApiFetch('/api/dealer/login', 'POST', { username: u, password: p });
            if (!res || !res.ok) {
                errBox.textContent = (res && res.error) || 'Bayi kullanıcı adı veya parola hatalı.';
                errBox.classList.remove('hidden');
                return;
            }
            errBox.classList.add('hidden');
            document.getElementById('dl-pass').value = '';
            setCloudDealerToken(res.dealerToken);
            activeDealerId = res.dealer.id;
            sessionStorage.setItem('ecorp_dealer_id', res.dealer.id);
            if (res.state) applyCloudStateToLocal(res.state, res.version, 'dealer');
            syncCartCompanyWithDealer(); closeAuthModal(); refreshAllUI();
            showToast(`${res.dealer.company} kurumsal oturumu açıldı.`);
        };

        const _localQuickLoginDealerOrig = quickLoginDealer;
        quickLoginDealer = async function (keyOrId) {
            if (!cloudD1.d1Bound) return _localQuickLoginDealerOrig(keyOrId);
            const res = await cloudApiFetch('/api/dealer/quick-login', 'POST', { keyOrId });
            if (!res || !res.ok) { showToast((res && res.error) || 'Demo bayi girişi yapılamadı.'); return; }
            setCloudDealerToken(res.dealerToken);
            activeDealerId = res.dealer.id;
            sessionStorage.setItem('ecorp_dealer_id', res.dealer.id);
            if (res.state) applyCloudStateToLocal(res.state, res.version, 'dealer');
            syncCartCompanyWithDealer(); closeAuthModal(); refreshAllUI();
            const tier = getTierInfo(res.dealer.tier);
            showToast(`${res.dealer.company} (${tier.label} · %${tier.pct}) olarak giriş yapıldı.`);
        };

        const _localSubmitDealerRegisterOrig = submitDealerRegister;
        submitDealerRegister = async function (e) {
            if (!cloudD1.d1Bound) return _localSubmitDealerRegisterOrig(e);
            e.preventDefault();
            const taxOff = (document.getElementById('dr-tax-office')?.value || '').trim();
            const taxNum = (document.getElementById('dr-tax-number')?.value || '').replace(/\D+/g, '');
            const res = await cloudApiFetch('/api/dealer/register', 'POST', {
                username: document.getElementById('dr-user').value.trim().toLowerCase(),
                password: document.getElementById('dr-pass').value,
                company: document.getElementById('dr-company').value.trim(),
                taxOffice: taxOff,
                taxNumber: taxNum,
                vkn: (document.getElementById('dr-vkn')?.value || '').trim(),
                contact: document.getElementById('dr-contact').value.trim(),
                email: (document.getElementById('dr-email')?.value || '').trim(),
                phone: (document.getElementById('dr-phone')?.value || '').trim(),
                address: (document.getElementById('dr-address')?.value || '').trim(),
                consents: {
                    terms: Boolean(document.getElementById('dr-consent-terms')?.checked),
                    kvkk: Boolean(document.getElementById('dr-consent-kvkk')?.checked),
                    email: Boolean(document.getElementById('dr-consent-email')?.checked),
                    phone: Boolean(document.getElementById('dr-consent-phone')?.checked),
                    whatsapp: Boolean(document.getElementById('dr-consent-whatsapp')?.checked)
                }
            });
            if (!res || !res.ok) { showToast((res && res.error) || 'Bayi kaydı oluşturulamadı.'); return; }
            if (res.pendingApproval) {
                const passEl = document.getElementById('dr-pass');
                if (passEl) passEl.value = '';
                closeAuthModal(); refreshAllUI();
                showToast(res.message || 'Bayi başvurunuz yönetici onayına gönderildi.');
                return;
            }
            setCloudDealerToken(res.dealerToken);
            activeDealerId = res.dealer.id;
            sessionStorage.setItem('ecorp_dealer_id', res.dealer.id);
            if (res.state) applyCloudStateToLocal(res.state, res.version, 'dealer');
            syncCartCompanyWithDealer(); closeAuthModal(); refreshAllUI();
            showToast(`${res.dealer.company} bayi kaydı Cloudflare D1 bulutuna kaydedildi.`);
            notifyDealerRegistrationChannels(res.dealer, false);
        };

        const _localSubmitDealerSelfProfileOrig = submitDealerSelfProfileUpdate;
        submitDealerSelfProfileUpdate = async function (e) {
            if (!cloudD1.d1Bound || !getCloudDealerToken()) return _localSubmitDealerSelfProfileOrig(e);
            e.preventDefault();
            const fb = document.getElementById('dp-feedback');
            const showFb = (msg, ok) => {
                if (!fb) return;
                fb.textContent = msg;
                fb.className = `p-3 rounded-xl font-semibold text-xs ${ok ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-500' : 'bg-rose-500/15 border border-rose-500/30 text-rose-500'}`;
                fb.classList.remove('hidden');
            };
            const newPass = document.getElementById('dp-new-pass').value;
            const newPass2 = document.getElementById('dp-new-pass2').value;
            if (newPass && newPass !== newPass2) { showFb('Yeni şifre ile şifre tekrarı eşleşmiyor.', false); return; }
            const dpOff = (document.getElementById('dp-tax-office')?.value || '').trim();
            const dpNum = (document.getElementById('dp-tax-number')?.value || '').replace(/\D+/g, '');
            const res = await cloudApiFetch('/api/dealer/profile', 'PUT', {
                company: document.getElementById('dp-company').value.trim(),
                taxOffice: dpOff,
                taxNumber: dpNum,
                vkn: formatCombinedVkn(dpOff, dpNum),
                contact: document.getElementById('dp-contact').value.trim(),
                email: document.getElementById('dp-email').value.trim(),
                phone: document.getElementById('dp-phone').value.trim(),
                address: document.getElementById('dp-address').value.trim(),
                username: document.getElementById('dp-username').value.trim().toLowerCase(),
                currentPassword: document.getElementById('dp-cur-pass').value,
                newPassword: newPass
            });
            if (!res || !res.ok) { showFb((res && res.error) || 'Bilgiler güncellenemedi.', false); return; }
            const idx = db.dealers.findIndex(x => x.id === res.dealer.id);
            if (idx >= 0) db.dealers[idx] = res.dealer; else db.dealers.unshift(res.dealer);
            cloudD1.version = Number(res.version) || cloudD1.version;
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch (err) {}
            syncCartCompanyWithDealer(); refreshAllUI();
            showToast('Bayi hesap, cari ve şifre bilgileriniz Cloudflare D1 veritabanında güncellendi.');
            closeDealerProfileModal();
        };

        const _localLogoutDealerOrig = logoutDealer;
        logoutDealer = function () {
            if (getCloudDealerToken()) { cloudApiFetch('/api/dealer/logout', 'POST', {}); setCloudDealerToken(''); }
            _localLogoutDealerOrig();
            if (cloudD1.d1Bound) pullCloudState(false, false);
        };

        const _localSubmitCartOrderOrig = submitCartOrder;
        submitCartOrder = function (openPrintable) {
            const prevTopId = db.orders[0]?.id;
            _localSubmitCartOrderOrig(openPrintable);
            const created = db.orders[0];
            if (created && created.id !== prevTopId) {
                if (!getActiveDealer()) rememberGuestSessionOrder(created);
                if (cloudD1.d1Bound) {
                    cloudApiFetch('/api/orders', 'POST', { order: created, deductStock: true }).then(r => { if (r && r.ok && r.version) cloudD1.version = Number(r.version); });
                }
            }
        };

        const _localCreateDirectWizardProformaOrig = createDirectWizardProforma;
        createDirectWizardProforma = function () {
            const prevTopId = db.orders[0]?.id;
            _localCreateDirectWizardProformaOrig();
            const created = db.orders[0];
            if (created && created.id !== prevTopId) {
                if (!getActiveDealer()) rememberGuestSessionOrder(created);
                if (cloudD1.d1Bound) {
                    cloudApiFetch('/api/orders', 'POST', { order: created, deductStock: false }).then(r => { if (r && r.ok && r.version) cloudD1.version = Number(r.version); });
                }
            }
        };

        const _localSubmitPreSalesRequestOrig = submitPreSalesRequest;
        submitPreSalesRequest = function (source) {
            const prevTopId = db.aiRequests[0]?.id;
            _localSubmitPreSalesRequestOrig(source);
            const created = db.aiRequests[0];
            if (created && created.id !== prevTopId && cloudD1.d1Bound) {
                cloudApiFetch('/api/ai-requests', 'POST', { aiRequest: created }).then(r => { if (r && r.ok && r.version) cloudD1.version = Number(r.version); });
            }
        };

        const _localSyncTcmbOrig = syncTcmbEffectiveRates;
        syncTcmbEffectiveRates = async function (forceManual = false) {
            if (cloudD1.d1Bound) {
                const ageMs = Date.now() - (Number(db.settings.lastRateSyncAt) || 0);
                if (!forceManual && ageMs < TCMB_SYNC_INTERVAL_MS && Number(db.settings.lastRateSyncAt) > 0) {
                    updateTcmbCountdownLabels();
                    return;
                }
                const btn = document.getElementById('tcmb-sync-now-btn');
                if (btn) { btn.disabled = true; btn.classList.add('opacity-70'); }
                const res = await cloudApiFetch('/api/rates/sync', 'POST', {});
                if (btn) { btn.disabled = false; btn.classList.remove('opacity-70'); }
                if (res && res.ok && res.settings) {
                    _suppressCloudPush = true;
                    Object.assign(db.settings, {
                        tcmbBaseUSD: res.settings.tcmbBaseUSD,
                        tcmbBaseEUR: res.settings.tcmbBaseEUR,
                        effectiveUSD: res.settings.effectiveUSD,
                        effectiveEUR: res.settings.effectiveEUR,
                        lastRateSyncAt: res.settings.lastRateSyncAt,
                        rateSourceLabel: res.settings.rateSourceLabel,
                        tcmbBulletinDate: res.settings.tcmbBulletinDate
                    });
                    cloudD1.version = Number(res.version) || cloudD1.version;
                    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch (e) {}
                    refreshAllUI();
                    _suppressCloudPush = false;
                    if (forceManual) showToast(`TCMB Efektif Kur Bulutta Güncellendi: 1 USD = ${Number(db.settings.tcmbBaseUSD).toFixed(4)} ₺`);
                    return;
                }
            }
            return _localSyncTcmbOrig(forceManual);
        };

        async function initCloudD1SyncEngine() {
            await pullCloudState(false, false);
            if (_cloudPollTimer) clearInterval(_cloudPollTimer);
            _cloudPollTimer = setInterval(() => {
                if (document.visibilityState !== 'visible') return;
                const activeTag = document.activeElement?.tagName || '';
                if (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag) && isAdminHost()) return;
                if (cloudD1.d1Bound) pullCloudState(true, false);
            }, CLOUD_POLL_INTERVAL_MS);
        }

        // =====================================================================
        // SEPET KONFİGÜRATÖRÜ: ZORUNLU / İSTEĞE BAĞLI UYUMLU DONANIM MOTORU
        // (Yedek Power / PSU, Stack Kit, SFP, Uplink Modül, DAC Kablo — Bireysel Stoklu)
        // =====================================================================
        const DEFAULT_PRODUCT_CONFIG_PRESETS = {
            'C9300-48P-A': [
                { sku: 'C9300-NM-8X', group: 'Uplink / Ağ Kartı', required: true, defaultQty: 1, note: 'Modüler 10G SFP+ uplink yuvası için zorunlu ağ modülü' },
                { sku: 'PWR-C1-715WAC-P', group: 'Yedek Güç (PSU)', required: false, defaultQty: 1, note: '715W Hot-Plug çift yedekli (Redundant) güç beslemesi' },
                { sku: 'C9300-STACK-KIT', group: 'Stack Kit', required: false, defaultQty: 1, note: '480 Gbps StackWise yığınlama adaptörü ve kablosu' },
                { sku: 'SFP-10G-SR-S', group: 'Optik Modül (SFP/QSFP)', required: false, defaultQty: 2, note: '10G Multimode fiber uplink transceiver' },
                { sku: 'SFP-H10GB-CU3M', group: 'DAC / Kablo', required: false, defaultQty: 2, note: 'Kabin içi 3m 10G Twinax direkt bağlantı' }
            ],
            'C9300-24P-E': [
                { sku: 'C9300-NM-8X', group: 'Uplink / Ağ Kartı', required: true, defaultQty: 1, note: 'Modüler 10G SFP+ uplink kartı' },
                { sku: 'PWR-C1-715WAC-P', group: 'Yedek Güç (PSU)', required: false, defaultQty: 1, note: 'Yedek güç kaynağı (Redundant PSU)' },
                { sku: 'C9300-STACK-KIT', group: 'Stack Kit', required: false, defaultQty: 1, note: 'StackWise-480 yığınlama kiti' },
                { sku: 'SFP-10G-SR-S', group: 'Optik Modül (SFP/QSFP)', required: false, defaultQty: 2, note: '10G fiber uplink modülü' }
            ],
            'C9200L-24P-4X-E': [
                { sku: 'SFP-10G-SR-S', group: 'Optik Modül (SFP/QSFP)', required: false, defaultQty: 2, note: '4x10G sabit uplink portları için fiber modül' },
                { sku: 'SFP-H10GB-CU3M', group: 'DAC / Kablo', required: false, defaultQty: 2, note: 'Kabin içi 10G bakır uplink kablosu' }
            ],
            'C9200L-48P-4X-E': [
                { sku: 'SFP-10G-SR-S', group: 'Optik Modül (SFP/QSFP)', required: false, defaultQty: 2, note: '10G fiber uplink transceiver' },
                { sku: 'SFP-H10GB-CU3M', group: 'DAC / Kablo', required: false, defaultQty: 2, note: 'Kabin içi 10G Twinax DAC kablo' }
            ],
            'N9K-C9336C-FX2': [
                { sku: 'QSFP-100G-SR4-S', group: 'Optik Modül (SFP/QSFP)', required: false, defaultQty: 4, note: '100G QSFP28 Spine-Leaf optik modül' }
            ],
            'C9500-48Y4C-A': [
                { sku: 'SFP-25G-SR-S', group: 'Optik Modül (SFP/QSFP)', required: false, defaultQty: 4, note: '25G SFP28 Core / Sunucu uplink optik modül' },
                { sku: 'QSFP-100G-SR4-S', group: 'Optik Modül (SFP/QSFP)', required: false, defaultQty: 2, note: '100G QSFP28 omurga optik modül' }
            ],
            'CE6881-48S6CQ': [
                { sku: 'SFP-10G-SR-S', group: 'Optik Modül (SFP/QSFP)', required: false, defaultQty: 4, note: '10G ToR sunucu erişim optiği' },
                { sku: 'QSFP-100G-SR4-S', group: 'Optik Modül (SFP/QSFP)', required: false, defaultQty: 2, note: '100G Spine uplink optiği' }
            ],
            'FPR2130-NGFW-K9': [
                { sku: 'SFP-10G-SR-S', group: 'Optik Modül (SFP/QSFP)', required: false, defaultQty: 2, note: '10G SFP+ omurga bağlantısı için optik modül' },
                { sku: 'SFP-H10GB-CU3M', group: 'DAC / Kablo', required: false, defaultQty: 2, note: 'Switch-Firewall arası 10G DAC kablo' }
            ],
            'C8300-1N1S-4T2X': [
                { sku: 'SFP-10G-SR-S', group: 'Optik Modül (SFP/QSFP)', required: false, defaultQty: 2, note: '10G WAN/LAN fiber optik modül' },
                { sku: 'GLC-LH-SMD', group: 'Optik Modül (SFP/QSFP)', required: false, defaultQty: 2, note: '1G 10km Singlemode WAN fiber modül' }
            ]
        };

        function ensureDefaultProductConfigPresets() {
            if (!db || !db.settings || !Array.isArray(db.inventory)) return;
            if (db.settings.configDefaultsV10Ready) return;
            let touched = false;
            db.inventory.forEach(p => {
                if ((!Array.isArray(p.configOptions) || p.configOptions.length === 0) && DEFAULT_PRODUCT_CONFIG_PRESETS[p.sku]) {
                    p.configOptions = DEFAULT_PRODUCT_CONFIG_PRESETS[p.sku].map(x => ({ ...x }));
                    touched = true;
                }
            });
            db.settings.configDefaultsV10Ready = true;
            if (touched) {
                try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch (e) {}
            }
        }

        function getResolvedProductConfigOptions(product) {
            if (!product || !Array.isArray(product.configOptions) || product.configOptions.length === 0) return [];
            const resolved = [];
            for (const opt of product.configOptions) {
                if (!opt || !opt.sku) continue;
                const linked = db.inventory.find(x => x.sku.toUpperCase() === String(opt.sku).toUpperCase() && x.active !== false);
                if (!linked || linked.id === product.id) continue;
                resolved.push({
                    sku: linked.sku,
                    product: linked,
                    group: opt.group || 'Uyumlu Aksesuar',
                    required: Boolean(opt.required),
                    defaultQty: Math.max(1, parseInt(opt.defaultQty, 10) || 1),
                    note: opt.note || linked.spec || ''
                });
            }
            return resolved;
        }

        // --- ADMİN ÜRÜN EKLE / DÜZENLE MODALI: CONFIG İLİŞKİLENDİRME EDİTÖRÜ ---
        let _admModalConfigDraft = [];

        function getAdminModalConfigDraft() {
            return _admModalConfigDraft.map(x => ({ ...x }));
        }

        function isEligibleConfiguratorComponent(p) {
            if (!p) return false;
            const allowed = ['Güç Üniteleri', 'SFP / Gbic', 'Modüller & Kartlar', 'DAC Kablolar', 'Aksesuar', 'SFP', 'DAC Kablo'];
            if (!allowed.includes(String(p.category || ''))) return false;
            const sku = String(p.sku || '').toUpperCase();
            if (/^(CP-|DP-)/.test(sku) || p.category === 'IP Telefon') return false;
            return true;
        }

        function detectConfigGroupForComponent(p) {
            const cat = String(p?.category || '');
            const sku = String(p?.sku || '').toUpperCase();
            if (cat === 'Güç Üniteleri' || /^(PWR-|C9K-PWR|AIR-PWRINJ)/.test(sku)) return 'Yedek Güç (PSU)';
            if (cat === 'SFP / Gbic' || cat === 'SFP' || /^(SFP-|QSFP-|GLC-)/.test(sku)) return 'Optik Modül (SFP/QSFP)';
            if (cat === 'Modüller & Kartlar' || /-(NM)-|STACK-KIT/.test(sku)) return 'Uplink / Ağ Kartı';
            return 'Aksesuar / Stack & Kablo';
        }

        function autoSelectModalConfigGroup() {
            const sku = (document.getElementById('ap-cfg-sku-select')?.value || '').trim().toUpperCase();
            const prod = db.inventory.find(x => x.sku.toUpperCase() === sku);
            const grpSel = document.getElementById('ap-cfg-group');
            if (prod && grpSel) grpSel.value = detectConfigGroupForComponent(prod);
        }

        function initAdminModalConfigEditor(existingOptions, currentSku) {
            _admModalConfigDraft = Array.isArray(existingOptions)
                ? existingOptions.map(x => ({
                    sku: String(x.sku || '').trim().toUpperCase(),
                    group: x.group || 'Aksesuar / Stack & Kablo',
                    required: Boolean(x.required),
                    defaultQty: Math.max(1, parseInt(x.defaultQty, 10) || 1),
                    note: x.note || ''
                })).filter(x => {
                    if (!x.sku) return false;
                    const found = db.inventory.find(p => p.sku.toUpperCase() === x.sku);
                    return !found || isEligibleConfiguratorComponent(found);
                })
                : [];

            const sel = document.getElementById('ap-cfg-sku-select');
            if (sel) {
                const eligible = db.inventory
                    .filter(p => isEligibleConfiguratorComponent(p) && (!currentSku || p.sku.toUpperCase() !== String(currentSku).toUpperCase()))
                    .sort((a, b) => a.sku.localeCompare(b.sku));

                const groups = {
                    'Yedek Güç (PSU)': [],
                    'Optik Modül (SFP/QSFP)': [],
                    'Uplink / Ağ Kartı': [],
                    'Aksesuar / Stack & Kablo': []
                };
                eligible.forEach(p => { groups[detectConfigGroupForComponent(p)].push(p); });

                const groupLabels = {
                    'Yedek Güç (PSU)': '⚡ Güç Üniteleri (Yedek PSU & Enjektör)',
                    'Optik Modül (SFP/QSFP)': '🔬 SFP / Gbic Optik Modüller',
                    'Uplink / Ağ Kartı': '🧩 Modüller & Kartlar (Uplink & Stack Kit)',
                    'Aksesuar / Stack & Kablo': '🔌 DAC Kablolar & Bağlantı Aksesuarları'
                };

                sel.innerHTML = Object.keys(groups)
                    .filter(gk => groups[gk].length > 0)
                    .map(gk => `<optgroup label="${groupLabels[gk]}">` + groups[gk].map(p =>
                        `<option value="${escapeAttr(p.sku)}">${escapeAttr(p.sku)} — ${escapeAttr(p.title.slice(0, 44))} (Stok: ${p.stock} · $${p.priceUSD})</option>`
                    ).join('') + `</optgroup>`)
                    .join('');
                autoSelectModalConfigGroup();
            }
            renderAdminModalConfigDraft();
        }

        function addAdminModalConfigOption() {
            const sku = (document.getElementById('ap-cfg-sku-select')?.value || '').trim().toUpperCase();
            const group = document.getElementById('ap-cfg-group')?.value || 'Aksesuar / Lisans';
            const required = document.getElementById('ap-cfg-required')?.value === 'required';
            const defaultQty = Math.max(1, parseInt(document.getElementById('ap-cfg-qty')?.value, 10) || 1);
            if (!sku) return;

            const existingIdx = _admModalConfigDraft.findIndex(x => x.sku === sku);
            if (existingIdx >= 0) {
                _admModalConfigDraft[existingIdx] = { ..._admModalConfigDraft[existingIdx], group, required, defaultQty };
                showToast(`${sku} config kuralı güncellendi.`);
            } else {
                const linked = db.inventory.find(x => x.sku.toUpperCase() === sku);
                _admModalConfigDraft.push({
                    sku,
                    group,
                    required,
                    defaultQty,
                    note: linked ? linked.spec : ''
                });
            }
            renderAdminModalConfigDraft();
        }

        function toggleAdminModalConfigRequired(idx) {
            if (!_admModalConfigDraft[idx]) return;
            _admModalConfigDraft[idx].required = !_admModalConfigDraft[idx].required;
            renderAdminModalConfigDraft();
        }

        function updateAdminModalConfigQty(idx, val) {
            if (!_admModalConfigDraft[idx]) return;
            _admModalConfigDraft[idx].defaultQty = Math.max(1, parseInt(val, 10) || 1);
        }

        function removeAdminModalConfigOption(idx) {
            _admModalConfigDraft.splice(idx, 1);
            renderAdminModalConfigDraft();
        }

        function renderAdminModalConfigDraft() {
            const listEl = document.getElementById('ap-cfg-linked-list');
            const badgeEl = document.getElementById('ap-cfg-count-badge');
            if (badgeEl) badgeEl.textContent = `${_admModalConfigDraft.length} Ürün Bağlı`;
            if (!listEl) return;

            if (!_admModalConfigDraft.length) {
                listEl.innerHTML = `<div class="p-3 rounded-xl border border-dashed border-slate-300 dark:border-cyber-700 text-center text-[11px] text-slate-400">Bu ürünle ilişkilendirilmiş zorunlu veya isteğe bağlı aksesuar yok. Yukarıdan seçip <strong>Ekle</strong> butonuna tıklayın.</div>`;
                return;
            }

            listEl.innerHTML = _admModalConfigDraft.map((item, idx) => {
                const prod = db.inventory.find(x => x.sku.toUpperCase() === item.sku.toUpperCase());
                const title = prod ? prod.title : '(Katalogda bulunamadı)';
                const stockTxt = prod ? `Stok: ${prod.stock}` : 'Stok Yok';
                const priceTxt = prod ? `$${Number(prod.priceUSD).toLocaleString('tr-TR')}` : '—';
                return `
                    <div class="p-2.5 rounded-xl bg-white dark:bg-cyber-900 border ${item.required ? 'border-rose-500/40' : 'border-slate-200 dark:border-cyber-700'} flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div class="min-w-0 flex-1">
                            <div class="flex flex-wrap items-center gap-1.5">
                                <span class="px-1.5 py-0.5 rounded font-mono font-bold text-[9px] ${item.required ? 'bg-rose-500/15 text-rose-500' : 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'}">${item.required ? 'ZORUNLU' : 'İSTEĞE BAĞLI'}</span>
                                <span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-cyber-800 font-mono text-[9px] text-slate-600 dark:text-slate-300">${escapeAttr(item.group)}</span>
                                <strong class="font-mono text-cyan-600 dark:text-cyan-400">${escapeAttr(item.sku)}</strong>
                                <span class="font-mono text-[10px] text-emerald-500 font-bold">${stockTxt} · ${priceTxt}</span>
                            </div>
                            <div class="text-slate-600 dark:text-slate-300 truncate mt-0.5">${escapeAttr(title)}</div>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button type="button" onclick="toggleAdminModalConfigRequired(${idx})" class="px-2 py-1 rounded-lg bg-slate-100 dark:bg-cyber-800 hover:bg-amber-500/20 font-mono text-[10px] font-bold" title="Zorunlu / İsteğe Bağlı Değiştir">
                                ${item.required ? 'Opsiyonel Yap' : 'Zorunlu Yap'}
                            </button>
                            <input type="number" min="1" max="48" value="${item.defaultQty}" onchange="updateAdminModalConfigQty(${idx}, this.value)" title="1 ana ürün başına önerilen adet" class="w-12 px-1.5 py-1 rounded-lg bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-700 font-mono font-bold text-center text-[11px]">
                            <button type="button" onclick="removeAdminModalConfigOption(${idx})" class="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10" title="İlişkiyi Kaldır">
                                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                            </button>
                        </div>
                    </div>`;
            }).join('');
            safeCreateIcons();
        }

        // --- VİTRİN SEPETE EKLEME KONFİGÜRATÖRÜ MODALI ---
        let _activeProductCfg = null;

        function openProductConfigModal(pid, initialQty = 1) {
            const mainProd = db.inventory.find(x => x.id === pid);
            if (!mainProd) return;
            const resolved = getResolvedProductConfigOptions(mainProd);
            if (!resolved.length) {
                addToCart(pid, initialQty, false, true);
                return;
            }
            const mainQty = Math.max(1, parseInt(initialQty, 10) || 1);
            _activeProductCfg = {
                mainProd,
                mainQty,
                options: resolved.map(opt => ({
                    ...opt,
                    selected: opt.required,
                    qty: opt.defaultQty * mainQty
                }))
            };
            const hdr = document.getElementById('pcfg-header-title');
            if (hdr) hdr.textContent = `${mainProd.sku} — ${mainProd.title}`;
            renderProductConfigModalBody();
            const m = document.getElementById('product-config-modal');
            if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
            safeCreateIcons();
        }

        function closeProductConfigModal() {
            const m = document.getElementById('product-config-modal');
            if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
            _activeProductCfg = null;
        }

        function adjustProductConfigMainQty(delta) {
            if (!_activeProductCfg) return;
            const prevQty = _activeProductCfg.mainQty;
            const nextQty = Math.max(1, prevQty + delta);
            _activeProductCfg.mainQty = nextQty;
            _activeProductCfg.options.forEach(opt => {
                if (opt.required) {
                    opt.qty = Math.max(opt.defaultQty * nextQty, opt.qty);
                    if (delta < 0) opt.qty = opt.defaultQty * nextQty;
                }
            });
            renderProductConfigModalBody();
        }

        function toggleProductConfigOption(idx) {
            if (!_activeProductCfg || !_activeProductCfg.options[idx]) return;
            const opt = _activeProductCfg.options[idx];
            if (opt.required) return;
            opt.selected = !opt.selected;
            if (opt.selected && opt.qty < 1) opt.qty = opt.defaultQty * _activeProductCfg.mainQty;
            renderProductConfigModalBody();
        }

        function adjustProductConfigOptionQty(idx, delta) {
            if (!_activeProductCfg || !_activeProductCfg.options[idx]) return;
            const opt = _activeProductCfg.options[idx];
            const minQty = opt.required ? (opt.defaultQty * _activeProductCfg.mainQty) : 1;
            opt.qty = Math.max(minQty, opt.qty + delta);
            opt.selected = true;
            renderProductConfigModalBody();
        }

        function renderProductConfigModalBody() {
            if (!_activeProductCfg) return;
            const { mainProd, mainQty, options } = _activeProductCfg;
            const mainNetUSD = getDealerNetUSD(mainProd.priceUSD);
            const hasRequired = options.some(o => o.required);

            const renderOptionCard = (opt, idx) => {
                const p = opt.product;
                const unitNet = getDealerNetUSD(p.priceUSD);
                const lineNet = unitNet * opt.qty;
                const stockOk = p.stock >= opt.qty;
                const stockBadge = p.stock <= 0
                    ? `<span class="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-500 font-mono text-[10px] font-bold">Proje Siparişi (0)</span>`
                    : (stockOk
                        ? `<span class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono text-[10px] font-bold">Stok: ${p.stock} Adet</span>`
                        : `<span class="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 font-mono text-[10px] font-bold">Stok: ${p.stock} (Kısmi)</span>`);

                return `
                    <div class="p-3.5 rounded-2xl border transition-all ${opt.selected ? (opt.required ? 'border-rose-500/50 bg-rose-500/5' : 'border-cyan-500 bg-cyan-500/5') : 'border-slate-200 dark:border-cyber-800 bg-slate-50/70 dark:bg-cyber-950/70'} flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div class="flex items-start gap-3 min-w-0 flex-1">
                            <input type="checkbox" ${opt.selected ? 'checked' : ''} ${opt.required ? 'disabled' : ''} onchange="toggleProductConfigOption(${idx})"
                                aria-label="${escapeAttr(p.sku)} seç" class="mt-1 w-4 h-4 accent-cyan-500 rounded shrink-0 cursor-pointer">
                            ${renderProductThumb(p, 'w-11 h-11 rounded-xl')}
                            <div class="min-w-0 flex-1">
                                <div class="flex flex-wrap items-center gap-1.5">
                                    <span class="px-1.5 py-0.5 rounded font-mono font-bold text-[9px] ${opt.required ? 'bg-rose-500 text-white' : 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'}">${opt.required ? 'ZORUNLU' : 'İSTEĞE BAĞLI'}</span>
                                    <span class="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-cyber-800 font-mono text-[10px] font-bold text-slate-700 dark:text-slate-300">${escapeAttr(opt.group)}</span>
                                    <span class="font-mono text-[11px] font-bold text-cyan-600 dark:text-cyan-400">${escapeAttr(p.sku)}</span>
                                    ${stockBadge}
                                </div>
                                <div class="font-bold text-xs sm:text-sm text-slate-900 dark:text-white mt-0.5">${escapeAttr(p.title)}</div>
                                ${opt.note ? `<div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">${escapeAttr(opt.note)}</div>` : ''}
                            </div>
                        </div>

                        <div class="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-7 sm:pl-0">
                            <div class="inline-flex items-center rounded-xl border border-slate-200 dark:border-cyber-700 bg-white dark:bg-cyber-900 overflow-hidden font-mono text-xs">
                                <button type="button" onclick="adjustProductConfigOptionQty(${idx}, -1)" class="px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-cyber-800 font-bold">-</button>
                                <span class="px-3 py-1.5 font-black min-w-[36px] text-center">${opt.qty}</span>
                                <button type="button" onclick="adjustProductConfigOptionQty(${idx}, 1)" class="px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-cyber-800 font-bold">+</button>
                            </div>
                            <div class="text-right min-w-[92px]">
                                <div class="font-mono font-black text-xs sm:text-sm ${opt.selected ? 'text-slate-900 dark:text-white' : 'text-slate-400'}">${formatMoney(lineNet)}</div>
                                <div class="font-mono text-[10px] text-slate-400">Birim: ${formatMoney(unitNet)}</div>
                            </div>
                        </div>
                    </div>`;
            };

            const requiredIndices = options.map((o, i) => ({ o, i })).filter(x => x.o.required);
            const optionalIndices = options.map((o, i) => ({ o, i })).filter(x => !x.o.required);

            const bodyEl = document.getElementById('pcfg-body');
            if (bodyEl) {
                bodyEl.innerHTML = `
                    <!-- Ana Donanım Kartı -->
                    <div class="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-cyber-900 text-white border border-cyan-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div class="flex items-center gap-3 min-w-0">
                            ${renderProductThumb(mainProd, 'w-14 h-14 rounded-2xl')}
                            <div class="min-w-0">
                                <div class="flex flex-wrap items-center gap-2">
                                    <span class="px-2 py-0.5 rounded bg-cyan-500 text-slate-950 font-mono text-[10px] font-black">ANA DONANIM</span>
                                    <span class="font-mono text-xs font-bold text-cyan-300">${escapeAttr(mainProd.sku)}</span>
                                    <span class="font-mono text-[11px] ${mainProd.stock > 0 ? 'text-emerald-400' : 'text-amber-400'}">Stok: ${mainProd.stock} Adet</span>
                                </div>
                                <div class="font-black text-sm sm:text-base mt-1">${escapeAttr(mainProd.title)}</div>
                                <div class="text-[11px] text-slate-400 mt-0.5">${escapeAttr(mainProd.spec)}</div>
                            </div>
                        </div>
                        <div class="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                            <div class="inline-flex items-center rounded-xl border border-slate-700 bg-slate-950 overflow-hidden font-mono text-xs">
                                <button type="button" onclick="adjustProductConfigMainQty(-1)" class="px-3 py-1.5 hover:bg-slate-800 font-bold">-</button>
                                <span class="px-3.5 py-1.5 font-black">${mainQty}</span>
                                <button type="button" onclick="adjustProductConfigMainQty(1)" class="px-3 py-1.5 hover:bg-slate-800 font-bold">+</button>
                            </div>
                            <div class="text-right">
                                <div class="font-mono font-black text-base text-cyan-400">${formatMoney(mainNetUSD * mainQty)}</div>
                                <div class="font-mono text-[10px] text-slate-400">Birim: ${formatMoney(mainNetUSD)}</div>
                            </div>
                        </div>
                    </div>

                    ${requiredIndices.length ? `
                        <div class="space-y-2.5">
                            <div class="flex items-center justify-between">
                                <span class="font-mono font-extrabold text-[11px] uppercase text-rose-500 flex items-center gap-1.5">
                                    <i data-lucide="alert-circle" class="w-3.5 h-3.5"></i>
                                    1. Zorunlu Donanım &amp; Tamamlayıcı Parçalar (${requiredIndices.length})
                                </span>
                                <span class="text-[10px] font-mono text-slate-400">Bireysel stoktan sepete otomatik eklenir</span>
                            </div>
                            <div class="space-y-2">${requiredIndices.map(x => renderOptionCard(x.o, x.i)).join('')}</div>
                        </div>` : ''}

                    ${optionalIndices.length ? `
                        <div class="space-y-2.5">
                            <div class="flex items-center justify-between">
                                <span class="font-mono font-extrabold text-[11px] uppercase text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
                                    <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i>
                                    ${requiredIndices.length ? '2.' : '1.'} İsteğe Bağlı Uyumlu Aksesuarlar (Yedek Power, Stack Kit, SFP, DAC)
                                </span>
                                <span class="text-[10px] font-mono text-slate-400">İhtiyacınıza göre işaretleyin</span>
                            </div>
                            <div class="space-y-2">${optionalIndices.map(x => renderOptionCard(x.o, x.i)).join('')}</div>
                        </div>` : ''}
                `;
            }

            const selectedOpts = options.filter(o => o.selected);
            const totalUSD = (mainNetUSD * mainQty) + selectedOpts.reduce((s, o) => s + getDealerNetUSD(o.product.priceUSD) * o.qty, 0);
            const totalLines = 1 + selectedOpts.length;

            const tp = document.getElementById('pcfg-total-primary');
            const ta = document.getElementById('pcfg-total-alt');
            const lbl = document.getElementById('pcfg-confirm-label');
            const onlyBtn = document.getElementById('pcfg-only-main-btn');
            if (tp) tp.textContent = formatMoney(totalUSD);
            if (ta) ta.textContent = formatAltMoney(totalUSD);
            if (lbl) lbl.textContent = `Konfigürasyonu Sepete Ekle (${totalLines} Kalem)`;
            if (onlyBtn) onlyBtn.classList.toggle('hidden', hasRequired);
            safeCreateIcons();
        }

        function confirmProductConfigOnlyMain() {
            if (!_activeProductCfg) return;
            const { mainProd, mainQty } = _activeProductCfg;
            addToCart(mainProd.id, mainQty, false, true);
            closeProductConfigModal();
        }

        function confirmProductConfigToCart() {
            if (!_activeProductCfg) return;
            const { mainProd, mainQty, options } = _activeProductCfg;
            addToCart(mainProd.id, mainQty, true, true);
            const selectedOpts = options.filter(o => o.selected && o.qty > 0);
            selectedOpts.forEach(opt => {
                addToCart(opt.product.id, opt.qty, true, true);
            });
            updateCartUI();
            closeProductConfigModal();
            toggleCart(true);
            showToast(`${mainQty}x ${mainProd.sku}${selectedOpts.length ? ` + ${selectedOpts.length} uyumlu donanım kalemi` : ''} ayrı stok kalemleri olarak sepete eklendi.`);
        }

        // Migrate / Boot sirasinda varsayilan uyumlu config iliskilerini bir kez tanimla
        const _origMigrateSchemaForCfg = migrateDatabaseSchema;
        migrateDatabaseSchema = function (parsed) {
            const out = _origMigrateSchemaForCfg(parsed);
            if (out && out.settings && !out.settings.configDefaultsV10Ready && Array.isArray(out.inventory)) {
                out.inventory.forEach(p => {
                    if ((!Array.isArray(p.configOptions) || p.configOptions.length === 0) && DEFAULT_PRODUCT_CONFIG_PRESETS[p.sku]) {
                        p.configOptions = DEFAULT_PRODUCT_CONFIG_PRESETS[p.sku].map(x => ({ ...x }));
                    }
                });
                out.settings.configDefaultsV10Ready = true;
            }
            return out;
        };
        ensureDefaultProductConfigPresets();

        // =====================================================================
        // TOPLU İSKONTO & GPL FİYATLANDIRMA MOTORU (CANLI ÖNİZLEME + GERİ AL)
        // =====================================================================
        let _lastBulkPriceSnapshot = null;

        function roundBulkPriceVal(val, mode = 'int') {
            const n = Math.max(1, Number(val) || 1);
            if (mode === 'five') return Math.max(5, Math.round(n / 5) * 5);
            if (mode === 'ten') return Math.max(10, Math.round(n / 10) * 10);
            if (mode === 'cent') return Math.max(0.01, Math.round(n * 100) / 100);
            return Math.max(1, Math.round(n));
        }

        function isProductRemanufactured(p) {
            return String(p.sku || '').toUpperCase().endsWith('-RF') || /REMANUFACTURED|YENİLENMİŞ/i.test(`${p.title || ''} ${p.spec || ''}`);
        }

        function getCatalogFilteredProductsList() {
            const q = sanitizeAdminCatalogSearchAutofill();
            const brand = document.getElementById('adm-cat-brand')?.value || 'ALL';
            const cat = document.getElementById('adm-cat-category')?.value || 'ALL';
            const stockF = document.getElementById('adm-cat-stock')?.value || 'ALL';
            return db.inventory.filter(p => {
                const mQ = !q || p.sku.toLowerCase().includes(q) || p.title.toLowerCase().includes(q) || p.spec.toLowerCase().includes(q);
                const mB = brand === 'ALL' || p.brand === brand;
                const mC = productMatchesCategorySelection(p, cat);
                let mS = true;
                if (stockF === 'instock') mS = p.stock > 5;
                if (stockF === 'critical') mS = p.stock >= 1 && p.stock <= 5;
                if (stockF === 'out') mS = p.stock === 0;
                return mQ && mB && mC && mS;
            });
        }

        function getBulkDiscountTargetProducts() {
            const scope = document.getElementById('bd-scope')?.value || 'all';
            const brand = document.getElementById('bd-brand')?.value || 'ALL';
            const cat = document.getElementById('bd-category')?.value || 'ALL';

            let baseList = [];
            if (scope === 'filtered') baseList = getCatalogFilteredProductsList();
            else if (scope === 'selected') baseList = db.inventory.filter(p => selectedProductIds.has(p.id));
            else if (scope === 'new_only') baseList = db.inventory.filter(p => !isProductRemanufactured(p));
            else if (scope === 'rf_only') baseList = db.inventory.filter(p => isProductRemanufactured(p));
            else baseList = [...db.inventory];

            return baseList.filter(p => {
                const mB = brand === 'ALL' || p.brand === brand;
                const mC = productMatchesCategorySelection(p, cat);
                return mB && mC;
            });
        }

        function computeProposedProductPrice(p, mode, pct, rounding) {
            const curOur = Number(p.priceUSD) || 0;
            const curGpl = Number(p.listPriceUSD) > 0 ? Number(p.listPriceUSD) : curOur;
            if (mode === 'reset_gpl') {
                return { nextGpl: curGpl, nextOur: curGpl };
            }
            if (mode === 'gpl_disc') {
                const nextOur = pct <= 0 ? curGpl : roundBulkPriceVal(curGpl * (1 - pct / 100), rounding);
                return { nextGpl: curGpl, nextOur };
            }
            if (mode === 'our_disc') {
                const nextOur = pct <= 0 ? curOur : roundBulkPriceVal(curOur * (1 - pct / 100), rounding);
                return { nextGpl: curGpl, nextOur };
            }
            // our_inc (+% zam)
            const nextOur = pct <= 0 ? curOur : roundBulkPriceVal(curOur * (1 + pct / 100), rounding);
            return { nextGpl: Math.max(curGpl, nextOur), nextOur };
        }

        function toggleBulkDiscountDrawer(forceOpen) {
            const dr = document.getElementById('bulk-discount-drawer');
            if (!dr) return;
            const willOpen = typeof forceOpen === 'boolean' ? forceOpen : dr.classList.contains('hidden');
            dr.classList.toggle('hidden', !willOpen);
            if (willOpen) {
                if (selectedProductIds.size > 0 && document.getElementById('bd-scope')) {
                    document.getElementById('bd-scope').value = 'selected';
                }
                previewBulkDiscountImpact();
            }
            safeCreateIcons();
        }

        function setBulkDiscountPreset(mode, pct) {
            const mEl = document.getElementById('bd-mode');
            const pEl = document.getElementById('bd-pct');
            if (mEl) mEl.value = mode;
            if (pEl) pEl.value = pct;
            previewBulkDiscountImpact();
        }

        function previewBulkDiscountImpact() {
            const box = document.getElementById('bd-preview-box');
            if (!box) return;
            const mode = document.getElementById('bd-mode')?.value || 'gpl_disc';
            const pct = Math.min(95, Math.max(0, parseFloat(document.getElementById('bd-pct')?.value) || 0));
            const rounding = document.getElementById('bd-round')?.value || 'int';
            const targets = getBulkDiscountTargetProducts();

            if (!targets.length) {
                box.innerHTML = `<span class="text-rose-500 font-bold">Seçili kapsama uyan ürün bulunamadı (0 SKU).</span> Kapsam veya filtre seçimini değiştirin.`;
                return;
            }

            const samples = targets.slice(0, 3).map(p => {
                const { nextGpl, nextOur } = computeProposedProductPrice(p, mode, pct, rounding);
                return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white dark:bg-cyber-900 border border-slate-200 dark:border-cyber-700"><strong class="text-cyan-600 dark:text-cyan-400">${escapeAttr(p.sku)}:</strong> <span class="line-through text-slate-400">$${Number(mode === 'gpl_disc' || mode === 'reset_gpl' ? nextGpl : p.priceUSD).toLocaleString('tr-TR', { maximumFractionDigits: 2 })}</span> → <strong class="text-emerald-600 dark:text-emerald-400">$${Number(nextOur).toLocaleString('tr-TR', { maximumFractionDigits: 2 })}</strong></span>`;
            }).join(' ');

            const modeLabel = mode === 'gpl_disc'
                ? `GPL Liste Fiyatından -%${pct} İskonto`
                : (mode === 'our_disc' ? `Mevcut Satış Fiyatından -%${pct} İndirim` : (mode === 'our_inc' ? `Mevcut Satış Fiyatına +%${pct} Zam` : `GPL Liste Fiyatına Eşitleme (%0)`));

            box.innerHTML = `
                <div><strong class="text-slate-900 dark:text-white">${targets.length} SKU</strong> etkilenecek · Kural: <strong class="text-emerald-600 dark:text-emerald-400">${modeLabel}</strong></div>
                <div class="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">Örnek Önizleme: ${samples}${targets.length > 3 ? `<span class="text-slate-400">+${targets.length - 3} SKU daha</span>` : ''}</div>
            `;
        }

        function saveBulkPriceUndoSnapshot() {
            _lastBulkPriceSnapshot = db.inventory.map(p => ({
                id: p.id,
                priceUSD: p.priceUSD,
                listPriceUSD: p.listPriceUSD
            }));
            document.getElementById('bd-undo-btn')?.classList.remove('hidden');
        }

        async function undoLastBulkDiscount() {
            if (!_lastBulkPriceSnapshot || !_lastBulkPriceSnapshot.length) return;
            const snapMap = new Map(_lastBulkPriceSnapshot.map(s => [s.id, s]));
            let restored = 0;
            db.inventory.forEach(p => {
                const prev = snapMap.get(p.id);
                if (prev) {
                    p.priceUSD = prev.priceUSD;
                    p.listPriceUSD = prev.listPriceUSD;
                    restored++;
                }
            });
            _lastBulkPriceSnapshot = null;
            document.getElementById('bd-undo-btn')?.classList.add('hidden');
            saveState();
            if (cloudD1.d1Bound && getCloudAdminToken()) await pushAdminStateToD1Now(false);
            previewBulkDiscountImpact();
            showToast(`${restored} ürünün önceki fiyatları geri yüklendi.`);
        }

        async function applyBulkDiscountEngine() {
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            const mode = document.getElementById('bd-mode')?.value || 'gpl_disc';
            const pct = Math.min(95, Math.max(0, parseFloat(document.getElementById('bd-pct')?.value) || 0));
            const rounding = document.getElementById('bd-round')?.value || 'int';
            const targets = getBulkDiscountTargetProducts();
            if (!targets.length) {
                showToast('Uygulanacak ürün bulunamadı.');
                return;
            }
            saveBulkPriceUndoSnapshot();
            targets.forEach(p => {
                const { nextGpl, nextOur } = computeProposedProductPrice(p, mode, pct, rounding);
                p.listPriceUSD = nextGpl;
                p.priceUSD = nextOur;
            });
            saveState();
            let d1Msg = '';
            if (cloudD1.d1Bound && getCloudAdminToken()) {
                const ok = await pushAdminStateToD1Now(false);
                if (ok) d1Msg = ' (D1 Buluta Kaydedildi ✓)';
            }
            previewBulkDiscountImpact();
            showToast(`${targets.length} ürüne toplu fiyat/iskonto uygulandı${d1Msg}.`);
        }

        async function applySelectedGplDiscount() {
            if (!selectedProductIds.size) { showToast('Önce tablodan ürün seçin.'); return; }
            const pct = Math.min(95, Math.max(0, parseFloat(document.getElementById('bulk-gpl-disc-pct')?.value) || 0));
            saveBulkPriceUndoSnapshot();
            let cnt = 0;
            db.inventory.forEach(p => {
                if (selectedProductIds.has(p.id)) {
                    const { nextGpl, nextOur } = computeProposedProductPrice(p, 'gpl_disc', pct, 'int');
                    p.listPriceUSD = nextGpl;
                    p.priceUSD = nextOur;
                    cnt++;
                }
            });
            saveState();
            if (cloudD1.d1Bound && getCloudAdminToken()) await pushAdminStateToD1Now(false);
            showToast(`Seçili ${cnt} SKU'ya GPL üzerinden -%${pct} iskonto uygulandı.`);
        }

        // =====================================================================
        // ÇOK SAĞLAM AI KOMUTA ASİSTANI İSTEMCİSİ (GEMINI + YERLEŞİK TÜRKÇE MOTOR + D1 KASA)
        // =====================================================================
        let _aicMode = 'd1';
        let _aicPendingPlans = {};

        function toggleAiVaultBody() {
            const b = document.getElementById('aic-vault-body');
            if (b) b.classList.toggle('hidden');
        }

        function setAiCommandMode(mode) {
            _aicMode = mode === 'github' ? 'github' : 'd1';
            const bD1 = document.getElementById('aic-mode-d1');
            const bGh = document.getElementById('aic-mode-github');
            const ghWrap = document.getElementById('aic-github-file-wrap');
            const banner = document.getElementById('aic-active-mode-banner');
            const inp = document.getElementById('aic-prompt-input');

            if (bD1 && bGh) {
                bD1.className = _aicMode === 'd1'
                    ? 'p-3.5 rounded-2xl border-2 border-emerald-500 bg-emerald-500/10 text-left transition-all'
                    : 'p-3.5 rounded-2xl border border-slate-200 dark:border-cyber-700 bg-slate-50 dark:bg-cyber-950 text-left transition-all';
                bGh.className = _aicMode === 'github'
                    ? 'p-3.5 rounded-2xl border-2 border-cyan-500 bg-cyan-500/10 text-left transition-all'
                    : 'p-3.5 rounded-2xl border border-slate-200 dark:border-cyber-700 bg-slate-50 dark:bg-cyber-950 text-left transition-all';
            }
            if (ghWrap) ghWrap.classList.toggle('hidden', _aicMode !== 'github');
            if (banner) {
                banner.textContent = _aicMode === 'd1'
                    ? 'Aktif Mod: D1 Canlı Operasyon (Önce Önizleme, Sonra Onay)'
                    : 'Aktif Mod: Onaylı GitHub Kod/Metin Revizyonu (Diff Önizleme + Commit)';
            }
            if (inp) {
                inp.placeholder = _aicMode === 'd1'
                    ? 'Örn: Tüm ürünlere GPL üzerinden %65 iskonto uygula veya C9300-48P-A stoğunu 30 yap...'
                    : 'Örn: Ana sayfadaki WhatsApp Destek yazısını 7/24 Kurumsal Destek yap...';
            }
        }

        function fillAiCommandPrompt(text, mode) {
            if (mode) setAiCommandMode(mode);
            const inp = document.getElementById('aic-prompt-input');
            if (inp) {
                inp.value = text;
                inp.focus();
            }
        }

        function clearAiCommandChat() {
            _aicPendingPlans = {};
            const box = document.getElementById('aic-chat-messages');
            if (box) {
                box.innerHTML = `
                    <div class="p-4 rounded-2xl bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800 space-y-1.5">
                        <div class="font-mono text-[10px] font-bold text-emerald-500 uppercase">AI Komuta Asistanı Hazır</div>
                        <p class="text-slate-700 dark:text-slate-200">Sohbet temizlendi. Yeni D1 operasyon (toplu GPL iskonto, stok, fiyat, bayi, kur) veya GitHub revizyon komutunuzu yazabilirsiniz.</p>
                    </div>`;
            }
        }

        function applyAiStatusToBadges(res) {
            const gEl = document.getElementById('aic-status-gemini');
            const ghEl = document.getElementById('aic-status-github');
            const gInp = document.getElementById('aic-cfg-gemini-key');
            const gMod = document.getElementById('aic-cfg-gemini-model');
            const ghInp = document.getElementById('aic-cfg-gh-token');
            const ghRepo = document.getElementById('aic-cfg-gh-repo');
            const ghPath = document.getElementById('aic-cfg-gh-path');

            if (gEl) {
                if (res.geminiConfigured) {
                    gEl.className = 'px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-600 dark:text-emerald-300 font-mono text-[11px] font-bold';
                    gEl.textContent = `Gemini Aktif (${res.geminiModel})`;
                } else {
                    gEl.className = 'px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-600 dark:text-cyan-300 font-mono text-[11px] font-bold';
                    gEl.textContent = 'Yerleşik Türkçe Motor Aktif';
                }
            }
            if (ghEl) {
                if (res.githubConfigured) {
                    ghEl.className = 'px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-600 dark:text-cyan-300 font-mono text-[11px] font-bold';
                    ghEl.textContent = `GitHub Bağlı (${res.githubRepo})`;
                } else {
                    ghEl.className = 'px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-cyber-800 border border-slate-300 dark:border-cyber-700 text-slate-500 font-mono text-[11px] font-bold';
                    ghEl.textContent = 'GitHub Token Girilmedi';
                }
            }
            if (gInp && res.geminiKeyHint) gInp.placeholder = `Kayıtlı: ${res.geminiKeyHint} (Değiştirmek için yazın)`;
            if (ghInp && res.githubTokenHint) ghInp.placeholder = `Kayıtlı: ${res.githubTokenHint} (Değiştirmek için yazın)`;
            if (gMod && res.geminiModel) gMod.value = res.geminiModel;
            if (ghRepo && res.githubRepo) ghRepo.value = res.githubRepo;
            if (ghPath && res.githubRootPath !== undefined) ghPath.value = res.githubRootPath;
        }

        async function refreshAiCommandStatus() {
            const gEl = document.getElementById('aic-status-gemini');
            const ghEl = document.getElementById('aic-status-github');
            if (!cloudD1.checked) {
                await pullCloudState(false, false);
            }
            if (!cloudD1.d1Bound) {
                if (gEl) {
                    gEl.className = 'px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-600 dark:text-cyan-300 font-mono text-[11px] font-bold';
                    gEl.textContent = 'Yerleşik Yerel Motor Aktif';
                }
                if (ghEl) ghEl.textContent = 'GitHub (D1 Gerekli)';
                return;
            }
            if (!getCloudAdminToken()) {
                logoutAdmin('Bulut AI Komuta Merkezini kullanmak için lütfen yeniden giriş yapın.');
                return;
            }
            const res = await cloudApiFetch('/api/admin/ai-status', 'GET');
            if (res && res._httpStatus === 401) {
                setCloudAdminToken('');
                logoutAdmin('Bulut yönetici oturumunuz yenilendi, lütfen tekrar giriş yapın.');
                return;
            }
            if (res && res.ok) {
                applyAiStatusToBadges(res);
            }
        }

        async function saveAiSecretsAndTest() {
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            if (!cloudD1.d1Bound || !getCloudAdminToken()) {
                showToast('Anahtarları D1 kasasına kaydetmek için aktif D1 bulut oturumu gereklidir.');
                return;
            }
            const btn = document.getElementById('aic-cfg-save-btn');
            const fb = document.getElementById('aic-cfg-feedback');
            const geminiKey = (document.getElementById('aic-cfg-gemini-key')?.value || '').trim();
            const geminiModel = document.getElementById('aic-cfg-gemini-model')?.value || 'gemini-2.5-flash';
            const githubToken = (document.getElementById('aic-cfg-gh-token')?.value || '').trim();
            const githubRepo = (document.getElementById('aic-cfg-gh-repo')?.value || 'cinarmhmmt-glitch/e-corp').trim();
            const githubRootPath = (document.getElementById('aic-cfg-gh-path')?.value || '').trim();

            if (btn) { btn.disabled = true; btn.innerHTML = '<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>Kaydediliyor & Test Ediliyor...</span>'; safeCreateIcons(); }

            const res = await cloudApiFetch('/api/admin/ai-config', 'POST', {
                geminiKey,
                geminiModel,
                githubToken,
                githubRepo,
                githubRootPath,
                runTest: true
            }, 25000);

            if (btn) { btn.disabled = false; btn.innerHTML = '<i data-lucide="shield-check" class="w-3.5 h-3.5"></i><span>Anahtarları D1\'e Kaydet & Bağlantıyı Test Et</span>'; safeCreateIcons(); }

            if (!res || !res.ok) {
                if (fb) {
                    fb.className = 'p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-500 font-mono text-[11px]';
                    fb.textContent = (res && (res.message || res.error)) || 'Kaydedilemedi.';
                    fb.classList.remove('hidden');
                }
                return;
            }

            const gInp = document.getElementById('aic-cfg-gemini-key'); if (gInp) gInp.value = '';
            const ghInp = document.getElementById('aic-cfg-gh-token'); if (ghInp) ghInp.value = '';
            applyAiStatusToBadges(res);

            const tr = res.testReport || {};
            const lines = [];
            if (tr.geminiMsg) lines.push(`${tr.geminiOk ? '✓' : 'ℹ'} ${tr.geminiMsg}`);
            if (tr.githubMsg) lines.push(`${tr.githubOk ? '✓' : '✗'} ${tr.githubMsg}`);
            const allGood = (tr.geminiOk !== false || !res.geminiConfigured) && (tr.githubOk !== false);

            if (fb) {
                fb.className = `p-2.5 rounded-xl font-mono text-[11px] whitespace-pre-line ${allGood ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300' : 'bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-300'}`;
                fb.textContent = lines.join('\n') || '✓ Ayarlar D1 kasasına kaydedildi.';
                fb.classList.remove('hidden');
            }
            showToast('AI & GitHub bağlantı ayarları D1 kasasına kaydedildi.');
        }

        // Yerel Mod Yedek Komut Çözücü (D1 bağlı olmasa bile tarayıcıda anında çalışır)
        function runClientLocalTurkishEngine(prompt) {
            const raw = String(prompt || '').trim();
            const low = raw.toLocaleLowerCase('tr-TR');
            const pctM = raw.match(/%\s*(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s*%/);
            const pctVal = pctM ? parseFloat((pctM[1] || pctM[2]).replace(',', '.')) : null;
            let cat = 'ALL';
            if (/switch/i.test(low)) cat = 'Switch';
            else if (/ap|kablosuz/i.test(low)) cat = 'AP';
            else if (/router/i.test(low)) cat = 'Router';
            else if (/aksesuar|psu/i.test(low)) cat = 'Aksesuar';

            if (pctVal !== null && /(gpl|liste|iskonto)/i.test(low) && !/(artır|artir|zam)/i.test(low)) {
                return {
                    ok: true, mode: 'd1', model: 'Yerel B2B Komut Motoru',
                    reply: `${cat === 'ALL' ? 'Tüm katalog' : cat} ürünlerine GPL Liste Fiyatı üzerinden -%${pctVal} toplu iskonto planı hazırlandı.`,
                    actions: [{ type: 'bulk_gpl_discount', brand: 'ALL', category: cat, discountPct: pctVal, rounding: 'int' }]
                };
            }
            if (pctVal !== null && /(fiyat|zam|artır|artir|indirim|düşür)/i.test(low)) {
                const inc = /(artır|artir|zam)/i.test(low);
                const signed = inc ? Math.abs(pctVal) : -Math.abs(pctVal);
                return {
                    ok: true, mode: 'd1', model: 'Yerel B2B Komut Motoru',
                    reply: `${cat === 'ALL' ? 'Tüm katalog' : cat} ürünlerinin satış fiyatına %${signed > 0 ? '+' + signed : signed} uygulanmak üzere plan hazırlandı.`,
                    actions: [{ type: 'bulk_price_pct', brand: 'ALL', category: cat, pct: signed }]
                };
            }
            const totalUnits = db.inventory.reduce((s, p) => s + (Number(p.stock) || 0), 0);
            return {
                ok: true, mode: 'd1', model: 'Yerel B2B Komut Motoru',
                reply: `📊 Yerel Envanter Özeti: ${db.inventory.length} SKU, toplam ${totalUnits} adet stok mevcut.`,
                actions: []
            };
        }

        function appendAiChatBubble(htmlContent) {
            const box = document.getElementById('aic-chat-messages');
            if (!box) return;
            const div = document.createElement('div');
            div.innerHTML = htmlContent;
            box.appendChild(div.firstElementChild);
            box.scrollTop = box.scrollHeight;
            safeCreateIcons();
        }

        async function submitAiCommandForm(e) {
            e.preventDefault();
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            const inp = document.getElementById('aic-prompt-input');
            const btn = document.getElementById('aic-send-btn');
            const prompt = (inp?.value || '').trim();
            if (!prompt) return;

            const targetFile = document.getElementById('aic-github-file')?.value || 'index.html';
            inp.value = '';

            appendAiChatBubble(`
                <div class="flex justify-end">
                    <div class="max-w-[85%] p-3.5 rounded-2xl rounded-tr-sm bg-slate-900 dark:bg-cyan-500/20 border border-cyan-500/30 text-white space-y-1">
                        <div class="font-mono text-[10px] text-cyan-300 font-bold uppercase">${_aicMode === 'd1' ? 'D1 Operasyon Komutu' : `GitHub Revizyon (${escapeAttr(targetFile)})`}</div>
                        <div class="leading-relaxed">${escapeAttr(prompt)}</div>
                    </div>
                </div>`);

            if (btn) { btn.disabled = true; btn.innerHTML = '<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>Analiz Ediliyor...</span>'; safeCreateIcons(); }

            let res = null;
            if (!cloudD1.checked) await pullCloudState(false, false);

            if (cloudD1.d1Bound) {
                if (!getCloudAdminToken()) {
                    if (btn) { btn.disabled = false; btn.innerHTML = '<i data-lucide="send" class="w-4 h-4"></i><span>Komutu Hazırla</span>'; safeCreateIcons(); }
                    logoutAdmin('Bulut yetki anahtarınızı almak için lütfen yeniden giriş yapın.');
                    return;
                }
                res = await cloudApiFetch('/api/admin/ai-command', 'POST', {
                    prompt,
                    mode: _aicMode,
                    targetFile
                }, 28000);

                if (res && res._httpStatus === 401) {
                    if (btn) { btn.disabled = false; btn.innerHTML = '<i data-lucide="send" class="w-4 h-4"></i><span>Komutu Hazırla</span>'; safeCreateIcons(); }
                    setCloudAdminToken('');
                    logoutAdmin('Bulut yönetici oturumunuz sona erdi, lütfen tekrar giriş yapın.');
                    return;
                }
            } else if (_aicMode === 'd1') {
                res = runClientLocalTurkishEngine(prompt);
            } else {
                res = { ok: false, message: 'GitHub revizyonu için Cloudflare D1 bağlantısı ve GitHub Token gereklidir.' };
            }

            if (btn) { btn.disabled = false; btn.innerHTML = '<i data-lucide="send" class="w-4 h-4"></i><span>Komutu Hazırla</span>'; safeCreateIcons(); }

            if (!res || !res.ok) {
                appendAiChatBubble(`
                    <div class="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 space-y-1">
                        <div class="font-mono text-[10px] font-bold uppercase">İşlem Başlatılamadı</div>
                        <div class="leading-relaxed">${escapeAttr((res && (res.message || res.error)) || 'Sunucuya ulaşılamadı.')}</div>
                    </div>`);
                return;
            }

            const planId = 'plan_' + Date.now();

            if (res.mode === 'd1') {
                const actions = Array.isArray(res.actions) ? res.actions : [];
                _aicPendingPlans[planId] = { mode: 'd1', actions };

                const actionsHtml = actions.length ? `
                    <div class="mt-3 p-3 rounded-xl bg-white dark:bg-cyber-900 border border-emerald-500/30 space-y-2">
                        <div class="font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">Uygulanacak D1 İşlem Planı (${actions.length} Adım)</div>
                        <div class="space-y-1.5 font-mono text-[11px]">
                            ${actions.map((a, idx) => `<div class="p-2 rounded-lg bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800 break-all"><span class="text-cyan-500 font-bold">#${idx + 1} ${escapeAttr(a.type)}:</span> ${escapeAttr(JSON.stringify(a))}</div>`).join('')}
                        </div>
                        <div id="${planId}-actions-bar" class="pt-1 flex items-center justify-end gap-2">
                            <button type="button" onclick="executePendingD1Plan('${planId}')" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow">
                                <i data-lucide="check-check" class="w-4 h-4"></i> Onayla ve Uygula
                            </button>
                        </div>
                    </div>` : '';

                appendAiChatBubble(`
                    <div class="p-4 rounded-2xl rounded-tl-sm bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800 space-y-1.5">
                        <div class="flex items-center justify-between">
                            <span class="font-mono text-[10px] font-bold text-emerald-500 uppercase">${escapeAttr(res.model || 'AI Komuta')}</span>
                        </div>
                        <div class="text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap">${escapeAttr(res.reply)}</div>
                        ${actionsHtml}
                    </div>`);
                return;
            }

            // GITHUB MODE RESPONSE
            const patches = Array.isArray(res.patches) ? res.patches : [];
            _aicPendingPlans[planId] = {
                mode: 'github',
                targetFile: res.targetFile,
                commitMessage: res.commitMessage,
                patches
            };

            const patchesHtml = patches.length ? `
                <div class="mt-3 p-3 rounded-xl bg-white dark:bg-cyber-900 border border-cyan-500/40 space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                        <span class="font-bold text-cyan-600 dark:text-cyan-400 uppercase">Doğrulanmış GitHub Diff (${escapeAttr(res.fullPath)} · ${patches.length} Yama)</span>
                        <span class="text-slate-400">Commit: ${escapeAttr(res.commitMessage)}</span>
                    </div>
                    <div class="space-y-2 max-h-60 overflow-y-auto">
                        ${patches.map((pt, idx) => `
                            <div class="rounded-xl border border-slate-200 dark:border-cyber-800 overflow-hidden font-mono text-[10px]">
                                <div class="px-2.5 py-1 bg-slate-100 dark:bg-cyber-950 text-slate-500 font-bold">Yama #${idx + 1}: ${escapeAttr(pt.reason || 'Revizyon')}</div>
                                <pre class="p-2 bg-rose-500/10 text-rose-700 dark:text-rose-300 overflow-x-auto whitespace-pre-wrap">- ${escapeAttr(pt.find)}</pre>
                                <pre class="p-2 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 overflow-x-auto whitespace-pre-wrap">+ ${escapeAttr(pt.replace)}</pre>
                            </div>`).join('')}
                    </div>
                    <div id="${planId}-actions-bar" class="pt-1 flex items-center justify-end gap-2">
                        <button type="button" onclick="executePendingGithubPlan('${planId}')" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow">
                            <i data-lucide="git-commit-horizontal" class="w-4 h-4"></i> Onayla ve GitHub'a Commit Et
                        </button>
                    </div>
                </div>` : `<div class="mt-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-300 text-[11px] font-mono">Dosyada tekil eşleşen kod bloğu bulunamadı. Lütfen değiştirmek istediğiniz mevcut metni biraz daha net belirtin (Örn: "Mevcut Metin" -> "Yeni Metin").</div>`;

            appendAiChatBubble(`
                <div class="p-4 rounded-2xl rounded-tl-sm bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800 space-y-1.5">
                    <div class="font-mono text-[10px] font-bold text-cyan-500 uppercase">GitHub Revizyon Planı (${escapeAttr(res.model || 'gemini')})</div>
                    <div class="text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap">${escapeAttr(res.reply)}</div>
                    ${patchesHtml}
                </div>`);
        }

        async function executePendingD1Plan(planId) {
            const plan = _aicPendingPlans[planId];
            if (!plan || !plan.actions || !plan.actions.length) return;
            const bar = document.getElementById(`${planId}-actions-bar`);
            if (bar) bar.innerHTML = `<span class="font-mono text-[11px] text-cyan-500 font-bold">Uygulanıyor...</span>`;

            if (!cloudD1.d1Bound) {
                // Local mode execution
                saveBulkPriceUndoSnapshot();
                let applied = 0;
                plan.actions.forEach(a => {
                    if (a.type === 'bulk_gpl_discount') {
                        db.inventory.forEach(p => {
                            if ((a.category === 'ALL' || !a.category || p.category === a.category)) {
                                const gpl = Number(p.listPriceUSD) > 0 ? Number(p.listPriceUSD) : Number(p.priceUSD);
                                p.listPriceUSD = gpl;
                                p.priceUSD = roundBulkPriceVal(gpl * (1 - Number(a.discountPct) / 100), 'int');
                            }
                        });
                        applied++;
                    } else if (a.type === 'bulk_price_pct') {
                        db.inventory.forEach(p => {
                            if ((a.category === 'ALL' || !a.category || p.category === a.category)) {
                                p.priceUSD = roundBulkPriceVal(Number(p.priceUSD) * (1 + Number(a.pct) / 100), 'int');
                            }
                        });
                        applied++;
                    }
                });
                saveState();
                delete _aicPendingPlans[planId];
                if (bar) bar.innerHTML = `<div class="w-full p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 font-mono text-[11px] font-bold">✓ ${applied} işlem yerel veritabanına uygulandı.</div>`;
                return;
            }

            const res = await cloudApiFetch('/api/admin/ai-execute-d1', 'POST', { actions: plan.actions }, 18000);
            if (!res || !res.ok) {
                if (bar) bar.innerHTML = `<span class="font-mono text-[11px] text-rose-500 font-bold">Hata: ${escapeAttr((res && (res.message || res.error)) || 'Uygulanamadı')}</span>`;
                return;
            }
            saveBulkPriceUndoSnapshot();
            if (res.state) {
                applyCloudStateToLocal(res.state, res.version, 'admin');
            }
            delete _aicPendingPlans[planId];
            if (bar) {
                bar.innerHTML = `<div class="w-full p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 font-mono text-[11px] space-y-1"><div class="font-bold">✓ ${res.appliedCount} işlem D1 Bulut Veritabanına uygulandı:</div>${(res.logs || []).map(l => `<div>• ${escapeAttr(l)}</div>`).join('')}</div>`;
            }
            showToast(`AI Komuta: ${res.appliedCount} değişiklik D1 bulutunda canlı yayınlandı.`);
        }

        async function executePendingGithubPlan(planId) {
            const plan = _aicPendingPlans[planId];
            if (!plan || !plan.patches || !plan.patches.length) return;
            const bar = document.getElementById(`${planId}-actions-bar`);
            if (bar) bar.innerHTML = `<span class="font-mono text-[11px] text-cyan-500 font-bold">GitHub'a commit gönderiliyor...</span>`;

            const res = await cloudApiFetch('/api/admin/github-commit', 'POST', {
                targetFile: plan.targetFile,
                commitMessage: plan.commitMessage,
                patches: plan.patches
            }, 22000);

            if (!res || !res.ok) {
                if (bar) bar.innerHTML = `<span class="font-mono text-[11px] text-rose-500 font-bold">Commit Hatası: ${escapeAttr((res && (res.message || res.error)) || 'Gönderilemedi')}</span>`;
                return;
            }
            delete _aicPendingPlans[planId];
            if (bar) {
                bar.innerHTML = `<div class="w-full p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 font-mono text-[11px]">✓ GitHub commit başarılı (${escapeAttr(res.fullPath)})! Cloudflare Pages ~20 sn içinde otomatik yayınlayacak. ${res.commitUrl ? `<a href="${escapeAttr(res.commitUrl)}" target="_blank" rel="noopener noreferrer" class="underline font-bold ml-1">Commit'i Gör ↗</a>` : ''}</div>`;
            }
            showToast('GitHub commit gönderildi! Cloudflare Pages otomatik güncelleniyor.');
        }

        // =====================================================================
        // ÇÖP KUTUSU & TÜM BİRİMLER İÇİN GÜVENLİ SİLME / GERİ YÜKLEME MOTORU
        // (Sipariş & Proforma, Ürün / SKU, B2B Bayi, AI Talepleri)
        // =====================================================================
        let activeTrashFilter = 'ALL';

        function ensureTrashArray() {
            if (!db) return [];
            if (!Array.isArray(db.trash)) db.trash = [];
            return db.trash;
        }

        function pushToTrash(type, label, sublabel, dataObj) {
            ensureTrashArray();
            db.trash.unshift({
                trashId: 'tr_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
                type,
                label: String(label || 'Kayıt'),
                sublabel: String(sublabel || ''),
                deletedAt: new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toTimeString().slice(0, 5),
                data: JSON.parse(JSON.stringify(dataObj))
            });
            if (db.trash.length > 200) db.trash = db.trash.slice(0, 200);
        }

        function deleteAdminOrder(orderId) {
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            const ord = db.orders.find(o => o.id === orderId);
            if (!ord) return;
            if (!confirm(`${ord.id} (${ord.company}) siparişini / proformasını silip Çöp Kutusuna taşımak istiyor musunuz?`)) return;
            pushToTrash('order', `${ord.id} · ${ord.company}`, `${ord.date} · ${(ord.items || []).length} kalem · ${ord.status}`, ord);
            db.orders = db.orders.filter(o => o.id !== orderId);
            saveState();
            showToast(`${ord.id} Çöp Kutusuna taşındı.`);
        }

        function deleteCurrentProformaOrder() {
            if (!currentOpenProformaId) return;
            const targetId = currentOpenProformaId;
            const ord = db.orders.find(o => o.id === targetId);
            if (!ord) return;
            if (!confirm(`${ord.id} (${ord.company}) proformasını silip Çöp Kutusuna taşımak istiyor musunuz?`)) return;
            pushToTrash('order', `${ord.id} · ${ord.company}`, `${ord.date} · ${(ord.items || []).length} kalem · ${ord.status}`, ord);
            db.orders = db.orders.filter(o => o.id !== targetId);
            closeProformaModal();
            saveState();
            showToast(`${ord.id} Çöp Kutusuna taşındı.`);
        }

        function deleteAiRequest(reqId) {
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            const req = db.aiRequests.find(r => r.id === reqId);
            if (!req) return;
            if (!confirm(`${req.id} (${req.title}) talebini silip Çöp Kutusuna taşımak istiyor musunuz?`)) return;
            pushToTrash('aiRequest', `${req.id} · ${req.title}`, `${req.company || ''} · ${req.type || 'Pre-Sales'}`, req);
            db.aiRequests = db.aiRequests.filter(r => r.id !== reqId);
            saveState();
            showToast(`${req.id} Çöp Kutusuna taşındı.`);
        }

        // Mevcut ürün, toplu ürün ve bayi silme işlemlerini Çöp Kutusuna yönlendir
        deleteAdminProduct = function (id) {
            const p = db.inventory.find(x => x.id === id);
            if (!p) return;
            if (!confirm(`${p.sku} (${p.title}) ürününü silip Çöp Kutusuna taşımak istiyor musunuz?`)) return;
            pushToTrash('product', `${p.sku} · ${p.title}`, `${p.brand} · ${p.category} · Stok: ${p.stock} · $${p.priceUSD}`, p);
            db.inventory = db.inventory.filter(x => x.id !== id);
            selectedProductIds.delete(id);
            saveState();
            showToast(`${p.sku} Çöp Kutusuna taşındı.`);
        };

        applyBulkDelete = function () {
            const count = selectedProductIds.size;
            if (!count) return;
            if (!confirm(`Seçili ${count} ürünü silip Çöp Kutusuna taşımak istiyor musunuz?`)) return;
            db.inventory.forEach(p => {
                if (selectedProductIds.has(p.id)) {
                    pushToTrash('product', `${p.sku} · ${p.title}`, `${p.brand} · ${p.category} · Stok: ${p.stock} · $${p.priceUSD}`, p);
                }
            });
            db.inventory = db.inventory.filter(p => !selectedProductIds.has(p.id));
            selectedProductIds.clear();
            saveState();
            showToast(`${count} SKU Çöp Kutusuna taşındı.`);
        };

        deleteAdminDealer = function () {
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            const id = document.getElementById('adm-dl-id').value;
            if (!id) return;
            const d = db.dealers.find(x => x.id === id);
            if (!d) return;
            if (!confirm(`${d.company} bayi kaydını silip Çöp Kutusuna taşımak istiyor musunuz?`)) return;
            pushToTrash('dealer', `${d.company} (${d.username})`, `${d.vkn || ''} · Yetkili: ${d.contact || '—'} · Kademe: ${d.tier}`, d);
            db.dealers = db.dealers.filter(x => x.id !== id);
            if (activeDealerId === id) {
                activeDealerId = null;
                sessionStorage.removeItem('ecorp_dealer_id');
            }
            saveState();
            closeAdminDealerEditModal();
            showToast(`${d.company} Çöp Kutusuna taşındı.`);
        };

        function setAdminTrashFilter(typeKey) {
            activeTrashFilter = typeKey;
            renderAdminTrash();
        }

        function getTrashTypeMeta(t) {
            if (t === 'order') return { label: 'Sipariş & Proforma', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30', icon: 'file-spreadsheet' };
            if (t === 'product') return { label: 'Ürün / SKU', cls: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/30', icon: 'package' };
            if (t === 'dealer') return { label: 'B2B Bayi', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30', icon: 'building-2' };
            if (t === 'aiRequest') return { label: 'AI Talebi', cls: 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/30', icon: 'cpu' };
            return { label: 'Birim', cls: 'bg-slate-200 text-slate-600 border-slate-300', icon: 'archive' };
        }

        function renderAdminTrash() {
            const trash = ensureTrashArray();
            const badge = document.getElementById('adm-badge-trash');
            if (badge) badge.textContent = trash.length;

            const pillsEl = document.getElementById('adm-trash-filter-pills');
            const listEl = document.getElementById('adm-trash-list');
            const emptyBtn = document.getElementById('adm-empty-trash-btn');
            if (emptyBtn) emptyBtn.classList.toggle('opacity-50', trash.length === 0);
            if (!pillsEl || !listEl) return;

            const filters = [
                { key: 'ALL', label: `Tümü (${trash.length})` },
                { key: 'order', label: `Sipariş & Proforma (${trash.filter(x => x.type === 'order').length})` },
                { key: 'product', label: `Ürün / SKU (${trash.filter(x => x.type === 'product').length})` },
                { key: 'dealer', label: `Bayi (${trash.filter(x => x.type === 'dealer').length})` },
                { key: 'aiRequest', label: `AI Talebi (${trash.filter(x => x.type === 'aiRequest').length})` }
            ];
            pillsEl.innerHTML = filters.map(f => `
                <button type="button" onclick="setAdminTrashFilter('${f.key}')" class="px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${activeTrashFilter === f.key ? 'bg-rose-500 text-white border-rose-500' : 'bg-white dark:bg-cyber-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-cyber-800 hover:border-rose-500/40'}">
                    ${f.label}
                </button>`).join('');

            const filtered = activeTrashFilter === 'ALL' ? trash : trash.filter(x => x.type === activeTrashFilter);
            if (!filtered.length) {
                listEl.innerHTML = `
                    <div class="bg-white dark:bg-cyber-900 border border-slate-200 dark:border-cyber-800 rounded-3xl p-12 text-center space-y-2">
                        <div class="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-cyber-800 flex items-center justify-center mx-auto text-slate-400">
                            <i data-lucide="trash-2" class="w-6 h-6"></i>
                        </div>
                        <div class="font-bold text-sm text-slate-800 dark:text-white">Çöp kutusu boş</div>
                        <p class="text-xs text-slate-500 dark:text-slate-400">Silinen sipariş, proforma, ürün, bayi veya AI talepleri burada listelenir.</p>
                    </div>`;
                safeCreateIcons();
                return;
            }

            listEl.innerHTML = filtered.map(item => {
                const meta = getTrashTypeMeta(item.type);
                return `
                    <div class="p-4 rounded-2xl bg-white dark:bg-cyber-900 border border-slate-200 dark:border-cyber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                        <div class="flex items-start gap-3 min-w-0 flex-1">
                            <div class="w-10 h-10 rounded-xl border ${meta.cls} flex items-center justify-center shrink-0">
                                <i data-lucide="${meta.icon}" class="w-4 h-4"></i>
                            </div>
                            <div class="min-w-0">
                                <div class="flex flex-wrap items-center gap-2">
                                    <span class="px-2 py-0.5 rounded-md border font-mono text-[10px] font-bold ${meta.cls}">${meta.label}</span>
                                    <span class="font-mono text-[10px] text-slate-400">Silinme: ${escapeAttr(item.deletedAt || '—')}</span>
                                </div>
                                <div class="font-bold text-xs sm:text-sm text-slate-900 dark:text-white mt-1 truncate">${escapeAttr(item.label)}</div>
                                ${item.sublabel ? `<div class="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">${escapeAttr(item.sublabel)}</div>` : ''}
                            </div>
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                            <button type="button" onclick="restoreTrashItem('${escapeAttr(item.trashId)}')" class="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 text-emerald-600 dark:text-emerald-300 hover:text-slate-950 border border-emerald-500/30 font-extrabold text-xs flex items-center gap-1.5 transition-colors">
                                <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i> Geri Yükle
                            </button>
                            <button type="button" onclick="permanentlyDeleteTrashItem('${escapeAttr(item.trashId)}')" class="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/30 font-bold text-xs flex items-center gap-1 transition-colors" title="Kalıcı Olarak Sil">
                                <i data-lucide="x" class="w-3.5 h-3.5"></i> Kalıcı Sil
                            </button>
                        </div>
                    </div>`;
            }).join('');
            safeCreateIcons();
        }

        function restoreTrashItem(trashId) {
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            const trash = ensureTrashArray();
            const idx = trash.findIndex(x => x.trashId === trashId);
            if (idx === -1) return;
            const entry = trash[idx];
            const d = entry.data;
            if (!d) return;

            if (entry.type === 'order') {
                if (!db.orders.some(o => o.id === d.id)) db.orders.unshift(d);
            } else if (entry.type === 'product') {
                if (db.inventory.some(p => p.id === d.id)) d.id = Date.now();
                if (!db.inventory.some(p => p.sku === d.sku)) db.inventory.unshift(d);
            } else if (entry.type === 'dealer') {
                if (!db.dealers.some(x => x.id === d.id || x.username === d.username)) db.dealers.unshift(d);
            } else if (entry.type === 'aiRequest') {
                if (!db.aiRequests.some(r => r.id === d.id)) db.aiRequests.unshift(d);
            }

            trash.splice(idx, 1);
            saveState();
            showToast(`"${entry.label}" başarıyla geri yüklendi.`);
        }

        function permanentlyDeleteTrashItem(trashId) {
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            const trash = ensureTrashArray();
            const item = trash.find(x => x.trashId === trashId);
            if (!item) return;
            if (!confirm(`"${item.label}" kaydını kalıcı olarak silmek istiyor musunuz? Bu işlem geri alınamaz.`)) return;
            db.trash = trash.filter(x => x.trashId !== trashId);
            saveState();
            showToast('Kayıt kalıcı olarak silindi.');
        }

        function emptyTrashBin() {
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            const trash = ensureTrashArray();
            if (!trash.length) { showToast('Çöp kutusu zaten boş.'); return; }
            if (!confirm(`Çöp kutusundaki tüm ${trash.length} kaydı kalıcı olarak silmek istediğinize emin misiniz?`)) return;
            db.trash = [];
            saveState();
            showToast('Çöp kutusu tamamen boşaltıldı.');
        }

        // =====================================================================
        // B2B BAYİ ONAY SİSTEMİ & EKSİKSİZ BAŞVURU DOĞRULAMA MOTORU
        // =====================================================================
        function showDealerRegFeedback(msg, isSuccess) {
            const fb = document.getElementById('dr-feedback');
            if (!fb) return;
            fb.textContent = msg;
            fb.className = `p-2.5 rounded-xl font-semibold text-xs ${isSuccess ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/15 border border-rose-500/30 text-rose-500'}`;
            fb.classList.remove('hidden');
        }

        // Bayi girişinde onay bekleyen / reddedilen hesaplar için net Türkçe mesaj
        const _prevSubmitDealerLogin = submitDealerLogin;
        submitDealerLogin = async function (e) {
            if (cloudD1.d1Bound) return _prevSubmitDealerLogin(e);
            e.preventDefault();
            ensureAccountSchemaDefaults();
            const u = document.getElementById('dl-user').value.trim().toLowerCase();
            const p = document.getElementById('dl-pass').value;
            const errBox = document.getElementById('dl-error');
            const found = db.dealers.find(d => d.username.toLowerCase() === u || (d.email && d.email.toLowerCase() === u));
            if (!found) {
                errBox.textContent = 'Bayi kullanıcı adı veya parola hatalı.';
                errBox.classList.remove('hidden');
                return;
            }
            if (found.approvalStatus === 'pending') {
                errBox.textContent = 'Bayi başvurunuz henüz yönetici onayında bekliyor. Onaylandıktan sonra giriş yapabilirsiniz.';
                errBox.classList.remove('hidden');
                return;
            }
            if (found.approvalStatus === 'rejected') {
                errBox.textContent = 'Bayi başvurunuz reddedilmiştir. Detaylı bilgi için satış masamızla iletişime geçebilirsiniz.';
                errBox.classList.remove('hidden');
                return;
            }
            if (found.active === false) {
                errBox.textContent = 'Bu bayi hesabı pasif durumdadır. Lütfen kurumsal satış masamızla iletişime geçin.';
                errBox.classList.remove('hidden');
                return;
            }
            return _prevSubmitDealerLogin(e);
        };

        // Bayi kayıt formu: Ayrı Vergi Dairesi & Vergi No + Sözleşme & KVKK Zorunlu + Mail/Tel/WhatsApp İzinleri
        submitDealerRegister = async function (e) {
            e.preventDefault();
            ensureAccountSchemaDefaults();
            const company = (document.getElementById('dr-company')?.value || '').trim();
            const taxOffice = (document.getElementById('dr-tax-office')?.value || '').trim();
            const taxNumber = (document.getElementById('dr-tax-number')?.value || '').replace(/\D+/g, '');
            const vkn = formatCombinedVkn(taxOffice, taxNumber);
            const contact = (document.getElementById('dr-contact')?.value || '').trim();
            const email = (document.getElementById('dr-email')?.value || '').trim();
            const phone = (document.getElementById('dr-phone')?.value || '').trim();
            const address = (document.getElementById('dr-address')?.value || '').trim();
            const username = (document.getElementById('dr-user')?.value || '').trim().toLowerCase();
            const password = document.getElementById('dr-pass')?.value || '';

            const cTerms = Boolean(document.getElementById('dr-consent-terms')?.checked);
            const cKvkk = Boolean(document.getElementById('dr-consent-kvkk')?.checked);
            const cEmail = Boolean(document.getElementById('dr-consent-email')?.checked);
            const cPhone = Boolean(document.getElementById('dr-consent-phone')?.checked);
            const cWa = Boolean(document.getElementById('dr-consent-whatsapp')?.checked);

            if (!company || !taxOffice || !/^\d{10,11}$/.test(taxNumber) || !contact || !email || !phone || !address || username.length < 3 || password.length < 6) {
                showDealerRegFeedback('Lütfen resmi firma ünvanı, vergi dairesi, 10 veya 11 haneli vergi numarası, yetkili, e-posta, telefon, adres, kullanıcı adı (min 3 krk) ve parola (min 6 krk) alanlarını eksiksiz doldurun.', false);
                return;
            }
            if (!cTerms || !cKvkk) {
                showDealerRegFeedback('Kayıt işlemini tamamlamak için Kullanım Koşulları ve 6698 Sayılı KVKK Aydınlatma Metni onay kutularını işaretlemeniz gerekmektedir.', false);
                return;
            }

            const appliedAt = new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toTimeString().slice(0, 5);
            const consents = { terms: true, kvkk: true, email: cEmail, phone: cPhone, whatsapp: cWa, consentedAt: appliedAt };

            if (cloudD1.d1Bound) {
                const res = await cloudApiFetch('/api/dealer/register', 'POST', {
                    username, password, company, taxOffice, taxNumber, vkn, contact, email, phone, address, consents
                });
                if (!res || !res.ok) {
                    showDealerRegFeedback((res && (res.error || res.message)) || 'Başvuru kaydedilemedi.', false);
                    return;
                }
                document.getElementById('dealer-register-form')?.reset();
                showDealerRegFeedback('✓ Bayi başvurunuz, vergi bilgileriniz ve KVKK tercihleriniz kaydedilerek yönetici onayına gönderildi. Onaylandıktan sonra giriş yapabilirsiniz.', true);
                showToast('Bayi başvurunuz yönetici onayına iletildi.');
                if (res.dealer) notifyDealerRegistrationChannels(res.dealer, false);
                return;
            }

            if (db.dealers.some(d => d.username.toLowerCase() === username)) {
                showDealerRegFeedback('Bu kullanıcı adı zaten kayıtlı. Lütfen farklı bir kullanıcı adı seçin.', false);
                return;
            }
            const passHash = await hashDealerPassword(password);
            const newDealer = {
                id: 'd' + Date.now(),
                username,
                passHash,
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
            db.dealers.unshift(newDealer);
            db.notifications.unshift({
                id: Date.now(),
                icon: 'user-check',
                color: 'text-amber-400',
                title: `Onay Bekleyen Bayi Başvurusu: ${newDealer.company}`,
                desc: `${newDealer.vkn} · Yetkili: ${newDealer.contact} · ${newDealer.phone}`,
                time: 'Az önce',
                tab: 'settings'
            });
            saveState();
            document.getElementById('dealer-register-form')?.reset();
            showDealerRegFeedback('✓ Bayi başvurunuz alındı ve yönetici onayına gönderildi. Onaylandıktan sonra kullanıcı adı ve şifrenizle giriş yapabilirsiniz.', true);
            showToast(`${newDealer.company} başvurusu yönetici onayına gönderildi.`);
            notifyDealerRegistrationChannels(newDealer, false);
        };

        // Admin Paneli: Onay Bekleyen Bayiler Listesi + Onayla / Reddet Fonksiyonları
        function approvePendingDealer(dealerId) {
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            const d = db.dealers.find(x => x.id === dealerId);
            if (!d) return;
            const tierSel = document.getElementById('pend-tier-' + dealerId);
            if (tierSel && tierSel.value) d.tier = tierSel.value;
            d.active = true;
            d.approvalStatus = 'approved';
            d.approvedAt = new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toTimeString().slice(0, 5);
            saveState();
            showToast(`${d.company} bayi başvurusu onaylandı ve girişe açıldı.`);
        }

        function rejectPendingDealer(dealerId) {
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            const d = db.dealers.find(x => x.id === dealerId);
            if (!d) return;
            if (!confirm(`${d.company} bayi başvurusunu reddedip Çöp Kutusuna taşımak istiyor musunuz?`)) return;
            d.active = false;
            d.approvalStatus = 'rejected';
            pushToTrash('dealer', `[Reddedildi] ${d.company} (${d.username})`, `${d.vkn || ''} · Yetkili: ${d.contact || '—'} · ${d.phone || ''}`, d);
            db.dealers = db.dealers.filter(x => x.id !== dealerId);
            saveState();
            showToast(`${d.company} başvurusu reddedildi ve Çöp Kutusuna taşındı.`);
        }

        function renderPendingDealerApprovals() {
            ensureAccountSchemaDefaults();
            const pending = db.dealers.filter(d => d.approvalStatus === 'pending');
            const sideBadge = document.getElementById('adm-badge-pending-dealers');
            const cntPill = document.getElementById('adm-pending-dealers-count');
            const listEl = document.getElementById('adm-pending-dealers-list');

            if (sideBadge) {
                sideBadge.textContent = pending.length;
                sideBadge.classList.toggle('hidden', pending.length === 0);
            }
            if (cntPill) cntPill.textContent = `${pending.length} Bekleyen`;
            if (!listEl) return;

            if (!pending.length) {
                listEl.innerHTML = `<div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-cyber-950 border border-dashed border-slate-200 dark:border-cyber-800 text-center text-xs text-slate-400">Şu an yönetici onayı bekleyen yeni bayi başvurusu yok.</div>`;
                return;
            }

            listEl.innerHTML = pending.map(d => `
                <div class="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/30 space-y-2.5 text-xs">
                    <div class="flex flex-wrap items-start justify-between gap-2">
                        <div class="min-w-0">
                            <div class="flex flex-wrap items-center gap-2">
                                <span class="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-mono text-[9px] font-black">ONAY BEKLİYOR</span>
                                <strong class="text-sm text-slate-900 dark:text-white">${escapeAttr(d.company)}</strong>
                            </div>
                            <div class="font-mono text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                                Kullanıcı: <strong class="text-cyan-600 dark:text-cyan-400">${escapeAttr(d.username)}</strong> · VKN: ${escapeAttr(d.vkn)}
                            </div>
                            <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                Yetkili: <strong>${escapeAttr(d.contact)}</strong> · ${escapeAttr(d.email || '—')} · ${escapeAttr(d.phone || '—')}
                            </div>
                            ${d.address ? `<div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Adres: ${escapeAttr(d.address)}</div>` : ''}${formatDealerConsentsBadgesHtml(d)}
                        </div>
                        <span class="font-mono text-[10px] text-slate-400 shrink-0">${escapeAttr(d.appliedAt || 'Yeni')}</span>
                    </div>
                    <div class="pt-2 border-t border-amber-500/20 flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-2">
                            <span class="font-mono text-[10px] text-slate-500">Atanacak Kademe:</span>
                            <select id="pend-tier-${escapeAttr(d.id)}" class="px-2.5 py-1.5 rounded-xl bg-white dark:bg-cyber-900 border border-slate-200 dark:border-cyber-700 font-bold text-xs">
                                <option value="standard" selected>Standart Kurumsal</option>
                                <option value="gold">Gold Partner</option>
                                <option value="integrator">Sistem Entegratörü</option>
                            </select>
                        </div>
                        <div class="flex items-center gap-1.5">
                            <button type="button" onclick="approvePendingDealer('${escapeAttr(d.id)}')" class="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1 transition-colors">
                                <i data-lucide="check" class="w-3.5 h-3.5"></i> Onayla &amp; Aktifleştir
                            </button>
                            <button type="button" onclick="rejectPendingDealer('${escapeAttr(d.id)}')" class="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/30 font-bold text-xs flex items-center gap-1 transition-colors">
                                <i data-lucide="x" class="w-3.5 h-3.5"></i> Reddet
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
            safeCreateIcons();
        }

        // renderAdminSettings'i onay bekleyenleri ayirip gosterecek sekilde genislet
        const _prevRenderAdminSettingsForApproval = renderAdminSettings;
        renderAdminSettings = function () {
            _prevRenderAdminSettingsForApproval();
            renderPendingDealerApprovals();
            const listEl = document.getElementById('adm-dealers-list');
            if (listEl) {
                const approvedOrExisting = db.dealers.filter(d => d.approvalStatus !== 'pending');
                listEl.innerHTML = approvedOrExisting.map(d => `
                    <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-cyber-950 border ${d.active === false ? 'border-rose-500/40 opacity-75' : 'border-slate-200 dark:border-cyber-800'} flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-2">
                                <span class="font-bold truncate text-slate-900 dark:text-white">${escapeAttr(d.company)}</span>
                                ${d.active === false ? '<span class="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 font-mono text-[9px] font-bold">PASİF</span>' : '<span class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500 font-mono text-[9px] font-bold">ONAYLI</span>'}
                            </div>
                            <div class="font-mono text-[10px] text-slate-500 truncate mt-0.5">
                                Kullanıcı: <strong class="text-cyan-600 dark:text-cyan-400">${escapeAttr(d.username)}</strong> · ${escapeAttr(d.vkn)} · Yetkili: ${escapeAttr(d.contact || '—')}
                            </div>
                            ${(d.email || d.phone) ? `<div class="font-mono text-[10px] text-slate-400 truncate mt-0.5">${escapeAttr(d.email || '')}${d.email && d.phone ? ' · ' : ''}${escapeAttr(d.phone || '')}</div>` : ''}${formatDealerConsentsBadgesHtml(d)}
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button type="button" onclick="openAdminDealerEditModal('${escapeAttr(d.id)}')" title="Bayi Bilgilerini, Kullanıcı Adını & Şifresini Düzenle" class="px-2.5 py-1.5 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 font-bold transition-colors flex items-center gap-1">
                                <i data-lucide="pencil" class="w-3.5 h-3.5"></i> Düzenle
                            </button>
                            <button type="button" onclick="notifyDealerRegistrationChannelsById('${escapeAttr(d.id)}')" title="WhatsApp / E-posta İlet" class="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500 hover:text-slate-950 transition-colors">
                                <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
                            </button>
                            <select onchange="changeDealerTier('${escapeAttr(d.id)}', this.value)" aria-label="Bayi Kademesi" class="px-2.5 py-1.5 rounded-xl bg-white dark:bg-cyber-900 border border-slate-200 dark:border-cyber-700 font-bold text-xs">
                                <option value="standard" ${d.tier === 'standard' ? 'selected' : ''}>Standart</option>
                                <option value="gold" ${d.tier === 'gold' ? 'selected' : ''}>Gold</option>
                                <option value="integrator" ${d.tier === 'integrator' ? 'selected' : ''}>Entegratör</option>
                            </select>
                        </div>
                    </div>
                `).join('');
                safeCreateIcons();
            }
        };

        // =====================================================================
        // STOK_HNO.XLSX (70 SKU) OTOMATİK ENTEGRASYON & D1 SENKRON KÖPRÜSÜ
        // =====================================================================
        function mergeStokHnoProductsIntoDb() {
            if (!db || !db.settings || !Array.isArray(db.inventory)) return false;
            if (db.settings.stokHnoV18Merged) return false;
            const freshInv = getInitialDatabase().inventory || [];
            let changed = 0;
            freshInv.forEach(fp => {
                const ex = db.inventory.find(x => String(x.sku || '').toUpperCase() === String(fp.sku || '').toUpperCase());
                if (ex) {
                    if (Number(fp.id) >= 2001 || ['C9200L-24P-4G-E','C9200L-24P-4X-E','C9200L-48T-4G-E','C9300-48P-A','C9300L-24P-4X-E','C9300L-48P-4X-E'].includes(fp.sku)) {
                        ex.stock = fp.stock;
                        ex.listPriceUSD = fp.listPriceUSD;
                        ex.priceUSD = fp.priceUSD;
                        ex.ports = fp.ports || ex.ports;
                        ex.compatible = fp.compatible || ex.compatible;
                        if (Array.isArray(fp.configOptions) && fp.configOptions.length && (!Array.isArray(ex.configOptions) || !ex.configOptions.length)) {
                            ex.configOptions = fp.configOptions;
                        }
                        changed++;
                    }
                } else {
                    db.inventory.push(fp);
                    changed++;
                }
            });
            db.settings.stokHnoV18Merged = true;
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch (e) {}
            return changed > 0;
        }

        const _origApplyCloudStateV18 = applyCloudStateToLocal;
        applyCloudStateToLocal = function (remoteState, version, role) {
            _origApplyCloudStateV18(remoteState, version, role);
            if (role === 'admin' && !db.settings.stokHnoV18Merged) {
                const didMerge = mergeStokHnoProductsIntoDb();
                if (didMerge) {
                    refreshAllUI();
                    pushAdminStateToD1Now(false).then(ok => {
                        if (ok) showToast('STOK_HNO.xlsx dosyasındaki 70 kurumsal donanım D1 bulut veritabanına otomatik eklendi.');
                    });
                }
            }
        };

        if (mergeStokHnoProductsIntoDb()) {
            refreshAllUI();
        }

        // =====================================================================
        // MODÜL 8: REKLAM, SOSYAL MEDYA BANNER & KAMPANYA STÜDYOSU MOTORU
        // (Enterprise Corporation Technology — Next-Gen Enterprise Solutions)
        // =====================================================================
        let _adStudioLogoImg = null;

        function ensureAdStudioLogoLoaded(cb) {
            if (_adStudioLogoImg && _adStudioLogoImg.complete) {
                if (cb) cb();
                return;
            }
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => { _adStudioLogoImg = img; if (cb) cb(); };
            img.onerror = () => { if (cb) cb(); };
            img.src = '/assets/logo-512.png?v=2026v23';
        }

        function initAdStudioTab() {
            const sel = document.getElementById('ads-sku');
            if (sel) {
                const prev = sel.value;
                const opts = [`<option value="__BRAND__">★ Genel Marka Lansmanı (Enterprise Corporation Technology)</option>`];
                db.inventory.filter(p => p.active !== false).forEach(p => {
                    opts.push(`<option value="${escapeAttr(p.sku)}">${escapeAttr(p.sku)} — ${escapeAttr(p.title.slice(0, 48))} ($${Number(p.priceUSD).toLocaleString('tr-TR')})</option>`);
                });
                sel.innerHTML = opts.join('');
                if (prev && Array.from(sel.options).some(o => o.value === prev)) sel.value = prev;
            }
            ensureAdStudioLogoLoaded(() => renderAdStudioCanvas());
        }

        function handleAdStudioSkuChange() {
            const skuVal = document.getElementById('ads-sku')?.value || '__BRAND__';
            const hl = document.getElementById('ads-headline');
            const sub = document.getElementById('ads-subline');
            const bdg = document.getElementById('ads-badge');
            const cta = document.getElementById('ads-cta');

            if (skuVal === '__BRAND__') {
                if (hl) hl.value = 'Next-Gen Enterprise Solutions';
                if (sub) sub.value = 'Kurumsal Ağ, Veri Merkezi & AI Sunucu Teçhizatında Canlı B2B Stok';
                if (bdg) bdg.value = 'STOKTAN TESLİM · B2B PORTAL';
                if (cta) cta.value = 'Hemen İncele → e-corptech.com/tanitim';
            } else {
                const p = db.inventory.find(x => x.sku === skuVal);
                if (p) {
                    if (hl) hl.value = `${p.brand} ${p.sku}`;
                    if (sub) sub.value = p.title;
                    const hasGpl = Number(p.listPriceUSD) > Number(p.priceUSD);
                    const disc = hasGpl ? Math.round((1 - p.priceUSD / p.listPriceUSD) * 100) : 0;
                    if (bdg) bdg.value = disc > 0 ? `STOKTA (${p.stock} ADET) · -%${disc} GPL İSKONTO` : `STOKTAN HEMEN TESLİM · ${p.stock} ADET`;
                    if (cta) cta.value = 'Anında Resmi Proforma → e-corptech.com';
                }
            }
            renderAdStudioCanvas();
        }

        function drawRoundedRectPath(ctx, x, y, w, h, r) {
            const rad = Math.min(r, w / 2, h / 2);
            ctx.beginPath();
            ctx.moveTo(x + rad, y);
            ctx.arcTo(x + w, y, x + w, y + h, rad);
            ctx.arcTo(x + w, y + h, x, y + h, rad);
            ctx.arcTo(x, y + h, x, y, rad);
            ctx.arcTo(x, y, x + w, y, rad);
            ctx.closePath();
        }

        function drawWrappedCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
            const words = String(text || '').split(/\s+/);
            let line = '';
            let curY = y;
            let linesDrawn = 0;
            for (let n = 0; n < words.length; n++) {
                const testLine = line ? line + ' ' + words[n] : words[n];
                if (ctx.measureText(testLine).width > maxWidth && line) {
                    ctx.fillText(line, x, curY);
                    line = words[n];
                    curY += lineHeight;
                    linesDrawn++;
                    if (linesDrawn >= maxLines - 1) break;
                } else {
                    line = testLine;
                }
            }
            if (line) {
                ctx.fillText(line, x, curY);
                curY += lineHeight;
            }
            return curY;
        }

        function renderAdStudioCanvas() {
            const canvas = document.getElementById('ads-preview-canvas');
            if (!canvas) return;
            const fmt = document.getElementById('ads-format')?.value || 'landscape';
            const theme = document.getElementById('ads-theme')?.value || 'cyber';
            const skuVal = document.getElementById('ads-sku')?.value || '__BRAND__';
            const headline = document.getElementById('ads-headline')?.value || 'Next-Gen Enterprise Solutions';
            const subline = document.getElementById('ads-subline')?.value || '';
            const badge = document.getElementById('ads-badge')?.value || 'ENTERPRISE B2B';
            const cta = document.getElementById('ads-cta')?.value || 'e-corptech.com';
            const showPrice = document.getElementById('ads-show-price')?.checked ?? true;

            let W = 1200, H = 628;
            if (fmt === 'square') { W = 1080; H = 1080; }
            else if (fmt === 'story') { W = 1080; H = 1920; }
            canvas.width = W;
            canvas.height = H;
            const dimLbl = document.getElementById('ads-dim-label');
            if (dimLbl) dimLbl.textContent = `${W} × ${H} px`;

            const ctx = canvas.getContext('2d');
            const palettes = {
                cyber:     { bg1: '#040812', bg2: '#0B1930', card: '#091224', accent: '#22D3EE', accent2: '#3B82F6', pillBg: 'rgba(34,211,238,0.14)', green: '#34D399' },
                emerald:   { bg1: '#030D0A', bg2: '#08221B', card: '#071915', accent: '#34D399', accent2: '#06B6D4', pillBg: 'rgba(52,211,153,0.14)', green: '#22D3EE' },
                executive: { bg1: '#09090D', bg2: '#1C1917', card: '#141318', accent: '#F59E0B', accent2: '#FBBF24', pillBg: 'rgba(245,158,11,0.15)', green: '#34D399' }
            };
            const pal = palettes[theme] || palettes.cyber;

            const grad = ctx.createLinearGradient(0, 0, W, H);
            grad.addColorStop(0, pal.bg1);
            grad.addColorStop(1, pal.bg2);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, W, H);

            ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
            ctx.lineWidth = 1;
            for (let gx = 0; gx < W; gx += 60) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
            for (let gy = 0; gy < H; gy += 60) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

            const pad = fmt === 'landscape' ? 44 : 54;
            drawRoundedRectPath(ctx, pad, pad, W - pad * 2, H - pad * 2, 36);
            ctx.fillStyle = pal.card;
            ctx.fill();
            ctx.strokeStyle = pal.accent;
            ctx.lineWidth = 2.5;
            ctx.stroke();

            const leftX = pad + (fmt === 'landscape' ? 52 : 58);
            let curY = pad + (fmt === 'story' ? 90 : 54);
            const innerW = W - leftX * 2;

            const logoSz = fmt === 'landscape' ? 84 : 104;
            if (_adStudioLogoImg && _adStudioLogoImg.complete && _adStudioLogoImg.naturalWidth > 0) {
                ctx.save();
                drawRoundedRectPath(ctx, leftX, curY, logoSz, logoSz, 20);
                ctx.clip();
                ctx.drawImage(_adStudioLogoImg, leftX, curY, logoSz, logoSz);
                ctx.restore();
            } else {
                drawRoundedRectPath(ctx, leftX, curY, logoSz, logoSz, 20);
                ctx.fillStyle = '#091226';
                ctx.fill();
                ctx.strokeStyle = pal.accent;
                ctx.stroke();
                ctx.fillStyle = '#FFFFFF';
                ctx.font = `900 ${Math.round(logoSz * 0.4)}px Inter, system-ui, sans-serif`;
                ctx.fillText('EC', leftX + 16, curY + logoSz * 0.64);
            }

            const brandX = leftX + logoSz + 22;
            ctx.fillStyle = '#FFFFFF';
            ctx.font = `900 ${fmt === 'landscape' ? 26 : 30}px Inter, system-ui, sans-serif`;
            ctx.fillText('Enterprise Corporation Technology', brandX, curY + (fmt === 'landscape' ? 34 : 42));

            ctx.fillStyle = pal.accent;
            ctx.font = `700 ${fmt === 'landscape' ? 17 : 20}px "JetBrains Mono", monospace`;
            ctx.fillText('NEXT-GEN ENTERPRISE SOLUTIONS · E-CORPTECH.COM', brandX, curY + (fmt === 'landscape' ? 64 : 76));

            curY += logoSz + (fmt === 'story' ? 95 : (fmt === 'square' ? 64 : 38));

            ctx.font = `800 ${fmt === 'landscape' ? 17 : 20}px "JetBrains Mono", monospace`;
            const bdgW = Math.min(innerW, ctx.measureText(badge).width + 44);
            drawRoundedRectPath(ctx, leftX, curY, bdgW, fmt === 'landscape' ? 40 : 46, 20);
            ctx.fillStyle = pal.pillBg;
            ctx.fill();
            ctx.strokeStyle = pal.accent;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = pal.accent;
            ctx.fillText(badge, leftX + 22, curY + (fmt === 'landscape' ? 26 : 30));

            curY += fmt === 'story' ? 120 : (fmt === 'square' ? 96 : 78);

            const hlSize = fmt === 'landscape' ? 50 : (fmt === 'square' ? 58 : 66);
            ctx.fillStyle = '#F8FAFC';
            ctx.font = `900 ${hlSize}px Inter, system-ui, sans-serif`;
            curY = drawWrappedCanvasText(ctx, headline, leftX, curY, innerW, Math.round(hlSize * 1.18), fmt === 'landscape' ? 2 : 3);

            const subSize = fmt === 'landscape' ? 24 : 28;
            ctx.fillStyle = '#94A3B8';
            ctx.font = `600 ${subSize}px Inter, system-ui, sans-serif`;
            curY = drawWrappedCanvasText(ctx, subline, leftX, curY + 6, innerW, Math.round(subSize * 1.38), fmt === 'landscape' ? 2 : 3);

            const prod = skuVal !== '__BRAND__' ? db.inventory.find(x => x.sku === skuVal) : null;
            if (prod && showPrice) {
                const boxY = curY + (fmt === 'story' ? 55 : 22);
                const boxH = fmt === 'landscape' ? 88 : 118;
                drawRoundedRectPath(ctx, leftX, boxY, innerW, boxH, 22);
                ctx.fillStyle = 'rgba(255,255,255,0.04)';
                ctx.fill();
                ctx.strokeStyle = 'rgba(255,255,255,0.12)';
                ctx.stroke();

                ctx.fillStyle = pal.green;
                ctx.font = `900 ${fmt === 'landscape' ? 36 : 44}px "JetBrains Mono", monospace`;
                const priceStr = `$${Number(prod.priceUSD).toLocaleString('tr-TR')} USD + KDV`;
                ctx.fillText(priceStr, leftX + 26, boxY + (fmt === 'landscape' ? 56 : 72));

                ctx.fillStyle = '#CBD5E1';
                ctx.font = `700 ${fmt === 'landscape' ? 18 : 21}px "JetBrains Mono", monospace`;
                const rightInfo = `CANLI STOK: ${prod.stock} ADET · ${prod.ports || prod.category}`;
                const rw = ctx.measureText(rightInfo).width;
                if (fmt === 'landscape' && rw < innerW * 0.5) {
                    ctx.fillText(rightInfo, leftX + innerW - rw - 26, boxY + 54);
                } else if (fmt !== 'landscape') {
                    ctx.fillText(rightInfo, leftX + 26, boxY + boxH + 38);
                }
            } else if (fmt !== 'landscape') {
                const pillars = [
                    '✓ 95+ Kurumsal Cisco, NVIDIA, Huawei & Dell Teçhizat Stoku',
                    '✓ AI Destekli Otomatik Ağ Topolojisi & BOM Mimarı v2',
                    '✓ Cisco CLI Destekli Ağ Topoloji & Kabinet Simülatörü',
                    '✓ 24 Saat Kur Sabitlemeli Anında Resmi B2B Proforma'
                ];
                let py = curY + (fmt === 'story' ? 70 : 38);
                ctx.fillStyle = '#E2E8F0';
                ctx.font = `700 ${fmt === 'story' ? 27 : 23}px Inter, system-ui, sans-serif`;
                pillars.forEach(pl => {
                    ctx.fillText(pl, leftX, py);
                    py += fmt === 'story' ? 58 : 44;
                });
            }

            const ctaH = fmt === 'landscape' ? 62 : 76;
            const ctaY = H - pad - ctaH - (fmt === 'landscape' ? 32 : 48);
            const ctaGrad = ctx.createLinearGradient(leftX, ctaY, leftX + 460, ctaY + ctaH);
            ctaGrad.addColorStop(0, pal.accent);
            ctaGrad.addColorStop(1, pal.accent2);
            ctx.font = `900 ${fmt === 'landscape' ? 21 : 25}px Inter, system-ui, sans-serif`;
            const ctaW = Math.min(innerW, Math.max(360, ctx.measureText(cta).width + 68));
            drawRoundedRectPath(ctx, leftX, ctaY, ctaW, ctaH, 20);
            ctx.fillStyle = ctaGrad;
            ctx.fill();

            ctx.fillStyle = '#040812';
            ctx.fillText(cta, leftX + 32, ctaY + (fmt === 'landscape' ? 39 : 47));

            if (fmt === 'landscape') {
                ctx.fillStyle = '#94A3B8';
                ctx.font = '700 16px "JetBrains Mono", monospace';
                const contactTxt = '+90 553 176 74 27  |  e-corptech.com';
                const cw = ctx.measureText(contactTxt).width;
                if (leftX + ctaW + 30 + cw < W - pad - 30) {
                    ctx.fillText(contactTxt, W - pad - 48 - cw, ctaY + 38);
                }
            } else {
                ctx.fillStyle = '#94A3B8';
                ctx.font = '700 20px "JetBrains Mono", monospace';
                ctx.fillText('Tel / WhatsApp: +90 553 176 74 27 · Maslak / İstanbul', leftX, ctaY - 22);
            }

            const utmUrl = prod
                ? `https://e-corptech.com/?sku=${encodeURIComponent(prod.sku)}&utm_source=ads&utm_campaign=nextgen`
                : `https://e-corptech.com/tanitim/?utm_source=ads&utm_campaign=nextgen`;
            const utmEl = document.getElementById('ads-utm-url');
            if (utmEl) utmEl.textContent = utmUrl;

            const capEl = document.getElementById('ads-caption-box');
            if (capEl) {
                capEl.value = prod
                    ? `🚀 Enterprise Corporation Technology — Next-Gen Enterprise Solutions\n\n📦 ${prod.title} (${prod.sku})\n✅ Stoktan Hemen Teslim (${prod.stock} Adet) · Kurumsal Bayi İskontosu & 24 Saat Kur Sabitlemeli Resmi Proforma\n\n👉 Teknik Detay & Anında Teklif: ${utmUrl}`
                    : `🚀 Enterprise Corporation Technology — Next-Gen Enterprise Solutions\n\nKurumsal ağ, veri merkezi ve siber güvenlik teçhizatında yeni nesil B2B tedarik deneyimi:\n• 95+ Stoklu Cisco, NVIDIA, Huawei & Dell SKU\n• AI Topoloji Mimarı & Cisco CLI Destekli Ağ Topoloji Simülatörü\n• Kademeli Partner İskontosu & Anında Resmi Proforma\n\n👉 Kurumsal Çözümleri İnceleyin: ${utmUrl}`;
            }
        }

        function downloadAdStudioPng() {
            if (!isAdminHost() || !isAdminAuthenticated) { showToast('Güvenlik politikası gereği siteden dosya indirme işlemi kapatılmıştır.'); return; } 
            renderAdStudioCanvas();
            const canvas = document.getElementById('ads-preview-canvas');
            if (!canvas) return;
            const fmt = document.getElementById('ads-format')?.value || 'landscape';
            const skuVal = (document.getElementById('ads-sku')?.value || 'brand').replace(/[^a-z0-9_-]/gi, '');
            const a = document.createElement('a');
            a.download = `ecorptech-nextgen-${skuVal.toLowerCase()}-${fmt}.png`;
            a.href = canvas.toDataURL('image/png');
            a.click();
            showToast('Yüksek çözünürlüklü reklam görseli (.PNG) indirildi.');
        }

        function copyAdStudioCaption() {
            const cap = document.getElementById('ads-caption-box')?.value || '';
            if (!cap) return;
            navigator.clipboard?.writeText(cap);
            showToast('Reklam metni ve kampanya linki panoya kopyalandı.');
        }

        function copyAdStudioUtmUrl() {
            const u = document.getElementById('ads-utm-url')?.textContent || 'https://e-corptech.com/tanitim/';
            navigator.clipboard?.writeText(u);
            showToast('Kampanya linki kopyalandı.');
        }

        function shareAdStudioWhatsapp() {
            const cap = document.getElementById('ads-caption-box')?.value || '';
            window.open(`https://wa.me/?text=${encodeURIComponent(cap)}`, '_blank', 'noopener,noreferrer');
        }

        // =====================================================================
        // KALICI BULUT GÖRSEL MERKEZİ, KASA SERİSİ EŞLEŞTİRME & TEKNİK CİHAZ ÇİZİM MOTORU
        // =====================================================================
        let _imsGroupMode = 'family';
        let _imsActiveTargetKey = '';
        let _imsBusy = false;

        function classifyProductImageType(imageUrl) {
            const u = sanitizeImageUrl(imageUrl);
            if (!u) return 'missing';
            if (u.startsWith('data:image/')) return 'inline_b64';
            if (/\/api\/media\/auto-/i.test(u)) return 'auto';
            return 'photo';
        }

        function refreshMissingImageToolbarBadge() {
            const badge = document.getElementById('adm-missing-img-badge');
            if (!badge || !Array.isArray(db.inventory)) return;
            const missingCnt = db.inventory.filter(p => !sanitizeImageUrl(p.imageUrl)).length;
            if (missingCnt === 0) {
                badge.textContent = '✓ Tamam';
                badge.className = 'px-1.5 py-0.5 rounded-md bg-emerald-400/25 text-emerald-100 font-mono text-[10px] font-black';
            } else {
                badge.textContent = `${missingCnt} Eksik`;
                badge.className = 'px-1.5 py-0.5 rounded-md bg-amber-400 text-slate-950 font-mono text-[10px] font-black';
            }
        }

        function detectHardwareVisualFamily(p) {
            const sku = String(p?.sku || '').toUpperCase();
            const brand = String(p?.brand || 'Cisco');
            if (/^C9300L?-48/.test(sku)) return { key: 'c9300-48p', label: 'Cisco Catalyst 9300 / 9300L 48-Port Switch Serisi' };
            if (/^C9300L?-24/.test(sku)) return { key: 'c9300-24p', label: 'Cisco Catalyst 9300 / 9300L 24-Port Switch Serisi' };
            if (/^C9200L?-48/.test(sku)) return { key: 'c9200-48p', label: 'Cisco Catalyst 9200 / 9200L 48-Port Switch Serisi' };
            if (/^C9200L?-24/.test(sku)) return { key: 'c9200-24p', label: 'Cisco Catalyst 9200 / 9200L 24-Port Switch Serisi' };
            if (/^N9K-C93(180|216|360)/.test(sku)) return { key: 'n9k-leaf', label: 'Cisco Nexus 9300 SFP28 / 10G-T Veri Merkezi Switch Serisi' };
            if (/^N9K-C9336|^N3K-/.test(sku)) return { key: 'n9k-spine', label: 'Cisco Nexus 40/100G QSFP28 Spine Switch Serisi' };
            if (/^IE-(3200|3300|1000)/.test(sku)) return { key: 'ie-din-compact', label: 'Cisco Catalyst IE DIN-Ray Endüstriyel Switch Serisi' };
            if (/^IE-4010/.test(sku)) return { key: 'ie-4010', label: 'Cisco IE-4010 28-Port Endüstriyel Switch' };
            if (/^(CW9176|CW9166|C9130|C9120|C9115|C9105AXI)/.test(sku)) return { key: 'catalyst-9100-ap', label: 'Cisco Catalyst 9100 Tavan Tipi Wi-Fi 6/6E/7 AP Serisi' };
            if (/^AIR-AP2802/.test(sku)) return { key: 'aironet-2802-ap', label: 'Cisco Aironet 2802 Kurumsal Access Point Serisi' };
            if (/^CP-78/.test(sku)) return { key: 'cp-7800-phone', label: 'Cisco IP Phone 7800 Masaüstü Telefon Serisi' };
            if (/^CP-88/.test(sku)) return { key: 'cp-8800-phone', label: 'Cisco IP Phone 8800 Renkli Ekran Telefon Serisi' };
            if (/^(C9300-NM-8X|C9300X-NM-8Y)/.test(sku)) return { key: 'c9300-nm-8x', label: 'Catalyst 9300 8-Port 10G/25G Uplink Ağ Modülü Serisi' };
            if (/^(C9200-NM-|C9300-NM-4G|C3850-NM-)/.test(sku)) return { key: 'cat-nm-4p', label: 'Catalyst 4-Port SFP / SFP+ Uplink Ağ Modülü Serisi' };
            if (/^(PWR-C1-|PWR-C5-|PWR-C6-|C9K-PWR-|PWR-CC1-)/.test(sku)) return { key: 'catalyst-ac-psu', label: 'Cisco Catalyst Hot-Plug Yedek Güç Kaynağı (PSU) Serisi' };
            if (/^STACK-T1|^C9300-STACK-KIT/.test(sku)) return { key: 'stackwise-480-kit', label: 'Cisco StackWise-480 Yığınlama Kablo & Kit Serisi' };
            if (/^STACK-T4|^C9200L-STACK-KIT/.test(sku)) return { key: 'stackwise-t4-kit', label: 'Cisco Catalyst 9200 StackWise Kablo & Kit Serisi' };
            if (/^(SFP-10G|SFP-25G|GLC-)/.test(sku)) return { key: 'cisco-sfp-optic', label: 'Cisco SFP / SFP+ / SFP28 Fiber Optik Modül Serisi' };
            if (/^C8200/.test(sku)) return { key: 'c8200-router', label: 'Cisco Catalyst 8200 1U SD-WAN Router Serisi' };
            const cleanSlug = sku.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
            return { key: `sku-${cleanSlug}`, label: `${brand} ${sku} — ${String(p?.title || '').slice(0, 44)}` };
        }

        function optimizeBlobToStudioDataUrl(fileOrBlob, maxDim = 760) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onerror = () => reject(new Error('Dosya okunamadı'));
                reader.onload = ev => {
                    const img = new Image();
                    img.onerror = () => reject(new Error('Görsel çözümlenemedi'));
                    img.onload = () => {
                        let w = img.naturalWidth || img.width || 600;
                        let h = img.naturalHeight || img.height || 400;
                        if (w > h && w > maxDim) {
                            h = Math.max(1, Math.round((h * maxDim) / w));
                            w = maxDim;
                        } else if (h >= w && h > maxDim) {
                            w = Math.max(1, Math.round((w * maxDim) / h));
                            h = maxDim;
                        }
                        const canvas = document.createElement('canvas');
                        canvas.width = w;
                        canvas.height = h;
                        const ctx = canvas.getContext('2d');
                        ctx.fillStyle = '#FFFFFF';
                        ctx.fillRect(0, 0, w, h);
                        ctx.drawImage(img, 0, 0, w, h);
                        let out = canvas.toDataURL('image/webp', 0.86);
                        if (!out.startsWith('data:image/webp')) {
                            out = canvas.toDataURL('image/jpeg', 0.85);
                        }
                        resolve(out);
                    };
                    img.src = ev.target.result;
                };
                reader.readAsDataURL(fileOrBlob);
            });
        }

        async function uploadDataUrlToPermanentCloud(keyName, skuLabel, dataUrl, prefix = 'photo') {
            if (cloudD1.d1Bound && getCloudAdminToken()) {
                const res = await cloudApiFetch('/api/admin/media/upload', 'POST', {
                    sku: skuLabel || keyName,
                    prefix,
                    mediaKey: `${prefix}-${keyName}.webp`,
                    dataUrl
                }, 20000);
                if (res && res.ok && res.url) {
                    return { ok: true, url: res.url, storage: res.storage };
                }
                return { ok: false, error: (res && (res.error || res.message)) || 'Bulut medya yüklemesi başarısız oldu.' };
            }
            return { ok: true, url: dataUrl, storage: 'local' };
        }

        async function processSingleModalBlobUpload(fileOrBlob) {
            const stEl = document.getElementById('ap-image-status');
            const skuVal = (document.getElementById('ap-sku')?.value || '').trim().toUpperCase() || ('sku-' + Date.now());
            try {
                if (stEl) { stEl.textContent = 'Görsel optimize ediliyor ve kalıcı buluta yükleniyor...'; stEl.className = 'text-[10px] font-mono text-indigo-500 font-bold'; }
                const dataUrl = await optimizeBlobToStudioDataUrl(fileOrBlob, 760);
                const up = await uploadDataUrlToPermanentCloud(skuVal, skuVal, dataUrl, 'photo');
                if (!up.ok) {
                    if (stEl) { stEl.textContent = 'Hata: ' + up.error; stEl.className = 'text-[10px] font-mono text-rose-500 font-bold'; }
                    showToast(up.error);
                    return;
                }
                modalImageData = up.url;
                const inp = document.getElementById('ap-image-url');
                if (inp) inp.value = up.url;
                updateProductImagePreview();
                if (stEl) {
                    stEl.textContent = up.storage === 'local' ? '✓ Yerel optimize edildi' : `✓ Kalıcı bulut linki oluşturuldu (${up.url.split('?')[0]})`;
                    stEl.className = 'text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold';
                }
                showToast('Ürün görseli kalıcı bulut deposuna yüklendi.');
            } catch (e) {
                if (stEl) { stEl.textContent = 'Görsel işlenemedi: ' + e.message; stEl.className = 'text-[10px] font-mono text-rose-500'; }
            }
        }

        async function mirrorModalExternalImageUrl() {
            const inp = document.getElementById('ap-image-url');
            const stEl = document.getElementById('ap-image-status');
            const rawUrl = (inp?.value || '').trim();
            if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
                showToast('Önce kutuya https:// ile başlayan bir dış görsel adresi yapıştırın.');
                return;
            }
            if (!cloudD1.d1Bound || !getCloudAdminToken()) {
                showToast('Dış URL kopyalama için aktif Cloudflare D1 yönetici oturumu gereklidir.');
                return;
            }
            const skuVal = (document.getElementById('ap-sku')?.value || '').trim().toUpperCase() || ('url-' + Date.now());
            if (stEl) { stEl.textContent = 'Dış görsel kendi sunucunuza kopyalanıyor...'; stEl.className = 'text-[10px] font-mono text-cyan-600 font-bold'; }
            const res = await cloudApiFetch('/api/admin/media/import-url', 'POST', { sku: skuVal, sourceUrl: rawUrl, prefix: 'photo' }, 18000);
            if (!res || !res.ok || !res.url) {
                const msg = (res && (res.error || res.message)) || 'Dış görsel çekilemedi.';
                if (stEl) { stEl.textContent = msg; stEl.className = 'text-[10px] font-mono text-rose-500'; }
                showToast(msg);
                return;
            }
            modalImageData = res.url;
            if (inp) inp.value = res.url;
            updateProductImagePreview();
            if (stEl) { stEl.textContent = `✓ Dış görsel kalıcı olarak buluta kopyalandı (${res.url.split('?')[0]})`; stEl.className = 'text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold'; }
            showToast('Görsel kendi alan adınıza kalıcı olarak kopyalandı.');
        }

        function renderModal3dResearchBox(prof) {
            const box = document.getElementById('ap-3d-research-box');
            if (!box) return;
            if (!prof) { box.classList.add('hidden'); box.innerHTML = ''; return; }
            const srcLinks = Array.isArray(prof.sources) && prof.sources.length
                ? `<div class="flex flex-wrap items-center gap-2 pt-1 text-[10px] text-slate-400"><span>Web Kaynakları:</span>${prof.sources.map(s => `<a href="${escapeAttr(s.url)}" target="_blank" rel="noopener noreferrer" class="text-cyan-600 dark:text-cyan-400 hover:underline truncate max-w-[190px]">${escapeAttr(s.title)} ↗</a>`).join(' · ')}</div>`
                : '';
            box.innerHTML = `
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="font-mono font-bold text-indigo-600 dark:text-indigo-300 uppercase text-[10px]">✓ Web Araştırma &amp; 3D Şasi Modeli Hazır (${escapeAttr(prof.researchSource || 'Teknik Veritabanı')})</span>
                    <button type="button" onclick="openModalProductIn3dSimulator()" class="px-2.5 py-1 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-extrabold text-[10px] flex items-center gap-1 shadow-sm">
                        Ağ Topoloji Simülatöründe Aç ↗
                    </button>
                </div>
                <div class="text-slate-700 dark:text-slate-200 leading-snug">${escapeAttr(prof.researchSummary || '')}</div>
                <div class="flex flex-wrap gap-1.5 font-mono text-[10px]">
                    <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-700">${escapeAttr(prof.badge || prof.formFactor || '')}</span>
                    <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-700">${escapeAttr(prof.portsSummary || '')}</span>
                    <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-700">${escapeAttr(prof.power || '')}</span>
                </div>
                ${srcLinks}`;
            box.classList.remove('hidden');
        }

        function openModalProductIn3dSimulator() {
            const sku = (document.getElementById('ap-sku')?.value || '').trim().toUpperCase();
            if (!sku) { showToast('Önce SKU / Model Kodu girin.'); return; }
            const brandVal = (document.getElementById('ap-brand')?.value || 'Cisco').trim();
            const catVal = document.getElementById('ap-category')?.value || 'AUTO';
            const effCat = catVal === 'AUTO' ? classifyProductByPrompt({ sku, brand: brandVal, title: document.getElementById('ap-title')?.value || '', spec: document.getElementById('ap-spec')?.value || '' }, db.settings.categoryPrompt) : catVal;
            if (brandVal.toLowerCase() !== 'cisco' || effCat !== 'Switch') {
                showToast('Ağ Topoloji Simülatörü yalnızca Cisco Switch kategorisindeki ürünleri destekler.');
                return;
            }
            const draftProd = {
                sku,
                brand: document.getElementById('ap-brand')?.value || 'Cisco',
                title: (document.getElementById('ap-title')?.value || '').trim() || sku,
                priceUSD: parseFloat(document.getElementById('ap-price')?.value) || 0,
                stock: parseInt(document.getElementById('ap-stock')?.value, 10) || 0,
                spec: (document.getElementById('ap-spec')?.value || '').trim(),
                configOptions: getAdminModalConfigDraft(),
                sim3dProfile: _admModalSim3dDraft
            };
            try { localStorage.setItem('ecorp_sim3d_draft_' + sku, JSON.stringify(draftProd)); } catch (e) {}
            window.open(`/simulator/?sku=${encodeURIComponent(sku)}`, '_blank', 'noopener');
        }

        async function generateModalHardwareVisual() {
            const sku = (document.getElementById('ap-sku')?.value || '').trim().toUpperCase();
            if (!sku) { showToast('Lütfen önce SKU / Model Kodu girin.'); return; }
            const brand = document.getElementById('ap-brand')?.value || 'Cisco';
            const title = (document.getElementById('ap-title')?.value || '').trim() || sku;
            const spec = (document.getElementById('ap-spec')?.value || '').trim();
            const catSel = document.getElementById('ap-category')?.value;
            const category = (catSel && catSel !== 'AUTO') ? catSel : classifyProductByPrompt({ sku, brand, title, spec }, db.settings.categoryPrompt);

            const btn = document.getElementById('ap-gen-tech-btn');
            const stEl = document.getElementById('ap-image-status');
            if (btn) btn.disabled = true;
            if (stEl) {
                stEl.textContent = `🔍 ${sku} web datasheet kaynaklarında araştırılıyor ve 3D şasi modeli üretiliyor...`;
                stEl.className = 'text-[10px] font-mono text-indigo-600 dark:text-indigo-300 font-bold';
            }

            let researchedProfile = null;
            if (cloudD1.d1Bound && getCloudAdminToken()) {
                const res = await cloudApiFetch('/api/admin/research-hardware-3d', 'POST', { sku, brand, title, category, spec }, 22000);
                if (res && res.ok && res.profile) researchedProfile = res.profile;
            }
            const isModChassis = /^C96|^C94|6-SLOT|7-SLOT|10-SLOT/i.test(`${sku} ${title} ${spec}`);
            _admModalSim3dDraft = researchedProfile || {
                sku, brand, name: title, category,
                formFactor: isModChassis ? 'modular_chassis' : 'rack_switch',
                badge: isModChassis ? '8U 6-Slot Modüler Core' : `${brand} ${category}`,
                rackUnits: isModChassis ? 8 : 1,
                slotCount: isModChassis ? 6 : 0,
                supervisorCount: 1,
                lineCardCount: 2,
                portsSummary: spec || category,
                power: isModChassis ? '3x 2000W AC Platinum' : 'Redundant Kurumsal PSU',
                throughput: isModChassis ? '25.6 Tbps Core' : 'Kurumsal Hat Hızı',
                researchSummary: `${brand} ${sku} teknik mimari ve 3D şasi profili oluşturuldu.`
            };

            const dataUrl = generateStudioHardwareDataUrl({
                sku, brand, title, category, spec,
                ports: _admModalSim3dDraft.portsSummary,
                sim3dProfile: _admModalSim3dDraft
            }, false);

            const up = await uploadDataUrlToPermanentCloud(sku, sku, dataUrl, 'auto');
            if (btn) btn.disabled = false;
            if (up.ok) {
                modalImageData = up.url;
                const inp = document.getElementById('ap-image-url');
                if (inp) inp.value = up.url;
                updateProductImagePreview();
                renderModal3dResearchBox(_admModalSim3dDraft);

                const ex = db.inventory.find(x => x.sku.toUpperCase() === sku);
                if (ex) {
                    ex.sim3dProfile = _admModalSim3dDraft;
                    ex.ports = _admModalSim3dDraft.portsSummary || ex.ports;
                    ex.throughput = _admModalSim3dDraft.throughput || ex.throughput;
                    ex.power = _admModalSim3dDraft.power || ex.power;
                }
                try { localStorage.setItem('ecorp_sim3d_draft_' + sku, JSON.stringify({ sku, brand, title, spec, sim3dProfile: _admModalSim3dDraft })); } catch (e) {}

                if (stEl) {
                    stEl.textContent = '✓ Web araştırması tamamlandı, teknik görsel ve 3D simülasyon modeli hazır!';
                    stEl.className = 'text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold';
                }
                showToast(`${sku} web'den araştırıldı; teknik görsel ve 3D model oluşturuldu.`);
            }
        }

        function generateStudioHardwareDataUrl(p, useSeriesTitle = false) {
            const W = 760, H = 475;
            const canvas = document.createElement('canvas');
            canvas.width = W;
            canvas.height = H;
            const ctx = canvas.getContext('2d');

            const sku = String(p?.sku || 'DONANIM').toUpperCase();
            const brand = String(p?.brand || 'Cisco');
            const cat = String(p?.category || 'Switch');
            const hay = `${sku} ${p?.title || ''} ${p?.spec || ''} ${p?.ports || ''}`.toUpperCase();
            const fam = detectHardwareVisualFamily(p);

            const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
            bgGrad.addColorStop(0, '#FFFFFF');
            bgGrad.addColorStop(0.75, '#F8FAFC');
            bgGrad.addColorStop(1, '#F1F5F9');
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, W, H);

            ctx.strokeStyle = '#E2E8F0';
            ctx.lineWidth = 2;
            drawRoundedRectPath(ctx, 10, 10, W - 20, H - 20, 24);
            ctx.stroke();

            const brandColors = { Cisco: '#0284C7', NVIDIA: '#16A34A', Huawei: '#DC2626', Dell: '#2563EB' };
            const bCol = brandColors[brand] || '#0F172A';
            ctx.font = '800 15px Inter, system-ui, sans-serif';
            const bTxt = brand.toUpperCase();
            const bW = ctx.measureText(bTxt).width + 28;
            drawRoundedRectPath(ctx, 32, 28, bW, 30, 10);
            ctx.fillStyle = bCol;
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(bTxt, 46, 48);

            const topRightLabel = useSeriesTitle ? fam.key.toUpperCase() : sku;
            ctx.font = '700 14px "JetBrains Mono", monospace';
            ctx.fillStyle = '#475569';
            const trW = ctx.measureText(topRightLabel).width;
            ctx.fillText(topRightLabel, W - 34 - trW, 48);

            const shGrad = ctx.createRadialGradient(W / 2, 338, 20, W / 2, 338, 280);
            shGrad.addColorStop(0, 'rgba(15, 23, 42, 0.16)');
            shGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
            ctx.fillStyle = shGrad;
            ctx.beginPath();
            ctx.ellipse(W / 2, 338, 285, 22, 0, 0, Math.PI * 2);
            ctx.fill();

            const drawRj45Port = (px, py, pw, ph, ledCol) => {
                ctx.fillStyle = '#0F172A';
                ctx.fillRect(px, py, pw, ph);
                ctx.fillStyle = '#334155';
                ctx.fillRect(px + 2, py + 2, pw - 4, ph - 5);
                if (ledCol) {
                    ctx.fillStyle = ledCol;
                    ctx.fillRect(px + 1, py - 3, 4, 2);
                }
            };

            if (p?.sim3dProfile?.formFactor === 'modular_chassis' || /^C9606|^C9600|^C940|^C941|6-SLOT/.test(hay)) {
                // 8U 6-SLOT MODÜLER KURUMSAL CORE ŞASİ (C9606R vb.)
                const mx = 140, my = 92, mw = 480, mh = 248;
                ctx.fillStyle = '#64748B';
                drawRoundedRectPath(ctx, mx - 18, my + 8, 18, mh - 16, 4); ctx.fill();
                drawRoundedRectPath(ctx, mx + mw, my + 8, 18, mh - 16, 4); ctx.fill();
                const chG = ctx.createLinearGradient(mx, my, mx, my + mh);
                chG.addColorStop(0, '#E2E8F0'); chG.addColorStop(1, '#CBD5E1');
                drawRoundedRectPath(ctx, mx, my, mw, mh, 12);
                ctx.fillStyle = chG; ctx.fill();
                ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2.5; ctx.stroke();
                // Sağ Dikey Hot-Swap Fan Tepsisi
                drawRoundedRectPath(ctx, mx + mw - 78, my + 12, 66, mh - 56, 8);
                ctx.fillStyle = '#1E293B'; ctx.fill();
                for (let f = 0; f < 4; f++) {
                    ctx.beginPath(); ctx.arc(mx + mw - 45, my + 38 + f * 44, 17, 0, Math.PI * 2);
                    ctx.fillStyle = '#0F172A'; ctx.fill();
                }
                // 6 Yatay Modüler Slot (Hat Kartları + Supervisor)
                const slots = Math.max(4, Math.min(8, Number(p?.sim3dProfile?.slotCount) || 6));
                const slotH = Math.floor((mh - 64) / slots) - 4;
                for (let s = 0; s < slots; s++) {
                    const sy = my + 12 + s * (slotH + 4);
                    const isSup = (s === 2 || s === 3);
                    drawRoundedRectPath(ctx, mx + 14, sy, mw - 102, slotH, 5);
                    ctx.fillStyle = isSup ? '#0F172A' : '#1E293B'; ctx.fill();
                    ctx.fillStyle = isSup ? '#22D3EE' : '#34D399';
                    ctx.fillRect(mx + 20, sy + 4, 8, slotH - 8);
                    for (let c = 0; c < (isSup ? 10 : 18); c++) {
                        drawRj45Port(mx + 38 + c * (isSup ? 28 : 18), sy + Math.max(4, Math.floor((slotH - 12) / 2)), 13, 12, c % 2 === 0 ? '#22C55E' : '#38BDF8');
                    }
                }
                // Alt 4x 2KW AC PSU Yuvası
                for (let b = 0; b < 4; b++) {
                    drawRoundedRectPath(ctx, mx + 14 + b * 114, my + mh - 38, 108, 28, 5);
                    ctx.fillStyle = b < 3 ? '#334155' : '#475569'; ctx.fill();
                    if (b < 3) {
                        ctx.fillStyle = '#F97316';
                        ctx.fillRect(mx + 102 + b * 114, my + mh - 33, 14, 18);
                    }
                }
            } else if (cat === 'Server & Storage' || cat === 'Server' || /DGX|XE9680/.test(sku)) {
                const sx = 95, sy = 105, sw = 570, sh = 215;
                ctx.fillStyle = '#334155';
                drawRoundedRectPath(ctx, sx - 20, sy + 6, 20, sh - 12, 4); ctx.fill();
                drawRoundedRectPath(ctx, sx + sw, sy + 6, 20, sh - 12, 4); ctx.fill();
                const chG = ctx.createLinearGradient(sx, sy, sx, sy + sh);
                chG.addColorStop(0, '#1E293B'); chG.addColorStop(1, '#090D16');
                drawRoundedRectPath(ctx, sx, sy, sw, sh, 12);
                ctx.fillStyle = chG; ctx.fill();
                ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.stroke();
                for (let g = 0; g < 8; g++) {
                    const gx = sx + 22 + g * 66;
                    drawRoundedRectPath(ctx, gx, sy + 22, 56, 122, 6);
                    ctx.fillStyle = '#0F172A'; ctx.fill();
                    ctx.strokeStyle = brand === 'NVIDIA' ? '#22C55E' : '#38BDF8';
                    ctx.lineWidth = 1.5; ctx.stroke();
                    for (let r = 0; r < 5; r++) {
                        ctx.fillStyle = '#1E293B';
                        ctx.fillRect(gx + 6, sy + 32 + r * 20, 44, 10);
                    }
                    ctx.fillStyle = brand === 'NVIDIA' ? '#4ADE80' : '#22D3EE';
                    ctx.fillRect(gx + 8, sy + 134, 40, 4);
                }
                for (let d = 0; d < 12; d++) {
                    drawRoundedRectPath(ctx, sx + 22 + d * 44, sy + 160, 38, 36, 4);
                    ctx.fillStyle = '#111827'; ctx.fill();
                    ctx.strokeStyle = '#334155'; ctx.lineWidth = 1; ctx.stroke();
                    ctx.fillStyle = '#10B981'; ctx.fillRect(sx + 26 + d * 44, sy + 165, 6, 3);
                }
            } else if ((cat === 'Access Point' || cat === 'AP') && !sku.startsWith('C9800')) {
                const isWall = /AXW|WALLPLATE/.test(hay);
                const aw = isWall ? 165 : 235, ah = isWall ? 245 : 225;
                const ax = (W - aw) / 2, ay = 102;
                const apG = ctx.createLinearGradient(ax, ay, ax + aw, ay + ah);
                apG.addColorStop(0, '#FFFFFF'); apG.addColorStop(1, '#E2E8F0');
                drawRoundedRectPath(ctx, ax, ay, aw, ah, isWall ? 22 : 52);
                ctx.fillStyle = apG; ctx.fill();
                ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 3; ctx.stroke();
                drawRoundedRectPath(ctx, ax + 24, ay + 24, aw - 48, ah - 48, isWall ? 14 : 40);
                ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 2; ctx.stroke();
                ctx.beginPath();
                ctx.arc(W / 2, ay + ah / 2, 16, 0, Math.PI * 2);
                ctx.fillStyle = /9176|8771|WI-FI 7/.test(hay) ? '#06B6D4' : '#3B82F6';
                ctx.fill();
                ctx.beginPath();
                ctx.arc(W / 2, ay + ah / 2, 9, 0, Math.PI * 2);
                ctx.fillStyle = '#E0F2FE'; ctx.fill();
                if (isWall) {
                    for (let k = 0; k < 3; k++) drawRj45Port(W / 2 - 38 + k * 28, ay + ah - 22, 18, 12, '#22C55E');
                }
            } else if (sku.startsWith('CP-')) {
                const is88 = sku.startsWith('CP-88');
                const px = 215, py = 96, pw = 330, ph = 232;
                drawRoundedRectPath(ctx, px, py, pw, ph, 24);
                ctx.fillStyle = '#1E293B'; ctx.fill();
                ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.5; ctx.stroke();
                drawRoundedRectPath(ctx, px + 16, py - 8, 58, ph + 16, 22);
                ctx.fillStyle = '#0F172A'; ctx.fill();
                ctx.strokeStyle = '#334155'; ctx.stroke();
                drawRoundedRectPath(ctx, px + 92, py + 18, 214, 88, 10);
                ctx.fillStyle = is88 ? '#0284C7' : '#CBD5E1'; ctx.fill();
                ctx.fillStyle = is88 ? '#E0F2FE' : '#0F172A';
                ctx.font = '700 13px "JetBrains Mono", monospace';
                ctx.fillText(sku.replace('=', ''), px + 106, py + 44);
                ctx.font = '600 11px Inter, sans-serif';
                ctx.fillText('Enterprise VoIP · HD Audio', px + 106, py + 66);
                ctx.fillText('PoE 802.3af · Dual 1GbE', px + 106, py + 86);
                for (let r = 0; r < 4; r++) {
                    for (let c = 0; c < 3; c++) {
                        drawRoundedRectPath(ctx, px + 114 + c * 36, py + 124 + r * 24, 28, 18, 4);
                        ctx.fillStyle = '#334155'; ctx.fill();
                    }
                }
                ctx.beginPath(); ctx.arc(px + 262, py + 168, 26, 0, Math.PI * 2);
                ctx.fillStyle = '#334155'; ctx.fill();
                ctx.beginPath(); ctx.arc(px + 262, py + 168, 11, 0, Math.PI * 2);
                ctx.fillStyle = '#94A3B8'; ctx.fill();
            } else if (/^(PWR-|C9K-PWR|AIR-PWRINJ)/.test(sku)) {
                const px = 175, py = 140, pw = 410, ph = 145;
                const pG = ctx.createLinearGradient(px, py, px, py + ph);
                pG.addColorStop(0, '#CBD5E1'); pG.addColorStop(1, '#94A3B8');
                drawRoundedRectPath(ctx, px, py, pw, ph, 12);
                ctx.fillStyle = pG; ctx.fill();
                ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2.5; ctx.stroke();
                ctx.beginPath(); ctx.arc(px + 82, py + ph / 2, 46, 0, Math.PI * 2);
                ctx.fillStyle = '#1E293B'; ctx.fill();
                ctx.strokeStyle = '#475569'; ctx.lineWidth = 3; ctx.stroke();
                for (let r = 14; r <= 38; r += 12) {
                    ctx.beginPath(); ctx.arc(px + 82, py + ph / 2, r, 0, Math.PI * 2);
                    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1.5; ctx.stroke();
                }
                drawRoundedRectPath(ctx, px + 165, py + 42, 74, 58, 8);
                ctx.fillStyle = '#0F172A'; ctx.fill();
                ctx.fillStyle = '#CBD5E1';
                ctx.fillRect(px + 182, py + 62, 7, 18);
                ctx.fillRect(px + 199, py + 54, 7, 18);
                ctx.fillRect(px + 216, py + 62, 7, 18);
                drawRoundedRectPath(ctx, px + 275, py + 48, 72, 48, 8);
                ctx.fillStyle = '#334155'; ctx.fill();
                drawRoundedRectPath(ctx, px + 362, py + 34, 26, 76, 6);
                ctx.fillStyle = '#F97316'; ctx.fill();
                ctx.beginPath(); ctx.arc(px + 272, py + 26, 6, 0, Math.PI * 2);
                ctx.fillStyle = '#22C55E'; ctx.fill();
            } else if (/-(NM-)/.test(sku)) {
                const is8 = /8X|8Y/.test(sku);
                const mx = 145, my = 168, mw = 470, mh = 96;
                drawRoundedRectPath(ctx, mx, my, mw, mh, 10);
                ctx.fillStyle = '#CBD5E1'; ctx.fill();
                ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2.5; ctx.stroke();
                [mx + 22, mx + mw - 22].forEach(vx => {
                    ctx.beginPath(); ctx.arc(vx, my + mh / 2, 11, 0, Math.PI * 2);
                    ctx.fillStyle = '#475569'; ctx.fill();
                });
                const cnt = is8 ? 8 : 4;
                const startX = mx + (mw - (cnt * 42)) / 2;
                for (let i = 0; i < cnt; i++) {
                    drawRoundedRectPath(ctx, startX + i * 42, my + 26, 34, 44, 4);
                    ctx.fillStyle = '#0F172A'; ctx.fill();
                    ctx.strokeStyle = '#0284C7'; ctx.lineWidth = 1.5; ctx.stroke();
                }
            } else if (cat === 'SFP / Gbic' || cat === 'SFP') {
                const ox = 195, oy = 172, ow = 370, oh = 88;
                const mG = ctx.createLinearGradient(ox, oy, ox, oy + oh);
                mG.addColorStop(0, '#E2E8F0'); mG.addColorStop(1, '#94A3B8');
                drawRoundedRectPath(ctx, ox + 36, oy, ow - 36, oh, 10);
                ctx.fillStyle = mG; ctx.fill();
                ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2.5; ctx.stroke();
                const latchCol = /100G|QSFP/.test(sku) ? '#0D9488' : (/GLC/.test(sku) ? '#2563EB' : '#06B6D4');
                drawRoundedRectPath(ctx, ox, oy + 14, 52, oh - 28, 8);
                ctx.fillStyle = latchCol; ctx.fill();
                drawRoundedRectPath(ctx, ox + 46, oy + 18, 44, oh - 36, 6);
                ctx.fillStyle = '#0F172A'; ctx.fill();
                drawRoundedRectPath(ctx, ox + 115, oy + 16, 215, oh - 32, 6);
                ctx.fillStyle = '#FFFFFF'; ctx.fill();
                ctx.fillStyle = '#0F172A';
                ctx.font = '800 15px "JetBrains Mono", monospace';
                ctx.fillText(sku, ox + 130, oy + 46);
                ctx.fillStyle = latchCol;
                ctx.font = '700 12px Inter, sans-serif';
                ctx.fillText(/100G/.test(sku) ? '100GBASE QSFP28 OPTIC' : (/25G/.test(sku) ? '25GBASE SFP28 OPTIC' : 'OPTICAL TRANSCEIVER'), ox + 130, oy + 65);
            } else if (cat === 'DAC Kablolar' || cat === 'DAC Kablo') {
                ctx.strokeStyle = '#1E293B';
                ctx.lineWidth = 16;
                ctx.beginPath();
                ctx.ellipse(W / 2, 215, 175, 68, 0, 0, Math.PI * 2);
                ctx.stroke();
                ctx.strokeStyle = '#0284C7';
                ctx.lineWidth = 3;
                ctx.stroke();
                [W / 2 - 125, W / 2 + 55].forEach(cx => {
                    drawRoundedRectPath(ctx, cx, 258, 70, 38, 6);
                    ctx.fillStyle = '#94A3B8'; ctx.fill();
                    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.stroke();
                    ctx.fillStyle = '#06B6D4';
                    ctx.fillRect(cx + 10, 266, 16, 22);
                });
            } else if (sku.startsWith('IE-')) {
                const ix = 280, iy = 92, iw = 200, ih = 242;
                drawRoundedRectPath(ctx, ix, iy, iw, ih, 12);
                ctx.fillStyle = '#1E293B'; ctx.fill();
                ctx.strokeStyle = '#475569'; ctx.lineWidth = 3; ctx.stroke();
                for (let k = 0; k < 9; k++) {
                    ctx.fillStyle = '#0F172A';
                    ctx.fillRect(ix + 14, iy + 18 + k * 24, 34, 14);
                }
                const pRows = sku.includes('24P') ? 8 : 4;
                for (let r = 0; r < pRows; r++) {
                    drawRj45Port(ix + 82, iy + 26 + r * 24, 24, 16, '#F59E0B');
                    drawRj45Port(ix + 114, iy + 26 + r * 24, 24, 16, '#22C55E');
                }
                drawRj45Port(ix + 154, iy + 26, 26, 24, '#38BDF8');
                drawRj45Port(ix + 154, iy + 58, 26, 24, '#38BDF8');
            } else if (cat === 'Güvenlik' || cat === 'Router') {
                const rx = 86, ry = 175, rw = 588, rh = 82;
                ctx.fillStyle = '#475569';
                drawRoundedRectPath(ctx, rx - 18, ry + 8, 18, rh - 16, 4); ctx.fill();
                drawRoundedRectPath(ctx, rx + rw, ry + 8, 18, rh - 16, 4); ctx.fill();
                const rG = ctx.createLinearGradient(rx, ry, rx, ry + rh);
                rG.addColorStop(0, '#1E293B'); rG.addColorStop(1, '#0F172A');
                drawRoundedRectPath(ctx, rx, ry, rw, rh, 10);
                ctx.fillStyle = rG; ctx.fill();
                ctx.strokeStyle = cat === 'Güvenlik' ? '#0EA5E9' : '#3B82F6';
                ctx.lineWidth = 2; ctx.stroke();
                drawRoundedRectPath(ctx, rx + 18, ry + 16, 120, 50, 8);
                ctx.fillStyle = '#090D16'; ctx.fill();
                ctx.fillStyle = cat === 'Güvenlik' ? '#38BDF8' : '#34D399';
                ctx.font = '800 13px "JetBrains Mono", monospace';
                ctx.fillText(cat === 'Güvenlik' ? 'NGFW SECURE' : 'SD-WAN EDGE', rx + 28, ry + 46);
                for (let i = 0; i < 8; i++) {
                    drawRj45Port(rx + 170 + i * 28, ry + 22, 22, 16, '#22C55E');
                    drawRj45Port(rx + 170 + i * 28, ry + 46, 22, 16, i < 4 ? '#38BDF8' : null);
                }
                for (let s = 0; s < 4; s++) {
                    drawRoundedRectPath(ctx, rx + 425 + s * 36, ry + 24, 28, 36, 4);
                    ctx.fillStyle = '#020617'; ctx.fill();
                    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.5; ctx.stroke();
                }
            } else {
                const isSpine = /N9K|N3K|CE68|C9500|C9606|3850-48XS/.test(sku);
                const is24 = !isSpine && /24/.test(sku);
                const sx = 76, sy = 172, sw = 608, sh = 86;
                ctx.fillStyle = '#64748B';
                drawRoundedRectPath(ctx, sx - 18, sy + 8, 18, sh - 16, 4); ctx.fill();
                drawRoundedRectPath(ctx, sx + sw, sy + 8, 18, sh - 16, 4); ctx.fill();
                const swG = ctx.createLinearGradient(sx, sy, sx, sy + sh);
                if (isSpine) {
                    swG.addColorStop(0, '#1E293B'); swG.addColorStop(1, '#0F172A');
                } else {
                    swG.addColorStop(0, '#E2E8F0'); swG.addColorStop(1, '#CBD5E1');
                }
                drawRoundedRectPath(ctx, sx, sy, sw, sh, 10);
                ctx.fillStyle = swG; ctx.fill();
                ctx.strokeStyle = isSpine ? '#38BDF8' : '#94A3B8';
                ctx.lineWidth = 2; ctx.stroke();

                drawRoundedRectPath(ctx, sx + 14, sy + 14, 58, sh - 28, 6);
                ctx.fillStyle = '#0F172A'; ctx.fill();
                ['#22C55E', '#38BDF8', '#F59E0B'].forEach((lc, li) => {
                    ctx.fillStyle = lc;
                    ctx.fillRect(sx + 24, sy + 24 + li * 14, 8, 6);
                });

                if (isSpine) {
                    for (let col = 0; col < 18; col++) {
                        const px = sx + 88 + col * 27;
                        drawRj45Port(px, sy + 18, 22, 20, '#22D3EE');
                        drawRj45Port(px, sy + 48, 22, 20, '#22D3EE');
                    }
                } else {
                    const cols = is24 ? 12 : 24;
                    const portW = is24 ? 18 : 14;
                    const gap = is24 ? 22 : 16.5;
                    const startX = is24 ? sx + 115 : sx + 86;
                    const hasPoe = /P-|U-|PXG|POE|UPOE/.test(hay);
                    for (let col = 0; col < cols; col++) {
                        const px = Math.round(startX + col * gap);
                        drawRj45Port(px, sy + 19, portW, 18, hasPoe ? '#22C55E' : '#38BDF8');
                        drawRj45Port(px, sy + 49, portW, 18, hasPoe ? '#F59E0B' : null);
                    }
                    const upStart = sx + sw - 106;
                    drawRoundedRectPath(ctx, upStart - 6, sy + 15, 98, sh - 30, 6);
                    ctx.strokeStyle = '#0284C7'; ctx.lineWidth = 1.5; ctx.stroke();
                    for (let u = 0; u < 4; u++) {
                        drawRj45Port(upStart + u * 22, sy + 32, 18, 22, '#06B6D4');
                    }
                }
            }

            const bottomTitle = useSeriesTitle ? fam.label : String(p?.title || sku).slice(0, 62);
            const bottomSub = String(p?.ports || p?.category || 'Enterprise Hardware').slice(0, 56);
            ctx.fillStyle = '#0F172A';
            ctx.font = '800 17px Inter, system-ui, sans-serif';
            const btW = ctx.measureText(bottomTitle).width;
            ctx.fillText(bottomTitle, Math.max(32, (W - btW) / 2), 398);

            ctx.fillStyle = '#0284C7';
            ctx.font = '700 13px "JetBrains Mono", monospace';
            const bsW = ctx.measureText(bottomSub).width;
            ctx.fillText(bottomSub, Math.max(32, (W - bsW) / 2), 426);

            let out = canvas.toDataURL('image/webp', 0.86);
            if (!out.startsWith('data:image/webp')) out = canvas.toDataURL('image/jpeg', 0.86);
            return out;
        }

        let _imsOpenImageSnapshot = {};
        async function openImageStudioModal() {
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            const m = document.getElementById('image-studio-modal');
            if (!m) return;
            _imsOpenImageSnapshot = {};
            (db.inventory || []).forEach(p => { _imsOpenImageSnapshot[p.sku] = p.imageUrl || ''; });
            if (typeof ensureAdminBaselineInitialized === 'function') ensureAdminBaselineInitialized();
            m.classList.remove('hidden');
            m.classList.add('flex');
            renderImageStudioGrid();
            safeCreateIcons();

            if (cloudD1.d1Bound && getCloudAdminToken()) {
                const st = await cloudApiFetch('/api/admin/media/stats', 'GET');
                const bdg = document.getElementById('ims-storage-badge');
                if (st && st.ok && bdg) {
                    const mb = (st.totalBytes / (1024 * 1024)).toFixed(2);
                    bdg.textContent = `${st.storageLabel} · ${st.count} Dosya (${mb} MB)`;
                }
            }
        }

        function closeImageStudioModal() {
            const m = document.getElementById('image-studio-modal');
            if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
        }

        function setImageStudioGroupMode(mode) {
            _imsGroupMode = mode === 'sku' ? 'sku' : 'family';
            _imsActiveTargetKey = '';
            const bFam = document.getElementById('ims-mode-family');
            const bSku = document.getElementById('ims-mode-sku');
            if (bFam && bSku) {
                bFam.className = _imsGroupMode === 'family'
                    ? 'px-3 py-1.5 rounded-lg bg-indigo-600 text-white transition-all'
                    : 'px-3 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all';
                bSku.className = _imsGroupMode === 'sku'
                    ? 'px-3 py-1.5 rounded-lg bg-indigo-600 text-white transition-all'
                    : 'px-3 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all';
            }
            renderImageStudioGrid();
        }

        function selectImageStudioTarget(targetKey, displayLabel) {
            _imsActiveTargetKey = targetKey;
            const lbl = document.getElementById('ims-active-paste-target');
            if (lbl) lbl.textContent = `Aktif Ctrl+V Hedefi: ${displayLabel}`;
            document.querySelectorAll('.ims-card-item').forEach(el => {
                const isSel = el.dataset.targetKey === targetKey;
                el.classList.toggle('ring-2', isSel);
                el.classList.toggle('ring-indigo-500', isSel);
            });
        }

        function getImageStudioBuckets() {
            if (_imsGroupMode === 'sku') {
                return db.inventory.map(p => ({
                    targetKey: p.sku,
                    label: `${p.sku} — ${p.title}`,
                    shortLabel: p.sku,
                    products: [p],
                    repProduct: p
                }));
            }
            const map = new Map();
            db.inventory.forEach(p => {
                const fam = detectHardwareVisualFamily(p);
                if (!map.has(fam.key)) {
                    map.set(fam.key, {
                        targetKey: fam.key,
                        label: fam.label,
                        shortLabel: fam.key.toUpperCase(),
                        products: [],
                        repProduct: p
                    });
                }
                map.get(fam.key).products.push(p);
            });
            return Array.from(map.values()).sort((a, b) => b.products.length - a.products.length);
        }

        function renderImageStudioGrid() {
            const totalSkus = db.inventory.length;
            const withVisualSkus = db.inventory.filter(p => Boolean(sanitizeImageUrl(p.imageUrl))).length;
            const realPhotoSkus = db.inventory.filter(p => classifyProductImageType(p.imageUrl) === 'photo').length;
            const inlineB64Cnt = db.inventory.filter(p => classifyProductImageType(p.imageUrl) === 'inline_b64').length;

            const pill = document.getElementById('ims-completion-pill');
            if (pill) pill.textContent = `${withVisualSkus} / ${totalSkus} Görselli (${realPhotoSkus} Fotoğraf)`;

            const b64Btn = document.getElementById('ims-migrate-b64-btn');
            if (b64Btn) b64Btn.classList.toggle('hidden', inlineB64Cnt === 0);

            refreshMissingImageToolbarBadge();

            const filterVal = document.getElementById('ims-filter')?.value || 'all';
            const q = (document.getElementById('ims-search')?.value || '').trim().toLowerCase();

            const buckets = getImageStudioBuckets().filter(b => {
                const types = b.products.map(p => classifyProductImageType(p.imageUrl));
                if (filterVal === 'missing' && !types.includes('missing')) return false;
                if (filterVal === 'needs_photo' && !types.some(t => t === 'missing' || t === 'auto')) return false;
                if (filterVal === 'photo' && !types.includes('photo')) return false;
                if (q) {
                    const hay = `${b.label} ${b.products.map(p => p.sku + ' ' + p.title).join(' ')}`.toLowerCase();
                    if (!hay.includes(q)) return false;
                }
                return true;
            });

            const grid = document.getElementById('ims-cards-grid');
            if (!grid) return;

            if (!buckets.length) {
                grid.innerHTML = `<div class="col-span-full py-12 text-center text-slate-400 bg-white dark:bg-cyber-900 rounded-2xl border border-slate-200 dark:border-cyber-800">Seçili filtreye uygun ürün veya seri kalmadı.</div>`;
                return;
            }

            grid.innerHTML = buckets.map(b => {
                const withImgProd = b.products.find(p => sanitizeImageUrl(p.imageUrl)) || b.repProduct;
                const imgUrl = sanitizeImageUrl(withImgProd.imageUrl);
                const imgType = classifyProductImageType(imgUrl);
                const isSelected = _imsActiveTargetKey === b.targetKey;

                let statusBadge = `<span class="px-2 py-0.5 rounded bg-rose-500/15 text-rose-600 dark:text-rose-400 font-mono text-[9px] font-bold">GÖRSELSİZ</span>`;
                if (imgType === 'photo') statusBadge = `<span class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-mono text-[9px] font-bold">✓ GERÇEK FOTOĞRAF</span>`;
                else if (imgType === 'auto') statusBadge = `<span class="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-mono text-[9px] font-bold">⚙ TEKNİK ÇİZİM</span>`;
                else if (imgType === 'inline_b64') statusBadge = `<span class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono text-[9px] font-bold">BASE64 (CDN'E TAŞIYIN)</span>`;

                const skuChips = b.products.slice(0, 4).map(p => p.sku).join(', ') + (b.products.length > 4 ? ` +${b.products.length - 4}` : '');
                const safeKeyAttr = escapeAttr(b.targetKey);
                const safeShortAttr = escapeAttr(b.shortLabel);

                return `
                    <div data-target-key="${safeKeyAttr}" onclick="selectImageStudioTarget('${safeKeyAttr}', '${safeShortAttr}')"
                        class="ims-card-item cursor-pointer bg-white dark:bg-cyber-900 border border-slate-200 dark:border-cyber-800 hover:border-indigo-400 rounded-2xl p-3.5 flex flex-col justify-between gap-2.5 shadow-sm transition-all ${isSelected ? 'ring-2 ring-indigo-500' : ''}">
                        <div>
                            <div class="flex items-center justify-between gap-1.5">
                                <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-cyber-800 font-mono font-bold text-[10px] text-slate-700 dark:text-slate-200">${b.products.length} SKU</span>
                                ${statusBadge}
                            </div>
                            <div class="font-bold text-xs text-slate-900 dark:text-white mt-1.5 line-clamp-1" title="${escapeAttr(b.label)}">${escapeAttr(b.label)}</div>
                            <div class="font-mono text-[10px] text-slate-400 truncate mt-0.5" title="${escapeAttr(skuChips)}">${escapeAttr(skuChips)}</div>
                        </div>

                        <div class="h-32 rounded-xl bg-white border border-slate-200/90 dark:border-cyber-700 flex items-center justify-center overflow-hidden p-2">
                            ${imgUrl
                                ? `<img src="${escapeAttr(imgUrl)}" alt="${escapeAttr(b.label)}" loading="lazy" class="max-h-full max-w-full object-contain">`
                                : `<div class="text-center text-slate-400 space-y-1"><i data-lucide="image-plus" class="w-6 h-6 mx-auto opacity-60"></i><div class="text-[10px] font-mono">Tıkla &amp; Ctrl+V Yapıştır</div></div>`}
                        </div>

                        <div class="space-y-1.5" onclick="event.stopPropagation();">
                            ${Array.isArray(window._imsDiscoveredCandidates?.[b.targetKey]) && window._imsDiscoveredCandidates[b.targetKey].length > 1 ? `
                                <div class="flex items-center gap-1.5 p-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 overflow-x-auto">
                                    <span class="text-[9px] font-mono font-bold text-emerald-700 dark:text-emerald-300 shrink-0">Alternatifler:</span>
                                    ${window._imsDiscoveredCandidates[b.targetKey].map((cand, cIdx) => `
                                        <button type="button" onclick="selectDiscoveredCandidatePhoto('${safeKeyAttr}', ${cIdx})" title="${escapeAttr(cand.sourceLabel)}" class="w-9 h-9 rounded-lg bg-white border border-slate-300 hover:border-emerald-500 p-0.5 shrink-0 overflow-hidden">
                                            <img src="${escapeAttr(cand.dataUrl)}" alt="Aday ${cIdx + 1}" class="w-full h-full object-contain">
                                        </button>`).join('')}
                                </div>` : ''}
                            <div class="flex items-center gap-1">
                                <button type="button" onclick="fetchOriginalPhotoForStudioCard('${safeKeyAttr}', false)" class="flex-1 py-1.5 px-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-[11px] flex items-center justify-center gap-1 transition-colors" title="Ürünü analiz edip web'den orijinal fotoğrafını getirir">
                                    <i data-lucide="scan-search" class="w-3 h-3"></i> Orijinal Bul
                                </button>
                                <label class="py-1.5 px-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] text-center cursor-pointer transition-colors">
                                    Dosya
                                    <input type="file" accept="image/*" onchange="handleStudioCardFile('${safeKeyAttr}', this)" class="hidden">
                                </label>
                                <button type="button" onclick="applyStudioCardTechVisual('${safeKeyAttr}')" class="py-1.5 px-2 rounded-lg bg-slate-100 dark:bg-cyber-800 hover:bg-indigo-500/15 text-slate-700 dark:text-slate-200 font-bold text-[10px]" title="Teknik Çizim Üret">
                                    Çizim
                                </button>
                                ${imgUrl ? `<button type="button" onclick="clearStudioCardImage('${safeKeyAttr}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10" title="Görseli Kaldır"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>` : ''}
                            </div>
                            <div class="flex gap-1">
                                <input type="text" id="ims-url-${safeKeyAttr}" placeholder="veya https://... görsel URL" class="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-700 font-mono text-[10px]">
                                <button type="button" onclick="importStudioCardExternalUrl('${safeKeyAttr}')" class="px-2 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-700 dark:text-cyan-300 font-bold text-[10px] shrink-0">Çek</button>
                            </div>
                        </div>
                    </div>`;
            }).join('');
            safeCreateIcons();
        }

        function findBucketProductsByTargetKey(targetKey) {
            const bucket = getImageStudioBuckets().find(b => b.targetKey === targetKey);
            return bucket ? bucket : null;
        }

        async function saveStudioTargetImageUrl(targetKey, permanentUrl, labelMsg) {
            const bucket = findBucketProductsByTargetKey(targetKey);
            if (!bucket) return;
            bucket.products.forEach(p => { p.imageUrl = permanentUrl; });
            saveState();
            if (cloudD1.d1Bound && getCloudAdminToken()) {
                await pushAdminStateToD1Now(false);
            }
            renderImageStudioGrid();
            showToast(`${labelMsg} (${bucket.products.length} SKU kalıcı olarak güncellendi).`);
        }

        async function handleStudioCardFile(targetKey, input) {
            const file = input.files && input.files[0];
            if (!file) return;
            input.value = '';
            await uploadBlobToStudioTarget(targetKey, file);
        }

        async function uploadBlobToStudioTarget(targetKey, fileOrBlob) {
            const bucket = findBucketProductsByTargetKey(targetKey);
            if (!bucket) return;
            try {
                showToast('Görsel optimize ediliyor ve buluta kaydediliyor...');
                const dataUrl = await optimizeBlobToStudioDataUrl(fileOrBlob, 760);
                const up = await uploadDataUrlToPermanentCloud(targetKey, bucket.repProduct.sku, dataUrl, 'photo');
                if (!up.ok) {
                    showToast(up.error);
                    return;
                }
                await saveStudioTargetImageUrl(targetKey, up.url, `${bucket.shortLabel} fotoğrafı yüklendi`);
            } catch (e) {
                showToast('Görsel yüklenemedi: ' + e.message);
            }
        }

        async function importStudioCardExternalUrl(targetKey) {
            const inp = document.getElementById('ims-url-' + targetKey);
            const rawUrl = (inp?.value || '').trim();
            if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
                showToast('Lütfen geçerli bir https:// görsel linki girin.');
                return;
            }
            const bucket = findBucketProductsByTargetKey(targetKey);
            if (!bucket) return;

            if (cloudD1.d1Bound && getCloudAdminToken()) {
                showToast('Dış görsel kendi bulut deponuza kopyalanıyor...');
                const res = await cloudApiFetch('/api/admin/media/import-url', 'POST', {
                    sku: bucket.repProduct.sku,
                    mediaKey: `photo-${targetKey}.webp`,
                    sourceUrl: rawUrl
                }, 18000);
                if (res && res.ok && res.url) {
                    await saveStudioTargetImageUrl(targetKey, res.url, `${bucket.shortLabel} dış görseli buluta kopyalandı`);
                    return;
                }
                showToast((res && res.error) || 'Dış sunucu indirmeye izin vermedi; resmi kopyalayıp Ctrl+V ile yapıştırabilirsiniz.');
                return;
            }
            await saveStudioTargetImageUrl(targetKey, sanitizeImageUrl(rawUrl), `${bucket.shortLabel} görsel linki atandı`);
        }

        async function applyStudioCardTechVisual(targetKey) {
            const bucket = findBucketProductsByTargetKey(targetKey);
            if (!bucket) return;
            const useSeries = _imsGroupMode === 'family' && bucket.products.length > 1;
            const dataUrl = generateStudioHardwareDataUrl(bucket.repProduct, useSeries);
            const up = await uploadDataUrlToPermanentCloud(targetKey, bucket.repProduct.sku, dataUrl, 'auto');
            if (!up.ok) { showToast(up.error); return; }
            await saveStudioTargetImageUrl(targetKey, up.url, `${bucket.shortLabel} teknik donanım görseli oluşturuldu`);
        }

        async function clearStudioCardImage(targetKey) {
            await saveStudioTargetImageUrl(targetKey, '', 'Görsel temizlendi');
        }

        function setImsProgress(visible, text = '', pct = 0) {
            const wrap = document.getElementById('ims-progress-wrap');
            const tx = document.getElementById('ims-progress-text');
            const pc = document.getElementById('ims-progress-pct');
            const bar = document.getElementById('ims-progress-bar');
            if (wrap) wrap.classList.toggle('hidden', !visible);
            if (tx) tx.textContent = text;
            if (pc) pc.textContent = `${pct}%`;
            if (bar) bar.style.width = `${pct}%`;
        }

        async function autoFillMissingWithTechnicalVisuals() {
            if (_imsBusy) return;
            const missingProds = db.inventory.filter(p => !sanitizeImageUrl(p.imageUrl));
            if (!missingProds.length) {
                showToast('Tüm ürünlerde zaten görsel mevcut!');
                return;
            }
            _imsBusy = true;
            setImsProgress(true, `${missingProds.length} görselsiz SKU için teknik donanım çizimleri hazırlanıyor...`, 5);

            try {
                const chunkSize = 10;
                let done = 0;
                for (let i = 0; i < missingProds.length; i += chunkSize) {
                    const slice = missingProds.slice(i, i + chunkSize);
                    const batchPayload = slice.map(p => ({
                        clientKey: p.sku,
                        sku: p.sku,
                        prefix: 'auto',
                        mediaKey: `auto-${p.sku}.webp`,
                        dataUrl: generateStudioHardwareDataUrl(p, false)
                    }));

                    if (cloudD1.d1Bound && getCloudAdminToken()) {
                        const res = await cloudApiFetch('/api/admin/media/upload-batch', 'POST', { items: batchPayload }, 25000);
                        if (res && res.ok && Array.isArray(res.items)) {
                            res.items.forEach(saved => {
                                const prod = db.inventory.find(x => x.sku === saved.sku);
                                if (prod && saved.url) prod.imageUrl = saved.url;
                            });
                        }
                    } else {
                        batchPayload.forEach(bp => {
                            const prod = db.inventory.find(x => x.sku === bp.sku);
                            if (prod) prod.imageUrl = bp.dataUrl;
                        });
                    }

                    done += slice.length;
                    const pct = Math.min(98, Math.round((done / missingProds.length) * 95));
                    setImsProgress(true, `Kalıcı buluta yükleniyor: ${done} / ${missingProds.length} SKU`, pct);
                }

                saveState('Toplu teknik görsel ataması');
                setImsProgress(true, `✓ ${missingProds.length} ürüne teknik görsel atandı. Kalıcı yapmak için "Değişiklikleri Kaydet" butonuna basın (veya Geri Al ile iptal edin).`, 100);
                renderImageStudioGrid();
                showToast(`${missingProds.length} ürüne teknik görsel hazırlandı. Onaylamak için "Değişiklikleri Kaydet" tuşuna basın.`);
            } finally {
                _imsBusy = false;
            }
        }

        async function migrateInlineBase64ImagesToCloud() {
            if (_imsBusy || !cloudD1.d1Bound || !getCloudAdminToken()) return;
            const b64Prods = db.inventory.filter(p => classifyProductImageType(p.imageUrl) === 'inline_b64');
            if (!b64Prods.length) return;
            _imsBusy = true;
            setImsProgress(true, `${b64Prods.length} Base64 görsel CDN'e taşınıyor...`, 10);
            try {
                let migrated = 0;
                for (let i = 0; i < b64Prods.length; i++) {
                    const p = b64Prods[i];
                    const up = await uploadDataUrlToPermanentCloud(p.sku, p.sku, p.imageUrl, 'photo');
                    if (up.ok && up.url) {
                        p.imageUrl = up.url;
                        migrated++;
                    }
                    setImsProgress(true, `Taşınıyor: ${i + 1} / ${b64Prods.length}`, Math.round(((i + 1) / b64Prods.length) * 95));
                }
                saveState();
                await pushAdminStateToD1Now(false);
                setImsProgress(true, `✓ ${migrated} Base64 görsel kalıcı /api/media/ CDN linkine dönüştürüldü.`, 100);
                renderImageStudioGrid();
            } finally {
                _imsBusy = false;
            }
        }

        function handleImageStudioDrop(ev) {
            ev.preventDefault();
            ev.currentTarget.classList.remove('border-indigo-500', 'bg-indigo-500/10');
            if (ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files.length) {
                handleImageStudioMultiFiles(ev.dataTransfer.files);
            }
        }

        async function handleImageStudioMultiFiles(fileList) {
            const files = Array.from(fileList || []).filter(f => f.type.startsWith('image/'));
            if (!files.length || _imsBusy) return;

            const normStr = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]+/g, '');
            const sortedProds = [...db.inventory].sort((a, b) => b.sku.length - a.sku.length);

            const matchedQueue = [];
            for (const f of files) {
                const baseName = f.name.replace(/\.[a-z0-9]+$/i, '');
                const cleanFile = normStr(baseName);
                const hitProd = sortedProds.find(p => {
                    const cleanSku = normStr(p.sku.replace(/=$/, ''));
                    return cleanSku.length >= 4 && (cleanFile.includes(cleanSku) || cleanSku.includes(cleanFile));
                });
                if (hitProd) {
                    matchedQueue.push({ file: f, prod: hitProd });
                } else if (files.length === 1 && _imsActiveTargetKey) {
                    await uploadBlobToStudioTarget(_imsActiveTargetKey, f);
                    return;
                }
            }

            if (!matchedQueue.length) {
                showToast('Dosya adlarında eşleşen SKU bulunamadı. Dosyaları SKU adıyla (Örn: C9300-48P-A.jpg) adlandırın veya önce bir kart seçip yükleyin.');
                return;
            }

            _imsBusy = true;
            let appliedCount = 0;
            try {
                for (let i = 0; i < matchedQueue.length; i++) {
                    const { file, prod } = matchedQueue[i];
                    const pct = Math.round(((i + 1) / matchedQueue.length) * 95);
                    setImsProgress(true, `Eşleştiriliyor (${i + 1}/${matchedQueue.length}): ${file.name} -> ${prod.sku}`, pct);

                    const dataUrl = await optimizeBlobToStudioDataUrl(file, 760);
                    const fam = detectHardwareVisualFamily(prod);
                    const keyToSave = _imsGroupMode === 'family' ? fam.key : prod.sku;
                    const up = await uploadDataUrlToPermanentCloud(keyToSave, prod.sku, dataUrl, 'photo');
                    if (up.ok && up.url) {
                        if (_imsGroupMode === 'family') {
                            db.inventory.forEach(p => {
                                if (detectHardwareVisualFamily(p).key === fam.key) {
                                    p.imageUrl = up.url;
                                    appliedCount++;
                                }
                            });
                        } else {
                            prod.imageUrl = up.url;
                            appliedCount++;
                        }
                    }
                }
                saveState();
                if (cloudD1.d1Bound && getCloudAdminToken()) await pushAdminStateToD1Now(false);
                setImsProgress(true, `✓ ${matchedQueue.length} dosya eşleştirildi, toplam ${appliedCount} SKU kalıcı güncellendi.`, 100);
                renderImageStudioGrid();
                showToast(`${matchedQueue.length} fotoğraf eşleştirildi ve ${appliedCount} ürüne uygulandı.`);
            } finally {
                _imsBusy = false;
                const mf = document.getElementById('ims-multi-files');
                if (mf) mf.value = '';
            }
        }

        window.addEventListener('paste', async (ev) => {
            if (!isAdminHost() || !isAdminAuthenticated) return;
            const prodModalOpen = !document.getElementById('admin-product-modal')?.classList.contains('hidden');
            const studioModalOpen = !document.getElementById('image-studio-modal')?.classList.contains('hidden');
            if (!prodModalOpen && !studioModalOpen) return;

            const items = ev.clipboardData && ev.clipboardData.items;
            if (!items) return;
            let imgBlob = null;
            for (let i = 0; i < items.length; i++) {
                if (items[i].type && items[i].type.startsWith('image/')) {
                    imgBlob = items[i].getAsFile();
                    break;
                }
            }
            if (!imgBlob) return;
            ev.preventDefault();

            if (prodModalOpen) {
                await processSingleModalBlobUpload(imgBlob);
            } else if (studioModalOpen) {
                if (!_imsActiveTargetKey) {
                    showToast('Yapıştırmadan önce Görsel Merkezinde bir ürün veya seri kartına tıklayıp seçin.');
                    return;
                }
                await uploadBlobToStudioTarget(_imsActiveTargetKey, imgBlob);
            }
        });

        // =====================================================================
        // B2B SİPARİŞ ONAY, REVİZE, STOK İADELİ RED, TOPLU SİLME & HUKUKİ MODÜLLER
        // =====================================================================
        let _orderReviseDraftItems = [];

        async function runAdminOrderAction(orderId, action, extraPayload = {}) {
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            const ord = db.orders.find(o => o.id === orderId);
            if (!ord) return;
            if (action === 'reject' && !extraPayload.skipConfirm) {
                if (!confirm(`${ord.id} (${ord.company}) teklifini iptal edip ayrılan ürün stoklarını depoya geri yüklemek istiyor musunuz?`)) return;
            }

            if (cloudD1.d1Bound && getCloudAdminToken()) {
                const res = await cloudApiFetch('/api/admin/order-action', 'POST', { orderId, action, ...extraPayload }, 15000);
                if (res && res.ok && res.order) {
                    const idx = db.orders.findIndex(o => o.id === orderId);
                    if (idx >= 0) db.orders[idx] = res.order;
                    if (action === 'reject') await pullCloudState(false, false);
                    saveState();
                    showToast(`${orderId} güncellendi: ${res.order.status}`);
                    return;
                }
            }

            const stamp = new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toTimeString().slice(0, 5);
            if (action === 'approve') {
                ord.status = extraPayload.nextStatus || 'Proforma Onaylandı';
                ord.approvedAt = stamp;
            } else if (action === 'reject') {
                ord.status = 'Teklif Reddedildi / İptal';
                ord.rejectedAt = stamp;
                if (!ord.stockRestored) {
                    (ord.items || []).forEach(it => {
                        const p = db.inventory.find(x => x.sku === it.sku);
                        if (p) p.stock = (Number(p.stock) || 0) + (Number(it.qty) || 0);
                    });
                    ord.stockRestored = true;
                }
            } else if (action === 'refresh_rate') {
                ord.lockedRate = db.settings.effectiveUSD;
                ord.rateRefreshedAt = stamp;
                ord.createdAtMs = Date.now();
            } else if (action === 'revise') {
                if (Array.isArray(extraPayload.revisedItems)) ord.items = extraPayload.revisedItems;
                if (extraPayload.adminNote !== undefined) ord.adminNote = extraPayload.adminNote;
                if (extraPayload.trackingInfo) {
                    ord.trackingInfo = extraPayload.trackingInfo;
                    ord.status = 'Sevkiyatta / Kargoda';
                } else if (extraPayload.approveNow) {
                    ord.status = 'Proforma Onaylandı';
                    ord.approvedAt = stamp;
                }
            }
            saveState();
            showToast(`${orderId} durumu "${ord.status}" olarak güncellendi.`);
        }

        async function approveCurrentProformaOrder() {
            if (!currentOpenProformaId) return;
            await runAdminOrderAction(currentOpenProformaId, 'approve');
            openProformaPreview(currentOpenProformaId);
        }

        async function bulkApproveSelectedOrders() {
            if (!selectedOrderIds.size) return;
            const ids = Array.from(selectedOrderIds);
            for (const id of ids) {
                await runAdminOrderAction(id, 'approve', { skipConfirm: true });
            }
            selectedOrderIds.clear();
            renderAdminOrders();
            showToast(`${ids.length} teklif topluca onaylandı.`);
        }

        function bulkDeleteSelectedOrders() {
            if (!isAdminSessionValid()) { logoutAdmin('Oturum süresi doldu.'); return; }
            if (!selectedOrderIds.size) return;
            if (!confirm(`Seçili ${selectedOrderIds.size} adet sipariş/proformayı silip Çöp Kutusuna taşımak istiyor musunuz?`)) return;
            const ids = new Set(selectedOrderIds);
            db.orders.forEach(ord => {
                if (ids.has(ord.id)) {
                    pushToTrash('order', `${ord.id} · ${ord.company}`, `${ord.date} · ${(ord.items || []).length} kalem · ${ord.status}`, ord);
                }
            });
            db.orders = db.orders.filter(o => !ids.has(o.id));
            selectedOrderIds.clear();
            saveState();
            showToast(`${ids.size} kayıt Çöp Kutusuna taşındı.`);
        }

        function openOrderReviseModal(orderId) {
            const ord = db.orders.find(o => o.id === orderId);
            if (!ord) return;
            document.getElementById('ord-rev-id').value = ord.id;
            document.getElementById('ord-rev-title').textContent = `Teklif Revizyonu & Sevkiyat: ${ord.id} (${ord.company})`;
            document.getElementById('ord-rev-note').value = ord.adminNote || '';
            document.getElementById('ord-rev-tracking').value = ord.trackingInfo || '';
            _orderReviseDraftItems = (ord.items || []).map(it => ({ ...it }));
            renderOrderReviseDraftItems();
            const m = document.getElementById('order-revise-modal');
            if (m) { m.classList.remove('hidden'); m.classList.add('flex'); safeCreateIcons(); }
        }

        function closeOrderReviseModal() {
            const m = document.getElementById('order-revise-modal');
            if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
        }

        function renderOrderReviseDraftItems() {
            const box = document.getElementById('ord-rev-items');
            if (!box) return;
            box.innerHTML = _orderReviseDraftItems.map((it, idx) => `
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-cyber-950 border border-slate-200 dark:border-cyber-800 flex flex-wrap items-center justify-between gap-2">
                    <div class="min-w-0 flex-1">
                        <div class="font-mono font-bold text-cyan-600 dark:text-cyan-400">${escapeAttr(it.sku)}</div>
                        <div class="text-[11px] text-slate-500 truncate">${escapeAttr(it.title || '')}</div>
                    </div>
                    <div class="flex items-center gap-2">
                        <label class="text-[10px] font-mono text-slate-400">Adet:</label>
                        <input type="number" min="1" value="${it.qty}" onchange="_orderReviseDraftItems[${idx}].qty=Math.max(1,parseInt(this.value,10)||1)" class="w-14 px-2 py-1 rounded-lg bg-white dark:bg-cyber-900 border border-slate-300 dark:border-cyber-700 font-mono font-bold text-center">
                        <label class="text-[10px] font-mono text-slate-400">Birim $:</label>
                        <input type="number" min="1" step="0.01" value="${it.unitUSD}" onchange="_orderReviseDraftItems[${idx}].unitUSD=Math.max(1,parseFloat(this.value)||1)" class="w-24 px-2 py-1 rounded-lg bg-white dark:bg-cyber-900 border border-cyan-500/40 font-mono font-bold">
                    </div>
                </div>`).join('');
        }

        function applyOrderReviseExtraDiscount() {
            const pct = Math.min(50, Math.max(0, parseFloat(document.getElementById('ord-rev-extra-pct')?.value) || 0));
            if (!pct) return;
            _orderReviseDraftItems.forEach(it => {
                it.unitUSD = Math.max(1, Math.round((Number(it.unitUSD) || 1) * (1 - pct / 100) * 100) / 100);
            });
            renderOrderReviseDraftItems();
            showToast(`Kalemlere ek -%${pct} proje iskontosu uygulandı.`);
        }

        async function saveOrderRevision(approveNow) {
            const orderId = document.getElementById('ord-rev-id')?.value;
            if (!orderId) return;
            const adminNote = (document.getElementById('ord-rev-note')?.value || '').trim();
            const trackingInfo = (document.getElementById('ord-rev-tracking')?.value || '').trim();
            await runAdminOrderAction(orderId, 'revise', {
                revisedItems: _orderReviseDraftItems,
                adminNote,
                trackingInfo,
                approveNow
            });
            closeOrderReviseModal();
        }

        async function submitDealerPaymentNotice(orderId) {
            const note = prompt(`${orderId} siparişi için Havale/EFT dekont numarası veya banka açıklama bilgisini girin:`);
            if (!note || !note.trim()) return;
            if (cloudD1.d1Bound) {
                const res = await cloudApiFetch('/api/dealer/order-payment-notice', 'POST', { orderId, paymentNote: note.trim() }, 12000);
                if (res && res.ok && res.order) {
                    const idx = db.orders.findIndex(o => o.id === orderId);
                    if (idx >= 0) db.orders[idx] = res.order;
                    openDealerOrdersModal();
                    showToast('Ödeme bildiriminiz finans merkezine iletildi.');
                    return;
                }
            }
            const ord = db.orders.find(o => o.id === orderId);
            if (ord) {
                ord.paymentNotice = { note: note.trim(), notifiedAt: new Date().toLocaleDateString('tr-TR') };
                ord.status = 'Havale/EFT Bekleniyor';
                saveState();
                openDealerOrdersModal();
                showToast('Ödeme bildiriminiz kaydedildi.');
            }
        }

        function openLegalDocumentModal(docType) {
            const titleEl = document.getElementById('legal-doc-title');
            const bodyEl = document.getElementById('legal-doc-body');
            const m = document.getElementById('legal-doc-modal');
            if (!m || !titleEl || !bodyEl) return;

            if (docType === 'kvkk') {
                titleEl.textContent = '6698 Sayılı Kişisel Verilerin Korunması Kanunu (KVKK) Aydınlatma Metni';
                bodyEl.innerHTML = `
                    <p><strong>Veri Sorumlusu:</strong> Enterprise Corporation Technology (e-corptech.com — Maslak Teknoloji Kampüsü, Sarıyer / İstanbul)</p>
                    <p><strong>1. İşlenen Veriler ve Amaç:</strong> B2B Bayi Portalı üyelik başvurusu ve kurumsal ticari faaliyetler kapsamında paylaştığınız firma ünvanı, vergi dairesi, vergi kimlik numarası / TCKN, yetkili ad-soyad, kurumsal e-posta, telefon ve fatura/sevkiyat adresi bilgileriniz; bayi cari hesabınızın açılması, resmi proforma fatura düzenlenmesi, sevkiyat ve satış sonrası teknik destek süreçlerinin yürütülmesi amacıyla 6698 sayılı Kanun'un 5/2-(c) ve (f) maddeleri uyarınca işlenmektedir.</p>
                    <p><strong>2. Ticari Elektronik İleti Tercihleri:</strong> Kayıt formunda yer alan E-posta (Mail), Telefon/SMS ve WhatsApp iletişim izinleri tamamen isteğe bağlıdır; onay vermeniz halinde yalnızca kurumsal stok, fiyat listesi ve kampanya bilgilendirmeleri için kullanılır ve dilediğiniz an ücretsiz olarak iptal edilebilir.</p>
                    <p><strong>3. Haklarınız:</strong> KVKK Madde 11 kapsamındaki tüm taleplerinizi <code>Cinar.solutions@gmail.com</code> adresine yazılı olarak iletebilirsiniz.</p>`;
            } else {
                titleEl.textContent = 'Enterprise Corporation Technology — B2B Portal Kullanım Koşulları ve Bayilik Sözleşmesi';
                bodyEl.innerHTML = `
                    <p><strong>1. Kapsam:</strong> İşbu sözleşme, e-corptech.com B2B Bayi Portalı üzerinden kurumsal ağ, sunucu ve BT teçhizatı tedarik eden tüzel/gerçek kişi tacirler (Bayi) ile Enterprise Corporation Technology arasındaki çalışma esaslarını düzenler.</p>
                    <p><strong>2. Kurumsal Üyelik &amp; Gizlilik:</strong> Bayi hesabına tanımlanan özel kademe iskonto oranları ticari sır niteliğindedir; üçüncü kişilerle paylaşılamaz. Kullanıcı adı ve şifre güvenliğinden Bayi sorumludur.</p>
                    <p><strong>3. Proforma &amp; 24 Saat Kur Opsiyonu:</strong> Portal üzerinden oluşturulan resmi proforma faturalarda TCMB efektif kuru 24 saat süreyle sabitlenir. Süresi içinde ödemesi bildirilmeyen tekliflerde güncel kur ve stok durumu esas alınır.</p>
                    <p><strong>4. Garanti &amp; Teslimat:</strong> Katalogda yer alan kapalı kutu orijinal ürünler ve belirtilen Cisco Refresh (-RF) donanımlar resmi faturalı olarak sevk edilir.</p>`;
            }
            m.classList.remove('hidden');
            m.classList.add('flex');
            safeCreateIcons();
        }

        function closeLegalDocumentModal() {
            const m = document.getElementById('legal-doc-modal');
            if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
        }

        function exportConsentedDealersCsv(channelFilter = 'all') {
            if (!isAdminHost() || !isAdminAuthenticated) { showToast('Güvenlik politikası gereği siteden dosya indirme işlemi kapatılmıştır.'); return; } 
            const approved = db.dealers.filter(d => d.approvalStatus !== 'pending');
            const list = approved.filter(d => {
                const c = d.consents || {};
                if (channelFilter === 'email') return Boolean(c.email);
                if (channelFilter === 'phone') return Boolean(c.phone);
                if (channelFilter === 'whatsapp') return Boolean(c.whatsapp);
                return true;
            });
            const sep = ';';
            const escCsv = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
            const header = ['Firma_Unvani','Vergi_Dairesi','Vergi_No','Yetkili','Eposta','Telefon','Kademe','KVKK_Onay','Mail_Izni','Telefon_Izni','WhatsApp_Izni','Onay_Tarihi'].join(sep);
            const rows = list.map(d => {
                const c = d.consents || {};
                const parts = splitLegacyVknParts(d);
                return [
                    escCsv(d.company), escCsv(parts.taxOffice), escCsv(parts.taxNumber || d.vkn || ''),
                    escCsv(d.contact), escCsv(d.email), escCsv(d.phone), escCsv(d.tier),
                    c.kvkk ? 'Evet' : 'Mevcut Kayıt',
                    c.email ? 'Evet' : 'Hayır',
                    c.phone ? 'Evet' : 'Hayır',
                    c.whatsapp ? 'Evet' : 'Hayır',
                    escCsv(c.consentedAt || d.appliedAt || '')
                ].join(sep);
            });
            const blob = new Blob(['\uFEFF' + [header, ...rows].join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8;' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `ecorptech_izinli_bayi_listesi_${channelFilter}.csv`;
            a.click();
            showToast(`${list.length} bayilik iletişim listesi indirildi.`);
        }

        // =====================================================================
        // GÖRSEL MERKEZİ & ÜRÜN FORMU: DOĞRULANMIŞ ORİJİNAL ÜRÜN FOTOĞRAFI İSTEMCİSİ V34
        // =====================================================================
        window._imsDiscoveredCandidates = {};

        function normalizeDiscoveredDataUrlToStudioWebp(rawDataUrl, maxDim = 760) {
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.onload = () => {
                    let w = img.naturalWidth || img.width || 0;
                    let h = img.naturalHeight || img.height || 0;
                    // Bozuk/ikon boyutlu (<140px) veya dikey A4 PDF/doküman taraması (h > w * 1.42) olan görselleri istemcide de reddet!
                    if (w < 140 || h < 80) {
                        reject(new Error('Görsel çözünürlüğü çok düşük (ikon/rozet reddedildi)'));
                        return;
                    }
                    if (h > w * 1.42) {
                        reject(new Error('Dikey doküman/sayfa görseli reddedildi'));
                        return;
                    }
                    if (w > h && w > maxDim) {
                        h = Math.max(1, Math.round((h * maxDim) / w));
                        w = maxDim;
                    } else if (h >= w && h > maxDim) {
                        w = Math.max(1, Math.round((w * maxDim) / h));
                        h = maxDim;
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, w, h);
                    ctx.drawImage(img, 0, 0, w, h);
                    let out = canvas.toDataURL('image/webp', 0.88);
                    if (!out.startsWith('data:image/webp')) out = canvas.toDataURL('image/jpeg', 0.87);
                    resolve(out);
                };
                img.onerror = () => reject(new Error('Görsel çözümlenemedi'));
                img.src = rawDataUrl;
            });
        }

        async function fetchModalOriginalProductPhoto() {
            const sku = (document.getElementById('ap-sku')?.value || '').trim().toUpperCase();
            if (!sku) { showToast('Önce SKU / Model Kodu girin.'); return; }
            if (!cloudD1.d1Bound || !getCloudAdminToken()) {
                showToast('Web üzerinden orijinal görsel keşfi için aktif Cloudflare D1 yönetici oturumu gereklidir.');
                return;
            }
            const brand = document.getElementById('ap-brand')?.value || 'Cisco';
            const title = (document.getElementById('ap-title')?.value || '').trim() || sku;
            const catSel = document.getElementById('ap-category')?.value;
            const category = (catSel && catSel !== 'AUTO') ? catSel : classifyProductByPrompt({ sku, brand, title, spec: '' }, db.settings.categoryPrompt);

            const btn = document.getElementById('ap-find-orig-btn');
            const stEl = document.getElementById('ap-image-status');
            if (btn) btn.disabled = true;
            if (stEl) {
                stEl.textContent = `🔍 ${brand} ${sku} analiz ediliyor (yalnızca SKU doğrulamalı orijinal ürün fotoğrafları taranıyor)...`;
                stEl.className = 'text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold';
            }

            const res = await cloudApiFetch('/api/admin/media/auto-discover', 'POST', {
                sku, brand, title, category, maxCandidates: 4
            }, 24000);

            if (!res || !res.ok || !Array.isArray(res.candidates) || !res.candidates.length) {
                if (btn) btn.disabled = false;
                const msg = (res && res.error) || `${sku} için doğrulanmış orijinal fotoğraf bulunamadı (alakasız görsel atanmadı).`;
                if (stEl) { stEl.textContent = msg; stEl.className = 'text-[10px] font-mono text-amber-600 dark:text-amber-400'; }
                showToast(msg);
                return;
            }

            let applied = false;
            for (const cand of res.candidates) {
                try {
                    const cleanWebp = await normalizeDiscoveredDataUrlToStudioWebp(cand.dataUrl, 760);
                    const up = await uploadDataUrlToPermanentCloud(sku, sku, cleanWebp, 'photo');
                    if (up.ok && up.url) {
                        modalImageData = up.url;
                        const inp = document.getElementById('ap-image-url');
                        if (inp) inp.value = up.url;
                        updateProductImagePreview();
                        if (stEl) {
                            stEl.textContent = `✓ Doğrulanmış orijinal ürün fotoğrafı bulundu (${cand.sourceLabel}) — Kaydet ile yayınlayın.`;
                            stEl.className = 'text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold';
                        }
                        showToast(`✓ ${sku} doğrulanmış fotoğrafı (${cand.sourceLabel}) getirildi.`);
                        applied = true;
                        break;
                    }
                } catch (e) {}
            }
            if (btn) btn.disabled = false;
            if (!applied) showToast('Bulunan aday görseller kalite filtresini geçemedi; mevcut görsel korundu.');
        }

        async function fetchOriginalPhotoForStudioCard(targetKey, silentMode = false) {
            const bucket = findBucketProductsByTargetKey(targetKey);
            if (!bucket) return false;
            if (!cloudD1.d1Bound || !getCloudAdminToken()) {
                if (!silentMode) showToast('Orijinal görsel keşfi için aktif Cloudflare D1 yönetici oturumu gereklidir.');
                return false;
            }
            const p = bucket.repProduct;
            if (!silentMode) showToast(`🔍 ${p.brand} ${p.sku} için doğrulanmış orijinal fotoğraf aranıyor...`);

            const res = await cloudApiFetch('/api/admin/media/auto-discover', 'POST', {
                sku: p.sku,
                brand: p.brand,
                title: p.title,
                category: p.category,
                maxCandidates: silentMode ? 2 : 4
            }, 24000);

            if (!res || !res.ok || !Array.isArray(res.candidates) || !res.candidates.length) {
                if (!silentMode) showToast(`${p.sku}: Doğrulanmış fotoğraf bulunamadı (alakasız görsel atanmadı).`);
                return false;
            }

            // Adayları istemci boyut/oran filtresinden geçir
            const validCands = [];
            for (const c of res.candidates) {
                try {
                    const cleanWebp = await normalizeDiscoveredDataUrlToStudioWebp(c.dataUrl, 760);
                    validCands.push({ ...c, cleanWebp });
                } catch (e) {}
            }
            if (!validCands.length) {
                if (!silentMode) showToast(`${p.sku}: Aday görseller boyut/doküman filtresini geçemedi.`);
                return false;
            }

            window._imsDiscoveredCandidates[targetKey] = validCands;
            const best = validCands[0];
            const up = await uploadDataUrlToPermanentCloud(targetKey, p.sku, best.cleanWebp, 'photo');
            if (!up.ok || !up.url) return false;

            bucket.products.forEach(prod => { prod.imageUrl = up.url; });
            if (!silentMode) {
                saveState(`${bucket.shortLabel} görseli güncellendi`);
                renderImageStudioGrid();
                showToast(`✓ ${bucket.shortLabel} fotoğrafı (${best.sourceLabel}) önizlemeye alındı. Beğenmezseniz "Geri Al" veya onaylamak için "Değişiklikleri Kaydet" tuşuna basın.`);
            }
            return true;
        }

        async function selectDiscoveredCandidatePhoto(targetKey, candIdx) {
            const list = window._imsDiscoveredCandidates?.[targetKey];
            const cand = Array.isArray(list) ? list[candIdx] : null;
            const bucket = findBucketProductsByTargetKey(targetKey);
            if (!cand || !bucket) return;
            try {
                const webpData = cand.cleanWebp || await normalizeDiscoveredDataUrlToStudioWebp(cand.dataUrl, 760);
                const up = await uploadDataUrlToPermanentCloud(targetKey, bucket.repProduct.sku, webpData, 'photo');
                if (up.ok && up.url) {
                    bucket.products.forEach(p => { p.imageUrl = up.url; });
                    saveState(`${bucket.shortLabel} alternatif fotoğraf seçildi`);
                    renderImageStudioGrid();
                    showToast(`${bucket.shortLabel} alternatif fotoğrafı seçildi. Onaylamak için "Değişiklikleri Kaydet" tuşuna basın.`);
                }
            } catch (e) {
                showToast('Alternatif görsel uygulanamadı.');
            }
        }

        async function autoDiscoverAllMissingOriginalPhotos() {
            if (_imsBusy) return;
            if (!cloudD1.d1Bound || !getCloudAdminToken()) {
                showToast('Web üzerinden toplu orijinal görsel çekimi için aktif Cloudflare D1 oturumu gereklidir.');
                return;
            }
            const targets = getImageStudioBuckets().filter(b =>
                b.products.some(p => classifyProductImageType(p.imageUrl) !== 'photo')
            );
            if (!targets.length) {
                showToast('Tüm ürünlerde zaten gerçek ürün fotoğrafı bulunuyor.');
                return;
            }

            _imsBusy = true;
            const btn = document.getElementById('ims-autodiscover-orig-btn');
            if (btn) btn.disabled = true;
            let updatedSkus = 0, matchedGroups = 0, skippedGroups = 0;

            try {
                for (let i = 0; i < targets.length; i++) {
                    const b = targets[i];
                    const pct = Math.max(4, Math.round(((i + 1) / targets.length) * 96));
                    setImsProgress(true, `🔍 Doğrulanmış SKU fotoğrafı taranıyor (${i + 1}/${targets.length}): ${b.repProduct.brand} ${b.repProduct.sku}...`, pct);
                    const ok = await fetchOriginalPhotoForStudioCard(b.targetKey, true);
                    if (ok) {
                        matchedGroups++;
                        updatedSkus += b.products.length;
                        renderImageStudioGrid();
                    } else {
                        skippedGroups++;
                    }
                }
                if (matchedGroups > 0) {
                    saveState(`Toplu orijinal görsel keşfi (${updatedSkus} SKU)`);
                }
                setImsProgress(
                    true,
                    `✓ Tarama bitti: ${matchedGroups} seri doğrulandı (${updatedSkus} SKU), ${skippedGroups} seride alakasız görsel engellendi. Kalıcı yapmak için "Değişiklikleri Kaydet" veya iptal için "Geri Al" tuşuna basın.`,
                    100
                );
                renderImageStudioGrid();
                showToast(matchedGroups > 0
                    ? `✓ ${updatedSkus} SKU önizlemeye alındı. Kalıcı yapmak için "Değişiklikleri Kaydet" tuşuna basın.`
                    : 'Yeni doğrulanmış fotoğraf bulunamadı; hiçbir ürün görseli bozulmadı.');
            } finally {
                _imsBusy = false;
                if (btn) btn.disabled = false;
            }
        }

        function revertImageStudioToOpenState() {
            if (!_imsOpenImageSnapshot || !Object.keys(_imsOpenImageSnapshot).length) {
                showToast('Geri dönülecek açılış kaydı bulunamadı.');
                return;
            }
            let changed = 0;
            db.inventory.forEach(p => {
                if (_imsOpenImageSnapshot[p.sku] !== undefined && (p.imageUrl || '') !== _imsOpenImageSnapshot[p.sku]) {
                    p.imageUrl = _imsOpenImageSnapshot[p.sku];
                    changed++;
                }
            });
            if (!changed) {
                showToast('Görseller zaten Görsel Merkezi açıldığındaki durumda.');
                return;
            }
            saveState('Görsel Merkezi açılış haline dönüldü');
            renderImageStudioGrid();
            showToast(`↺ ${changed} SKU görseli açılış haline geri döndürüldü.`);
        }

        // =====================================================================
        // GLOBAL GERİ AL (UNDO) / İLERİ AL (REDO) / DEĞİŞİKLİKLERİ KAYDET MOTORU V34
        // (Tüm Admin Sekmelerinde, Görsel Merkezinde ve Ctrl+Z / Ctrl+Y / Ctrl+S İle Çalışır)
        // =====================================================================
        const MAX_ADMIN_UNDO_STEPS = 35;
        let _adminHistoryPast = [];
        let _adminHistoryFuture = [];
        let _adminCurrentBaselineJson = '';
        let _adminLastSavedJson = '';
        let _adminUnsavedCount = 0;
        let _suppressAdminHistoryRecord = false;
        let _commitSavingNow = false;

        function ensureAdminBaselineInitialized() {
            const snap = JSON.stringify(db);
            if (!_adminCurrentBaselineJson) _adminCurrentBaselineJson = snap;
            if (!_adminLastSavedJson) _adminLastSavedJson = snap;
        }

        function hasUnsavedAdminChanges() {
            return _adminUnsavedCount > 0;
        }

        function recordAdminStateMutation(actionLabel) {
            if (_suppressAdminHistoryRecord || _suppressCloudPush) return;
            if (!(isAdminHost() && isAdminAuthenticated)) return;

            const nextSnap = JSON.stringify(db);
            if (!_adminCurrentBaselineJson) {
                _adminCurrentBaselineJson = nextSnap;
                if (!_adminLastSavedJson) _adminLastSavedJson = nextSnap;
                return;
            }
            if (nextSnap === _adminCurrentBaselineJson) return;

            _adminHistoryPast.push({
                snapJson: _adminCurrentBaselineJson,
                label: String(actionLabel || 'Değişiklik'),
                time: new Date().toTimeString().slice(0, 5)
            });
            if (_adminHistoryPast.length > MAX_ADMIN_UNDO_STEPS) {
                _adminHistoryPast.shift();
            }
            _adminHistoryFuture = [];
            _adminCurrentBaselineJson = nextSnap;

            if (nextSnap === _adminLastSavedJson) {
                _adminUnsavedCount = 0;
            } else {
                _adminUnsavedCount++;
            }
        }

        function updateAdminHistoryAndSaveUI() {
            const undoCount = _adminHistoryPast.length;
            const redoCount = _adminHistoryFuture.length;
            const dirty = _adminUnsavedCount > 0;

            // 1. Üst Header, Görsel Merkezi ve Yüzen Vitrin Geri Al / İleri Al butonları
            ['adm-top-undo-btn', 'ims-undo-btn', 'ims-top-undo-btn', 'adm-float-undo-btn'].forEach(id => {
                const btn = document.getElementById(id);
                if (btn) btn.disabled = undoCount === 0;
            });
            ['adm-top-redo-btn', 'ims-redo-btn'].forEach(id => {
                const btn = document.getElementById(id);
                if (btn) btn.disabled = redoCount === 0;
            });

            const undoCntBadge = document.getElementById('adm-top-undo-cnt');
            if (undoCntBadge) {
                undoCntBadge.textContent = String(undoCount);
                undoCntBadge.classList.toggle('hidden', undoCount === 0);
            }

            // 2. Kaydet Butonlarının Durumu (Değişiklik Varken Parlak Yeşil/Kehribar, Kayıtlıyken Sakin)
            const topSaveBtn = document.getElementById('adm-top-save-btn');
            const topSaveLbl = document.getElementById('adm-top-save-lbl');
            if (topSaveBtn && topSaveLbl) {
                if (_commitSavingNow) {
                    topSaveLbl.textContent = 'Kaydediliyor...';
                } else if (dirty) {
                    topSaveBtn.className = 'px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all';
                    topSaveLbl.textContent = `Değişiklikleri Kaydet (${_adminUnsavedCount})`;
                } else {
                    topSaveBtn.className = 'px-3 py-1.5 rounded-lg bg-slate-800 dark:bg-cyber-800 hover:bg-slate-700 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-all';
                    topSaveLbl.textContent = 'Kayıtlı ✓';
                }
            }

            ['ims-save-lbl', 'ims-top-save-lbl', 'adm-float-save-lbl'].forEach(id => {
                const el = document.getElementById(id);
                if (!el) return;
                if (_commitSavingNow) el.textContent = 'Kaydediliyor...';
                else if (dirty) el.textContent = id === 'ims-save-lbl' ? `Değişiklikleri Kaydet (${_adminUnsavedCount})` : `Kaydet (${_adminUnsavedCount})`;
                else el.textContent = 'Kayıtlı ✓';
            });

            // 3. Alt Yüzen Kaydet / Geri Al / İptal Çubuğu (#admin-unsaved-dock)
            const dock = document.getElementById('admin-unsaved-dock');
            const dockTxt = document.getElementById('adm-dock-status-txt');
            const imsOpen = !document.getElementById('image-studio-modal')?.classList.contains('hidden');
            if (dock) {
                const shouldShowDock = isAdminHost() && isAdminAuthenticated && appMode === 'admin' && dirty && !imsOpen;
                dock.classList.toggle('hidden', !shouldShowDock);
                if (dockTxt) dockTxt.textContent = `${_adminUnsavedCount} kaydedilmemiş değişiklik var`;
            }
        }

        function undoAdminChange() {
            if (!isAdminHost() || !isAdminAuthenticated) return;
            if (!_adminHistoryPast.length) {
                showToast('Geri alınacak değişiklik bulunmuyor.');
                return;
            }
            const lastEntry = _adminHistoryPast.pop();
            _adminHistoryFuture.push({
                snapJson: JSON.stringify(db),
                label: lastEntry.label,
                time: new Date().toTimeString().slice(0, 5)
            });

            _suppressAdminHistoryRecord = true;
            try {
                db = JSON.parse(lastEntry.snapJson);
                _adminCurrentBaselineJson = lastEntry.snapJson;
                _adminUnsavedCount = (lastEntry.snapJson === _adminLastSavedJson) ? 0 : Math.max(1, _adminUnsavedCount - 1);
                _localSaveStateOrig();
                if (!document.getElementById('image-studio-modal')?.classList.contains('hidden')) {
                    renderImageStudioGrid();
                }
            } finally {
                _suppressAdminHistoryRecord = false;
            }
            updateAdminHistoryAndSaveUI();
            showToast(`↩ Geri alındı: ${lastEntry.label}`);
        }

        function redoAdminChange() {
            if (!isAdminHost() || !isAdminAuthenticated) return;
            if (!_adminHistoryFuture.length) {
                showToast('İleri alınacak işlem bulunmuyor.');
                return;
            }
            const nextEntry = _adminHistoryFuture.pop();
            _adminHistoryPast.push({
                snapJson: JSON.stringify(db),
                label: nextEntry.label,
                time: new Date().toTimeString().slice(0, 5)
            });

            _suppressAdminHistoryRecord = true;
            try {
                db = JSON.parse(nextEntry.snapJson);
                _adminCurrentBaselineJson = nextEntry.snapJson;
                _adminUnsavedCount = (nextEntry.snapJson === _adminLastSavedJson) ? 0 : (_adminUnsavedCount + 1);
                _localSaveStateOrig();
                if (!document.getElementById('image-studio-modal')?.classList.contains('hidden')) {
                    renderImageStudioGrid();
                }
            } finally {
                _suppressAdminHistoryRecord = false;
            }
            updateAdminHistoryAndSaveUI();
            showToast(`↪ İleri alındı: ${nextEntry.label}`);
        }

        function discardUnsavedAdminChanges() {
            if (!isAdminHost() || !isAdminAuthenticated || !_adminLastSavedJson) return;
            if (_adminUnsavedCount <= 0) {
                showToast('İptal edilecek kaydedilmemiş değişiklik yok.');
                return;
            }
            if (_adminUnsavedCount > 1 && !confirm(`Kaydedilmemiş ${_adminUnsavedCount} değişikliği iptal edip son kaydedilen duruma dönmek istiyor musunuz?`)) {
                return;
            }
            // Mevcut durumu da geçmişe at ki isterse İleri Al yapabilsin
            _adminHistoryFuture.push({
                snapJson: JSON.stringify(db),
                label: 'İptal edilen değişiklikler',
                time: new Date().toTimeString().slice(0, 5)
            });
            _suppressAdminHistoryRecord = true;
            try {
                db = JSON.parse(_adminLastSavedJson);
                _adminCurrentBaselineJson = _adminLastSavedJson;
                _adminUnsavedCount = 0;
                _localSaveStateOrig();
                if (!document.getElementById('image-studio-modal')?.classList.contains('hidden')) {
                    renderImageStudioGrid();
                }
            } finally {
                _suppressAdminHistoryRecord = false;
            }
            updateAdminHistoryAndSaveUI();
            showToast('↺ Kaydedilmemiş tüm değişiklikler iptal edildi, son kayıtlı duruma dönüldü.');
        }

        async function commitAdminChangesToCloud() {
            if (!isAdminHost() || !isAdminAuthenticated || _commitSavingNow) return;
            _commitSavingNow = true;
            updateAdminHistoryAndSaveUI();
            try {
                _localSaveStateOrig();
                let cloudOk = true;
                if (cloudD1.d1Bound && getCloudAdminToken()) {
                    cloudOk = await pushAdminStateToD1Now(true);
                } else {
                    showToast('✓ Tüm değişiklikler yerel veritabanına kalıcı olarak kaydedildi.');
                }
                if (cloudOk) {
                    const committedSnap = JSON.stringify(db);
                    _adminLastSavedJson = committedSnap;
                    _adminCurrentBaselineJson = committedSnap;
                    _adminUnsavedCount = 0;
                }
            } finally {
                _commitSavingNow = false;
                updateAdminHistoryAndSaveUI();
            }
        }

        // Klavye Kısayolları: Ctrl+S (Kaydet), Ctrl+Z (Geri Al), Ctrl+Y / Ctrl+Shift+Z (İleri Al)
        window.addEventListener('keydown', (ev) => {
            if (!isAdminHost() || !isAdminAuthenticated) return;
            const mod = ev.ctrlKey || ev.metaKey;
            if (!mod) return;
            const key = (ev.key || '').toLowerCase();

            if (key === 's') {
                ev.preventDefault();
                commitAdminChangesToCloud();
                return;
            }

            const tag = (ev.target?.tagName || '').toUpperCase();
            const isTextField = (tag === 'INPUT' || tag === 'TEXTAREA') && !['checkbox', 'radio', 'button'].includes((ev.target?.type || '').toLowerCase());
            if (isTextField) return;

            if (key === 'z' && !ev.shiftKey) {
                ev.preventDefault();
                undoAdminChange();
            } else if (key === 'y' || (key === 'z' && ev.shiftKey)) {
                ev.preventDefault();
                redoAdminChange();
            }
        });

        // Sayfadan çıkarken kaydedilmemiş değişiklik varsa uyar
        window.addEventListener('beforeunload', (ev) => {
            if (isAdminHost() && isAdminAuthenticated && _adminUnsavedCount > 0) {
                ev.preventDefault();
                ev.returnValue = '';
            }
        });

        const _origApplyCloudStateV30 = applyCloudStateToLocal;
        applyCloudStateToLocal = function (remoteState, version, role) {
            if (remoteState && Array.isArray(remoteState.inventory)) {
                remoteState.inventory.forEach(p => {
                    if (!HARDWARE_GROUP_ORDER.includes(p.category) || /^C9800/i.test(String(p.sku || ''))) {
                        p.category = classifyProductByPrompt(p, DEFAULT_AI_CATEGORY_PROMPT);
                        p.icon = getCategoryIcon(p.category);
                    }
                });
            }
            _origApplyCloudStateV30(remoteState, version, role);
            if (isAdminHost() && role === 'admin') {
                const syncedSnap = JSON.stringify(db);
                _adminLastSavedJson = syncedSnap;
                _adminCurrentBaselineJson = syncedSnap;
                _adminUnsavedCount = 0;
                updateAdminHistoryAndSaveUI();
            }
        };

        let _ecorpBooted = false;
        function bootEcorpPortal() {
            if (_ecorpBooted) return;
            _ecorpBooted = true;
            initHostSecurityRouting();
            ensureAdminBaselineInitialized();
            // Paylasilan sepet (simulator -> portal aktarimi) okunmadan once bos sepetin localStorage'a yazilmasini onle
            handleInitialSeoUrlParams();
            refreshAllUI();
            updateAdminHistoryAndSaveUI();
            initCloudD1SyncEngine().finally(() => {
                startHourlyTcmbRateScheduler();
            });
        }
        document.addEventListener('DOMContentLoaded', bootEcorpPortal);
        window.addEventListener('load', bootEcorpPortal);
    
