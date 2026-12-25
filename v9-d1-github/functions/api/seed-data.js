// e-corptech B2B Portal — Cloudflare D1 Otomatik Baslangic Verisi
export const DEALER_HASH_SALT = 'ecorptech-b2b-dealer-salt-2026-v1';
export const DEFAULT_ADMIN_AUTH = {
  userDigest: 'c0ae6d409aa97cb4f2807b21915f5acba95a0d56f0f45059716823721d4e4973',
  passDigest: 'a26b4d3e7a56933f6c612dc54610223ca12f5e4a1ab5bc17156cc2aeaee23a8a',
  updatedAt: '2026-12-25T00:00:00.000Z'
};

export const INITIAL_SEED_DB = {
  "settings": {
    "rateMode": "auto",
    "rateBufferPct": 0.0,
    "tcmbBaseUSD": 51.32,
    "tcmbBaseEUR": 55.03,
    "effectiveUSD": 51.32,
    "effectiveEUR": 55.03,
    "lastRateSyncAt": 0,
    "rateSourceLabel": "TCMB Efektif Satış",
    "tcmbBulletinDate": "",
    "tiers": {
      "standard": 3,
      "gold": 8,
      "integrator": 14
    },
    "categoryPrompt": "Sen e-corptech B2B ağ ve veri merkezi donanım sınıflandırma ajanısın.\nÜrünün SKU (model kodu), marka ve açıklamasını inceleyip aşağıdaki 8 donanım türünden en uygun olanına yerleştir:\n- DAC Kablo: dac, twinax, aoc, direct attach, cu1m, cu2m, cu3m, cu5m, h10gb-cu, h25gb-cu, 100g-cu, stack-kit, stackwise kablo, cab-, patch kablo\n- SFP: sfp, sfp+, sfp28, qsfp, qsfp28, qsfp-dd, osfp, xfp, glc-, transceiver, 10gbase-sr, 10gbase-lr, 100gbase-sr4, 100gbase-lr4, optik modül\n- AP: access point, wi-fi, wifi, 802.11, cw91, c9120, c9130, airengine, ae87, aironet, meraki mr, aruba ap, kablosuz erişim\n- Server: server, sunucu, dgx, hgx, poweredge, xe9680, proliant, thinksystem, ucs, gpu, blackwell, b200, h200, h100, l40s, xeon, epyc\n- Güvenlik: firewall, ngfw, firepower, fpr, asa, fortigate, fg-, palo alto, ips, güvenlik duvarı, zero-trust\n- Router: router, yönlendirici, isr, asr, c8200, c8300, c8500, sd-wan, netengine\n- Switch: switch, anahtar, catalyst, c9200, c9300, c9400, c9500, nexus, n9k, cloudengine, ce68, ce88, s5735, s6730, poe+, spine, tor\n- Aksesuar: psu, pwr-, güç kaynağı, fan, rack, raf, kızak, lisans, smartnet, con-, adaptör",
    "bankName": "Garanti BBVA Kurumsal — Maslak Ticari Şube",
    "ibanUSD": "TR42 0006 2000 4120 0009 0845 12 (USD)",
    "ibanTRY": "TR89 0006 2000 4120 0006 2910 44 (TRY)",
    "salesWhatsapp": "905531767427",
    "salesEmail": "Cinar.solutions@gmail.com",
    "alertWebhookUrl": "",
    "autoDispatchModal": true,
    "showDemoQuickLogin": true,
    "schemaV9Ready": true,
    "adminAccount": {
      "displayName": "Sistem Yöneticisi",
      "roleTitle": "Tam Yetkili Komuta",
      "companyLegal": "E-CORPTECH TEKNOLOJİ VE BİLİŞİM A.Ş.",
      "companyTax": "Maslak V.D. 3240918273",
      "companyAddress": "Maslak Teknoloji Kampüsü, Sarıyer / İstanbul"
    },
    "configDefaultsV10Ready": true
  },
  "dealers": [
    {
      "id": "d1",
      "username": "netas",
      "passHash": "ce2460bbd04422e47884aca62aca8075a1d9a7d7d3760d7955b6f446ffec95d8",
      "company": "Netaş Telekomünikasyon Bilişim A.Ş.",
      "vkn": "Büyük Mükellefler V.D. / 6310049210",
      "contact": "Ahmet Karaca (Altyapı Direktörü)",
      "email": "",
      "phone": "",
      "address": "",
      "tier": "integrator",
      "active": true
    },
    {
      "id": "d2",
      "username": "kocsistem",
      "passHash": "ce2460bbd04422e47884aca62aca8075a1d9a7d7d3760d7955b6f446ffec95d8",
      "company": "KoçSistem Bilgi ve İletişim Hizmetleri A.Ş.",
      "vkn": "Büyük Mükellefler V.D. / 5740021984",
      "contact": "Hakan Çelik (AI Altyapı Mimarı)",
      "email": "",
      "phone": "",
      "address": "",
      "tier": "gold",
      "active": true
    },
    {
      "id": "d3",
      "username": "alfa",
      "passHash": "ce2460bbd04422e47884aca62aca8075a1d9a7d7d3760d7955b6f446ffec95d8",
      "company": "Alfa Kurumsal Teknoloji Çözümleri Ltd. Şti.",
      "vkn": "Maslak V.D. / 0490312875",
      "contact": "Elif Demir (Satınalma Uzmanı)",
      "email": "",
      "phone": "",
      "address": "",
      "tier": "standard",
      "active": true
    }
  ],
  "inventory": [
    {
      "id": 103,
      "sku": "C9300-48P-A",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9300 48-Port PoE+ Network Advantage Switch",
      "spec": "48x 1G PoE+ (740W) · Modüler Uplink · 480 Gbps StackWise",
      "tags": [
        "PoE+ 740W",
        "StackWise-480",
        "Layer 3"
      ],
      "listPriceUSD": 15376.8,
      "priceUSD": 4290,
      "stock": 24,
      "active": true,
      "imageUrl": "",
      "ports": "48x 1G PoE+ RJ45 + Modüler NM Slot",
      "throughput": "480 Gbps Stacking / 256 Gbps Switching",
      "power": "715W AC Platinum",
      "compatible": "C9300-NM-8X & SFP-10G-SR-S",
      "icon": "network",
      "configOptions": [
        {
          "sku": "C9300-NM-8X",
          "group": "Uplink / Ağ Kartı",
          "required": true,
          "defaultQty": 1,
          "note": "Modüler 10G SFP+ uplink yuvası için zorunlu ağ modülü"
        },
        {
          "sku": "PWR-C1-715WAC-P",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": "715W Hot-Plug çift yedekli (Redundant) güç beslemesi"
        },
        {
          "sku": "C9300-STACK-KIT",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": "480 Gbps StackWise yığınlama adaptörü ve kablosu"
        },
        {
          "sku": "SFP-10G-SR-S",
          "group": "Optik Modül (SFP/QSFP)",
          "required": false,
          "defaultQty": 2,
          "note": "10G Multimode fiber uplink transceiver"
        },
        {
          "sku": "SFP-H10GB-CU3M",
          "group": "DAC / Kablo",
          "required": false,
          "defaultQty": 2,
          "note": "Kabin içi 3m 10G Twinax direkt bağlantı"
        }
      ]
    },
    {
      "id": 104,
      "sku": "C9200L-24P-4X-E",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9200L 24-Port PoE+ 4x10G Uplink Switch",
      "spec": "24x 1G PoE+ (370W) · 4x 10G SFP+ Sabit Uplink · Essentials",
      "tags": [
        "PoE+ 370W",
        "4x 10G SFP+",
        "Kampüs"
      ],
      "listPriceUSD": 6351.12,
      "priceUSD": 1850,
      "stock": 42,
      "active": true,
      "imageUrl": "",
      "ports": "24x 1G PoE+ & 4x 10G SFP+",
      "throughput": "128 Gbps Anahtarlama",
      "power": "600W AC Dahili PSU",
      "compatible": "SFP-10G-SR-S & Stack Kit",
      "icon": "network",
      "configOptions": [
        {
          "sku": "SFP-10G-SR-S",
          "group": "Optik Modül (SFP/QSFP)",
          "required": false,
          "defaultQty": 2,
          "note": "4x10G sabit uplink portları için fiber modül"
        },
        {
          "sku": "SFP-H10GB-CU3M",
          "group": "DAC / Kablo",
          "required": false,
          "defaultQty": 2,
          "note": "Kabin içi 10G bakır uplink kablosu"
        }
      ]
    },
    {
      "id": 105,
      "sku": "N9K-C9336C-FX2",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Nexus 9336C-FX2 1U 36-Port 40/100G QSFP28 Spine Switch",
      "spec": "36x 40/100G QSFP28 · 7.2 Tbps · VXLAN EVPN & MACsec",
      "tags": [
        "100G QSFP28",
        "7.2 Tbps",
        "Spine/Leaf"
      ],
      "listPriceUSD": 55954.59,
      "priceUSD": 14900,
      "stock": 4,
      "active": true,
      "imageUrl": "",
      "ports": "36x 100G QSFP28 Port",
      "throughput": "7.2 Tbps / 2.4 Bpps",
      "power": "2x 1100W AC Redundant",
      "compatible": "QSFP-100G-SR4-S Optik Modül",
      "icon": "network",
      "configOptions": [
        {
          "sku": "QSFP-100G-SR4-S",
          "group": "Optik Modül (SFP/QSFP)",
          "required": false,
          "defaultQty": 4,
          "note": "100G QSFP28 Spine-Leaf optik modül"
        }
      ]
    },
    {
      "id": 106,
      "sku": "CE6881-48S6CQ",
      "brand": "Huawei",
      "category": "Switch",
      "title": "Huawei CloudEngine 6881 48x10G SFP+ & 6x100G QSFP28 Switch",
      "spec": "48x 10G SFP+ · 6x 40/100G QSFP28 · Veri Merkezi ToR",
      "tags": [
        "10G/100G",
        "ToR Switch",
        "RoCEv2"
      ],
      "listPriceUSD": 12960.0,
      "priceUSD": 5450,
      "stock": 9,
      "active": true,
      "imageUrl": "",
      "ports": "48x 10GE SFP+ + 6x 100GE QSFP28",
      "throughput": "2.16 Tbps Anahtarlama",
      "power": "Çift Yedekli 600W AC",
      "compatible": "SFP-10G-SR & 100G QSFP28",
      "icon": "network",
      "configOptions": [
        {
          "sku": "SFP-10G-SR-S",
          "group": "Optik Modül (SFP/QSFP)",
          "required": false,
          "defaultQty": 4,
          "note": "10G ToR sunucu erişim optiği"
        },
        {
          "sku": "QSFP-100G-SR4-S",
          "group": "Optik Modül (SFP/QSFP)",
          "required": false,
          "defaultQty": 2,
          "note": "100G Spine uplink optiği"
        }
      ]
    },
    {
      "id": 101,
      "sku": "DGX-B200-8X-1440G",
      "brand": "NVIDIA",
      "category": "Server",
      "title": "NVIDIA DGX B200 Blackwell 8x GPU Yapay Zeka Sunucu Sistemi",
      "spec": "8x Blackwell GPU · 1.44TB HBM3e · 72 PFLOPS FP8 · 8x 400G NDR",
      "tags": [
        "Blackwell",
        "1.44TB HBM3e",
        "400G Fabric"
      ],
      "listPriceUSD": 445000.0,
      "priceUSD": 385000,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "8x 400Gb/s OSFP InfiniBand/Eth",
      "throughput": "72 PFLOPS Eğitim / 144 PFLOPS Çıkarım",
      "power": "14.3 kW (6x 3000W Redundant PSU)",
      "compatible": "Mellanox 400G NDR OSFP Optik Kablo",
      "icon": "server"
    },
    {
      "id": 102,
      "sku": "PE-XE9680-H200",
      "brand": "Dell",
      "category": "Server",
      "title": "Dell PowerEdge XE9680 8x NVIDIA H200 (141GB) 6U AI Server",
      "spec": "8x H200 SXM · 1128GB HBM3e · 2x Xeon 8592+ · 1TB DDR5",
      "tags": [
        "8x H200",
        "6U Rack",
        "LLM Ready"
      ],
      "listPriceUSD": 318000.0,
      "priceUSD": 264000,
      "stock": 3,
      "active": true,
      "imageUrl": "",
      "ports": "8x 400GbE QSFP-DD + 2x 25GbE",
      "throughput": "900 GB/s NVLink GPU-to-GPU",
      "power": "6x 2800W Titanium Hot-Plug",
      "compatible": "QSFP-100G-SR4-S & Smart PDU",
      "icon": "server"
    },
    {
      "id": 107,
      "sku": "CW9176I-E",
      "brand": "Cisco",
      "category": "AP",
      "title": "Cisco Catalyst CW9176I Kurumsal Wi-Fi 7 Tri-Band Access Point",
      "spec": "802.11be Wi-Fi 7 · 6GHz Destekli · 18 Gbps · 10G mGig Uplink",
      "tags": [
        "Wi-Fi 7",
        "6 GHz",
        "10G mGig"
      ],
      "listPriceUSD": 2895.0,
      "priceUSD": 1390,
      "stock": 19,
      "active": true,
      "imageUrl": "",
      "ports": "1x 10G Multigigabit RJ45 (PoE++)",
      "throughput": "18.7 Gbps Tri-Band MLO",
      "power": "802.3bt UPOE / PoE+",
      "compatible": "Catalyst 9300 mGig Switch",
      "icon": "wifi"
    },
    {
      "id": 108,
      "sku": "AE8771-WIFI7",
      "brand": "Huawei",
      "category": "AP",
      "title": "Huawei AirEngine 8771-X1T Wi-Fi 7 Akıllı Antenli Access Point",
      "spec": "802.11be · 12 Uzamsal Akış · 18.67 Gbps · 10GE + SFP+",
      "tags": [
        "Wi-Fi 7",
        "10GE SFP+",
        "Yüksek Yoğunluk"
      ],
      "listPriceUSD": 2490.0,
      "priceUSD": 1120,
      "stock": 3,
      "active": true,
      "imageUrl": "",
      "ports": "1x 10GE RJ45 + 1x 10GE SFP+",
      "throughput": "18.67 Gbps Kablosuz",
      "power": "PoE++ (802.3bt)",
      "compatible": "10G Multimode SFP+",
      "icon": "wifi"
    },
    {
      "id": 111,
      "sku": "SFP-10G-SR-S",
      "brand": "Cisco",
      "category": "SFP",
      "title": "Cisco 10GBASE-SR SFP+ 850nm Multimode Optik Transceiver",
      "spec": "10 Gbps · MMF OM3/OM4 (400m) · LC Duplex · DOM Destekli",
      "tags": [
        "10G SFP+",
        "850nm MMF",
        "DOM"
      ],
      "listPriceUSD": 886.83,
      "priceUSD": 145,
      "stock": 160,
      "active": true,
      "imageUrl": "",
      "ports": "LC Duplex Optik",
      "throughput": "10.3 Gbps Hat Hızı",
      "power": "< 1.0W Düşük Tüketim",
      "compatible": "Tüm Catalyst & Nexus SFP+ Portlar",
      "icon": "plug-zap"
    },
    {
      "id": 112,
      "sku": "QSFP-100G-SR4-S",
      "brand": "Cisco",
      "category": "SFP",
      "title": "Cisco 100GBASE-SR4 QSFP28 Multimode MPO-12 Optik Modül",
      "spec": "100 Gbps · OM4 100m · MPO-12 Konnektör · Veri Merkezi",
      "tags": [
        "100G QSFP28",
        "MPO-12",
        "Data Center"
      ],
      "listPriceUSD": 2527.49,
      "priceUSD": 590,
      "stock": 38,
      "active": true,
      "imageUrl": "",
      "ports": "12-Fiber MPO/MTP",
      "throughput": "4x 25 Gbps (100GbE)",
      "power": "< 3.5W Optik Modül",
      "compatible": "Nexus 9336C & CloudEngine",
      "icon": "plug-zap"
    },
    {
      "id": 114,
      "sku": "SFP-H10GB-CU3M",
      "brand": "Cisco",
      "category": "DAC Kablo",
      "title": "Cisco 10GBASE-CU SFP+ 3 Metre Twinax Direct Attach (DAC) Kablo",
      "spec": "10 Gbps Pasif Bakır Twinax · 3m Uzunluk · Düşük Gecikmeli ToR Bağlantı",
      "tags": [
        "10G DAC",
        "3m Twinax",
        "SFP+ Kablo"
      ],
      "listPriceUSD": 268.25,
      "priceUSD": 54,
      "stock": 85,
      "active": true,
      "imageUrl": "",
      "ports": "Çift Uçlu SFP+ Direct Attach",
      "throughput": "10 Gbps Tam Çift Yönlü",
      "power": "< 0.1W Pasif Twinax",
      "compatible": "Catalyst 9200/9300 & Nexus SFP+",
      "icon": "cable"
    },
    {
      "id": 113,
      "sku": "C9300-STACK-KIT",
      "brand": "Cisco",
      "category": "DAC Kablo",
      "title": "Cisco Catalyst 9300 StackWise-480 Yığınlama Adaptör ve Kablo Kiti",
      "spec": "2x StackWise Adaptör + 50cm Yüksek Hızlı Yığınlama Kablosu (480 Gbps)",
      "tags": [
        "480G Stack",
        "Stack Kablo"
      ],
      "listPriceUSD": 1644.57,
      "priceUSD": 620,
      "stock": 15,
      "active": true,
      "imageUrl": "",
      "ports": "StackWise-480 Özel Port",
      "throughput": "480 Gbps Yığınlama Yolu",
      "power": "Pasif Donanım",
      "compatible": "Catalyst 9300 Serisi",
      "icon": "cable"
    },
    {
      "id": 109,
      "sku": "C8300-1N1S-4T2X",
      "brand": "Cisco",
      "category": "Router",
      "title": "Cisco Catalyst 8300 SD-WAN Edge Kurumsal Router (10G)",
      "spec": "2x 10G SFP+ & 4x 1G WAN · SD-WAN · IPsec Kriptolama",
      "tags": [
        "SD-WAN",
        "10G WAN",
        "Modüler"
      ],
      "listPriceUSD": 28943.2,
      "priceUSD": 3890,
      "stock": 7,
      "active": true,
      "imageUrl": "",
      "ports": "2x 10G SFP+ + 4x 1G RJ45",
      "throughput": "5 Gbps+ SD-WAN IPsec",
      "power": "Dual 250W AC Yedekli",
      "compatible": "SFP-10G-LR-S Modül",
      "icon": "router",
      "configOptions": [
        {
          "sku": "SFP-10G-SR-S",
          "group": "Optik Modül (SFP/QSFP)",
          "required": false,
          "defaultQty": 2,
          "note": "10G WAN/LAN fiber optik modül"
        },
        {
          "sku": "GLC-LH-SMD",
          "group": "Optik Modül (SFP/QSFP)",
          "required": false,
          "defaultQty": 2,
          "note": "1G 10km Singlemode WAN fiber modül"
        }
      ]
    },
    {
      "id": 110,
      "sku": "FPR2130-NGFW-K9",
      "brand": "Cisco",
      "category": "Güvenlik",
      "title": "Cisco Secure Firewall 2130 NGFW Yeni Nesil Güvenlik Duvarı",
      "spec": "12x 1G RJ45 + 4x 10G SFP+ · 5.4 Gbps NGFW IPS Tehdit Önleme",
      "tags": [
        "Zero-Trust",
        "NGFW IPS",
        "10G SFP+"
      ],
      "listPriceUSD": 39175.98,
      "priceUSD": 5950,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "12x 1GbE + 4x 10G SFP+",
      "throughput": "5.4 Gbps NGFW IPS",
      "power": "Dual AC Power Supply",
      "compatible": "SFP-10G-SR-S Fiber Modül",
      "icon": "shield-check",
      "configOptions": [
        {
          "sku": "SFP-10G-SR-S",
          "group": "Optik Modül (SFP/QSFP)",
          "required": false,
          "defaultQty": 2,
          "note": "10G SFP+ omurga bağlantısı için optik modül"
        },
        {
          "sku": "SFP-H10GB-CU3M",
          "group": "DAC / Kablo",
          "required": false,
          "defaultQty": 2,
          "note": "Switch-Firewall arası 10G DAC kablo"
        }
      ]
    },
    {
      "id": 115,
      "sku": "PWR-C1-715WAC-P",
      "brand": "Cisco",
      "category": "Aksesuar",
      "title": "Cisco Catalyst 9300 715W AC 80+ Platinum Yedek Güç Kaynağı (PSU)",
      "spec": "715W AC Hot-Plug Redundant PSU · 80+ Platinum Verimlilik",
      "tags": [
        "715W PSU",
        "Hot-Plug",
        "Yedek Güç"
      ],
      "listPriceUSD": 1455.3,
      "priceUSD": 465,
      "stock": 14,
      "active": true,
      "imageUrl": "",
      "ports": "C13 AC Güç Girişi",
      "throughput": "715W Kesintisiz Besleme",
      "power": "80+ Platinum Redundant",
      "compatible": "Catalyst 9300 Serisi Şasiler",
      "icon": "box"
    },
    {
      "id": 116,
      "sku": "C9200L-24P-4G-E",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9200L 24-Port PoE+ 4x1G Uplink Switch",
      "spec": "24x 1G PoE+ (370W) · 4x 1G SFP Sabit Uplink · StackWise-80",
      "tags": [
        "Catalyst 9200L",
        "PoE+ 370W",
        "StackWise-80"
      ],
      "listPriceUSD": 4136.0,
      "priceUSD": 1390,
      "stock": 18,
      "active": true,
      "imageUrl": "",
      "ports": "24x 1G PoE+ & 4x 1G SFP",
      "throughput": "80 Gbps Stack / 56 Gbps",
      "power": "370W PoE+ Dahili PSU",
      "compatible": "GLC-SX-MMD & C9200L-STACK-KIT",
      "icon": "network"
    },
    {
      "id": 117,
      "sku": "C9200L-48P-4X-E",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9200L 48-Port PoE+ 4x10G Uplink Switch",
      "spec": "48x 1G PoE+ (740W) · 4x 10G SFP+ Sabit Uplink · StackWise-80",
      "tags": [
        "Catalyst 9200L",
        "PoE+ 740W",
        "4x 10G SFP+"
      ],
      "listPriceUSD": 10963.0,
      "priceUSD": 2980,
      "stock": 14,
      "active": true,
      "imageUrl": "",
      "ports": "48x 1G PoE+ & 4x 10G SFP+",
      "throughput": "176 Gbps Anahtarlama",
      "power": "740W PoE+ AC PSU",
      "compatible": "SFP-10G-SR-S & C9200L-STACK-KIT",
      "icon": "network",
      "configOptions": [
        {
          "sku": "SFP-10G-SR-S",
          "group": "Optik Modül (SFP/QSFP)",
          "required": false,
          "defaultQty": 2,
          "note": "10G fiber uplink transceiver"
        },
        {
          "sku": "SFP-H10GB-CU3M",
          "group": "DAC / Kablo",
          "required": false,
          "defaultQty": 2,
          "note": "Kabin içi 10G Twinax DAC kablo"
        }
      ]
    },
    {
      "id": 118,
      "sku": "C9200L-48T-4G-E",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9200L 48-Port Data 4x1G Uplink Switch",
      "spec": "48x 1G Data · 4x 1G SFP Sabit Uplink · Network Essentials · StackWise-80",
      "tags": [
        "Catalyst 9200L",
        "48 Port Data",
        "StackWise-80"
      ],
      "listPriceUSD": 4951.0,
      "priceUSD": 1480,
      "stock": 21,
      "active": true,
      "imageUrl": "",
      "ports": "48x 1G RJ45 & 4x 1G SFP",
      "throughput": "104 Gbps Anahtarlama",
      "power": "125W AC Dahili PSU",
      "compatible": "GLC-LH-SMD & StackWise-80",
      "icon": "network"
    },
    {
      "id": 119,
      "sku": "C9300L-24P-4X-E",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9300L 24-Port PoE+ 4x10G Sabit Uplink Switch",
      "spec": "24x 1G PoE+ (505W) · 4x 10G SFP+ Sabit Uplink · StackWise-320",
      "tags": [
        "Catalyst 9300L",
        "PoE+ 505W",
        "StackWise-320"
      ],
      "listPriceUSD": 10121.0,
      "priceUSD": 2890,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "24x 1G PoE+ & 4x 10G SFP+",
      "throughput": "320 Gbps Stack / 128 Gbps",
      "power": "715W AC Platinum PSU",
      "compatible": "SFP-10G-SR-S & C9300L-STACK-KIT",
      "icon": "network"
    },
    {
      "id": 120,
      "sku": "C9300L-48P-4X-E",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9300L 48-Port PoE+ 4x10G Sabit Uplink Switch",
      "spec": "48x 1G PoE+ (505W) · 4x 10G SFP+ Sabit Uplink · StackWise-320",
      "tags": [
        "Catalyst 9300L",
        "4x 10G SFP+",
        "StackWise-320"
      ],
      "listPriceUSD": 14878.0,
      "priceUSD": 4150,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "48x 1G PoE+ & 4x 10G SFP+",
      "throughput": "320 Gbps Stack / 176 Gbps",
      "power": "715W AC Platinum PSU",
      "compatible": "SFP-10G-SR-S & C9300L-STACK-KIT",
      "icon": "network"
    },
    {
      "id": 121,
      "sku": "C9300-24P-E",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9300 24-Port PoE+ Modüler Uplink Switch",
      "spec": "24x 1G PoE+ (445W) · Modüler Uplink · StackWise-480",
      "tags": [
        "Catalyst 9300",
        "PoE+ 445W",
        "StackWise-480"
      ],
      "listPriceUSD": 8933.0,
      "priceUSD": 2650,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "24x 1G PoE+ + Modüler NM Slot",
      "throughput": "480 Gbps Stack / 208 Gbps",
      "power": "715W AC Platinum",
      "compatible": "C9300-NM-8X & C9300-STACK-KIT",
      "icon": "network",
      "configOptions": [
        {
          "sku": "C9300-NM-8X",
          "group": "Uplink / Ağ Kartı",
          "required": true,
          "defaultQty": 1,
          "note": "Modüler 10G SFP+ uplink kartı"
        },
        {
          "sku": "PWR-C1-715WAC-P",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": "Yedek güç kaynağı (Redundant PSU)"
        },
        {
          "sku": "C9300-STACK-KIT",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": "StackWise-480 yığınlama kiti"
        },
        {
          "sku": "SFP-10G-SR-S",
          "group": "Optik Modül (SFP/QSFP)",
          "required": false,
          "defaultQty": 2,
          "note": "10G fiber uplink modülü"
        }
      ]
    },
    {
      "id": 122,
      "sku": "C9500-48Y4C-A",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9500 48-Port 1/10/25G + 4x 40/100G Core Switch",
      "spec": "48x 1/10/25G SFP28 + 4x 40/100G QSFP28 · StackWise Virtual · Advantage",
      "tags": [
        "Catalyst 9500",
        "25G/100G Core",
        "StackWise Virtual"
      ],
      "listPriceUSD": 38971.0,
      "priceUSD": 11400,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "48x 25G SFP28 + 4x 100G QSFP28",
      "throughput": "3.2 Tbps Core Anahtarlama",
      "power": "2x 650W AC Redundant",
      "compatible": "SFP-25G-SR-S & QSFP-100G-SR4-S",
      "icon": "network",
      "configOptions": [
        {
          "sku": "SFP-25G-SR-S",
          "group": "Optik Modül (SFP/QSFP)",
          "required": false,
          "defaultQty": 4,
          "note": "25G SFP28 Core / Sunucu uplink optik modül"
        },
        {
          "sku": "QSFP-100G-SR4-S",
          "group": "Optik Modül (SFP/QSFP)",
          "required": false,
          "defaultQty": 2,
          "note": "100G QSFP28 omurga optik modül"
        }
      ]
    },
    {
      "id": 123,
      "sku": "CBS250-48T-4X-EU",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Business CBS250 Smart 48-Port GE 4x10G SFP+ Switch",
      "spec": "48x 1G RJ45 · 4x 10G SFP+ Sabit Uplink · Smart L2/L3 Static",
      "tags": [
        "Business (CBS)",
        "4x 10G SFP+",
        "Smart Switch"
      ],
      "listPriceUSD": 1058.0,
      "priceUSD": 485,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "48x 1G GE + 4x 10G SFP+",
      "throughput": "176 Gbps Anahtarlama",
      "power": "Dahili 100-240V AC",
      "compatible": "SFP-10G-SR-S & SFP-H10GB-CU3M",
      "icon": "network"
    },
    {
      "id": 124,
      "sku": "IE-3300-8P2S-E",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst IE3300 Rugged 8-Port PoE+ 2x1G SFP Endüstriyel Switch",
      "spec": "8x 1G PoE+ (240W) · 2x 1G SFP · DIN Ray IP30 Endüstriyel Saha",
      "tags": [
        "Endüstriyel (IE)",
        "PoE+ 240W",
        "DIN Rail"
      ],
      "listPriceUSD": 4680.0,
      "priceUSD": 1690,
      "stock": 6,
      "active": true,
      "imageUrl": "",
      "ports": "8x 1G PoE+ + 2x 1G SFP",
      "throughput": "Endüstriyel Ring / PROFINET",
      "power": "DC Çift Giriş Endüstriyel",
      "compatible": "GLC-FE-100FX-RGD",
      "icon": "network"
    },
    {
      "id": 125,
      "sku": "S5735-L48P4XE-A-V2",
      "brand": "Huawei",
      "category": "Switch",
      "title": "Huawei CloudEngine S5735-L-V2 48-Port PoE+ 4x10G SFP+ Switch",
      "spec": "48x 1G PoE+ (380W) · 4x 10G SFP+ Uplink · iStack Yığınlama",
      "tags": [
        "CloudEngine S5735-L-V2",
        "PoE+ 380W",
        "iStack"
      ],
      "listPriceUSD": 3890.0,
      "priceUSD": 1240,
      "stock": 15,
      "active": true,
      "imageUrl": "",
      "ports": "48x 1G PoE+ + 4x 10GE SFP+",
      "throughput": "176 Gbps / iStack",
      "power": "PoE+ AC Dahili",
      "compatible": "10G SFP+ Optik & DAC",
      "icon": "network"
    },
    {
      "id": 126,
      "sku": "C8200-1N-4T",
      "brand": "Cisco",
      "category": "Router",
      "title": "Cisco Catalyst 8200 1RU 4x1G WAN SD-WAN Edge Şube Router",
      "spec": "2x 1G SFP + 2x 1G RJ45 WAN · 1 Gbps IPsec SD-WAN · NIM Slot",
      "tags": [
        "Catalyst 8200",
        "SD-WAN",
        "Şube WAN"
      ],
      "listPriceUSD": 9450.0,
      "priceUSD": 1890,
      "stock": 11,
      "active": true,
      "imageUrl": "",
      "ports": "2x 1G SFP + 2x 1G RJ45",
      "throughput": "1 Gbps SD-WAN IPsec",
      "power": "Dahili AC Güç",
      "compatible": "GLC-LH-SMD & NIM-4MFT-T1/E1",
      "icon": "router"
    },
    {
      "id": 127,
      "sku": "FPR1120-NGFW-K9",
      "brand": "Cisco",
      "category": "Güvenlik",
      "title": "Cisco Secure Firewall 1120 NGFW Yeni Nesil Güvenlik Duvarı",
      "spec": "8x 1G RJ45 + 4x 1G/10G SFP · 2.3 Gbps NGFW IPS Tehdit Önleme",
      "tags": [
        "Secure Firewall 1100",
        "NGFW IPS",
        "Zero-Trust"
      ],
      "listPriceUSD": 7680.0,
      "priceUSD": 2250,
      "stock": 8,
      "active": true,
      "imageUrl": "",
      "ports": "8x 1G RJ45 + 4x SFP",
      "throughput": "2.3 Gbps NGFW Threat IPS",
      "power": "Dahili AC PSU",
      "compatible": "GLC-SX-MMD & Smart License",
      "icon": "shield-check"
    },
    {
      "id": 128,
      "sku": "CW9166I-ROW",
      "brand": "Cisco",
      "category": "AP",
      "title": "Cisco Catalyst CW9166I Wi-Fi 6E Tri-Band Kurumsal Access Point",
      "spec": "802.11ax Wi-Fi 6E · 6GHz Tri-Band 4x4 · 5G mGig Uplink · Çevresel Sensör",
      "tags": [
        "Catalyst 9166",
        "Wi-Fi 6E",
        "5G mGig"
      ],
      "listPriceUSD": 2195.0,
      "priceUSD": 890,
      "stock": 26,
      "active": true,
      "imageUrl": "",
      "ports": "1x 5G Multigigabit PoE+",
      "throughput": "7.78 Gbps Tri-Band",
      "power": "802.3at PoE+",
      "compatible": "Catalyst 9200/9300 PoE+",
      "icon": "wifi"
    },
    {
      "id": 129,
      "sku": "GLC-LH-SMD",
      "brand": "Cisco",
      "category": "SFP",
      "title": "Cisco 1000BASE-LX/LH SFP 1310nm 10km Singlemode Optik Modül",
      "spec": "1 Gbps · SMF 10km / MMF 550m · LC Duplex · DOM Destekli",
      "tags": [
        "1G SFP",
        "10km Singlemode",
        "DOM"
      ],
      "listPriceUSD": 995.0,
      "priceUSD": 95,
      "stock": 95,
      "active": true,
      "imageUrl": "",
      "ports": "LC Duplex Optik",
      "throughput": "1.25 Gbps Hat Hızı",
      "power": "< 1.0W Optik",
      "compatible": "Catalyst 9200L/9300/8200 SFP",
      "icon": "plug-zap"
    },
    {
      "id": 130,
      "sku": "SFP-25G-SR-S",
      "brand": "Cisco",
      "category": "SFP",
      "title": "Cisco 25GBASE-SR SFP28 850nm Multimode Veri Merkezi Optik Modül",
      "spec": "25 Gbps · OM4 100m · LC Duplex · Sunucu & Core Uplink",
      "tags": [
        "25G SFP28",
        "850nm MMF",
        "Core/DC"
      ],
      "listPriceUSD": 1695.0,
      "priceUSD": 275,
      "stock": 54,
      "active": true,
      "imageUrl": "",
      "ports": "LC Duplex SFP28",
      "throughput": "25.78 Gbps Hat Hızı",
      "power": "< 1.2W Optik",
      "compatible": "Catalyst 9500 & Nexus SFP28",
      "icon": "plug-zap"
    },
    {
      "id": 131,
      "sku": "C9300-NM-8X",
      "brand": "Cisco",
      "category": "Aksesuar",
      "title": "Cisco Catalyst 9300 8x 10G SFP+ Modüler Ağ Uplink Kartı",
      "spec": "8x 10G/1G SFP+ Port · Catalyst 9300 Modüler Uplink Yuvası",
      "tags": [
        "Ağ Modülleri",
        "8x 10G SFP+",
        "Catalyst 9300"
      ],
      "listPriceUSD": 3260.0,
      "priceUSD": 1150,
      "stock": 12,
      "active": true,
      "imageUrl": "",
      "ports": "8x 10G SFP+ Modüler",
      "throughput": "80 Gbps Tam Hat Hızı",
      "power": "Şasi Üzerinden Hot-Plug",
      "compatible": "C9300-24P / C9300-48P Şasiler",
      "icon": "box"
    }
  ],
  "orders": [
    {
      "id": "ECP-2026-8942",
      "date": "22.12.2026 11:15",
      "dealerId": "d1",
      "company": "Netaş Telekomünikasyon Bilişim A.Ş.",
      "vkn": "Büyük Mükellefler V.D. / 6310049210",
      "contact": "Ahmet Karaca (Altyapı Direktörü)",
      "lockedRate": 51.32,
      "status": "Havale/EFT Bekleniyor",
      "items": [
        {
          "sku": "N9K-C9336C-FX2",
          "title": "Cisco Nexus 9336C-FX2 100G Spine Switch",
          "qty": 2,
          "unitUSD": 12814
        },
        {
          "sku": "QSFP-100G-SR4-S",
          "title": "Cisco 100GBASE-SR4 QSFP28 Optik Modül",
          "qty": 16,
          "unitUSD": 507.4
        }
      ]
    },
    {
      "id": "ECP-2026-8939",
      "date": "22.12.2026 10:05",
      "dealerId": "d2",
      "company": "KoçSistem Bilgi ve İletişim Hizmetleri A.Ş.",
      "vkn": "Büyük Mükellefler V.D. / 5740021984",
      "contact": "Hakan Çelik (AI Altyapı Mimarı)",
      "lockedRate": 51.32,
      "status": "Sevkiyatta / Kargoda",
      "items": [
        {
          "sku": "C9300-48P-A",
          "title": "Cisco Catalyst 9300 48-Port PoE+ Advantage",
          "qty": 6,
          "unitUSD": 3946.8
        },
        {
          "sku": "SFP-10G-SR-S",
          "title": "Cisco 10GBASE-SR SFP+ Optik Modül",
          "qty": 24,
          "unitUSD": 133.4
        }
      ]
    }
  ],
  "aiRequests": [
    {
      "id": "REQ-AI-409",
      "type": "3D AI Rack Yapılandırıcı",
      "dealerId": "d2",
      "company": "KoçSistem Bilgi ve İletişim Hizmetleri A.Ş.",
      "vkn": "Büyük Mükellefler V.D. / 5740021984",
      "contact": "Hakan Çelik (AI Altyapı Mimarı)",
      "title": "8x NVIDIA Blackwell B200 (1.44TB HBM3e) 8U Eğitim Kümesi",
      "specs": [
        "8x NVIDIA B200 SXM",
        "2x EPYC 9754 (256C)",
        "3.0 TB DDR5 ECC",
        "245 TB Gen5 NVMe",
        "4x BlueField-3 400G"
      ],
      "powerKw": "13.2 kW · 6x 3000W Titanium PSU",
      "baseUSD": 363700,
      "discountPct": 8,
      "engineerApproved": true,
      "converted": false
    }
  ],
  "notifications": [
    {
      "id": 1,
      "icon": "cpu",
      "color": "text-cyan-400",
      "title": "8x Blackwell B200 Rack Talebi",
      "desc": "KoçSistem 13.2 kW özel küme yapılandırması gönderdi.",
      "time": "Az önce",
      "tab": "ailab"
    },
    {
      "id": 2,
      "icon": "alert-triangle",
      "color": "text-rose-500",
      "title": "Kritik Stok: FPR2130-NGFW-K9",
      "desc": "Cisco Secure Firewall 2130 stoku 2 adede düştü.",
      "time": "25 dk önce",
      "tab": "catalog"
    }
  ]
};
