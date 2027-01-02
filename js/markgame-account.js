/* MarkGame — аккаунты и облачное сохранение прогресса.
   Подключается на главной MarkGame и во всех играх. Ничего не ломает без аккаунта. */
(function () {
  'use strict';
  if (window.MarkGameAccount) return;

  // ---------- карта прогресса игр (ключи localStorage) ----------
  var GAMES = {
    markstrike: { title: 'Mark Strike', keys: ['mg_markstrike_save', 'mg_cases_v1', 'mg_best_standoff'] },
    survival:   { title: 'NurKuk survive', keys: ['mg_survival_save', 'mg_best_survival'] },
    sias:       { title: 'С.И.А.С.', keys: ['mg_sias_save', 'mg_best_sias'] },
    racer:      { title: 'Ночная Трасса', keys: ['mg_racer_car', 'mg_best_racer'] },
    shooter:    { title: 'Спецназ: Операция «Тайфун»', keys: ['mg_best_shooter'] },
    drag:       { title: 'Драг 402', keys: ['mg_drag_lvl', 'mg_best_drag'] },
    aim:        { title: 'Неоновый Тир', keys: ['mg_best_aim'] },
    football:   { title: 'Футбол', keys: ['mg_football_save', 'mg_best_football'] },
    settings:   { title: 'Настройки звука', keys: ['mg_mute'] }
  };
  var KEY2GAME = {};
  Object.keys(GAMES).forEach(function (g) { GAMES[g].keys.forEach(function (k) { KEY2GAME[k] = g; }); });
  var META_KEY = 'mg_cloud_meta_v1'; // { userId, synced: {gameId: updatedAt}, dirty: {gameId: true} }

  var path = location.pathname;
  var file = (path.split('/').pop() || '').toLowerCase();
  var host = location.hostname.toLowerCase();
  var CURRENT = null;
  if (host.indexOf('markstrike.') === 0) CURRENT = 'markstrike';
  else if (file === 'standoff.html' || file === 'cases.html') CURRENT = 'markstrike';
  else if (file === 'survival.html') CURRENT = 'survival';
  else if (file === 'sias.html') CURRENT = 'sias';
  else if (file === 'racer.html') CURRENT = 'racer';
  else if (file === 'shooter.html') CURRENT = 'shooter';
  else if (file === 'drag.html') CURRENT = 'drag';
  else if (file === 'aim.html') CURRENT = 'aim';
  else if (file === 'football.html') CURRENT = 'football';
  var IS_HOME = !CURRENT;
  var IS_MS = CURRENT === 'markstrike';

  // ---------- storage primitives (оригинальные методы) ----------
  var LS = window.localStorage;
  var P = Storage.prototype;
  var _get = P.getItem, _set = P.setItem, _remove = P.removeItem, _clear = P.clear, _key = P.key;
  function lsGet(k) { try { return _get.call(LS, k); } catch (e) { return null; } }
  function lsSet(k, v) { try { _set.call(LS, k, String(v)); } catch (e) {} }
  function lsRemove(k) { try { _remove.call(LS, k); } catch (e) {} }
  function lsKeys() { var a = []; try { for (var i = 0; i < LS.length; i++) a.push(_key.call(LS, i)); } catch (e) {} return a; }

  function readMeta() { try { return JSON.parse(lsGet(META_KEY) || 'null') || {}; } catch (e) { return {}; } }
  function writeMeta(m) { lsSet(META_KEY, JSON.stringify(m)); }
  var meta = readMeta();
  meta.synced = meta.synced || {}; meta.dirty = meta.dirty || {};

  function snapshot(gameId) {
    var st = {};
    GAMES[gameId].keys.forEach(function (k) { var v = lsGet(k); if (v !== null) st[k] = v; });
    return st;
  }
  function hasLocal(gameId) { return Object.keys(snapshot(gameId)).length > 0; }
  function sameStorage(a, b) {
    a = a || {}; b = b || {};
    var ka = Object.keys(a).sort(), kb = Object.keys(b).sort();
    if (ka.length !== kb.length) return false;
    for (var i = 0; i < ka.length; i++) if (ka[i] !== kb[i] || String(a[ka[i]]) !== String(b[kb[i]])) return false;
    return true;
  }
  function allLocalGames() {
    var out = {};
    Object.keys(GAMES).forEach(function (g) { var s = snapshot(g); if (Object.keys(s).length) out[g] = { storage: s }; });
    return out;
  }

  // ---------- состояние ----------
  var user = null;          // {id, username, createdAt}
  var savedGames = [];      // from /me
  var status = 'idle';      // idle | saving | saved | error | offline
  var applying = false;     // guard: restoring from cloud
  var timers = {};
  var pending = {};         // gameId -> true
  var ready = false;
  var lastSyncAt = null;


  // ---------- владелец (аккаунт marknurlybaev): особые привилегии в играх ----------
  var OWNER_NAME = 'marknurlybaev';
  var authResolved = false;
  var lastAuthKey = null;
  function isOwner() {
    return !!user && String(user.username || '').trim().toLowerCase() === OWNER_NAME;
  }
  function emitAuth(reason, force) {
    var key = (user ? ('u:' + user.id + ':' + String(user.username || '')) : 'guest') + '|' + (authResolved ? '1' : '0');
    if (!force && key === lastAuthKey) return;
    lastAuthKey = key;
    try {
      window.dispatchEvent(new CustomEvent('markgame:auth-change', { detail: { user: user, owner: isOwner(), ready: authResolved, reason: reason || '' } }));
    } catch (e) {}
  }

  // ---------- сеть ----------
  function api(method, url, body, opts) {
    opts = opts || {};
    var init = { method: method, credentials: 'same-origin', headers: { 'Accept': 'application/json' }, cache: 'no-store' };
    if (body !== undefined) { init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(body); }
    if (opts.keepalive) init.keepalive = true;
    return fetch(url, init).then(function (r) {
      return r.text().then(function (t) {
        var j = null; try { j = JSON.parse(t); } catch (e) {}
        if (!j) j = { ok: false, error: 'Сервер вернул некорректный ответ.' };
        j.__status = r.status;
        return j;
      });
    });
  }

  // ---------- перехват localStorage ----------
  function onLocalChange(k) {
    if (applying || k === META_KEY) return;
    var g = KEY2GAME[k];
    if (!g) return;
    if (!user) return;
    meta.dirty[g] = true; writeMeta(meta);
    scheduleSave(g);
  }
  try {
    P.setItem = function (k, v) {
      var r = _set.apply(this, arguments);
      if (this === LS) onLocalChange(String(k));
      return r;
    };
    P.removeItem = function (k) {
      var r = _remove.apply(this, arguments);
      if (this === LS) onLocalChange(String(k));
      return r;
    };
    P.clear = function () {
      var r = _clear.apply(this, arguments);
      if (this === LS && !applying && user) Object.keys(GAMES).forEach(function (g) { meta.dirty[g] = true; scheduleSave(g); });
      writeMeta(meta);
      return r;
    };
  } catch (e) {}

  function setStatus(s) { status = s; renderPill(); if (modalOpen) renderModal(); }

  function scheduleSave(g) {
    pending[g] = true;
    setStatus('saving');
    clearTimeout(timers[g]);
    timers[g] = setTimeout(function () { uploadGame(g); }, 1200);
  }

  function uploadGame(g, keepalive) {
    if (!user) return Promise.resolve(false);
    clearTimeout(timers[g]);
    var st = snapshot(g);
    return api('PUT', '/api/saves/' + encodeURIComponent(g), { storage: st }, { keepalive: keepalive }).then(function (r) {
      if (r.ok) {
        delete pending[g];
        meta.synced[g] = r.updatedAt; delete meta.dirty[g]; writeMeta(meta);
        lastSyncAt = r.updatedAt;
        updateSavedGame(g, r.updatedAt);
        setStatus(Object.keys(pending).length ? 'saving' : 'saved');
        return true;
      }
      if (r.__status === 401) { user = null; renderPill(); emitAuth('session-expired'); }
      else setStatus('error');
      return false;
    }).catch(function () { setStatus('offline'); return false; });
  }
  function updateSavedGame(g, at) {
    var f = savedGames.filter(function (x) { return x.gameId === g; })[0];
    if (f) f.updatedAt = at; else savedGames.push({ gameId: g, title: GAMES[g] ? GAMES[g].title : g, updatedAt: at });
  }

  function flushAll(keepalive) {
    var jobs = Object.keys(pending).map(function (g) {
      if (keepalive && navigator.sendBeacon) {
        try {
          var blob = new Blob([JSON.stringify({ storage: snapshot(g) })], { type: 'text/plain;charset=UTF-8' });
          // POST поддерживается сервером наравне с PUT
          if (navigator.sendBeacon('/api/saves/' + encodeURIComponent(g) + '?beacon=1', blob)) { delete pending[g]; return Promise.resolve(true); }
        } catch (e) {}
      }
      return uploadGame(g, keepalive);
    });
    return Promise.all(jobs);
  }

  window.addEventListener('pagehide', function () { if (user && Object.keys(pending).length) flushAll(true); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && user && Object.keys(pending).length) flushAll(true); });

  // ---------- применение облака ----------
  function applyCloud(gameId, save) {
    var st = (save && save.storage) || {};
    applying = true;
    try {
      GAMES[gameId].keys.forEach(function (k) {
        if (Object.prototype.hasOwnProperty.call(st, k)) lsSet(k, st[k]); else lsRemove(k);
      });
    } finally { applying = false; }
    meta.synced[gameId] = save.updatedAt; delete meta.dirty[gameId]; writeMeta(meta);
  }

  // Нужно ли обновить состояние игры на экране после записи в localStorage
  function refreshGame(changedGames, reason) {
    if (!changedGames.length) return;
    var relevant = IS_HOME ? changedGames : changedGames.filter(function (g) { return g === CURRENT || g === 'settings'; });
    if (!relevant.length) { if (IS_HOME) refreshHomeRecords(); return; }
    if (IS_HOME) { refreshHomeRecords(); return; }
    if (IS_MS && typeof window.onMarkGameCloudSync === 'function') {
      var lobby = document.getElementById('lobbyShell');
      if (lobby && lobby.classList.contains('hidden')) { deferredRefresh = true; return; } // не прерывать матч
      try { window.onMarkGameCloudSync(reason); return; } catch (e) {}
    }
    // другие игры читают прогресс при загрузке — мягко перезагружаем один раз
    try {
      var mark = 'mg_cloud_reloaded_' + (user ? user.id : '');
      if (sessionStorage.getItem(mark) === String(meta.synced[CURRENT] || '') + reason) return;
      sessionStorage.setItem(mark, String(meta.synced[CURRENT] || '') + reason);
    } catch (e) {}
    location.reload();
  }
  var deferredRefresh = false;
  function refreshHomeRecords() {
    try { document.querySelectorAll('[data-best]').forEach(function (s) { var b = +lsGet('mg_best_' + s.dataset.best) || 0; s.textContent = b; }); } catch (e) {}
  }

  // ---------- синхронизация при загрузке страницы (пользователь уже вошёл) ----------
  function syncOnLoad() {
    return api('GET', '/api/saves').then(function (r) {
      if (!r.ok) return;
      var saves = r.saves || {};
      var changed = [];
      var uploads = [];
      if (meta.userId !== user.id) { meta = { userId: user.id, synced: {}, dirty: {} }; }
      Object.keys(GAMES).forEach(function (g) {
        var cloud = saves[g];
        var local = snapshot(g);
        if (cloud) {
          if (sameStorage(cloud.storage, local)) { meta.synced[g] = cloud.updatedAt; delete meta.dirty[g]; return; }
          var cloudNewer = !meta.synced[g] || String(cloud.updatedAt) > String(meta.synced[g]);
          if (meta.dirty[g] && !cloudNewer) { uploads.push(g); return; }       // локальные изменения ещё не ушли в облако
          if (meta.dirty[g] && cloudNewer) {
            // конфликт: облако обновилось на другом устройстве и здесь тоже есть несохранённые изменения — берём более свежее облако,
            // только если локально ничего не менялось после последней синхронизации; иначе локальное
            uploads.push(g); return;
          }
          applyCloud(g, cloud); changed.push(g);
        } else if (Object.keys(local).length) {
          uploads.push(g);
        }
      });
      writeMeta(meta);
      uploads.forEach(function (g) { pending[g] = true; });
      var up = uploads.length ? Promise.all(uploads.map(function (g) { return uploadGame(g); })) : Promise.resolve();
      return up.then(function () {
        if (!uploads.length) setStatus('saved');
        refreshGame(changed, 'load');
      });
    }).catch(function () { setStatus('offline'); });
  }

  // ---------- вход / регистрация ----------
  function afterAuth(kind) {
    meta = { userId: user.id, synced: {}, dirty: {} };
    writeMeta(meta);
    if (kind === 'register') {
      // новый аккаунт: загружаем весь текущий локальный прогресс
      return api('POST', '/api/saves/sync', { games: allLocalGames() }).then(function (r) {
        if (r.ok) { Object.keys(r.saves || {}).forEach(function (g) { meta.synced[g] = r.saves[g].updatedAt; }); writeMeta(meta); }
        setStatus(r.ok ? 'saved' : 'error');
        return loadMe();
      });
    }
    // вход в существующий аккаунт
    return api('GET', '/api/saves').then(function (r) {
      if (!r.ok) { setStatus('error'); return; }
      var saves = r.saves || {};
      var local = allLocalGames();
      var missing = {};
      Object.keys(local).forEach(function (g) { if (!saves[g]) missing[g] = local[g]; });
      var step = Object.keys(missing).length ? api('POST', '/api/saves/sync', { games: missing }) : Promise.resolve({ ok: true, saves: saves });
      return step.then(function (sr) {
        var merged = (sr && sr.ok && sr.saves) ? sr.saves : saves;
        var changed = [];
        Object.keys(GAMES).forEach(function (g) {
          var cloud = merged[g];
          if (!cloud) return;
          meta.synced[g] = cloud.updatedAt;
          if (!sameStorage(cloud.storage, snapshot(g))) { applyCloud(g, cloud); changed.push(g); }
        });
        meta.dirty = {}; writeMeta(meta);
        setStatus('saved');
        return loadMe().then(function () { refreshGame(changed, 'login'); });
      });
    });
  }

  function loadMe() {
    return api('GET', '/api/auth/me').then(function (r) {
      if (r.ok) { user = r.user || null; savedGames = r.savedGames || []; }
      else if (r.__status === 401) { user = null; savedGames = []; }
      renderPill(); if (modalOpen) renderModal();
      if (r.ok || r.__status === 401) { authResolved = true; emitAuth('me'); }
      return r;
    });
  }

  // ---------- UI ----------
  var css = ''
    + '.mga-pill{display:inline-flex;align-items:center;gap:7px;padding:7px 13px;border-radius:999px;border:1px solid rgba(0,240,255,.55);background:rgba(12,16,40,.88);color:#e8f6ff;font:700 13px/1 "Segoe UI",Roboto,Arial,sans-serif;cursor:pointer;box-shadow:0 0 12px rgba(0,240,255,.25);transition:.15s;white-space:nowrap;z-index:30;letter-spacing:.2px}'
    + '.mga-pill:hover{border-color:#ff00e6;box-shadow:0 0 18px rgba(255,0,230,.45)}'
    + '.mga-pill .mga-cloud{font-size:11px;font-weight:700;color:#7dffb0;padding-left:6px;border-left:1px solid rgba(255,255,255,.18)}'
    + '.mga-pill .mga-cloud.saving{color:#ffd24a}.mga-pill .mga-cloud.error,.mga-pill .mga-cloud.offline{color:#ff8a8a}'
    + '.mga-home{position:fixed;top:12px;left:14px}'
    + '.mga-float{position:fixed;top:9px;right:12px}'
    + '.mga-intop{margin-left:auto;flex:none}'
    + '.mga-ms{flex:none;border-color:rgba(61,255,122,.5);box-shadow:0 0 12px rgba(61,255,122,.2)}'
    + '.mga-hide{display:none!important}'
    + '@media (max-width:640px){.mga-pill{padding:6px 10px;font-size:12px}.mga-home{top:10px;left:10px}.mga-pill .mga-cloud{font-size:10px}}'
    + '@media (max-width:520px){.mga-intop .mga-cloud{display:none}.topbar .hint{display:none}}'
    + '.mga-ov{position:fixed;inset:0;background:rgba(3,4,12,.72);backdrop-filter:blur(4px);z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px}'
    + '.mga-modal{width:100%;max-width:440px;max-height:calc(100vh - 32px);overflow:auto;background:linear-gradient(160deg,#141a3a,#0a0c1e);border:1px solid rgba(0,240,255,.45);border-radius:18px;box-shadow:0 0 40px rgba(0,240,255,.25),0 20px 60px rgba(0,0,0,.6);color:#e8f6ff;font:14px/1.5 "Segoe UI",Roboto,Arial,sans-serif;padding:22px 22px 20px;position:relative;text-align:left}'
    + '.mga-modal h2{margin:0 0 14px;font-size:22px;background:linear-gradient(90deg,#00f0ff,#ff00e6);-webkit-background-clip:text;background-clip:text;color:transparent}'
    + '.mga-x{position:absolute;top:10px;right:12px;background:none;border:none;color:#9fb3e0;font-size:24px;cursor:pointer;line-height:1}'
    + '.mga-tabs{display:flex;gap:8px;margin-bottom:14px}'
    + '.mga-tab{flex:1;padding:9px;border-radius:10px;border:1px solid #2a3568;background:#0e1330;color:#a8b6d8;font-weight:800;cursor:pointer;font-size:14px}'
    + '.mga-tab.on{border-color:#00f0ff;color:#fff;box-shadow:0 0 14px rgba(0,240,255,.3)}'
    + '.mga-modal label{display:block;font-size:13px;color:#9fb3e0;margin:10px 0 5px;font-weight:700}'
    + '.mga-modal input{width:100%;box-sizing:border-box;background:#090c1f;border:1px solid #2a3568;color:#fff;padding:10px 12px;border-radius:10px;font-size:15px;outline:none}'
    + '.mga-modal input:focus{border-color:#00f0ff;box-shadow:0 0 10px rgba(0,240,255,.35)}'
    + '.mga-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:16px;padding:11px 18px;border-radius:11px;border:none;font-weight:800;font-size:15px;cursor:pointer;background:linear-gradient(90deg,#00f0ff,#3c8cff);color:#02101a}'
    + '.mga-btn:disabled{opacity:.55;cursor:default}'
    + '.mga-btn.ghost{background:#161d40;color:#d6e2ff;border:1px solid #2d3d68}'
    + '.mga-btn.danger{background:#2a1422;color:#ff9aa6;border:1px solid #6a2a3a}'
    + '.mga-row{display:flex;gap:10px}.mga-row .mga-btn{flex:1}'
    + '.mga-msg{margin-top:10px;font-size:13px;min-height:18px;color:#ff8a8a}.mga-msg.ok{color:#7dffb0}'
    + '.mga-note{margin-top:14px;font-size:12.5px;color:#8fa3c8;background:#0b1028;border:1px solid #222c55;border-radius:10px;padding:10px 12px}'
    + '.mga-user{font-size:18px;font-weight:800;margin-bottom:4px}'
    + '.mga-sub{font-size:13px;color:#9fb3e0}'
    + '.mga-list{margin:12px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}'
    + '.mga-list li{display:flex;justify-content:space-between;gap:10px;background:#0b1028;border:1px solid #222c55;border-radius:9px;padding:8px 11px;font-size:13px}'
    + '.mga-list li span:last-child{color:#8fa3c8;white-space:nowrap}'
    + '.mga-list li.cur{border-color:rgba(0,240,255,.5)}';

  var pill = null, overlay = null, modalOpen = false, tab = 'login';

  function injectCss() { var s = document.createElement('style'); s.id = 'mga-style'; s.textContent = css; document.head.appendChild(s); }

  function cloudLabel() {
    if (status === 'saving') return '☁ Сохранение…';
    if (status === 'error') return '☁ Ошибка';
    if (status === 'offline') return '☁ Нет связи';
    return '☁ Сохранено';
  }

  function buildPill() {
    pill = document.createElement('button');
    pill.type = 'button';
    pill.id = 'mgaPill';
    pill.className = 'mga-pill';
    pill.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openModal(); });
    if (IS_HOME) {
      pill.classList.add('mga-home');
      document.body.appendChild(pill);
    } else if (IS_MS) {
      var tb = document.querySelector('#lobbyShell .topbar');
      pill.classList.add('mga-ms');
      if (tb) {
        var nick = tb.querySelector('.nick-wrap');
        if (nick) tb.insertBefore(pill, nick); else tb.appendChild(pill);
      } else document.body.appendChild(pill);
      var lobby = document.getElementById('lobbyShell');
      if (lobby) {
        var upd = function () {
          var inMatch = lobby.classList.contains('hidden');
          pill.classList.toggle('mga-hide', inMatch);
          if (!inMatch && deferredRefresh) { deferredRefresh = false; if (typeof window.onMarkGameCloudSync === 'function') { try { window.onMarkGameCloudSync('deferred'); } catch (e) {} } }
        };
        new MutationObserver(upd).observe(lobby, { attributes: true, attributeFilter: ['class'] });
        upd();
      }
    } else {
      var bar = document.querySelector('.topbar');
      if (bar) {
        pill.classList.add('mga-intop');
        var hint = bar.querySelector('.hint');
        if (hint) bar.insertBefore(pill, hint); else bar.appendChild(pill);
      } else {
        pill.classList.add('mga-float');
        document.body.appendChild(pill);
      }
    }
    renderPill();
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function renderPill() {
    if (!pill) return;
    if (!ready) { pill.innerHTML = '<span>Аккаунт…</span>'; return; }
    if (!user) { pill.innerHTML = '<span>Войти / Аккаунт</span>'; pill.title = 'Войти или зарегистрироваться, чтобы сохранять прогресс в облаке'; return; }
    pill.innerHTML = '<span>👤 ' + esc(user.username) + '</span><span class="mga-cloud ' + status + '">' + cloudLabel() + '</span>';
    pill.title = 'Аккаунт MarkGames: ' + user.username;
  }

  function fmtTime(iso) {
    if (!iso) return '';
    try { return new Date(iso).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return iso; }
  }

  function openModal() {
    if (overlay) closeModal();
    overlay = document.createElement('div');
    overlay.className = 'mga-ov';
    overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) closeModal(); });
    overlay.innerHTML = '<div class="mga-modal" role="dialog" aria-modal="true"><button class="mga-x" type="button" aria-label="Закрыть">×</button><div class="mga-body"></div></div>';
    overlay.querySelector('.mga-x').addEventListener('click', closeModal);
    document.body.appendChild(overlay);
    modalOpen = true;
    ['keydown', 'keyup', 'keypress'].forEach(function (t) { overlay.addEventListener(t, function (e) { e.stopPropagation(); }); });
    document.addEventListener('keydown', escClose);
    if (document.pointerLockElement) { try { document.exitPointerLock(); } catch (e) {} }
    renderModal();
    if (user) loadMe();
  }
  function escClose(e) { if (e.key === 'Escape') closeModal(); }
  function closeModal() {
    if (overlay) overlay.remove();
    overlay = null; modalOpen = false;
    document.removeEventListener('keydown', escClose);
  }

  function renderModal() {
    if (!overlay) return;
    var body = overlay.querySelector('.mga-body');
    if (!user) {
      body.innerHTML = '<h2>Аккаунт MarkGames</h2>'
        + '<div class="mga-tabs"><button type="button" class="mga-tab' + (tab === 'login' ? ' on' : '') + '" data-t="login">Вход</button><button type="button" class="mga-tab' + (tab === 'reg' ? ' on' : '') + '" data-t="reg">Регистрация</button></div>'
        + '<form novalidate>'
        + '<label for="mgaLogin">Логин</label><input id="mgaLogin" name="username" autocomplete="username" maxlength="24" placeholder="Например, Mark_01">'
        + '<label for="mgaPass">Пароль</label><input id="mgaPass" name="password" type="password" autocomplete="' + (tab === 'reg' ? 'new-password' : 'current-password') + '" maxlength="128" placeholder="' + (tab === 'reg' ? 'Не короче 4 символов' : 'Ваш пароль') + '">'
        + (tab === 'reg' ? '<label for="mgaPass2">Повтор пароля</label><input id="mgaPass2" name="password2" type="password" autocomplete="new-password" maxlength="128" placeholder="Повторите пароль">' : '')
        + '<button class="mga-btn" type="submit">' + (tab === 'reg' ? 'Зарегистрироваться' : 'Войти') + '</button>'
        + '<div class="mga-msg" id="mgaMsg"></div>'
        + '</form>'
        + '<div class="mga-note">Без аккаунта прогресс хранится только в этом браузере. С аккаунтом прогресс сохраняется в облаке и доступен с любого устройства.</div>';
      body.querySelectorAll('.mga-tab').forEach(function (b) { b.addEventListener('click', function () { tab = b.dataset.t; renderModal(); }); });
      body.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); submitAuth(body); });
      var inp = body.querySelector('#mgaLogin'); if (inp && matchMedia('(pointer:fine)').matches) setTimeout(function () { inp.focus(); }, 30);
    } else {
      var list = savedGames.slice().sort(function (a, b) { return String(b.updatedAt).localeCompare(String(a.updatedAt)); });
      var items = list.length ? list.map(function (g) {
        return '<li class="' + (g.gameId === CURRENT ? 'cur' : '') + '"><span>' + esc(g.title || (GAMES[g.gameId] && GAMES[g.gameId].title) || g.gameId) + '</span><span>' + esc(fmtTime(g.updatedAt)) + '</span></li>';
      }).join('') : '<li><span>В облаке пока нет сохранений</span><span></span></li>';
      var stText = status === 'saving' ? '☁ Сохранение…' : status === 'error' ? '☁ Ошибка сохранения' : status === 'offline' ? '☁ Нет связи с сервером' : '☁ Прогресс сохраняется в облаке';
      body.innerHTML = '<h2>Мой аккаунт</h2>'
        + '<div class="mga-user">👤 ' + esc(user.username) + '</div>'
        + '<div class="mga-sub">' + stText + (user.createdAt ? ' · аккаунт создан ' + esc(fmtTime(user.createdAt)) : '') + '</div>'
        + '<div class="mga-sub" style="margin-top:12px;font-weight:700">Сохранённый прогресс в облаке:</div>'
        + '<ul class="mga-list">' + items + '</ul>'
        + '<div class="mga-row"><button type="button" class="mga-btn" id="mgaSaveNow">Сохранить сейчас</button><button type="button" class="mga-btn danger" id="mgaLogout">Выйти</button></div>'
        + '<div class="mga-msg" id="mgaMsg"></div>'
        + '<div class="mga-note">Прогресс всех игр MarkGames привязан к этому аккаунту и доступен на любом устройстве после входа.</div>';
      body.querySelector('#mgaSaveNow').addEventListener('click', function () { saveNow(body); });
      body.querySelector('#mgaLogout').addEventListener('click', function () { logout(body); });
    }
  }

  function msg(body, text, ok) { var m = body.querySelector('#mgaMsg'); if (m) { m.textContent = text || ''; m.className = 'mga-msg' + (ok ? ' ok' : ''); } }

  function submitAuth(body) {
    var u = body.querySelector('#mgaLogin').value.trim();
    var p = body.querySelector('#mgaPass').value;
    var isReg = tab === 'reg';
    if (!/^[A-Za-zА-Яа-яЁё0-9_-]{3,24}$/.test(u)) { msg(body, 'Логин: от 3 до 24 символов, только буквы (русские или латинские), цифры, «_» и «-».'); return; }
    if (p.length < 4) { msg(body, 'Пароль должен быть не короче 4 символов.'); return; }
    if (isReg) {
      var p2 = body.querySelector('#mgaPass2').value;
      if (p !== p2) { msg(body, 'Пароли не совпадают.'); return; }
    }
    var btn = body.querySelector('button[type=submit]'); btn.disabled = true;
    msg(body, isReg ? 'Создаём аккаунт…' : 'Выполняется вход…', true);
    api('POST', isReg ? '/api/auth/register' : '/api/auth/login', { username: u, password: p }).then(function (r) {
      if (!r.ok || !r.user) { btn.disabled = false; msg(body, r.error || 'Не удалось выполнить запрос.'); return; }
      user = r.user; authResolved = true; emitAuth(isReg ? 'register' : 'login');
      msg(body, isReg ? 'Аккаунт создан. Сохраняем прогресс…' : 'Вход выполнен. Загружаем прогресс…', true);
      return afterAuth(isReg ? 'register' : 'login').then(function () {
        renderPill();
        if (modalOpen) renderModal();
      });
    }).catch(function () { btn.disabled = false; msg(body, 'Нет связи с сервером. Попробуйте ещё раз.'); });
  }

  function saveNow(body) {
    if (!user) return;
    var btn = body.querySelector('#mgaSaveNow'); btn.disabled = true;
    setStatus('saving');
    var games = Object.keys(GAMES).filter(function (g) { return hasLocal(g); });
    Promise.all(games.map(function (g) { pending[g] = true; return uploadGame(g); })).then(function (res) {
      var ok = res.every(Boolean);
      msg(body, ok ? 'Прогресс сохранён в облаке.' : 'Не удалось сохранить часть данных.', ok);
      return loadMe();
    }).then(function () { if (btn) btn.disabled = false; }).catch(function () { msg(body, 'Нет связи с сервером.'); if (btn) btn.disabled = false; });
  }

  function logout(body) {
    flushAll(false).then(function () { return api('POST', '/api/auth/logout', {}); }).then(function () {
      user = null; savedGames = []; status = 'idle'; pending = {};
      meta = {}; lsRemove(META_KEY);
      renderPill(); renderModal();
      authResolved = true; emitAuth('logout');
    }).catch(function () { msg(body, 'Нет связи с сервером.'); });
  }

  // ---------- запуск ----------
  function start() {
    injectCss();
    buildPill();
    loadMe().then(function () {
      ready = true;
      if (user) {
        renderPill();
        return syncOnLoad().then(function () { renderPill(); });
      }
      renderPill();
    }).catch(function () { ready = true; renderPill(); authResolved = true; emitAuth('error'); });
  }

  window.MarkGameAccount = {
    open: openModal,
    get user() { return user; },
    isOwner: isOwner,
    get authReady() { return authResolved; },
    saveNow: function () { Object.keys(GAMES).forEach(function (g) { if (hasLocal(g)) pending[g] = true; }); return flushAll(false); },
    games: GAMES
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
