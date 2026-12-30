'use strict';
window.MS_CASES = (function(){
  const RAR = [
    { k:'gray',   n:'Ширпотреб',    c:'#9aa6b8', p:70   },
    { k:'blue',   n:'Армейское',    c:'#4b8bff', p:20   },
    { k:'purple', n:'Запрещённое',  c:'#a35bff', p:6.5  },
    { k:'pink',   n:'Засекреченное',c:'#ff3fd0', p:2.6  },
    { k:'red',    n:'Тайное',       c:'#ff3b3b', p:0.64 },
    { k:'gold',   n:'Редкий нож',   c:'#ffd24a', p:0.26 }
  ];
  const WEAR = [
    { k:'FN', n:'Прямо с завода',     m:1,   p:10 },
    { k:'MW', n:'Немного поношенное', m:.78, p:22 },
    { k:'FT', n:'После полевых',      m:.55, p:38 },
    { k:'WW', n:'Поношенное',         m:.38, p:17 },
    { k:'BS', n:'Закалённое в боях',  m:.27, p:13 }
  ];
  const ST_CHANCE = 0.1, ST_MULT = 1.5;

  const MODELS = {
    glock:'Glock-18', usp:'USP-S', p250:'P250', deagle:'Desert Eagle', fiveseven:'Five-SeveN', makarov:'Пистолет Макарова',
    mp9:'MP9', mac10:'MAC-10', ump45:'UMP-45', p90:'P90', nova:'Nova',
    ak47:'AKR', m4a1s:'M4A1-S', galil:'Galil AR', famas:'FAMAS',
    awp:'AWM', ssg08:'Скаут',
    karambit:'Керамбит', butterfly:'Нож-бабочка', m9:'Штык-нож M9', bowie:'Нож Боуи', daggers:'Тычковые ножи', navaja:'Наваха', skeleton:'Скелетный нож', fairbairn:'Фэрберна — Сайкса', kris:'Крис', kabar:'KA-BAR',
    sport:'Спортивные перчатки', hydra:'Перчатки «Гидра»', driver:'Водительские перчатки', moto:'Мотоциклетные перчатки'
  };
  const GLOVE_TYPES = ['sport', 'hydra', 'driver', 'moto'];

  // Map every case model to an equippable Mark Strike weapon id
  const WEAPON_MAP = {
    glock:'glock', usp:'usp', p250:'usp', deagle:'deagle', fiveseven:'fiveseven', makarov:'makarov',
    mp9:'mp9', mac10:'mac10', ump45:'mp5', p90:'p90', nova:'nova',
    ak47:'ak47', m4a1s:'m4a1s', galil:'ak47', famas:'famas',
    awp:'awp', ssg08:'ssg08',
    karambit:'karambit', butterfly:'butterfly', m9:'bayonet', bowie:'bayonet', daggers:'pushdaggers', navaja:'navaja', skeleton:'skeleton', fairbairn:'fairbairn', kris:'kris', kabar:'kabar',
    sport:'gloves', hydra:'gloves', driver:'gloves', moto:'gloves'
  };

  const CASES = [
    { id:'sklad', name:'Кейс Склад', color:'#ffb02e', k:2.3, items:{
      gray:[['p250','Окалина','camo','#6b5a3a','#8a7448','#3d3322',12],['mp9','Бетон','camo','#7b8794','#5c6672','#99a3ad',10],['nova','Пыльный склад','stripes','#8c8f7a','#6f735f','#aeb394',9]],
      blue:[['fiveseven','Сигнал','stripes','#ff9f1c','#2b2b2b','#ffd166',40],['ssg08','Тёмный ангар','camo','#31405a','#4a5c80','#1e2840',45],['galil','Ящик','hex','#3b6ea8','#8cc1ff','#1d3b66',38]],
      purple:[['ump45','Погрузчик','stripes','#ffcc00','#151515','#ffffff',170],['famas','Контейнер','waves','#7c3aed','#c4a6ff','#3c1a8a',210],['p90','Склад-17','grad','#6d28d9','#e879f9','#2e1065',190]],
      pink:[['m4a1s','Жёлтый сигнал','flame','#ffb02e','#ff5a00','#fff1a8',800],['deagle','Аварийный','scales','#d946ef','#ff7bd0','#4a0d4f',650]],
      red:[['awp','Лавовый поток','flame','#ff2a2a','#7a0000','#ffb02e',3200],['ak47','Красный код','neon','#200000','#ff3b3b','#ff9b9b',2600]],
      gold:[['karambit','Закатный перелив','fade','#ffb02e','#ff2a6d','#7a2cff',14000],['bowie','Золотая лихорадка','grad','#ffe27a','#ffb02e','#a05a00',9000],['butterfly','Мастерская','stripes','#2b2b2b','#ffb02e','#fff1a8',11000]]
    }},
    { id:'neon', name:'Кейс Неон', color:'#00f0ff', k:2.5, items:{
      gray:[['glock','Синяя дымка','waves','#1d4ed8','#60a5fa','#0b1b4d',25],['mac10','Электрон','stripes','#0ea5e9','#082f49','#7dd3fc',22],['nova','Полутон','dots','#334155','#64748b','#94a3b8',20]],
      blue:[['ssg08','Ледяной импульс','grad','#22d3ee','#1e40af','#a5f3fc',110],['mp9','Микросхема','neon','#0b1220','#00f0ff','#3b82f6',100],['p250','Кибер-сота','hex','#0891b2','#67e8f9','#164e63',95]],
      purple:[['famas','Лиловый импульс','waves','#7c3aed','#00f0ff','#1e1b4b',420],['p90','Лазерная сетка','hex','#4c1d95','#c084fc','#00f0ff',380],['usp','Фиолетовый заряд','neon','#1a0b2e','#a35bff','#00f0ff',400]],
        pink:[['awp','Фиолетовая дымка','grad','#f0abfc','#7c3aed','#00f0ff',1900],['m4a1s','Розовый неон','neon','#2a0a3a','#ff00e6','#00f0ff',1700]],
      red:[['ak47','Неоновая волна','waves','#1e1b4b','#ff0055','#00f0ff',7500],['m4a1s','Алый контур','neon','#12000a','#ff3b3b','#00f0ff',6500]],
      gold:[['butterfly','Неоновый блик','neon','#06101a','#00f0ff','#ff00e6',30000],['karambit','Лазурный перелив','fade','#00f0ff','#7c3aed','#ff00e6',36000],['daggers','Огни мегаполиса','shards','#0b1030','#7c3aed','#00f0ff',26000]]
    }},
    { id:'typhoon', name:'Кейс Тайфун', color:'#4de1c1', k:3.0, items:{
      gray:[['p250','Морской туман','waves','#3b6e73','#6fb3b8','#1d3b3f',45],['ump45','Штормовое небо','camo','#4b5563','#6b7280','#374151',40],['nova','Дождь','stripes','#5f7f8c','#3c5560','#9fc3d0',38]],
      blue:[['galil','Воронка','waves','#0f766e','#5eead4','#134e4a',150],['ssg08','Бирюзовый штиль','grad','#14b8a6','#0f4c5c','#99f6e4',170],['fiveseven','Прибой','scales','#0e7490','#67e8f9','#083344',140]],
      purple:[['mp9','Грозовой фронт','neon','#111827','#fde047','#60a5fa',650],['famas','Око бури','waves','#6d28d9','#4de1c1','#1e1b4b',720],['usp','Ураганный ветер','shards','#0ea5e9','#e0f2fe','#075985',680]],
      pink:[['ak47','Тайфун','waves','#db2777','#4de1c1','#500724',3200],['deagle','Разряд','neon','#1f1235','#fde047','#f472b6',2800]],
        red:[['awp','Эпицентр','flame','#ef4444','#7f1d1d','#fde68a',12000],['m4a1s','Красный циклон','waves','#dc2626','#fb7185','#450a0a',10500]],
      gold:[['karambit','Шторм','grad','#4de1c1','#1e3a8a','#fde047',55000],['m9','Грозовой','neon','#0b1220','#60a5fa','#fde047',42000],['daggers','Белая вспышка','fade','#ffffff','#4de1c1','#1d4ed8',48000]]
    }},
    { id:'bastion', name:'Кейс Бастион', color:'#ff4d6d', k:3.1, items:{
      gray:[['glock','Серый металл','grad','#6b7280','#374151','#9ca3af',80],['galil','Броня','hex','#4b5563','#9ca3af','#1f2937',70],['nova','Окоп','camo','#4d5a3a','#6b7a4f','#2b3320',65]],
      blue:[['ssg08','Хаки','camo','#556b2f','#8a9a5b','#2f3b1a',280],['famas','Бастион','hex','#1d4ed8','#93c5fd','#1e3a8a',300],['p250','Красный сигнал','stripes','#be123c','#111111','#fda4af',260]],
        purple:[['m4a1s','Кровавая броня','scales','#9f1239','#fb7185','#4c0519',1200],['mac10','Чёрный щит','hex','#111827','#a855f7','#6d28d9',1100],['p90','Осада','stripes','#7c3aed','#1e1b4b','#ddd6fe',1300]],
      pink:[['ak47','Алый штурм','flame','#e11d48','#4c0519','#fda4af',5200],['awp','Пурпурный бастион','shards','#c026d3','#4a044e','#f0abfc',5800]],
      red:[['m4a1s','Золотой гарнизон','hex','#dc2626','#fbbf24','#450a0a',22000],['usp','Алая полоса','stripes','#ef4444','#111111','#fca5a5',18000]],
      gold:[['bowie','Багровый закат','fade','#ff4d6d','#ffb02e','#7a2cff',90000],['m9','Алая вуаль','grad','#ff4d6d','#7f1d1d','#ffd1dc',105000],['butterfly','Цитадель','hex','#450a0a','#ff4d6d','#fbbf24',80000]]
    }},
    { id:'ghost', name:'Кейс Призрак', color:'#b388ff', k:3.25, items:{
      gray:[['fiveseven','Дымка','waves','#6b6f85','#a0a4bd','#3a3d52',150],['ump45','Пепел','dots','#4b4f63','#8a8fa8','#2a2d3d',140],['ssg08','Сажа','grad','#3a3d52','#14151f','#8a8fa8',135]],
      blue:[['nova','Лиловый осколок','shards','#5b4bb7','#b3a7ff','#2a1f6b',520],['galil','Привидение','waves','#4338ca','#a5b4fc','#1e1b4b',560],['glock','Эктоплазма','neon','#0f0a24','#7cffd4','#b388ff',500]],
      purple:[['p90','Полтергейст','neon','#1a0b2e','#b388ff','#ff7bd0',2300],['famas','Лунный свет','grad','#c4b5fd','#5b21b6','#f5f3ff',2500],['mp9','Склеп','hex','#1e1b4b','#8b5cf6','#c4b5fd',2200]],
        pink:[['m4a1s','Призрачный огонь','flame','#8b5cf6','#3b0764','#e9d5ff',10500],['deagle','Дух','scales','#d946ef','#701a75','#f5d0fe',9000]],
      red:[['awp','Мрак','neon','#0b0014','#ff3b3b','#b388ff',42000],['ak47','Багровая тьма','flame','#7f1d1d','#000000','#ef4444',38000]],
      gold:[['karambit','Эфир','fade','#b388ff','#00f0ff','#ffffff',180000],['daggers','Предрассветный','neon','#0b0014','#b388ff','#ff00e6',160000],['butterfly','Белая лилия','grad','#ffffff','#b388ff','#4c1d95',200000]]
    }},
    { id:'blade', name:'Ножевой кейс «Клинок»', color:'#ffd24a', k:0.6, openPrice:2000, items:{
      gold:[['m9','Окалина','camo','#7c4a1d','#b45f2a','#3d2410',4500,18],['bowie','Хаки','camo','#556b2f','#8a9a5b','#2f3b1a',5500,16],['daggers','Северное сияние','grad','#0b1d3a','#38bdf8','#e0f2fe',7500,14],['karambit','Малахит','scales','#065f46','#34d399','#022c22',9500,12],['butterfly','Жар печи','flame','#ff3b00','#7a0000','#ffd24a',12000,10],['bowie','Золотой песок','stripes','#d4a017','#7a5a00','#fff1a8',16000,9],['karambit','Кибер','neon','#04101a','#00f0ff','#ff00e6',24000,8],['butterfly','Фиолетовый кварц','shards','#4c1d95','#a855f7','#f5d0fe',36000,7],['m9','Звёздная пыль','fade','#0b0b2e','#a35bff','#ffd24a',60000,6],['navaja','Градиент','fade','#ff4d6d','#ffb02e','#7a2cff',12000,8],['navaja','Кровавая паутина','hex','#3b0a0a','#c81e1e','#f3c1c1',14000,7],['navaja','Мраморный градиент','grad','#f8fafc','#94a3b8','#334155',16000,6],['navaja','Воронение','grad','#0b1220','#334155','#94a3b8',11000,8],['navaja','Дамасская сталь','waves','#1f2937','#e2e8f0','#64748b',18000,6],['skeleton','Воронение','grad','#111827','#374151','#9ca3af',13000,7],['skeleton','Кровавая паутина','hex','#3b0a0a','#dc2626','#fecaca',15000,6],['skeleton','Ночной камуфляж','camo','#1f2937','#4b5563','#111827',12000,7],['skeleton','Дамасская сталь','waves','#1e293b','#e5e7eb','#64748b',17000,6],['fairbairn','Полированная сталь','grad','#f8fafc','#cbd5e1','#64748b',14000,7],['fairbairn','Градиент','fade','#38bdf8','#7c3aed','#f472b6',16000,6],['fairbairn','Воронение','grad','#0f172a','#334155','#94a3b8',12500,7],['fairbairn','Мраморный градиент','grad','#f1f5f9','#94a3b8','#1e293b',15500,6],['kris','Пламя','flame','#ff3b00','#7a0000','#ffd24a',15000,6],['kris','Изумруд','scales','#064e3b','#34d399','#022c22',14500,6],['kris','Градиент','fade','#f59e0b','#ef4444','#7c3aed',16500,6],['kris','Дамасская сталь','waves','#1f2937','#e2e8f0','#64748b',18000,5],['kabar','Полевая кожа','camo','#5c4030','#8a6a45','#2f2418',12000,7],['kabar','Воронение','grad','#111827','#374151','#9ca3af',13500,7],['kabar','Кровавая паутина','hex','#3b0a0a','#b91c1c','#fecaca',15500,6],['kabar','Золотой песок','stripes','#d4a017','#7a5a00','#fff1a8',17500,5]]
    }},
    { id:'gloves', name:'Кейс Перчаток', color:'#f472b6', k:1.0, openPrice:2000, items:{
      red:[
        ['sport','Omega','mesh','#1e3a8a','#93c5fd','#0f172a',3200,16],['moto','Polygon','carbon','#111827','#e5e7eb','#38bdf8',3400,15],['hydra','Mangrove','tactical','#14532d','#86efac','#052e16',3600,14],['driver','Crimson Weave','weave','#7f1d1d','#fecaca','#450a0a',3800,14],
        ['sport','Hedge Maze','mesh','#14532d','#4ade80','#052e16',6200,12],['hydra','Rattler','tactical','#78350f','#fbbf24','#1c1917',6400,12],['driver','Snow Leopard','leopard','#e5e7eb','#111827','#9ca3af',6800,11],['moto','Spearmint','carbon','#064e3b','#6ee7b7','#ecfdf5',6600,11],
        ['sport','Superconductor','mesh','#0f172a','#22d3ee','#a855f7',9800,9],['hydra','Case Hardened','tactical','#1d4ed8','#f59e0b','#7c3aed',10400,8],['driver','Imperial Plaid','plaid','#1e3a8a','#f8fafc','#b91c1c',10200,8],['moto','Boom!','carbon','#facc15','#111827','#ef4444',10800,8],
        ['sport','Pandora\'s Box','mesh','#4c1d95','#f0abfc','#22d3ee',15600,6],['hydra','Emerald','tactical','#064e3b','#34d399','#a7f3d0',16200,6],['driver','King Snake','snake','#f8fafc','#111827','#f59e0b',16800,5],['moto','Blood Pressure','carbon','#7f1d1d','#fca5a5','#111827',15400,6]
      ],
      gold:[
        ['sport','Vice','mesh','#db2777','#22d3ee','#f8fafc',24800,4],
        ['sport','Vortex','mesh','#101c38','#20d7ff','#f4f7ff',18500,3],
        ['driver','Night Shift','plaid','#111720','#c7a46a','#070a0f',16800,3],
        ['moto','Titanium Circuit','carbon','#121923','#f97316','#dbe5ef',21000,2],
        ['hydra','Бронзовый хребет','spine','#103431','#c89046','#472b17',28500,2]
      ]
    }}
  ];

  // Ruble prices: common 1–12 ₽, mid 25–520 ₽, epic/covert 550–4500 ₽, knives 6500–20000 ₽
  const SKIN_PRICES = {0:1,1:1,2:1,16:2,17:2,18:2,32:4,33:4,34:3,48:8,49:7,50:6,64:12,65:11,66:10,3:25,5:25,4:30,21:40,20:45,19:50,37:70,35:80,36:90,53:120,51:135,52:150,69:220,67:240,68:260,6:180,8:200,7:230,23:270,24:290,22:310,38:330,40:340,39:350,55:380,54:400,56:430,72:460,70:490,71:520,10:550,9:650,26:800,25:950,42:1200,41:1450,57:1900,58:2200,74:2700,73:3100,12:1500,11:1900,28:2500,27:2900,44:3400,43:3800,60:4100,59:4300,76:4400,75:4500,80:6500,81:6900,82:7500,83:8200,14:9500,84:10200,15:10800,85:11400,13:12000,31:12700,88:13300,29:14000,86:14700,30:15400,45:15700,63:16100,46:16800,47:17500,61:18100,62:18800,78:19300,77:19700,87:18500,79:20000,89:7800,90:8600,91:9400,92:7200,93:10800,94:7600,95:8800,96:7400,97:10200,98:8200,99:9600,100:7800,101:9100,102:9000,103:8700,104:9900,105:11000,106:7300,107:8100,108:9300,109:10600};
  const SKINS = [];
  CASES.forEach((cs, ci) => {
    cs.list = [];
    cs.byR = RAR.map(() => []);
    RAR.forEach((r, ri) => (cs.items[r.k] || []).forEach(d => {
      const glove = GLOVE_TYPES.includes(d[0]);
      const sk = {
        id: SKINS.length, ci, ri,
        t: d[0], w: MODELS[d[0]] || d[0], s: d[1], pat: d[2],
        col: [d[3], d[4], d[5]],
        base: Math.max(1, Math.round(d[6] * cs.k)),
        wt: d[7] || 1,
        mapWp: WEAPON_MAP[d[0]] || 'ak47',
        glove: glove,
        cat: glove ? d[0] : null
      };
      sk.price = glove ? Math.max(1, sk.base) : (SKIN_PRICES[sk.id] || 1);
      sk.name = sk.w + ' | ' + sk.s;
      SKINS.push(sk);
      cs.list.push(sk);
      cs.byR[ri].push(sk);
    }));
  });

  // Add the new pistol after the legacy catalog is built so existing numeric skin IDs stay unchanged.
  const MAKAROV_SKINS = [
    { ci:'sklad',  ri:'gray',   s:'Пыльный склад',    pat:'camo',  col:['#303841','#8c7451','#161c22'], base:12,   price:25 },
    { ci:'neon',   ri:'blue',   s:'Синий импульс',    pat:'neon',  col:['#071a35','#11b8e8','#82eaff'], base:60,   price:180 },
    { ci:'typhoon',ri:'purple', s:'Бирюзовый вихрь',  pat:'waves', col:['#063a43','#1bd1bd','#b6fff2'], base:420,  price:1250 },
    { ci:'bastion',ri:'red',    s:'Красный призрак',  pat:'flame', col:['#27080d','#ef3340','#ffd166'], base:2200, price:8800 }
  ];
  MAKAROV_SKINS.forEach(d => {
    const ci = CASES.findIndex(cs => cs.id === d.ci);
    const cs = CASES[ci];
    const ri = RAR.findIndex(r => r.k === d.ri);
    if (!cs || ri < 0) return;
    const sk = {
      id: SKINS.length, ci, ri, t:'makarov', w:MODELS.makarov, s:d.s, pat:d.pat,
      col:d.col, base:d.base, wt:1, mapWp:'makarov', glove:false, cat:null,
      price:d.price
    };
    sk.name = sk.w + ' | ' + sk.s;
    SKINS.push(sk);
    cs.list.push(sk);
    cs.byR[ri].push(sk);
  });

  function rollCase(cs) {
    const weights = RAR.map((r, i) => cs.byR[i].length ? r.p : 0);
    const total = weights.reduce((a, b) => a + b, 0);
    let x = Math.random() * total, ri = 0;
    for (let i = 0; i < weights.length; i++) {
      x -= weights[i];
      if (x <= 0) { ri = i; break; }
    }
    const pool = cs.byR[ri];
    const wsum = pool.reduce((a, s) => a + s.wt, 0);
    let y = Math.random() * wsum, sk = pool[0];
    for (const s of pool) { y -= s.wt; if (y <= 0) { sk = s; break; } }

    let ww = Math.random() * 100, wi = 2;
    for (let i = 0; i < WEAR.length; i++) { ww -= WEAR[i].p; if (ww <= 0) { wi = i; break; } }
    const st = sk.glove ? 0 : (Math.random() < ST_CHANCE ? 1 : 0);
    return { s: sk.id, w: wi, t: st, uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) };
  }

  function drawSkinIcon(canvas, sk) {
    if (window.MS_ART) { window.MS_ART.drawSkinIcon(canvas, sk, RAR[sk.ri] ? RAR[sk.ri].c : '#4b8bff'); return; }
    const g = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    g.clearRect(0, 0, W, H);
    const rc = RAR[sk.ri].c;
    const bg = g.createRadialGradient(W*0.5, H*0.55, 6, W*0.5, H*0.5, W*0.65);
    bg.addColorStop(0, rc + '44');
    bg.addColorStop(1, '#0b1024');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Paint weapon silhouette with skin gradient
    g.save();
    g.translate(W * 0.5, H * 0.52);
    const grd = g.createLinearGradient(-W*0.4, -H*0.2, W*0.4, H*0.2);
    grd.addColorStop(0, sk.col[0]);
    grd.addColorStop(0.55, sk.col[1]);
    grd.addColorStop(1, sk.col[2]);

    const isGlove = isGloveSkin(sk);
    const isKnife = ['karambit','butterfly','m9','bowie','daggers','navaja','skeleton','fairbairn','kris','kabar'].includes(sk.t);
    const isPistol = ['glock','usp','p250','deagle','fiveseven','makarov'].includes(sk.t);
    const isSniper = ['awp','ssg08'].includes(sk.t);

    g.fillStyle = grd;
    g.strokeStyle = 'rgba(255,255,255,0.45)';
    g.lineWidth = 1.6;
    g.beginPath();
    if (isGlove) {
      g.moveTo(-W*0.18, H*0.22);
      g.quadraticCurveTo(-W*0.28, -H*0.02, -W*0.16, -H*0.18);
      g.lineTo(-W*0.08, -H*0.28);
      g.lineTo(-W*0.02, -H*0.16);
      g.lineTo(W*0.04, -H*0.30);
      g.lineTo(W*0.10, -H*0.16);
      g.lineTo(W*0.16, -H*0.26);
      g.lineTo(W*0.20, -H*0.10);
      g.quadraticCurveTo(W*0.28, H*0.08, W*0.16, H*0.24);
      g.closePath();
    } else if (isKnife) {
      g.moveTo(-W*0.32, H*0.08);
      g.quadraticCurveTo(-W*0.05, -H*0.22, W*0.36, -H*0.10);
      g.quadraticCurveTo(W*0.12, H*0.16, -W*0.12, H*0.16);
      g.lineTo(-W*0.30, H*0.22);
      g.closePath();
    } else if (isPistol) {
      g.moveTo(-W*0.26, -H*0.14);
      g.lineTo(W*0.28, -H*0.14);
      g.lineTo(W*0.28, H*0.02);
      g.lineTo(-W*0.04, H*0.02);
      g.lineTo(-W*0.14, H*0.28);
      g.lineTo(-W*0.28, H*0.26);
      g.lineTo(-W*0.20, H*0.02);
      g.lineTo(-W*0.26, H*0.02);
      g.closePath();
    } else if (isSniper) {
      g.moveTo(-W*0.42, -H*0.06);
      g.lineTo(W*0.44, -H*0.06);
      g.lineTo(W*0.44, H*0.01);
      g.lineTo(W*0.08, H*0.01);
      g.lineTo(W*0.04, H*0.14);
      g.lineTo(-W*0.12, H*0.14);
      g.lineTo(-W*0.20, H*0.06);
      g.lineTo(-W*0.42, H*0.14);
      g.closePath();
      // Scope
      g.rect(-W*0.14, -H*0.18, W*0.26, H*0.08);
    } else {
      // Rifle / SMG / Shotgun
      g.moveTo(-W*0.40, -H*0.10);
      g.lineTo(W*0.40, -H*0.06);
      g.lineTo(W*0.40, H*0.03);
      g.lineTo(W*0.14, H*0.04);
      g.lineTo(W*0.10, H*0.26);
      g.lineTo(-W*0.01, H*0.24);
      g.lineTo(W*0.01, H*0.05);
      g.lineTo(-W*0.14, H*0.05);
      g.lineTo(-W*0.20, H*0.22);
      g.lineTo(-W*0.29, H*0.20);
      g.lineTo(-W*0.24, H*0.05);
      g.lineTo(-W*0.40, H*0.12);
      g.closePath();
    }
    g.fill();
    g.stroke();
    g.restore();

    // Bottom rarity bar
    g.fillStyle = rc;
    g.fillRect(0, H - 4, W, 4);
  }

  // Unified save helpers (migrates mg_cases_v1 seamlessly)
  function migrateCasesIntoSave(SV) {
    if (!Array.isArray(SV.inv)) SV.inv = [];
    if (!SV.eqSkins || typeof SV.eqSkins !== 'object') SV.eqSkins = {};
    if (typeof SV.freeCaseUsed !== 'boolean') SV.freeCaseUsed = false;
    if (typeof SV.paidCredits !== 'number') SV.paidCredits = 0;
    if (typeof SV.casesOpened !== 'number') SV.casesOpened = 0;
    if (SV.eqGlove !== null && typeof SV.eqGlove !== 'number') SV.eqGlove = null;
    if (typeof SV.eqGlove === 'number' && !(SKINS[SV.eqGlove] && SKINS[SV.eqGlove].glove)) SV.eqGlove = null;

    if (!SV._casesMigrated) {
      try {
        const old = JSON.parse(localStorage.getItem('mg_cases_v1') || 'null');
        if (old && Array.isArray(old.inv)) {
          for (const it of old.inv) {
            if (it && typeof it.s === 'number' && SKINS[it.s]) {
              SV.inv.push({
                s: it.s,
                w: typeof it.w === 'number' ? it.w : 2,
                t: it.t ? 1 : 0,
                uid: 'mig_' + Math.random().toString(36).slice(2, 8)
              });
            }
          }
        }
      } catch (e) {}
      SV._casesMigrated = true;
    }
  }

  function isGloveSkin(sk) { return Boolean(sk && (sk.glove || GLOVE_TYPES.includes(sk.t))); }

  return { RAR, WEAR, MODELS, SKIN_PRICES, WEAPON_MAP, CASES, SKINS, GLOVE_TYPES, rollCase, drawSkinIcon, migrateCasesIntoSave, isGloveSkin };
})();
