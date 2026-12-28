/* MarkGame — общая платная кнопка 50 ₽ (ВТБ + одноразовый код MS-XXXX-XXXX через /api/redeem-code).
   Для аккаунта создателя (marknurlybaev) всё выдаётся мгновенно и бесплатно (0 ₽).
   API: window.MarkGamePay.open({ title, description, price, onGrant, onClose })  ·  window.MarkGamePay.isOwner() */
(function () {
  'use strict';
  if (window.MarkGamePay) return;
  var PHONE = '+7 985 551-31-31';
  var cur = null, lockedWas = false, toastT = null;

  function isOwner() {
    try { return !!(window.MarkGameAccount && typeof window.MarkGameAccount.isOwner === 'function' && window.MarkGameAccount.isOwner()); }
    catch (e) { return false; }
  }
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var CSS = '' +
    '#mgpModal{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;padding:12px;background:rgba(3,5,14,.86);overflow:auto;-webkit-user-select:text;user-select:text;cursor:default;font:14px/1.45 "Segoe UI",Roboto,Arial,sans-serif}' +
    '#mgpModal.show{display:flex}' +
    '#mgpBox{width:min(520px,96vw);max-height:94vh;overflow:auto;box-sizing:border-box;padding:18px 20px;border-radius:16px;border:2px solid #ffd24a;background:linear-gradient(160deg,#0d1530,#0a1f1a);color:#e6eefc;text-align:left;box-shadow:0 0 40px rgba(255,210,74,.35);position:relative}' +
    '#mgpBox h3{margin:0 0 8px;text-align:center;font-size:21px;color:#ffd24a;text-shadow:0 0 12px rgba(255,210,74,.5);line-height:1.25}' +
    '#mgpBox p{margin:6px 0;color:#c9d6ee;max-width:none}' +
    '#mgpDesc{margin:6px 0 10px;padding:8px 12px;border-radius:10px;background:rgba(125,255,154,.08);border:1px solid rgba(125,255,154,.35);color:#d9ffe4;font-size:13px}' +
    '#mgpDesc:empty{display:none}' +
    '#mgpBox .mgp-card{padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,210,74,.35);display:grid;gap:4px}' +
    '#mgpBox .mgp-phone-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}' +
    '#mgpBox .mgp-phone{font-weight:800;color:#fff;font-size:16px}' +
    '#mgpBox .mgp-mini{padding:5px 10px;border-radius:8px;border:1px solid #7dff6a;background:#16203e;color:#cfe;cursor:pointer;font-weight:700;font-size:12.5px}' +
    '#mgpCode{display:block;width:100%;box-sizing:border-box;margin-top:10px;padding:10px 12px;border-radius:9px;border:1px solid #5a6a90;background:#070b1a;color:#fff;font:700 16px/1.2 monospace;letter-spacing:1px;text-transform:uppercase;-webkit-user-select:text;user-select:text}' +
    '#mgpErr{min-height:18px;margin-top:6px;color:#ff8a7a;font-size:13px}' +
    '#mgpBox .mgp-actions{display:flex;gap:10px;justify-content:flex-end;margin-top:8px;flex-wrap:wrap}' +
    '#mgpBox .mgp-actions button{padding:10px 18px;border-radius:10px;border:1px solid #5a6a90;background:#16203e;color:#dfe8fb;cursor:pointer;font-weight:800;font-size:14px}' +
    '#mgpRedeem{border-color:#ffd24a!important;background:linear-gradient(90deg,#ffd24a,#7dff9a)!important;color:#1b1400!important}' +
    '#mgpRedeem:disabled{opacity:.6;cursor:default}' +
    '#mgpClose{position:absolute;right:10px;top:8px;background:none;border:0;color:#9eb3d6;font-size:22px;cursor:pointer;line-height:1}' +
    '#mgpToast{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:2147483001;display:none;padding:10px 18px;border-radius:12px;font:800 15px/1.3 "Segoe UI",Roboto,Arial,sans-serif;pointer-events:none;max-width:92vw;text-align:center}' +
    '#mgpToast.gold{display:block;color:#1b1400;background:linear-gradient(90deg,#ffe08a,#ffd24a);border:2px solid #fff1b8;box-shadow:0 0 26px rgba(255,210,74,.8)}' +
    '#mgpToast.green{display:block;color:#04220c;background:linear-gradient(90deg,#7dff9a,#b6ffc8);border:2px solid #d8ffe2;box-shadow:0 0 26px rgba(125,255,154,.8)}' +
    '.mgp-btn{display:inline-block;margin:8px 6px 0;padding:10px 18px;border:2px solid #ffe08a;border-radius:12px;cursor:pointer;font:800 14px/1.2 "Segoe UI",Roboto,Arial,sans-serif;color:#1b1400;background:linear-gradient(90deg,#ffd24a,#7dff9a,#ffd24a);box-shadow:0 0 16px rgba(255,210,74,.5);letter-spacing:.2px;pointer-events:auto}' +
    '.mgp-btn:hover{filter:brightness(1.08)}' +
    '.mgp-btn.mgp-owner{color:#1b1400}' +
    '.mgp-btn.mgp-hud{margin:0;padding:6px 10px;font-size:12px;border-radius:9px}';

  function inject() {
    if (!el('mgpStyle')) {
      var st = document.createElement('style'); st.id = 'mgpStyle'; st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    }
    if (el('mgpModal')) return;
    var m = document.createElement('div');
    m.id = 'mgpModal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'mgpTitle');
    m.innerHTML =
      '<div id="mgpBox">' +
      '<button type="button" id="mgpClose" aria-label="Закрыть">×</button>' +
      '<h3 id="mgpTitle"></h3>' +
      '<div id="mgpDesc"></div>' +
      '<p>Переведите <b id="mgpPriceTxt">50 ₽</b> по реквизитам ниже и введите одноразовый код активации:</p>' +
      '<div class="mgp-card">' +
      '<div>Сумма: <b id="mgpPrice">50 ₽</b></div>' +
      '<div>Банк: <b>ВТБ</b></div>' +
      '<div class="mgp-phone-row"><span>Номер: <span class="mgp-phone">' + PHONE + '</span></span><button type="button" class="mgp-mini" id="mgpCopy">Скопировать номер</button></div>' +
      '<div>Получатель: <b>Нурлыбаев Алексей Кубисинович</b></div>' +
      '</div>' +
      '<p style="font-size:12.5px;color:#9eb3d6">После перевода автор подтвердит платёж и выдаст одноразовый код активации (например, <b>MS-XXXX-XXXX</b>) в Telegram <b>@marknurlybaev</b> или WhatsApp. Коды общие с кейсами Mark Strike и набором ресурсов в «NurKuk survive»; каждый код работает один раз.</p>' +
      '<input id="mgpCode" placeholder="Код активации после перевода (MS-XXXX-XXXX)" maxlength="24" autocomplete="off" spellcheck="false">' +
      '<div id="mgpErr"></div>' +
      '<div class="mgp-actions"><button type="button" id="mgpCancel">Отмена</button><button type="button" id="mgpRedeem">Активировать код</button></div>' +
      '</div>';
    document.body.appendChild(m);
    var t = document.createElement('div'); t.id = 'mgpToast'; document.body.appendChild(t);

    // Игровые обработчики не должны срабатывать, пока открыто окно оплаты
    ['pointerdown', 'mousedown', 'mouseup', 'click', 'pointerup', 'touchstart', 'touchend', 'dblclick', 'contextmenu', 'wheel'].forEach(function (ev) {
      m.addEventListener(ev, function (e) { e.stopPropagation(); }, false);
    });
    ['keydown', 'keyup', 'keypress'].forEach(function (ev) {
      m.addEventListener(ev, function (e) { e.stopPropagation(); }, false);
    });
    m.addEventListener('pointerdown', function (e) { if (e.target === m) { /* клик по фону не закрывает — чтобы не потерять введённый код */ } });
    el('mgpCopy').addEventListener('click', function () {
      var b = el('mgpCopy');
      function done() { b.textContent = 'Скопировано ✓'; setTimeout(function () { b.textContent = 'Скопировать номер'; }, 1800); }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(PHONE).then(done, fallback); else fallback();
      } catch (e) { fallback(); }
      function fallback() {
        try { var ta = document.createElement('textarea'); ta.value = PHONE; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done(); }
        catch (e) { b.textContent = PHONE; }
      }
    });
    el('mgpCancel').addEventListener('click', function () { close(false); });
    el('mgpClose').addEventListener('click', function () { close(false); });
    el('mgpRedeem').addEventListener('click', redeem);
    el('mgpCode').addEventListener('keydown', function (e) { if (e.code === 'Enter' || e.key === 'Enter') { e.preventDefault(); redeem(); } });
  }

  // Перехват клавиш в фазе capture: игра не получает нажатия, пока открыто окно
  function keyGuard(e) {
    if (!cur) return;
    var inInput = !!(e.target && e.target.closest && e.target.closest('#mgpModal'));
    if (inInput) return; // события внутри окна гасятся самим окном (всплытие), ввод текста не мешаем
    if (e.type === 'keydown' && (e.code === 'Escape' || e.key === 'Escape')) { e.preventDefault(); e.stopPropagation(); close(false); return; }
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].indexOf(e.code) >= 0) e.preventDefault();
    e.stopPropagation();
  }
  window.addEventListener('keydown', keyGuard, true);
  window.addEventListener('keyup', keyGuard, true);
  window.addEventListener('keypress', keyGuard, true);

  function toast(txt, cls) {
    inject();
    var t = el('mgpToast'); t.className = cls; t.textContent = txt;
    clearTimeout(toastT); toastT = setTimeout(function () { t.className = ''; t.style.display = ''; }, 3500);
  }

  function open(opts) {
    opts = opts || {};
    if (isOwner()) {
      try { if (typeof opts.onGrant === 'function') opts.onGrant({ ownerFree: true }); } catch (e) { console.error(e); }
      toast('👑 Создатель: активировано бесплатно (0 ₽)!', 'gold');
      return false;
    }
    inject();
    if (cur) close(false);
    cur = opts;
    lockedWas = !!document.pointerLockElement;
    if (lockedWas) { try { document.exitPointerLock(); } catch (e) {} }
    var price = (opts.price == null ? 50 : opts.price) + ' ₽';
    el('mgpTitle').textContent = opts.title || ('Платный набор — ' + price);
    el('mgpDesc').innerHTML = opts.description || '';
    el('mgpPrice').textContent = price;
    el('mgpPriceTxt').textContent = price;
    el('mgpErr').textContent = '';
    el('mgpCode').value = '';
    el('mgpModal').classList.add('show');
    var touch = ('ontouchstart' in window) || window.innerWidth <= 860;
    if (!touch) setTimeout(function () { try { el('mgpCode').focus(); } catch (e) {} }, 60);
    return true;
  }

  function close(granted) {
    if (!cur) return;
    var o = cur; cur = null;
    el('mgpModal').classList.remove('show');
    try { el('mgpCode').blur(); } catch (e) {}
    if (typeof o.onClose === 'function') { try { o.onClose({ granted: !!granted, relock: lockedWas }); } catch (e) { console.error(e); } }
  }

  var busy = false;
  async function redeem() {
    if (!cur || busy) return;
    var inp = el('mgpCode'), err = el('mgpErr'), btn = el('mgpRedeem');
    var code = inp.value.trim().toUpperCase();
    err.textContent = '';
    if (!code) { err.textContent = 'Введите код активации.'; return; }
    busy = true; btn.disabled = true; btn.textContent = 'Проверяем…';
    try {
      var resp = await fetch('/api/redeem-code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: code }) });
      var data = {}; try { data = await resp.json(); } catch (e) {}
      if (!resp.ok || !data.ok) {
        err.textContent = data.error || (resp.status === 404 ? 'Сервис активации временно недоступен.' : 'Код не найден или уже использован.');
      } else {
        var o = cur;
        close(true);
        try { if (o && typeof o.onGrant === 'function') o.onGrant({ code: code }); } catch (e) { console.error(e); }
        toast('✅ Код активирован! Набор выдан.', 'green');
      }
    } catch (e) { err.textContent = 'Ошибка соединения с сервером. Попробуйте ещё раз.'; }
    finally { busy = false; btn.disabled = false; btn.textContent = 'Активировать код'; }
  }

  // Кнопка с автоподписью: data-paid / data-free, обновляется при входе/выходе из аккаунта
  function refreshButtons() {
    var o = isOwner();
    var list = document.querySelectorAll('.mgp-btn');
    for (var i = 0; i < list.length; i++) {
      var b = list[i], txt = o ? b.getAttribute('data-free') : b.getAttribute('data-paid');
      if (txt) b.textContent = txt;
      b.classList.toggle('mgp-owner', o);
    }
  }
  window.addEventListener('markgame:auth-change', function () { refreshButtons(); if (cur && isOwner()) close(false); });
  window.addEventListener('load', refreshButtons);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { inject(); refreshButtons(); });
  else { inject(); refreshButtons(); }

  window.MarkGamePay = {
    open: open,
    close: function () { close(false); },
    isOwner: isOwner,
    isOpen: function () { return !!cur; },
    refreshButtons: refreshButtons,
    toast: toast
  };
})();
