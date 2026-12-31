'use strict';
(function(){
  const $ = id => document.getElementById(id);
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ================= WEAPONS (real names only) ================= */
  const WP = {
    // Пистолеты (slot 1)
    usp:        { id:'usp',        n:'USP-S',        slot:1, cls:'pistol',  cat:'pistol', price:200,  tag:'Глушитель · высокая точность', dmg:30, hs:3.4, rate:0.17, mag:12,  res:36,  rel:1.8, spr:0.008, auto:false, pel:1, rec:0.022, zoom:62, sil:true,  mv:1.00 },
    glock:      { id:'glock',      n:'Glock-18',     slot:1, cls:'pistol',  cat:'pistol', price:200,  tag:'Высокий темп · 20 патронов',   dmg:24, hs:3.4, rate:0.14, mag:20,  res:80,  rel:1.8, spr:0.011, auto:false, pel:1, rec:0.018, zoom:62, sil:false, mv:1.00 },
    fiveseven:  { id:'fiveseven',  n:'Five-SeveN',   slot:1, cls:'pistol',  cat:'pistol', price:500,  tag:'Бронебойный · большой запас',  dmg:33, hs:3.5, rate:0.15, mag:20,  res:100, rel:1.9, spr:0.009, auto:false, pel:1, rec:0.024, zoom:62, sil:false, mv:1.00 },
    makarov:    { id:'makarov',    n:'Пистолет Макарова', slot:1, cls:'pistol', cat:'pistol', price:500, tag:'Компактный · магазин на 8 патронов', dmg:28, hs:3.3, rate:0.20, mag:8, res:40, rel:1.8, spr:0.010, auto:false, pel:1, rec:0.028, zoom:62, sil:false, mv:1.00 },
    deagle:     { id:'deagle',     n:'Desert Eagle', slot:1, cls:'pistol',  cat:'pistol', price:700,  tag:'Тяжёлый калибр · ваншот в голову', dmg:58, hs:3.6, rate:0.30, mag:7,   res:35,  rel:2.0, spr:0.011, auto:false, pel:1, rec:0.075, zoom:60, sil:false, mv:0.98 },
    // Пистолеты-пулемёты (slot 2)
    mac10:      { id:'mac10',      n:'MAC-10',       slot:2, cls:'smg',     cat:'smg',    price:1050, tag:'Лёгкий и быстрый в ближнем бою', dmg:23, hs:3.0, rate:0.075,mag:30,  res:100, rel:2.1, spr:0.020, auto:true,  pel:1, rec:0.013, zoom:60, sil:false, mv:1.06 },
    mp9:        { id:'mp9',        n:'MP9',          slot:2, cls:'smg',     cat:'smg',    price:1250, tag:'Коллиматор · высокая мобильность', dmg:22, hs:3.0, rate:0.070,mag:30,  res:120, rel:2.0, spr:0.017, auto:true,  pel:1, rec:0.012, zoom:58, sil:false, mv:1.05 },
    mp5:        { id:'mp5',        n:'MP5',          slot:2, cls:'smg',     cat:'smg',    price:1500, tag:'Глушитель · мягкий контроль',  dmg:25, hs:3.1, rate:0.078,mag:30,  res:120, rel:2.1, spr:0.013, auto:true,  pel:1, rec:0.011, zoom:58, sil:true,  mv:1.04 },
    mp7:        { id:'mp7',        n:'MP7',          slot:2, cls:'smg',     cat:'smg',    price:1700, tag:'Точный ПП с коллиматором',     dmg:27, hs:3.2, rate:0.076,mag:30,  res:120, rel:2.1, spr:0.012, auto:true,  pel:1, rec:0.013, zoom:58, sil:false, mv:1.03 },
    vector:     { id:'vector',     n:'KRISS Vector', slot:2, cls:'smg',     cat:'smg',    price:2100, tag:'Сверхвысокий темп · мин. отдача', dmg:24, hs:3.0, rate:0.055,mag:25,  res:125, rel:2.0, spr:0.014, auto:true,  pel:1, rec:0.009, zoom:58, sil:false, mv:1.04 },
    p90:        { id:'p90',        n:'P90',          slot:2, cls:'smg',     cat:'smg',    price:2350, tag:'Магазин 50 · шквал огня',      dmg:25, hs:3.0, rate:0.066,mag:50,  res:150, rel:2.5, spr:0.015, auto:true,  pel:1, rec:0.011, zoom:58, sil:false, mv:1.03 },
    // Дробовики и тяжёлое (slot 2)
    nova:       { id:'nova',       n:'Nova',         slot:2, cls:'shotgun', cat:'heavy',  price:1200, tag:'Помповый · 9 дробинок за выстрел', dmg:16, hs:1.5, rate:0.85, mag:8,   res:32,  rel:2.3, spr:0.042, auto:false, pel:9, rec:0.065, zoom:66, sil:false, mv:0.98 },
    benellim4:  { id:'benellim4',  n:'Benelli M4',   slot:2, cls:'shotgun', cat:'heavy',  price:2000, tag:'Полуавтомат · 9 дробинок',     dmg:18, hs:1.6, rate:0.34, mag:7,   res:35,  rel:2.4, spr:0.038, auto:false, pel:9, rec:0.058, zoom:64, sil:false, mv:0.97 },
    m249:       { id:'m249',       n:'M249',         slot:2, cls:'lmg',     cat:'heavy',  price:4200, tag:'Пулемёт · лента на 100 патронов', dmg:30, hs:3.2, rate:0.080,mag:100, res:200, rel:3.6, spr:0.018, auto:true,  pel:1, rec:0.020, zoom:58, sil:false, mv:0.86 },
    // Штурмовые винтовки (slot 3)
    famas:      { id:'famas',      n:'FAMAS',        slot:3, cls:'rifle',   cat:'rifle',  price:2050, tag:'Булл-пап · высокий темп',      dmg:28, hs:3.6, rate:0.088,mag:25,  res:90,  rel:2.3, spr:0.012, auto:true,  pel:1, rec:0.016, zoom:55, sil:false, mv:0.96 },
    ak47:       { id:'ak47',       n:'AKR',          slot:3, cls:'rifle',   cat:'rifle',  price:2700, tag:'Мощный урон · классика',       dmg:36, hs:3.8, rate:0.100,mag:30,  res:90,  rel:2.3, spr:0.015, auto:true,  pel:1, rec:0.025, zoom:55, sil:false, mv:0.95 },
    m4a1s:      { id:'m4a1s',      n:'M4A1-S',       slot:3, cls:'rifle',   cat:'rifle',  price:2900, tag:'Глушитель · лазерная точность', dmg:31, hs:3.8, rate:0.098,mag:25,  res:100, rel:2.3, spr:0.009, auto:true,  pel:1, rec:0.013, zoom:55, sil:true,  mv:0.96 },
    aug:        { id:'aug',        n:'AUG',          slot:3, cls:'rifle',   cat:'rifle',  price:3300, tag:'Оптический прицел (ПКМ)',      dmg:32, hs:3.7, rate:0.095,mag:30,  res:90,  rel:2.5, spr:0.008, auto:true,  pel:1, rec:0.015, zoom:36, scope:true, sil:false, mv:0.94 },
    scarl:      { id:'scarl',      n:'SCAR-L',       slot:3, cls:'rifle',   cat:'rifle',  price:3400, tag:'Высокий урон · коллиматор',    dmg:34, hs:3.8, rate:0.094,mag:30,  res:90,  rel:2.4, spr:0.010, auto:true,  pel:1, rec:0.017, zoom:54, sil:false, mv:0.95 },
    // Снайперские винтовки (slot 4)
    ssg08:      { id:'ssg08',      n:'Скаут',        slot:4, cls:'sniper',  cat:'sniper', price:1700, tag:'Лёгкая снайперка · затворная перезарядка', dmg:88, hs:3.0, rate:1.15, mag:10,  res:50,  rel:2.8, spr:0.004, auto:false, pel:1, rec:0.055, zoom:26, scope:true, mv:1.00 },
    svd:        { id:'svd',        n:'SVD Dragunov', slot:4, cls:'sniper',  cat:'sniper', price:3800, tag:'Полуавтомат · оптика ПКМ',     dmg:72, hs:3.2, rate:0.36, mag:10,  res:50,  rel:2.7, spr:0.005, auto:false, pel:1, rec:0.042, zoom:24, scope:true, mv:0.94 },
    awp:        { id:'awp',        n:'AWM',          slot:4, cls:'sniper',  cat:'sniper', price:4750, tag:'Ваншот в тело · оптика ПКМ',   dmg:220,hs:2.0, rate:1.35, mag:5,   res:25,  rel:3.0, spr:0.002, auto:false, pel:1, rec:0.090, zoom:18, scope:true, mv:0.88 },
    // Ножи (slot 5)
    bayonet:    { id:'bayonet',    n:'Штык-нож M9',  slot:5, cls:'knife',   cat:'knife',  price:0,    tag:'Ближний бой',                  dmg:55, hs:1.0, rate:0.45, mag:0,   res:0,   rel:0,   spr:0,     auto:true,  pel:1, rec:0,     zoom:70, melee:true, mv:1.14 },
    karambit:   { id:'karambit',   n:'Керамбит',     slot:5, cls:'knife',   cat:'knife',  price:0,    tag:'Ближний бой',                  dmg:60, hs:1.0, rate:0.42, mag:0,   res:0,   rel:0,   spr:0,     auto:true,  pel:1, rec:0,     zoom:70, melee:true, mv:1.14 },
    pushdaggers:{ id:'pushdaggers',n:'Тычковые ножи',slot:5, cls:'knife',   cat:'knife',  price:0,    tag:'Быстрые удары',                dmg:50, hs:1.0, rate:0.30, mag:0,   res:0,   rel:0,   spr:0,     auto:true,  pel:1, rec:0,     zoom:70, melee:true, mv:1.17 },
    butterfly:  { id:'butterfly',  n:'Нож-бабочка',  slot:5, cls:'knife',   cat:'knife',  price:0,    tag:'Ближний бой',                  dmg:55, hs:1.0, rate:0.44, mag:0,   res:0,   rel:0,   spr:0,     auto:true,  pel:1, rec:0,     zoom:70, melee:true, mv:1.14 },
    navaja:     { id:'navaja',     n:'Наваха',       slot:5, cls:'knife',   cat:'knife',  price:0,    tag:'Складной испанский нож',       dmg:52, hs:1.0, rate:0.40, mag:0,   res:0,   rel:0,   spr:0,     auto:true,  pel:1, rec:0,     zoom:70, melee:true, mv:1.16 },
    skeleton:   { id:'skeleton',   n:'Скелетный нож', slot:5, cls:'knife',  cat:'knife',  price:0,    tag:'Тактический нож с кольцом',    dmg:54, hs:1.0, rate:0.40, mag:0,   res:0,   rel:0,   spr:0,     auto:true,  pel:1, rec:0,     zoom:70, melee:true, mv:1.16 },
    fairbairn:  { id:'fairbairn',  n:'Фэрберна — Сайкса', slot:5, cls:'knife', cat:'knife', price:0, tag:'Боевой обоюдоострый кинжал', dmg:56, hs:1.0, rate:0.38, mag:0,   res:0,   rel:0,   spr:0,     auto:true,  pel:1, rec:0,     zoom:70, melee:true, mv:1.15 },
    kris:       { id:'kris',       n:'Крис',         slot:5, cls:'knife',   cat:'knife',  price:0,    tag:'Волнистый индонезийский кинжал', dmg:55, hs:1.0, rate:0.42, mag:0, res:0,   rel:0,   spr:0,     auto:true,  pel:1, rec:0,     zoom:70, melee:true, mv:1.15 },
    kabar:      { id:'kabar',      n:'KA-BAR',       slot:5, cls:'knife',   cat:'knife',  price:0,    tag:'Армейский боевой нож',         dmg:58, hs:1.0, rate:0.44, mag:0,   res:0,   rel:0,   spr:0,     auto:true,  pel:1, rec:0,     zoom:70, melee:true, mv:1.14 }
  };

  function actionSlotOf(value) {
    const w = typeof value === 'string' ? WP[value] : value;
    if (!w) return 1;
    return w.slot === 1 ? 2 : w.slot === 5 ? 3 : 1;
  }

  /* ================= SAVE (preserves mg_markstrike_save + mg_cases_v1) ================= */
  const SKEY = 'mg_markstrike_save';
  function loadSave() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) {}
    const def = {
      v: 3, nick: 'Боец_' + Math.floor(100 + Math.random() * 900),
      ld: { 1:'usp', 2:'mp9', 3:'ak47', 4:'awp', 5:'bayonet' },
      eq: 'ak47', kills: 0, deaths: 0,
      inv: [], eqSkins: {}, eqGlove: null, freeCaseUsed: false, paidCredits: 0, casesOpened: 0
    };
    const r = Object.assign(def, s || {});
    const onePrimaryLayout = r._weaponSlotsV1 === 1;
    const legacy = Object.assign({ 1:'usp', 2:'mp9', 3:'ak47', 4:'awp', 5:'bayonet' }, r.ld || {});
    if (onePrimaryLayout) {
      legacy[5] = legacy[3];
      if (WP[r.eq] && WP[r.eq].melee) r.eq = legacy[1] || 'ak47';
    }
    r.ld = legacy;
    const k5 = knifeEngineId(r.ld[5]);
    if (k5) r.ld[5] = k5;
    for (let sl = 1; sl <= 5; sl++) if (!WP[r.ld[sl]]) r.ld[sl] = def.ld[sl];
    if (!WP[r.eq]) r.eq = onePrimaryLayout ? (r.ld[1] || 'ak47') : (r.ld[3] || 'ak47');
    window.MS_CASES.migrateCasesIntoSave(r);
    migrateKnifeSlot(r);
    const primary = onePrimaryLayout && WP[r.ld[1]] && actionSlotOf(r.ld[1]) === 1
      ? r.ld[1]
      : (WP[r.eq] && actionSlotOf(r.eq) === 1 ? r.eq
        : [r.ld[3], r.ld[2], r.ld[4]].find(id => WP[id] && actionSlotOf(id) === 1) || 'ak47');
    const pistol = onePrimaryLayout && WP[r.ld[2]] && actionSlotOf(r.ld[2]) === 2
      ? r.ld[2]
      : (WP[r.ld[1]] && actionSlotOf(r.ld[1]) === 2 ? r.ld[1] : 'usp');
    const knife = knifeEngineId(r.ld[5]) || 'bayonet';
    r.ld = { 1: primary, 2: pistol, 3: knife };
    r._weaponSlotsV1 = 1;
    r.knifeSel = knife;
    if (typeof r.balance !== 'number' || !isFinite(r.balance)) r.balance = 0;
    if (typeof r.eqGlove !== 'number') r.eqGlove = null;
    if (typeof r.eqGlove === 'number') {
      const gsk = window.MS_CASES.SKINS[r.eqGlove];
      if (!gsk || !gsk.glove) r.eqGlove = null;
    }
    return r;
  }
  // Knife ids: slot 5 stores engine ids (bayonet/karambit/pushdaggers/butterfly). Old saves may hold case model ids.
  const KNIFE_ALIAS = { daggers: 'pushdaggers', pushdagger: 'pushdaggers', pushdaggers: 'pushdaggers', m9: 'bayonet', bowie: 'bayonet', bayonet: 'bayonet', karambit: 'karambit', butterfly: 'butterfly', navaja: 'navaja', navajo: 'navaja', skeleton: 'skeleton', fairbairn: 'fairbairn', kris: 'kris', kabar: 'kabar' };
  function knifeEngineId(v) {
    if (v === undefined || v === null) return null;
    const k = String(v).trim().toLowerCase();
    if (KNIFE_ALIAS[k]) return KNIFE_ALIAS[k];
    if (/тычков|daggers|push/.test(k)) return 'pushdaggers';
    if (/керамбит|karambit/.test(k)) return 'karambit';
    if (/бабочк|butterfly/.test(k)) return 'butterfly';
    if (/навах|navaj/.test(k)) return 'navaja';
    if (/скелет|skeleton/.test(k)) return 'skeleton';
    if (/фэрберн|ферберн|fairbairn|сайкс/.test(k)) return 'fairbairn';
    if (/крис|kris/.test(k)) return 'kris';
    if (/ka-bar|kabar|кабар/.test(k)) return 'kabar';
    if (/m9|штык|bowie|боуи/.test(k)) return 'bayonet';
    return null;
  }
  function skinKnifeId(sk) {
    if (!sk) return null;
    return knifeEngineId(sk.mapWp) && ['karambit','butterfly','m9','bowie','daggers','navaja','skeleton','fairbairn','kris','kabar'].includes(sk.t) ? (window.MS_CASES.WEAPON_MAP[sk.t] ? knifeEngineId(window.MS_CASES.WEAPON_MAP[sk.t]) : null) : null;
  }
  function migrateKnifeSlot(r) {
    if (!r.ld) r.ld = {};
    const fixed = knifeEngineId(r.ld[5]);
    r.ld[5] = fixed || 'bayonet';
    if (!r.eqSkins || typeof r.eqSkins !== 'object') r.eqSkins = {};
    // legacy keys: eqSkins.daggers / eqSkins.m9 / SV.equipped
    for (const [k, v] of Object.entries(Object.assign({}, r.eqSkins, (r.equipped && typeof r.equipped === 'object') ? r.equipped : {}))) {
      const nk = knifeEngineId(k);
      if (nk && nk !== k && r.eqSkins[nk] === undefined) r.eqSkins[nk] = (v && typeof v === 'object') ? v.s : v;
    }
    // a knife skin stored under the wrong weapon key (e.g. daggers skin saved on karambit)
    for (const [k, sid] of Object.entries(r.eqSkins)) {
      const sk = window.MS_CASES.SKINS[Number(sid)];
      const kid = skinKnifeId(sk);
      if (kid && knifeEngineId(k) && knifeEngineId(k) !== kid) {
        if (r.eqSkins[kid] === undefined) r.eqSkins[kid] = Number(sid);
        delete r.eqSkins[k];
      }
    }
    if (typeof r.knifeSel === 'string' && knifeEngineId(r.knifeSel)) {
      r.ld[5] = knifeEngineId(r.knifeSel);
    } else if (!r._knifeFix4) {
      // legacy: a non-M9 knife skin is equipped but slot 5 still shows the M9 -> switch to that knife
      const order = ['pushdaggers', 'karambit', 'butterfly'];
      const has = order.find(k => typeof r.eqSkins[k] === 'number' && skinKnifeId(window.MS_CASES.SKINS[r.eqSkins[k]]) === k);
      if (has && r.ld[5] === 'bayonet') r.ld[5] = has;
      r.knifeSel = r.ld[5];
    }
    r._knifeFix4 = true;
    // One primary lives in slot 1; pistol is slot 2 and the selected knife is slot 3.
    if (!WP[r.eq] || WP[r.eq].melee) r.eq = r.ld[3] || r.ld[1] || 'ak47';
    const eqAlias = knifeEngineId(r.eq);
    if (eqAlias && !WP[r.eq]) r.eq = eqAlias;
  }
  const SV = loadSave();
  let lastPrimaryWeapon = SV.ld[1] || 'ak47';
  function save() {
    try { localStorage.setItem(SKEY, JSON.stringify(SV)); } catch (e) {}
    try { localStorage.setItem('mg_best_standoff', String(SV.kills || 0)); } catch (e) {}
  }
  save();

  function isGloveSkin(sk) {
    return Boolean(sk && (sk.glove || (window.MS_CASES.isGloveSkin && window.MS_CASES.isGloveSkin(sk))));
  }
  function getEquippedGlove() {
    const sid = SV.eqGlove;
    if (typeof sid !== 'number') return null;
    const sk = window.MS_CASES.SKINS[sid];
    if (!sk || !sk.glove) return null;
    if (!SV.inv.some(x => x.s === sid)) return null;
    return { id: sk.id, cat: sk.cat, s: sk.s, name: sk.name, pat: sk.pat, cols: sk.col, col: sk.col };
  }
  function unequipGloves() {
    SV.eqGlove = null;
    save();
    if (window.MS3D && window.MS3D.setGlove) window.MS3D.setGlove(null);
  }

  function equipSkinById(sid) {
    const sk = window.MS_CASES.SKINS[Number(sid)];
    if (!sk) return null;
    if (isGloveSkin(sk)) {
      SV.eqGlove = sk.id;
      save();
      if (window.MS3D && window.MS3D.setGlove) window.MS3D.setGlove(getEquippedGlove());
      return { sk, glove: true };
    }
    const kid = skinKnifeId(sk);
    const wpId = kid || sk.mapWp;
    SV.eqSkins[wpId] = sk.id;
    if (kid) {
      SV.ld[3] = kid; SV.knifeSel = kid;
      if (WP[SV.eq] && WP[SV.eq].slot === 5) SV.eq = kid;
      if (WP[ME.wp] && WP[ME.wp].slot === 5) ME.wp = kid;
      if (lastWpBeforeNade && WP[lastWpBeforeNade] && WP[lastWpBeforeNade].slot === 5) lastWpBeforeNade = kid;
    }
    save();
    return { sk, wpId, kid };
  }

  function getEquippedSkin(wpId) {
    const sid = SV.eqSkins[wpId];
    if (typeof sid === 'number' && window.MS_CASES.SKINS[sid]) {
      const sk = window.MS_CASES.SKINS[sid];
      return { name: sk.s, c1: sk.col[0], c2: sk.col[1], c3: sk.col[2], pat: sk.pat, sid };
    }
    return null;
  }

  /* ================= AUDIO ================= */
  let actx = null;
  function ensureAudio() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) actx = new AC();
    }
    if (actx && actx.state === 'suspended') actx.resume().catch(() => {});
  }
  function playShot(wp) {
    if (!actx) return;
    const t = actx.currentTime;
    if (wp.melee) {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(340, t); o.frequency.exponentialRampToValueAtTime(110, t + 0.12);
      g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.14);
      return;
    }
    const dur = wp.cls === 'sniper' ? 0.32 : wp.cls === 'shotgun' ? 0.28 : wp.sil ? 0.08 : 0.15;
    const buf = actx.createBuffer(1, Math.floor(actx.sampleRate * dur), actx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, wp.sil ? 2.5 : 1.6);
    const src = actx.createBufferSource(); src.buffer = buf;
    const flt = actx.createBiquadFilter(); flt.type = 'lowpass';
    flt.frequency.setValueAtTime(wp.sil ? 1400 : wp.cls === 'sniper' ? 900 : 2400, t);
    const g = actx.createGain(); g.gain.setValueAtTime(wp.sil ? 0.14 : 0.30, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(flt).connect(g).connect(actx.destination); src.start(t);

    const o = actx.createOscillator(), og = actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(wp.cls === 'sniper' ? 120 : wp.cls === 'rifle' ? 150 : 190, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.12);
    og.gain.setValueAtTime(wp.sil ? 0.10 : 0.24, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    o.connect(og).connect(actx.destination); o.start(t); o.stop(t + 0.14);
  }
  function playTone(freq, dur, vol = 0.12, type = 'sine') {
    if (!actx) return;
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.01);
  }

  /* ================= TOAST ================= */
  let toastTimer = null;
  function toast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('on'), 3000);
  }

  /* ================= WEBGL 3D RENDERER (Blinn-Phong + Sky Dome + Contact Shadows) ================= */
  const glc = $('gl');
  const hudc = $('hud');
  const H2 = hudc.getContext('2d');
  const MOBILE = matchMedia('(pointer:coarse)').matches;

  let gl = null;
  if (!window.MS3D) {
    try {
      gl = glc.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' })
        || glc.getContext('experimental-webgl', { antialias: false, alpha: false });
    } catch (e) {}
  }

  let prog = null, skyProg = null;
  let cubeVbo = null, cubeNbo = null, cubeUbo = null, cubeIbo = null, skyVbo = null;
  let loc = {}, sloc = {};
  const mapTextures = {};
  let whiteTex = null, shadowTex = null;

  function compileShader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }

  function makeShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(32, 32, 6, 32, 32, 30);
    rg.addColorStop(0, 'rgba(0,0,0,0.52)');
    rg.addColorStop(0.65, 'rgba(0,0,0,0.22)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  function initGL() {
    if (window.MS3D) { window.MS3D.init(glc); return; }
    if (!gl) return;
    // 1. Sky Dome Shader (gradient + sun halo / stars)
    const skyVs = compileShader(gl.VERTEX_SHADER, [
      'attribute vec2 aPos;',
      'varying vec2 vScreen;',
      'void main() { vScreen = aPos; gl_Position = vec4(aPos, 0.999, 1.0); }'
    ].join('\n'));
    const skyFs = compileShader(gl.FRAGMENT_SHADER, [
      'precision mediump float;',
      'varying vec2 vScreen;',
      'uniform vec3 uSkyTop;',
      'uniform vec3 uSkyHor;',
      'uniform vec3 uSunDir;',
      'uniform vec3 uSunCol;',
      'uniform float uYaw;',
      'uniform float uPitch;',
      'uniform float uAspect;',
      'uniform float uNight;',
      'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
      'float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);',
      '  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), f.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), f.x), f.y); }',
      'float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }',
      'void main() {',
      '  float cy = cos(uYaw), sy = sin(uYaw), cp = cos(uPitch), sp = sin(uPitch);',
      '  vec3 fwd = vec3(-sy * cp, sp, -cy * cp);',
      '  vec3 right = vec3(cy, 0.0, -sy);',
      '  vec3 up = vec3(-sy * sp, cp, -cy * sp);',
      '  vec3 dir = normalize(fwd + right * (vScreen.x * uAspect * 0.72) + up * (vScreen.y * 0.72));',
      '  float h = clamp(dir.y * 1.35 + 0.12, 0.0, 1.0);',
      '  vec3 col = mix(uSkyHor, uSkyTop, pow(h, 0.65));',
      '  float sd = max(dot(dir, normalize(uSunDir)), 0.0);',
      '  col += uSunCol * pow(sd, 10.0) * 0.28;',
      '  col += uSunCol * smoothstep(0.994, 0.999, sd) * 1.15;',
      '  if (uNight < 0.5 && dir.y > 0.0) {',
      '    vec2 cp = dir.xz / (dir.y + 0.18) * 1.6;',
      '    float cl = fbm(cp);',
      '    float cm = smoothstep(0.50, 0.74, cl) * smoothstep(0.0, 0.16, dir.y);',
      '    vec3 cc = mix(vec3(0.78, 0.80, 0.86), vec3(1.0), smoothstep(0.55, 0.8, cl));',
      '    cc = mix(cc, uSunCol, pow(sd, 3.0) * 0.35);',
      '    col = mix(col, cc, cm * 0.82);',
      '  }',
      '  if (uNight > 0.5 && dir.y > 0.05) {',
      '    vec2 sg = floor(vec2(atan(dir.z, dir.x) * 48.0, dir.y * 96.0));',
      '    float st = step(0.992, hash(sg));',
      '    col += vec3(0.85, 0.92, 1.0) * st * smoothstep(0.05, 0.35, dir.y) * 0.75;',
      '  }',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n'));
    skyProg = gl.createProgram();
    gl.attachShader(skyProg, skyVs); gl.attachShader(skyProg, skyFs);
    gl.linkProgram(skyProg);
    sloc = {
      aPos: gl.getAttribLocation(skyProg, 'aPos'),
      uSkyTop: gl.getUniformLocation(skyProg, 'uSkyTop'),
      uSkyHor: gl.getUniformLocation(skyProg, 'uSkyHor'),
      uSunDir: gl.getUniformLocation(skyProg, 'uSunDir'),
      uSunCol: gl.getUniformLocation(skyProg, 'uSunCol'),
      uYaw: gl.getUniformLocation(skyProg, 'uYaw'),
      uPitch: gl.getUniformLocation(skyProg, 'uPitch'),
      uAspect: gl.getUniformLocation(skyProg, 'uAspect'),
      uNight: gl.getUniformLocation(skyProg, 'uNight')
    };
    skyVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, skyVbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);

    // 2. Main 3D Blinn-Phong + Rim + Muzzle-Flash + Atmospheric Fog Shader
    const vsSrc = [
      'attribute vec3 aPos;',
      'attribute vec3 aNorm;',
      'attribute vec2 aUv;',
      'uniform mat4 uMVP;',
      'uniform mat4 uModel;',
      'uniform vec2 uUvScale;',
      'varying vec3 vNorm;',
      'varying vec2 vUv;',
      'varying vec3 vWorld;',
      'void main() {',
      '  vec4 wp = uModel * vec4(aPos, 1.0);',
      '  vWorld = wp.xyz;',
      '  vNorm = normalize(mat3(uModel) * aNorm);',
      '  vUv = aUv * uUvScale;',
      '  gl_Position = uMVP * wp;',
      '}'
    ].join('\n');
    const fsSrc = [
      'precision mediump float;',
      'varying vec3 vNorm;',
      'varying vec2 vUv;',
      'varying vec3 vWorld;',
      'uniform sampler2D uTex;',
      'uniform vec3 uTint;',
      'uniform float uAlpha;',
      'uniform float uSpec;',
      'uniform float uMuzzle;',
      'uniform vec3 uSunDir;',
      'uniform vec3 uSunCol;',
      'uniform vec3 uAmbCol;',
      'uniform vec3 uFogCol;',
      'uniform float uFogDens;',
      'uniform vec3 uCamPos;',
      'void main() {',
      '  vec4 tex = texture2D(uTex, vUv);',
      '  if (tex.a * uAlpha < 0.02) discard;',
      '  vec3 N = normalize(vNorm);',
      '  vec3 L = normalize(uSunDir);',
      '  vec3 V = normalize(uCamPos - vWorld);',
      '  float ndl = max(dot(N, L), 0.0);',
      '  float hemi = 0.5 + 0.5 * N.y;',
      '  vec3 groundTint = uAmbCol * vec3(0.65, 0.62, 0.58);',
      '  vec3 skyTint = uAmbCol * vec3(1.08, 1.12, 1.22);',
      '  vec3 amb = mix(groundTint, skyTint, hemi);',
      '  vec3 H = normalize(L + V);',
      '  float spec = pow(max(dot(N, H), 0.0), 28.0) * uSpec;',
      '  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.12;',
      '  float dist = length(vWorld - uCamPos);',
      '  float mGlow = uMuzzle * (1.0 / (1.0 + dist * dist * 0.08));',
      '  vec3 lit = amb + uSunCol * (ndl * 0.88) + vec3(1.0, 0.72, 0.32) * mGlow;',
      '  vec3 col = tex.rgb * uTint * lit + uSunCol * spec + uFogCol * rim;',
      '  float fog = clamp(1.0 - exp(-dist * uFogDens), 0.0, 0.82);',
      '  col = mix(col, uFogCol, fog);',
      '  gl_FragColor = vec4(col, tex.a * uAlpha);',
      '}'
    ].join('\n');

    const vs = compileShader(gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
    prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    loc = {
      aPos: gl.getAttribLocation(prog, 'aPos'),
      aNorm: gl.getAttribLocation(prog, 'aNorm'),
      aUv: gl.getAttribLocation(prog, 'aUv'),
      uMVP: gl.getUniformLocation(prog, 'uMVP'),
      uModel: gl.getUniformLocation(prog, 'uModel'),
      uUvScale: gl.getUniformLocation(prog, 'uUvScale'),
      uTex: gl.getUniformLocation(prog, 'uTex'),
      uTint: gl.getUniformLocation(prog, 'uTint'),
      uAlpha: gl.getUniformLocation(prog, 'uAlpha'),
      uSpec: gl.getUniformLocation(prog, 'uSpec'),
      uMuzzle: gl.getUniformLocation(prog, 'uMuzzle'),
      uSunDir: gl.getUniformLocation(prog, 'uSunDir'),
      uSunCol: gl.getUniformLocation(prog, 'uSunCol'),
      uAmbCol: gl.getUniformLocation(prog, 'uAmbCol'),
      uFogCol: gl.getUniformLocation(prog, 'uFogCol'),
      uFogDens: gl.getUniformLocation(prog, 'uFogDens'),
      uCamPos: gl.getUniformLocation(prog, 'uCamPos')
    };

    const P = [
      -0.5,-0.5, 0.5,  0.5,-0.5, 0.5,  0.5, 0.5, 0.5, -0.5, 0.5, 0.5,
       0.5,-0.5,-0.5, -0.5,-0.5,-0.5, -0.5, 0.5,-0.5,  0.5, 0.5,-0.5,
      -0.5, 0.5, 0.5,  0.5, 0.5, 0.5,  0.5, 0.5,-0.5, -0.5, 0.5,-0.5,
      -0.5,-0.5,-0.5,  0.5,-0.5,-0.5,  0.5,-0.5, 0.5, -0.5,-0.5, 0.5,
       0.5,-0.5, 0.5,  0.5,-0.5,-0.5,  0.5, 0.5,-0.5,  0.5, 0.5, 0.5,
      -0.5,-0.5,-0.5, -0.5,-0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5,-0.5
    ];
    const N = [
       0,0,1,  0,0,1,  0,0,1,  0,0,1,
       0,0,-1, 0,0,-1, 0,0,-1, 0,0,-1,
       0,1,0,  0,1,0,  0,1,0,  0,1,0,
       0,-1,0, 0,-1,0, 0,-1,0, 0,-1,0,
       1,0,0,  1,0,0,  1,0,0,  1,0,0,
      -1,0,0, -1,0,0, -1,0,0, -1,0,0
    ];
    const U = [
      0,0, 1,0, 1,1, 0,1,
      0,0, 1,0, 1,1, 0,1,
      0,0, 1,0, 1,1, 0,1,
      0,0, 1,0, 1,1, 0,1,
      0,0, 1,0, 1,1, 0,1,
      0,0, 1,0, 1,1, 0,1
    ];
    const I = [];
    for (let f = 0; f < 6; f++) { const o = f * 4; I.push(o, o+1, o+2, o, o+2, o+3); }

    cubeVbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cubeVbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.STATIC_DRAW);
    cubeNbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cubeNbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(N), gl.STATIC_DRAW);
    cubeUbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cubeUbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(U), gl.STATIC_DRAW);
    cubeIbo = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, cubeIbo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);

    whiteTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, whiteTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255,255,255,255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    shadowTex = makeShadowTexture();

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }

  let anisoExt = null, anisoMax = 1;
  function uploadCanvasTex(canvas) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    if (anisoExt) gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, anisoMax));
    tex._size = canvas.width;
    return tex;
  }

  function initAniso() {
    anisoExt = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic') || gl.getExtension('MOZ_EXT_texture_filter_anisotropic');
    if (anisoExt) anisoMax = gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1;
  }

  // Texture sizes: hero floor/wall surfaces 2048x2048, others 1024x1024. Only the active map stays in GPU memory.
  const texStats = { loadMs: 0, sizes: {}, aniso: 1 };
  function disposeOtherMaps(keepId) {
    for (const id of Object.keys(mapTextures)) {
      if (id === keepId) continue;
      for (const v of Object.values(mapTextures[id])) if (v && v.tex) gl.deleteTexture(v.tex);
      delete mapTextures[id];
    }
  }
  function loadMapTextures(map) {
    if (!gl) return;
    disposeOtherMaps(map.id);
    if (mapTextures[map.id]) return;
    const t0 = performance.now();
    const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048;
    const hero = Math.min(2048, maxTex);
    const set = {};
    texStats.sizes = {};
    for (const [k, def] of Object.entries(map.texDefs)) {
      const size = (k === 'floor' || k === 'wall') ? hero : Math.min(1024, maxTex);
      const c = window.MS_MAPS.makeTexCanvas(def[0], def[1], def[2], def[3], def[4], size);
      set[k] = { tex: uploadCanvasTex(c), spec: (window.MS_MAPS.MAT_SPEC && window.MS_MAPS.MAT_SPEC[def[0]]) || 0.2, size };
      texStats.sizes[k] = size;
      c.width = 1; c.height = 1;
    }
    mapTextures[map.id] = set;
    texStats.loadMs = Math.round(performance.now() - t0);
    texStats.aniso = anisoExt ? Math.min(16, anisoMax) : 1;
  }

  function persp(fovRad, asp, n, f) {
    const t = 1 / Math.tan(fovRad / 2);
    return new Float32Array([t/asp,0,0,0, 0,t,0,0, 0,0,(f+n)/(n-f),-1, 0,0,(2*f*n)/(n-f),0]);
  }
  function mmul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
    }
    return o;
  }
  function viewMat(px, py, pz, yaw, pitch) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const fx = -sy * cp, fy = sp, fz = -cy * cp;
    const rx = cy, ry = 0, rz = -sy;
    const ux = -sy * sp, uy = cp, uz = -cy * sp;
    return new Float32Array([
      rx, ux, -fx, 0,
      ry, uy, -fy, 0,
      rz, uz, -fz, 0,
      -(rx*px + ry*py + rz*pz),
      -(ux*px + uy*py + uz*pz),
      (fx*px + fy*py + fz*pz),
      1
    ]);
  }
  function projectPoint(vp, x, y, z, W, H) {
    const cx = vp[0]*x + vp[4]*y + vp[8]*z + vp[12];
    const cy = vp[1]*x + vp[5]*y + vp[9]*z + vp[13];
    const cw = vp[3]*x + vp[7]*y + vp[11]*z + vp[15];
    if (cw <= 0.1) return null;
    return { x: (cx / cw * 0.5 + 0.5) * W, y: (-cy / cw * 0.5 + 0.5) * H, d: cw };
  }
  function boxModel(x, y, z, w, h, d, ry = 0) {
    const c = Math.cos(ry), s = Math.sin(ry);
    return new Float32Array([
      c*w, 0, -s*w, 0,
      0,   h,  0,   0,
      s*d, 0,  c*d, 0,
      x,   y,  z,   1
    ]);
  }
  function hexRgb(hex) {
    const h = String(hex || '#ffffff').replace('#', '');
    if (h.length === 3) return [parseInt(h[0]+h[0],16)/255, parseInt(h[1]+h[1],16)/255, parseInt(h[2]+h[2],16)/255];
    return [parseInt(h.slice(0,2),16)/255 || 0.8, parseInt(h.slice(2,4),16)/255 || 0.8, parseInt(h.slice(4,6),16)/255 || 0.8];
  }

  /* ================= GAME STATE ================= */
  let currentMap = window.MS_MAPS.BY_ID.warehouse;
  let mapBoxes = [];
  let inGame = false;
  let selfId = null;
  let currentRoom = null;
  let scoreboard = [];
  let lastVP = null;
  const remotePlayers = new Map();
  const localBots = [];
  const tracers = [];
  const sparks = [];
  const shells = [];
  const killFeed = [];

  const ME = {
    x: -20, y: 0, z: -20, vx: 0, vy: 0, vz: 0,
    yaw: 0, pitch: 0, hp: 100, armor: 0, helmet: false, money: 4000, alive: true, team: 'A',
    crouch: false, onGround: true,
    wp: SV.eq || 'ak47',
    ammo: {}, reserve: {},
    reloading: 0, fireCd: 0, recoil: 0, muzzlePulse: 0,
    scoped: false, hitMarker: 0, hitHead: false, damageFlash: 0,
    bob: 0, swing: 0
  };

  function resetAmmo() {
    for (const [k, w] of Object.entries(WP)) {
      ME.ammo[k] = w.mag;
      ME.reserve[k] = w.res;
    }
    ME.reloading = 0;
    refillNades();
    flashBlind = 0;
  }

  function loadMap(mapId) {
    const m = window.MS_MAPS.BY_ID[mapId] || window.MS_MAPS.BY_ID.warehouse;
    currentMap = m;
    mapBoxes = m.build();
    if (window.MS3D) window.MS3D.loadMap(m, mapBoxes); else loadMapTextures(m);
  }

  function spawnWarmupBots(enabled) {
    localBots.length = 0;
    if (!enabled) return;
    const names = ['Бот-Альфа', 'Бот-Браво', 'Бот-Дельта'];
    const pos = [[-6, -4], [6, 5], [-10, 6]];
    for (let i = 0; i < 3; i++) {
      localBots.push({
        id: 'bot_' + i, name: names[i], team: ME.team === 'A' ? 'B' : 'A',
        x: pos[i][0], y: 0, z: pos[i][1],
        yaw: 0.7 + i * 1.4, hp: 100, alive: true, respawnAt: 0,
        dirT: 0, vx: 0, vz: 0, weapon: i === 0 ? 'ak47' : i === 1 ? 'm4a1s' : 'mp9',
        skin: i === 0 ? { c1: '#ff3b3b' } : null
      });
    }
  }

  /* ================= COLLISION & RAYCAST ================= */
  function resolveMove(x, z, r = 0.42) {
    const half = currentMap.half - r;
    x = clamp(x, -half, half);
    z = clamp(z, -half, half);
    for (const b of mapBoxes) {
      if (!b.col) continue;
      if (b.y - b.h / 2 > 1.7) continue;
      const minX = b.x - b.w / 2 - r, maxX = b.x + b.w / 2 + r;
      const minZ = b.z - b.d / 2 - r, maxZ = b.z + b.d / 2 + r;
      if (x > minX && x < maxX && z > minZ && z < maxZ) {
        const dx1 = Math.abs(x - minX), dx2 = Math.abs(maxX - x);
        const dz1 = Math.abs(z - minZ), dz2 = Math.abs(maxZ - z);
        const m = Math.min(dx1, dx2, dz1, dz2);
        if (m === dx1) x = minX;
        else if (m === dx2) x = maxX;
        else if (m === dz1) z = minZ;
        else z = maxZ;
      }
    }
    return [x, z];
  }

  function rayBox(ox, oy, oz, dx, dy, dz, bx, by, bz, bw, bh, bd) {
    const minX = bx - bw/2, maxX = bx + bw/2;
    const minY = by - bh/2, maxY = by + bh/2;
    const minZ = bz - bd/2, maxZ = bz + bd/2;
    let tmin = 0.001, tmax = 200;
    const axes = [[ox, dx, minX, maxX], [oy, dy, minY, maxY], [oz, dz, minZ, maxZ]];
    for (const [o, d, mn, mx] of axes) {
      if (Math.abs(d) < 1e-6) {
        if (o < mn || o > mx) return -1;
      } else {
        let t1 = (mn - o) / d, t2 = (mx - o) / d;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        if (t1 > tmin) tmin = t1;
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return -1;
      }
    }
    return tmin;
  }

  function wallDist(ox, oy, oz, dx, dy, dz) {
    let best = 140;
    for (const b of mapBoxes) {
      if (!b.col) continue;
      const t = rayBox(ox, oy, oz, dx, dy, dz, b.x, b.y, b.z, b.w, b.h, b.d);
      if (t > 0 && t < best) best = t;
    }
    return best;
  }

  function spawnSparks(x, y, z, col) {
    for (let i = 0; i < 6; i++) {
      sparks.push({
        x, y, z,
        vx: (Math.random() - 0.5) * 4.5,
        vy: 1.0 + Math.random() * 3.5,
        vz: (Math.random() - 0.5) * 4.5,
        t: 0.25 + Math.random() * 0.2,
        col: col || [1.0, 0.82, 0.35]
      });
    }
  }

  /* ================= WEBSOCKET MULTIPLAYER ================= */
  let ws = null, roomsCache = [], reconTimer = null;
  const VOICE_MARK = '~msvc1~';
  let voiceEnabled = false, voiceTalking = false, voicePending = false, voiceStream = null, voiceKeyHeld = false;
  const voicePeers = new Map(), voiceAudio = new Map(), voiceParts = new Map(), voiceOrphanIce = new Map();
  const chatArchive = [];

  function voiceUpdateUI(extra) {
    const toggle = $('voiceToggle'), talk = $('voiceTalk'), status = $('voiceStatus');
    if (toggle) toggle.style.display = MOBILE ? 'none' : '';
    if (toggle) toggle.textContent = voiceEnabled ? '🎙 Выключить голос' : '🎙 Включить голос';
    if (toggle) toggle.disabled = voicePending;
    if (talk) {
      talk.style.display = MOBILE ? '' : 'none';
      talk.disabled = voicePending || (!MOBILE && !voiceEnabled);
      talk.textContent = voicePending ? '🎙 Подключаю микрофон…' : MOBILE
        ? (voiceTalking ? '🎙 Микрофон: выключить' : '🎙 Микрофон: включить')
        : (voiceTalking ? '🔴 Говоришь — отпусти C' : 'Зажми C, чтобы говорить');
      talk.setAttribute('aria-label', MOBILE
        ? (voiceTalking ? 'Выключить микрофон' : 'Включить микрофон')
        : 'Удерживай C, чтобы говорить');
      talk.classList.toggle('talking', voiceTalking);
    }
    if (status) {
      const connected = [...voicePeers.values()].filter(p => p.pc.connectionState === 'connected').length;
      status.textContent = extra || (voiceEnabled
        ? (MOBILE ? (voiceTalking ? 'Микрофон включён' : 'Микрофон выключен') : 'Держи C, чтобы говорить') + ' · игроков на связи: ' + connected
        : (MOBILE ? 'Нажми кнопку микрофона' : 'Голос выключен · держи C, чтобы говорить'));
    }
  }
  function voiceSetTalking(value) {
    voiceTalking = Boolean(value && voiceEnabled);
    if (voiceStream) voiceStream.getAudioTracks().forEach(t => { t.enabled = voiceTalking; });
    voiceUpdateUI();
  }
  function voiceEncode(text) {
    const bytes = new TextEncoder().encode(text); let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function voiceDecode(text) {
    const b64 = text.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - text.length % 4) % 4);
    const binary = atob(b64), bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function sendVoiceSignal(to, packet) {
    if (!ws || ws.readyState !== 1 || selfId == null || to == null) return;
    let encoded;
    try { encoded = voiceEncode(JSON.stringify(packet)); } catch (e) { return; }
    const from = encodeURIComponent(String(selfId)), target = encodeURIComponent(String(to));
    const messageId = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const size = 42, total = Math.ceil(encoded.length / size);
    for (let i = 0; i < total; i++) {
      const text = VOICE_MARK + from + '|' + target + '|' + messageId + '|' + (i + 1) + '|' + total + '|' + encoded.slice(i * size, (i + 1) * size);
      setTimeout(() => sendWS({ type: 'chat', text }), i * 48);
    }
  }
  function receiveVoiceSignal(text) {
    if (typeof text !== 'string' || !text.startsWith(VOICE_MARK)) return false;
    try {
      const parts = text.slice(VOICE_MARK.length).split('|');
      if (parts.length < 6) return true;
      const from = decodeURIComponent(parts[0]), to = decodeURIComponent(parts[1]);
      const messageId = parts[2], part = Number(parts[3]), total = Number(parts[4]);
      if (to !== String(selfId) || from === String(selfId) || !Number.isInteger(part) || !Number.isInteger(total) || total < 1 || total > 120 || part < 1 || part > total) return true;
      const key = from + '|' + to + '|' + messageId;
      let entry = voiceParts.get(key);
      if (!entry) {
        entry = { total, chunks: new Array(total) };
        voiceParts.set(key, entry);
        setTimeout(() => voiceParts.delete(key), 20000);
      }
      if (entry.total !== total) { voiceParts.delete(key); return true; }
      entry.chunks[part - 1] = parts.slice(5).join('|');
      if (entry.chunks.every(chunk => typeof chunk === 'string')) {
        voiceParts.delete(key);
        const packet = JSON.parse(voiceDecode(entry.chunks.join('')));
        handleVoicePacket(from, packet);
      }
    } catch (e) {}
    return true;
  }
  function closeVoicePeer(peerId, tellPeer) {
    const entry = voicePeers.get(String(peerId));
    if (tellPeer) sendVoiceSignal(peerId, { k: 'bye' });
    if (entry) { entry.pc.ontrack = null; entry.pc.close(); voicePeers.delete(String(peerId)); }
    const audio = voiceAudio.get(String(peerId));
    if (audio) { audio.pause(); audio.srcObject = null; audio.remove(); voiceAudio.delete(String(peerId)); }
    voiceOrphanIce.delete(String(peerId));
    voiceUpdateUI();
  }
  function makeVoicePeer(peerId, offerer) {
    peerId = String(peerId);
    if (!voiceEnabled || !voiceStream || voicePeers.has(peerId) || !window.RTCPeerConnection) return null;
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    const entry = { pc, pendingIce: [] };
    voicePeers.set(peerId, entry);
    const orphan = voiceOrphanIce.get(peerId);
    if (orphan) { entry.pendingIce.push(...orphan); voiceOrphanIce.delete(peerId); }
    voiceStream.getTracks().forEach(track => { track.enabled = voiceTalking; pc.addTrack(track, voiceStream); });
    pc.onicecandidate = event => { if (event.candidate) sendVoiceSignal(peerId, { k: 'ice', c: event.candidate.toJSON ? event.candidate.toJSON() : event.candidate }); };
    pc.ontrack = event => {
      let audio = voiceAudio.get(peerId);
      if (!audio) {
        audio = document.createElement('audio'); audio.autoplay = true; audio.playsInline = true;
        audio.setAttribute('aria-hidden', 'true'); document.body.appendChild(audio); voiceAudio.set(peerId, audio);
      }
      if (event.streams && event.streams[0]) audio.srcObject = event.streams[0];
      const play = audio.play(); if (play && play.catch) play.catch(() => {});
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') closeVoicePeer(peerId, false);
      else voiceUpdateUI();
    };
    if (offerer) {
      pc.createOffer().then(offer => pc.setLocalDescription(offer)).then(() => {
        sendVoiceSignal(peerId, { k: 'offer', s: pc.localDescription.sdp });
      }).catch(() => { closeVoicePeer(peerId, false); voiceUpdateUI('Не удалось запустить соединение'); });
    }
    voiceUpdateUI();
    return entry;
  }
  function flushVoiceIce(entry) {
    if (!entry || !entry.pc.remoteDescription) return;
    for (const candidate of entry.pendingIce.splice(0)) entry.pc.addIceCandidate(candidate).catch(() => {});
  }
  function handleVoicePacket(from, packet) {
    if (!voiceEnabled || !packet || !packet.k) return;
    const peerId = String(from), localId = String(selfId);
    if (packet.k === 'bye') { closeVoicePeer(peerId, false); return; }
    if (packet.k === 'hello') {
      if (localId.localeCompare(peerId) < 0 && !voicePeers.has(peerId)) makeVoicePeer(peerId, true);
      return;
    }
    if (packet.k === 'offer') {
      let entry = voicePeers.get(peerId);
      if (entry && entry.pc.signalingState === 'have-local-offer') {
        if (localId.localeCompare(peerId) < 0) return;
        closeVoicePeer(peerId, false); entry = null;
      }
      entry = entry || makeVoicePeer(peerId, false);
      if (!entry) return;
      entry.pc.setRemoteDescription({ type: 'offer', sdp: packet.sdp }).then(() => {
        flushVoiceIce(entry); return entry.pc.createAnswer();
      }).then(answer => entry.pc.setLocalDescription(answer)).then(() => {
        sendVoiceSignal(peerId, { k: 'answer', s: entry.pc.localDescription.sdp });
      }).catch(() => closeVoicePeer(peerId, false));
      return;
    }
    const entry = voicePeers.get(peerId);
    if (!entry) {
      if (packet.k === 'ice' && packet.c) {
        const ice = voiceOrphanIce.get(peerId) || [];
        if (ice.length < 20) ice.push(packet.c);
        voiceOrphanIce.set(peerId, ice);
        setTimeout(() => { if (voiceOrphanIce.get(peerId) === ice) voiceOrphanIce.delete(peerId); }, 15000);
      }
      return;
    }
    if (packet.k === 'answer') {
      entry.pc.setRemoteDescription({ type: 'answer', sdp: packet.s }).then(() => flushVoiceIce(entry)).catch(() => closeVoicePeer(peerId, false));
    } else if (packet.k === 'ice' && packet.c) {
      if (entry.pc.remoteDescription) entry.pc.addIceCandidate(packet.c).catch(() => {});
      else entry.pendingIce.push(packet.c);
    }
  }
  function announceVoicePeer(peerId) {
    if (voiceEnabled && peerId != null) sendVoiceSignal(peerId, { k: 'hello' });
  }
  async function enableVoice(startTalking) {
    if (voicePending) return;
    if (voiceEnabled) return;
    if (!inGame || !currentRoom) { toast('Сначала войди в комнату'); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { voiceUpdateUI('Браузер не поддерживает микрофон'); return; }
    voicePending = true;
    voiceUpdateUI('Запрашиваю доступ к микрофону…');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false });
      if (!inGame || !currentRoom) { stream.getTracks().forEach(track => track.stop()); voicePending = false; voiceUpdateUI(); return; }
      voiceStream = stream;
      voiceEnabled = true;
      voiceTalking = Boolean(startTalking && (MOBILE || voiceKeyHeld));
      voiceStream.getAudioTracks().forEach(t => { t.enabled = voiceTalking; });
      voicePending = false;
      voiceUpdateUI(voiceTalking ? 'Микрофон включён' : (MOBILE ? 'Нажми кнопку микрофона' : 'Микрофон готов · держи C, чтобы говорить'));
      for (const id of remotePlayers.keys()) announceVoicePeer(id);
    } catch (e) {
      voiceStream = null;
      voicePending = false;
      voiceUpdateUI(e && e.name === 'NotAllowedError' ? 'Разреши микрофон в браузере' : 'Не получилось включить микрофон');
    }
  }
  async function toggleVoice() {
    if (voicePending) return;
    if (voiceEnabled) { stopVoice(true); return; }
    await enableVoice(false);
  }
  async function toggleMobileMic() {
    if (voicePending) return;
    if (!voiceEnabled) { await enableVoice(true); return; }
    voiceSetTalking(!voiceTalking);
  }
  function stopVoice(notifyPeers) {
    if (notifyPeers) for (const id of voicePeers.keys()) sendVoiceSignal(id, { k: 'bye' });
    voiceKeyHeld = false; voiceTalking = false; voiceEnabled = false; voicePending = false;
    for (const entry of voicePeers.values()) entry.pc.close();
    voicePeers.clear();
    for (const audio of voiceAudio.values()) { audio.pause(); audio.srcObject = null; audio.remove(); }
    voiceAudio.clear(); voiceParts.clear(); voiceOrphanIce.clear();
    if (voiceStream) voiceStream.getTracks().forEach(track => track.stop());
    voiceStream = null;
    voiceUpdateUI();
  }
  function initVoiceControls() {
    const toggle = $('voiceToggle'), talk = $('voiceTalk');
    const searchToggle = $('chatSearchToggle'), searchWrap = $('chatSearchWrap'), searchInput = $('chatSearchInput');
    if (toggle && !MOBILE) toggle.addEventListener('click', toggleVoice);
    if (talk && MOBILE) talk.addEventListener('click', toggleMobileMic);
    if (searchToggle && searchWrap && searchInput) {
      searchToggle.addEventListener('click', () => {
        const opening = searchWrap.classList.contains('hidden');
        searchWrap.classList.toggle('hidden', !opening);
        searchToggle.classList.toggle('search-on', opening);
        if (opening) searchInput.focus();
        else { searchInput.value = ''; renderChatLines(); }
      });
      searchInput.addEventListener('input', renderChatLines);
    }
    voiceUpdateUI();
  }

  function wsUrl() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    return proto + '//' + location.host + '/ws';
  }
  function sendWS(obj) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(obj)); }
  function setConnBadge(text, ok) {
    const el = $('connBadge');
    if (!el) return;
    el.textContent = text;
    el.className = 'conn-badge ' + (ok ? 'ok' : 'warn');
  }
  function connectWS() {
    if (ws && (ws.readyState === 0 || ws.readyState === 1)) return;
    setConnBadge('Подключение к серверу…', false);
    try { ws = new WebSocket(wsUrl()); } catch (e) { return; }
    ws.onopen = () => {
      setConnBadge('Онлайн · сервер подключён', true);
      sendWS({ type: 'set_name', name: SV.nick });
      sendWS({ type: 'list_rooms' });
    };
    ws.onclose = () => {
      setConnBadge('Переподключение…', false);
      clearTimeout(reconTimer);
      reconTimer = setTimeout(connectWS, 2500);
    };
    ws.onerror = () => {};
    ws.onmessage = (ev) => { try { handleWS(JSON.parse(ev.data)); } catch (e) {} };
  }

  function handleWS(msg) {
    switch (msg.type) {
      case 'welcome':
        selfId = msg.id; roomsCache = msg.rooms || []; renderRooms(); break;
      case 'rooms':
        roomsCache = msg.rooms || []; renderRooms(); break;
      case 'error':
        toast(msg.message || 'Ошибка сервера'); break;
      case 'room_joined':
        selfId = msg.selfId; currentRoom = msg.room; scoreboard = msg.scoreboard || [];
        remotePlayers.clear();
        for (const p of (msg.players || [])) {
          if (p.id === selfId) continue;
          remotePlayers.set(p.id, Object.assign({ tx: p.x, ty: p.y, tz: p.z, tyaw: p.yaw }, p));
        }
        loadMap(currentRoom.mapId);
        ME.x = msg.spawn.x; ME.y = msg.spawn.y; ME.z = msg.spawn.z;
        ME.yaw = Math.atan2(ME.x, ME.z); ME.pitch = 0; ME.team = msg.spawn.team || 'A';
        ME.hp = 100; ME.alive = true; ME.scoped = false;
        resetAmmo();
        spawnWarmupBots(currentRoom.botsEnabled);
        enterMatchUI(msg.chat || []);
        break;
      case 'player_join':
        if (msg.player && msg.player.id !== selfId) {
          remotePlayers.set(msg.player.id, Object.assign({ tx: msg.player.x, ty: msg.player.y, tz: msg.player.z, tyaw: msg.player.yaw }, msg.player));
          addChatLine('Система', msg.player.name + ' вошёл в матч', 'sys');
          announceVoicePeer(msg.player.id);
        }
        if (msg.scoreboard) scoreboard = msg.scoreboard;
        break;
      case 'player_leave':
        if (msg.id) {
          const p = remotePlayers.get(msg.id);
          if (p) addChatLine('Система', p.name + ' покинул матч', 'sys');
          remotePlayers.delete(msg.id);
          closeVoicePeer(msg.id, false);
        }
        if (msg.scoreboard) scoreboard = msg.scoreboard;
        break;
      case 'snapshot':
        for (const p of (msg.players || [])) {
          if (p.id === selfId) continue;
          let rp = remotePlayers.get(p.id);
          if (!rp) {
            rp = Object.assign({ name: 'Игрок', team: 'B', tx: p.x, ty: p.y, tz: p.z, tyaw: p.yaw }, p);
            remotePlayers.set(p.id, rp);
          } else {
            rp.tx = p.x; rp.ty = p.y; rp.tz = p.z; rp.tyaw = p.yaw;
            rp.pitch = p.pitch; rp.hp = p.hp; rp.alive = p.alive;
            rp.weapon = p.weapon; rp.skin = p.skin;
            rp.crouch = p.crouch; rp.moving = p.moving;
          }
        }
        break;
      case 'shot':
        if (msg.id !== selfId) {
          const wp = WP[msg.weapon] || WP.ak47;
          tracers.push({
            x1: msg.ox, y1: msg.oy, z1: msg.oz,
            x2: msg.ox + msg.dx * 35, y2: msg.oy + msg.dy * 35, z2: msg.oz + msg.dz * 35,
            t: 0.12, col: [1.0, 0.85, 0.35]
          });
          playShot(wp);
        }
        break;
      case 'damaged':
        if (msg.targetId === selfId) {
          if (ME.armor > 0) { const lost = Math.max(0, ME.hp - msg.hp); const absorb = Math.min(ME.armor, Math.round(lost * 0.4)); ME.armor = Math.max(0, ME.armor - absorb); ME.hp = Math.min(100, msg.hp + absorb); } else { ME.hp = msg.hp; }
          ME.damageFlash = 0.45; playTone(180, 0.08, 0.14, 'sawtooth');
        } else if (msg.attackerId === selfId) {
          ME.hitMarker = 0.25; ME.hitHead = Boolean(msg.head);
          playTone(msg.head ? 1180 : 620, 0.07, 0.16, 'triangle');
        }
        break;
      case 'kill':
        if (msg.scoreboard) scoreboard = msg.scoreboard;
        killFeed.unshift({
          killer: msg.killerName, victim: msg.victimName,
          weapon: (WP[msg.weapon] && WP[msg.weapon].n) || msg.weapon, head: msg.head, t: 6
        });
        if (killFeed.length > 6) killFeed.pop();
        if (msg.killerId === selfId) { SV.kills = (SV.kills || 0) + 1; save(); const kw = WP[msg.weapon]; const rew = (kw && (kw.cls === 'shotgun' || kw.melee) ? 600 : kw && (kw.cls === 'smg' || kw.cls === 'pistol') ? 500 : 300) + (msg.head ? 150 : 0); ME.money = Math.min(16000, (ME.money || 0) + rew); playTone(880, 0.12, 0.18, 'triangle'); }
        if (msg.victimId === selfId) { ME.alive = false; ME.hp = 0; ME.scoped = false; SV.deaths = (SV.deaths || 0) + 1; save(); }
        break;
      case 'respawn':
        if (msg.id === selfId) { ME.x = msg.x; ME.y = msg.y; ME.z = msg.z; ME.hp = msg.hp || 100; ME.alive = true; resetAmmo(); crouchToggle = false; vmStartDraw(); }
        else {
          const rp = remotePlayers.get(msg.id);
          if (rp) { rp.x = rp.tx = msg.x; rp.y = rp.ty = msg.y; rp.z = rp.tz = msg.z; rp.hp = msg.hp || 100; rp.alive = true; }
        }
        break;
      case 'grenade':
        if (msg.id !== selfId && NADE_INFO[msg.kind] && inGame) throwNade(msg.kind, true, msg);
        break;
      case 'chat':
        if (receiveVoiceSignal(msg.text)) break;
        addChatLine(msg.name, msg.text, msg.team === 'A' ? 'a' : 'b');
        break;
    }
  }

  /* ================= V3 TACTICAL GRENADES ================= */
  const NADE_INFO = {
    he:      { n: 'Осколочная',          short: 'HE',     col: '#4b5a34', key: '6' },
    flash:   { n: 'Светошумовая',        short: 'Флешка', col: '#8b929c', key: '7' },
    molotov: { n: 'Коктейль Молотова',   short: 'Молик',  col: '#9a5a16', key: '8' },
    decoy:   { n: 'Ложная граната',      short: 'Дикой',  col: '#3f5b78', key: '9' },
    smoke:   { n: 'Дымовая',             short: 'Дым',    col: '#5b6670', key: '0' }
  };
  const NADE_ORDER = ['he', 'flash', 'molotov', 'decoy', 'smoke'];
  let nadeBelt = { he: 1, flash: 1, molotov: 1, decoy: 1, smoke: 1 };
  let heldNade = null, nadeSel = 'he', lastWpBeforeNade = null;
  const nadeProj = [], nadeFx = [], impactDecals = [];
  let flashBlind = 0, flashBlindMax = 1, smokeHaze = 0, nadeThrowCd = 0;

  function refillNades() { for (const k of NADE_ORDER) nadeBelt[k] = 1; if (heldNade && nadeBelt[heldNade] <= 0) heldNade = null; }

  function selectNade(kind) {
    if (!inGame || !ME.alive) return;
    if (!NADE_INFO[kind]) return;
    if ((nadeBelt[kind] || 0) <= 0) { toast(NADE_INFO[kind].n + ': уже использована — пополнится после возрождения'); return; }
    if (heldNade === kind) { holsterNade(); if (lastWpBeforeNade && WP[lastWpBeforeNade]) ME.wp = lastWpBeforeNade; vmStartDraw(); updateActionButtons(); return; }
    if (!heldNade) lastWpBeforeNade = ME.wp;
    vmStartDraw();
    heldNade = kind; nadeSel = kind; ME.scoped = false; ME.reloading = 0;
    playTone(520, 0.05, 0.08, 'triangle');
    updateMobileNadeBar();
  }
  function cycleNade() {
    const avail = NADE_ORDER.filter(k => nadeBelt[k] > 0);
    if (!avail.length) { toast('Гранаты закончились — пополнятся после возрождения'); return; }
    let idx = heldNade ? avail.indexOf(heldNade) : avail.indexOf(nadeSel) - 1;
    selectNade(avail[(idx + 1) % avail.length]);
  }
  function holsterNade() { heldNade = null; updateMobileNadeBar(); }

  function throwNade(kind, remote, data) {
    const eyeY = ME.y + (ME.crouch ? 1.15 : 1.58);
    let ox, oy, oz, vx, vy, vz;
    if (remote) {
      ox = data.ox; oy = data.oy; oz = data.oz; vx = data.vx; vy = data.vy; vz = data.vz;
    } else {
      const cp = Math.cos(ME.pitch), sp = Math.sin(ME.pitch);
      const dx = -Math.sin(ME.yaw) * cp, dy = sp, dz = -Math.cos(ME.yaw) * cp;
      ox = ME.x + dx * 0.5; oy = eyeY + dy * 0.3 - 0.1; oz = ME.z + dz * 0.5;
      const power = 19;
      vx = dx * power; vy = dy * power + 3.2; vz = dz * power;
      sendWS({ type: 'grenade', kind, ox, oy, oz, vx, vy, vz });
    }
    nadeProj.push({ kind, x: ox, y: oy, z: oz, vx, vy, vz, age: 0, remote: Boolean(remote), owner: remote ? data.id : selfId, spin: Math.random() * 6, grounded: 0 });
    if (!remote) playTone(300, 0.08, 0.08, 'triangle');
  }

  function tryThrowHeld() {
    if (!heldNade || nadeThrowCd > 0 || !ME.alive) return;
    const kind = heldNade;
    if ((nadeBelt[kind] || 0) <= 0) { holsterNade(); return; }
    nadeBelt[kind] -= 1;
    nadeThrowCd = 0.6;
    throwNade(kind, false);
    const next = NADE_ORDER.find(k => nadeBelt[k] > 0);
    if (next) { heldNade = next; nadeSel = next; }
    else { heldNade = null; if (lastWpBeforeNade && WP[lastWpBeforeNade]) ME.wp = lastWpBeforeNade; }
    updateMobileNadeBar();
  }

  function nadeLOS(ax, ay, az, bx, by, bz) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, d = Math.hypot(dx, dy, dz) || 1;
    return wallDist(ax, ay, az, dx / d, dy / d, dz / d) >= d - 0.3;
  }

  function damageBot(bot, dmg, label) {
    if (!bot.alive) return;
    bot.hp -= dmg;
    ME.hitMarker = 0.25; ME.hitHead = false;
    if (bot.hp <= 0) {
      bot.alive = false; bot.respawnAt = performance.now() + 3000;
      SV.kills = (SV.kills || 0) + 1; save();
      killFeed.unshift({ killer: SV.nick, victim: bot.name, weapon: label, head: false, t: 6 });
      if (killFeed.length > 6) killFeed.pop();
    }
  }
  function areaDamage(x, y, z, radius, maxDmg, label, mine) {
    if (!mine) return;
    for (const bot of localBots) {
      if (!bot.alive) continue;
      const d = Math.hypot(bot.x - x, bot.y + 1 - y, bot.z - z);
      if (d < radius && nadeLOS(x, y + 0.2, z, bot.x, bot.y + 1, bot.z)) damageBot(bot, Math.round(maxDmg * (1 - d / radius) + 6), label);
    }
    for (const rp of remotePlayers.values()) {
      if (!rp.alive) continue;
      const d = Math.hypot(rp.x - x, rp.y + 1 - y, rp.z - z);
      if (d < radius && nadeLOS(x, y + 0.2, z, rp.x, rp.y + 1, rp.z)) {
        sendWS({ type: 'hit', targetId: rp.id, damage: Math.round(maxDmg * (1 - d / radius) + 6), head: false, weapon: 'nade_' + label });
      }
    }
    // self damage (light)
    const ds = Math.hypot(ME.x - x, ME.y + 1 - y, ME.z - z);
    if (ds < radius && ME.alive) { ME.damageFlash = 0.3; }
  }

  function burst(x, y, z, n, col, spd, life) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, b = Math.random() * 1.2;
      sparks.push({ x, y, z, vx: Math.cos(a) * spd * (0.3 + Math.random()), vy: b * spd, vz: Math.sin(a) * spd * (0.3 + Math.random()), t: life * (0.5 + Math.random()), col });
    }
  }
  function noiseBurst(dur, vol, lp) {
    try {
      ensureAudio(); if (!actx) return;
      const len = Math.floor(actx.sampleRate * dur);
      const buf = actx.createBuffer(1, len, actx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      const src = actx.createBufferSource(); src.buffer = buf;
      const f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp || 900;
      const g = actx.createGain(); g.gain.value = vol;
      src.connect(f); f.connect(g); g.connect(actx.destination); src.start();
    } catch (e) {}
  }

  function detonateNade(p) {
    const x = p.x, y = Math.max(0.2, p.y), z = p.z;
    const mine = !p.remote;
    const dist = Math.hypot(ME.x - x, ME.z - z);
    if (p.kind === 'he') {
      nadeFx.push({ kind: 'blast', x, y, z, t: 0.55, max: 0.55 });
      burst(x, y, z, 40, [1.0, 0.6, 0.2], 9, 0.9);
      burst(x, y, z, 18, [0.35, 0.35, 0.35], 6, 1.4);
      impactDecals.push({ x, y: 0.02, z, r: 1.6, t: 25, col: [0.08, 0.07, 0.06] });
      noiseBurst(0.9, Math.max(0.08, 0.6 - dist * 0.012), 700);
      areaDamage(x, y, z, 8.5, 78, 'Осколочная', mine);
    } else if (p.kind === 'flash') {
      nadeFx.push({ kind: 'flashpop', x, y, z, t: 0.35, max: 0.35 });
      burst(x, y, z, 24, [1, 1, 0.95], 7, 0.5);
      noiseBurst(0.5, 0.35, 6000);
      // local player blindness: needs line of sight; facing matters
      const eyeY = ME.y + 1.58;
      if (ME.alive && nadeLOS(x, y, z, ME.x, eyeY, ME.z)) {
        const dx = x - ME.x, dz = z - ME.z, d = Math.hypot(dx, dz) || 1;
        const fx = -Math.sin(ME.yaw) * Math.cos(ME.pitch), fz = -Math.cos(ME.yaw) * Math.cos(ME.pitch);
        const facing = (dx * fx + dz * fz) / d;
        const prox = clamp(1 - d / 45, 0.25, 1);
        const strength = (facing > 0.25 ? 1 : facing > -0.3 ? 0.55 : 0.3) * prox;
        const dur = 0.8 + 2.7 * strength;
        if (dur > flashBlind) { flashBlind = dur; flashBlindMax = dur; }
      }
      if (mine) for (const bot of localBots) if (bot.alive && Math.hypot(bot.x - x, bot.z - z) < 22 && nadeLOS(x, y, z, bot.x, bot.y + 1.5, bot.z)) bot.stunUntil = performance.now() + 3000;
    } else if (p.kind === 'smoke') {
      nadeFx.push({ kind: 'smoke', x, y: 0, z, t: 14, max: 14, puffs: Array.from({ length: 16 }, () => ({ ox: (Math.random() - 0.5) * 4.2, oy: 0.8 + Math.random() * 2.6, oz: (Math.random() - 0.5) * 4.2, r: 1.6 + Math.random() * 1.3, ph: Math.random() * 6 })) });
      noiseBurst(1.2, 0.25, 2500);
    } else if (p.kind === 'decoy') {
      nadeFx.push({ kind: 'decoy', x, y: 0.1, z, t: 10, max: 10, next: 0, mine });
    }
  }

  function shatterMolotov(p) {
    nadeFx.push({ kind: 'fire', x: p.x, y: 0, z: p.z, t: 7, max: 7, tick: 0, mine: !p.remote, r: 3.4, seed: Math.random() * 10 });
    burst(p.x, 0.3, p.z, 22, [1.0, 0.55, 0.15], 4, 0.8);
    noiseBurst(0.4, 0.3, 3000);
  }

  function updateNades(dt, now) {
    if (nadeThrowCd > 0) nadeThrowCd -= dt;
    if (flashBlind > 0) flashBlind = Math.max(0, flashBlind - dt);
    for (let i = nadeProj.length - 1; i >= 0; i--) {
      const p = nadeProj[i];
      p.age += dt; p.spin += dt * 9;
      p.vy -= 16 * dt;
      let nx = p.x + p.vx * dt, ny = p.y + p.vy * dt, nz = p.z + p.vz * dt;
      // wall collisions (simple axis probes)
      if (wallDist(p.x, p.y, p.z, Math.sign(p.vx) || 1, 0, 0) < Math.abs(nx - p.x) + 0.15) { p.vx *= -0.45; nx = p.x; }
      if (wallDist(p.x, p.y, p.z, 0, 0, Math.sign(p.vz) || 1) < Math.abs(nz - p.z) + 0.15) { p.vz *= -0.45; nz = p.z; }
      p.x = nx; p.y = ny; p.z = nz;
      let hitGround = false;
      if (p.y <= 0.12) {
        p.y = 0.12; hitGround = true;
        if (Math.abs(p.vy) > 1.2) { p.vy = -p.vy * 0.42; p.vx *= 0.7; p.vz *= 0.7; playTone(700, 0.03, 0.04, 'square'); }
        else { p.vy = 0; p.vx *= 0.86; p.vz *= 0.86; }
      }
      let done = false;
      if (p.kind === 'he' && p.age >= 1.6) { detonateNade(p); done = true; }
      else if (p.kind === 'flash' && p.age >= 1.4) { detonateNade(p); done = true; }
      else if (p.kind === 'smoke' && p.age >= 1.5) { detonateNade(p); done = true; }
      else if (p.kind === 'decoy' && p.age >= 1.2 && (hitGround || p.age > 2.5)) { detonateNade(p); done = true; }
      else if (p.kind === 'molotov' && ((hitGround && p.age > 0.15) || p.age > 2.6)) { shatterMolotov(p); done = true; }
      if (p.age > 6) done = true;
      if (done) nadeProj.splice(i, 1);
    }
    let haze = 0;
    for (let i = nadeFx.length - 1; i >= 0; i--) {
      const f = nadeFx[i];
      f.t -= dt;
      if (f.kind === 'fire') {
        f.tick -= dt;
        if (Math.random() < dt * 30) sparks.push({ x: f.x + (Math.random() - 0.5) * f.r * 1.6, y: 0.2, z: f.z + (Math.random() - 0.5) * f.r * 1.6, vx: (Math.random() - 0.5) * 0.6, vy: 1.5 + Math.random() * 2, vz: (Math.random() - 0.5) * 0.6, t: 0.6 + Math.random() * 0.5, col: Math.random() < 0.5 ? [1, 0.55, 0.1] : [1, 0.85, 0.3] });
        if (f.tick <= 0) {
          f.tick = 0.5;
          if (f.mine) {
            for (const bot of localBots) if (bot.alive && Math.hypot(bot.x - f.x, bot.z - f.z) < f.r) damageBot(bot, 7, 'Молотов');
            for (const rp of remotePlayers.values()) if (rp.alive && Math.hypot(rp.x - f.x, rp.z - f.z) < f.r) sendWS({ type: 'hit', targetId: rp.id, damage: 7, head: false, weapon: 'nade_Молотов' });
          }
          if (ME.alive && Math.hypot(ME.x - f.x, ME.z - f.z) < f.r) ME.damageFlash = Math.max(ME.damageFlash, 0.25);
          if (Math.hypot(ME.x - f.x, ME.z - f.z) < 18) noiseBurst(0.25, 0.06, 1800);
        }
      } else if (f.kind === 'decoy') {
        f.next -= dt;
        if (f.next <= 0 && f.t > 0.8) {
          f.next = 0.09 + Math.random() * 0.16;
          const a = Math.random() * 6.28;
          burst(f.x, 0.3, f.z, 3, [1, 0.85, 0.4], 2, 0.15);
          tracers.push({ x1: f.x, y1: 0.35, z1: f.z, x2: f.x + Math.cos(a) * 30, y2: 0.6 + Math.random(), z2: f.z + Math.sin(a) * 30, t: 0.07, col: [1, 0.9, 0.5] });
          if (Math.hypot(ME.x - f.x, ME.z - f.z) < 60) playShot(WP.ak47);
        }
        if (f.t <= 0) { burst(f.x, 0.3, f.z, 10, [0.8, 0.8, 0.8], 3, 0.5); noiseBurst(0.2, 0.15, 1500); }
      } else if (f.kind === 'smoke') {
        const d = Math.hypot(ME.x - f.x, ME.z - f.z);
        const grow = clamp((f.max - f.t) / 1.2, 0, 1) * clamp(f.t / 2.5, 0, 1);
        if (d < 4.2) haze = Math.max(haze, grow * clamp(1 - (d - 3) / 1.2, 0.4, 1));
      }
      if (f.t <= 0) nadeFx.splice(i, 1);
    }
    smokeHaze += (haze - smokeHaze) * Math.min(1, dt * 5);
    for (let i = impactDecals.length - 1; i >= 0; i--) { impactDecals[i].t -= dt; if (impactDecals[i].t <= 0) impactDecals.splice(i, 1); }
    // stunned bots stand still
    for (const bot of localBots) if (bot.stunUntil && now < bot.stunUntil) { bot.vx = 0; bot.vz = 0; }
  }

  function drawNades3D(VP, now) {
    gl.depthMask(false);
    for (const d of impactDecals) drawBox(VP, d.x, d.y, d.z, d.r, 0.01, d.r, shadowTex, d.col, 1, 1, 0, 0, Math.min(0.8, d.t / 5));
    gl.depthMask(true);
    for (const p of nadeProj) {
      const c = hexRgb(NADE_INFO[p.kind].col);
      if (p.kind === 'molotov') {
        drawBox(VP, p.x, p.y, p.z, 0.12, 0.3, 0.12, whiteTex, [0.55, 0.75, 0.45], 1, 1, p.spin, 0.8);
        drawBox(VP, p.x, p.y + 0.2, p.z, 0.05, 0.1, 0.05, whiteTex, [0.9, 0.85, 0.7], 1, 1, p.spin, 0.3);
      } else {
        drawBox(VP, p.x, p.y, p.z, 0.16, 0.22, 0.16, whiteTex, c, 1, 1, p.spin, 0.6);
        drawBox(VP, p.x, p.y + 0.13, p.z, 0.07, 0.06, 0.07, whiteTex, [0.5, 0.53, 0.58], 1, 1, p.spin, 0.9);
      }
    }
    gl.depthMask(false);
    for (const f of nadeFx) {
      const k = f.t / f.max;
      if (f.kind === 'blast') {
        const pr = (1 - k);
        const r = 0.6 + pr * 4.2;
        drawBox(VP, f.x, f.y + pr * 0.8, f.z, r, r * 0.9, r, whiteTex, [1.0, 0.55 + 0.3 * k, 0.15], 1, 1, pr * 2, 1, k * 0.9);
        drawBox(VP, f.x, f.y + pr * 0.5, f.z, r * 0.55, r * 0.55, r * 0.55, whiteTex, [1.0, 0.95, 0.75], 1, 1, -pr * 3, 1, k);
        const sw = 1 + pr * 12;
        drawBox(VP, f.x, 0.05, f.z, sw, 0.02, sw, shadowTex, [1, 0.8, 0.5], 1, 1, 0, 0, k * 0.6);
      } else if (f.kind === 'flashpop') {
        const r = 0.5 + (1 - k) * 3;
        drawBox(VP, f.x, f.y, f.z, r, r, r, whiteTex, [1, 1, 0.98], 1, 1, 0, 1, k);
      } else if (f.kind === 'fire' && false) {
        const fade = clamp(f.t / 1.2, 0, 1) * clamp((f.max - f.t) / 0.3, 0, 1);
        drawBox(VP, f.x, 0.03, f.z, f.r * 2, 0.02, f.r * 2, shadowTex, [1, 0.45, 0.1], 1, 1, 0, 0, 0.55 * fade);
        for (let i = 0; i < 9; i++) {
          const a = f.seed + i * 0.7, rr2 = (i % 3) * f.r * 0.38;
          const fx = f.x + Math.cos(a) * rr2, fz = f.z + Math.sin(a) * rr2;
          const hgt = (0.7 + 0.5 * Math.sin(now * 0.012 + i * 1.7)) * fade;
          drawBox(VP, fx, hgt * 0.5, fz, 0.55, hgt, 0.55, whiteTex, i % 2 ? [1.0, 0.45, 0.08] : [1.0, 0.75, 0.2], 1, 1, a, 1, 0.75 * fade);
        }
        for (let i = 0; i < 3; i++) drawBox(VP, f.x + Math.sin(now * 0.001 + i) * 0.8, 1.8 + i * 0.7 + (1 - k), f.z + Math.cos(now * 0.0013 + i) * 0.8, 1.6, 1.0, 1.6, whiteTex, [0.18, 0.17, 0.16], 1, 1, i, 0, 0.35 * fade);
      } else if (f.kind === 'smoke' && false) {
        const grow = clamp((f.max - f.t) / 1.2, 0.15, 1);
        const fade = clamp(f.t / 2.5, 0, 1);
        for (const pf of f.puffs) {
          const wob = Math.sin(now * 0.0008 + pf.ph) * 0.15;
          const s = pf.r * 2 * grow;
          drawBox(VP, f.x + pf.ox * grow, pf.oy * grow + wob, f.z + pf.oz * grow, s, s * 0.85, s, whiteTex, [0.62, 0.66, 0.72], 1, 1, pf.ph + now * 0.0001, 0.05, 0.62 * fade);
        }
        drawBox(VP, f.x, 1.8 * grow, f.z, 6.5 * grow, 3.4 * grow, 6.5 * grow, whiteTex, [0.58, 0.62, 0.68], 1, 1, 0.4, 0.05, 0.5 * fade);
      } else if (f.kind === 'decoy') {
        drawBox(VP, f.x, 0.12, f.z, 0.16, 0.22, 0.16, whiteTex, hexRgb(NADE_INFO.decoy.col), 1, 1, 0, 0.6, 1);
        if (Math.sin(now * 0.05) > 0) drawBox(VP, f.x, 0.35, f.z, 0.25, 0.25, 0.25, whiteTex, [1, 0.9, 0.5], 1, 1, 0, 1, 0.8);
      }
    }
    gl.depthMask(true);
  }

  function drawNadeGlyph(kind, x, y, s) {
    const info = NADE_INFO[kind];
    H2.save(); H2.translate(x, y); H2.scale(s, s);
    if (kind === 'molotov') {
      H2.fillStyle = 'rgba(130,180,120,.9)'; H2.beginPath(); H2.roundRect(-6, -8, 12, 22, 3); H2.fill();
      H2.fillStyle = '#b86a1a'; H2.fillRect(-5, 0, 10, 13);
      H2.fillStyle = '#e8dcc0'; H2.fillRect(-2, -14, 4, 7);
      H2.fillStyle = '#ffb020'; H2.beginPath(); H2.ellipse(0, -17, 3, 5, 0, 0, 7); H2.fill();
    } else {
      const g = H2.createRadialGradient(-3, -4, 1, 0, 0, 12);
      g.addColorStop(0, vmShade(info.col, 0.5)); g.addColorStop(1, vmShade(info.col, -0.4));
      H2.fillStyle = g; H2.beginPath(); H2.ellipse(0, 2, 8, 11, 0, 0, 7); H2.fill();
      H2.fillStyle = '#aab2bf'; H2.fillRect(-3, -12, 6, 5);
      H2.strokeStyle = '#d4dae4'; H2.lineWidth = 1.5; H2.beginPath(); H2.arc(-6, -11, 3, 0, 7); H2.stroke();
      H2.fillStyle = vmShade(info.col, 0.6); H2.fillRect(-8, 0, 16, 3);
    }
    H2.restore();
  }

  function drawNadeHUD(W, H, dpr) {
    // overlays
    if (smokeHaze > 0.02) {
      H2.fillStyle = 'rgba(150,158,170,' + (smokeHaze * 0.88).toFixed(3) + ')';
      H2.fillRect(0, 0, W, H);
    }
    if (flashBlind > 0) {
      const a = clamp(flashBlind / Math.max(0.6, flashBlindMax * 0.55), 0, 1);
      H2.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')';
      H2.fillRect(0, 0, W, H);
    }
    if (!ME.alive) return;
    return; // V4: belt is a DOM bar (#nadeBar) with tappable buttons
    // belt bottom-right above weapon panel
    const n = NADE_ORDER.length;
    const portrait = H > W;
    const cw = (portrait ? 44 : 58) * dpr, ch = (portrait ? 46 : 56) * dpr, gap = 6 * dpr;
    const total = n * cw + (n - 1) * gap;
    const x0 = W - 16 * dpr - total, y0 = H - (portrait ? 400 : 150) * dpr;
    H2.textAlign = 'center';
    NADE_ORDER.forEach((k, i) => {
      const x = x0 + i * (cw + gap), cnt = nadeBelt[k] || 0;
      const active = heldNade === k;
      H2.fillStyle = active ? 'rgba(56,189,248,.35)' : 'rgba(10,14,28,.72)';
      H2.beginPath(); H2.roundRect(x, y0, cw, ch, 9 * dpr); H2.fill();
      H2.strokeStyle = active ? '#38bdf8' : 'rgba(255,255,255,.14)'; H2.lineWidth = (active ? 2.2 : 1) * dpr; H2.stroke();
      H2.globalAlpha = cnt > 0 ? 1 : 0.3;
      drawNadeGlyph(k, x + cw / 2, y0 + ch * 0.42, dpr * (portrait ? 0.8 : 1));
      H2.globalAlpha = 1;
      H2.fillStyle = cnt > 0 ? '#e2e8f0' : '#64748b';
      H2.font = '700 ' + Math.round((portrait ? 9 : 10.5) * dpr) + 'px system-ui, sans-serif';
      H2.fillText(NADE_INFO[k].short, x + cw / 2, y0 + ch - 6 * dpr);
      if (!MOBILE && !portrait) {
        H2.fillStyle = '#ffd24a'; H2.font = '800 ' + Math.round(10 * dpr) + 'px system-ui, sans-serif';
        H2.fillText(NADE_INFO[k].key, x + 9 * dpr, y0 + 12 * dpr);
      }
      H2.fillStyle = cnt > 0 ? '#3dff7a' : '#ff4d4d';
      H2.font = '800 ' + Math.round(10 * dpr) + 'px system-ui, sans-serif';
      H2.fillText('×' + cnt, x + cw - 11 * dpr, y0 + 12 * dpr);
    });
    if (!MOBILE && !portrait) {
      H2.fillStyle = 'rgba(226,232,240,.75)'; H2.font = '600 ' + Math.round(11 * dpr) + 'px system-ui, sans-serif';
      H2.fillText('G — гранаты' + (heldNade ? ' · ЛКМ — бросить ' + NADE_INFO[heldNade].n : ''), x0 + total / 2, y0 - 7 * dpr);
    }
    if (heldNade) {
      H2.fillStyle = '#38bdf8'; H2.font = '800 ' + Math.round(15 * dpr) + 'px system-ui, sans-serif';
      H2.fillText(NADE_INFO[heldNade].n, W / 2, H * 0.5 + 60 * dpr);
    }
    H2.textAlign = 'left';
  }

  function updateActionButtons() {
    const hint = $('nadeHint');
    if (hint) {
      hint.classList.toggle('on', Boolean(heldNade) && inGame && ME.alive);
      if (heldNade && $('nadeHintName')) $('nadeHintName').textContent = NADE_INFO[heldNade].n + ' в руке';
      const sp = hint.querySelector('span');
      if (sp) sp.textContent = MOBILE ? 'Нажми «БРОСИТЬ» чтобы кинуть · нажми ещё раз на гранату или «Сменить оружие», чтобы вернуться' : 'Нажми ЛКМ (ОГОНЬ / БРОСОК) чтобы кинуть · нажми ещё раз на гранату или клавишу оружия, чтобы вернуться';
    }
    const mf = $('mFire');
    if (mf) { mf.textContent = heldNade ? 'БРОСИТЬ' : 'Огонь'; mf.classList.toggle('throw', Boolean(heldNade)); }
    const mt = $('mThrow');
    if (mt) mt.classList.toggle('on', Boolean(heldNade) && MOBILE && inGame);
    const mc = $('mCrouch');
    if (mc) mc.classList.toggle('on', crouchToggle);
    const pc = $('pcCrouchHint');
    if (pc) pc.classList.toggle('on', crouchToggle);
  }
  function updateMobileNadeBar() {
    updateActionButtons();
    const nb = document.getElementById('nadeBar');
    if (nb) nb.querySelectorAll('[data-nade]').forEach(b => {
      const k = b.dataset.nade, cnt = nadeBelt[k] || 0;
      b.classList.toggle('on', heldNade === k);
      b.classList.toggle('empty', cnt <= 0);
      const i = b.querySelector('i'); if (i) { i.textContent = '×' + cnt; i.style.color = cnt > 0 ? '#3dff7a' : '#ff4d4d'; }
      const cv = b.querySelector('canvas');
      if (cv && !cv.dataset.drawn && window.MS_ART && window.MS_ART.drawGrenadeArt) { window.MS_ART.drawGrenadeArt(cv, k); cv.dataset.drawn = '1'; }
    });
    const bar = document.getElementById('mNadeBar');
    if (!bar) return;
    bar.querySelectorAll('[data-nade]').forEach(b => {
      const k = b.dataset.nade;
      b.classList.toggle('on', heldNade === k);
      b.classList.toggle('empty', (nadeBelt[k] || 0) <= 0);
    });
  }

  /* ================= SHOOTING ================= */
  function fireWeapon() {
    if (!inGame || !ME.alive || ME.fireCd > 0 || ME.reloading > 0) return;
    if (heldNade) { tryThrowHeld(); return; }
    const wp = WP[ME.wp];
    if (!wp) return;
    if (wp.melee) { vmSlashSide = -vmSlashSide; VM.slashSide = vmSlashSide; }
    VM.inspectAt = -1;
    if (!wp.melee) {
      if ((ME.ammo[ME.wp] || 0) <= 0) { startReload(); return; }
      ME.ammo[ME.wp] -= 1;
      ME.muzzlePulse = 1.0;
      shells.push({ x: 0, y: 0, vx: 130 + Math.random() * 90, vy: -190 - Math.random() * 90, rot: Math.random() * 6, vr: 14, t: 0.7 });
    }
    ME.fireCd = wp.rate;
    ME.recoil = Math.min(0.18, ME.recoil + wp.rec);
    ME.swing = wp.melee ? 1 : 0;
    ensureAudio();
    playShot(wp);

    const eyeY = ME.y + (ME.crouch ? 1.15 : 1.58);
    const cy = Math.cos(ME.yaw), sy = Math.sin(ME.yaw);
    const cp = Math.cos(ME.pitch), sp = Math.sin(ME.pitch);
    const bdx = -sy * cp, bdy = sp, bdz = -cy * cp;

    sendWS({ type: 'shoot', weapon: ME.wp, ox: ME.x, oy: eyeY, oz: ME.z, dx: bdx, dy: bdy, dz: bdz });

    const maxRange = wp.melee ? 2.8 : 130;
    for (let pel = 0; pel < wp.pel; pel++) {
      const spr = (ME.scoped ? wp.spr * 0.25 : wp.spr) * (ME.crouch ? 0.62 : 1);
      let dx = bdx + (Math.random() - 0.5) * spr * 2;
      let dy = bdy + (Math.random() - 0.5) * spr * 2;
      let dz = bdz + (Math.random() - 0.5) * spr * 2;
      const len = Math.hypot(dx, dy, dz) || 1;
      dx /= len; dy /= len; dz /= len;

      const wDist = Math.min(maxRange, wallDist(ME.x, eyeY, ME.z, dx, dy, dz));
      let hitT = wDist, hitTarget = null, hitHead = false, isBot = false;

      for (const rp of remotePlayers.values()) {
        if (!rp.alive) continue;
        const th = rayBox(ME.x, eyeY, ME.z, dx, dy, dz, rp.x, rp.y + 1.58, rp.z, 0.48, 0.42, 0.48);
        if (th > 0 && th < hitT) { hitT = th; hitTarget = rp; hitHead = true; isBot = false; }
        const tb = rayBox(ME.x, eyeY, ME.z, dx, dy, dz, rp.x, rp.y + 0.85, rp.z, 0.72, 1.18, 0.72);
        if (tb > 0 && tb < hitT) { hitT = tb; hitTarget = rp; hitHead = false; isBot = false; }
      }
      for (const bot of localBots) {
        if (!bot.alive) continue;
        const th = rayBox(ME.x, eyeY, ME.z, dx, dy, dz, bot.x, bot.y + 1.58, bot.z, 0.52, 0.46, 0.52);
        if (th > 0 && th < hitT) { hitT = th; hitTarget = bot; hitHead = true; isBot = true; }
        const tb = rayBox(ME.x, eyeY, ME.z, dx, dy, dz, bot.x, bot.y + 0.85, bot.z, 0.78, 1.20, 0.78);
        if (tb > 0 && tb < hitT) { hitT = tb; hitTarget = bot; hitHead = false; isBot = true; }
      }

      const hx = ME.x + dx * hitT, hy = eyeY + dy * hitT, hz = ME.z + dz * hitT;
      if (!wp.melee) {
        tracers.push({ x1: ME.x + cy * 0.22, y1: eyeY - 0.14, z1: ME.z - sy * 0.22, x2: hx, y2: hy, z2: hz, t: 0.09, col: [1.0, 0.92, 0.55] });
        if (hitT < maxRange - 0.5) spawnSparks(hx, hy, hz, hitTarget ? [1.0, 0.35, 0.25] : [1.0, 0.86, 0.45]);
        if (!hitTarget && hitT < maxRange - 0.5 && impactDecals.length < 80) impactDecals.push({ x: hx, y: Math.max(0.02, hy), z: hz, r: 0.16, t: 18, col: [0.05, 0.05, 0.05] });
      }

      if (hitTarget) {
        const dmg = Math.round(wp.dmg * (hitHead ? wp.hs : 1));
        if (isBot) {
          hitTarget.hp -= dmg;
          ME.hitMarker = 0.25; ME.hitHead = hitHead;
          playTone(hitHead ? 1180 : 620, 0.07, 0.15, 'triangle');
          if (hitTarget.hp <= 0) {
            hitTarget.alive = false; hitTarget.respawnAt = performance.now() + 3000;
            SV.kills = (SV.kills || 0) + 1; save();
            const rew = (wp.cls === 'shotgun' || wp.melee ? 600 : (wp.cls === 'smg' || wp.cls === 'pistol' ? 500 : 300)) + (hitHead ? 150 : 0);
            ME.money = Math.min(16000, (ME.money || 0) + rew);
            killFeed.unshift({ killer: SV.nick, victim: hitTarget.name, weapon: wp.n, head: hitHead, t: 6 });
            if (killFeed.length > 6) killFeed.pop();
          }
        } else {
          sendWS({ type: 'hit', targetId: hitTarget.id, damage: dmg, head: hitHead, weapon: ME.wp });
        }
      }
    }
    ME.pitch = clamp(ME.pitch + wp.rec * 0.45, -1.45, 1.45);
  }

  function startReload() {
    const wp = WP[ME.wp];
    if (!wp || wp.melee || ME.reloading > 0) return;
    if ((ME.ammo[ME.wp] || 0) >= wp.mag || (ME.reserve[ME.wp] || 0) <= 0) return;
    ME.reloading = wp.rel; ME.scoped = false; playTone(280, 0.09, 0.1, 'square');
  }

  function switchSlot(slot) {
    const id = SV.ld[slot];
    if (heldNade) { holsterNade(); vmStartDraw(); if (id === ME.wp) { updateActionButtons(); return; } }
    if (!id || !WP[id] || id === ME.wp) return;
    vmStartDraw();
    ME.wp = id; ME.reloading = 0; ME.scoped = false; SV.eq = id;
    if (slot === 1) lastPrimaryWeapon = id;
    save();
    playTone(420, 0.05, 0.08, 'triangle');
  }
  function switchPrimary() { switchSlot(1); }
  function interactDoor() {
    if (!inGame || !ME.alive) return;
    let door = null, nearest = 4.4;
    for (const box of mapBoxes) {
      if (!box.door) continue;
      const distance = Math.hypot(ME.x - box.x, ME.z - box.z);
      if (distance < nearest) { nearest = distance; door = box; }
    }
    if (!door) { toast('Подойди ближе к двери'); return; }
    door.open = !door.open; door.col = !door.open;
    if (window.MS3D && window.MS3D.setDoorOpen) window.MS3D.setDoorOpen(door.door, door.open);
    toast(door.open ? 'Дверь открыта' : 'Дверь закрыта');
  }

  /* ================= INPUT ================= */
  const keys = {};
  let crouchToggle = false;
  let firing = false, chatOpen = false, buyMenuOpen = false, buyCat = 'rifle', showScoreboard = false, pointerLocked = false;

  function fmtMoney(v) { return '$' + Math.round(Number(v) || 0).toLocaleString('ru-RU').replace(/\u00a0/g, ' '); }
  function openBuyMenu() {
    if (!inGame) return;
    buyMenuOpen = true; firing = false; ME.scoped = false;
    for (const k in keys) keys[k] = false;
    if (document.pointerLockElement) document.exitPointerLock();
    const hint = $('lockHint'); if (hint) hint.style.display = 'none';
    const bm = $('buyMenu'); if (bm) bm.classList.add('open');
    renderBuyMenu();
  }
  function closeBuyMenu(relock) {
    buyMenuOpen = false;
    const bm = $('buyMenu'); if (bm) bm.classList.remove('open');
    if (relock && inGame && !MOBILE && !chatOpen) {
      try { const pr = glc.requestPointerLock?.(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}
    } else if (inGame && !MOBILE && !pointerLocked && !chatOpen) {
      const hint = $('lockHint'); if (hint) hint.style.display = 'flex';
    }
  }
  function toggleBuyMenu() { if (buyMenuOpen) closeBuyMenu(true); else openBuyMenu(); }

  const BUY_GEAR = [
    { id:'armor',   n:'Бронежилет',           price:650,  ico:'🛡', tag:'Восстанавливает 100 брони (защита от урона)' },
    { id:'helmet',  n:'Бронежилет + шлем',    price:1000, ico:'🪖', tag:'100 брони + защита головы' },
    { id:'nades',   n:'Комплект всех гранат', price:600,  ico:'💣', tag:'HE + Флешка + Молик + Ложная + Дым' },
    { id:'ammo',    n:'Полный боекомплект',   price:200,  ico:'🔋', tag:'Пополняет магазин и запас текущего оружия' },
    { id:'nade_he', n:'Осколочная (HE)',      price:300,  ico:'💥', tag:'Мощный взрыв по площади' },
    { id:'nade_sm', n:'Дымовая граната',      price:250,  ico:'🌫', tag:'Плотная дымовая завеса' }
  ];

  function buyMatchWeapon(wpId) {
    const w = WP[wpId];
    if (!w) return;
    if (ME.wp === wpId && (ME.ammo[wpId] || 0) >= w.mag && (ME.reserve[wpId] || 0) >= w.res) {
      toast(w.n + ' уже в руках');
      return;
    }
    const slot = actionSlotOf(w);
    const alreadyOwned = SV.ld[slot] === wpId;
    const cost = alreadyOwned ? 0 : (w.price || 0);
    if ((ME.money || 0) < cost) { toast('Не хватает денег (' + fmtMoney(cost) + ')'); playTone(160, 0.12, 0.12, 'sawtooth'); return; }
    ME.money -= cost;
    SV.ld[slot] = wpId;
    SV.eq = wpId;
    ME.wp = wpId;
    ME.ammo[wpId] = w.mag;
    ME.reserve[wpId] = w.res;
    ME.reloading = 0; ME.scoped = false;
    if (heldNade) holsterNade();
    vmStartDraw();
    save();
    playTone(680, 0.08, 0.14, 'triangle');
    setTimeout(() => playTone(920, 0.09, 0.14, 'triangle'), 70);
    toast((cost > 0 ? 'Куплено: ' : 'Выбрано: ') + w.n);
    renderBuyMenu();
  }

  function buyMatchGear(gid) {
    const item = BUY_GEAR.find(x => x.id === gid);
    if (!item) return;
    if ((ME.money || 0) < item.price) { toast('Не хватает денег (' + fmtMoney(item.price) + ')'); playTone(160, 0.12, 0.12, 'sawtooth'); return; }
    if (gid === 'armor') {
      if (ME.armor >= 100) { toast('Броня уже полная'); return; }
      ME.money -= item.price; ME.armor = 100;
    } else if (gid === 'helmet') {
      if (ME.armor >= 100 && ME.helmet) { toast('Броня и шлем уже надеты'); return; }
      ME.money -= item.price; ME.armor = 100; ME.helmet = true;
    } else if (gid === 'nades') {
      ME.money -= item.price; refillNades(); updateMobileNadeBar();
    } else if (gid === 'ammo') {
      const w = WP[ME.wp];
      if (!w || w.melee) { toast('Выберите огнестрельное оружие'); return; }
      ME.money -= item.price; ME.ammo[ME.wp] = w.mag; ME.reserve[ME.wp] = w.res;
    } else if (gid === 'nade_he') {
      ME.money -= item.price; nadeBelt.he = (nadeBelt.he || 0) + 1; updateMobileNadeBar();
    } else if (gid === 'nade_sm') {
      ME.money -= item.price; nadeBelt.smoke = (nadeBelt.smoke || 0) + 1; updateMobileNadeBar();
    }
    playTone(760, 0.09, 0.14, 'triangle');
    toast('Куплено: ' + item.n);
    renderBuyMenu();
  }

  function renderBuyMenu() {
    const grid = $('bmGrid');
    if (!grid) return;
    const mEl = $('bmMoney'); if (mEl) mEl.textContent = fmtMoney(ME.money);
    const aEl = $('bmArmor'); if (aEl) aEl.textContent = (ME.helmet ? '🪖 Шлем + броня: ' : '🛡 Броня: ') + Math.round(ME.armor || 0);
    document.querySelectorAll('#bmTabs .bm-tab').forEach(t => t.classList.toggle('on', t.dataset.cat === buyCat));

    if (buyCat === 'gear') {
      grid.innerHTML = BUY_GEAR.map(g => {
        const can = (ME.money || 0) >= g.price;
        return '<button type="button" class="bm-card' + (can ? '' : ' locked') + '" data-buygear="' + g.id + '">' +
          '<div class="bm-eq-ico">' + g.ico + '</div>' +
          '<div class="bm-top"><div class="bm-name">' + esc(g.n) + '</div><div class="bm-price">' + fmtMoney(g.price) + '</div></div>' +
          '<div class="bm-tag">' + esc(g.tag) + '</div>' +
          '<div class="bm-badge"><span class="bm-st-buy">' + (can ? 'Купить' : 'Недостаточно $') + '</span></div></button>';
      }).join('');
      grid.querySelectorAll('[data-buygear]').forEach(b => b.addEventListener('click', () => buyMatchGear(b.dataset.buygear)));
      return;
    }

    const list = Object.values(WP).filter(w => w.cat === buyCat);
    grid.innerHTML = list.map(w => {
      const inHand = ME.wp === w.id;
      const slot = actionSlotOf(w);
      const inSlot = SV.ld[slot] === w.id;
      const cost = inSlot ? 0 : (w.price || 0);
      const can = (ME.money || 0) >= cost;
      const dmgPct = Math.min(100, Math.round((w.dmg * (w.pel > 1 ? 3.8 : 1)) / 1.1));
      const ratePct = Math.min(100, Math.round((1 / Math.max(0.05, w.rate)) * 5.2));
      const accPct = Math.min(100, Math.round(100 - w.spr * 1900));
      const magPct = Math.min(100, Math.round((w.mag / 50) * 100));
      const cls = inHand ? ' active' : inSlot ? ' owned' : (!can ? ' locked' : '');
      const actionText = slot === 1 && !inSlot ? 'Купить и заменить основное' : 'Купить и взять';
      const stHtml = inHand ? '<span class="bm-st-hand">✓ В руках</span>' : inSlot ? '<span class="bm-st-slot">✓ В слоте (взять)</span>' : (can ? '<span class="bm-st-buy">' + actionText + '</span>' : '<span style="color:#ff6b78">Недостаточно $</span>');
      return '<button type="button" class="bm-card' + cls + '" data-buywp="' + w.id + '">' +
        '<canvas width="320" height="140" data-bmart="' + w.id + '"></canvas>' +
        '<div class="bm-top"><div class="bm-name">' + esc(w.n) + '</div><div class="bm-price">' + (inSlot ? 'В слоте' : fmtMoney(w.price)) + '</div></div>' +
        '<div class="bm-tag">' + esc(w.tag || '') + '</div>' +
        '<div class="bm-bars">' +
          '<div class="bm-bar-row"><span>Урон</span><div class="bm-bar-track"><div class="bm-bar-fill" style="width:' + dmgPct + '%"></div></div></div>' +
          '<div class="bm-bar-row"><span>Темп</span><div class="bm-bar-track"><div class="bm-bar-fill" style="width:' + ratePct + '%"></div></div></div>' +
          '<div class="bm-bar-row"><span>Точность</span><div class="bm-bar-track"><div class="bm-bar-fill" style="width:' + accPct + '%"></div></div></div>' +
          '<div class="bm-bar-row"><span>Магазин ' + w.mag + '</span><div class="bm-bar-track"><div class="bm-bar-fill" style="width:' + magPct + '%"></div></div></div>' +
        '</div>' +
        '<div class="bm-badge">' + stHtml + '<span>Слот ' + slot + (slot === 1 ? ' · основное' : slot === 2 ? ' · пистолет' : ' · нож') + '</span></div></button>'; 
    }).join('');
    grid.querySelectorAll('canvas[data-bmart]').forEach(c => {
      const id = c.dataset.bmart;
      const sid = SV.eqSkins[id];
      const sk = (typeof sid === 'number') ? window.MS_CASES.SKINS[sid] : null;
      const model = sk ? sk.t : (WP_ART_MODEL[id] || id);
      if (window.MS_ART) window.MS_ART.drawSkinIcon(c, { t: model, col: sk ? sk.col : undefined, pat: sk ? sk.pat : 'grad' }, sk ? window.MS_CASES.RAR[sk.ri].c : '#38bdf8');
    });
    grid.querySelectorAll('[data-buywp]').forEach(b => b.addEventListener('click', () => buyMatchWeapon(b.dataset.buywp)));
  }

  document.addEventListener('pointerlockchange', () => {
    pointerLocked = document.pointerLockElement === glc;
    const hint = $('lockHint');
    if (hint) hint.style.display = (inGame && !MOBILE && !pointerLocked && !chatOpen && !buyMenuOpen) ? 'flex' : 'none';
  });

  window.addEventListener('keydown', (e) => {
    if (!inGame) return;
    if (e.target === $('chatSearchInput')) {
      if (e.code === 'Escape') { $('chatSearchWrap').classList.add('hidden'); $('chatSearchToggle').classList.remove('search-on'); $('chatSearchInput').value = ''; renderChatLines(); e.preventDefault(); }
      return;
    }
    if (e.code === 'Enter') {
      if (!chatOpen) {
        chatOpen = true;
        if (document.pointerLockElement) document.exitPointerLock();
        $('chatInputWrap').classList.add('on');
        $('chatInput').focus();
      } else {
        const val = $('chatInput').value.trim();
        if (val) sendWS({ type: 'chat', text: val });
        $('chatInput').value = '';
        chatOpen = false;
        $('chatInputWrap').classList.remove('on');
        if (!MOBILE) glc.requestPointerLock?.();
      }
      e.preventDefault();
      return;
    }
    if (chatOpen) {
      if (e.code === 'Escape') { chatOpen = false; $('chatInputWrap').classList.remove('on'); }
      return;
    }
    if (e.ctrlKey && e.code === 'KeyF' && !buyMenuOpen) {
      const searchWrap = $('chatSearchWrap');
      searchWrap.classList.remove('hidden'); $('chatSearchToggle').classList.add('search-on');
      if (document.pointerLockElement) document.exitPointerLock();
      $('chatSearchInput').focus(); e.preventDefault(); return;
    }
    if (e.code === 'KeyB' && !e.repeat) { toggleBuyMenu(); e.preventDefault(); return; }
    if (buyMenuOpen) {
      if (e.code === 'Escape') { closeBuyMenu(true); e.preventDefault(); }
      return;
    }
    if (e.code === 'KeyC') {
      voiceKeyHeld = true;
      if (voiceEnabled) voiceSetTalking(true);
      else if (!voicePending) enableVoice(true);
      e.preventDefault(); return;
    }
    keys[e.code] = true;
    if (e.code === 'Tab') { showScoreboard = true; e.preventDefault(); }
    if (e.code === 'KeyR') startReload();
    if (e.code === 'KeyF') { vmInspect(); e.preventDefault(); }
    if (e.code === 'KeyE' && !e.repeat) { interactDoor(); e.preventDefault(); }
    if ((e.code === 'ControlLeft' || e.code === 'ControlRight') && !e.repeat) { crouchToggle = !crouchToggle; }
    if (e.code === 'ControlLeft' || e.code === 'ControlRight') e.preventDefault();
    if (e.code === 'Digit1') switchPrimary();
    if (e.code === 'Digit2') switchSlot(2);
    if (e.code === 'Digit3') switchSlot(3);
    if (e.code === 'Digit4' && !e.repeat) cycleNade();
    if (e.code === 'KeyG') cycleNade();
    if (e.code === 'Digit6') selectNade('he');
    if (e.code === 'Digit7') selectNade('flash');
    if (e.code === 'Digit8') selectNade('molotov');
    if (e.code === 'Digit9') selectNade('decoy');
    if (e.code === 'Digit0') selectNade('smoke');
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'KeyC') { voiceKeyHeld = false; voiceSetTalking(false); }
    if (e.code === 'Tab') showScoreboard = false;
  });
  window.addEventListener('blur', () => { voiceKeyHeld = false; voiceSetTalking(false); });

  glc.addEventListener('mousedown', (e) => {
    if (!inGame || chatOpen || buyMenuOpen) return;
    ensureAudio();
    if (!MOBILE && !pointerLocked) { try { const pr = glc.requestPointerLock?.(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {} return; }
    if (e.button === 0) { firing = true; fireWeapon(); }
    if (e.button === 2) { const wp = WP[ME.wp]; if (wp && wp.scope) ME.scoped = !ME.scoped; }
  });
  window.addEventListener('mouseup', (e) => { if (e.button === 0) firing = false; });
  glc.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('mousemove', (e) => {
    if (!inGame || !pointerLocked || chatOpen || buyMenuOpen) return;
    const sens = ME.scoped ? 0.0009 : 0.0022;
    ME.yaw -= e.movementX * sens;
    ME.pitch = clamp(ME.pitch - e.movementY * sens, -1.45, 1.45);
    VM.swayX = clamp((VM.swayX || 0) + e.movementX * 0.012, -1.4, 1.4);
    VM.swayY = clamp((VM.swayY || 0) + e.movementY * 0.012, -1.0, 1.0);
  });

  let joyVec = { x: 0, y: 0 }, joyTouchId = null, lookTouchId = null, lookLastX = 0, lookLastY = 0;
  function initMobileControls() {
    const joy = $('mJoy'), knob = $('mKnob');
    if (!joy) return;
    joy.addEventListener('touchstart', (e) => { joyTouchId = e.changedTouches[0].identifier; e.preventDefault(); }, { passive: false });
    joy.addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier !== joyTouchId) continue;
        const r = joy.getBoundingClientRect();
        let dx = (t.clientX - (r.left + r.width / 2)) / (r.width * 0.42);
        let dy = (t.clientY - (r.top + r.height / 2)) / (r.height * 0.42);
        const l = Math.hypot(dx, dy);
        if (l > 1) { dx /= l; dy /= l; }
        joyVec.x = dx; joyVec.y = dy;
        knob.style.transform = 'translate(' + (dx*32) + 'px,' + (dy*32) + 'px)';
      }
      e.preventDefault();
    }, { passive: false });
    const endJoy = (e) => { for (const t of e.changedTouches) if (t.identifier === joyTouchId) { joyTouchId = null; joyVec.x = 0; joyVec.y = 0; knob.style.transform = ''; } };
    joy.addEventListener('touchend', endJoy); joy.addEventListener('touchcancel', endJoy);

    glc.addEventListener('touchstart', (e) => {
      if (!inGame) return;
      ensureAudio();
      const t = e.changedTouches[0];
      if (lookTouchId === null) { lookTouchId = t.identifier; lookLastX = t.clientX; lookLastY = t.clientY; }
    }, { passive: true });
    glc.addEventListener('touchmove', (e) => {
      if (!inGame) return;
      for (const t of e.changedTouches) {
        if (t.identifier !== lookTouchId) continue;
        const dx = t.clientX - lookLastX, dy = t.clientY - lookLastY;
        lookLastX = t.clientX; lookLastY = t.clientY;
        const sens = ME.scoped ? 0.0022 : 0.0052;
        ME.yaw -= dx * sens; ME.pitch = clamp(ME.pitch - dy * sens, -1.45, 1.45);
      }
    }, { passive: true });
    const endLook = (e) => { for (const t of e.changedTouches) if (t.identifier === lookTouchId) lookTouchId = null; };
    glc.addEventListener('touchend', endLook); glc.addEventListener('touchcancel', endLook);

    $('mFire').addEventListener('touchstart', (e) => { ensureAudio(); firing = true; fireWeapon(); e.preventDefault(); }, { passive: false });
    $('mFire').addEventListener('touchend', () => { firing = false; });
    $('mReload').addEventListener('click', startReload);
    $('mJump').addEventListener('click', () => { if (ME.onGround) { ME.vy = 6.2; ME.onGround = false; } });
    $('mScope').addEventListener('click', () => { const wp = WP[ME.wp]; if (wp && wp.scope) ME.scoped = !ME.scoped; });
    $('mNextWp').addEventListener('click', () => { switchSlot((actionSlotOf(ME.wp) % 3) + 1); });
    document.querySelectorAll('#nadeBar [data-nade]').forEach(b => {
      const pick = (e) => { e.preventDefault(); e.stopPropagation(); ensureAudio(); selectNade(b.dataset.nade); updateMobileNadeBar(); };
      b.addEventListener('click', pick);
    });
    const mInspect = $('mInspect');
    if (mInspect) mInspect.addEventListener('click', (e) => { e.stopPropagation(); vmInspect(); });
    const mCrouch = $('mCrouch');
    if (mCrouch) mCrouch.addEventListener('click', (e) => { e.stopPropagation(); crouchToggle = !crouchToggle; updateActionButtons(); });
    const mThrow = $('mThrow');
    if (mThrow) mThrow.addEventListener('touchstart', (e) => { ensureAudio(); if (heldNade) tryThrowHeld(); updateMobileNadeBar(); e.preventDefault(); e.stopPropagation(); }, { passive: false });
    if (mThrow) mThrow.addEventListener('click', (e) => { if (!MOBILE) return; });
    const mNade = $('mNade');
    if (mNade) mNade.addEventListener('click', () => { ensureAudio(); if (heldNade) tryThrowHeld(); else cycleNade(); });
    document.querySelectorAll('#mNadeBar [data-nade]').forEach(b => b.addEventListener('click', () => { ensureAudio(); selectNade(b.dataset.nade); }));
  }

  /* ================= RENDER FRAME ================= */
  let lastT = performance.now(), lastNetSync = 0;

  function resize() {
    // Full native devicePixelRatio (up to 3x) for crisp Full HD+ on phones and 1080p+ desktops,
    // with a safety cap on total pixels to keep mobile GPU memory sane.
    let dpr = Math.min(window.devicePixelRatio || 1, 3);
    const w = Math.max(320, window.innerWidth), h = Math.max(240, window.innerHeight);
    const MAX_PX = 9.0e6;
    if (w * h * dpr * dpr > MAX_PX) dpr = Math.max(1, Math.sqrt(MAX_PX / (w * h)));
    hudc.width = Math.floor(w * dpr); hudc.height = Math.floor(h * dpr);
    if (window.MS3D) {
      window.MS3D.resize(w, h);
    } else {
      glc.width = Math.floor(w * dpr); glc.height = Math.floor(h * dpr);
      if (gl) gl.viewport(0, 0, glc.width, glc.height);
    }
  }
  window.addEventListener('resize', resize);

  function bindCube() {
    gl.bindBuffer(gl.ARRAY_BUFFER, cubeVbo);
    gl.enableVertexAttribArray(loc.aPos);
    gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, cubeNbo);
    gl.enableVertexAttribArray(loc.aNorm);
    gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, cubeUbo);
    gl.enableVertexAttribArray(loc.aUv);
    gl.vertexAttribPointer(loc.aUv, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, cubeIbo);
  }

  function drawBox(vp, x, y, z, w, h, d, tex, tint, uvx = 1, uvy = 1, ry = 0, spec = 0.25, alpha = 1.0) {
    const m = boxModel(x, y, z, w, h, d, ry);
    gl.uniformMatrix4fv(loc.uModel, false, m);
    gl.uniformMatrix4fv(loc.uMVP, false, vp);
    gl.uniform2f(loc.uUvScale, uvx, uvy);
    gl.uniform3fv(loc.uTint, tint);
    gl.uniform1f(loc.uSpec, spec);
    gl.uniform1f(loc.uAlpha, alpha);
    gl.bindTexture(gl.TEXTURE_2D, tex || whiteTex);
    gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
  }

  // Multi-part articulated tactical operator (helmet, glowing visor, vest, shoulders, arms, boots, weapon)
  function drawCharacter(vp, p, t) {
    const isA = p.team === 'A';
    const vestCol = isA ? [0.18, 0.44, 0.82] : [0.78, 0.24, 0.20];
    const accentCol = isA ? [0.30, 0.76, 1.0] : [1.0, 0.52, 0.22];
    const suitCol = [0.20, 0.23, 0.28];
    const bootCol = [0.12, 0.13, 0.16];
    const skinTone = [0.88, 0.72, 0.60];
    const cy = Math.cos(p.yaw || 0), sy = Math.sin(p.yaw || 0);
    const fx = -sy, fz = -cy;
    const walk = p.moving ? Math.sin(t * 10) * 0.18 : 0;
    const ch = p.crouch ? 0.78 : 1.0;

    // Rim light: soft bright edge behind the operator
    // disabled:     drawBox(vp, p.x - fx*0.05, p.y + 0.95*ch, p.z - fz*0.05, 0.80, 1.92*ch, 0.46, whiteTex, isA ? [0.55, 0.85, 1.0] : [1.0, 0.75, 0.5], 1, 1, p.yaw, 1.0, 0.35);
    // Ground contact shadow
    gl.depthMask(false);
    drawBox(vp, p.x, 0.02, p.z, 1.15, 0.01, 1.15, shadowTex, [1,1,1], 1, 1, 0, 0.0, 0.85);
    gl.depthMask(true);

    // Boots & articulated legs
    drawBox(vp, p.x - cy*0.14 + sy*walk, p.y + 0.10, p.z + sy*0.14 + cy*walk, 0.20, 0.20, 0.30, whiteTex, bootCol, 1, 1, p.yaw, 0.35);
    drawBox(vp, p.x + cy*0.14 - sy*walk, p.y + 0.10, p.z - sy*0.14 - cy*walk, 0.20, 0.20, 0.30, whiteTex, bootCol, 1, 1, p.yaw, 0.35);
    drawBox(vp, p.x - cy*0.14 + sy*walk*0.7, p.y + 0.44*ch, p.z + sy*0.14 + cy*walk*0.7, 0.21, 0.56*ch, 0.23, whiteTex, suitCol, 1, 1, p.yaw, 0.18);
    drawBox(vp, p.x + cy*0.14 - sy*walk*0.7, p.y + 0.44*ch, p.z - sy*0.14 - cy*walk*0.7, 0.21, 0.56*ch, 0.23, whiteTex, suitCol, 1, 1, p.yaw, 0.18);

    // Waist tactical belt
    drawBox(vp, p.x, p.y + 0.75*ch, p.z, 0.52, 0.12, 0.30, whiteTex, bootCol, 1, 1, p.yaw, 0.3);
    // Armored vest & chest pouches
    drawBox(vp, p.x, p.y + 1.06*ch, p.z, 0.54, 0.56*ch, 0.34, whiteTex, vestCol, 1, 1, p.yaw, 0.32);
    drawBox(vp, p.x + fx*0.18, p.y + 1.02*ch, p.z + fz*0.18, 0.36, 0.22, 0.10, whiteTex, bootCol, 1, 1, p.yaw, 0.25);

    // Shoulder pads & aiming arms
    drawBox(vp, p.x - cy*0.33, p.y + 1.24*ch, p.z + sy*0.33, 0.18, 0.22, 0.24, whiteTex, suitCol, 1, 1, p.yaw, 0.25);
    drawBox(vp, p.x + cy*0.33, p.y + 1.24*ch, p.z - sy*0.33, 0.18, 0.22, 0.24, whiteTex, suitCol, 1, 1, p.yaw, 0.25);
    drawBox(vp, p.x + fx*0.24 + cy*0.22, p.y + 1.10*ch, p.z + fz*0.24 - sy*0.22, 0.15, 0.15, 0.44, whiteTex, suitCol, 1, 1, p.yaw, 0.22);
    drawBox(vp, p.x + fx*0.22 - cy*0.18, p.y + 1.08*ch, p.z + fz*0.22 + sy*0.18, 0.15, 0.15, 0.42, whiteTex, suitCol, 1, 1, p.yaw, 0.22);

    // Head, tactical helmet & glowing visor
    drawBox(vp, p.x, p.y + 1.54*ch, p.z, 0.30, 0.30, 0.30, whiteTex, skinTone, 1, 1, p.yaw, 0.18);
    drawBox(vp, p.x, p.y + 1.65*ch, p.z, 0.36, 0.18, 0.36, whiteTex, suitCol, 1, 1, p.yaw, 0.48);
    drawBox(vp, p.x + fx*0.15, p.y + 1.56*ch, p.z + fz*0.15, 0.28, 0.09, 0.08, whiteTex, accentCol, 1, 1, p.yaw, 0.95);

    // Multi-part held rifle with equipped skin
    const wCol = (p.skin && p.skin.c1) ? hexRgb(p.skin.c1) : [0.22, 0.25, 0.30];
    drawBox(vp, p.x + fx*0.44 + cy*0.14, p.y + 1.12*ch, p.z + fz*0.44 - sy*0.14, 0.09, 0.13, 0.56, whiteTex, wCol, 1, 1, p.yaw, 0.65);
    drawBox(vp, p.x + fx*0.76 + cy*0.14, p.y + 1.14*ch, p.z + fz*0.76 - sy*0.14, 0.05, 0.05, 0.36, whiteTex, bootCol, 1, 1, p.yaw, 0.8);
  }

  function updatePhysics(dt, now) {
    if (!inGame) return;
    updateViewmodelAnim(dt, now);
    if (ME.fireCd > 0) ME.fireCd = Math.max(0, ME.fireCd - dt);
    if (ME.recoil > 0) ME.recoil = Math.max(0, ME.recoil - dt * 0.48);
    if (ME.muzzlePulse > 0) ME.muzzlePulse = Math.max(0, ME.muzzlePulse - dt * 11);
    if (ME.hitMarker > 0) ME.hitMarker = Math.max(0, ME.hitMarker - dt);
    if (ME.damageFlash > 0) ME.damageFlash = Math.max(0, ME.damageFlash - dt);
    if (ME.swing > 0) ME.swing = Math.max(0, ME.swing - dt * 4);

    if (ME.reloading > 0) {
      ME.reloading -= dt;
      if (ME.reloading <= 0) {
        const wp = WP[ME.wp];
        const need = wp.mag - (ME.ammo[ME.wp] || 0);
        const take = Math.min(need, ME.reserve[ME.wp] || 0);
        ME.ammo[ME.wp] = (ME.ammo[ME.wp] || 0) + take;
        ME.reserve[ME.wp] = (ME.reserve[ME.wp] || 0) - take;
        ME.reloading = 0;
      }
    }

    if (firing && WP[ME.wp]?.auto && ME.fireCd <= 0) fireWeapon();

    let mx = 0, mz = 0;
    if (ME.alive && !chatOpen && !buyMenuOpen) {
      if (keys.KeyW || keys.ArrowUp) mz += 1;
      if (keys.KeyS || keys.ArrowDown) mz -= 1;
      if (keys.KeyA || keys.ArrowLeft) mx -= 1;
      if (keys.KeyD || keys.ArrowRight) mx += 1;
      if (Math.abs(joyVec.x) > 0.08 || Math.abs(joyVec.y) > 0.08) { mx += joyVec.x; mz -= joyVec.y; }
      ME.crouch = Boolean(keys.ShiftLeft || crouchToggle);
      if (keys.Space && ME.onGround) { ME.vy = 6.2; ME.onGround = false; }
    }

    const ml = Math.hypot(mx, mz);
    const moving = ml > 0.05;
    ME.movingNow = moving;
    if (moving) {
      mx /= ml; mz /= ml;
      const spd = 7.0 * (WP[ME.wp]?.mv || 1) * (ME.crouch ? 0.55 : 1) * (ME.scoped ? 0.65 : 1);
      const cy = Math.cos(ME.yaw), sy = Math.sin(ME.yaw);
      const [nx, nz] = resolveMove(ME.x + (-sy * mz + cy * mx) * spd * dt, ME.z + (-cy * mz - sy * mx) * spd * dt);
      ME.x = nx; ME.z = nz;
      ME.bob += dt * 10;
    }

    ME.vy -= 17 * dt;
    ME.y += ME.vy * dt;
    if (ME.y <= 0) { ME.y = 0; ME.vy = 0; ME.onGround = true; }

    for (const rp of remotePlayers.values()) {
      const k = Math.min(1, dt * 14);
      rp.x += (rp.tx - rp.x) * k; rp.y += (rp.ty - rp.y) * k; rp.z += (rp.tz - rp.z) * k;
      rp.yaw += (rp.tyaw - rp.yaw) * k;
    }

    for (const bot of localBots) {
      if (!bot.alive) {
        if (now >= bot.respawnAt) {
          bot.alive = true; bot.hp = 100;
          bot.x = (Math.random() - 0.5) * 26; bot.z = (Math.random() - 0.5) * 26;
        }
        continue;
      }
      bot.dirT -= dt;
      if (bot.dirT <= 0) {
        bot.dirT = 1.6 + Math.random() * 1.8;
        const ang = Math.atan2(ME.x - bot.x, ME.z - bot.z) + (Math.random() - 0.5) * 1.5;
        bot.vx = Math.sin(ang) * 3.2; bot.vz = Math.cos(ang) * 3.2;
      }
      const [bx, bz] = resolveMove(bot.x + bot.vx * dt, bot.z + bot.vz * dt);
      bot.x = bx; bot.z = bz;
      bot.yaw = Math.atan2(-(ME.x - bot.x), -(ME.z - bot.z));
      bot.moving = true;
    }

    for (let i = tracers.length - 1; i >= 0; i--) { tracers[i].t -= dt; if (tracers[i].t <= 0) tracers.splice(i, 1); }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.vy -= 11 * dt; s.t -= dt;
      if (s.t <= 0 || s.y < 0.05) sparks.splice(i, 1);
    }
    for (let i = shells.length - 1; i >= 0; i--) {
      const sh = shells[i];
      sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.vy += 680 * dt; sh.rot += sh.vr * dt; sh.t -= dt;
      if (sh.t <= 0) shells.splice(i, 1);
    }
    updateNades(dt, now);

    for (let i = killFeed.length - 1; i >= 0; i--) { killFeed[i].t -= dt; if (killFeed[i].t <= 0) killFeed.splice(i, 1); }

    if (now - lastNetSync >= 50) {
      lastNetSync = now;
      sendWS({
        type: 'state', x: ME.x, y: ME.y, z: ME.z, yaw: ME.yaw, pitch: ME.pitch,
        weapon: ME.wp, skin: getEquippedSkin(ME.wp), crouch: ME.crouch, moving
      });
    }
  }

  function render3D(now) {
    if (window.MS3D) {
      window.MS3D.renderFrame({ ME, WP, sk: getEquippedSkin(ME.wp), glove: getEquippedGlove(), heldNade, VM, now, remotePlayers, localBots, tracers, sparks, impactDecals, nadeProj, nadeFx });
      return;
    }
    if (!gl || !prog || !skyProg) return;
    const m = currentMap;
    gl.clear(gl.DEPTH_BUFFER_BIT);

    // Pass 1: Sky Dome gradient + sun disc / stars
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.useProgram(skyProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, skyVbo);
    gl.enableVertexAttribArray(sloc.aPos);
    gl.vertexAttribPointer(sloc.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform3fv(sloc.uSkyTop, m.skyTop);
    gl.uniform3fv(sloc.uSkyHor, m.skyHorizon);
    gl.uniform3fv(sloc.uSunDir, m.sunDir);
    gl.uniform3fv(sloc.uSunCol, m.sunColor);
    gl.uniform1f(sloc.uYaw, ME.yaw);
    gl.uniform1f(sloc.uPitch, ME.pitch);
    gl.uniform1f(sloc.uAspect, glc.width / Math.max(1, glc.height));
    gl.uniform1f(sloc.uNight, m.night ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // Pass 2: 3D World Geometry
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.useProgram(prog);
    bindCube();

    const eyeY = ME.y + 1.58 - 0.45 * (ME.eyeK || 0) + Math.sin(ME.bob) * 0.03 * (1 - 0.5 * (ME.eyeK || 0));
    let fov = ((ME.scoped && WP[ME.wp]?.zoom) ? WP[ME.wp].zoom : 72) * Math.PI / 180;
    const asp = glc.width / Math.max(1, glc.height);
    // Portrait: keep horizontal field of view wide enough (no stretching, aspect-correct projection)
    if (asp < 1) { const hf = 2 * Math.atan(Math.tan(fov / 2) * 0.78); fov = Math.min(1.85, 2 * Math.atan(Math.tan(hf / 2) / asp)); }
    const P = persp(fov, asp, 0.08, 220);
    const V = viewMat(ME.x, eyeY, ME.z, ME.yaw, ME.pitch);
    const VP = mmul(P, V);
    lastVP = VP;

    gl.uniform3fv(loc.uSunDir, m.sunDir);
    gl.uniform3fv(loc.uSunCol, m.sunColor);
    gl.uniform3fv(loc.uAmbCol, m.ambient);
    gl.uniform3fv(loc.uFogCol, m.fogColor);
    gl.uniform1f(loc.uFogDens, m.fogDensity);
    gl.uniform1f(loc.uMuzzle, ME.muzzlePulse);
    gl.uniform3f(loc.uCamPos, ME.x, eyeY, ME.z);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(loc.uTex, 0);

    const texSet = mapTextures[m.id] || {};
    const white = [1, 1, 1];
    const flMat = texSet.floor || { tex: whiteTex, spec: 0.2 };

    // Floor
    drawBox(VP, 0, -0.25, 0, m.half * 2 + 4, 0.5, m.half * 2 + 4, flMat.tex, white, m.half / 2.2, m.half / 2.2, 0, flMat.spec);

    // Subtle ground contact shadows under grounded map props
    gl.depthMask(false);
    for (const b of mapBoxes) {
      if (b.y - b.h / 2 < 0.2 && b.w < m.half * 1.4 && b.d < m.half * 1.4) {
        drawBox(VP, b.x + 0.35, 0.015, b.z + 0.35, b.w + 1.1, 0.01, b.d + 1.1, shadowTex, white, 1, 1, 0, 0, 0.55);
      }
    }
    // Soft ambient occlusion strips where walls/props meet the floor
    for (const b of mapBoxes) {
      if (!b.col || b.y - b.h / 2 > 0.3 || b.h < 0.8) continue;
      const aw = 0.55;
      drawBox(VP, b.x, 0.012, b.z + b.d / 2 + aw / 2, b.w + aw, 0.008, aw, shadowTex, white, 1, 1, 0, 0, 0.5);
      drawBox(VP, b.x, 0.012, b.z - b.d / 2 - aw / 2, b.w + aw, 0.008, aw, shadowTex, white, 1, 1, 0, 0, 0.5);
      drawBox(VP, b.x + b.w / 2 + aw / 2, 0.012, b.z, aw, 0.008, b.d, shadowTex, white, 1, 1, 0, 0, 0.5);
      drawBox(VP, b.x - b.w / 2 - aw / 2, 0.012, b.z, aw, 0.008, b.d, shadowTex, white, 1, 1, 0, 0, 0.5);
    }
    gl.depthMask(true);

    // Map architecture
    for (const b of mapBoxes) {
      const mat = texSet[b.tex] || texSet.wall || { tex: whiteTex, spec: 0.2 };
      drawBox(VP, b.x, b.y, b.z, b.w, b.h, b.d, mat.tex, white, Math.max(1, b.w / 3.5), Math.max(1, b.h / 3.5), 0, mat.spec);
    }

    // Articulated tactical operators
    const tSec = now * 0.001;
    for (const rp of remotePlayers.values()) if (rp.alive) drawCharacter(VP, rp, tSec);
    for (const bot of localBots) if (bot.alive) drawCharacter(VP, bot, tSec);

    // Tracers & impact sparks
    for (const tr of tracers) {
      const mx = (tr.x1 + tr.x2) * 0.5, my = (tr.y1 + tr.y2) * 0.5, mz = (tr.z1 + tr.z2) * 0.5;
      const len = Math.hypot(tr.x2 - tr.x1, tr.y2 - tr.y1, tr.z2 - tr.z1);
      const yaw = Math.atan2(-(tr.x2 - tr.x1), -(tr.z2 - tr.z1));
      drawBox(VP, mx, my, mz, 0.032, 0.032, Math.min(len, 40), whiteTex, tr.col, 1, 1, yaw, 0.9, 0.9);
    }
    for (const sp of sparks) {
      drawBox(VP, sp.x, sp.y, sp.z, 0.07, 0.07, 0.07, whiteTex, sp.col, 1, 1, 0, 1.0, Math.min(1, sp.t * 3));
    }

    drawNades3D(VP, now);
  }

  /* ================= DETAILED FIRST-PERSON WEAPON VIEWMODEL + HUD ================= */
  /* ================= V3 VIEWMODEL: detailed weapons, knives, grenades, gloved hands ================= */
  let vmSlashSide = 1;
  function vmShade(hex, amt) {
    const h = String(hex || '#888').replace('#', '');
    const f = h.length === 3 ? h.split('').map(c => c + c).join('') : h.padEnd(6, '8');
    let r = parseInt(f.slice(0, 2), 16), g = parseInt(f.slice(2, 4), 16), b = parseInt(f.slice(4, 6), 16);
    if (isNaN(r)) { r = 120; g = 130; b = 145; }
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    return 'rgb(' + Math.round(r + (t - r) * p) + ',' + Math.round(g + (t - g) * p) + ',' + Math.round(b + (t - b) * p) + ')';
  }
  function vmMetal(x0, y0, x1, y1, base, hiK = 0.45) {
    const lg = H2.createLinearGradient(x0, y0, x1, y1);
    lg.addColorStop(0, vmShade(base, hiK + 0.15));
    lg.addColorStop(0.18, vmShade(base, hiK * 0.5));
    lg.addColorStop(0.5, base);
    lg.addColorStop(0.85, vmShade(base, -0.45));
    lg.addColorStop(1, vmShade(base, -0.2));
    return lg;
  }
  function vmSkin(x0, y0, x1, y1, sk, base) {
    if (!sk) return vmMetal(x0, y0, x1, y1, base);
    const lg = H2.createLinearGradient(x0, y0, x1, y1);
    lg.addColorStop(0, vmShade(sk.c1, 0.35));
    lg.addColorStop(0.35, sk.c1);
    lg.addColorStop(0.62, sk.c2);
    lg.addColorStop(1, vmShade(sk.c3 || sk.c2, -0.35));
    return lg;
  }
  function vmRR(x, y, w, h, r, fill, stroke) {
    H2.beginPath(); H2.roundRect(x, y, w, h, r);
    if (fill) { H2.fillStyle = fill; H2.fill(); }
    if (stroke) { H2.strokeStyle = stroke; H2.lineWidth = 1.6; H2.stroke(); }
  }
  function vmPoly(pts, fill, stroke) {
    H2.beginPath(); pts.forEach((p, i) => i ? H2.lineTo(p[0], p[1]) : H2.moveTo(p[0], p[1])); H2.closePath();
    if (fill) { H2.fillStyle = fill; H2.fill(); }
    if (stroke) { H2.strokeStyle = stroke; H2.lineWidth = 1.6; H2.stroke(); }
  }
  function vmLine(x0, y0, x1, y1, col, w) { H2.strokeStyle = col; H2.lineWidth = w; H2.beginPath(); H2.moveTo(x0, y0); H2.lineTo(x1, y1); H2.stroke(); }
  function vmScrews(list) {
    for (const [x, y] of list) {
      H2.fillStyle = '#c9d2df'; H2.beginPath(); H2.arc(x, y, 2.6, 0, 7); H2.fill();
      H2.strokeStyle = '#1b2029'; H2.lineWidth = 1; H2.beginPath(); H2.moveTo(x - 1.7, y); H2.lineTo(x + 1.7, y); H2.stroke();
    }
  }
  // Tactical glove + forearm entering from (ex,ey) toward wrist (wx,wy)
  function vmArm(ex, ey, wx, wy, width, mirror) {
    const dx = wx - ex, dy = wy - ey, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const sleeve = H2.createLinearGradient(ex + nx * width, ey + ny * width, ex - nx * width, ey - ny * width);
    sleeve.addColorStop(0, '#3a4557'); sleeve.addColorStop(0.45, '#232b39'); sleeve.addColorStop(1, '#141923');
    H2.beginPath();
    H2.moveTo(ex + nx * width * 1.25, ey + ny * width * 1.25);
    H2.lineTo(wx + nx * width * 0.85, wy + ny * width * 0.85);
    H2.lineTo(wx - nx * width * 0.85, wy - ny * width * 0.85);
    H2.lineTo(ex - nx * width * 1.25, ey - ny * width * 1.25);
    H2.closePath(); H2.fillStyle = sleeve; H2.fill();
    // sleeve seams & velcro strap
    H2.strokeStyle = 'rgba(255,255,255,.08)'; H2.lineWidth = 2;
    H2.beginPath(); H2.moveTo(ex, ey); H2.lineTo(wx, wy); H2.stroke();
    const sx = wx - dx / len * width * 0.9, sy = wy - dy / len * width * 0.9;
    H2.strokeStyle = '#0d1118'; H2.lineWidth = width * 0.32;
    H2.beginPath(); H2.moveTo(sx + nx * width * 0.9, sy + ny * width * 0.9); H2.lineTo(sx - nx * width * 0.9, sy - ny * width * 0.9); H2.stroke();
    // glove
    const ang = Math.atan2(dy, dx);
    H2.save(); H2.translate(wx, wy); H2.rotate(ang);
    const gw = width * 1.25, gh = width * 1.55;
    const glove = H2.createLinearGradient(0, -gh, 0, gh * 0.5);
    glove.addColorStop(0, '#3b4455'); glove.addColorStop(0.5, '#232a37'); glove.addColorStop(1, '#12161e');
    vmRR(-gw * 0.55, -gh * 0.62, gw * 1.35, gh * 1.25, gw * 0.42, glove, 'rgba(0,0,0,.55)');
    // knuckle pads
    H2.fillStyle = '#2e3848';
    for (let i = 0; i < 4; i++) { H2.beginPath(); H2.roundRect(gw * 0.05, -gh * 0.55 + i * gh * 0.27, gw * 0.55, gh * 0.2, 4); H2.fill(); }
    H2.fillStyle = 'rgba(255,255,255,.10)';
    for (let i = 0; i < 4; i++) H2.fillRect(gw * 0.12, -gh * 0.52 + i * gh * 0.27, gw * 0.4, 2);
    // thumb
    H2.fillStyle = '#262e3c'; H2.beginPath(); H2.ellipse(gw * 0.15, (mirror ? 1 : -1) * gh * 0.62, gw * 0.42, gh * 0.22, mirror ? -0.5 : 0.5, 0, 7); H2.fill();
    H2.restore();
  }

  function drawPushDaggers(sk) {
    const sw = ME.swing;
    const slashR = vmSlashSide > 0 ? Math.sin(sw * Math.PI) : 0;
    const slashL = vmSlashSide < 0 ? Math.sin(sw * Math.PI) : 0;
    const drawOne = (side, slash) => {
      H2.save();
      H2.translate(side * 150 - side * slash * 120, 40 - slash * 150 + Math.abs(slash) * 20);
      H2.rotate(side * 0.22 - side * slash * 1.25);
      vmArm(side * 120, 260, side * 18, 70, 46, side < 0);
      // T-shaped grip across the fist
      vmRR(-58, 18, 116, 30, 13, vmMetal(-58, 18, 58, 48, '#2a313c'), 'rgba(0,0,0,.6)');
      for (let i = -40; i <= 40; i += 12) vmLine(i, 22, i, 44, 'rgba(0,0,0,.35)', 2);
      vmRR(-16, 8, 32, 14, 3, vmMetal(0, 8, 0, 22, '#6b7280'), null);
      // blade pointing forward/up (T push dagger)
      const blade = vmSkin(-20, -170, 20, 10, sk, '#b9c4d3');
      vmPoly([[-20, 10], [20, 10], [9, -140], [0, -176], [-9, -140]], blade, 'rgba(255,255,255,.55)');
      vmPoly([[0, 6], [8, -140], [0, -170]], 'rgba(255,255,255,.22)', null);
      vmLine(0, 4, 0, -160, 'rgba(255,255,255,.55)', 1.6);
      if (sk) { H2.globalAlpha = 0.35; vmLine(-12, -20, -5, -120, sk.c1, 4); H2.globalAlpha = 1; }
      H2.restore();
    };
    drawOne(-1, slashL);
    drawOne(1, slashR);
  }

  function drawKnifeVM(id, sk) {
    if (id === 'pushdaggers') { drawPushDaggers(sk); return; }
    const sw = Math.sin(ME.swing * Math.PI);
    vmArm(150, 330, 34, 96, 54, false);
    H2.save();
    H2.rotate(-sw * 0.9); H2.translate(-sw * 40, -sw * 30);
    if (id === 'karambit') {
      // ring
      H2.strokeStyle = vmMetal(-20, 40, 20, 110, '#2c323c'); H2.lineWidth = 13;
      H2.beginPath(); H2.arc(-44, 104, 24, 0, 7); H2.stroke();
      H2.strokeStyle = 'rgba(255,255,255,.25)'; H2.lineWidth = 2; H2.beginPath(); H2.arc(-44, 104, 29, 2.4, 4.6); H2.stroke();
      vmRR(-26, 30, 60, 96, 20, vmMetal(-26, 30, 34, 126, '#262c35'), 'rgba(0,0,0,.55)');
      for (let i = 0; i < 4; i++) { H2.fillStyle = '#aab3c2'; H2.beginPath(); H2.arc(-16, 48 + i * 20, 3, 0, 7); H2.fill(); }
      const blade = vmSkin(-60, -200, 60, 30, sk, '#c3cddb');
      H2.beginPath(); H2.moveTo(-22, 30);
      H2.quadraticCurveTo(-60, -90, -6, -210);
      H2.quadraticCurveTo(-8, -110, 30, 26);
      H2.closePath(); H2.fillStyle = blade; H2.fill(); H2.strokeStyle = 'rgba(255,255,255,.6)'; H2.lineWidth = 1.8; H2.stroke();
      H2.strokeStyle = 'rgba(255,255,255,.8)'; H2.lineWidth = 2.2; H2.beginPath(); H2.moveTo(24, 20); H2.quadraticCurveTo(-2, -100, -4, -200); H2.stroke();
    } else if (id === 'butterfly') {
      // two handles split open
      H2.save(); H2.rotate(-0.35 + sw * 0.3);
      vmRR(-46, 20, 30, 130, 10, vmMetal(-46, 20, -16, 150, sk ? sk.c2 : '#39424f'), 'rgba(0,0,0,.55)');
      H2.restore();
      H2.save(); H2.rotate(0.35 - sw * 0.3);
      vmRR(16, 20, 30, 130, 10, vmMetal(16, 20, 46, 150, sk ? sk.c2 : '#39424f'), 'rgba(0,0,0,.55)');
      H2.restore();
      for (const s of [-1, 1]) { H2.fillStyle = '#0f131a'; H2.fillRect(s * 30 - 8, 50, 16, 70); }
      H2.fillStyle = '#b8c1cf'; H2.beginPath(); H2.arc(0, 22, 6, 0, 7); H2.fill();
      vmPoly([[-18, 18], [18, 18], [12, -170], [0, -206], [-12, -170]], vmSkin(-18, -200, 18, 18, sk, '#c7d0dd'), 'rgba(255,255,255,.55)');
      vmLine(0, 10, 0, -190, 'rgba(255,255,255,.6)', 1.8);
    } else {
      // M9 bayonet: grooved grip, guard with muzzle ring, serrated spine, clip point
      vmRR(-28, 26, 56, 120, 14, vmMetal(-28, 26, 28, 146, '#2b3326'), 'rgba(0,0,0,.55)');
      for (let i = 0; i < 6; i++) vmRR(-26, 40 + i * 17, 52, 7, 3, 'rgba(0,0,0,.32)', null);
      vmRR(-52, 12, 104, 16, 4, vmMetal(-52, 12, 52, 28, '#70798a'), 'rgba(0,0,0,.5)');
      H2.strokeStyle = '#8a94a6'; H2.lineWidth = 6; H2.beginPath(); H2.arc(-46, -2, 14, 0, 7); H2.stroke();
      vmPoly([[-22, 12], [22, 12], [20, -150], [0, -214], [-20, -170]], vmSkin(-22, -210, 22, 12, sk, '#c0cad8'), 'rgba(255,255,255,.55)');
      vmPoly([[0, 8], [20, 8], [18, -150], [0, -214]], 'rgba(0,0,0,.18)', null);
      for (let i = 0; i < 8; i++) vmLine(-22, -20 - i * 12, -12, -26 - i * 12, 'rgba(0,0,0,.55)', 2.4);
      vmLine(0, 6, 0, -200, 'rgba(255,255,255,.65)', 1.8);
    }
    H2.restore();
    // fist over grip
    vmArm(170, 350, 20, 110, 50, false);
  }

  function drawGrenadeVM(kind) {
    const info = NADE_INFO[kind];
    const col = info.col;
    vmArm(170, 350, 56, 120, 56, false);
    H2.save();
    H2.translate(0, 20);
    if (kind === 'molotov') {
      vmRR(-30, -70, 60, 150, 16, 'rgba(120,170,110,.75)', 'rgba(255,255,255,.35)');
      vmRR(-24, -10, 48, 84, 10, vmMetal(-24, -10, 24, 74, '#9a5a16'), null);
      vmRR(-12, -120, 24, 54, 4, 'rgba(150,190,140,.8)', 'rgba(255,255,255,.3)');
      vmPoly([[-10, -120], [10, -120], [6, -160], [-8, -150]], '#e8dcc0', null);
      const fl = H2.createRadialGradient(0, -168, 2, 0, -168, 26);
      fl.addColorStop(0, 'rgba(255,240,170,.95)'); fl.addColorStop(0.5, 'rgba(255,140,30,.75)'); fl.addColorStop(1, 'rgba(255,60,0,0)');
      H2.fillStyle = fl; H2.beginPath(); H2.ellipse(0, -168, 16, 28, 0, 0, 7); H2.fill();
      vmRR(-24, 10, 48, 30, 3, '#f1ead6', null);
    } else {
      // body
      const body = H2.createRadialGradient(-14, -30, 4, 0, 0, 70);
      body.addColorStop(0, vmShade(col, 0.45)); body.addColorStop(0.55, col); body.addColorStop(1, vmShade(col, -0.55));
      H2.fillStyle = body; H2.beginPath(); H2.ellipse(0, 0, 44, 62, 0, 0, 7); H2.fill();
      H2.strokeStyle = 'rgba(0,0,0,.5)'; H2.lineWidth = 1.6; H2.stroke();
      // fragmentation grooves for HE
      if (kind === 'he') {
        H2.strokeStyle = 'rgba(0,0,0,.35)'; H2.lineWidth = 2;
        for (let y = -40; y <= 40; y += 16) { H2.beginPath(); H2.moveTo(-40, y); H2.lineTo(40, y); H2.stroke(); }
        for (let x = -30; x <= 30; x += 15) { H2.beginPath(); H2.moveTo(x, -52); H2.lineTo(x, 52); H2.stroke(); }
      } else {
        for (let y = -30; y <= 30; y += 20) vmRR(-42, y, 84, 5, 2, 'rgba(0,0,0,.25)', null);
      }
      // band label
      vmRR(-44, -8, 88, 16, 2, vmShade(col, 0.55), null);
      H2.fillStyle = '#10141c'; H2.font = '900 11px system-ui, sans-serif'; H2.textAlign = 'center';
      H2.fillText(info.short.toUpperCase(), 0, 4);
      // fuse head, lever, pin ring
      vmRR(-16, -84, 32, 26, 4, vmMetal(-16, -84, 16, -58, '#6b7280'), 'rgba(0,0,0,.5)');
      vmPoly([[12, -82], [30, -76], [34, 10], [26, 12], [22, -66], [10, -70]], vmMetal(10, -80, 34, 10, '#9aa3b2'), 'rgba(0,0,0,.45)');
      H2.strokeStyle = '#d4dae4'; H2.lineWidth = 3; H2.beginPath(); H2.arc(-30, -76, 13, 0, 7); H2.stroke();
    }
    H2.restore();
    // fingers wrapping
    H2.fillStyle = '#242b38';
    for (let i = 0; i < 3; i++) { H2.beginPath(); H2.roundRect(-48, 10 + i * 20, 40, 14, 7); H2.fill(); }
  }


  // Side-profile first-person firearms (muzzle to the upper-left, stock/grip to the lower-right)
  function vmSideGun(id, wp, sk) {
    const H = H2;
    const outline = 'rgba(0,0,0,.55)';
    const ak = id === 'ak47', scout = id === 'ssg08', sniper = wp.cls === 'sniper', smg = wp.cls === 'smg', shotgun = wp.cls === 'shotgun';
    const pistol = wp.cls === 'pistol', big = id === 'deagle', makarov = id === 'makarov';
    H.save();
    if (pistol) {
      // pistol: side view, muzzle left, slight tilt
      H.translate(10, -10); H.rotate(-0.18); H.scale(1.55, 1.55);
      vmArm(120, 230, 6, 40, 40, false);
      // grip
      vmPoly([[-30, 0], [-4, 0], [-12, 50], [-40, 48]], vmMetal(-40, 0, -4, 50, id === 'glock' ? '#23282f' : makarov ? '#705036' : '#33291f'), outline);
      for (let i = 0; i < 5; i++) vmLine(-30 + i, 10 + i * 7, -8 + i, 8 + i * 7, 'rgba(0,0,0,.3)', 1.6);
      vmRR(-36, -8, 92, 11, 2, vmMetal(0, -8, 0, 3, '#262c35'), outline);
      H.strokeStyle = '#1a1f27'; H.lineWidth = 3.5; H.beginPath(); H.moveTo(-8, 2); H.quadraticCurveTo(-6, 20, 12, 17); H.lineTo(14, 2); H.stroke();
      vmLine(2, 3, 4, 13, '#9aa3b2', 2.4);
      const tl = big ? -32 : makarov ? -25 : -28, th = big ? 26 : makarov ? 18 : 22, len = big ? 104 : makarov ? 78 : 94;
      vmRR(-50, tl, len, th, 4, vmSkin(-50, tl, -50 + len, tl + th, sk, big ? '#9aa3b1' : '#3b4350'), outline);
      H.save(); H.beginPath(); H.roundRect(-50, tl, len, th, 4); H.clip();
      H.fillStyle = 'rgba(255,255,255,.30)'; H.fillRect(-50, tl, len, 3.5);
      H.fillStyle = 'rgba(0,0,0,.28)'; H.fillRect(-50, tl + th - 4, len, 4);
      for (let i = 0; i < 6; i++) vmRR(-46 + i * 4.5, tl + 4, 2.2, th - 8, 1, 'rgba(0,0,0,.45)', null);
      if (big) for (let i = 0; i < 3; i++) vmRR(-8 + i * 12, tl + 4, 7, 6, 1, 'rgba(0,0,0,.4)', null);
      H.restore();
      vmRR(-4, tl + 4, 18, 9, 1, 'rgba(8,10,14,.72)', 'rgba(255,255,255,.12)');
      vmRR(-48, tl - 5, 6, 6, 1, '#14181f', null); vmRR(len - 58, tl - 5, 5, 6, 1, '#14181f', null);
      if (big) vmRR(-40, tl - 4, 78, 4, 1, vmMetal(0, tl - 4, 0, tl, '#6b7280'), null);
      H.fillStyle = '#07090d'; H.fillRect(len - 52, tl + 6, 3, 10);
      let mx = len - 50;
      if (wp.sil) {
        vmRR(mx - 2, tl + 2, 50, 18, 7, vmMetal(0, tl + 2, 0, tl + 20, '#1f242c'), outline);
        for (let i = 0; i < 5; i++) vmLine(mx + 8 + i * 8, tl + 3, mx + 8 + i * 8, tl + 19, 'rgba(255,255,255,.13)', 1.4);
        mx += 48;
      }
      // glove wrapped on grip
      vmArm(130, 250, -4, 34, 36, false);
      H.restore();
      return [0, 0, mx, tl]; // placeholder replaced below
    }
    return null;
  }

  function drawSideFirearm(id, wp, sk) {
    const outline = 'rgba(0,0,0,.55)';
    const ak = id === 'ak47', scout = id === 'ssg08', sniper = wp.cls === 'sniper', smg = wp.cls === 'smg', shotgun = wp.cls === 'shotgun';
    const pistol = wp.cls === 'pistol', big = id === 'deagle', makarov = id === 'makarov';
    const wood = ak ? '#8a5528' : '#7a4a22';
    H2.save();
    let muzzle;
    if (pistol) {
      H2.translate(30, -30); H2.rotate(-0.22); H2.scale(1.75, 1.75);
      vmArm(110, 210, -20, 36, 36, false);
      vmPoly([[-30, 0], [-4, 0], [-12, 50], [-40, 48]], vmMetal(-40, 0, -4, 50, id === 'glock' ? '#23282f' : makarov ? '#705036' : '#33291f'), outline);
      for (let i = 0; i < 5; i++) vmLine(-30 + i, 10 + i * 7, -8 + i, 8 + i * 7, 'rgba(0,0,0,.3)', 1.6);
      vmRR(-36, -8, 92, 11, 2, vmMetal(0, -8, 0, 3, '#262c35'), outline);
      H2.strokeStyle = '#1a1f27'; H2.lineWidth = 3.5; H2.beginPath(); H2.moveTo(-8, 2); H2.quadraticCurveTo(-6, 20, 12, 17); H2.lineTo(14, 2); H2.stroke();
      vmLine(2, 3, 4, 13, '#9aa3b2', 2.4);
      const tl = big ? -32 : makarov ? -25 : -28, th = big ? 26 : makarov ? 18 : 22, len = big ? 104 : makarov ? 78 : 94;
      vmRR(-50, tl, len, th, 4, vmSkin(-50, tl, -50 + len, tl + th, sk, big ? '#9aa3b1' : '#3b4350'), outline);
      H2.save(); H2.beginPath(); H2.roundRect(-50, tl, len, th, 4); H2.clip();
      H2.fillStyle = 'rgba(255,255,255,.30)'; H2.fillRect(-50, tl, len, 3.5);
      H2.fillStyle = 'rgba(0,0,0,.28)'; H2.fillRect(-50, tl + th - 4, len, 4);
      for (let i = 0; i < 6; i++) vmRR(-46 + i * 4.5, tl + 4, 2.2, th - 8, 1, 'rgba(0,0,0,.45)', null);
      if (big) for (let i = 0; i < 3; i++) vmRR(-8 + i * 12, tl + 4, 7, 6, 1, 'rgba(0,0,0,.4)', null);
      H2.restore();
      vmRR(-4, tl + 4, 18, 9, 1, 'rgba(8,10,14,.72)', 'rgba(255,255,255,.12)');
      vmRR(-48, tl - 5, 6, 6, 1, '#14181f', null); vmRR(len - 58, tl - 5, 5, 6, 1, '#14181f', null);
      let mxp = len - 50;
      if (wp.sil) {
        vmRR(mxp - 2, tl + 2, 50, 18, 7, vmMetal(0, tl + 2, 0, tl + 20, '#1f242c'), outline);
        for (let i = 0; i < 5; i++) vmLine(mxp + 8 + i * 8, tl + 3, mxp + 8 + i * 8, tl + 19, 'rgba(255,255,255,.13)', 1.4);
        mxp += 48;
      }
      // support hand from left under the trigger guard, firing hand on grip
      vmArm(-90, 200, -26, 52, 30, true);
      const hx = -20, hy = 34;
      muzzle = local2(30, -30, -0.22, 1.75, mxp + 2, tl + th / 2);
      void hx; void hy;
      H2.restore();
      return muzzle;
    }
    // long guns
    H2.translate(40, 10); H2.rotate(-0.20); H2.scale(1.45, 1.45);
    // arms behind gun
    vmArm(150, 260, -30, 50, 40, false);
    if (!smg) vmArm(-170, 250, -120, 14, 38, true);

    // stock
    if (smg) {
      vmLine(-70, -4, -120, -2, '#2a303a', 6); vmLine(-120, -2, -122, 22, '#2a303a', 6);
      vmRR(-124, 18, 10, 10, 2, '#14181f', null);
    } else if (sniper) {
      vmPoly([[-150, -14], [-72, -12], [-72, 14], [-100, 16], [-106, 34], [-150, 34]], vmMetal(-150, -14, -72, 34, scout ? '#46553f' : id === 'svd' ? wood : '#2f3a2e'), outline);
      vmRR(-146, -22, 40, 9, 3, '#12161d', null);
      vmRR(-152, -14, 8, 48, 2, '#0e1117', null);
      if (scout) { vmRR(-144, -27, 48, 7, 3, '#526148', outline); vmRR(-78, -7, 12, 14, 3, '#303840', outline); }
    } else {
      vmPoly([[-146, -12], [-72, -11], [-72, 14], [-138, 20], [-150, 6]], vmMetal(-146, -12, -72, 20, ak ? wood : shotgun ? wood : '#262c35'), outline);
      vmRR(-152, -12, 8, 32, 2, '#0e1117', null);
      if (ak || shotgun) for (let i = 0; i < 4; i++) vmLine(-140 + i * 4, -6 + i * 6, -80, -4 + i * 6, 'rgba(60,30,10,.3)', 1.6);
    }
    // pistol grip
    if (!shotgun) vmPoly([[-70, 10], [-50, 10], [-58, 58], [-80, 56]], vmMetal(-80, 10, -50, 58, '#23282f'), outline);
    // trigger guard + trigger
    H2.strokeStyle = '#1a1f27'; H2.lineWidth = 3; H2.beginPath(); H2.moveTo(-48, 11); H2.quadraticCurveTo(-44, 28, -30, 24); H2.lineTo(-28, 11); H2.stroke();
    vmLine(-38, 12, -36, 21, '#9aa3b2', 2.2);

    // magazine
    const magDrop = ME.reloading > 0 ? Math.sin((ME.reloading / Math.max(0.1, wp.rel)) * Math.PI) * 70 : 0;
    H2.save(); H2.translate(0, magDrop);
    if (ak) {
      H2.beginPath(); H2.moveTo(-40, 10); H2.lineTo(-14, 10); H2.quadraticCurveTo(-12, 50, 2, 80); H2.lineTo(-26, 86); H2.quadraticCurveTo(-40, 50, -40, 10);
      H2.fillStyle = vmMetal(-40, 10, 2, 86, '#6b3f1d'); H2.fill(); H2.strokeStyle = outline; H2.stroke();
      for (let i = 0; i < 4; i++) vmLine(-38 + i * 3, 24 + i * 15, -14 + i * 3, 22 + i * 15, 'rgba(0,0,0,.28)', 1.8);
    } else if (!shotgun) {
      const mh = sniper ? 30 : 60;
      vmPoly([[-40, 10], [-14, 10], [-16, 10 + mh], [-44, 10 + mh]], vmMetal(-44, 10, -14, 10 + mh, '#2b313b'), outline);
      for (let i = 1; i < 4; i++) vmLine(-40, 10 + i * mh / 4, -16, 10 + i * mh / 4, 'rgba(255,255,255,.08)', 1.6);
    }
    H2.restore();

    // receiver
    const rx = -74, rw = smg ? 96 : 104, rh = sniper ? 24 : 28;
    vmRR(rx, -rh / 2 - 4, rw, rh, 4, vmSkin(rx, -rh / 2 - 4, rx + rw, rh / 2 - 4, sk, '#3a4350'), outline);
    H2.save(); H2.beginPath(); H2.roundRect(rx, -rh / 2 - 4, rw, rh, 4); H2.clip();
    H2.fillStyle = 'rgba(255,255,255,.24)'; H2.fillRect(rx, -rh / 2 - 4, rw, 4);
    H2.fillStyle = 'rgba(0,0,0,.28)'; H2.fillRect(rx, rh / 2 - 8, rw, 4);
    H2.restore();
    vmRR(rx + 40, -8, 20, 8, 1, 'rgba(8,10,14,.72)', 'rgba(255,255,255,.1)');
    vmScrews([[rx + 8, -6], [rx + rw - 8, 6]]);
    if (ak) { vmLine(rx + 6, 2, rx + rw - 6, 2, 'rgba(255,255,255,.22)', 1.8); vmRR(rx + rw - 20, -22, 30, 6, 2, vmMetal(0, -22, 0, -16, '#555e6c'), outline); }

    // handguard
    const hx0 = rx + rw, hw = smg ? 30 : shotgun ? 60 : 58;
    if (shotgun) {
      vmRR(-150, -12, 130, 24, 3, vmSkin(-150, -12, -20, 12, sk, '#3a3028'), outline);
      vmRR(-70, -2, 56, 16, 4, vmMetal(-70, -2, -14, 14, wood), outline);
      for (let i = 0; i < 5; i++) vmRR(-66 + i * 10, 2, 5, 9, 2, 'rgba(0,0,0,.35)', null);
      vmRR(-40, -18, 80, 8, 2, vmMetal(0, -18, 0, -10, '#2b313b'), outline);
      vmRR(40, -20, 130, 9, 2, vmMetal(0, -20, 0, -11, '#2a303a'), outline);
      vmRR(150, -26, 6, 6, 1, '#d7ffe6', null);
      vmArm(-170, 250, -44, 16, 38, true);
      muzzle = local2(40, 10, -0.20, 1.45, 172, -15);
      // right hand
      vmArm(160, 270, -60, 44, 40, false);
      H2.restore();
      return muzzle;
    }
    const hgFill = ak ? vmMetal(hx0, -12, hx0 + hw, 10, wood) : vmMetal(hx0, -12, hx0 + hw, 10, '#262c35');
    vmRR(hx0, -12, hw, 22, 3, sk && !ak ? vmSkin(hx0, -12, hx0 + hw, 10, sk, '#262c35') : hgFill, outline);
    if (ak) {
      for (let i = 0; i < 3; i++) vmLine(hx0 + 4, -6 + i * 5, hx0 + hw - 4, -5 + i * 5, 'rgba(60,30,10,.35)', 1.5);
      vmRR(hx0 + 2, -24, hw - 4, 11, 4, vmMetal(hx0, -24, hx0 + hw, -13, wood), outline);
    } else {
      for (let i = 0; i < Math.floor(hw / 10); i++) { vmRR(hx0 + 5 + i * 10, -5, 5, 8, 1, 'rgba(0,0,0,.5)', null); }
      H2.fillStyle = 'rgba(255,255,255,.14)'; H2.fillRect(hx0 + 2, -10, hw - 4, 2.5);
    }
    if (smg) vmArm(-150, 260, hx0 + hw / 2, 14, 34, true);
    else vmArm(-170, 250, hx0 + hw / 2, 14, 38, true);

    // barrel
    const bx0 = hx0 + hw, bl = sniper ? 80 : smg ? 22 : (id === 'm4a1s' ? 34 : 52);
    vmRR(bx0, -6, bl, 7, 1, vmMetal(bx0, -6, bx0, 1, '#2a303a'), outline);
    let tip = bx0 + bl;
    if (ak) {
      vmRR(bx0, -20, bl - 6, 5, 1, vmMetal(bx0, -20, bx0, -15, '#2a303a'), null);
      vmPoly([[tip - 2, -9], [tip + 12, -13], [tip + 12, 5], [tip - 2, 3]], vmMetal(tip, -13, tip + 12, 5, '#3a4250'), outline);
      vmRR(tip + 4, -26, 4, 14, 1, '#2a303a', null);
      tip += 12;
    } else if (wp.sil) {
      vmRR(tip - 4, -10, 52, 15, 6, vmMetal(tip, -10, tip + 48, 5, '#1d222a'), outline);
      for (let i = 0; i < 5; i++) vmLine(tip + 6 + i * 8, -9, tip + 6 + i * 8, 4, 'rgba(255,255,255,.10)', 1.4);
      tip += 48;
    } else {
      if (!sniper && !smg) vmRR(bx0 + 8, -16, 4, 10, 1, '#14181f', null);
      vmRR(tip - 4, -9, 10, 13, 2, '#14181f', outline);
      tip += 6;
    }
    muzzle = local2(40, 10, -0.20, 1.45, tip + 2, -3);

    // top rail & optics
    const railY = -rh / 2 - 9;
    if (!ak) {
      vmRR(rx - 2, railY, rw + 8, 5, 1, '#1a1f27', null);
      for (let i = 0; i < 12; i++) vmRR(rx + i * 8, railY - 2, 4, 3, 0.5, '#2c333e', null);
    }
    if (sniper) {
      const b2 = id === 'awp';
      vmRR(rx + 22, railY - 7, 8, 8, 1, '#2c333e', null); vmRR(rx + 62, railY - 7, 8, 8, 1, '#2c333e', null);
      const sw = b2 ? 96 : 80, sh = b2 ? 20 : 16;
      vmRR(rx + 4, railY - 8 - sh, sw, sh, 6, vmMetal(0, railY - 8 - sh, 0, railY - 8, '#1f252e'), outline);
      vmRR(rx + sw, railY - 12 - sh, 12, sh + 8, 3, vmMetal(0, railY - 12 - sh, 0, railY - 4, '#151a21'), outline);
      vmRR(rx - 6, railY - 11 - sh, 12, sh + 6, 3, '#151a21', outline);
      const lx = rx + sw + 8, ly = railY - 8 - sh / 2;
      const lg = H2.createRadialGradient(lx - 2, ly - 2, 1, lx, ly, 9);
      lg.addColorStop(0, '#d6f1ff'); lg.addColorStop(0.4, '#4f9bd8'); lg.addColorStop(0.85, '#14304d'); lg.addColorStop(1, '#060c14');
      H2.fillStyle = lg; H2.beginPath(); H2.ellipse(lx, ly, 4.5, sh / 2 + 2, 0, 0, 7); H2.fill();
      H2.strokeStyle = 'rgba(255,255,255,.35)'; H2.lineWidth = 1.2; H2.stroke();
      vmRR(rx + 40, railY - 12 - sh, 12, 6, 2, '#2c333e', null);
    } else if (id === 'mp9' || id === 'm4a1s') {
      vmRR(rx + 30, railY - 8, 10, 8, 1, '#2c333e', null);
      vmRR(rx + 22, railY - 32, 36, 24, 5, vmMetal(0, railY - 32, 0, railY - 8, '#1d222a'), outline);
      H2.fillStyle = 'rgba(120,200,255,.16)'; H2.fillRect(rx + 27, railY - 28, 26, 16);
      H2.fillStyle = '#ff3b3b'; H2.shadowColor = '#ff3b3b'; H2.shadowBlur = 8; H2.beginPath(); H2.arc(rx + 41, railY - 20, 2.6, 0, 7); H2.fill(); H2.shadowBlur = 0;
    } else if (ak) {
      vmRR(bx0 + bl - 4, -24, 3, 18, 1, '#14181f', null);
      vmRR(rx - 4, -22, 6, 8, 1, '#14181f', null);
    } else if (smg) {
      vmRR(rx + 30, railY - 6, 20, 6, 1, '#14181f', null);
    }
    // firing hand on grip
    vmArm(160, 270, -62, 40, 40, false);
    H2.restore();
    return muzzle;
  }
  function local2(tx, ty, rot, sc, x, y) {
    const c = Math.cos(rot), s = Math.sin(rot);
    return [tx + (x * c - y * s) * sc, ty + (x * s + y * c) * sc];
  }








  /* ================= V4 FIRST-PERSON VIEWMODEL (forward perspective) ================= */
  // Weapon space: x = right, y = up, z = forward (away from the eye). Units ~ 0.1 cm-ish; eye at origin.
  const VM = {
    drawT: 1, drawDur: 0.38, inspectAt: -1, inspectDur: 2.4,
    swayX: 0, swayY: 0, lastYaw: null, lastPitch: 0, crouchK: 0, moveK: 0,
    kick: 0, reloadStart: 0, reloadLen: 0, slashSide: 1
  };
  function vmStartDraw() { VM.drawT = 0; VM.inspectAt = -1; }
  function vmInspect() {
    if (!inGame || !ME.alive) return;
    ensureAudio();
    VM.inspectAt = performance.now();
    playTone(640, 0.05, 0.06, 'triangle');
  }
  function vmInspectP(now) {
    if (VM.inspectAt < 0) return -1;
    const p = (now - VM.inspectAt) / 1000 / VM.inspectDur;
    if (p >= 1) { VM.inspectAt = -1; return -1; }
    return p;
  }
  const easeIO = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  function vmBump(p, a, b) { // 0..1..0 smooth bump between a and b
    if (p <= a || p >= b) return 0;
    return Math.sin((p - a) / (b - a) * Math.PI);
  }

  function updateViewmodelAnim(dt, now) {
    VM.swayX = (VM.swayX || 0) * Math.max(0, 1 - dt * 10);
    VM.swayY = (VM.swayY || 0) * Math.max(0, 1 - dt * 10);
    if (VM.drawT < 1) VM.drawT = Math.min(1, VM.drawT + dt / VM.drawDur);
    if (VM.lastYaw === null) { VM.lastYaw = ME.yaw; VM.lastPitch = ME.pitch; }
    let dy = ME.yaw - VM.lastYaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
    const dp = ME.pitch - VM.lastPitch;
    VM.lastYaw = ME.yaw; VM.lastPitch = ME.pitch;
    const k = Math.min(1, dt * 9);
    VM.swayX += (clamp(-dy * 7, -1, 1) - VM.swayX) * k;
    VM.swayY += (clamp(dp * 6, -1, 1) - VM.swayY) * k;
    VM.crouchK += ((ME.crouch ? 1 : 0) - VM.crouchK) * Math.min(1, dt * 8);
    ME.eyeK = (ME.eyeK === undefined ? 0 : ME.eyeK) + (VM.crouchK - (ME.eyeK || 0)) * Math.min(1, dt * 10);
  }

  // ---------- projection & transforms ----------
  let VP_ = { f: 900, cx: 0, cy: 0 };
  let VT = [];
  function vApply(p) {
    let [x, y, z] = p;
    for (let i = VT.length - 1; i >= 0; i--) {
      const t = VT[i];
      x -= t.px; y -= t.py; z -= t.pz;
      if (t.rz) { const c = Math.cos(t.rz), s = Math.sin(t.rz); const nx = x * c - y * s, ny = x * s + y * c; x = nx; y = ny; }
      if (t.rx) { const c = Math.cos(t.rx), s = Math.sin(t.rx); const ny = y * c - z * s, nz = y * s + z * c; y = ny; z = nz; }
      if (t.ry) { const c = Math.cos(t.ry), s = Math.sin(t.ry); const nx = x * c + z * s, nz = -x * s + z * c; x = nx; z = nz; }
      if (t.s && t.s !== 1) { x *= t.s; y *= t.s; z *= t.s; }
      x += t.px + t.tx; y += t.py + t.ty; z += t.pz + t.tz;
    }
    return [x, y, z];
  }
  function vPush(t) { VT.push(Object.assign({ tx: 0, ty: 0, tz: 0, rx: 0, ry: 0, rz: 0, px: 0, py: 0, pz: 0, s: 1 }, t)); }
  function vPop() { VT.pop(); }
  function vProj(p) {
    const q = vApply(p);
    const z = Math.max(8, q[2]);
    const f = VP_.f / z;
    return [VP_.cx + q[0] * f, VP_.cy - q[1] * f, q[2]];
  }
  function vDepth(p) { return vApply(p)[2]; }

  function vPoly3(pts, fill, stroke, lw) {
    const P = pts.map(vProj);
    H2.beginPath();
    P.forEach((p, i) => i ? H2.lineTo(p[0], p[1]) : H2.moveTo(p[0], p[1]));
    H2.closePath();
    if (fill) { H2.fillStyle = fill; H2.fill(); }
    if (stroke) { H2.strokeStyle = stroke; H2.lineWidth = lw || 1.2; H2.stroke(); }
  }
  function vLine3(a, b, col, w) {
    const A = vProj(a), B = vProj(b);
    H2.strokeStyle = col; H2.lineWidth = w || 1.5;
    H2.beginPath(); H2.moveTo(A[0], A[1]); H2.lineTo(B[0], B[1]); H2.stroke();
  }
  function vCircle3(c, r, fill, stroke, lw, axis) {
    // circle in plane perpendicular to axis ('z' default, 'x')
    const pts = [];
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * Math.PI * 2;
      if (axis === 'x') pts.push([c[0], c[1] + Math.sin(a) * r, c[2] + Math.cos(a) * r]);
      else if (axis === 'y') pts.push([c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r]);
      else pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2]]);
    }
    vPoly3(pts, fill, stroke, lw);
  }
  function vGrad(a, b, stops) {
    const A = vProj(a), B = vProj(b);
    let g;
    if (Math.hypot(A[0] - B[0], A[1] - B[1]) < 0.5) g = H2.createLinearGradient(A[0], A[1], A[0] + 1, A[1] + 1);
    else g = H2.createLinearGradient(A[0], A[1], B[0], B[1]);
    for (const [o, c] of stops) g.addColorStop(o, c);
    return g;
  }
  function vMetalTop(x0, x1, y, z, base) {
    return vGrad([x0, y, z], [x1, y, z], [[0, vmShade(base, -0.25)], [0.35, vmShade(base, 0.42)], [0.55, vmShade(base, 0.18)], [1, vmShade(base, -0.35)]]);
  }
  function vMetalSide(x, y0, y1, z, base) {
    return vGrad([x, y1, z], [x, y0, z], [[0, vmShade(base, 0.22)], [0.3, base], [0.8, vmShade(base, -0.42)], [1, vmShade(base, -0.55)]]);
  }
  function vSkinSide(x, y0, y1, z, sk, base) {
    if (!sk) return vMetalSide(x, y0, y1, z, base);
    return vGrad([x, y1, z], [x, y0, z], [[0, vmShade(sk.c1, 0.25)], [0.35, sk.c1], [0.68, sk.c2], [1, vmShade(sk.c3 || sk.c2, -0.4)]]);
  }
  function vSkinTop(x0, x1, y, z, sk, base) {
    if (!sk) return vMetalTop(x0, x1, y, z, base);
    return vGrad([x0, y, z], [x1, y, z], [[0, vmShade(sk.c1, -0.1)], [0.4, vmShade(sk.c2, 0.15)], [0.7, sk.c2], [1, vmShade(sk.c3 || sk.c2, -0.2)]]);
  }
  const V_EDGE = 'rgba(0,0,0,.55)';

  function vBox(x0, x1, y0, y1, z0, z1, m, o) {
    o = o || {};
    const xc = (x0 + x1) / 2, yc = (y0 + y1) / 2, zc = (z0 + z1) / 2;
    const F = [];
    const add = (c, pts, fill) => F.push({ d: vDepth(c), pts, fill });
    add([xc, y1, zc], [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], o.top || vMetalTop(x0, x1, y1, zc, m));
    add([xc, y0, zc], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], o.bottom || vmShade(m, -0.62));
    add([x0, yc, zc], [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], o.left || o.side || vMetalSide(x0, y0, y1, zc, m));
    add([x1, yc, zc], [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], o.right || o.side || vMetalSide(x1, y0, y1, zc, m));
    add([xc, yc, z0], [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], o.near || vmShade(m, -0.12));
    add([xc, yc, z1], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], o.farFill || vmShade(m, -0.3));
    F.sort((a, b) => b.d - a.d);
    for (const f of F) vPoly3(f.pts, f.fill, o.edge === false ? null : V_EDGE, 1.1);
  }

  // Tube along z ( octagonal prism ) from z0 to z1
  function vTube(cx, cy, r, z0, z1, m, o) {
    o = o || {};
    const N = 10, pts0 = [], pts1 = [];
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2 + Math.PI / N;
      pts0.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z0]);
      pts1.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z1]);
    }
    const quads = [];
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      const a = (i + 0.5) / N * Math.PI * 2 + Math.PI / N;
      const light = 0.45 * Math.sin(a) - 0.25 * Math.cos(a) * 0 + 0.05;
      quads.push({ d: vDepth([(pts0[i][0] + pts0[j][0]) / 2, (pts0[i][1] + pts0[j][1]) / 2, (z0 + z1) / 2]), i, j, light });
    }
    quads.sort((a, b) => b.d - a.d);
    for (const q of quads) {
      const col = q.light > 0.3 ? vmShade(m, 0.38) : q.light > 0.05 ? vmShade(m, 0.08) : q.light > -0.2 ? vmShade(m, -0.2) : vmShade(m, -0.5);
      vPoly3([pts0[q.i], pts0[q.j], pts1[q.j], pts1[q.i]], o.skin ? null : col, null);
      if (o.skin) {
        const g = vGrad([cx, cy + r, (z0 + z1) / 2], [cx, cy - r, (z0 + z1) / 2], [[0, vmShade(o.skin.c1, 0.3)], [0.45, o.skin.c1], [0.75, o.skin.c2], [1, vmShade(o.skin.c3 || o.skin.c2, -0.45)]]);
        vPoly3([pts0[q.i], pts0[q.j], pts1[q.j], pts1[q.i]], g, null);
        if (q.light > 0.3) vPoly3([pts0[q.i], pts0[q.j], pts1[q.j], pts1[q.i]], 'rgba(255,255,255,.18)', null);
      }
    }
    if (o.nearCap !== false) vPoly3(pts0, vmShade(m, -0.1), V_EDGE);
  }

  // ---------- hands (screen-space stylised tactical gloves anchored to projected 3D points) ----------
  function vScaleAt(p) { return VP_.f / Math.max(20, vDepth(p)); }
  function vForearm2D(ex, ey, wx, wy, w0, w1, sleeveCol) {
    const dx = wx - ex, dy = wy - ey, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const g = H2.createLinearGradient(ex + nx * w0, ey + ny * w0, ex - nx * w0, ey - ny * w0);
    g.addColorStop(0, '#46536e'); g.addColorStop(0.35, '#2d3648'); g.addColorStop(0.75, '#1b2130'); g.addColorStop(1, '#0f131b');
    H2.beginPath();
    H2.moveTo(ex + nx * w0, ey + ny * w0);
    H2.lineTo(wx + nx * w1, wy + ny * w1);
    H2.quadraticCurveTo(wx - dx / len * w1 * 0.2, wy - dy / len * w1 * 0.2, wx - nx * w1, wy - ny * w1);
    H2.lineTo(ex - nx * w0, ey - ny * w0);
    H2.closePath(); H2.fillStyle = g; H2.fill();
    H2.strokeStyle = 'rgba(0,0,0,.5)'; H2.lineWidth = 1.5; H2.stroke();
    // fabric folds
    H2.strokeStyle = 'rgba(255,255,255,.06)'; H2.lineWidth = w1 * 0.07;
    for (const k of [-0.4, 0.1, 0.5]) {
      H2.beginPath();
      H2.moveTo(ex + dx * 0.25 + nx * w0 * k, ey + dy * 0.25 + ny * w0 * k);
      H2.lineTo(ex + dx * 0.7 + nx * w1 * k * 1.1, ey + dy * 0.7 + ny * w1 * k * 1.1);
      H2.stroke();
    }
    // cuff strap near wrist
    const cx = wx - dx / len * w1 * 0.75, cy = wy - dy / len * w1 * 0.75;
    H2.strokeStyle = '#0b0e14'; H2.lineWidth = w1 * 0.38;
    H2.beginPath(); H2.moveTo(cx + nx * w1 * 1.0, cy + ny * w1 * 1.0); H2.lineTo(cx - nx * w1 * 1.0, cy - ny * w1 * 1.0); H2.stroke();
  }
  // Fist seen from behind/side gripping: back of hand + 4 curled fingers wrapping over the front.
  // (wx,wy) = wrist, ang = direction from wrist to knuckles.
  function vGlove2D(wx, wy, ang, s, mirror, mode) {
    H2.save(); H2.translate(wx, wy); H2.rotate(ang); if (mirror) H2.scale(1, -1);
    const glove = H2.createLinearGradient(0, -s * 0.9, s * 0.4, s * 0.9);
    glove.addColorStop(0, '#4c5874'); glove.addColorStop(0.35, '#313a4d'); glove.addColorStop(0.8, '#1b2130'); glove.addColorStop(1, '#11151e');
    // wrist cuff
    H2.fillStyle = '#171c27';
    H2.beginPath(); H2.roundRect(-s * 0.5, -s * 0.6, s * 0.55, s * 1.2, s * 0.16); H2.fill();
    // back of hand
    H2.beginPath();
    H2.moveTo(-s * 0.2, -s * 0.66);
    H2.bezierCurveTo(s * 0.4, -s * 0.8, s * 0.95, -s * 0.72, s * 1.05, -s * 0.4);
    H2.lineTo(s * 1.08, s * 0.5);
    H2.bezierCurveTo(s * 0.95, s * 0.78, s * 0.35, s * 0.82, -s * 0.2, s * 0.66);
    H2.closePath();
    H2.fillStyle = glove; H2.fill(); H2.strokeStyle = 'rgba(0,0,0,.6)'; H2.lineWidth = 1.6; H2.stroke();
    // knuckle plate
    const kp = H2.createLinearGradient(s * 0.45, 0, s * 0.95, 0);
    kp.addColorStop(0, '#3b465d'); kp.addColorStop(1, '#252d3d');
    H2.fillStyle = kp;
    H2.beginPath(); H2.roundRect(s * 0.42, -s * 0.58, s * 0.5, s * 1.16, s * 0.18); H2.fill();
    H2.strokeStyle = 'rgba(255,255,255,.13)'; H2.lineWidth = 1.2; H2.stroke();
    // curled fingers wrapping over the far side
    for (let i = 0; i < 4; i++) {
      const fy = -s * 0.5 + i * s * 0.33;
      const fg = H2.createLinearGradient(0, fy - s * 0.15, 0, fy + s * 0.16);
      fg.addColorStop(0, '#434e66'); fg.addColorStop(0.55, '#2b3344'); fg.addColorStop(1, '#171c27');
      H2.fillStyle = fg;
      H2.beginPath();
      H2.roundRect(s * 0.86, fy - s * 0.15, s * (mode === 'wrap' ? 0.62 : 0.5), s * 0.3, s * 0.14);
      H2.fill();
      H2.strokeStyle = 'rgba(0,0,0,.55)'; H2.lineWidth = 1.2; H2.stroke();
      // fingertip shading
      H2.fillStyle = 'rgba(0,0,0,.25)';
      H2.beginPath(); H2.roundRect(s * (mode === 'wrap' ? 1.3 : 1.18), fy - s * 0.14, s * 0.16, s * 0.28, s * 0.08); H2.fill();
    }
    // knuckle bumps
    for (let i = 0; i < 4; i++) {
      const fy = -s * 0.5 + i * s * 0.33;
      H2.fillStyle = 'rgba(150,165,195,.28)';
      H2.beginPath(); H2.ellipse(s * 0.8, fy - s * 0.03, s * 0.09, s * 0.07, 0, 0, 7); H2.fill();
    }
    // thumb resting along the top
    const tg = H2.createLinearGradient(0, -s * 0.95, 0, -s * 0.5);
    tg.addColorStop(0, '#46516a'); tg.addColorStop(1, '#252c3b');
    H2.fillStyle = tg;
    H2.beginPath(); H2.ellipse(s * 0.55, -s * 0.72, s * 0.55, s * 0.2, -0.18, 0, 7); H2.fill();
    H2.strokeStyle = 'rgba(0,0,0,.55)'; H2.lineWidth = 1.2; H2.stroke();
    H2.restore();
  }
  // anchor: 3D point of the hand; elbowDir: screen direction (radians) toward where the arm leaves the screen
  function vHandAt(anchor, elbowDir, sizeK, mirror, mode, armLenK, fingerAng) {
    const P = vProj(anchor);
    const s = vScaleAt(anchor) * sizeK;
    const L = s * (armLenK || 4.2);
    const ex = P[0] + Math.cos(elbowDir) * L, ey = P[1] + Math.sin(elbowDir) * L;
    const wx = P[0] + Math.cos(elbowDir) * s * 0.35, wy = P[1] + Math.sin(elbowDir) * s * 0.35;
    vForearm2D(ex, ey, wx, wy, s * 1.05, s * 0.72);
    if (fingerAng === undefined) fingerAng = elbowDir + Math.PI; // fingers continue away from elbow
    vGlove2D(P[0], P[1], fingerAng, s, mirror, mode);
  }

  // ---------- firearms in forward perspective ----------
  const GUN_SHAPE = {
    usp:    { pistol: 1, sil: 1, slide: '#3a4049', frame: '#22262d', len: 150, h: 26 },
    glock:  { pistol: 1, slide: '#2e3238', frame: '#1f2329', len: 140, h: 26 },
    makarov:{ pistol: 1, slide: '#41454a', frame: '#4f3b2b', len: 124, h: 23 },
    deagle: { pistol: 1, slide: '#9aa3ad', frame: '#2a2e35', len: 165, h: 32, big: 1 },
    mp9:    { smg: 1, body: '#2a2f36', len: 230, mag: 'grip' },
    mac10:  { smg: 1, body: '#30353c', len: 200, mag: 'front', boxy: 1 },
    nova:   { shotgun: 1, body: '#262a30', len: 330, wood: '#7a4a24' },
    ak47:   { rifle: 1, body: '#2c3038', len: 360, wood: '#9a5a2a', curvedMag: 1 },
    m4a1s:  { rifle: 1, body: '#2b3036', len: 350, carry: 0, sil: 1, stock: 'm4' },
    ssg08:  { sniper: 1, body: '#2d3330', len: 420, scope: 1, poly: '#3b4a3a' },
    awp:    { sniper: 1, body: '#2a3326', len: 470, scope: 1, big: 1, poly: '#3d4d33' }
  };

  function vWoodSide(x, y0, y1, z, wood) {
    return vGrad([x, y1, z], [x, y0, z], [[0, vmShade(wood, 0.3)], [0.45, wood], [1, vmShade(wood, -0.45)]]);
  }

  function vScope3(z0, z1, y, r, big) {
    vBox(-5, 5, y - r - 12, y - r + 2, z0 + 20, z0 + 36, '#1d2128');
    vBox(-5, 5, y - r - 12, y - r + 2, z1 - 50, z1 - 34, '#1d2128');
    vTube(0, y, r * 0.62, z0 + 10, z1 - 10, '#1b1f25');
    vTube(0, y, r, z0, z0 + 26, '#22272e');
    vTube(0, y, r * 1.08, z1 - 34, z1, '#22272e');
    // lenses
    const lensA = vProj([0, y, z0 - 0.5]);
    vCircle3([0, y, z0 - 0.6], r * 0.82, vGrad([-r, y + r, z0], [r, y - r, z0], [[0, '#bfe9ff'], [0.35, '#3b82c4'], [0.7, '#14243c'], [1, '#0a1220']]), '#6b7686', 2);
    vCircle3([-r * 0.3, y + r * 0.35, z0 - 0.8], r * 0.22, 'rgba(255,255,255,.55)');
    // turrets
    vTube(0, y + r * 0.7, r * 0.32, (z0 + z1) / 2 - 10, (z0 + z1) / 2 + 10, '#2a2f36', { nearCap: false });
    vBox(-3, 3, y + r * 0.6, y + r * 1.25, (z0 + z1) / 2 - 9, (z0 + z1) / 2 + 9, '#2a2f36');
  }

  function vMuzzleFlash3(m, wp) {
    if (ME.muzzlePulse <= 0.35) return;
    const M = vProj(m);
    const dz = Math.max(20, vDepth(m));
    const rad = (wp.sil ? 26 : 58) * (0.7 + ME.muzzlePulse * 0.5) * VP_.f / dz / 5.2;
    const fg = H2.createRadialGradient(M[0], M[1], 2, M[0], M[1], rad);
    fg.addColorStop(0, 'rgba(255,255,235,0.98)');
    fg.addColorStop(0.35, 'rgba(255,190,65,0.78)');
    fg.addColorStop(1, 'rgba(255,95,10,0)');
    H2.fillStyle = fg; H2.beginPath(); H2.arc(M[0], M[1], rad, 0, 7); H2.fill();
    H2.save(); H2.translate(M[0], M[1]); H2.rotate(ME.muzzlePulse * 3);
    H2.fillStyle = 'rgba(255,236,170,.9)';
    H2.beginPath();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const rr = i % 2 ? rad * 0.28 : rad * (i % 3 ? 0.75 : 1.15); H2.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    H2.closePath(); H2.fill();
    H2.restore();
  }

  // returns muzzle point in weapon space
  function drawGunFP(id, wp, sk, A) {
    const S = GUN_SHAPE[id] || GUN_SHAPE.ak47;
    const dark = '#1b1f25', steel = '#454c58';
    const reloadP = A.reloadP; // 0..1 progress or -1
    let muzzle;
    if (S.pistol) {
      const L = S.len, h = S.h, w = S.big ? 17 : 14;
      // grip (angled)
      vPush({ px: 0, py: -h, pz: 10, rx: -0.28 });
      vBox(-w * 0.8, w * 0.8, -78, 0, -4, 34, S.frame, { side: vMetalSide(-w, -78, 0, 10, S.frame) });
      for (let i = 0; i < 5; i++) vLine3([-w * 0.81, -14 - i * 11, 4], [-w * 0.81, -14 - i * 11, 30], 'rgba(0,0,0,.35)', 2);
      // magazine dropping during reload
      if (reloadP >= 0) {
        const drop = Math.sin(Math.min(1, reloadP * 1.2) * Math.PI) * 70;
        vBox(-w * 0.6, w * 0.6, -86 - drop, -70 - drop, 0, 30, '#3a4049');
      }
      vPop();
      // trigger guard
      vBox(-w * 0.55, w * 0.55, -h - 22, -h, 36, 42, dark);
      vBox(-w * 0.55, w * 0.55, -h - 22, -h - 17, 20, 42, dark);
      // frame
      vBox(-w * 0.9, w * 0.9, -h, -h * 0.35, -6, L * 0.78, S.frame);
      // slide with skin
      const slideSide = vSkinSide(-w, -h * 0.35, h * 0.55, L / 2, sk, S.slide);
      vBox(-w, w, -h * 0.35, h * 0.55, -8, L, S.slide, { side: slideSide, left: slideSide, right: slideSide, top: vSkinTop(-w, w, h * 0.55, L / 2, sk, S.slide), near: vmShade(S.slide, -0.25) });
      // slide serrations near rear
      for (let i = 0; i < 6; i++) vLine3([-w - 0.3, -h * 0.25, 4 + i * 6], [-w - 0.3, h * 0.42, 4 + i * 6], 'rgba(0,0,0,.45)', 2.2);
      // ejection port on top-right
      vPoly3([[2, h * 0.55 + 0.3, L * 0.45], [w * 0.8, h * 0.55 + 0.3, L * 0.45], [w * 0.8, h * 0.55 + 0.3, L * 0.68], [2, h * 0.55 + 0.3, L * 0.68]], '#0d1015', null);
      // sights
      vBox(-w * 0.7, -w * 0.35, h * 0.55, h * 0.55 + 7, 0, 8, '#111418');
      vBox(w * 0.35, w * 0.7, h * 0.55, h * 0.55 + 7, 0, 8, '#111418');
      vBox(-2.5, 2.5, h * 0.55, h * 0.55 + 7, L - 12, L - 6, '#111418');
      // barrel tip / suppressor
      if (S.sil) {
        vTube(0, h * 0.05, w * 0.95, L, L + 78, '#23272d');
        for (let i = 1; i < 5; i++) vCircle3([0, h * 0.05, L + i * 15], w * 0.96, null, 'rgba(0,0,0,.35)', 1.5);
        vCircle3([0, h * 0.05, L + 78.5], w * 0.55, '#07090c', '#555e6b', 2);
        muzzle = [0, h * 0.05, L + 80];
      } else {
        vCircle3([0, h * 0.05, L + 0.5], w * 0.42, '#07090c', '#6b7482', 2);
        muzzle = [0, h * 0.05, L + 2];
      }
      // support hand on the left, trigger hand wrapped on the grip (drawn over the pistol)
      vHandAt([-22, -h - 52, 24], Math.PI * 0.66, 27, true, 'wrap', 4.5, -Math.PI * 0.30);
      vHandAt([8, -h - 40, 8], Math.PI * 0.40, 30, false, 'grip', 4.5, -Math.PI * 0.62);

      return muzzle;
    }

    // ---- long guns ----
    const L = S.len;
    const body = S.body;
    const wood = S.wood;
    const hgt = S.big ? 34 : 28;
    const hw = S.big ? 17 : 14;
    // stock
    if (S.rifle || S.sniper || S.shotgun) {
      if (S.stock === 'm4') {
        vTube(0, -4, 9, -70, 0, '#20242a');
        vBox(-hw * 0.9, hw * 0.9, -hgt * 0.9, hgt * 0.35, -110, -66, '#23272e');
        vBox(-hw * 0.95, hw * 0.95, -hgt * 0.95, -hgt * 0.6, -112, -70, '#15181d');
      } else if (S.sniper) {
        const pc = S.poly;
        vBox(-hw, hw, -hgt * 1.25, hgt * 0.3, -150, -10, pc, { side: vSkinSide(-hw, -hgt, hgt * 0.3, -80, null, pc), top: vMetalTop(-hw, hw, hgt * 0.3, -80, pc) });
        vBox(-hw * 0.7, hw * 0.7, hgt * 0.3, hgt * 0.75, -140, -70, pc); // cheek rest
        vBox(-hw * 1.05, hw * 1.05, -hgt * 1.3, hgt * 0.35, -156, -146, '#14171b');
        if (S.big) vBox(-hw * 0.6, hw * 0.6, -hgt * 0.2, hgt * 0.2, -120, -60, '#101318'); // thumbhole hint
      } else {
        const wd = wood || '#5a3a22';
        vBox(-hw * 0.9, hw * 0.9, -hgt * 1.1, hgt * 0.3, -130, -6, wd, { side: vWoodSide(-hw, -hgt, hgt * 0.3, -60, wd), left: vWoodSide(-hw, -hgt, hgt * 0.3, -60, wd), right: vWoodSide(hw, -hgt, hgt * 0.3, -60, wd), top: vWoodSide(-hw, hw, hgt * 0.3, -60, vmShade(wd, 0.15)) });
        vBox(-hw * 0.95, hw * 0.95, -hgt * 1.15, hgt * 0.32, -136, -128, '#1a1c1f');
      }
    } else if (S.smg) {
      vBox(-6, 6, -10, 6, -60, 0, '#20242a');
      vBox(-hw * 0.8, hw * 0.8, -hgt * 0.8, hgt * 0.3, -72, -56, '#23272e');
    }
    // receiver
    const recZ0 = 0, recZ1 = S.pistol ? 0 : (S.smg ? L * 0.55 : L * 0.42);
    const recSide = vSkinSide(-hw, -hgt * 0.5, hgt * 0.5, (recZ0 + recZ1) / 2, sk, body);
    vBox(-hw, hw, -hgt * 0.5, hgt * 0.5, recZ0, recZ1, body, { side: recSide, left: recSide, right: recSide, top: vSkinTop(-hw, hw, hgt * 0.5, (recZ0 + recZ1) / 2, sk, body) });
    // ejection port
    vPoly3([[hw + 0.3, -hgt * 0.05, recZ1 * 0.35], [hw + 0.3, hgt * 0.32, recZ1 * 0.35], [hw + 0.3, hgt * 0.32, recZ1 * 0.72], [hw + 0.3, -hgt * 0.05, recZ1 * 0.72]], '#0c0f13', null);
    // charging handle
    if (S.rifle && S.stock === 'm4') vBox(-hw * 0.6, hw * 0.6, hgt * 0.2, hgt * 0.45, -14, -2, '#3a4049');
    if (S.sniper) { vTube(hw + 6, hgt * 0.1, 4, recZ1 * 0.3, recZ1 * 0.55, '#8b95a3'); vCircle3([hw + 6, hgt * 0.1, recZ1 * 0.3 - 1], 7, '#aab3c0', '#333', 1); }

    // pistol grip
    vPush({ px: 0, py: -hgt * 0.5, pz: 16, rx: -0.35 });
    vBox(-hw * 0.7, hw * 0.7, -62, 0, -6, 26, wood && id === 'ak47' ? '#6e3f1e' : '#1f2329');
    vPop();
    // trigger guard
    vBox(-5, 5, -hgt * 0.5 - 20, -hgt * 0.5 - 16, 30, 62, dark);
    vBox(-5, 5, -hgt * 0.5 - 20, -hgt * 0.5, 58, 63, dark);

    // magazine
    const magDrop = reloadP >= 0 ? Math.sin(Math.min(1, reloadP * 1.3) * Math.PI) : 0;
    if (S.shotgun) {
      vTube(0, -hgt * 0.95, 9, recZ1, L * 0.86, '#2a2e34');
    } else if (S.smg && S.mag === 'grip') {
      // mp9 magazine inside grip
    } else if (S.sniper) {
      vBox(-hw * 0.7, hw * 0.7, -hgt * 0.5 - 40 - magDrop * 60, -hgt * 0.5, recZ1 * 0.55, recZ1 * 0.95, '#23272d');
    } else if (S.smg && S.mag === 'front') {
      vBox(-hw * 0.55, hw * 0.55, -hgt * 0.5 - 95 - magDrop * 70, -hgt * 0.5, recZ1 * 0.55, recZ1 * 0.55 + 26, '#2b3038');
    } else {
      const mz0 = recZ1 * 0.62, mz1 = recZ1 + 22;
      if (S.curvedMag) {
        const dy = magDrop * 70;
        const mSide = sk ? vSkinSide(-hw, -120, -hgt * 0.5, mz0, { c1: vmShade(sk.c2, -0.2), c2: vmShade(sk.c3 || sk.c2, -0.35), c3: '#1a1a1a' }, '#3a3026') : '#3b322a';
        vPoly3([[-hw * 0.75, -hgt * 0.5, mz0], [-hw * 0.75, -hgt * 0.5, mz1], [-hw * 0.75, -hgt * 0.5 - 60 - dy, mz1 + 26], [-hw * 0.75, -hgt * 0.5 - 105 - dy, mz1 + 62], [-hw * 0.75, -hgt * 0.5 - 105 - dy, mz0 + 78], [-hw * 0.75, -hgt * 0.5 - 55 - dy, mz0 + 40]], mSide, V_EDGE);
        for (let i = 1; i < 4; i++) vLine3([-hw * 0.76, -hgt * 0.5 - i * 22 - dy * 0.6, mz0 + i * 10], [-hw * 0.76, -hgt * 0.5 - i * 22 - dy * 0.6, mz1 + i * 14], 'rgba(0,0,0,.35)', 2);
      } else {
        vBox(-hw * 0.7, hw * 0.7, -hgt * 0.5 - 92 - magDrop * 70, -hgt * 0.5, mz0, mz1, '#2c3138');
      }
    }

    // handguard / forend
    const hgZ0 = recZ1, hgZ1 = S.smg ? L * 0.8 : L * 0.72;
    if (wood && !S.shotgun) {
      vBox(-hw * 0.95, hw * 0.95, -hgt * 0.55, hgt * 0.42, hgZ0, hgZ1, wood, { side: vWoodSide(-hw, -hgt * 0.55, hgt * 0.42, hgZ0, wood), left: vWoodSide(-hw, -hgt * 0.55, hgt * 0.42, hgZ0, wood), right: vWoodSide(hw, -hgt * 0.55, hgt * 0.42, hgZ0, wood), top: vWoodSide(-hw, hw, hgt * 0.42, hgZ0, vmShade(wood, 0.12)) });
      vBox(-hw * 0.6, hw * 0.6, hgt * 0.42, hgt * 0.8, hgZ0, hgZ1 - 10, wood, { side: vWoodSide(-hw, hgt * 0.42, hgt * 0.8, hgZ0, vmShade(wood, -0.1)) }); // upper handguard
    } else if (S.shotgun) {
      vBox(-hw * 1.05, hw * 1.05, -hgt * 0.95, -hgt * 0.1, hgZ0 * 0.9, hgZ1, '#2b2f35');
      for (let z = hgZ0; z < hgZ1; z += 14) vLine3([-hw * 1.06, -hgt * 0.9, z], [-hw * 1.06, -hgt * 0.15, z], 'rgba(0,0,0,.4)', 2.5);
    } else if (S.sniper) {
      const pc = S.poly;
      vBox(-hw * 0.9, hw * 0.9, -hgt * 0.45, hgt * 0.35, hgZ0, hgZ1, pc, { side: vSkinSide(-hw, -hgt * 0.45, hgt * 0.35, hgZ0, sk ? { c1: vmShade(sk.c1, -0.25), c2: vmShade(sk.c2, -0.25), c3: sk.c3 } : null, pc) });
    } else {
      const hgSide = vSkinSide(-hw, -hgt * 0.45, hgt * 0.42, hgZ0, sk ? { c1: vmShade(sk.c1, -0.1), c2: sk.c2, c3: sk.c3 } : null, '#252a31');
      vBox(-hw * 0.95, hw * 0.95, -hgt * 0.45, hgt * 0.42, hgZ0, hgZ1, '#252a31', { side: hgSide, left: hgSide, right: hgSide });
      // rails
      for (let z = hgZ0 + 6; z < hgZ1 - 4; z += 12) vLine3([-hw * 0.96, -hgt * 0.45, z], [-hw * 0.96, hgt * 0.42, z], 'rgba(0,0,0,.38)', 2.2);
      vBox(-hw * 0.5, hw * 0.5, hgt * 0.42, hgt * 0.58, hgZ0, S.stock === 'm4' ? L * 0.8 : hgZ1, '#1d2127');
    }

    // carry handle / sights
    if (S.carry) {
      vBox(-hw * 0.7, hw * 0.7, hgt * 0.5, hgt * 0.5 + 6, recZ0 + 10, recZ1 + 10, '#20242a');
      vBox(-hw * 0.7, -hw * 0.45, hgt * 0.5 + 6, hgt * 0.5 + 26, recZ0 + 16, recZ1, '#20242a');
      vBox(hw * 0.45, hw * 0.7, hgt * 0.5 + 6, hgt * 0.5 + 26, recZ0 + 16, recZ1, '#20242a');
      vBox(-hw * 0.7, hw * 0.7, hgt * 0.5 + 22, hgt * 0.5 + 28, recZ0 + 16, recZ1, '#20242a');
    } else if (S.rifle) {
      vBox(-3, 3, hgt * 0.5, hgt * 0.95, recZ0 + 20, recZ0 + 30, '#1b1f25');
    }
    if (S.scope) vScope3(recZ0 + 10, recZ1 + (S.big ? 120 : 100), hgt * 0.5 + (S.big ? 34 : 28), S.big ? 22 : 17, S.big);
    if (id === 'awp') {
      // Folded bipod on the AWM adds a distinct silhouette beneath its long fore-end.
      const hingeZ = L * 0.63, footZ = L * 0.83;
      vBox(-hw * 0.7, hw * 0.7, -hgt * 0.42, -hgt * 0.18, hingeZ - 8, hingeZ + 8, '#3b424b');
      vLine3([-hw * 0.45, -hgt * 0.25, hingeZ], [-hw * 1.45, -hgt * 1.8, footZ], '#252a31', 5);
      vLine3([hw * 0.45, -hgt * 0.25, hingeZ], [hw * 1.45, -hgt * 1.8, footZ], '#252a31', 5);
      vLine3([-hw * 1.45 - 4, -hgt * 1.8, footZ], [-hw * 1.45 + 4, -hgt * 1.8, footZ], '#8b95a3', 3);
      vLine3([hw * 1.45 - 4, -hgt * 1.8, footZ], [hw * 1.45 + 4, -hgt * 1.8, footZ], '#8b95a3', 3);
    }

    // barrel
    const bZ0 = hgZ1, bZ1 = L;
    const br = S.shotgun ? 11 : S.big ? 9 : S.sniper ? 7 : 6;
    const by = S.shotgun ? hgt * 0.05 : hgt * 0.02;
    if (S.shotgun) vTube(0, by, br, recZ1 * 0.8, bZ1, '#343a43');
    vTube(0, by, br, bZ0, bZ1, '#343a43');
    if (id === 'ak47') { // gas tube
      vTube(0, by + 20, 8, hgZ1, hgZ1 + 60, wood, { skin: null });
      vBox(-hw * 0.55, hw * 0.55, by + 10, by + 30, hgZ1, hgZ1 + 62, wood, { side: vWoodSide(-hw, by + 10, by + 30, hgZ1, wood) });
      // front sight block
      vBox(-5, 5, by, by + 40, bZ1 - 40, bZ1 - 26, '#2a2f36');
    }
    if (S.sil) {
      vTube(0, by, br * 2.1, bZ1 - 10, bZ1 + 95, '#20242a');
      for (let i = 1; i < 6; i++) vCircle3([0, by, bZ1 - 10 + i * 17], br * 2.12, null, 'rgba(0,0,0,.35)', 1.5);
      vCircle3([0, by, bZ1 + 95.5], br * 1.1, '#07090c', '#555e6b', 2);
      muzzle = [0, by, bZ1 + 97];
    } else {
      if (S.big || id === 'ak47') vTube(0, by, br * 1.35, bZ1 - 22, bZ1 + 8, '#23272e');
      vCircle3([0, by, bZ1 + (S.big || id === 'ak47' ? 8.5 : 0.5)], br * 0.55, '#06080b', '#6b7482', 1.6);
      muzzle = [0, by, bZ1 + 10];
    }
    if (!S.scope && !S.carry) vBox(-3, 3, by + br, by + br + 18, bZ1 - 30, bZ1 - 22, '#1b1f25');

    // ---- hands ----
    // right trigger hand behind grip
    vHandAt([4, -hgt * 0.5 - 40, 14], Math.PI * 0.40, 30, false, 'grip', 4.8, -Math.PI * 0.62);
    // left support hand under handguard
    const hz = (hgZ0 + hgZ1) / 2 + (S.shotgun ? 10 : 0);
    if (reloadP >= 0) {
      // left hand moves down to the magazine during reload
      const rp = Math.sin(reloadP * Math.PI);
      const hx = -hw - 16 - rp * 4, hy = -hgt * 0.6 - 18 - rp * 70;
      const hzz = hz - rp * (hz - recZ1 * 0.8);
      vHandAt([hx, hy, hzz], Math.PI * 0.62, 27, true, 'wrap', 4.6, -Math.PI * 0.22);
    } else {
      vHandAt([-hw - 12, -hgt * 0.72 - 8, hz], Math.PI * 0.64, 28, true, 'wrap', 4.8, -Math.PI * 0.22);
    }
    return muzzle;
  }

  // ---------- knives ----------
  // Extruded blade: outline in (x, y), extruded along z from z0 to z1
  function vExtrudeXY(outline, z0, z1, sideFill, faceFill) {
    const n = outline.length;
    const faces = [];
    for (let i = 0; i < n; i++) {
      const a = outline[i], b = outline[(i + 1) % n];
      const pts = [[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]];
      faces.push({ d: vDepth([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (z0 + z1) / 2]), pts });
    }
    faces.push({ d: vDepth([0, 0, z0]) - 0.01, pts: outline.map(p => [p[0], p[1], z0]), face: 1 });
    faces.push({ d: vDepth([0, 0, z1]) + 0.01, pts: outline.map(p => [p[0], p[1], z1]), face: 2 });
    faces.sort((p, q) => q.d - p.d);
    for (const f of faces) vPoly3(f.pts, f.face === 2 ? sideFill : f.face ? faceFill : sideFill, V_EDGE, 1.1);
  }
  function vBladeFill(sk, base, x0, x1, y) {
    if (!sk) return vGrad([x0, y, 0], [x1, y, 0], [[0, vmShade(base, 0.45)], [0.3, base], [0.6, vmShade(base, 0.1)], [0.8, '#ffffff'], [1, vmShade(base, -0.35)]]);
    return vGrad([x0, y, 0], [x1, y, 0], [[0, vmShade(sk.c1, 0.3)], [0.35, sk.c1], [0.65, sk.c2], [0.85, vmShade(sk.c3 || sk.c2, 0.2)], [1, vmShade(sk.c3 || sk.c2, -0.35)]]);
  }

  function drawPushDaggersFP(sk, A) {
    const sw = ME.swing;
    for (const side of [-1, 1]) {
      const slash = (VM.slashSide === side) ? Math.sin(sw * Math.PI) : 0;
      vPush({ tx: side * 118 - side * slash * 95, ty: -34 + slash * 10, tz: 10 - slash * 40, rz: side * 0.10 - side * slash * 0.9, ry: -side * slash * 0.5 });
      if (A.inspDual) {
        vPush({ pz: 120, rz: side * A.inspDual * 0.9, ry: A.inspDual * side * 1.2 });
      }
      // forearm rising from bottom
      vHandAt([0, -40, 30], Math.PI * 0.5 + side * 0.25, 36, side < 0, 'fist', 4.0, -Math.PI * 0.5);
      // T-bar grip across the fist (horizontal, left-right)
      vBox(-62, 62, -4, 24, 52, 84, '#262c35', { top: vMetalTop(-62, 62, 24, 60, '#3a424e') });
      for (let x = -48; x <= 48; x += 14) vBox(x - 2, x + 2, 0, 20, 51, 52.5, '#0e1116', { edge: false });
      // guard collar
      vBox(-20, 20, 22, 34, 56, 80, '#6b7482');
      // blade rising up from the T-grip, flat, slightly tilted forward
      {
        const bf2 = vBladeFill(sk, '#b9c4d3', -20, 20, 120);
        const bl = [[-15, 30, 62], [15, 30, 62], [15, 30, 76], [-15, 30, 76]];
        vExtrudeYZBlade([[56, 30], [82, 30], [76, 190], [66, 232], [56, 196]], 4.5, bf2, sk);
      }
      if (A.inspDual) vPop();
      vPop();
    }
  }

  function drawKnifeFP(id, sk, A) {
    if (id === 'pushdaggers') { drawPushDaggersFP(sk, A); return; }
    const sw = Math.sin(ME.swing * Math.PI);
    // arm from bottom right
    vPush({ rz: -sw * 0.9, tx: -sw * 40, tz: -sw * 30, ry: sw * 0.4 });
    if (id === 'karambit') {
      // handle along z
      vBox(-15, 15, -16, 16, 0, 100, '#262c35');
      for (let z = 20; z < 96; z += 19) vBox(-15.5, -14, -4, 4, z, z + 6, '#aab3c2', { edge: false });
      // finger ring at the rear (near the eye), clearly visible
      const ringPts = [], ringIn = [];
      for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI * 2; ringPts.push([0, -50 + Math.sin(a) * 34, -6 + Math.cos(a) * 34]); }
      // ring drawn as thick loop in yz plane
      H2.lineCap = 'round';
      const outer = [], inner = [];
      for (let i = 0; i <= 36; i++) { const a = i / 36 * Math.PI * 2; outer.push(vProj([0, -52 + Math.sin(a) * 36, -8 + Math.cos(a) * 36])); }
      H2.strokeStyle = '#1a1e25'; H2.lineWidth = Math.max(6, 15 * VP_.f / Math.max(40, vDepth([0, -52, -8])) ); H2.beginPath(); outer.forEach((p, i) => i ? H2.lineTo(p[0], p[1]) : H2.moveTo(p[0], p[1])); H2.stroke();
      H2.strokeStyle = '#4a5362'; H2.lineWidth *= 0.55; H2.stroke();
      H2.strokeStyle = 'rgba(255,255,255,.35)'; H2.lineWidth = 2; H2.beginPath();
      for (let i = 0; i <= 18; i++) { const a = Math.PI * 0.9 + i / 18 * Math.PI * 0.9; const p = vProj([-1, -52 + Math.sin(a) * 40, -8 + Math.cos(a) * 40]); i ? H2.lineTo(p[0], p[1]) : H2.moveTo(p[0], p[1]); }
      H2.stroke();
      // curved claw blade going forward then hooking down/up
      const bf = vBladeFill(sk, '#c3cddb', -40, 40, 0);
      const out = [];
      // blade outline in yz plane (x thin)
      const blade = [[4, 96], [44, 140], [62, 205], [30, 285], [8, 262], [26, 210], [14, 160], [-12, 108]];
      karambitBlade(blade, bf);
      vHandAt([2, -18, 50], Math.PI * 0.42, 34, false, 'fist', 4.6, -Math.PI * 0.62);
    } else if (id === 'butterfly') {
      // blade forward
      const bf = vBladeFill(sk, '#c7d0dd', -30, 30, 0);
      const blade = [[-11, 100], [11, 100], [9, 230], [0, 262], [-9, 230]];
      vExtrudeYZBlade([[100, -11], [100, 11], [236, 9], [270, 0], [236, -9]], 3.2, bf, sk);
      // two handles split, alongside the hand
      const open = 0.32 + (A.bflyOpen || 0) * 0.9;
      for (const s of [-1, 1]) {
        vPush({ pz: 100, ry: 0, rz: s * open });
        vBox(s * 15 - 11, s * 15 + 11, -9, 9, -100, 0, sk ? sk.c2 : '#39424f');
        vBox(s * 15 - 5, s * 15 + 5, -9.5, 9.5, -80, -30, '#0f131a', { edge: false });
        vPop();
      }
      vCircle3([0, 0, 100], 6, '#c3cad6', '#333', 1, 'y');
      vHandAt([2, -16, 46], Math.PI * 0.42, 34, false, 'fist', 4.6, -Math.PI * 0.62);
    } else if (id === 'navaja') {
      // Curved folding handle with bolsters, wood/marble insert and rivets; narrow clip-point blade
      const hFill = sk ? sk.c2 : '#6b3f22';
      vExtrudeYZBlade([[0, -13], [18, -15], [48, -20], [78, -18], [98, -8], [104, 6], [92, 16], [70, 12], [42, 8], [16, 10], [0, 12]], 7.5, '#8a5a32');
      vExtrudeYZBlade([[16, -8], [46, -12], [74, -10], [86, -2], [74, 6], [44, 3], [16, 5]], 8.2, hFill);
      vBox(-8.4, 8.4, -14, 14, -2, 16, '#c9a24a', { edge: false });
      vBox(-8.2, 8.2, -12, 16, 88, 106, '#d4af55', { edge: false });
      for (const z of [28, 50, 72]) vCircle3([-8.6, -2, z], 3.2, '#e6d08a', '#6b5420', 1, 'x');
      const bf = vBladeFill(sk, '#d5deea', -24, 24, 0);
      vExtrudeYZBlade([[8, -8], [8, 9], [150, 7], [196, 2], [214, -10], [176, -7], [120, -6]], 3.0, bf, sk);
      vLine3([-3.4, 2, 20], [-3.4, 1, 188], 'rgba(255,255,255,.62)', 1.5);
      vHandAt([2, -18, 52], Math.PI * 0.42, 34, false, 'fist', 4.6, -Math.PI * 0.62);
    } else {
      // M9 bayonet
      vBox(-15, 15, -16, 16, 0, 104, '#2b3326');
      for (let z = 12; z < 100; z += 15) vBox(-15.6, 15.6, -16.5, 16.5, z, z + 6, '#1b2118', { edge: false });
      vBox(-30, 30, -9, 9, 104, 114, '#70798a');
      // muzzle ring on guard
      H2.strokeStyle = '#8a94a6';
      const rc = vProj([-44, 0, 109]); H2.lineWidth = Math.max(3, 7 * VP_.f / Math.max(40, rc[2]));
      H2.beginPath(); H2.arc(rc[0], rc[1], 15 * VP_.f / Math.max(40, rc[2]), 0, 7); H2.stroke();
      const bf = vBladeFill(sk, '#c0cad8', -30, 30, 0);
      vExtrudeYZBlade([[114, -14], [114, 14], [282, 12], [318, -2], [292, -13]], 3.4, bf, sk);
      for (let i = 0; i < 8; i++) vLine3([-3.6, 6, 140 + i * 14], [-3.6, 13.5, 136 + i * 14], 'rgba(0,0,0,.55)', 2.2);
      vLine3([-3.6, 1, 120], [-3.6, -1, 296], 'rgba(255,255,255,.6)', 1.6);
      vHandAt([2, -18, 52], Math.PI * 0.42, 34, false, 'fist', 4.6, -Math.PI * 0.62);
    }
    vPop();
  }
  function karambitBlade(outline, fill) {
    // outline in (y, z); extrude thin along x
    const n = outline.length, th = 4;
    const faces = [];
    for (let i = 0; i < n; i++) {
      const a = outline[i], b = outline[(i + 1) % n];
      faces.push({ d: vDepth([0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), pts: [[-th, a[0], a[1]], [-th, b[0], b[1]], [th, b[0], b[1]], [th, a[0], a[1]]], side: 1 });
    }
    faces.push({ d: vDepth([-th, 0, 180]), pts: outline.map(p => [-th, p[0], p[1]]) });
    faces.push({ d: vDepth([th, 0, 180]), pts: outline.map(p => [th, p[0], p[1]]) });
    faces.sort((p, q) => q.d - p.d);
    for (const f of faces) vPoly3(f.pts, f.side ? vmShade('#7d8796', -0.1) : fill, 'rgba(255,255,255,.45)', 1.2);
  }

  // Blade outline given as [z, y] pairs, extruded thinly along x. Draws faces + fuller line.
  function vExtrudeYZBlade(outline, th, fill, sk) {
    const n = outline.length;
    const faces = [];
    for (let i = 0; i < n; i++) {
      const a = outline[i], b = outline[(i + 1) % n];
      faces.push({ d: vDepth([0, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2]), pts: [[-th, a[1], a[0]], [-th, b[1], b[0]], [th, b[1], b[0]], [th, a[1], a[0]]], side: 1 });
    }
    const zc = outline.reduce((q, p) => q + p[0], 0) / n;
    faces.push({ d: vDepth([-th, 0, zc]) - 0.005, pts: outline.map(p => [-th, p[1], p[0]]) });
    faces.push({ d: vDepth([th, 0, zc]) - 0.005, pts: outline.map(p => [th, p[1], p[0]]) });
    faces.sort((p, q) => q.d - p.d);
    for (const f of faces) vPoly3(f.pts, f.side ? vmShade(sk ? sk.c2 : '#8d98a8', -0.15) : fill, 'rgba(255,255,255,.45)', 1.2);
  }

  // ---------- main entry ----------
  function drawDetailedViewmodel(W, H, dpr, wp, sk) {
    const portrait = H > W;
    const now = performance.now();
    const id = wp.id;
    const cssW = W / dpr, cssH = H / dpr;
    // focal length: keep weapon size comfortable on desktop and portrait phones
    const f = (portrait ? Math.min(cssW * 1.55, cssH * 0.62) : Math.min(cssW * 0.62, cssH * 1.02)) * dpr;
    VP_.f = f;
    const cx = W * (portrait ? 0.52 : 0.50), cy = H * 0.50;
    VP_.cx = cx; VP_.cy = cy;

    const moving = ME.movingNow ? 1 : 0;
    const bobAmp = (1 - VM.crouchK * 0.55);
    const bobX = Math.sin(ME.bob) * 7 * dpr * bobAmp;
    const bobY = Math.abs(Math.cos(ME.bob)) * 6 * dpr * bobAmp;
    const swayPx = VM.swayX * 26 * dpr * (1 - VM.crouchK * 0.4), swayPy = VM.swayY * 20 * dpr;

    // draw animation
    const dT = VM.drawT < 1 ? 1 - easeIO(VM.drawT) : 0;
    // inspect
    const ip = vmInspectP(now);
    const iK = ip < 0 ? 0 : (ip < 0.18 ? easeIO(ip / 0.18) : ip > 0.84 ? 1 - easeIO((ip - 0.84) / 0.16) : 1);
    const iPhase = ip < 0 ? 0 : clamp((ip - 0.18) / 0.66, 0, 1);
    // reload
    let reloadP = -1;
    if (ME.reloading > 0 && wp.rel > 0) reloadP = clamp(1 - ME.reloading / wp.rel, 0, 1);
    const relK = reloadP >= 0 ? Math.sin(reloadP * Math.PI) : 0;
    const kick = ME.recoil;

    H2.save();
    if (heldNade) {
      // grenade in hand: reuse shaded grenade drawing, with throw-ready bob
      const bx = W * (portrait ? 0.62 : 0.66) + bobX;
      const by = H * (portrait ? 0.80 : 0.88) + bobY + dT * H * 0.4;
      H2.translate(bx, by);
      const sc = Math.min(W * (portrait ? 2.3 : 1.0) / 1180, H * (portrait ? 0.62 : 1.0) / 720) * (portrait ? 1.0 : 1.08);
      H2.scale(sc, sc);
      drawGrenadeVM(heldNade);
      H2.restore();
      return;
    }

    VT = [];
    const knife = wp.cls === 'knife';
    const dual = id === 'pushdaggers';
    // base placement in weapon space (camera at origin)
    let base;
    if (dual) base = { x: 0, y: -78, z: 250 };
    else if (knife) base = { x: portrait ? 34 : 62, y: -70, z: 200 };
    else if (wp.cls === 'pistol') base = { x: portrait ? 22 : 46, y: -22, z: 175 };
    else base = { x: portrait ? 22 : 44, y: -62, z: 175 };
    // crouch: steadier, slightly closer and more centered
    base.x -= VM.crouchK * (dual ? 0 : 8);
    base.y += VM.crouchK * 4;
    base.z -= VM.crouchK * 6;

    let tx = base.x + (bobX + swayPx) / dpr * 0.12, ty = base.y - (bobY - swayPy) / dpr * 0.12, tz = base.z;
    // recoil kick: weapon slides back toward the eye and up
    tz -= kick * 160; ty += kick * 18;
    let rx = kick * 1.6, ry = 0, rz = 0, roll = 0;
    // idle yaw so we see the left side nicely
    ry += knife ? 0.0 : -0.10;
    if (knife && !dual) ry = -0.12;
    rx += knife ? 0.12 : 0.02;

    // draw raise
    ty -= dT * 150; rz += dT * 0.35; rx -= dT * 0.5;
    // reload tilt
    if (relK > 0) { rz += relK * 0.55; rx -= relK * 0.35; ty -= relK * 14; ry += relK * 0.25; }
    // inspect
    const A = { reloadP, inspDual: 0, bflyOpen: 0 };
    if (iK > 0) {
      if (dual) {
        A.inspDual = iK;
        ty += iK * 20; tz -= iK * 20;
      } else if (id === 'karambit') {
        // spin around the finger ring
        const ringZ = -8, ringY = -52;
        vPush({ px: base.x, py: base.y + ringY, pz: base.z + ringZ, rx: Math.PI * 2 * easeIO(iPhase) * iK * 0 + 0 });
        // handled below via rz around ring
        vPop();
        ty += iK * 30; tx -= iK * (portrait ? 10 : 30);
      } else if (id === 'butterfly') {
        A.bflyOpen = vmBump(iPhase, 0.0, 0.5) ;
        rz += iK * Math.PI * 2 * easeIO(iPhase);
        ty += iK * 26;
      } else if (knife) {
        // M9 flips and gleams
        ry += iK * (0.9 + Math.sin(iPhase * Math.PI * 2) * 0.9);
        rz += iK * Math.sin(iPhase * Math.PI * 2) * 0.6;
        ty += iK * 24;
      } else {
        // tilt sideways to show the full side and skin
        rz += iK * (wp.cls === 'pistol' ? -0.55 : -0.62) * (portrait ? 0.8 : 1);
        ry += iK * (0.55 + Math.sin(iPhase * Math.PI) * 0.35);
        rx += iK * 0.1;
        tx -= iK * (portrait ? 6 : 26);
        ty += iK * (wp.cls === 'pistol' ? 26 : 30);
        tz += iK * (portrait ? 150 : 110);
      }
    }
    // movement sway rotation
    rz += VM.swayX * 0.05; ry += VM.swayX * 0.06;

    let muzzle = null;
    if (knife && id === 'karambit' && iK > 0) {
      // rotate around finger ring
      const piv = { x: tx, y: ty - 52, z: tz - 8 };
      vPush({ px: piv.x, py: piv.y, pz: piv.z, rx: -Math.PI * 2 * easeIO(iPhase) * (iK > 0.999 ? 1 : 1) * 1, tx: 0, ty: 0 });
      // scale rotation by iK: redo properly
      VT.pop();
      vPush({ px: piv.x, py: piv.y, pz: piv.z, rx: -Math.PI * 2 * (ip < 0 ? 0 : easeIO(clamp(ip, 0, 1))) });
      vPush({ tx, ty, tz, rx, ry, rz });
      drawKnifeFP(id, sk, A);
      vPop(); vPop();
    } else {
      vPush({ tx, ty, tz, rx, ry, rz });
      if (knife) drawKnifeFP(id, sk, A);
      else muzzle = drawGunFP(id, wp, sk, A);
      // inspect glint across the weapon
      if (iK > 0 && !dual) {
        const gx = -60 + iPhase * 420;
        H2.save();
        H2.globalCompositeOperation = 'lighter';
        const gp = vProj([0, 10, gx]);
        const rr = 70 * VP_.f / Math.max(60, gp[2]) * 0.35;
        const gg = H2.createRadialGradient(gp[0], gp[1], 1, gp[0], gp[1], rr);
        gg.addColorStop(0, 'rgba(255,255,255,' + (0.55 * iK).toFixed(3) + ')');
        gg.addColorStop(1, 'rgba(255,255,255,0)');
        H2.fillStyle = gg; H2.beginPath(); H2.arc(gp[0], gp[1], rr, 0, 7); H2.fill();
        H2.restore();
      }
      if (muzzle) vMuzzleFlash3(muzzle, wp);
      // shell casings
      if (!knife) {
        for (const sh of shells) {
          const sp = vProj([16, 12, 60]);
          H2.save();
          H2.translate(sp[0] + sh.x * dpr * 0.6, sp[1] + sh.y * dpr * 0.6);
          H2.rotate(sh.rot);
          const bg = H2.createLinearGradient(0, -3, 0, 3);
          bg.addColorStop(0, '#fff1a8'); bg.addColorStop(0.5, '#f0b429'); bg.addColorStop(1, '#92580e');
          H2.fillStyle = bg; H2.strokeStyle = '#92400e'; H2.lineWidth = 1;
          H2.beginPath(); H2.roundRect(-7 * dpr, -3 * dpr, 14 * dpr, 6 * dpr, 2 * dpr); H2.fill(); H2.stroke();
          H2.restore();
        }
      }
      vPop();
    }
    H2.restore();
  }

  function drawDetailedViewmodelV3(W, H, dpr, wp, sk) {
    H2.save();
    const portrait = H > W;
    const bobX = Math.sin(ME.bob) * 9 * dpr;
    const bobY = Math.abs(Math.cos(ME.bob)) * 8 * dpr;
    const kick = ME.recoil * 185 * dpr;
    const relP = ME.reloading > 0 ? Math.sin((ME.reloading / Math.max(0.1, wp.rel)) * Math.PI) : 0;

    let bx = W * (portrait ? 0.66 : 0.72) + bobX + kick * 0.35;
    const by = H * (portrait ? 0.80 : 0.88) + bobY + kick * 0.75 + relP * 70 * dpr;
    const id = wp.id;
    const dual = id === 'pushdaggers';
    if (dual || heldNade) bx = W * (dual ? 0.5 : (portrait ? 0.62 : 0.66)) + bobX;
    const sideGun = !heldNade && wp.cls !== 'knife';
    let byAdj = 0;
    if (sideGun) { bx = W * (portrait ? 0.70 : 0.66) + bobX + kick * 0.35; byAdj = -H * (portrait ? 0.10 : 0.13); }
    else if (wp.cls === 'knife' && !dual && !heldNade) { bx = W * (portrait ? 0.70 : 0.76) + bobX; byAdj = -H * 0.12; }
    const by2 = by + byAdj;
    H2.translate(bx, by2);
    H2.rotate((dual || heldNade) ? 0 : (-0.10 - ME.recoil * 1.15 - (id === 'butterfly' || wp.cls === 'knife' ? Math.sin(ME.swing * Math.PI) * 0.5 : 0) + relP * 0.3));
    const sc = Math.min(W * (portrait ? 2.3 : 1.0) / 1180, H * (portrait ? 0.62 : 1.0) / 720) * (portrait ? 1.0 : 1.08);
    H2.scale(sc, sc);

    const outline = 'rgba(0,0,0,.55)';
    let muzzle = null;

    if (heldNade) {
      drawGrenadeVM(heldNade);
    } else if (wp.cls === 'knife') {
      drawKnifeVM(id, sk);
    } else {
      muzzle = drawSideFirearm(id, wp, sk);
    }

    // Dynamic muzzle flash star & halo
    if (ME.muzzlePulse > 0.35 && !wp.melee && muzzle && !heldNade) {
      const [mx, my] = muzzle;
      const rad = (48 + ME.muzzlePulse * 28) * (wp.sil ? 0.55 : 1);
      const fg = H2.createRadialGradient(mx, my, 4, mx, my, rad);
      fg.addColorStop(0, 'rgba(255,255,235,0.98)');
      fg.addColorStop(0.35, 'rgba(255,190,65,0.75)');
      fg.addColorStop(1, 'rgba(255,95,10,0)');
      H2.fillStyle = fg;
      H2.beginPath(); H2.arc(mx, my, rad, 0, Math.PI * 2); H2.fill();
      H2.fillStyle = 'rgba(255,230,150,.85)';
      H2.beginPath();
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + ME.muzzlePulse; const rr2 = i % 2 ? rad * 0.25 : rad * 0.8; H2.lineTo(mx + Math.cos(a) * rr2, my + Math.sin(a) * rr2); }
      H2.closePath(); H2.fill();
    }

    // Ejected spinning brass shell casings
    for (const sh of shells) {
      H2.save();
      H2.translate(-10 + sh.x, -70 + sh.y);
      H2.rotate(sh.rot);
      const bg = H2.createLinearGradient(0, -3, 0, 3);
      bg.addColorStop(0, '#fff1a8'); bg.addColorStop(0.5, '#f0b429'); bg.addColorStop(1, '#92580e');
      H2.fillStyle = bg; H2.strokeStyle = '#92400e'; H2.lineWidth = 1;
      H2.beginPath(); H2.roundRect(-7, -3, 14, 6, 2); H2.fill(); H2.stroke();
      H2.restore();
    }

    H2.restore();
  }


  function drawSoftNadeFx(W, H) {
    if (!lastVP) return;
    const eyeY = ME.y + (ME.crouch ? 1.15 : 1.58);
    const focal = H / (2 * Math.tan(0.63));
    const now = performance.now();
    for (const f of nadeFx) {
      const k = f.t / f.max;
      if (f.kind === 'smoke') {
        const grow = clamp((f.max - f.t) / 1.2, 0.15, 1);
        const fade = clamp(f.t / 2.5, 0, 1);
        const list = f.puffs.concat([{ ox: 0, oy: 1.7, oz: 0, r: 3.0, ph: 1 }]);
        for (const pf of list) {
          const x = f.x + pf.ox * grow, y = pf.oy * grow + Math.sin(now * 0.0008 + pf.ph) * 0.15, z = f.z + pf.oz * grow;
          const pt = projectPoint(lastVP, x, y, z, W, H);
          if (!pt) continue;
          const d = Math.hypot(x - ME.x, y - eyeY, z - ME.z);
          if (d < 0.6) continue;
          const rad = Math.min(W, pf.r * grow * focal / Math.max(0.8, pt.d || d));
          const g = H2.createRadialGradient(pt.x - rad * 0.2, pt.y - rad * 0.25, rad * 0.05, pt.x, pt.y, rad);
          const a = 0.86 * fade;
          g.addColorStop(0, 'rgba(196,203,214,' + a.toFixed(3) + ')');
          g.addColorStop(0.55, 'rgba(150,160,176,' + (a * 0.8).toFixed(3) + ')');
          g.addColorStop(1, 'rgba(120,130,148,0)');
          H2.fillStyle = g; H2.beginPath(); H2.arc(pt.x, pt.y, rad, 0, 7); H2.fill();
        }
      } else if (f.kind === 'fire') {
        const fade = clamp(f.t / 1.2, 0, 1) * clamp((f.max - f.t) / 0.3, 0, 1);
        const gp = projectPoint(lastVP, f.x, 0.05, f.z, W, H);
        if (gp) {
          const rr2 = Math.min(W, f.r * focal / Math.max(0.8, gp.d));
          const g = H2.createRadialGradient(gp.x, gp.y, 2, gp.x, gp.y, rr2);
          g.addColorStop(0, 'rgba(255,170,40,' + (0.55 * fade).toFixed(3) + ')');
          g.addColorStop(1, 'rgba(255,80,0,0)');
          H2.save(); H2.translate(gp.x, gp.y); H2.scale(1, 0.38); H2.fillStyle = g; H2.beginPath(); H2.arc(0, 0, rr2, 0, 7); H2.fill(); H2.restore();
        }
        for (let i = 0; i < 11; i++) {
          const a = f.seed + i * 0.57, rd = (i % 4) * f.r * 0.3;
          const x = f.x + Math.cos(a) * rd, z = f.z + Math.sin(a) * rd;
          const flick = 0.75 + 0.25 * Math.sin(now * 0.013 + i * 1.9);
          const hgt = (0.9 + (i % 3) * 0.35) * flick * fade;
          const base = projectPoint(lastVP, x, 0.02, z, W, H);
          const top = projectPoint(lastVP, x, hgt, z, W, H);
          if (!base || !top) continue;
          const wpx = Math.min(W * 0.3, 0.42 * focal / Math.max(0.8, base.d));
          const g = H2.createRadialGradient(base.x, base.y - (base.y - top.y) * 0.3, 1, base.x, base.y - (base.y - top.y) * 0.35, Math.max(wpx, base.y - top.y));
          g.addColorStop(0, 'rgba(255,240,170,' + (0.95 * fade).toFixed(3) + ')');
          g.addColorStop(0.35, 'rgba(255,150,30,' + (0.8 * fade).toFixed(3) + ')');
          g.addColorStop(0.75, 'rgba(230,60,10,' + (0.35 * fade).toFixed(3) + ')');
          g.addColorStop(1, 'rgba(200,40,0,0)');
          H2.fillStyle = g; H2.beginPath(); H2.ellipse(base.x, (base.y + top.y) / 2, wpx, Math.max(4, (base.y - top.y) * 0.7), Math.sin(now * 0.01 + i) * 0.12, 0, 7); H2.fill();
        }
        const sp = projectPoint(lastVP, f.x, 2.4, f.z, W, H);
        if (sp) {
          const rad = Math.min(W * 0.3, 1.6 * focal / Math.max(0.8, sp.d));
          const g = H2.createRadialGradient(sp.x, sp.y, 2, sp.x, sp.y, rad);
          g.addColorStop(0, 'rgba(50,46,44,' + (0.45 * fade).toFixed(3) + ')'); g.addColorStop(1, 'rgba(40,38,36,0)');
          H2.fillStyle = g; H2.beginPath(); H2.arc(sp.x, sp.y, rad, 0, 7); H2.fill();
        }
      } else if (f.kind === 'blast') {
        const pt = projectPoint(lastVP, f.x, f.y + (1 - k) * 0.8, f.z, W, H);
        if (!pt) continue;
        const rad = Math.min(W, (0.8 + (1 - k) * 3.6) * focal / Math.max(0.8, pt.d));
        const g = H2.createRadialGradient(pt.x, pt.y, 2, pt.x, pt.y, rad);
        g.addColorStop(0, 'rgba(255,250,220,' + (0.95 * k).toFixed(3) + ')');
        g.addColorStop(0.4, 'rgba(255,150,40,' + (0.8 * k).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(120,40,10,0)');
        H2.fillStyle = g; H2.beginPath(); H2.arc(pt.x, pt.y, rad, 0, 7); H2.fill();
      }
    }
  }

  function renderHUD() {
    const W = hudc.width, H = hudc.height;
    H2.clearRect(0, 0, W, H);
    if (!inGame) return;

    const dpr = W / Math.max(1, window.innerWidth);
    const wp = WP[ME.wp] || WP.ak47;
    const sk = getEquippedSkin(ME.wp);

    // Floating name tags: hidden behind walls (line of sight), separated when overlapping, scaled by distance
    if (lastVP || window.MS3D) {
      const eyeY0 = ME.y + (ME.crouch ? 1.15 : 1.58);
      const tags = [];
      const collect = (p) => {
        if (!p.alive) return;
        const pt = window.MS3D ? window.MS3D.project(p.x, p.y + 2.02, p.z, W, H) : projectPoint(lastVP, p.x, p.y + 2.02, p.z, W, H);
        if (!pt || pt.d > 48 || pt.x < 0 || pt.x > W || pt.y < 0 || pt.y > H) return;
        if (!nadeLOS(ME.x, eyeY0, ME.z, p.x, p.y + 1.7, p.z)) return;
        tags.push({ p, x: pt.x, y: pt.y, d: pt.d });
      };
      for (const rp of remotePlayers.values()) collect(rp);
      for (const bot of localBots) collect(bot);
      tags.sort((a, b) => b.d - a.d);
      const placed = [];
      for (const t of tags) {
        const k = clamp(1.15 - t.d / 60, 0.62, 1.1);
        const bw = 54 * dpr * k, bh = 5 * dpr * k, th = 26 * dpr * k;
        let guard = 0;
        while (guard++ < 12 && placed.some(q => Math.abs(q.x - t.x) < (q.bw + bw) / 2 + 4 * dpr && Math.abs(q.y - t.y) < th)) t.y -= th * 0.8;
        placed.push({ x: t.x, y: t.y, bw });
        const p = t.p;
        const isAlly = p.team === ME.team;
        H2.font = '700 ' + Math.round(12 * dpr * k) + 'px system-ui, sans-serif';
        H2.textAlign = 'center';
        H2.fillStyle = 'rgba(0,0,0,0.65)';
        H2.fillRect(t.x - bw/2, t.y - 6*dpr*k, bw, bh);
        H2.fillStyle = isAlly ? '#38bdf8' : '#f87171';
        H2.fillRect(t.x - bw/2, t.y - 6*dpr*k, bw * clamp((p.hp || 0) / 100, 0, 1), bh);
        H2.lineWidth = 3 * dpr; H2.strokeStyle = 'rgba(0,0,0,.7)';
        H2.strokeText(p.name || 'Игрок', t.x, t.y - 11*dpr*k);
        H2.fillStyle = '#ffffff';
        H2.fillText(p.name || 'Игрок', t.x, t.y - 11*dpr*k);
      }
    }

    drawSoftNadeFx(W, H);
    if (!ME.scoped && ME.alive && !window.MS3D) drawDetailedViewmodel(W, H, dpr, wp, sk);

    if (ME.scoped) {
      H2.fillStyle = 'rgba(0,0,0,0.88)';
      const r = Math.min(W, H) * 0.40;
      H2.beginPath(); H2.rect(0, 0, W, H); H2.arc(W/2, H/2, r, 0, Math.PI * 2, true); H2.fill();
      H2.strokeStyle = 'rgba(0,0,0,0.9)'; H2.lineWidth = 2 * dpr;
      H2.beginPath(); H2.moveTo(W/2 - r, H/2); H2.lineTo(W/2 + r, H/2); H2.moveTo(W/2, H/2 - r); H2.lineTo(W/2, H/2 + r); H2.stroke();
    } else if (ME.alive) {
      const cx = W/2, cy = H/2, gap = (6 + ME.recoil * 90) * dpr * (1 - 0.35 * VM.crouchK), len = 9 * dpr;
      H2.strokeStyle = '#3dff7a'; H2.lineWidth = 2 * dpr;
      H2.beginPath();
      H2.moveTo(cx - gap - len, cy); H2.lineTo(cx - gap, cy);
      H2.moveTo(cx + gap, cy); H2.lineTo(cx + gap + len, cy);
      H2.moveTo(cx, cy - gap - len); H2.lineTo(cx, cy - gap);
      H2.moveTo(cx, cy + gap); H2.lineTo(cx, cy + gap + len);
      H2.stroke();
    }

    if (ME.hitMarker > 0) {
      const cx = W/2, cy = H/2, s = 11 * dpr;
      H2.strokeStyle = ME.hitHead ? '#ff3b3b' : '#ffffff'; H2.lineWidth = 2.6 * dpr;
      H2.beginPath();
      H2.moveTo(cx-s, cy-s); H2.lineTo(cx-4*dpr, cy-4*dpr);
      H2.moveTo(cx+s, cy-s); H2.lineTo(cx+4*dpr, cy-4*dpr);
      H2.moveTo(cx-s, cy+s); H2.lineTo(cx-4*dpr, cy+4*dpr);
      H2.moveTo(cx+s, cy+s); H2.lineTo(cx+4*dpr, cy+4*dpr);
      H2.stroke();
    }

    if (ME.damageFlash > 0) {
      H2.fillStyle = 'rgba(255,30,30,' + (ME.damageFlash * 0.6).toFixed(2) + ')';
      H2.fillRect(0, 0, W, H);
    }

    if (!ME.alive) {
      H2.fillStyle = 'rgba(8,10,20,0.58)'; H2.fillRect(0, 0, W, H);
      H2.fillStyle = '#fff'; H2.font = '800 ' + Math.round(30 * dpr) + 'px system-ui, sans-serif';
      H2.textAlign = 'center'; H2.fillText('Вы выбыли — возрождение через 3 сек…', W/2, H/2);
    }

    H2.textAlign = 'left';
    H2.fillStyle = 'rgba(10,14,28,0.78)';
    H2.beginPath(); H2.roundRect(16*dpr, H - 74*dpr, 320*dpr, 58*dpr, 12*dpr); H2.fill();
    H2.fillStyle = ME.hp > 35 ? '#3dff7a' : '#ff4d4d';
    H2.font = '800 ' + Math.round(25 * dpr) + 'px system-ui, sans-serif';
    H2.fillText('♥ ' + Math.max(0, Math.round(ME.hp)), 28*dpr, H - 36*dpr);
    H2.fillStyle = '#38bdf8';
    H2.font = '800 ' + Math.round(20 * dpr) + 'px system-ui, sans-serif';
    H2.fillText('🛡 ' + Math.round(ME.armor || 0), 124*dpr, H - 38*dpr);
    H2.fillStyle = '#ffd24a';
    H2.font = '900 ' + Math.round(21 * dpr) + 'px system-ui, sans-serif';
    H2.fillText(fmtMoney(ME.money), 214*dpr, H - 38*dpr);

    H2.textAlign = 'right';
    H2.fillStyle = 'rgba(10,14,28,0.75)';
    H2.beginPath(); H2.roundRect(W - 260*dpr, H - 78*dpr, 244*dpr, 60*dpr, 12*dpr); H2.fill();
    H2.fillStyle = '#fff';
    H2.font = '800 ' + Math.round(18 * dpr) + 'px system-ui, sans-serif';
    H2.fillText(wp.n + (sk ? ' | ' + sk.name : ''), W - 28*dpr, H - 50*dpr);
    H2.fillStyle = ME.reloading > 0 ? '#ffd24a' : '#00f0ff';
    H2.font = '700 ' + Math.round(20 * dpr) + 'px system-ui, sans-serif';
    H2.fillText(
      ME.reloading > 0 ? 'Перезарядка…' : wp.melee ? 'Ближний бой' : (ME.ammo[ME.wp] || 0) + ' / ' + (ME.reserve[ME.wp] || 0),
      W - 28*dpr, H - 26*dpr
    );

    H2.font = '700 ' + Math.round(13 * dpr) + 'px system-ui, sans-serif';
    killFeed.forEach((kf, idx) => {
      const y = (64 + idx * 26) * dpr;
      const txt = kf.killer + ' [' + kf.weapon + (kf.head ? ' 🎯' : '') + '] ' + kf.victim;
      const tw = H2.measureText(txt).width + 20 * dpr;
      H2.fillStyle = 'rgba(10,14,28,0.75)'; H2.fillRect(W - tw - 16*dpr, y - 16*dpr, tw, 22*dpr);
      H2.fillStyle = '#e2e8f0'; H2.fillText(txt, W - 26*dpr, y);
    });

    if (showScoreboard) {
      const bw = Math.min(540 * dpr, W - 32 * dpr);
      const rows = scoreboard.length ? scoreboard : [{ name: SV.nick, team: ME.team, kills: SV.kills, deaths: SV.deaths }];
      const bh = (64 + rows.length * 30) * dpr;
      const bx = (W - bw) / 2, by = (H - bh) / 2;
      H2.fillStyle = 'rgba(10,14,30,0.92)';
      H2.beginPath(); H2.roundRect(bx, by, bw, bh, 14*dpr); H2.fill();
      H2.strokeStyle = '#38bdf8'; H2.lineWidth = 2 * dpr; H2.stroke();
      H2.textAlign = 'left'; H2.fillStyle = '#fff';
      H2.font = '800 ' + Math.round(18 * dpr) + 'px system-ui, sans-serif';
      H2.fillText('Табло — ' + (currentRoom ? currentRoom.name : '') + ' (' + currentMap.name + ')', bx + 18*dpr, by + 30*dpr);
      H2.font = '700 ' + Math.round(14 * dpr) + 'px system-ui, sans-serif';
      rows.forEach((r, i) => {
        const ry = by + (60 + i * 30) * dpr;
        H2.fillStyle = r.team === 'A' ? '#60a5fa' : '#f87171';
        H2.fillText(r.name, bx + 18*dpr, ry);
        H2.textAlign = 'right'; H2.fillStyle = '#e2e8f0';
        H2.fillText('Убийств: ' + r.kills + '  ·  Смертей: ' + r.deaths, bx + bw - 18*dpr, ry);
        H2.textAlign = 'left';
      });
    }
    drawNadeHUD(W, H, dpr);
  }

  // (nade HUD drawn inside renderHUD)
  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (inGame) { updatePhysics(dt, now); render3D(now); renderHUD(); }
    requestAnimationFrame(loop);
  }

  /* ================= UI: LOBBY, ROOMS, 10 MAPS, UNIFIED CASES ================= */
  let selectedMapId = 'warehouse';

  function renderRooms() {
    const box = $('roomsList');
    if (!box) return;
    if (!roomsCache.length) {
      box.innerHTML = '<div class="empty-rooms">Сейчас нет открытых комнат. Создайте комнату на любой из 10 карт или нажмите «Быстрая игра».</div>';
      return;
    }
    box.innerHTML = roomsCache.map(r => {
      const mp = window.MS_MAPS.BY_ID[r.mapId] || window.MS_MAPS.BY_ID.warehouse;
      return '<div class="room-row">' +
        '<div><div class="room-name">' + esc(r.name) + '</div>' +
        '<div class="room-meta">Карта: <b>' + esc(mp.name) + '</b> · Игроков: <b>' + r.playerCount + '/' + r.maxPlayers + '</b>' + (r.botsEnabled ? ' · +боты для разминки' : ' · только игроки') + '</div></div>' +
        '<button class="btn sm" data-join="' + esc(r.id) + '">Войти</button></div>';
    }).join('');
    box.querySelectorAll('[data-join]').forEach(btn => {
      btn.addEventListener('click', () => {
        ensureAudio(); syncNick();
        sendWS({ type: 'join_room', roomId: btn.dataset.join, playerName: SV.nick, weapon: ME.wp, skin: getEquippedSkin(ME.wp) });
      });
    });
  }

  function renderMapGrid() {
    const grid = $('mapGrid');
    if (!grid) return;
    grid.innerHTML = window.MS_MAPS.LIST.map(m =>
      '<button type="button" class="map-card ' + (m.id === selectedMapId ? 'on' : '') + '" data-map="' + m.id + '">' +
      '<canvas width="240" height="110" data-mprev="' + m.id + '"></canvas>' +
      '<div class="map-info"><b>' + esc(m.name) + '</b><span>' + esc(m.subtitle) + '</span></div></button>'
    ).join('');
    grid.querySelectorAll('canvas[data-mprev]').forEach(c => {
      const m = window.MS_MAPS.BY_ID[c.dataset.mprev];
      if (m) window.MS_MAPS.drawPreview(m, c);
    });
    grid.querySelectorAll('.map-card').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedMapId = btn.dataset.map;
        grid.querySelectorAll('.map-card').forEach(x => x.classList.toggle('on', x.dataset.map === selectedMapId));
      });
    });
  }

  function syncNick() {
    const inp = $('nickInput');
    if (!inp) return;
    const v = inp.value.trim().slice(0, 20);
    if (v) { SV.nick = v; save(); sendWS({ type: 'set_name', name: SV.nick }); }
  }

  function enterMatchUI(chatHist) {
    inGame = true;
    ME.money = 4000; ME.armor = 0; ME.helmet = false; buyMenuOpen = false;
    const bm = $('buyMenu'); if (bm) bm.classList.remove('open');
    $('lobbyShell').classList.add('hidden');
    $('gameShell').classList.remove('hidden');
    $('matchRoomInfo').textContent = currentRoom.name + ' · ' + currentMap.name;
    chatArchive.length = 0;
    $('chatSearchInput').value = '';
    $('chatSearchWrap').classList.add('hidden');
    $('chatSearchToggle').classList.remove('search-on');
    $('chatLog').innerHTML = '';
    for (const c of chatHist) addChatLine(c.name, c.text, c.team === 'A' ? 'a' : 'b');
    voiceUpdateUI();
    if (MOBILE) $('mobileHud').classList.remove('hidden');
    else $('lockHint').style.display = 'flex';
    resize();
  }

  function exitMatchUI() {
    stopVoice(true);
    chatArchive.length = 0;
    inGame = false; firing = false; chatOpen = false; buyMenuOpen = false; ME.scoped = false;
    const bm = $('buyMenu'); if (bm) bm.classList.remove('open');
    if (document.pointerLockElement) document.exitPointerLock();
    sendWS({ type: 'leave_room' });
    currentRoom = null; remotePlayers.clear(); localBots.length = 0;
    $('gameShell').classList.add('hidden');
    $('mobileHud').classList.add('hidden');
    $('lobbyShell').classList.remove('hidden');
    sendWS({ type: 'list_rooms' });
  }

  function addChatLine(name, text, cls) {
    if (typeof text === 'string' && text.startsWith(VOICE_MARK)) return;
    chatArchive.push({ name: String(name || 'Игрок'), text: String(text || ''), cls: cls || '' });
    if (chatArchive.length > 500) chatArchive.splice(0, chatArchive.length - 500);
    renderChatLines();
  }

  function renderChatLines() {
    const log = $('chatLog');
    if (!log) return;
    const query = ($('chatSearchInput')?.value || '').trim().toLocaleLowerCase('ru');
    const matches = query ? chatArchive.filter(c => (c.name + ' ' + c.text).toLocaleLowerCase('ru').includes(query)) : chatArchive;
    const rows = query ? matches.slice(-40) : matches.slice(-12);
    log.innerHTML = rows.map(c => '<div class="chat-line ' + esc(c.cls) + '"><b>' + esc(c.name) + ':</b> ' + esc(c.text) + '</div>').join('');
    if (query && !rows.length) log.innerHTML = '<div class="chat-line sys">Ничего не найдено</div>';
    const count = $('chatSearchCount');
    if (count) count.textContent = query ? (matches.length + ' найдено') : '';
    log.scrollTop = log.scrollHeight;
  }

  /* ================= OWNER PERKS (аккаунт marknurlybaev) ================= */
  // Владелец сайта: все кейсы и весь магазин скинов бесплатны (0 ₽). Для остальных — обычные цены.
  function mgIsOwner() {
    try { return !!(window.MarkGameAccount && typeof window.MarkGameAccount.isOwner === 'function' && window.MarkGameAccount.isOwner()); } catch (e) { return false; }
  }
  let mgOwnerLast = null;
  function mgOwnerRefresh(force) {
    const o = mgIsOwner();
    if (!force && o === mgOwnerLast) return;
    mgOwnerLast = o;
    try { renderCasesTab(); } catch (e) {}
    try { renderShop(); } catch (e) {}
    try { updateBalanceUI(); } catch (e) {}
    document.body.classList.toggle('mg-owner', o);
  }
  window.addEventListener('markgame:auth-change', () => mgOwnerRefresh(false));

  /* ================= UNIFIED CASES & INVENTORY UI ================= */
  let activeCase = null, spinning = false;

  function renderCasesTab() {
    const status = $('casePricingBanner');
    const owner = mgIsOwner();
    if (status && owner) {
      status.innerHTML = '<span class="free-pill">👑 БЕСПЛАТНО · 0 ₽</span> Аккаунт создателя: все кейсы открываются бесплатно, без ограничений.';
    } else if (status) {
      if (!SV.freeCaseUsed) {
        status.innerHTML = '<span class="free-pill">БЕСПЛАТНО (1-е пробное открытие)</span> Первое открытие бесплатно только для обычных кейсов. Перчаточный и ножевой кейсы сразу стоят <b>2 000 ₽</b> за открытие; остальные — <b>50 ₽</b>.';
      } else if (SV.paidCredits > 0) {
        status.innerHTML = '<span class="free-pill">ОПЛАЧЕНО: ' + SV.paidCredits + '</span> У вас есть активированное открытие кейса — выберите любой кейс ниже.';
      } else {
        status.innerHTML = '<span class="paid-pill">Цена за открытие</span> Пробное открытие использовано. Кейс «Перчаток» и кейс «Клинок» — <b>2 000 ₽</b>; остальные кейсы — <b>50 ₽</b>.';
      }
    }

    const grid = $('casesGrid');
    if (!grid) return;

    grid.innerHTML = window.MS_CASES.CASES.map(cs =>
      '<div class="case-card" style="--cc:' + cs.color + '" data-cid="' + cs.id + '">' +
      '<div class="case-badge">' + (owner ? 'БЕСПЛАТНО · 0 ₽' : !SV.freeCaseUsed && !cs.openPrice ? 'БЕСПЛАТНО (1-е)' : SV.paidCredits > 0 ? 'Оплачено ✓' : fmtRub(Number(cs.openPrice) || 50)) + '</div>' +
      '<canvas class="case-art" width="360" height="230" data-case="' + cs.id + '"></canvas>' +
      '<h3>' + esc(cs.name) + '</h3>' +
      '<div class="case-sub">' + cs.list.length + ' скинов · ' + fmtRub(Math.min(...cs.list.map(x => x.price))) + ' – ' + fmtRub(Math.max(...cs.list.map(x => x.price))) + '</div>' +
      '<button class="btn sm" data-open-case="' + cs.id + '">' + (owner ? 'Открыть бесплатно (0 ₽)' : !SV.freeCaseUsed && !cs.openPrice ? 'Открыть бесплатно' : SV.paidCredits > 0 ? 'Открыть кейс' : 'Открыть за ' + fmtRub(Number(cs.openPrice) || 50)) + '</button></div>'
    ).join('');

    grid.querySelectorAll('canvas[data-case]').forEach(c => {
      const cs = window.MS_CASES.CASES.find(x => x.id === c.dataset.case);
      if (cs && window.MS_ART) window.MS_ART.drawCaseArt(c, cs);
    });
    grid.querySelectorAll('[data-open-case]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cs = window.MS_CASES.CASES.find(c => c.id === btn.dataset.openCase);
        if (cs) requestOpenCase(cs);
      });
    });
  }

  function requestOpenCase(cs) {
    if (spinning) return;
    activeCase = cs;
    if (mgIsOwner()) {
      // создатель: открытие бесплатно, пробное открытие и оплаченные кредиты не расходуются
      SV.casesOpened = (SV.casesOpened || 0) + 1;
      save(); renderCasesTab(); startRoulette(cs); return;
    }
    if (!SV.freeCaseUsed && !cs.openPrice) {
      SV.freeCaseUsed = true; SV.casesOpened = (SV.casesOpened || 0) + 1;
      save(); renderCasesTab(); startRoulette(cs); return;
    }
    if (SV.paidCredits > 0) {
      SV.paidCredits -= 1; SV.casesOpened = (SV.casesOpened || 0) + 1;
      save(); renderCasesTab(); startRoulette(cs); return;
    }
    openPaymentModal(cs);
  }

  function openPaymentModal(cs) {
    $('payCaseName').textContent = cs.name; const priceLabel = fmtRub(Number(cs.openPrice) || 50); ['payTitlePrice', 'payIntroPrice', 'payAmount', 'payConfirmPrice'].forEach(id => { const el = $(id); if (el) el.textContent = priceLabel; });
    $('payCodeInput').value = '';
    $('payError').textContent = '';
    $('payModal').classList.remove('hidden');
  }

  function startRoulette(cs) {
    spinning = true;
    ensureAudio();
    const wrap = $('rouletteWrap'), strip = $('rouletteStrip'), resBox = $('rouletteResult');
    wrap.classList.remove('hidden');
    resBox.classList.add('hidden');
    $('rouletteTitle').textContent = 'Открываем: ' + cs.name;

    const winItem = window.MS_CASES.rollCase(cs);
    const WIN_IDX = 34, TOTAL = 44;
    strip.style.transition = 'none'; strip.style.transform = 'translateX(0px)'; strip.innerHTML = '';

    for (let i = 0; i < TOTAL; i++) {
      const it = i === WIN_IDX ? winItem : window.MS_CASES.rollCase(cs);
      const sk = window.MS_CASES.SKINS[it.s];
      const rc = window.MS_CASES.RAR[sk.ri].c;
      const card = document.createElement('div');
      card.className = 'r-card';
      card.style.borderColor = rc;
      card.innerHTML = '<canvas width="256" height="144"></canvas><div class="r-w">' + esc(sk.w) + '</div><div class="r-s" style="color:' + rc + '">' + esc(sk.s) + '</div>';
      window.MS_CASES.drawSkinIcon(card.querySelector('canvas'), sk);
      strip.appendChild(card);
    }

    const cardW = 144, viewW = $('rouletteWindow').clientWidth || 600;
    const targetX = WIN_IDX * cardW + cardW / 2 - viewW / 2 + (Math.random() - 0.5) * 44;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        strip.style.transition = 'transform 3.1s cubic-bezier(0.12, 0.85, 0.18, 1)';
        strip.style.transform = 'translateX(-' + Math.max(0, targetX) + 'px)';
      });
    });

    for (let k = 0; k < 18; k++) setTimeout(() => playTone(520 + k * 14, 0.03, 0.05, 'triangle'), k * k * 9);

    setTimeout(() => {
      spinning = false;
      SV.inv.unshift(winItem);
      save(); renderInventory();
      const sk = window.MS_CASES.SKINS[winItem.s];
      const rc = window.MS_CASES.RAR[sk.ri].c;
      const wear = window.MS_CASES.WEAR[winItem.w]?.n || '';
      playTone(sk.ri >= 4 ? 980 : 660, 0.28, 0.18, 'triangle');
      resBox.innerHTML =
        '<div class="drop-title" style="color:' + rc + '">Выпало: ' + esc(sk.name) + (winItem.t ? ' ★ StatTrack' : '') + '</div>' +
        '<div class="drop-sub">' + esc(sk.glove && window.MS_CASES.RAR[sk.ri].k === 'gold' ? 'Редкие перчатки' : window.MS_CASES.RAR[sk.ri].n) + ' · ' + esc(wear) + ' · <span class="price-tag">' + fmtRub(sk.price) + '</span></div>' +
        '<div class="drop-actions">' +
        '<button class="btn sm" id="equipDropBtn">' + (isGloveSkin(sk) ? 'Надеть перчатки' : ('Надеть в бой (' + esc(WP[sk.mapWp]?.n || sk.w) + ')')) + '</button>' +
        '<button class="btn sm ghost" id="closeRouletteBtn">Закрыть</button></div>';
      resBox.classList.remove('hidden');
      $('equipDropBtn').addEventListener('click', () => {
        const r = equipSkinById(sk.id); renderInventory(); renderLoadout();
        toast(r && r.glove ? ('Перчатки надеты: «' + sk.s + '»') : r && r.kid ? (WP[r.kid].n + ' надеты в слот 5 · скин «' + sk.s + '»') : 'Скин надет на ' + (WP[sk.mapWp]?.n || sk.w));
      });
      $('closeRouletteBtn').addEventListener('click', () => wrap.classList.add('hidden'));
    }, 3250);
  }

  let invFilter = 'all';
  function invMatchesFilter(sk) {
    if (!sk) return false;
    if (invFilter === 'gloves') return isGloveSkin(sk);
    if (invFilter === 'knives') return Boolean(skinKnifeId(sk));
    if (invFilter === 'guns') return !isGloveSkin(sk) && !skinKnifeId(sk);
    return true;
  }
  function renderInventory() {
    const grid = $('invGrid'), cnt = $('invCount');
    if (cnt) cnt.textContent = String(SV.inv.length);
    if (!grid) return;
    document.querySelectorAll('#invFilters [data-inv]').forEach(b => b.classList.toggle('on', b.dataset.inv === invFilter));
    const gloveNow = getEquippedGlove();
    const gloveBar = $('gloveEquipBar');
    if (gloveBar) {
      gloveBar.innerHTML = gloveNow
        ? ('Сейчас надеты: <b>' + esc(gloveNow.name) + '</b> <button class="btn xs ghost" id="unequipGlovesBtn" type="button">Снять перчатки</button>')
        : 'Перчатки не надеты — используются стандартные тактические. Откройте «Кейс Перчаток» или выберите фильтр «Перчатки».';
      const ub = $('unequipGlovesBtn');
      if (ub) ub.addEventListener('click', () => { unequipGloves(); renderInventory(); renderLoadout(); toast('Стандартные тактические перчатки'); });
    }
    if (!SV.inv.length) {
      grid.innerHTML = '<div class="empty-rooms">Инвентарь пуст. Откройте первый бесплатный кейс во вкладке «Кейсы»!</div>';
      return;
    }
    const rows = SV.inv.map((it, idx) => ({ it, idx, sk: window.MS_CASES.SKINS[it.s] })).filter(x => invMatchesFilter(x.sk));
    if (!rows.length) {
      grid.innerHTML = '<div class="empty-rooms">В этой категории пока пусто.</div>';
      return;
    }
    grid.innerHTML = rows.map(({ it, idx, sk }) => {
      const rc = window.MS_CASES.RAR[sk.ri].c;
      const equipped = isGloveSkin(sk) ? SV.eqGlove === sk.id : SV.eqSkins[skinKnifeId(sk) || sk.mapWp] === sk.id;
      return '<div class="inv-card ' + (equipped ? 'eq' : '') + '" style="--rc:' + rc + '" data-idx="' + idx + '">' +
        '<canvas width="320" height="190" data-sk="' + sk.id + '"></canvas>' +
        '<div class="inv-w">' + esc(sk.w) + '</div>' +
        '<div class="inv-s" style="color:' + rc + '">' + esc(sk.s) + '</div>' +
        '<div><span class="price-tag">' + fmtRub(sk.price) + '</span></div>' +
        '<div class="inv-actions"><button class="btn xs ' + (equipped ? 'ghost' : '') + '" data-equip="' + sk.id + '" data-wp="' + sk.mapWp + '">' + (equipped ? (isGloveSkin(sk) ? 'Снять' : 'Надет ✓') : (isGloveSkin(sk) ? 'Надеть перчатки' : 'Надеть в бой')) + '</button>' +
        '<button class="btn xs sell" data-sell="' + idx + '">Продать за ' + fmtRub(sk.price) + '</button></div></div>';
    }).join('');
    grid.querySelectorAll('canvas[data-sk]').forEach(c => {
      const sk = window.MS_CASES.SKINS[Number(c.dataset.sk)];
      if (sk) window.MS_CASES.drawSkinIcon(c, sk);
    });
    grid.querySelectorAll('[data-equip]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = Number(btn.dataset.equip);
        const sk = window.MS_CASES.SKINS[sid];
        if (isGloveSkin(sk) && SV.eqGlove === sid) {
          unequipGloves(); renderInventory(); renderLoadout();
          toast('Стандартные тактические перчатки');
          return;
        }
        const r = equipSkinById(sid);
        renderInventory(); renderLoadout();
        if (r && r.glove) toast('Перчатки надеты: «' + r.sk.s + '»');
        else if (r && r.kid) toast(WP[r.kid].n + ' — в слоте 5 ✓ · скин «' + r.sk.s + '»');
        else toast('Скин надет на ' + (WP[btn.dataset.wp]?.n || btn.dataset.wp));
      });
    });
    grid.querySelectorAll('[data-sell]').forEach(btn => {
      btn.addEventListener('click', () => sellInvItem(Number(btn.dataset.sell)));
    });
  }

  // ---------- economy: balance, sell, shop ----------
  function fmtRub(v) { return Math.round(Number(v) || 0).toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' ₽'; }
  function updateBalanceUI() {
    const t = 'Баланс: ' + fmtRub(SV.balance || 0) + (mgIsOwner() ? ' · 👑 Магазин: 0 ₽' : '');
    if ($('balancePill')) $('balancePill').textContent = t;
    if ($('shopBalance')) $('shopBalance').textContent = t;
  }
  function sellInvItem(idx) {
    const it = SV.inv[idx];
    if (!it) return;
    const sk = window.MS_CASES.SKINS[it.s];
    if (!sk) return;
    SV.inv.splice(idx, 1);
    SV.balance = (SV.balance || 0) + (sk.price || 0);
    const key = skinKnifeId(sk) || sk.mapWp;
    if (SV.eqSkins[key] === sk.id && !SV.inv.some(x => x.s === sk.id)) delete SV.eqSkins[key];
    if (isGloveSkin(sk) && SV.eqGlove === sk.id && !SV.inv.some(x => x.s === sk.id)) {
      SV.eqGlove = null;
      if (window.MS3D && window.MS3D.setGlove) window.MS3D.setGlove(null);
    }
    if (upg.srcUid && it.uid === upg.srcUid) upg.srcUid = null;
    save();
    updateBalanceUI();
    renderInventory(); renderLoadout(); renderUpgrader(); renderShop();
    toast('Продано: ' + sk.name + ' за ' + fmtRub(sk.price));
  }
  let shopInit = false;
  function renderShop() {
    const grid = $('shopGrid');
    if (!grid) return;
    const sel = $('shopWeapon');
    if (!shopInit && sel) {
      const ids = [...new Set(window.MS_CASES.SKINS.filter(x => !isGloveSkin(x)).map(x => skinKnifeId(x) || x.mapWp))];
      sel.innerHTML = '<option value="">Все оружия</option><option value="gloves">Перчатки</option>' + ids.map(id => '<option value="' + id + '">' + esc(WP[id]?.n || id) + '</option>').join('');
      ['shopWeapon', 'shopSort', 'shopAfford'].forEach(id => $(id) && $(id).addEventListener('change', renderShop));
      shopInit = true;
    }
    const fw = sel ? sel.value : '';
    const desc = $('shopSort') && $('shopSort').value === 'desc';
    const afford = $('shopAfford') && $('shopAfford').checked;
    const owner = mgIsOwner();
    let list = window.MS_CASES.SKINS.filter(x => (!fw || (fw === 'gloves' ? isGloveSkin(x) : (!isGloveSkin(x) && (skinKnifeId(x) || x.mapWp) === fw))) && (!afford || owner || x.price <= (SV.balance || 0)));
    list = list.slice().sort((a, b) => desc ? b.price - a.price : a.price - b.price);
    grid.innerHTML = list.map(sk => {
      const rc = window.MS_CASES.RAR[sk.ri].c;
      const can = owner || (SV.balance || 0) >= sk.price;
      return '<div class="shop-card" style="--rc:' + rc + '"><canvas width="320" height="190" data-sk="' + sk.id + '"></canvas>' +
        '<div class="inv-w">' + esc(sk.w) + '</div><div class="inv-s" style="color:' + rc + '">' + esc(sk.s) + '</div>' +
        '<div><span class="price-tag">' + (owner ? '0 ₽ · Бесплатно' : fmtRub(sk.price)) + '</span></div>' +
        '<button class="btn xs ' + (can ? 'gold' : 'ghost') + '" data-buy="' + sk.id + '"' + (can ? '' : ' disabled') + '>' + (owner ? 'Получить бесплатно (0 ₽)' : can ? 'Купить за ' + fmtRub(sk.price) : 'Нужно ' + fmtRub(sk.price)) + '</button></div>';
    }).join('') || '<div class="empty-rooms">Нет скинов по выбранному фильтру.</div>';
    grid.querySelectorAll('canvas[data-sk]').forEach(c => { const sk = window.MS_CASES.SKINS[Number(c.dataset.sk)]; if (sk) window.MS_CASES.drawSkinIcon(c, sk); });
    grid.querySelectorAll('[data-buy]').forEach(b => b.addEventListener('click', () => buySkin(Number(b.dataset.buy))));
    updateBalanceUI();
  }
  function buySkin(sid) {
    const sk = window.MS_CASES.SKINS[sid];
    if (!sk) return;
    const owner = mgIsOwner();
    if (!owner && (SV.balance || 0) < sk.price) { toast('Недостаточно средств: нужно ' + fmtRub(sk.price)); return; }
    if (!owner) SV.balance -= sk.price;
    SV.inv.unshift({ s: sk.id, w: 0, t: 0, uid: 'shop_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) });
    save(); updateBalanceUI(); renderInventory(); renderShop(); renderUpgrader();
    playTone(760, 0.12, 0.12, 'triangle');
    toast(owner ? ('Получено бесплатно: ' + sk.name + ' (0 ₽)') : ('Куплено: ' + sk.name + ' за ' + fmtRub(sk.price)));
  }

  const WP_ART_MODEL = { bayonet:'m9', karambit:'karambit', pushdaggers:'daggers', butterfly:'butterfly', navaja:'navaja', skeleton:'skeleton', fairbairn:'fairbairn', kris:'kris', kabar:'kabar' };
  function renderLoadout() {
    const box = $('loadoutGrid');
    if (!box) return;
    const bySlot = { 1:[], 2:[], 3:[] };
    Object.values(WP).forEach(w => bySlot[actionSlotOf(w)].push(w));
    const slotNames = { 1:'1 · Основное оружие — выбери одно', 2:'2 · Пистолет', 3:'3 · Нож' };
    box.innerHTML = [1,2,3].map(sl =>
      '<div class="ld-slot"><label>' + slotNames[sl] + '</label><div class="ld-cards">' +
      bySlot[sl].map(w => {
        const sid = SV.eqSkins[w.id];
        const sk = (typeof sid === 'number') ? window.MS_CASES.SKINS[sid] : null;
        const on = SV.ld[sl] === w.id;
        return '<button type="button" class="ld-card' + (on ? ' on' : '') + '" data-slot="' + sl + '" data-wp="' + w.id + '">' +
          '<canvas width="300" height="170" data-ldwp="' + w.id + '"></canvas>' +
          '<div class="ld-name">' + esc(w.n) + (on ? ' <span class="ld-on">✓ в бою</span>' : '') + '</div>' +
          '<div class="ld-skin">' + (sk ? esc(sk.s) + ' · <span class="price-tag">' + fmtRub(sk.price) + '</span>' : 'Стандарт') + '</div></button>';
      }).join('') + '</div></div>'
    ).join('') +
    '<div class="ld-slot ld-nades"><label>Гранаты · G / 6–0 · по одной каждого типа, пополняются при возрождении</label><div class="ld-cards">' +
    [['he','#4b5a34'],['flash','#8b929c'],['molotov','#9a5a16'],['decoy','#3f5b78'],['smoke','#5b6670']].map(([k]) =>
      '<div class="ld-card nade"><canvas width="300" height="170" data-nadeart="' + k + '"></canvas><div class="ld-name">' + NADE_INFO[k].n + '</div><div class="ld-skin">' + NADE_INFO[k].key + '</div></div>').join('') +
    '</div></div>' +
    (function(){
      const gsk = getEquippedGlove() ? window.MS_CASES.SKINS[SV.eqGlove] : null;
      return '<div class="ld-slot"><label>Перчатки</label><div class="ld-cards">' +
        '<button type="button" class="ld-card' + (!gsk ? ' on' : '') + '" data-glove="none">' +
        '<canvas width="300" height="170" data-gloveart="default"></canvas>' +
        '<div class="ld-name">Тактические' + (!gsk ? ' <span class="ld-on">✓ в бою</span>' : '') + '</div>' +
        '<div class="ld-skin">Стандарт</div></button>' +
        (gsk ? '<button type="button" class="ld-card on" data-glove="' + gsk.id + '"><canvas width="300" height="170" data-sk="' + gsk.id + '"></canvas><div class="ld-name">' + esc(gsk.w) + ' <span class="ld-on">✓ в бою</span></div><div class="ld-skin">' + esc(gsk.s) + '</div></button>' : '') +
        '</div></div>';
    })();
    box.querySelectorAll('canvas[data-ldwp]').forEach(c => {
      const id = c.dataset.ldwp;
      const sid = SV.eqSkins[id];
      const sk = (typeof sid === 'number') ? window.MS_CASES.SKINS[sid] : null;
      const model = sk ? sk.t : (WP_ART_MODEL[id] || id);
      if (window.MS_ART) window.MS_ART.drawSkinIcon(c, { t: model, col: sk ? sk.col : undefined, pat: sk ? sk.pat : 'grad' }, sk ? window.MS_CASES.RAR[sk.ri].c : '#38bdf8');
    });
    box.querySelectorAll('canvas[data-nadeart]').forEach(c => { if (window.MS_ART && window.MS_ART.drawGrenadeArt) window.MS_ART.drawGrenadeArt(c, c.dataset.nadeart); });
    box.querySelectorAll('canvas[data-sk]').forEach(c => { const sk = window.MS_CASES.SKINS[Number(c.dataset.sk)]; if (sk) window.MS_CASES.drawSkinIcon(c, sk); });
    box.querySelectorAll('canvas[data-gloveart]').forEach(c => {
      if (window.MS_ART && window.MS_ART.drawGloveIcon) window.MS_ART.drawGloveIcon(c, { t:'sport', cat:'default', col:['#1f2937','#334155','#94a3b8'], pat:'tactical' }, '#38bdf8');
    });
    box.querySelectorAll('.ld-card[data-glove]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.glove === 'none') unequipGloves();
        else equipSkinById(Number(btn.dataset.glove));
        renderLoadout(); renderInventory();
      });
    });
    box.querySelectorAll('.ld-card[data-wp]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sl = Number(btn.dataset.slot);
        SV.ld[sl] = btn.dataset.wp;
        if (sl === 3) { SV.knifeSel = btn.dataset.wp; if (WP[SV.eq] && WP[SV.eq].melee) SV.eq = btn.dataset.wp; if (WP[ME.wp] && WP[ME.wp].melee) ME.wp = btn.dataset.wp; }
        if (sl === 1) { lastPrimaryWeapon = btn.dataset.wp; SV.eq = btn.dataset.wp; ME.wp = btn.dataset.wp; }
        save(); renderLoadout();
      });
    });
  }

  /* ================= V4 UPGRADER ================= */
  const upg = { srcUid: null, tgt: null, mult: 0, spinning: false, angle: 0, lastResult: null };
  function upgSrcItem() { return upg.srcUid ? SV.inv.find(x => x.uid === upg.srcUid) : null; }
  function upgChance() {
    const it = upgSrcItem();
    const src = it && window.MS_CASES.SKINS[it.s];
    const tgt = upg.tgt !== null ? window.MS_CASES.SKINS[upg.tgt] : null;
    if (!src || !tgt || tgt.price <= src.price) return 0;
    return clamp(src.price / tgt.price, 0.05, 0.80);
  }
  function upgItemUid(it, idx) { if (!it.uid) it.uid = 'u_' + idx + '_' + Math.random().toString(36).slice(2, 7); return it.uid; }
  function upgCardHtml(sk, attr, on, extra) {
    const rc = window.MS_CASES.RAR[sk.ri].c;
    return '<div class="upg-item' + (on ? ' on' : '') + '" style="--rc:' + rc + '" ' + attr + '><canvas width="240" height="140" data-sk="' + sk.id + '"></canvas>' +
      '<div class="w">' + esc(sk.w) + '</div><div class="s" style="color:' + rc + '">' + esc(sk.s) + '</div><div><span class="price-tag">' + fmtRub(sk.price) + '</span></div>' + (extra || '') + '</div>';
  }
  function upgPickHtml(sk, sub) {
    if (!sk) return null;
    const rc = window.MS_CASES.RAR[sk.ri].c;
    return '<canvas width="320" height="190" data-sk="' + sk.id + '"></canvas><div class="nm" style="color:' + rc + '">' + esc(sk.name) + '</div>' +
      '<div style="font-size:12px;color:#9fb2d8">' + esc(sk.glove && window.MS_CASES.RAR[sk.ri].k === 'gold' ? 'Редкие перчатки' : window.MS_CASES.RAR[sk.ri].n) + (sub ? ' · ' + esc(sub) : '') + '</div><span class="price-tag">' + fmtRub(sk.price) + '</span>';
  }
  function renderUpgrader() {
    const srcList = $('upgSrcList');
    if (!srcList) return;
    if (upg.srcUid && !upgSrcItem()) upg.srcUid = null;
    const it = upgSrcItem();
    const src = it ? window.MS_CASES.SKINS[it.s] : null;
    srcList.innerHTML = SV.inv.length ? SV.inv.map((x, idx) => {
      const sk = window.MS_CASES.SKINS[x.s];
      if (!sk) return '';
      const uid = upgItemUid(x, idx);
      return upgCardHtml(sk, 'data-uid="' + esc(uid) + '"', uid === upg.srcUid);
    }).join('') : '<div class="empty-rooms">Инвентарь пуст — откройте кейс или купите скин в магазине.</div>';
    srcList.querySelectorAll('[data-uid]').forEach(el => el.addEventListener('click', () => {
      if (upg.spinning) return;
      upg.srcUid = el.dataset.uid; upg.lastResult = null;
      const s2 = window.MS_CASES.SKINS[upgSrcItem().s];
      if (upg.tgt !== null && window.MS_CASES.SKINS[upg.tgt].price <= s2.price) upg.tgt = null;
      renderUpgrader();
    }));
    const sp = $('upgSrcPick');
    sp.innerHTML = src ? upgPickHtml(src) : '<span style="color:var(--muted)">Выберите скин из инвентаря ниже</span>';
    sp.classList.toggle('filled', Boolean(src));
    if (src) sp.style.borderColor = window.MS_CASES.RAR[src.ri].c;

    const tgtList = $('upgTgtList');
    let pool = window.MS_CASES.SKINS.filter(x => !src || x.price > src.price);
    if (src && upg.mult) {
      const want = src.price * upg.mult;
      pool = pool.slice().sort((a, b) => Math.abs(a.price - want) - Math.abs(b.price - want)).slice(0, 12).sort((a, b) => a.price - b.price);
    } else pool = pool.slice().sort((a, b) => a.price - b.price);
    if (upg.tgt !== null && (!window.MS_CASES.SKINS[upg.tgt] || (src && window.MS_CASES.SKINS[upg.tgt].price <= src.price))) upg.tgt = null;
    tgtList.innerHTML = pool.map(sk => upgCardHtml(sk, 'data-tgt="' + sk.id + '"', sk.id === upg.tgt, src ? '<div style="font-size:11px;color:#3dff7a;font-weight:800">шанс ' + Math.round(clamp(src.price / sk.price, 0.05, 0.8) * 100) + '%</div>' : '')).join('') || '<div class="empty-rooms">Нет скинов дороже выбранного.</div>';
    tgtList.querySelectorAll('[data-tgt]').forEach(el => el.addEventListener('click', () => {
      if (upg.spinning) return;
      upg.tgt = Number(el.dataset.tgt); upg.lastResult = null; renderUpgrader();
    }));
    document.querySelectorAll('#upgMults [data-mult]').forEach(b => b.classList.toggle('on', Number(b.dataset.mult) === upg.mult));
    const tgt = upg.tgt !== null ? window.MS_CASES.SKINS[upg.tgt] : null;
    const tp = $('upgTgtPick');
    tp.innerHTML = tgt ? upgPickHtml(tgt) : '<span style="color:var(--muted)">' + (src ? 'Выберите желаемый скин ниже' : 'Сначала выберите свой скин') + '</span>';
    tp.classList.toggle('filled', Boolean(tgt));
    if (tgt) tp.style.borderColor = window.MS_CASES.RAR[tgt.ri].c;
    document.querySelectorAll('#tab-upg canvas[data-sk]').forEach(c => { const sk = window.MS_CASES.SKINS[Number(c.dataset.sk)]; if (sk) window.MS_CASES.drawSkinIcon(c, sk); });
    const ch = upgChance();
    $('upgChanceText').textContent = ch > 0 ? ('Шанс победы: ' + (ch * 100).toFixed(1).replace('.', ',') + '% · ' + fmtRub(src.price) + ' → ' + fmtRub(tgt.price)) : (src ? 'Выберите желаемый скин дороже вашего' : 'Выберите оба скина');
    $('upgGoBtn').disabled = !(ch > 0) || upg.spinning;
    const res = $('upgResult');
    if (!upg.spinning) {
      if (upg.lastResult) {
        res.className = 'upg-result ' + (upg.lastResult.win ? 'win' : 'lose');
        res.innerHTML = upg.lastResult.html;
        const eb = $('upgEquipBtn');
        if (eb) eb.addEventListener('click', () => {
          const r = equipSkinById(upg.lastResult.sid);
          renderInventory(); renderLoadout();
          toast(r && r.glove ? 'Перчатки надеты' : r && r.kid ? WP[r.kid].n + ' надеты в слот 5 ✓' : 'Скин надет');
        });
      } else { res.className = 'upg-result'; res.innerHTML = ''; }
    }
    drawUpgWheel(ch, upg.angle, upg.spinning);
  }
  function drawUpgWheel(ch, angle, spinning) {
    const c = $('upgWheel');
    if (!c) return;
    const g = c.getContext('2d');
    const W = c.width, cx = W / 2, cy = W / 2, R = W * 0.42;
    g.clearRect(0, 0, W, W);
    // outer glow
    const og = g.createRadialGradient(cx, cy, R * 0.8, cx, cy, R * 1.18);
    og.addColorStop(0, 'rgba(56,189,248,.0)'); og.addColorStop(0.7, 'rgba(56,189,248,.18)'); og.addColorStop(1, 'rgba(56,189,248,0)');
    g.fillStyle = og; g.beginPath(); g.arc(cx, cy, R * 1.18, 0, 7); g.fill();
    // ticks
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2 - Math.PI / 2;
      g.strokeStyle = i % 5 ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.45)'; g.lineWidth = i % 5 ? 2 : 4;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * (R + 10), cy + Math.sin(a) * (R + 10)); g.lineTo(cx + Math.cos(a) * (R + (i % 5 ? 20 : 28)), cy + Math.sin(a) * (R + (i % 5 ? 20 : 28))); g.stroke();
    }
    // track
    g.lineWidth = W * 0.075; g.lineCap = 'butt';
    g.strokeStyle = '#3a1420'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
    g.strokeStyle = '#5a1d2a'; g.lineWidth = W * 0.05; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
    if (ch > 0) {
      const start = -Math.PI / 2 - ch * Math.PI; // win arc centered at top
      const gg = g.createLinearGradient(cx - R, cy, cx + R, cy);
      gg.addColorStop(0, '#16a34a'); gg.addColorStop(0.5, '#3dff7a'); gg.addColorStop(1, '#16a34a');
      g.strokeStyle = gg; g.lineWidth = W * 0.075;
      g.beginPath(); g.arc(cx, cy, R, start, start + ch * Math.PI * 2); g.stroke();
    }
    // inner disc
    const ig = g.createRadialGradient(cx - R * 0.3, cy - R * 0.3, 10, cx, cy, R * 0.85);
    ig.addColorStop(0, '#1b2747'); ig.addColorStop(1, '#080c18');
    g.fillStyle = ig; g.beginPath(); g.arc(cx, cy, R - W * 0.05, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; g.stroke();
    // pointer
    g.save(); g.translate(cx, cy); g.rotate(angle);
    g.fillStyle = '#ffffff'; g.strokeStyle = '#0b1020'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, -R - 6); g.lineTo(-14, -R + 34); g.lineTo(14, -R + 34); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill();
    g.restore();
    // text
    g.textAlign = 'center';
    g.fillStyle = ch > 0 ? '#3dff7a' : '#8ea3cc';
    g.font = '900 ' + Math.round(W * 0.13) + 'px system-ui, sans-serif';
    g.fillText(ch > 0 ? (ch * 100).toFixed(1).replace('.', ',') + '%' : '—', cx, cy + W * 0.03);
    g.fillStyle = '#bcd0f5'; g.font = '700 ' + Math.round(W * 0.04) + 'px system-ui, sans-serif';
    g.fillText(spinning ? 'Крутим…' : 'шанс победы', cx, cy + W * 0.1);
  }
  function upgSpin() {
    if (upg.spinning) return;
    const it = upgSrcItem();
    const src = it && window.MS_CASES.SKINS[it.s];
    const tgt = upg.tgt !== null ? window.MS_CASES.SKINS[upg.tgt] : null;
    const ch = upgChance();
    if (!src || !tgt || ch <= 0) return;
    ensureAudio();
    upg.spinning = true; upg.lastResult = null;
    $('upgResult').className = 'upg-result';
    $('upgGoBtn').disabled = true;
    const win = Math.random() < ch;
    // choose final pointer angle: inside win arc (centered top, half-width ch*pi) or outside
    const half = ch * Math.PI;
    let final;
    if (win) final = (Math.random() * 2 - 1) * half * 0.9;
    else { const span = Math.PI - half; final = half + 0.08 + Math.random() * Math.max(0.01, span * 2 - 0.16); }
    const startAngle = upg.angle % (Math.PI * 2);
    let delta = final - startAngle; while (delta < 0) delta += Math.PI * 2;
    const total = Math.PI * 2 * 6 + delta;
    const dur = 5200, t0 = performance.now();
    let lastTick = 0;
    const ease = t => 1 - Math.pow(1 - t, 4);
    const step = (now) => {
      const t = clamp((now - t0) / dur, 0, 1);
      upg.angle = startAngle + total * ease(t);
      const tickIdx = Math.floor(upg.angle / (Math.PI * 2 / 30));
      if (tickIdx !== lastTick) { lastTick = tickIdx; playTone(900 + (tickIdx % 3) * 80, 0.025, 0.05, 'square'); }
      drawUpgWheel(ch, upg.angle, true);
      if (t < 1) { requestAnimationFrame(step); return; }
      // resolve
      upg.spinning = false;
      const idx = SV.inv.findIndex(x => x.uid === upg.srcUid);
      if (idx >= 0) {
        const staked = SV.inv[idx];
        SV.inv.splice(idx, 1);
        const key = skinKnifeId(src) || src.mapWp;
        if (SV.eqSkins[key] === src.id && !SV.inv.some(x => x.s === src.id)) delete SV.eqSkins[key];
      }
      upg.srcUid = null;
      if (win) {
        const nu = { s: tgt.id, w: Math.floor(Math.random() * 2), t: 0, uid: 'upg_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) };
        SV.inv.unshift(nu);
        upg.lastResult = { win: true, sid: tgt.id, html: '🎉 ПОБЕДА! Вы получили <span style="color:#fff">' + esc(tgt.name) + '</span> (' + fmtRub(tgt.price) + ')<div style="margin-top:8px"><button class="btn sm" id="upgEquipBtn">Надеть сразу</button></div>' };
        playTone(980, 0.18, 0.18, 'triangle'); setTimeout(() => playTone(1310, 0.3, 0.18, 'triangle'), 160);
      } else {
        upg.lastResult = { win: false, html: 'Неудача. Скин «' + esc(src.name) + '» сгорел. Попробуйте ещё раз!' };
        playTone(180, 0.35, 0.16, 'sawtooth');
      }
      upg.tgt = win ? null : upg.tgt;
      save(); updateBalanceUI(); renderInventory(); renderLoadout(); renderUpgrader();
    };
    requestAnimationFrame(step);
  }

  /* ================= BOOTSTRAP ================= */
  function switchTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('on', b.dataset.tab === tabId));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('on', p.id === 'tab-' + tabId));
    if (tabId === 'cases') renderCasesTab();
    if (tabId === 'inv') { renderInventory(); renderLoadout(); }
    if (tabId === 'upg') renderUpgrader();
    if (tabId === 'shop') renderShop();
    updateBalanceUI();
  }

  function init() {
    resetAmmo();
    initGL();
    if (gl) initAniso();
    initMobileControls();
    initVoiceControls();
    loadMap('warehouse');
    resize();

    $('buyMenuBtn')?.addEventListener('click', toggleBuyMenu);
    $('bmCloseBtn')?.addEventListener('click', () => closeBuyMenu(true));
    $('buyMenu')?.addEventListener('click', (e) => { if (e.target.id === 'buyMenu') closeBuyMenu(true); });
    document.querySelectorAll('#bmTabs .bm-tab').forEach(t => t.addEventListener('click', () => { buyCat = t.dataset.cat; renderBuyMenu(); }));
    $('nickInput').value = SV.nick;
    $('nickInput').addEventListener('change', syncNick);

    document.querySelectorAll('.tab-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
    document.querySelectorAll('#invFilters [data-inv]').forEach(b => b.addEventListener('click', () => { invFilter = b.dataset.inv; renderInventory(); }));
    $('refreshRoomsBtn').addEventListener('click', () => sendWS({ type: 'list_rooms' }));

    $('quickPlayBtn').addEventListener('click', () => {
      ensureAudio(); syncNick();
      sendWS({ type: 'quick_play', mapId: selectedMapId, playerName: SV.nick, weapon: ME.wp, skin: getEquippedSkin(ME.wp) });
    });

    $('createRoomForm').addEventListener('submit', (e) => {
      e.preventDefault();
      ensureAudio(); syncNick();
      sendWS({
        type: 'create_room',
        name: $('roomNameInput').value.trim() || ('Матч — ' + (window.MS_MAPS.BY_ID[selectedMapId]?.name || 'Склад')),
        mapId: selectedMapId,
        maxPlayers: Number($('maxPlayersInput').value) || 10,
        botsEnabled: $('botsToggle').checked,
        playerName: SV.nick, weapon: ME.wp, skin: getEquippedSkin(ME.wp)
      });
    });

    $('leaveMatchBtn').addEventListener('click', exitMatchUI);
    if ($('upgGoBtn')) $('upgGoBtn').addEventListener('click', upgSpin);
    document.querySelectorAll('#upgMults [data-mult]').forEach(b => b.addEventListener('click', () => { if (upg.spinning) return; upg.mult = Number(b.dataset.mult); renderUpgrader(); }));
    updateBalanceUI(); renderShop(); renderUpgrader(); updateMobileNadeBar();
    $('lockHint').addEventListener('click', () => { ensureAudio(); glc.requestPointerLock?.(); });

    $('copyPhoneBtn').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText('+7 985 551-31-31'); toast('Номер +7 985 551-31-31 скопирован'); }
      catch (e) { toast('+7 985 551-31-31'); }
    });
    $('payCancelBtn').addEventListener('click', () => $('payModal').classList.add('hidden'));
    $('payRedeemBtn').addEventListener('click', async () => {
      const code = $('payCodeInput').value.trim().toUpperCase();
      const errEl = $('payError');
      errEl.textContent = '';
      if (!code) { errEl.textContent = 'Введите код активации.'; return; }
      $('payRedeemBtn').disabled = true;
      try {
        const resp = await fetch('/api/redeem-code', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code })
        });
        const data = await resp.json();
        if (!resp.ok || !data.ok) {
          errEl.textContent = data.error || 'Неверный или использованный код.';
        } else {
          $('payModal').classList.add('hidden');
          SV.paidCredits = (SV.paidCredits || 0) + 1;
          save();
          toast('Код активирован! Открываем кейс…');
          if (activeCase) requestOpenCase(activeCase);
          else renderCasesTab();
        }
      } catch (e) {
        errEl.textContent = 'Ошибка соединения с сервером.';
      } finally {
        $('payRedeemBtn').disabled = false;
      }
    });

    renderMapGrid();
    renderLoadout();
    renderCasesTab();
    mgOwnerRefresh(true);
    renderInventory();

    if (location.hash === '#cases') switchTab('cases');
    else if (location.hash === '#inv') switchTab('inv');

    connectWS();
    requestAnimationFrame(loop);

    window.__MS_TEST = {
      mapIds: window.MS_MAPS.LIST.map(m => m.id),
      testLoadMap(id) { loadMap(id); render3D(performance.now()); return { id: currentMap.id, name: currentMap.name, boxes: mapBoxes.length }; },
      enterPreviewMatch(id) {
        loadMap(id || 'warehouse');
        currentRoom = { id: 'PREVIEW', name: 'Предпросмотр', mapId: currentMap.id, maxPlayers: 10, botsEnabled: true };
        ME.x = -15; ME.y = 0; ME.z = -15; ME.yaw = -2.35; ME.pitch = -0.02; ME.hp = 100; ME.alive = true;
        spawnWarmupBots(true);
        inGame = true;
        $('lobbyShell').classList.add('hidden');
        $('gameShell').classList.remove('hidden');
        $('lockHint').style.display = 'none';
        $('matchRoomInfo').textContent = 'Онлайн-матч · ' + currentMap.name;
        resize();
        render3D(performance.now());
        renderHUD();
      },
      switchTab,
      equip(id) { if (WP[id]) { ME.wp = id; heldNade = null; } },
      nade(kind) { selectNade(kind); tryThrowHeld(); return { heldNade, belt: Object.assign({}, nadeBelt) }; },
      giveNades() { refillNades(); },
      addSkin(wpId, sid) { SV.eqSkins[wpId] = sid; save(); },
      giveGlove(sid) {
        const sk = window.MS_CASES.SKINS[Number(sid)];
        if (!sk || !sk.glove) return null;
        SV.inv.unshift({ s: sk.id, w: 0, t: 0, uid: 'test_' + Date.now().toString(36) });
        SV.eqGlove = sk.id; save();
        if (window.MS3D && window.MS3D.setGlove) window.MS3D.setGlove(getEquippedGlove());
        return getEquippedGlove();
      },
      gloveByName(name) {
        const sk = window.MS_CASES.SKINS.find(x => x.glove && (x.s === name || x.cat === name));
        return sk ? sk.id : null;
      },
      equippedGlove: () => getEquippedGlove(),
      look(yaw, pitch) { ME.yaw = yaw; ME.pitch = pitch; },
      nadeState: () => ({ proj: nadeProj.length, fx: nadeFx.map(f => f.kind), belt: Object.assign({}, nadeBelt), heldNade, flash: flashBlind, haze: smokeHaze, bots: localBots.map(b => Math.round(b.hp)) }),
      state: () => ({ wp: ME.wp, ld: Object.assign({}, SV.ld), knifeSel: SV.knifeSel, heldNade, crouch: ME.crouch, crouchToggle, eyeK: ME.eyeK || 0, inspect: VM.inspectAt >= 0, drawT: VM.drawT, balance: SV.balance, inv: SV.inv.length, alive: ME.alive, eqGlove: SV.eqGlove }),
      getState: () => ({ freeCaseUsed: SV.freeCaseUsed, paidCredits: SV.paidCredits, invLen: SV.inv.length, mapCount: window.MS_MAPS.LIST.length }),
      gfx: () => ({ canvas: [glc.width, glc.height], hud: [hudc.width, hudc.height], css: [window.innerWidth, window.innerHeight], dpr: window.devicePixelRatio, tex: texStats, antialias: gl ? gl.getContextAttributes().antialias : null, map: currentMap.id })
    };
  }

  init();
})();
