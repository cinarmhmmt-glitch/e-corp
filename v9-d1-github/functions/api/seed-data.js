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
    "stokHnoV18Merged": true,
    "taxonomyV30Migrated": true,
    "taxonomyV32Migrated": true,
    "tekDuzenStokV40Merged": true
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
      "priceUSD": 15376.8,
      "stock": 45,
      "active": true,
      "imageUrl": "",
      "ports": "48x 1G PoE+ + Modüler Uplink",
      "throughput": "480 Gbps Stacking / 256 Gbps Switching",
      "power": "715W AC Platinum",
      "compatible": "C9300-NM-8X= · PWR-C1-715WAC-P= · STACK-T1-50CM=",
      "icon": "network",
      "configOptions": [
        {
          "sku": "C9300-NM-8X=",
          "group": "Uplink / Ağ Kartı",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C1-715WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C1-1100WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "STACK-T1-50CM=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "CAB-SPWR-150CM=",
          "group": "DAC / Kablo",
          "required": false,
          "defaultQty": 1,
          "note": ""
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
      "listPriceUSD": 6148.22,
      "priceUSD": 6148.22,
      "stock": 100,
      "active": true,
      "imageUrl": "",
      "ports": "24x 1G PoE+ & 4x 10G SFP+",
      "throughput": "128 Gbps Anahtarlama",
      "power": "600W AC Dahili PSU",
      "compatible": "C9200L-STACK-KIT= · STACK-T4-50CM= · PWR-C5-600WAC=",
      "icon": "network",
      "configOptions": [
        {
          "sku": "C9200L-STACK-KIT=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "STACK-T4-50CM=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C5-600WAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C5-1KWAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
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
      "icon": "network"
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
      "icon": "network"
    },
    {
      "id": 101,
      "sku": "DGX-B200-8X-1440G",
      "brand": "NVIDIA",
      "category": "Server & Storage",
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
      "category": "Server & Storage",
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
      "category": "Access Point",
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
      "category": "Access Point",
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
      "category": "SFP / Gbic",
      "title": "Cisco 10GBASE-SR SFP+ 850nm Multimode Optik Transceiver",
      "spec": "10 Gbps · MMF OM3/OM4 (400m) · LC Duplex · DOM Destekli",
      "tags": [
        "10G SFP+",
        "850nm MMF",
        "DOM"
      ],
      "listPriceUSD": 886.83,
      "priceUSD": 145.0,
      "stock": 104,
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
      "category": "SFP / Gbic",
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
      "category": "DAC Kablolar",
      "title": "Cisco 10GBASE-CU SFP+ 3 Metre Twinax Direct Attach (DAC) Kablo",
      "spec": "10 Gbps Pasif Bakır Twinax · 3m Uzunluk · Düşük Gecikmeli ToR Bağlantı",
      "tags": [
        "10G DAC",
        "3m Twinax",
        "SFP+ Kablo"
      ],
      "listPriceUSD": 126.69,
      "priceUSD": 54.0,
      "stock": 249,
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
      "category": "Modüller & Kartlar",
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
      "icon": "cpu"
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
      "icon": "router"
    },
    {
      "id": 110,
      "sku": "FPR2130-NGFW-K9",
      "brand": "Cisco",
      "category": "Router",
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
      "icon": "router"
    },
    {
      "id": 115,
      "sku": "PWR-C1-715WAC-P",
      "brand": "Cisco",
      "category": "Güç Üniteleri",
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
      "icon": "zap"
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
      "listPriceUSD": 4004.03,
      "priceUSD": 4004.03,
      "stock": 100,
      "active": true,
      "imageUrl": "",
      "ports": "24x 1G PoE+ & 4x 1G SFP",
      "throughput": "80 Gbps Stack / 56 Gbps",
      "power": "370W PoE+ Dahili PSU",
      "compatible": "C9200L-STACK-KIT= · STACK-T4-50CM= · PWR-C5-600WAC=",
      "icon": "network",
      "configOptions": [
        {
          "sku": "C9200L-STACK-KIT=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "STACK-T4-50CM=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C5-600WAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C5-1KWAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ]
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
      "listPriceUSD": 10612.36,
      "priceUSD": 2980.0,
      "stock": 100,
      "active": true,
      "imageUrl": "",
      "ports": "48x 1G PoE+ & 4x 10G SFP+",
      "throughput": "176 Gbps Anahtarlama",
      "power": "740W PoE+ AC PSU",
      "compatible": "SFP-10G-SR-S & C9200L-STACK-KIT",
      "icon": "network"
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
      "listPriceUSD": 4950.57,
      "priceUSD": 4950.57,
      "stock": 9,
      "active": true,
      "imageUrl": "",
      "ports": "48x 1G RJ45 & 4x 1G SFP",
      "throughput": "104 Gbps Anahtarlama",
      "power": "125W AC Dahili PSU",
      "compatible": "C9200L-STACK-KIT= · STACK-T4-50CM= · PWR-C5-600WAC=",
      "icon": "network",
      "configOptions": [
        {
          "sku": "C9200L-STACK-KIT=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "STACK-T4-50CM=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C5-600WAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C5-1KWAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ]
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
      "listPriceUSD": 10120.78,
      "priceUSD": 10120.78,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "24x 1G PoE+ & 4x 10G SFP+",
      "throughput": "320 Gbps Stack / 128 Gbps",
      "power": "715W AC Platinum PSU",
      "compatible": "PWR-C1-715WAC-P= · PWR-C1-1100WAC-P= · 10G SFP+",
      "icon": "network",
      "configOptions": [
        {
          "sku": "PWR-C1-715WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C1-1100WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ]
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
      "listPriceUSD": 14878.18,
      "priceUSD": 14878.18,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "48x 1G PoE+ & 4x 10G SFP+",
      "throughput": "320 Gbps Stack / 176 Gbps",
      "power": "715W AC Platinum PSU",
      "compatible": "PWR-C1-715WAC-P= · PWR-C1-1100WAC-P= · 10G SFP+",
      "icon": "network",
      "configOptions": [
        {
          "sku": "PWR-C1-715WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C1-1100WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ]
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
      "listPriceUSD": 8933.01,
      "priceUSD": 2650.0,
      "stock": 4,
      "active": true,
      "imageUrl": "",
      "ports": "24x 1G PoE+ + Modüler NM Slot",
      "throughput": "480 Gbps Stack / 208 Gbps",
      "power": "715W AC Platinum",
      "compatible": "C9300-NM-8X & C9300-STACK-KIT",
      "icon": "network"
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
      "icon": "network"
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
      "category": "Router",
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
      "icon": "router"
    },
    {
      "id": 128,
      "sku": "CW9166I-ROW",
      "brand": "Cisco",
      "category": "Access Point",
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
      "category": "SFP / Gbic",
      "title": "Cisco 1000BASE-LX/LH SFP 1310nm 10km Singlemode Optik Modül",
      "spec": "1 Gbps · SMF 10km / MMF 550m · LC Duplex · DOM Destekli",
      "tags": [
        "1G SFP",
        "10km Singlemode",
        "DOM"
      ],
      "listPriceUSD": 1260.58,
      "priceUSD": 95.0,
      "stock": 218,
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
      "category": "SFP / Gbic",
      "title": "Cisco 25GBASE-SR SFP28 850nm Multimode Veri Merkezi Optik Modül",
      "spec": "25 Gbps · OM4 100m · LC Duplex · Sunucu & Core Uplink",
      "tags": [
        "25G SFP28",
        "850nm MMF",
        "Core/DC"
      ],
      "listPriceUSD": 1260.58,
      "priceUSD": 275.0,
      "stock": 40,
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
      "category": "Modüller & Kartlar",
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
      "icon": "cpu"
    },
    {
      "id": 2001,
      "sku": "C9300-48U-A",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9300 48-port UPOE, Network Advantage",
      "spec": "Catalyst 9300 48-port UPOE, Network Advantage · Orijinal Kapalı Kutu",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 17028.26,
      "priceUSD": 17028.26,
      "stock": 15,
      "active": true,
      "imageUrl": "",
      "ports": "48x 1G UPOE + Modüler Uplink",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "C9300-NM-8X= · PWR-C1-715WAC-P= · STACK-T1-50CM=",
      "configOptions": [
        {
          "sku": "C9300-NM-8X=",
          "group": "Uplink / Ağ Kartı",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C1-715WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C1-1100WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "STACK-T1-50CM=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "CAB-SPWR-150CM=",
          "group": "DAC / Kablo",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "network"
    },
    {
      "id": 2002,
      "sku": "C9300-24U-A",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9300 24-port UPOE, Network Advantage",
      "spec": "Catalyst 9300 24-port UPOE, Network Advantage · Orijinal Kapalı Kutu",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 9759.56,
      "priceUSD": 9759.56,
      "stock": 10,
      "active": true,
      "imageUrl": "",
      "ports": "24x 1G UPOE + Modüler Uplink",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "C9300-NM-8X= · PWR-C1-715WAC-P= · STACK-T1-50CM=",
      "configOptions": [
        {
          "sku": "C9300-NM-8X=",
          "group": "Uplink / Ağ Kartı",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C1-715WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C1-1100WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "STACK-T1-50CM=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "CAB-SPWR-150CM=",
          "group": "DAC / Kablo",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "network"
    },
    {
      "id": 2004,
      "sku": "C9200L-24P-4G-A",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9200L 24-port PoE+, 4 x 1G, Network Advantage",
      "spec": "Catalyst 9200L 24-port PoE+, 4 x 1G, Network Advantage · Orijinal Kapalı Kutu",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 4136.16,
      "priceUSD": 4136.16,
      "stock": 13,
      "active": true,
      "imageUrl": "",
      "ports": "24x 1G PoE+ & 4x 1G SFP",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "C9200L-STACK-KIT= · STACK-T4-50CM= · PWR-C5-600WAC=",
      "configOptions": [
        {
          "sku": "C9200L-STACK-KIT=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "STACK-T4-50CM=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C5-600WAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C5-1KWAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "network"
    },
    {
      "id": 2005,
      "sku": "C9200L-48PXG-4X-E",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco C9200L 48-p 12xmGig, 36x1G, 4x10G PoE+, Network Essentials",
      "spec": "C9200L 48-p 12xmGig, 36x1G, 4x10G PoE+, Network Essentials · Orijinal Kapalı Kutu",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 15642.11,
      "priceUSD": 15642.11,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "12x mGig + 36x 1G PoE+ & 4x 10G SFP+",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "C9200L-STACK-KIT= · STACK-T4-50CM= · PWR-C5-600WAC=",
      "configOptions": [
        {
          "sku": "C9200L-STACK-KIT=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "STACK-T4-50CM=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C5-600WAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C5-1KWAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "network"
    },
    {
      "id": 2008,
      "sku": "C9200L-48P-4G-E",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9200L 48-port PoE+, 4 x 1G, Network Essentials",
      "spec": "Catalyst 9200L 48-port PoE+, 4 x 1G, Network Essentials · Orijinal Kapalı Kutu",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 6567.72,
      "priceUSD": 6567.72,
      "stock": 106,
      "active": true,
      "imageUrl": "",
      "ports": "48x 1G PoE+ & 4x 1G SFP",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "C9200L-STACK-KIT= · STACK-T4-50CM= · PWR-C5-600WAC=",
      "configOptions": [
        {
          "sku": "C9200L-STACK-KIT=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "STACK-T4-50CM=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C5-600WAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C5-1KWAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "network"
    },
    {
      "id": 2009,
      "sku": "C8200L-1N-4T",
      "brand": "Cisco",
      "category": "Router",
      "title": "Cisco Catalyst 8200L with 1-NIM slot and 4x1G WAN ports",
      "spec": "Cisco Catalyst 8200L with 1-NIM slot and 4x1G WAN ports · Orijinal Kapalı Kutu",
      "tags": [
        "Router",
        "Cisco"
      ],
      "listPriceUSD": 3086.94,
      "priceUSD": 3086.94,
      "stock": 3,
      "active": true,
      "imageUrl": "",
      "ports": "4x 1G WAN + 1x NIM Slot",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "router"
    },
    {
      "id": 2010,
      "sku": "IE-4010-4S24P-RF",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco IE4010 4x1G SFP,24 10/100/1000 GE PoE LANBase REMANUFACTURED",
      "spec": "IE4010 4x1G SFP,24 10/100/1000 GE PoE LANBase REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 8504.36,
      "priceUSD": 8504.36,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "24x 1G PoE+ & 4x 1G SFP",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "PWR-IE170W-PC-AC= · Endüstriyel SFP Modül",
      "configOptions": [
        {
          "sku": "PWR-IE170W-PC-AC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "network"
    },
    {
      "id": 2011,
      "sku": "C9200-48P-A",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9200 48-port PoE+, Network Advantage",
      "spec": "Catalyst 9200 48-port PoE+, Network Advantage · Orijinal Kapalı Kutu",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 10558.7,
      "priceUSD": 10558.7,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "48x 1G PoE+ + Modüler Uplink",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "C9200-NM-4X= · PWR-C6-1KWAC= · STACK-T4-50CM=",
      "configOptions": [
        {
          "sku": "C9200-NM-4X=",
          "group": "Uplink / Ağ Kartı",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C6-1KWAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "STACK-T4-50CM=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "network"
    },
    {
      "id": 2012,
      "sku": "C9300-NM-8X=",
      "brand": "Cisco",
      "category": "Modüller & Kartlar",
      "title": "Cisco Catalyst 9300 8 x 10GE Network Module, spare",
      "spec": "Catalyst 9300 8 x 10GE Network Module, spare · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 3213.5,
      "priceUSD": 3213.5,
      "stock": 70,
      "active": true,
      "imageUrl": "",
      "ports": "8x 10G SFP+ Modüler Uplink",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "cpu"
    },
    {
      "id": 2013,
      "sku": "C9300-NM-4G=",
      "brand": "Cisco",
      "category": "Modüller & Kartlar",
      "title": "Cisco Catalyst 9300 4 x 1GE Network Module, spare",
      "spec": "Catalyst 9300 4 x 1GE Network Module, spare · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 680.51,
      "priceUSD": 680.51,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "4x 1G SFP Modüler Uplink",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "cpu"
    },
    {
      "id": 2014,
      "sku": "C9300X-NM-8Y=",
      "brand": "Cisco",
      "category": "Modüller & Kartlar",
      "title": "Cisco Catalyst 9300 8 x 10G/25G Network Module SFP+/SFP28",
      "spec": "Catalyst 9300 8 x 10G/25G Network Module SFP+/SFP28 · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 3213.5,
      "priceUSD": 3213.5,
      "stock": 3,
      "active": true,
      "imageUrl": "",
      "ports": "8x 10G/25G SFP28 Modüler Uplink",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "cpu"
    },
    {
      "id": 2015,
      "sku": "C3850-NM-4-10G-RF",
      "brand": "Cisco",
      "category": "Modüller & Kartlar",
      "title": "Cisco Catalyst 3850 4 x 10GE Network Module REMANUFACTURED",
      "spec": "Cisco Catalyst 3850 4 x 10GE Network Module REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 4704.26,
      "priceUSD": 4704.26,
      "stock": 20,
      "active": true,
      "imageUrl": "",
      "ports": "4x 10G SFP+ Modüler Uplink",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "cpu"
    },
    {
      "id": 2016,
      "sku": "C3850-NM-4-1G-RF",
      "brand": "Cisco",
      "category": "Modüller & Kartlar",
      "title": "Cisco Catalyst 3850 4 x 1GE Network Module REMANUFACTURED",
      "spec": "Cisco Catalyst 3850 4 x 1GE Network Module REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 514.23,
      "priceUSD": 514.23,
      "stock": 20,
      "active": true,
      "imageUrl": "",
      "ports": "4x 1G SFP Modüler Uplink",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "cpu"
    },
    {
      "id": 2017,
      "sku": "C9200-NM-4G=",
      "brand": "Cisco",
      "category": "Modüller & Kartlar",
      "title": "Cisco Catalyst 9200 4 x 1G Network Module",
      "spec": "Catalyst 9200 4 x 1G Network Module · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 657.4,
      "priceUSD": 657.4,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "4x 1G SFP Modüler Uplink",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "C9200-NM-4X= · PWR-C6-1KWAC= · STACK-T4-50CM=",
      "configOptions": [
        {
          "sku": "C9200-NM-4X=",
          "group": "Uplink / Ağ Kartı",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C6-1KWAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "STACK-T4-50CM=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "cpu"
    },
    {
      "id": 2018,
      "sku": "C9200-NM-4X=",
      "brand": "Cisco",
      "category": "Modüller & Kartlar",
      "title": "Cisco Catalyst 9200 4 x 10G Network Module",
      "spec": "Catalyst 9200 4 x 10G Network Module · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 2578.21,
      "priceUSD": 2578.21,
      "stock": 9,
      "active": true,
      "imageUrl": "",
      "ports": "4x 10G SFP+ Modüler Uplink",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "C9200-NM-4X= · PWR-C6-1KWAC= · STACK-T4-50CM=",
      "configOptions": [
        {
          "sku": "C9200-NM-4X=",
          "group": "Uplink / Ağ Kartı",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C6-1KWAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "STACK-T4-50CM=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "cpu"
    },
    {
      "id": 2020,
      "sku": "C9300-48P-E",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9300 48-port PoE+, Network Essentials",
      "spec": "Catalyst 9300 48-port PoE+, Network Essentials · Orijinal Kapalı Kutu",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 15376.8,
      "priceUSD": 15376.8,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "48x 1G PoE+ + Modüler Uplink",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "C9300-NM-8X= · PWR-C1-715WAC-P= · STACK-T1-50CM=",
      "configOptions": [
        {
          "sku": "C9300-NM-8X=",
          "group": "Uplink / Ağ Kartı",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C1-715WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C1-1100WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "STACK-T1-50CM=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "CAB-SPWR-150CM=",
          "group": "DAC / Kablo",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "network"
    },
    {
      "id": 2022,
      "sku": "C9300L-48P-4X-A",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9300L 48p PoE, Network Advantage,4x10G Uplink",
      "spec": "Catalyst 9300L 48p PoE, Network Advantage,4x10G Uplink · Orijinal Kapalı Kutu",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 14878.18,
      "priceUSD": 14878.18,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "48x 1G PoE+ & 4x 10G SFP+",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "PWR-C1-715WAC-P= · PWR-C1-1100WAC-P= · 10G SFP+",
      "configOptions": [
        {
          "sku": "PWR-C1-715WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C1-1100WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "network"
    },
    {
      "id": 2024,
      "sku": "C9300L-24P-4X-A",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9300L 24p PoE, Network Advantage ,4x10G Uplink",
      "spec": "Catalyst 9300L 24p PoE, Network Advantage ,4x10G Uplink · Orijinal Kapalı Kutu",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 10120.78,
      "priceUSD": 10120.78,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "24x 1G PoE+ & 4x 10G SFP+",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "PWR-C1-715WAC-P= · PWR-C1-1100WAC-P= · 10G SFP+",
      "configOptions": [
        {
          "sku": "PWR-C1-715WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C1-1100WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "network"
    },
    {
      "id": 2025,
      "sku": "C9300-24T-E",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9300 24-port data only, Network Essentials",
      "spec": "Catalyst 9300 24-port data only, Network Essentials · Orijinal Kapalı Kutu",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 7607.35,
      "priceUSD": 7607.35,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "24x 1G RJ45 + Modüler Uplink",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "C9300-NM-8X= · PWR-C1-715WAC-P= · STACK-T1-50CM=",
      "configOptions": [
        {
          "sku": "C9300-NM-8X=",
          "group": "Uplink / Ağ Kartı",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C1-715WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C1-1100WAC-P=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "STACK-T1-50CM=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "CAB-SPWR-150CM=",
          "group": "DAC / Kablo",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "network"
    },
    {
      "id": 2026,
      "sku": "C9K-PWR-650WAC-R=",
      "brand": "Cisco",
      "category": "Güç Üniteleri",
      "title": "Cisco 650W AC Config 4 Power Supply front to back cooling",
      "spec": "650W AC Config 4 Power Supply front to back cooling · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 2837.31,
      "priceUSD": 2837.31,
      "stock": 8,
      "active": true,
      "imageUrl": "",
      "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "zap"
    },
    {
      "id": 2027,
      "sku": "PWR-C1-715WAC-P=",
      "brand": "Cisco",
      "category": "Güç Üniteleri",
      "title": "Cisco 715W AC 80+ platinum Config 1 Power Supply Spare",
      "spec": "715W AC 80+ platinum Config 1 Power Supply Spare · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 1575.24,
      "priceUSD": 1575.24,
      "stock": 12,
      "active": true,
      "imageUrl": "",
      "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "zap"
    },
    {
      "id": 2028,
      "sku": "PWR-C1-350WAC-P=",
      "brand": "Cisco",
      "category": "Güç Üniteleri",
      "title": "Cisco 350W AC 80+ platinum Config 1 Power Supply Spare",
      "spec": "350W AC 80+ platinum Config 1 Power Supply Spare · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 819.12,
      "priceUSD": 819.12,
      "stock": 7,
      "active": true,
      "imageUrl": "",
      "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "zap"
    },
    {
      "id": 2029,
      "sku": "PWR-CC1-230WAC=",
      "brand": "Cisco",
      "category": "Güç Üniteleri",
      "title": "Cisco 230W AC Power Supply with PoE",
      "spec": "230W AC Power Supply with PoE · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 1787.93,
      "priceUSD": 1787.93,
      "stock": 4,
      "active": true,
      "imageUrl": "",
      "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "zap"
    },
    {
      "id": 2030,
      "sku": "PWR-C5-125WAC=",
      "brand": "Cisco",
      "category": "Güç Üniteleri",
      "title": "Cisco 125W AC Config 5 Power Supply",
      "spec": "125W AC Config 5 Power Supply · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 2004.86,
      "priceUSD": 2004.86,
      "stock": 19,
      "active": true,
      "imageUrl": "",
      "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "zap"
    },
    {
      "id": 2031,
      "sku": "PWR-C5-1KWAC=",
      "brand": "Cisco",
      "category": "Güç Üniteleri",
      "title": "Cisco 1KW AC Config 5 Power Supply",
      "spec": "1KW AC Config 5 Power Supply · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 4296.13,
      "priceUSD": 4296.13,
      "stock": 30,
      "active": true,
      "imageUrl": "",
      "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "zap"
    },
    {
      "id": 2032,
      "sku": "PWR-C5-600WAC=",
      "brand": "Cisco",
      "category": "Güç Üniteleri",
      "title": "Cisco 600W AC Config 5 Power Supply",
      "spec": "600W AC Config 5 Power Supply · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 2864.09,
      "priceUSD": 2864.09,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "zap"
    },
    {
      "id": 2033,
      "sku": "PWR-C6-125WAC=",
      "brand": "Cisco",
      "category": "Güç Üniteleri",
      "title": "Cisco 125W AC Config 6 Power Supply",
      "spec": "125W AC Config 6 Power Supply · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 1074.04,
      "priceUSD": 1074.04,
      "stock": 25,
      "active": true,
      "imageUrl": "",
      "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "zap"
    },
    {
      "id": 2034,
      "sku": "PWR-C6-1KWAC=",
      "brand": "Cisco",
      "category": "Güç Üniteleri",
      "title": "Cisco 1KW AC Config 6 Power Supply",
      "spec": "1KW AC Config 6 Power Supply · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 2577.68,
      "priceUSD": 2577.68,
      "stock": 10,
      "active": true,
      "imageUrl": "",
      "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "zap"
    },
    {
      "id": 2035,
      "sku": "PWR-C1-1100WAC-P=",
      "brand": "Cisco",
      "category": "Güç Üniteleri",
      "title": "Cisco 1100W AC 80+ platinum Config 1 Power Supply Spare",
      "spec": "1100W AC 80+ platinum Config 1 Power Supply Spare · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 2394.37,
      "priceUSD": 2394.37,
      "stock": 20,
      "active": true,
      "imageUrl": "",
      "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "zap"
    },
    {
      "id": 2036,
      "sku": "AIR-PWRINJ6=",
      "brand": "Cisco",
      "category": "Güç Üniteleri",
      "title": "Cisco Power Injector (802.3at)  for Aironet Access Points",
      "spec": "Power Injector (802.3at)  for Aironet Access Points · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 197.58,
      "priceUSD": 197.58,
      "stock": 4,
      "active": true,
      "imageUrl": "",
      "ports": "Kurumsal Donanım Arabirimi",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "zap"
    },
    {
      "id": 2037,
      "sku": "AIR-AP2802E-EK9-RF",
      "brand": "Cisco",
      "category": "Access Point",
      "title": "Cisco 802.11ac W2 w/CA;4x4:3;Ext Ant;2xGbE,E Domain REMANUFACTURED",
      "spec": "802.11ac W2 w/CA;4x4:3;Ext Ant;2xGbE,E Domain REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)",
      "tags": [
        "AP",
        "Cisco"
      ],
      "listPriceUSD": 1448.47,
      "priceUSD": 1448.47,
      "stock": 48,
      "active": true,
      "imageUrl": "",
      "ports": "2x 1GbE RJ45 (802.11ac Wave 2)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "AIR-PWRINJ6= · Catalyst PoE+ Switch",
      "configOptions": [
        {
          "sku": "AIR-PWRINJ6=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "wifi"
    },
    {
      "id": 2038,
      "sku": "AIR-AP2802I-EK9-RF",
      "brand": "Cisco",
      "category": "Access Point",
      "title": "Cisco 802.11ac W2 AP w/CA; 4x4:3; Int Ant; 2xGbE E REMANUFACTURED",
      "spec": "802.11ac W2 AP w/CA; 4x4:3; Int Ant; 2xGbE E REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)",
      "tags": [
        "AP",
        "Cisco"
      ],
      "listPriceUSD": 1368.28,
      "priceUSD": 1368.28,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "2x 1GbE RJ45 (802.11ac Wave 2)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "AIR-PWRINJ6= · Catalyst PoE+ Switch",
      "configOptions": [
        {
          "sku": "AIR-PWRINJ6=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "wifi"
    },
    {
      "id": 2039,
      "sku": "IE-1000-4P2S-LM",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco IE1000 with 4 FE Copper PoE+ ports and 2 GE SFP uplinks",
      "spec": "IE1000 with 4 FE Copper PoE+ ports and 2 GE SFP uplinks · Orijinal Kapalı Kutu",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 2351.41,
      "priceUSD": 2351.41,
      "stock": 6,
      "active": true,
      "imageUrl": "",
      "ports": "4x FE PoE+ & 2x 1G SFP",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "PWR-IE170W-PC-AC= · Endüstriyel SFP Modül",
      "configOptions": [
        {
          "sku": "PWR-IE170W-PC-AC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "network"
    },
    {
      "id": 2040,
      "sku": "WS-C3850-48XS-S-RF",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Cat 3850 48 Port 10G Fiber SW IP Base REMANUFACTURED",
      "spec": "Cisco Cat 3850 48 Port 10G Fiber SW IP Base REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 30978.17,
      "priceUSD": 30978.17,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "48x 10G SFP+ Fiber",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "network"
    },
    {
      "id": 2041,
      "sku": "N3K-C31108PC-V-RF",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Nexus31108-VXLAN, 48xSFP+&6C/6Q QSFP prts REMANUFACTURED",
      "spec": "Nexus31108-VXLAN, 48xSFP+&6C/6Q QSFP prts REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 16846.33,
      "priceUSD": 16846.33,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "48x 10G SFP+ & 6x 40/100G QSFP",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "network"
    },
    {
      "id": 2042,
      "sku": "STACK-T1-1M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "Cisco 1M Type 1 Stacking Cable",
      "spec": "1M Type 1 Stacking Cable · Orijinal Kapalı Kutu",
      "tags": [
        "DAC Kablo",
        "Cisco"
      ],
      "listPriceUSD": 291.11,
      "priceUSD": 291.11,
      "stock": 15,
      "active": true,
      "imageUrl": "",
      "ports": "StackWise-480 Kablo",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 2043,
      "sku": "STACK-T1-3M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "Cisco 3M Type 1 Stacking Cable",
      "spec": "3M Type 1 Stacking Cable · Orijinal Kapalı Kutu",
      "tags": [
        "DAC Kablo",
        "Cisco"
      ],
      "listPriceUSD": 436.68,
      "priceUSD": 436.68,
      "stock": 5,
      "active": true,
      "imageUrl": "",
      "ports": "StackWise-480 Kablo",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 2044,
      "sku": "STACK-T1-50CM=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "Cisco 50CM Type 1 Stacking Cable",
      "spec": "50CM Type 1 Stacking Cable · Orijinal Kapalı Kutu",
      "tags": [
        "DAC Kablo",
        "Cisco"
      ],
      "listPriceUSD": 132.33,
      "priceUSD": 132.33,
      "stock": 7,
      "active": true,
      "imageUrl": "",
      "ports": "StackWise-480 Kablo",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 2045,
      "sku": "CAB-SPWR-150CM=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "Cisco Catalyst Stack Power Cable 150 CM Spare",
      "spec": "Catalyst Stack Power Cable 150 CM Spare · Orijinal Kapalı Kutu",
      "tags": [
        "DAC Kablo",
        "Cisco"
      ],
      "listPriceUSD": 271.25,
      "priceUSD": 271.25,
      "stock": 3,
      "active": true,
      "imageUrl": "",
      "ports": "StackPower 150cm Kablo",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 2046,
      "sku": "C9200L-STACK-KIT=",
      "brand": "Cisco",
      "category": "Modüller & Kartlar",
      "title": "Cisco Catalyst 9200L Stack Module",
      "spec": "Cisco Catalyst 9200L Stack Module · Orijinal Kapalı Kutu",
      "tags": [
        "DAC Kablo",
        "Cisco"
      ],
      "listPriceUSD": 1628.51,
      "priceUSD": 1628.51,
      "stock": 110,
      "active": true,
      "imageUrl": "",
      "ports": "Catalyst 9200L Stack Modülü + Kablo",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "C9200L-STACK-KIT= · STACK-T4-50CM= · PWR-C5-600WAC=",
      "configOptions": [
        {
          "sku": "C9200L-STACK-KIT=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "STACK-T4-50CM=",
          "group": "Stack Kit",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C5-600WAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        },
        {
          "sku": "PWR-C5-1KWAC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "cpu"
    },
    {
      "id": 2047,
      "sku": "STACK-T4-3M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "Cisco 3M Type 4 Stacking Cable",
      "spec": "3M Type 4 Stacking Cable · Orijinal Kapalı Kutu",
      "tags": [
        "DAC Kablo",
        "Cisco"
      ],
      "listPriceUSD": 429.61,
      "priceUSD": 429.61,
      "stock": 13,
      "active": true,
      "imageUrl": "",
      "ports": "StackWise-80 / 160 Kablo",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 2048,
      "sku": "STACK-T4-1M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "Cisco 1M Type 4 Stacking Cable",
      "spec": "1M Type 4 Stacking Cable · Orijinal Kapalı Kutu",
      "tags": [
        "DAC Kablo",
        "Cisco"
      ],
      "listPriceUSD": 286.42,
      "priceUSD": 286.42,
      "stock": 42,
      "active": true,
      "imageUrl": "",
      "ports": "StackWise-80 / 160 Kablo",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 2049,
      "sku": "STACK-T4-50CM=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "Cisco 50CM Type 4 Stacking Cable",
      "spec": "50CM Type 4 Stacking Cable · Orijinal Kapalı Kutu",
      "tags": [
        "DAC Kablo",
        "Cisco"
      ],
      "listPriceUSD": 143.2,
      "priceUSD": 143.2,
      "stock": 66,
      "active": true,
      "imageUrl": "",
      "ports": "StackWise-80 / 160 Kablo",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 2050,
      "sku": "PWR-IE170W-PC-AC=",
      "brand": "Cisco",
      "category": "Güç Üniteleri",
      "title": "Cisco 170W AC to DC or High DC to DC Power Supply",
      "spec": "170W AC to DC or High DC to DC Power Supply · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 1946.71,
      "priceUSD": 1946.71,
      "stock": 4,
      "active": true,
      "imageUrl": "",
      "ports": "Hot-Plug Kurumsal Güç Kaynağı (PSU)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "zap"
    },
    {
      "id": 2051,
      "sku": "IE-3200-8P2S-E",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst IE3200 with 8 GE PoE+ & 2 GE SFP, Fixed System, NE",
      "spec": "Catalyst IE3200 with 8 GE PoE+ & 2 GE SFP, Fixed System, NE · Orijinal Kapalı Kutu",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 9704.45,
      "priceUSD": 9704.45,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "8x 1G PoE+ & 2x 1G SFP",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "PWR-IE170W-PC-AC= · Endüstriyel SFP Modül",
      "configOptions": [
        {
          "sku": "PWR-IE170W-PC-AC=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "network"
    },
    {
      "id": 2052,
      "sku": "C9130AXI-E",
      "brand": "Cisco",
      "category": "Access Point",
      "title": "Cisco Catalyst 9130AX Series",
      "spec": "Cisco Catalyst 9130AX Series · Orijinal Kapalı Kutu",
      "tags": [
        "AP",
        "Cisco"
      ],
      "listPriceUSD": 3527.18,
      "priceUSD": 3527.18,
      "stock": 4,
      "active": true,
      "imageUrl": "",
      "ports": "1x mGig / 1GbE PoE+ (Wi-Fi 6)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "AIR-PWRINJ6= · Catalyst PoE+ Switch",
      "configOptions": [
        {
          "sku": "AIR-PWRINJ6=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "wifi"
    },
    {
      "id": 2053,
      "sku": "C9120AXI-E-RF",
      "brand": "Cisco",
      "category": "Access Point",
      "title": "Cisco Catalyst 9120AX Series REMANUFACTURED",
      "spec": "Cisco Catalyst 9120AX Series REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)",
      "tags": [
        "AP",
        "Cisco"
      ],
      "listPriceUSD": 2284.47,
      "priceUSD": 2284.47,
      "stock": 36,
      "active": true,
      "imageUrl": "",
      "ports": "1x mGig / 1GbE PoE+ (Wi-Fi 6)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "AIR-PWRINJ6= · Catalyst PoE+ Switch",
      "configOptions": [
        {
          "sku": "AIR-PWRINJ6=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "wifi"
    },
    {
      "id": 2054,
      "sku": "C9115AXI-E",
      "brand": "Cisco",
      "category": "Access Point",
      "title": "Cisco Catalyst 9115AX Series",
      "spec": "Cisco Catalyst 9115AX Series · Orijinal Kapalı Kutu",
      "tags": [
        "AP",
        "Cisco"
      ],
      "listPriceUSD": 1783.56,
      "priceUSD": 1783.56,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "1x mGig / 1GbE PoE+ (Wi-Fi 6)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "AIR-PWRINJ6= · Catalyst PoE+ Switch",
      "configOptions": [
        {
          "sku": "AIR-PWRINJ6=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "wifi"
    },
    {
      "id": 2055,
      "sku": "C9105AXI-E",
      "brand": "Cisco",
      "category": "Access Point",
      "title": "Cisco Catalyst 9105AX Series",
      "spec": "Cisco Catalyst 9105AX Series · Orijinal Kapalı Kutu",
      "tags": [
        "AP",
        "Cisco"
      ],
      "listPriceUSD": 1057.24,
      "priceUSD": 1057.24,
      "stock": 12,
      "active": true,
      "imageUrl": "",
      "ports": "1x mGig / 1GbE PoE+ (Wi-Fi 6)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "AIR-PWRINJ6= · Catalyst PoE+ Switch",
      "configOptions": [
        {
          "sku": "AIR-PWRINJ6=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "wifi"
    },
    {
      "id": 2056,
      "sku": "C9105AXW-E",
      "brand": "Cisco",
      "category": "Access Point",
      "title": "Cisco Catalyst 9105AX Series-Wallplate",
      "spec": "Cisco Catalyst 9105AX Series-Wallplate · Orijinal Kapalı Kutu",
      "tags": [
        "AP",
        "Cisco"
      ],
      "listPriceUSD": 928.62,
      "priceUSD": 928.62,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "Wallplate 1x 1G Uplink + 3x 1G Downlink",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "AIR-PWRINJ6= · Catalyst PoE+ Switch",
      "configOptions": [
        {
          "sku": "AIR-PWRINJ6=",
          "group": "Yedek Güç (PSU)",
          "required": false,
          "defaultQty": 1,
          "note": ""
        }
      ],
      "icon": "wifi"
    },
    {
      "id": 2057,
      "sku": "C927-4PM-RF",
      "brand": "Cisco",
      "category": "Router",
      "title": "Cisco 927 Annex M over POTs and 1GE SecRouter REMANUFACTURED",
      "spec": "Cisco 927 Annex M over POTs and 1GE SecRouter REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)",
      "tags": [
        "Router",
        "Cisco"
      ],
      "listPriceUSD": 1205.93,
      "priceUSD": 1205.93,
      "stock": 4,
      "active": true,
      "imageUrl": "",
      "ports": "4x 1G LAN + Annex M WAN",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "router"
    },
    {
      "id": 2058,
      "sku": "C9800-L-F-K9",
      "brand": "Cisco",
      "category": "Controller",
      "title": "Cisco Catalyst 9800-L Wireless Controller_Fiber Uplink",
      "spec": "Cisco Catalyst 9800-L Wireless Controller_Fiber Uplink · Orijinal Kapalı Kutu",
      "tags": [
        "AP",
        "Cisco"
      ],
      "listPriceUSD": 15607.0,
      "priceUSD": 15607.0,
      "stock": 3,
      "active": true,
      "imageUrl": "",
      "ports": "Fiber Uplink Wireless Controller (250 AP)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "sliders-horizontal"
    },
    {
      "id": 2059,
      "sku": "FMC1600-K9-RF",
      "brand": "Cisco",
      "category": "Router",
      "title": "Cisco Firepower Management Center 1600Chassis REMANUFACTURED",
      "spec": "Cisco Firepower Management Center 1600Chassis REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)",
      "tags": [
        "Güvenlik",
        "Cisco"
      ],
      "listPriceUSD": 24834.46,
      "priceUSD": 24834.46,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "Yönetim Şasisi (1U Management Appliance)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "router"
    },
    {
      "id": 2060,
      "sku": "FPR4115-NGFW-K9-RF",
      "brand": "Cisco",
      "category": "Router",
      "title": "CiscoFirepwr4115NGFWAppliance,1U,2xNetModBays REMANUFACTURED",
      "spec": "CiscoFirepwr4115NGFWAppliance,1U,2xNetModBays REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)",
      "tags": [
        "Güvenlik",
        "Cisco"
      ],
      "listPriceUSD": 148337.16,
      "priceUSD": 148337.16,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "8x 10G SFP+ + 2x Network Module Bay",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "router"
    },
    {
      "id": 2061,
      "sku": "ISR4431-AXV/K9-RF",
      "brand": "Cisco",
      "category": "Router",
      "title": "Cisco ISR 4431 AXVBunPVDM4-64w/APP,SEC,UC Lic REMANUFACTURED",
      "spec": "ISR 4431 AXVBunPVDM4-64w/APP,SEC,UC Lic REMANUFACTURED · Yenilenmiş (Cisco Refresh -RF)",
      "tags": [
        "Router",
        "Cisco"
      ],
      "listPriceUSD": 18664.96,
      "priceUSD": 18664.96,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "4x 1G WAN/SFP + Modüler NIM",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "router"
    },
    {
      "id": 2062,
      "sku": "N9K-C93216TC-FX2",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Nexus 9300 with 96p 10G-T, 12p 100G QSFP, MACsec capable",
      "spec": "Nexus 9300 with 96p 10G-T, 12p 100G QSFP, MACsec capable · Orijinal Kapalı Kutu",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 58697.14,
      "priceUSD": 58697.14,
      "stock": 3,
      "active": true,
      "imageUrl": "",
      "ports": "96x 10G-T & 12x 100G QSFP28",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "network"
    },
    {
      "id": 2063,
      "sku": "N9K-C93360YC-FX2",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Nexus 9300 w/ 96p 1/10/25G, 12p 100G, MACsec capable",
      "spec": "Nexus 9300 w/ 96p 1/10/25G, 12p 100G, MACsec capable · Orijinal Kapalı Kutu",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 58894.46,
      "priceUSD": 58894.46,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "96x 1/10/25G SFP28 & 12x 100G QSFP28",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "network"
    },
    {
      "id": 2064,
      "sku": "N9K-C93180YC-FX3",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Nexus 9300 48p 1/10/25G, 6p 40/100G, MACsec,SyncE",
      "spec": "Nexus 9300 48p 1/10/25G, 6p 40/100G, MACsec,SyncE · Orijinal Kapalı Kutu",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 41569.28,
      "priceUSD": 41569.28,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "48x 1/10/25G SFP28 & 6x 40/100G QSFP28",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "network"
    },
    {
      "id": 2065,
      "sku": "C9606R-48Y24C-BN-A",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Cisco Catalyst 9600 6-slot, 1xSup, 2xLC , 3x2KW AC, DNA-A LIC",
      "spec": "Catalyst 9600 6-slot, 1xSup, 2xLC , 3x2KW AC, DNA-A LIC · Orijinal Kapalı Kutu",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 155088.67,
      "priceUSD": 155088.67,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "6-Slot Modüler Core (48x 25G + 24x 100G)",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "network"
    },
    {
      "id": 2066,
      "sku": "CP-7841-K9=",
      "brand": "Cisco",
      "category": "IP Telefon",
      "title": "Cisco IP Phone 7841",
      "spec": "Cisco IP Phone 7841 · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 599.82,
      "priceUSD": 599.82,
      "stock": 110,
      "active": true,
      "imageUrl": "",
      "ports": "2x 1GbE PoE IP Telefon",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "phone"
    },
    {
      "id": 2067,
      "sku": "CP-8841-K9=",
      "brand": "Cisco",
      "category": "IP Telefon",
      "title": "Cisco IP Phone 8841",
      "spec": "Cisco IP Phone 8841 · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 840.89,
      "priceUSD": 840.89,
      "stock": 7,
      "active": true,
      "imageUrl": "",
      "ports": "2x 1GbE PoE IP Telefon",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "phone"
    },
    {
      "id": 2068,
      "sku": "CP-8851-K9=",
      "brand": "Cisco",
      "category": "IP Telefon",
      "title": "Cisco IP Phone 8851",
      "spec": "Cisco IP Phone 8851 · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 1003.13,
      "priceUSD": 1003.13,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "2x 1GbE PoE IP Telefon",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "phone"
    },
    {
      "id": 2069,
      "sku": "CP-7861-K9=",
      "brand": "Cisco",
      "category": "IP Telefon",
      "title": "Cisco IP Phone 7861",
      "spec": "Cisco IP Phone 7861 · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 643.24,
      "priceUSD": 643.24,
      "stock": 20,
      "active": true,
      "imageUrl": "",
      "ports": "2x 1GbE PoE IP Telefon",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "phone"
    },
    {
      "id": 2070,
      "sku": "CP-7821-K9=",
      "brand": "Cisco",
      "category": "IP Telefon",
      "title": "Cisco IP Phone 7821",
      "spec": "Cisco IP Phone 7821 · Orijinal Kapalı Kutu",
      "tags": [
        "Aksesuar",
        "Cisco"
      ],
      "listPriceUSD": 423.87,
      "priceUSD": 423.87,
      "stock": 5,
      "active": true,
      "imageUrl": "",
      "ports": "2x 1GbE PoE IP Telefon",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Kurumsal PSU",
      "compatible": "Orijinal Cisco SFP / Güç & Kablo Aksesuarları",
      "configOptions": [],
      "icon": "phone"
    },
    {
      "id": 3001,
      "sku": "C9200L-48T-4X-E",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Catalyst 9200L 48-port data only, 4 x 10G, Network Essentials",
      "spec": "Catalyst 9200L 48-port data only, 4 x 10G, Network Essentials",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 6936.62,
      "priceUSD": 6936.62,
      "stock": 50,
      "active": true,
      "imageUrl": "",
      "ports": "Catalyst 9200L 48-port data only, 4 x 10G, Network Essentials",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "network"
    },
    {
      "id": 3002,
      "sku": "C9300X-12Y-A",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Catalyst 9300X 12-port 25G/10G/1G SFP28, Network Advantage",
      "spec": "Catalyst 9300X 12-port 25G/10G/1G SFP28, Network Advantage",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 27283.73,
      "priceUSD": 27283.73,
      "stock": 0,
      "active": true,
      "imageUrl": "",
      "ports": "Catalyst 9300X 12-port 25G/10G/1G SFP28, Network Advantage",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "network"
    },
    {
      "id": 3003,
      "sku": "WS-C3850-24P-E",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Catalyst 3850 24-port PoE+, IP Services",
      "spec": "Catalyst 3850 24-port PoE+, IP Services",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 11300.0,
      "priceUSD": 11300.0,
      "stock": 12,
      "active": true,
      "imageUrl": "",
      "ports": "Catalyst 3850 24-port PoE+, IP Services",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "network"
    },
    {
      "id": 3004,
      "sku": "WS-C3850-48P-E",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Catalyst 3850 48-port PoE+, IP Services",
      "spec": "Catalyst 3850 48-port PoE+, IP Services",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 21000.0,
      "priceUSD": 21000.0,
      "stock": 12,
      "active": true,
      "imageUrl": "",
      "ports": "Catalyst 3850 48-port PoE+, IP Services",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "network"
    },
    {
      "id": 3005,
      "sku": "WS-C3850-48P-S",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Catalyst 3850 48-port PoE+, IP Base",
      "spec": "Catalyst 3850 48-port PoE+, IP Base",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 13000.0,
      "priceUSD": 13000.0,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "Catalyst 3850 48-port PoE+, IP Base",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "network"
    },
    {
      "id": 3006,
      "sku": "WS-C2960X-24PS-L",
      "brand": "Cisco",
      "category": "Switch",
      "title": "Catalyst 2960-X 24-port GigE PoE 370W, 4 x 1G SFP, LAN Base",
      "spec": "Catalyst 2960-X 24-port GigE PoE 370W, 4 x 1G SFP, LAN Base",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 5021.35,
      "priceUSD": 5021.35,
      "stock": 3,
      "active": true,
      "imageUrl": "",
      "ports": "Catalyst 2960-X 24-port GigE PoE 370W, 4 x 1G SFP, LAN Base",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "network"
    },
    {
      "id": 3007,
      "sku": "IE-4010-4S24P",
      "brand": "Cisco",
      "category": "Switch",
      "title": "IE4010 with 24GE Copper PoE+ ports and 4GE SFP uplink ports",
      "spec": "IE4010 with 24GE Copper PoE+ ports and 4GE SFP uplink ports",
      "tags": [
        "Switch",
        "Cisco"
      ],
      "listPriceUSD": 8591.06,
      "priceUSD": 8591.06,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "IE4010 with 24GE Copper PoE+ ports and 4GE SFP uplink ports",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "network"
    },
    {
      "id": 3008,
      "sku": "IEM-3400-8T",
      "brand": "Cisco",
      "category": "Modüller & Kartlar",
      "title": "Catalyst IE3400 Expansion Module, 8 x GE Copper Ports",
      "spec": "Catalyst IE3400 Expansion Module, 8 x GE Copper Ports",
      "tags": [
        "Modüller & Kartlar",
        "Cisco"
      ],
      "listPriceUSD": 4697.19,
      "priceUSD": 4697.19,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "Catalyst IE3400 Expansion Module, 8 x GE Copper Ports",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cpu"
    },
    {
      "id": 3009,
      "sku": "C9200L-DNA-E-24-3Y",
      "brand": "Cisco",
      "category": "Modüller & Kartlar",
      "title": "C9200L Cisco DNA Essentials, 24-port, 3 Year Term license",
      "spec": "C9200L Cisco DNA Essentials, 24-port, 3 Year Term license",
      "tags": [
        "Modüller & Kartlar",
        "Cisco"
      ],
      "listPriceUSD": 719.72,
      "priceUSD": 719.72,
      "stock": 200,
      "active": true,
      "imageUrl": "",
      "ports": "C9200L Cisco DNA Essentials, 24-port, 3 Year Term license",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cpu"
    },
    {
      "id": 3010,
      "sku": "C9200L-DNA-E-48-3Y",
      "brand": "Cisco",
      "category": "Modüller & Kartlar",
      "title": "C9200L Cisco DNA Essentials, 48-port, 3 Year Term license",
      "spec": "C9200L Cisco DNA Essentials, 48-port, 3 Year Term license",
      "tags": [
        "Modüller & Kartlar",
        "Cisco"
      ],
      "listPriceUSD": 1321.16,
      "priceUSD": 1321.16,
      "stock": 256,
      "active": true,
      "imageUrl": "",
      "ports": "C9200L Cisco DNA Essentials, 48-port, 3 Year Term license",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cpu"
    },
    {
      "id": 3011,
      "sku": "PWR-RGD-AC-DC-H",
      "brand": "Cisco",
      "category": "Güç Üniteleri",
      "title": "IE4010/5000 Hazloc Pwr Supply High AC/DC 85-264VAC/88-300VDC",
      "spec": "IE4010/5000 Hazloc Pwr Supply High AC/DC 85-264VAC/88-300VDC",
      "tags": [
        "Güç Üniteleri",
        "Cisco"
      ],
      "listPriceUSD": 825.88,
      "priceUSD": 825.88,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "IE4010/5000 Hazloc Pwr Supply High AC/DC 85-264VAC/88-300VDC",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "zap"
    },
    {
      "id": 3012,
      "sku": "C3850-NM-4-10G",
      "brand": "Cisco",
      "category": "Modüller & Kartlar",
      "title": "Catalyst 3850 4 x 10GE Network Module",
      "spec": "Catalyst 3850 4 x 10GE Network Module",
      "tags": [
        "Modüller & Kartlar",
        "Cisco"
      ],
      "listPriceUSD": 7060.39,
      "priceUSD": 7060.39,
      "stock": 20,
      "active": true,
      "imageUrl": "",
      "ports": "Catalyst 3850 4 x 10GE Network Module",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cpu"
    },
    {
      "id": 3013,
      "sku": "GLC-SX-MMD=",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "1000BASE-SX SFP transceiver module, MMF, 850nm, DOM",
      "spec": "1000BASE-SX SFP transceiver module, MMF, 850nm, DOM",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 633.46,
      "priceUSD": 633.46,
      "stock": 648,
      "active": true,
      "imageUrl": "",
      "ports": "1000BASE-SX SFP transceiver module, MMF, 850nm, DOM",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3014,
      "sku": "GLC-SX-MM-RGD=",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "1000BASE-SX SFP transceiver module, MMF-RGD",
      "spec": "1000BASE-SX SFP transceiver module, MMF-RGD",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 696.8,
      "priceUSD": 696.8,
      "stock": 103,
      "active": true,
      "imageUrl": "",
      "ports": "1000BASE-SX SFP transceiver module, MMF-RGD",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3015,
      "sku": "GLC-LX-SM-RGD=",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "1000BASE-LX SFP transceiver module, SMF-RGD",
      "spec": "1000BASE-LX SFP transceiver module, SMF-RGD",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 1387.27,
      "priceUSD": 1387.27,
      "stock": 183,
      "active": true,
      "imageUrl": "",
      "ports": "1000BASE-LX SFP transceiver module, SMF-RGD",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3016,
      "sku": "GLC-EX-SMD=",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "1000BASE-EX SFP transceiver module, SMF-RGD, 40KM",
      "spec": "1000BASE-EX SFP transceiver module, SMF-RGD, 40KM",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 2527.49,
      "priceUSD": 2527.49,
      "stock": 50,
      "active": true,
      "imageUrl": "",
      "ports": "1000BASE-EX SFP transceiver module, SMF-RGD, 40KM",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3017,
      "sku": "GLC-ZX-SMD=",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "1000BASE-EX SFP transceiver module, SMF-RGD, 40KM",
      "spec": "1000BASE-EX SFP transceiver module, SMF-RGD, 40KM",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 5061.3,
      "priceUSD": 5061.3,
      "stock": 18,
      "active": true,
      "imageUrl": "",
      "ports": "1000BASE-EX SFP transceiver module, SMF-RGD, 40KM",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3018,
      "sku": "GLC-TE=",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "1GBASE-T SFP transceiver module for Category 5E cables",
      "spec": "1GBASE-T SFP transceiver module for Category 5E cables",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 570.1,
      "priceUSD": 570.1,
      "stock": 236,
      "active": true,
      "imageUrl": "",
      "ports": "1GBASE-T SFP transceiver module for Category 5E cables",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3019,
      "sku": "SFP-10G-LR-S=",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "10GBASE-LR SFP Module, Enterprise-Class",
      "spec": "10GBASE-LR SFP Module, Enterprise-Class",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 2533.82,
      "priceUSD": 2533.82,
      "stock": 104,
      "active": true,
      "imageUrl": "",
      "ports": "10GBASE-LR SFP Module, Enterprise-Class",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3020,
      "sku": "SFP-10G-LR=",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "10GBASE-LR SFP Module",
      "spec": "10GBASE-LR SFP Module",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 5061.3,
      "priceUSD": 5061.3,
      "stock": 0,
      "active": true,
      "imageUrl": "",
      "ports": "10GBASE-LR SFP Module",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3021,
      "sku": "SFP-10G-SR=",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "10GBASE-SR SFP Module",
      "spec": "10GBASE-SR SFP Module",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 1260.58,
      "priceUSD": 1260.58,
      "stock": 436,
      "active": true,
      "imageUrl": "",
      "ports": "10GBASE-SR SFP Module",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3022,
      "sku": "SFP-10G-T-X=",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "10GBASE-T SFP+ transceiver module for Category 6A cables",
      "spec": "10GBASE-T SFP+ transceiver module for Category 6A cables",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 886.83,
      "priceUSD": 886.83,
      "stock": 28,
      "active": true,
      "imageUrl": "",
      "ports": "10GBASE-T SFP+ transceiver module for Category 6A cables",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3023,
      "sku": "SFP-10G-ER-S=",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "10GBASE-ER SFP Module, Enterprise-Class",
      "spec": "10GBASE-ER SFP Module, Enterprise-Class",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 10008.56,
      "priceUSD": 10008.56,
      "stock": 3,
      "active": true,
      "imageUrl": "",
      "ports": "10GBASE-ER SFP Module, Enterprise-Class",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3024,
      "sku": "X2-10GB-LR",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "10GBASE-LR X2 Module",
      "spec": "10GBASE-LR X2 Module",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 4968.12,
      "priceUSD": 4968.12,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "10GBASE-LR X2 Module",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3025,
      "sku": "DS-SFP-FC16G-SW",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "16 Gbps Fibre Channel SW SFP+, LC",
      "spec": "16 Gbps Fibre Channel SW SFP+, LC",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 404.05,
      "priceUSD": 404.05,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "16 Gbps Fibre Channel SW SFP+, LC",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3026,
      "sku": "QSFP-40G-SR4-S=",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "40GBASE-SR4 QSFP Transceiver Module, MPO Conn, Enterprise-Class",
      "spec": "40GBASE-SR4 QSFP Transceiver Module, MPO Conn, Enterprise-Class",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 2141.08,
      "priceUSD": 2141.08,
      "stock": 20,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE-SR4 QSFP Transceiver Module, MPO Conn, Enterprise-Class",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3027,
      "sku": "QSFP-40G-SR-BD=",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "Cisco 40GBASE-SR Bi-Directional QSFP Module for Duplex MMF",
      "spec": "Cisco 40GBASE-SR Bi-Directional QSFP Module for Duplex MMF",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 1387.27,
      "priceUSD": 1387.27,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "Cisco 40GBASE-SR Bi-Directional QSFP Module for Duplex MMF",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3028,
      "sku": "QSFP-40G-SR-RX=",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "Cisco 40GBASE-SR Bi-Directional QSFP Monitor Module for Duplex MMF",
      "spec": "Cisco 40GBASE-SR Bi-Directional QSFP Monitor Module for Duplex MMF",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 1387.27,
      "priceUSD": 1387.27,
      "stock": 7,
      "active": true,
      "imageUrl": "",
      "ports": "Cisco 40GBASE-SR Bi-Directional QSFP Monitor Module for Duplex MMF",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3029,
      "sku": "QSFP-100G-LR4-S=",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "100GBASE LR4 QSFP Transceiver, LC, 10km over SMF",
      "spec": "100GBASE LR4 QSFP Transceiver, LC, 10km over SMF",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 38000.86,
      "priceUSD": 38000.86,
      "stock": 9,
      "active": true,
      "imageUrl": "",
      "ports": "100GBASE LR4 QSFP Transceiver, LC, 10km over SMF",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3030,
      "sku": "QSFP-100G-SR1.2",
      "brand": "Cisco",
      "category": "SFP / Gbic",
      "title": "100GBASE-SR1.2 BiDi QSFP28 Transceiver, LC Duplex, MMF",
      "spec": "100GBASE-SR1.2 BiDi QSFP28 Transceiver, LC Duplex, MMF",
      "tags": [
        "SFP / Gbic",
        "Cisco"
      ],
      "listPriceUSD": 2147.39,
      "priceUSD": 2147.39,
      "stock": 8,
      "active": true,
      "imageUrl": "",
      "ports": "100GBASE-SR1.2 BiDi QSFP28 Transceiver, LC Duplex, MMF",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "plug-zap"
    },
    {
      "id": 3031,
      "sku": "SFP-H10GB-CU1M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "10GBASE-CU SFP+ Cable, 1m",
      "spec": "10GBASE-CU SFP+ Cable, 1m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 126.69,
      "priceUSD": 126.69,
      "stock": 151,
      "active": true,
      "imageUrl": "",
      "ports": "10GBASE-CU SFP+ Cable, 1m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3032,
      "sku": "SFP-H10GB-CU2M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "10GBASE-CU SFP+ Cable, 2m",
      "spec": "10GBASE-CU SFP+ Cable, 2m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 126.69,
      "priceUSD": 126.69,
      "stock": 459,
      "active": true,
      "imageUrl": "",
      "ports": "10GBASE-CU SFP+ Cable, 2m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3033,
      "sku": "SFP-H10GB-CU5M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "10GBASE-CU SFP+ Cable, 5m",
      "spec": "10GBASE-CU SFP+ Cable, 5m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 190.03,
      "priceUSD": 190.03,
      "stock": 298,
      "active": true,
      "imageUrl": "",
      "ports": "10GBASE-CU SFP+ Cable, 5m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3034,
      "sku": "SFP-H10GB-ACU7M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "Active Twinax cable assembly, 7m",
      "spec": "Active Twinax cable assembly, 7m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 456.09,
      "priceUSD": 456.09,
      "stock": 19,
      "active": true,
      "imageUrl": "",
      "ports": "Active Twinax cable assembly, 7m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3035,
      "sku": "SFP-H10GB-ACU10M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "Active Twinax cable assembly, 10m",
      "spec": "Active Twinax cable assembly, 10m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 519.43,
      "priceUSD": 519.43,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "Active Twinax cable assembly, 10m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3036,
      "sku": "SFP-10G-AOC1M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "10GBASE Active Optical SFP+ Cable, 1m",
      "spec": "10GBASE Active Optical SFP+ Cable, 1m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 266.05,
      "priceUSD": 266.05,
      "stock": 15,
      "active": true,
      "imageUrl": "",
      "ports": "10GBASE Active Optical SFP+ Cable, 1m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3037,
      "sku": "SFP-10G-AOC2M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "10GBASE Active Optical SFP+ Cable, 2m",
      "spec": "10GBASE Active Optical SFP+ Cable, 2m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 266.05,
      "priceUSD": 266.05,
      "stock": 16,
      "active": true,
      "imageUrl": "",
      "ports": "10GBASE Active Optical SFP+ Cable, 2m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3038,
      "sku": "SFP-10G-AOC3M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "10GBASE Active Optical SFP+ Cable, 3m",
      "spec": "10GBASE Active Optical SFP+ Cable, 3m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 266.05,
      "priceUSD": 266.05,
      "stock": 111,
      "active": true,
      "imageUrl": "",
      "ports": "10GBASE Active Optical SFP+ Cable, 3m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3039,
      "sku": "SFP-10G-AOC5M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "10GBASE Active Optical SFP+ Cable, 5m",
      "spec": "10GBASE Active Optical SFP+ Cable, 5m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 329.39,
      "priceUSD": 329.39,
      "stock": 73,
      "active": true,
      "imageUrl": "",
      "ports": "10GBASE Active Optical SFP+ Cable, 5m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3040,
      "sku": "SFP-10G-AOC10M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "10GBASE Active Optical SFP+ Cable, 10m",
      "spec": "10GBASE Active Optical SFP+ Cable, 10m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 329.39,
      "priceUSD": 329.39,
      "stock": 4,
      "active": true,
      "imageUrl": "",
      "ports": "10GBASE Active Optical SFP+ Cable, 10m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3041,
      "sku": "SFP-H25G-CU5M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "25GBASE-CU SFP28 Cable, 5m",
      "spec": "25GBASE-CU SFP28 Cable, 5m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 231.78,
      "priceUSD": 231.78,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "25GBASE-CU SFP28 Cable, 5m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3042,
      "sku": "SFP-25G-AOC3M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "25GBASE Active Optical SFP28 Cable, 3m",
      "spec": "25GBASE Active Optical SFP28 Cable, 3m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 532.1,
      "priceUSD": 532.1,
      "stock": 68,
      "active": true,
      "imageUrl": "",
      "ports": "25GBASE Active Optical SFP28 Cable, 3m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3043,
      "sku": "SFP-25G-AOC4M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "25GBASE Active Optical SFP28 Cable, 4m",
      "spec": "25GBASE Active Optical SFP28 Cable, 4m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 658.79,
      "priceUSD": 658.79,
      "stock": 8,
      "active": true,
      "imageUrl": "",
      "ports": "25GBASE Active Optical SFP28 Cable, 4m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3044,
      "sku": "SFP-25G-AOC5M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "25GBASE Active Optical SFP28 Cable, 5m",
      "spec": "25GBASE Active Optical SFP28 Cable, 5m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 658.79,
      "priceUSD": 658.79,
      "stock": 30,
      "active": true,
      "imageUrl": "",
      "ports": "25GBASE Active Optical SFP28 Cable, 5m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3045,
      "sku": "SFP-25G-AOC10M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "25GBASE Active Optical SFP28 Cable, 10m",
      "spec": "25GBASE Active Optical SFP28 Cable, 10m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 658.79,
      "priceUSD": 658.79,
      "stock": 5,
      "active": true,
      "imageUrl": "",
      "ports": "25GBASE Active Optical SFP28 Cable, 10m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3046,
      "sku": "QSFP-4SFP10G-CU1M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "QSFP to 4xSFP10G Passive Copper Splitter Cable, 1m",
      "spec": "QSFP to 4xSFP10G Passive Copper Splitter Cable, 1m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 570.1,
      "priceUSD": 570.1,
      "stock": 8,
      "active": true,
      "imageUrl": "",
      "ports": "QSFP to 4xSFP10G Passive Copper Splitter Cable, 1m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3047,
      "sku": "QSFP-4SFP10G-CU2M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "QSFP to 4xSFP10G Passive Copper Splitter Cable, 2m",
      "spec": "QSFP to 4xSFP10G Passive Copper Splitter Cable, 2m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 570.1,
      "priceUSD": 570.1,
      "stock": 6,
      "active": true,
      "imageUrl": "",
      "ports": "QSFP to 4xSFP10G Passive Copper Splitter Cable, 2m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3048,
      "sku": "QSFP-4SFP10G-CU3M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "QSFP to 4xSFP10G Passive Copper Splitter Cable, 3m",
      "spec": "QSFP to 4xSFP10G Passive Copper Splitter Cable, 3m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 570.1,
      "priceUSD": 570.1,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "QSFP to 4xSFP10G Passive Copper Splitter Cable, 3m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3049,
      "sku": "QSFP-4SFP10G-CU5M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "QSFP to 4xSFP10G Passive Copper Splitter Cable, 5m",
      "spec": "QSFP to 4xSFP10G Passive Copper Splitter Cable, 5m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 855.17,
      "priceUSD": 855.17,
      "stock": 16,
      "active": true,
      "imageUrl": "",
      "ports": "QSFP to 4xSFP10G Passive Copper Splitter Cable, 5m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3050,
      "sku": "QSFP-4X10G-AC7M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "QSFP to 4xSFP10G Active Copper Splitter Cable, 7m",
      "spec": "QSFP to 4xSFP10G Active Copper Splitter Cable, 7m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 1583.63,
      "priceUSD": 1583.63,
      "stock": 8,
      "active": true,
      "imageUrl": "",
      "ports": "QSFP to 4xSFP10G Active Copper Splitter Cable, 7m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3051,
      "sku": "QSFP-4X10G-AOC7M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE Active Optical QSFP to 4SFP Breakout Cable, 7m",
      "spec": "40GBASE Active Optical QSFP to 4SFP Breakout Cable, 7m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 1583.63,
      "priceUSD": 1583.63,
      "stock": 7,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE Active Optical QSFP to 4SFP Breakout Cable, 7m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3052,
      "sku": "QSFP-4X10G-AOC10M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE Active Optical QSFP to 4SFP Breakout Cable, 10m",
      "spec": "40GBASE Active Optical QSFP to 4SFP Breakout Cable, 10m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 1583.63,
      "priceUSD": 1583.63,
      "stock": 5,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE Active Optical QSFP to 4SFP Breakout Cable, 10m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3053,
      "sku": "QSFP-4SFP25G-CU5M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "100GBASE QSFP to 4xSFP25G Passive Copper Splitter Cable, 5m",
      "spec": "100GBASE QSFP to 4xSFP25G Passive Copper Splitter Cable, 5m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 886.83,
      "priceUSD": 886.83,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "100GBASE QSFP to 4xSFP25G Passive Copper Splitter Cable, 5m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3054,
      "sku": "QSFP-H40G-CU0-5M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE-CR4 Passive Copper Cable, 0.5m",
      "spec": "40GBASE-CR4 Passive Copper Cable, 0.5m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 316.72,
      "priceUSD": 316.72,
      "stock": 8,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE-CR4 Passive Copper Cable, 0.5m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3055,
      "sku": "QSFP-H40G-CU1M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE-CR4 Passive Copper Cable, 1m",
      "spec": "40GBASE-CR4 Passive Copper Cable, 1m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 316.72,
      "priceUSD": 316.72,
      "stock": 6,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE-CR4 Passive Copper Cable, 1m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3056,
      "sku": "QSFP-H40G-CU2M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE-CR4 Passive Copper Cable, 2m",
      "spec": "40GBASE-CR4 Passive Copper Cable, 2m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 316.72,
      "priceUSD": 316.72,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE-CR4 Passive Copper Cable, 2m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3057,
      "sku": "QSFP-H40G-CU3M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE-CR4 Passive Copper Cable, 3m",
      "spec": "40GBASE-CR4 Passive Copper Cable, 3m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 316.72,
      "priceUSD": 316.72,
      "stock": 44,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE-CR4 Passive Copper Cable, 3m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3058,
      "sku": "QSFP-H40G-CU5M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE-CR4 Passive Copper Cable, 5m",
      "spec": "40GBASE-CR4 Passive Copper Cable, 5m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 475.1,
      "priceUSD": 475.1,
      "stock": 65,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE-CR4 Passive Copper Cable, 5m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3059,
      "sku": "QSFP-H40G-ACU7M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE-CR4 Active Copper Cable, 7m",
      "spec": "40GBASE-CR4 Active Copper Cable, 7m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 1393.6,
      "priceUSD": 1393.6,
      "stock": 1,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE-CR4 Active Copper Cable, 7m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3060,
      "sku": "QSFP-H40G-ACU10M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE-CR4 Active Copper Cable, 10m",
      "spec": "40GBASE-CR4 Active Copper Cable, 10m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 1583.63,
      "priceUSD": 1583.63,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE-CR4 Active Copper Cable, 10m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3061,
      "sku": "QSFP-H40G-AOC1M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE Active Optical Cable, 1m",
      "spec": "40GBASE Active Optical Cable, 1m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 1076.88,
      "priceUSD": 1076.88,
      "stock": 15,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE Active Optical Cable, 1m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3062,
      "sku": "QSFP-H40G-AOC2M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE Active Optical Cable, 2m",
      "spec": "40GBASE Active Optical Cable, 2m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 1076.88,
      "priceUSD": 1076.88,
      "stock": 8,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE Active Optical Cable, 2m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3063,
      "sku": "QSFP-H40G-AOC3M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE Active Optical Cable, 3m",
      "spec": "40GBASE Active Optical Cable, 3m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 1076.88,
      "priceUSD": 1076.88,
      "stock": 79,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE Active Optical Cable, 3m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3064,
      "sku": "QSFP-H40G-AOC5M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE Active Optical Cable, 5m",
      "spec": "40GBASE Active Optical Cable, 5m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 1266.91,
      "priceUSD": 1266.91,
      "stock": 19,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE Active Optical Cable, 5m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3065,
      "sku": "QSFP-H40G-AOC7M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE Active Optical Cable, 7m",
      "spec": "40GBASE Active Optical Cable, 7m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 1266.91,
      "priceUSD": 1266.91,
      "stock": 10,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE Active Optical Cable, 7m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3066,
      "sku": "QSFP-H40G-AOC10M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE Active Optical Cable, 10m",
      "spec": "40GBASE Active Optical Cable, 10m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 1266.91,
      "priceUSD": 1266.91,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE Active Optical Cable, 10m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3067,
      "sku": "QSFP-H40G-AOC20M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE Active Optical Cable, 20m",
      "spec": "40GBASE Active Optical Cable, 20m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 1773.68,
      "priceUSD": 1773.68,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE Active Optical Cable, 20m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3068,
      "sku": "QSFP-H40G-AOC25M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "40GBASE Active Optical Cable, 25m",
      "spec": "40GBASE Active Optical Cable, 25m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 1773.68,
      "priceUSD": 1773.68,
      "stock": 2,
      "active": true,
      "imageUrl": "",
      "ports": "40GBASE Active Optical Cable, 25m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3069,
      "sku": "QSFP-100G-CU1M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "100GBASE-CR4 Passive Copper Cable, 1m",
      "spec": "100GBASE-CR4 Passive Copper Cable, 1m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 411.76,
      "priceUSD": 411.76,
      "stock": 7,
      "active": true,
      "imageUrl": "",
      "ports": "100GBASE-CR4 Passive Copper Cable, 1m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3070,
      "sku": "QSFP-100G-CU3M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "100GBASE-CR4 Passive Copper Cable, 3m",
      "spec": "100GBASE-CR4 Passive Copper Cable, 3m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 411.76,
      "priceUSD": 411.76,
      "stock": 4,
      "active": true,
      "imageUrl": "",
      "ports": "100GBASE-CR4 Passive Copper Cable, 3m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3071,
      "sku": "QSFP-100G-AOC10M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "100GBASE QSFP Active Optical Cable, 10m",
      "spec": "100GBASE QSFP Active Optical Cable, 10m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 2780.87,
      "priceUSD": 2780.87,
      "stock": 12,
      "active": true,
      "imageUrl": "",
      "ports": "100GBASE QSFP Active Optical Cable, 10m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
    },
    {
      "id": 3072,
      "sku": "QSFP-100G-AOC15M=",
      "brand": "Cisco",
      "category": "DAC Kablolar",
      "title": "100GBASE QSFP Active Optical Cable, 15m",
      "spec": "100GBASE QSFP Active Optical Cable, 15m",
      "tags": [
        "DAC Kablolar",
        "Cisco"
      ],
      "listPriceUSD": 3034.24,
      "priceUSD": 3034.24,
      "stock": 17,
      "active": true,
      "imageUrl": "",
      "ports": "100GBASE QSFP Active Optical Cable, 15m",
      "throughput": "Kurumsal Hat Hızı",
      "power": "Standart Besleme",
      "compatible": "Cisco Orijinal Donanım & Aksesuar",
      "configOptions": [],
      "icon": "cable"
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
