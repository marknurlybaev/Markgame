'use strict';
/* Mark Strike — детализированные карточки оружия, ножей и кейсов (процедурный canvas-арт) */
window.MS_ART = (function(){
  function rr(g, x, y, w, h, r){ g.beginPath(); g.roundRect(x, y, w, h, r); }
  function shade(hex, amt){
    const raw = String(hex || '#888').trim();
    let r = 136, gg = 136, b = 136;
    const rgb = raw.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (rgb) { r = +rgb[1]; gg = +rgb[2]; b = +rgb[3]; }
    else {
      const h = raw.replace('#','');
      const f = h.length === 3 ? h.split('').map(c => c + c).join('') : h.padEnd(6, '8');
      r = parseInt(f.slice(0,2),16); gg = parseInt(f.slice(2,4),16); b = parseInt(f.slice(4,6),16);
      if (![r, gg, b].every(n => Number.isFinite(n))) { r = 136; gg = 136; b = 136; }
    }
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round(r + (t - r) * p); gg = Math.round(gg + (t - gg) * p); b = Math.round(b + (t - b) * p);
    return 'rgb(' + r + ',' + gg + ',' + b + ')';
  }
  // metallic vertical gradient with bevel highlight
  function metal(g, y0, y1, base, hi){
    const lg = g.createLinearGradient(0, y0, 0, y1);
    lg.addColorStop(0, shade(hi || base, 0.55));
    lg.addColorStop(0.22, shade(base, 0.18));
    lg.addColorStop(0.55, base);
    lg.addColorStop(1, shade(base, -0.55));
    return lg;
  }
  function skinGrad(g, x0, x1, cols){
    const lg = g.createLinearGradient(x0, 0, x1, 0);
    lg.addColorStop(0, cols[0]); lg.addColorStop(0.5, cols[1]); lg.addColorStop(1, cols[2]);
    return lg;
  }
  function pattern(g, pat, cols, x, y, w, h){
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.globalAlpha = 0.38;
    if (pat === 'camo' || pat === 'dots') {
      for (let i = 0; i < 26; i++) { g.fillStyle = cols[i % 3]; g.beginPath(); g.ellipse(x + ((i*37)%100)/100*w, y + ((i*53)%100)/100*h, w*0.06, h*0.12, i, 0, 7); g.fill(); }
    } else if (pat === 'stripes') {
      g.fillStyle = cols[2]; for (let i = -h; i < w; i += w*0.09) { g.beginPath(); g.moveTo(x+i, y+h); g.lineTo(x+i+w*0.04, y+h); g.lineTo(x+i+w*0.04+h, y); g.lineTo(x+i+h, y); g.fill(); }
    } else if (pat === 'hex') {
      g.strokeStyle = cols[2]; g.lineWidth = 1.2;
      for (let yy = y; yy < y+h; yy += h*0.22) for (let xx = x; xx < x+w; xx += w*0.07) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k*Math.PI/3; const px = xx + Math.cos(a)*h*0.12, py = yy + Math.sin(a)*h*0.12; k ? g.lineTo(px,py) : g.moveTo(px,py);} g.closePath(); g.stroke(); }
    } else if (pat === 'waves' || pat === 'flame') {
      g.strokeStyle = cols[2]; g.lineWidth = 2;
      for (let k = 0; k < 5; k++) { g.beginPath(); for (let xx = 0; xx <= w; xx += 4) { const yy = y + h*(0.2+k*0.15) + Math.sin(xx*0.08 + k)*h*0.08; xx ? g.lineTo(x+xx, yy) : g.moveTo(x+xx, yy); } g.stroke(); }
    } else if (pat === 'neon') {
      g.strokeStyle = cols[1]; g.shadowColor = cols[1]; g.shadowBlur = 6; g.lineWidth = 2;
      g.strokeRect(x + w*0.05, y + h*0.2, w*0.9, h*0.6);
    } else if (pat === 'scales') {
      g.strokeStyle = cols[2]; g.lineWidth = 1;
      for (let yy = y; yy < y+h; yy += h*0.16) for (let xx = x; xx < x+w; xx += w*0.05) { g.beginPath(); g.arc(xx, yy, w*0.025, 0, Math.PI); g.stroke(); }
    } else if (pat === 'shards') {
      for (let i = 0; i < 14; i++) { g.fillStyle = cols[i%3]; g.beginPath(); const px = x + ((i*41)%100)/100*w, py = y + ((i*29)%100)/100*h; g.moveTo(px, py); g.lineTo(px + w*0.08, py + h*0.1); g.lineTo(px + w*0.02, py + h*0.25); g.fill(); }
    }
    g.restore();
  }

  const POLY = '#2a2f38', DARK = '#14181f', WOOD = '#8a5528', WOOD2 = '#5e3717';

  function poly(g, pts, fill, stroke){
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.2; g.stroke(); }
  }
  function box(g, x, y, w, h, fill, r){ g.fillStyle = fill; rr(g, x, y, w, h, r == null ? 2 : r); g.fill(); }
  function line(g, x0, y0, x1, y1, col, w){ g.strokeStyle = col; g.lineWidth = w || 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }

  // Draw a weapon in side view, barrel pointing right, centred at 0,0. Span ~ 200 units wide.
  function drawWeaponSide(g, model, cols, pat){
    const m = model || 'ak47';
    const skin = skinGrad(g, -100, 100, cols || ['#4b5563', '#9ca3af', '#374151']);
    const steel = metal(g, -20, 20, '#3b4350');
    const darkSteel = metal(g, -20, 20, '#232932');
    g.lineJoin = 'round';

    if (['glock','usp','p250','deagle','fiveseven','makarov'].includes(m)) {
      const big = m === 'deagle';
      const sil = m === 'usp';
      const makarov = m === 'makarov';
      // grip
      poly(g, [[-44, -2], [-14, -2], [-22, 46], [-52, 44]], makarov ? metal(g, 0, 46, '#705036') : m === 'glock' || m === 'p250' ? metal(g, 0, 46, POLY) : metal(g, 0, 46, '#3a3028'), 'rgba(0,0,0,.5)');
      g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1;
      for (let i = 0; i < 5; i++) line(g, -44 + i*1.2, 6 + i*7, -20 + i*1.2, 5 + i*7, 'rgba(0,0,0,.35)', 1.2);
      // frame
      box(g, -48, -8, 86, 9, darkSteel, 2);
      // trigger guard
      g.strokeStyle = '#1b2028'; g.lineWidth = 3; g.beginPath(); g.moveTo(-16, 0); g.quadraticCurveTo(-12, 16, 4, 14); g.lineTo(6, 0); g.stroke();
      line(g, -6, 1, -4, 10, '#9aa3b2', 2);
      // slide (skinned)
      const slideLen = big ? 104 : makarov ? 78 : 92;
      const slideY = big ? -30 : makarov ? -25 : -27;
      const slideH = big ? 23 : makarov ? 18 : 20;
      g.fillStyle = skin; rr(g, -50, slideY, slideLen, slideH, 4); g.fill();
      g.save(); rr(g, -50, slideY, slideLen, slideH, 4); g.clip();
      pattern(g, pat, cols || ['#fff','#fff','#fff'], -50, slideY, slideLen, slideH);
      g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-50, slideY, slideLen, 3);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-50, -10, slideLen, 3);
      g.restore();
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.2; rr(g, -50, slideY, slideLen, slideH, 4); g.stroke();
      // serrations
      for (let i = 0; i < (makarov ? 5 : 6); i++) line(g, -46 + i*4, slideY + 3, -46 + i*4, slideY + slideH - 4, 'rgba(0,0,0,.45)', 1.4);
      // ejection port
      box(g, -2, -24, 18, 9, 'rgba(10,12,16,.75)', 1);
      // barrel tip / muzzle
      box(g, slideLen - 50, -22, 3, 12, '#0c0e12', 1);
      if (big) { // Desert Eagle chunky top rib + vent slots
        box(g, -40, -34, 80, 5, metal(g, -34, -29, '#6b7280'), 1);
      }
      // sights
      box(g, -46, slideY - 5, 5, 5, DARK, 1); box(g, slideLen - 58, slideY - 5, 4, 5, DARK, 1);
      if (sil) { // suppressor cylinder
        g.fillStyle = metal(g, -24, -6, '#1f242c'); rr(g, slideLen - 48, -24, 46, 17, 6); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; for (let i = 0; i < 5; i++) line(g, slideLen - 40 + i*8, -23, slideLen - 40 + i*8, -8, 'rgba(255,255,255,.14)', 1);
        g.strokeStyle = 'rgba(0,0,0,.6)'; rr(g, slideLen - 48, -24, 46, 17, 6); g.stroke();
      }
      return;
    }

    if (['karambit','butterfly','m9','bowie','daggers','navaja','skeleton','fairbairn','kris','kabar'].includes(m)) {
      if (m === 'daggers') {
        for (const s of [-1, 1]) {
          g.save(); g.translate(s * 42, 0); g.rotate(s * 0.15);
          // T push dagger: horizontal grip + vertical blade
          g.fillStyle = metal(g, -8, 8, '#2b313b'); rr(g, -30, -8, 60, 16, 7); g.fill();
          g.strokeStyle = 'rgba(255,255,255,.18)'; for (let i = -20; i <= 20; i += 8) line(g, i, -6, i, 6, 'rgba(0,0,0,.35)', 1.5);
          poly(g, [[-9, -8], [9, -8], [3, -62], [0, -70], [-3, -62]], skin, 'rgba(0,0,0,.55)');
          line(g, 0, -12, 0, -62, 'rgba(255,255,255,.45)', 1.2);
          g.restore();
        }
        return;
      }
      if (m === 'karambit') {
        // ring
        g.strokeStyle = metal(g, -10, 10, '#2c323c'); g.lineWidth = 6; g.beginPath(); g.arc(-62, 8, 13, 0, 7); g.stroke();
        g.fillStyle = metal(g, -12, 12, '#262c35'); rr(g, -56, -8, 62, 18, 8); g.fill();
        for (let i = 0; i < 4; i++) line(g, -44 + i*12, -6, -44 + i*12, 8, 'rgba(0,0,0,.4)', 1.5);
        g.fillStyle = skin; g.beginPath();
        g.moveTo(4, -8); g.quadraticCurveTo(60, -20, 86, -62); g.quadraticCurveTo(70, -6, 30, 12); g.quadraticCurveTo(14, 14, 4, 8); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.2; g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(12, 6); g.quadraticCurveTo(62, -4, 84, -58); g.stroke();
        return;
      }
      if (m === 'butterfly') {
        g.fillStyle = metal(g, -8, 8, '#3a4250'); rr(g, -90, -14, 70, 11, 4); g.fill(); rr(g, -90, 3, 70, 11, 4); g.fill();
        for (let i = 0; i < 4; i++) { box(g, -82 + i*15, -12, 8, 7, 'rgba(0,0,0,.35)', 1); box(g, -82 + i*15, 5, 8, 7, 'rgba(0,0,0,.35)', 1); }
        poly(g, [[-20, -9], [80, -6], [92, 0], [80, 6], [-20, 9]], skin, 'rgba(0,0,0,.55)');
        line(g, -14, 2, 80, 2, 'rgba(255,255,255,.45)', 1.2);
        g.fillStyle = '#aab2bf'; g.beginPath(); g.arc(-20, 0, 4, 0, 7); g.fill();
        return;
      }
      if (m === 'navaja') {
        // Curved Spanish folding handle: metal bolsters + wood/marble insert, narrow clip-point blade
        g.fillStyle = metal(g, -16, 18, '#8d5a2b');
        g.beginPath();
        g.moveTo(-18, -8);
        g.quadraticCurveTo(-48, -16, -78, -12);
        g.quadraticCurveTo(-100, -8, -104, 6);
        g.quadraticCurveTo(-96, 20, -74, 16);
        g.quadraticCurveTo(-46, 10, -18, 9);
        g.closePath(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.2; g.stroke();
        // wood / marble insert
        g.fillStyle = skinGrad(g, -86, -30, ['#c48a4a', '#8a4e22', '#5c3014']);
        g.beginPath();
        g.moveTo(-32, -4);
        g.quadraticCurveTo(-54, -9, -76, -6);
        g.quadraticCurveTo(-86, -2, -84, 8);
        g.quadraticCurveTo(-60, 8, -32, 4);
        g.closePath(); g.fill();
        // bolsters
        g.fillStyle = metal(g, -16, 16, '#d4b15a');
        rr(g, -28, -12, 14, 26, 3); g.fill();
        rr(g, -100, -8, 16, 24, 6); g.fill();
        // rivets
        g.fillStyle = '#f0d78a';
        for (const x of [-42, -58, -74]) { g.beginPath(); g.arc(x, 1, 2.3, 0, 7); g.fill(); g.strokeStyle = 'rgba(80,50,10,.7)'; g.lineWidth = 0.8; g.stroke(); }
        // pivot
        g.fillStyle = '#e8eef6'; g.beginPath(); g.arc(-20, 0, 3.2, 0, 7); g.fill();
        // narrow clip-point blade
        g.fillStyle = skin; g.beginPath();
        g.moveTo(-16, -7);
        g.lineTo(62, -6);
        g.quadraticCurveTo(86, -8, 98, -2);
        g.lineTo(90, 6);
        g.quadraticCurveTo(70, 8, 40, 7);
        g.lineTo(-16, 6);
        g.closePath(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.1; g.stroke();
        g.save(); g.beginPath();
        g.moveTo(-16, -7); g.lineTo(62, -6); g.quadraticCurveTo(86, -8, 98, -2); g.lineTo(90, 6); g.quadraticCurveTo(70, 8, 40, 7); g.lineTo(-16, 6); g.closePath(); g.clip();
        pattern(g, pat, cols || ['#fff','#fff','#fff'], -16, -10, 116, 20);
        g.restore();
        line(g, -8, 1, 84, 0, 'rgba(255,255,255,.55)', 1.3);
        line(g, 70, -5, 94, -1, 'rgba(255,255,255,.35)', 1.1);
        return;
      }

      if (m === 'skeleton') {
        g.fillStyle = metal(g, -14, 14, '#9aa3b2');
        g.beginPath();
        g.moveTo(-16, -9); g.lineTo(-78, -10);
        g.quadraticCurveTo(-100, -8, -98, 4);
        g.quadraticCurveTo(-96, 14, -76, 12);
        g.lineTo(-16, 10); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.2; g.stroke();
        g.save(); g.globalCompositeOperation = 'destination-out';
        g.beginPath(); g.arc(-82, 1, 9, 0, 7); g.fill();
        g.beginPath(); g.ellipse(-40, 0, 8, 3, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(-58, 0, 8, 3, 0, 0, 7); g.fill();
        g.restore();
        g.strokeStyle = '#2a2e28'; g.lineWidth = 2.2;
        for (let i = 0; i < 6; i++) line(g, -28 - i * 7, -9, -30 - i * 7, 11, '#2f342c', 2.4);
        g.fillStyle = skin; g.beginPath();
        g.moveTo(-14, -10); g.lineTo(70, -7); g.lineTo(100, 0); g.lineTo(70, 8); g.lineTo(-14, 10); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.5)'; g.stroke();
        line(g, -6, 0, 88, 0, 'rgba(255,255,255,.5)', 1.3);
        return;
      }
      if (m === 'fairbairn') {
        g.fillStyle = metal(g, -10, 10, '#3a414c');
        g.beginPath(); g.ellipse(-58, 0, 28, 8, 0, 0, 7); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.45)'; g.stroke();
        for (let i = 0; i < 7; i++) line(g, -40 - i * 6, -7, -40 - i * 6, 7, 'rgba(212,175,85,.85)', 1.6);
        g.fillStyle = '#c5ced8'; g.beginPath(); g.ellipse(-24, 0, 4, 16, 0, 0, 7); g.fill();
        g.fillStyle = skin; g.beginPath();
        g.moveTo(-20, -7); g.lineTo(72, -4); g.lineTo(104, 0); g.lineTo(72, 4); g.lineTo(-20, 7); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.5)'; g.stroke();
        line(g, -14, 0, 96, 0, 'rgba(255,255,255,.65)', 1.4);
        return;
      }
      if (m === 'kris') {
        g.fillStyle = metal(g, -16, 16, '#4a2e1c');
        g.beginPath();
        g.moveTo(-18, -8);
        g.quadraticCurveTo(-48, -16, -72, -6);
        g.quadraticCurveTo(-96, 8, -92, 24);
        g.quadraticCurveTo(-78, 28, -74, 12);
        g.quadraticCurveTo(-52, 4, -18, 8);
        g.closePath(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.5)'; g.stroke();
        g.fillStyle = skin; g.beginPath();
        g.moveTo(-16, -12); g.lineTo(-4, -18);
        for (let i = 0; i <= 40; i++) {
          const t = i / 40; const x = -2 + t * 96;
          g.lineTo(x, -2 + Math.sin(t * Math.PI * 5) * 7 * (1 - t * 0.4));
        }
        g.lineTo(100, 0);
        for (let i = 40; i >= 0; i--) {
          const t = i / 40; const x = -8 + t * 98;
          g.lineTo(x, 6 + Math.sin(t * Math.PI * 5 + Math.PI) * 7 * (1 - t * 0.4));
        }
        g.closePath(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.5)'; g.stroke();
        return;
      }
      if (m === 'kabar') {
        for (let i = 0; i < 8; i++) {
          g.fillStyle = i % 2 ? '#4a2a16' : '#6b3e22';
          rr(g, -92 + i * 8, -9, 7.2, 18, 1.5); g.fill();
        }
        g.fillStyle = metal(g, -12, 12, '#b7c0cc');
        rr(g, -28, -18, 8, 36, 2); g.fill();
        rr(g, -100, -8, 10, 16, 3); g.fill();
        g.fillStyle = skin; g.beginPath();
        g.moveTo(-20, -11); g.lineTo(62, -10);
        g.quadraticCurveTo(90, -8, 100, 2);
        g.lineTo(78, 11); g.lineTo(-20, 10); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.55)'; g.stroke();
        line(g, -8, -2, 70, -2, 'rgba(0,0,0,.35)', 2.2);
        line(g, -10, 3, 74, 2, 'rgba(255,255,255,.45)', 1.2);
        return;
      }
      // M9 bayonet / bowie
      g.fillStyle = metal(g, -10, 10, m === 'bowie' ? '#3b3026' : '#252b22'); rr(g, -86, -9, 62, 18, 6); g.fill();
      for (let i = 0; i < 6; i++) line(g, -78 + i*9, -8, -78 + i*9, 8, 'rgba(0,0,0,.4)', 2);
      box(g, -26, -18, 7, 36, metal(g, -18, 18, '#6b7280'), 2);
      g.fillStyle = skin; g.beginPath();
      if (m === 'bowie') { g.moveTo(-19, -12); g.lineTo(60, -12); g.quadraticCurveTo(92, -12, 96, 4); g.lineTo(-19, 10); }
      else { g.moveTo(-19, -10); g.lineTo(76, -8); g.lineTo(98, 0); g.lineTo(76, 8); g.lineTo(-19, 10); }
      g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,.55)'; g.stroke();
      if (m === 'm9') { for (let i = 0; i < 9; i++) line(g, -6 + i*7, -10, -2 + i*7, -5, 'rgba(0,0,0,.5)', 1.6); }
      line(g, -14, 3, 80, 2, 'rgba(255,255,255,.45)', 1.3);
      return;
    }

    if (m === 'nova' || m === 'benellim4') {
      const tac = m === 'benellim4';
      poly(g, [[-100, -8], [-62, -12], [-62, 14], [-104, 22], [-108, 6]], metal(g, -12, 22, tac ? '#232830' : '#3a2a1e'), 'rgba(0,0,0,.5)');
      if (tac) poly(g, [[-64, 6], [-50, 6], [-58, 36], [-72, 34]], metal(g, 6, 36, '#1f252e'), 'rgba(0,0,0,.5)');
      box(g, -64, -14, 62, 26, skin, 3);
      if (tac) box(g, -60, -19, 52, 5, '#191e26', 1);
      box(g, -4, -12, 102, 7, metal(g, -12, -5, '#2b313b'), 2);
      box(g, -4, -3, 94, 8, metal(g, -3, 5, tac ? '#252b34' : '#3a2a1e'), 2);
      box(g, -28, -4, 34, 12, metal(g, -4, 8, tac ? '#2f3744' : '#4a3626'), 3);
      g.strokeStyle = '#1b2028'; g.lineWidth = 3; g.beginPath(); g.moveTo(-56, 12); g.quadraticCurveTo(-50, 26, -38, 22); g.stroke();
      return;
    }

    if (m === 'm249') {
      poly(g, [[-106, -12], [-66, -12], [-66, 12], [-106, 18]], metal(g, -12, 18, '#282f39'), 'rgba(0,0,0,.5)');
      box(g, -68, -18, 86, 30, skin, 4);
      box(g, -64, -23, 76, 5, '#1b2028', 1);
      box(g, 16, -14, 48, 22, metal(g, -14, 8, '#262d37'), 3);
      for (let i = 0; i < 6; i++) box(g, 20 + i*7, -7, 4, 8, 'rgba(0,0,0,.5)', 1);
      box(g, 62, -9, 44, 8, metal(g, -9, -1, '#2a303a'), 2);
      box(g, 98, -11, 10, 12, DARK, 1);
      // Huge ammo box + brass belt
      box(g, -30, 10, 42, 34, metal(g, 10, 44, '#364530'), 4);
      for (let i = 0; i < 5; i++) box(g, -22 + i*7, 3, 5, 9, '#d4a63e', 1);
      poly(g, [[-56, 10], [-42, 10], [-48, 40], [-62, 38]], metal(g, 10, 40, POLY), 'rgba(0,0,0,.5)');
      return;
    }

    if (false && m === 'nova') {
      poly(g, [[-100, -8], [-62, -12], [-62, 14], [-104, 22], [-108, 6]], metal(g, -12, 22, '#3a2a1e'), 'rgba(0,0,0,.5)');
      box(g, -64, -14, 60, 26, skin, 3);
      box(g, -6, -12, 100, 7, metal(g, -12, -5, '#2b313b'), 2);
      box(g, -6, -3, 92, 8, metal(g, -3, 5, '#3a2a1e'), 2);
      box(g, -30, -4, 30, 12, metal(g, -4, 8, '#4a3626'), 3);
      g.strokeStyle = '#1b2028'; g.lineWidth = 3; g.beginPath(); g.moveTo(-56, 12); g.quadraticCurveTo(-50, 26, -38, 22); g.stroke();
      return;
    }

    // Rifles / SMG / snipers
    const sniper = m === 'awp' || m === 'ssg08' || m === 'svd';
    const smg = m === 'mp9' || m === 'mac10' || m === 'ump45' || m === 'p90' || m === 'mp5' || m === 'mp7' || m === 'vector';
    const ak = m === 'ak47' || m === 'galil';
    const wood = ak || m === 'svd';

    // stock
    if (m === 'mp9' || m === 'mac10') {
      line(g, -60, -8, -92, -8, '#2a303a', 4); line(g, -92, -8, -92, 6, '#2a303a', 4);
    } else if (sniper) {
      poly(g, [[-104, -14], [-60, -12], [-60, 12], [-80, 14], [-84, 26], [-104, 26]], wood ? metal(g, -14, 26, WOOD) : metal(g, -14, 26, '#2f3a2e'), 'rgba(0,0,0,.5)');
      box(g, -100, -20, 30, 7, DARK, 2);
    } else {
      poly(g, [[-100, -12], [-62, -11], [-62, 10], [-96, 14], [-102, 4]], ak ? metal(g, -12, 14, WOOD) : metal(g, -12, 14, POLY), 'rgba(0,0,0,.5)');
    }
    if (m === 'ak47') {
      // AKR furniture: carved wood grain, steel butt plate and a sharper stock edge.
      line(g, -96, -6, -70, -5, 'rgba(255,220,160,.34)', 1.2);
      line(g, -94, 1, -69, 2, 'rgba(40,20,10,.38)', 1.4);
      line(g, -91, 8, -68, 7, 'rgba(255,220,160,.22)', 1);
      box(g, -104, -11, 5, 24, '#252a31', 1);
    }
    if (m === 'awp') {
      // Heavy AWM cheek rest and the thumbhole cut into its polymer stock.
      poly(g, [[-101, -18], [-68, -17], [-67, -10], [-98, -9]], metal(g, -18, -9, '#38443a'), 'rgba(0,0,0,.6)');
      g.fillStyle = '#151a18'; g.beginPath(); g.ellipse(-83, 13, 9, 5, -0.08, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(202,220,190,.45)'; g.lineWidth = 1; g.beginPath(); g.ellipse(-83, 13, 9, 5, -0.08, 0, Math.PI * 2); g.stroke();
      for (let i = 0; i < 3; i++) line(g, -102 + i * 2, -8, -102 + i * 2, 11, 'rgba(255,255,255,.22)', 1);
    }
    // receiver (skinned)
    const rx = -64, rw = smg ? 70 : 78, rh = sniper ? 20 : 24;
    g.fillStyle = skin; rr(g, rx, -rh/2 - 4, rw, rh, 4); g.fill();
    g.save(); rr(g, rx, -rh/2 - 4, rw, rh, 4); g.clip();
    pattern(g, pat, cols || ['#fff','#fff','#fff'], rx, -rh/2 - 4, rw, rh);
    g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(rx, -rh/2 - 4, rw, 3);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(rx, rh/2 - 7, rw, 3);
    g.restore();
    g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.2; rr(g, rx, -rh/2 - 4, rw, rh, 4); g.stroke();
    box(g, rx + 30, -8, 16, 7, 'rgba(8,10,14,.7)', 1);
    if (m === 'ssg08') {
      // Scout-style exposed bolt handle and compact polymer receiver.
      line(g, rx + 50, 2, rx + 58, 7, '#b5bcc7', 2.4);
      g.fillStyle = metal(g, rx + 54, rx + 61, '#252b32'); g.beginPath(); g.arc(rx + 60, 8, 4, 0, Math.PI * 2); g.fill();
      line(g, rx + 8, -rh/2 - 4, rx + 28, -rh/2 - 4, 'rgba(255,255,255,.22)', 1.2);
    }
    if (m === 'ak47') {
      // Receiver pins and selector lever give the AKR more recognizable hardware.
      g.fillStyle = '#a6adb5'; g.beginPath(); g.arc(rx + 13, 7, 2.2, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(rx + 22, 7, 2.2, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#171b20'; g.lineWidth = 3; g.beginPath(); g.moveTo(rx + 3, 6); g.quadraticCurveTo(rx + 5, 18, rx + 19, 16); g.stroke();
      line(g, rx + 7, -11, rx + 27, -11, 'rgba(255,255,255,.35)', 1);
    }

    // handguard
    const hx = rx + rw, hw = smg ? 22 : 44;
    g.fillStyle = wood ? skinGrad(g, hx, hx + hw, [shade(WOOD, .2), WOOD, WOOD2]) : metal(g, -12, 10, '#262c35');
    rr(g, hx, -11, hw, 19, 3); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.45)'; rr(g, hx, -11, hw, 19, 3); g.stroke();
    if (!wood) for (let i = 0; i < 5; i++) box(g, hx + 4 + i*8, -4, 4, 6, 'rgba(0,0,0,.5)', 1);
    if (ak) { // upper wooden handguard + gas tube
      g.fillStyle = metal(g, -20, -10, WOOD); rr(g, hx + 2, -19, hw - 6, 8, 3); g.fill();
    }
    // barrel
    const bx = hx + hw, bl = sniper ? 56 : smg ? 18 : (m === 'm4a1s' ? 30 : 40);
    box(g, bx, -6, bl, 6, metal(g, -6, 0, '#2a303a'), 1);
    if (m === 'm4a1s' || m === 'mp5') { g.fillStyle = metal(g, -10, 6, '#1d222a'); rr(g, bx + bl - 4, -9, 40, 13, 5); g.fill(); }
    else box(g, bx + bl - 6, -8, 9, 10, DARK, 1);
    if (ak) { poly(g, [[bx + bl - 2, -10], [bx + bl + 8, -14], [bx + bl + 8, 4], [bx + bl - 2, 2]], darkSteel); line(g, bx + bl + 2, -26, bx + bl + 2, -10, '#2a303a', 2.5); }
    else if (!sniper && m !== 'm4a1s') box(g, bx + 4, -16, 3, 10, DARK, 1);
    if (m === 'awp') {
      // AWM muzzle brake and folded front bipod with visible steel feet.
      box(g, bx + bl - 8, -10, 17, 14, metal(g, -10, 4, '#333b43'), 2);
      for (let i = 0; i < 3; i++) box(g, bx + bl - 5 + i * 5, -7, 2, 7, '#11151a', 1);
      line(g, hx + 21, 6, hx + 13, 43, '#20262d', 4);
      line(g, hx + 33, 6, hx + 42, 43, '#20262d', 4);
      line(g, hx + 10, 43, hx + 17, 43, '#89929d', 2.4);
      line(g, hx + 39, 43, hx + 46, 43, '#89929d', 2.4);
    }

    // magazine
    if (ak) {
      g.fillStyle = metal(g, 6, 50, '#6b3f1d'); g.beginPath(); g.moveTo(-22, 6); g.lineTo(-2, 6); g.quadraticCurveTo(-2, 34, -16, 54); g.lineTo(-36, 48); g.quadraticCurveTo(-24, 30, -22, 6); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.stroke();
      if (m === 'ak47') {
        line(g, -20, 13, -28, 42, 'rgba(255,220,160,.32)', 1.2);
        line(g, -14, 15, -22, 47, 'rgba(40,20,10,.42)', 1.4);
      }
    } else if (m === 'p90') {
      box(g, -40, -24, 60, 8, 'rgba(180,200,220,.35)', 2);
    } else {
      const mh = sniper ? 22 : 40;
      poly(g, [[-22, 6], [-2, 6], [-4, 6 + mh], [-26, 6 + mh]], metal(g, 6, 6 + mh, smg ? '#2a303a' : '#2e3540'), 'rgba(0,0,0,.5)');
    }
    // pistol grip
    poly(g, [[-40, 6], [-26, 6], [-34, 40], [-50, 38]], metal(g, 6, 40, POLY), 'rgba(0,0,0,.5)');
    // trigger guard
    g.strokeStyle = '#1b2028'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-26, 7); g.quadraticCurveTo(-22, 20, -12, 16); g.stroke();

    // top rail
    const railY = -rh/2 - 8;
    box(g, rx - 2, railY, rw + 6, 4, '#1a1f27', 1);
    for (let i = 0; i < 10; i++) box(g, rx + i*8, railY - 2, 4, 3, '#2c333e', 0.5);

    // optics
    if (sniper || m === 'aug') {
      const big = m === 'awp';
      g.fillStyle = metal(g, railY - 16, railY, '#20262f'); rr(g, rx + 8, railY - (big ? 18 : 14), big ? 70 : 58, big ? 16 : 13, 5); g.fill();
      box(g, rx + (big ? 74 : 62), railY - (big ? 21 : 17), 8, big ? 22 : 19, DARK, 2);
      box(g, rx + 2, railY - (big ? 20 : 16), 8, big ? 20 : 17, DARK, 2);
      // lens reflection
      const lg = g.createRadialGradient(rx + (big ? 80 : 68), railY - 11, 1, rx + (big ? 80 : 68), railY - 11, 8);
      lg.addColorStop(0, '#bfe6ff'); lg.addColorStop(0.5, '#3b82c4'); lg.addColorStop(1, '#0b1a2a');
      g.fillStyle = lg; g.beginPath(); g.ellipse(rx + (big ? 80 : 68), railY - (big ? 10 : 8), 3.5, big ? 9 : 7, 0, 0, 7); g.fill();
      box(g, rx + 20, railY - 6, 6, 6, '#2c333e', 1); box(g, rx + 52, railY - 6, 6, 6, '#2c333e', 1);
      if (m === 'awp') {
        // Machined scope rings and the adjustment turret on the AWM optic.
        box(g, rx + 15, railY - 19, 6, 18, metal(g, railY - 19, railY - 1, '#68717d'), 2);
        box(g, rx + 64, railY - 19, 6, 18, metal(g, railY - 19, railY - 1, '#68717d'), 2);
        box(g, rx + 38, railY - 24, 18, 7, metal(g, railY - 24, railY - 17, '#3b424c'), 2);
        line(g, rx + 47, railY - 24, rx + 47, railY - 30, '#7d8794', 2);
      }
    } else if (m === 'mp9' || m === 'famas' || m === 'mp7' || m === 'vector' || m === 'scarl') {
      box(g, rx + 22, railY - 6, 8, 6, '#2c333e', 1);
      g.fillStyle = metal(g, railY - 24, railY - 6, '#1d222a'); rr(g, rx + 16, railY - 24, 28, 18, 4); g.fill();
      const lg = g.createRadialGradient(rx + 40, railY - 15, 1, rx + 40, railY - 15, 7);
      lg.addColorStop(0, '#ff6b6b'); lg.addColorStop(1, '#3a0a0a');
      g.fillStyle = lg; g.beginPath(); g.ellipse(rx + 41, railY - 15, 3, 7, 0, 0, 7); g.fill();
    } else if (ak) {
      box(g, -98, -17, 4, 6, DARK, 1);
    }
  }

  function backdrop(g, W, H, rc){
    const bg = g.createRadialGradient(W*0.5, H*0.5, 4, W*0.5, H*0.5, W*0.7);
    bg.addColorStop(0, rc + '66'); bg.addColorStop(0.55, rc + '1c'); bg.addColorStop(1, '#070b1a');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // light rays
    g.save(); g.translate(W/2, H/2); g.globalAlpha = 0.08; g.fillStyle = '#ffffff';
    for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(W, -H*0.08); g.lineTo(W, H*0.08); g.fill(); }
    g.restore();
    // floor reflection line
    g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, H*0.78, W, 1);
  }

  function glovePattern(g, pat, cols, x, y, w, h){
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    if (pat === 'mesh') {
      g.fillStyle = 'rgba(0,0,0,.18)';
      for (let yy = y; yy < y + h; yy += 5) for (let xx = x; xx < x + w; xx += 5) {
        g.beginPath(); g.arc(xx + 1.5, yy + 1.5, 1.15, 0, 7); g.fill();
      }
    } else if (pat === 'snake') {
      g.strokeStyle = cols[1]; g.lineWidth = 2.2;
      for (let k = 0; k < 6; k++) {
        g.beginPath();
        for (let xx = 0; xx <= w; xx += 3) {
          const yy = y + h * (0.18 + k * 0.13) + Math.sin(xx * 0.18 + k) * 5;
          xx ? g.lineTo(x + xx, yy) : g.moveTo(x + xx, yy);
        }
        g.stroke();
      }
      g.fillStyle = cols[2];
      for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse(x + ((i * 37) % 100) / 100 * w, y + ((i * 53) % 100) / 100 * h, 3.2, 1.6, i, 0, 7); g.fill(); }
    } else if (pat === 'plaid') {
      g.globalAlpha = 0.55;
      g.fillStyle = cols[1]; for (let xx = x; xx < x + w; xx += 10) g.fillRect(xx, y, 3, h);
      g.fillStyle = cols[2]; for (let yy = y; yy < y + h; yy += 10) g.fillRect(x, yy, w, 3);
      g.globalAlpha = 0.35; g.fillStyle = cols[0];
      for (let xx = x + 4; xx < x + w; xx += 10) g.fillRect(xx, y, 1.4, h);
    } else if (pat === 'leopard') {
      for (let i = 0; i < 22; i++) {
        const px = x + ((i * 41) % 100) / 100 * w, py = y + ((i * 29) % 100) / 100 * h;
        g.strokeStyle = cols[1]; g.lineWidth = 1.6;
        g.beginPath(); g.ellipse(px, py, 5.5, 3.6, i, 0, 7); g.stroke();
        g.fillStyle = cols[2]; g.beginPath(); g.ellipse(px, py, 2.2, 1.4, i, 0, 7); g.fill();
      }
    } else if (pat === 'weave') {
      g.strokeStyle = cols[1]; g.lineWidth = 1.4; g.globalAlpha = 0.55;
      for (let i = -h; i < w; i += 6) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i + h, y + h); g.stroke(); }
      g.strokeStyle = cols[2];
      for (let i = -h; i < w; i += 6) { g.beginPath(); g.moveTo(x + i, y + h); g.lineTo(x + i + h, y); g.stroke(); }
    } else if (pat === 'carbon') {
      for (let yy = y; yy < y + h; yy += 7) for (let xx = x; xx < x + w; xx += 7) {
        const odd = (((xx - x) / 7) + ((yy - y) / 7)) % 2 === 0;
        g.fillStyle = odd ? cols[1] : cols[0];
        g.globalAlpha = 0.35; g.fillRect(xx, yy, 6, 6);
      }
    } else if (pat === 'tactical') {
      g.strokeStyle = cols[2]; g.lineWidth = 1.1; g.globalAlpha = 0.4;
      for (let yy = y; yy < y + h; yy += 8) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy + 3); g.stroke(); }
    }
    g.restore();
  }

  function drawOneGlove(g, cat, cols, pat, mirror){
    g.save();
    if (mirror) g.scale(-1, 1);
    const body = skinGrad(g, -46, 46, cols);
    const leather = metal(g, -40, 50, cols[0], cols[1]);
    g.lineJoin = 'round'; g.lineCap = 'round';

    // cuff / wrist
    if (cat === 'sport') {
      g.fillStyle = cols[1]; rr(g, -28, 28, 56, 22, 6); g.fill();
      g.fillStyle = cols[2]; g.fillRect(-28, 32, 56, 5);
      g.fillStyle = shade(cols[0], -0.25); rr(g, -24, 46, 48, 10, 4); g.fill();
    } else if (cat === 'driver') {
      g.fillStyle = leather; rr(g, -26, 30, 52, 20, 5); g.fill();
      g.fillStyle = cols[2]; rr(g, -18, 36, 36, 7, 3); g.fill();
      g.fillStyle = '#d4af55'; g.beginPath(); g.arc(14, 39.5, 3.2, 0, 7); g.fill();
    } else if (cat === 'moto') {
      g.fillStyle = metal(g, 26, 54, cols[0]); rr(g, -30, 26, 60, 26, 5); g.fill();
      g.fillStyle = cols[1]; g.fillRect(-30, 30, 60, 6);
      g.fillStyle = cols[2]; rr(g, -10, 40, 20, 8, 2); g.fill();
    } else if (cat === 'hydra') {
      g.fillStyle = shade(cols[0], -0.15); rr(g, -26, 30, 52, 18, 5); g.fill();
      g.fillStyle = '#c9a227'; rr(g, -8, 34, 16, 8, 2); g.fill();
    } else {
      g.fillStyle = '#1f2937'; rr(g, -26, 30, 52, 20, 5); g.fill();
    }

    // palm / back of hand
    g.fillStyle = cat === 'driver' ? leather : body;
    g.beginPath();
    g.moveTo(-30, 32);
    g.quadraticCurveTo(-38, 8, -32, -10);
    g.quadraticCurveTo(-20, -22, 0, -20);
    g.quadraticCurveTo(24, -22, 34, -6);
    g.quadraticCurveTo(40, 14, 28, 32);
    g.closePath(); g.fill();
    g.save();
    g.beginPath();
    g.moveTo(-30, 32); g.quadraticCurveTo(-38, 8, -32, -10); g.quadraticCurveTo(-20, -22, 0, -20);
    g.quadraticCurveTo(24, -22, 34, -6); g.quadraticCurveTo(40, 14, 28, 32); g.closePath(); g.clip();
    glovePattern(g, pat, cols, -40, -24, 82, 58);
    g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(-30, -18, 62, 5);
    g.restore();
    g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.3; g.stroke();

    // fingers
    const fingers = [
      [-24, -8, 11, 34, -0.18],
      [-10, -16, 12, 40, -0.06],
      [5, -18, 12, 42, 0.04],
      [19, -12, 11, 34, 0.16]
    ];
    fingers.forEach((f, i) => {
      g.save(); g.translate(f[0], f[1]); g.rotate(f[4]);
      const fingerFill = cat === 'sport' ? (i % 2 ? cols[1] : cols[0]) : (cat === 'driver' ? leather : body);
      g.fillStyle = fingerFill; rr(g, -f[2] / 2, -f[3], f[2], f[3] + 8, f[2] / 2); g.fill();
      g.save(); rr(g, -f[2] / 2, -f[3], f[2], f[3] + 8, f[2] / 2); g.clip();
      glovePattern(g, pat, cols, -f[2] / 2, -f[3], f[2], f[3] + 8);
      g.restore();
      if (cat === 'hydra') {
        g.fillStyle = '#e0b089'; rr(g, -f[2] / 2 + 0.6, -f[3] - 1, f[2] - 1.2, 11, 4); g.fill();
        g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-f[2] / 2 + 2, -f[3] + 1, f[2] - 4, 2);
      }
      if (cat === 'moto') {
        g.fillStyle = metal(g, -f[3], -f[3] + 16, cols[2]);
        rr(g, -f[2] / 2 - 1, -f[3] + 8, f[2] + 2, 12, 3); g.fill();
      }
      if (cat === 'driver') {
        g.fillStyle = '#d9ad8b'; g.beginPath(); g.ellipse(0, -8, 3.4, 2.6, 0, 0, 7); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, -8, 4.4, 3.4, 0, 0, 7); g.stroke();
      }
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.1; rr(g, -f[2] / 2, -f[3], f[2], f[3] + 8, f[2] / 2); g.stroke();
      g.restore();
    });

    // thumb
    g.save(); g.translate(mirror ? 28 : -30, 8); g.rotate(mirror ? 0.7 : -0.85);
    g.fillStyle = cat === 'sport' ? cols[2] : body; rr(g, -6, -22, 12, 28, 6); g.fill();
    if (cat === 'hydra') { g.fillStyle = '#e0b089'; rr(g, -5, -24, 10, 10, 4); g.fill(); }
    g.strokeStyle = 'rgba(0,0,0,.45)'; rr(g, -6, -22, 12, 28, 6); g.stroke();
    g.restore();

    // category hardware
    if (cat === 'sport') {
      g.fillStyle = cols[2]; rr(g, -16, -6, 32, 8, 3); g.fill();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-16, -6, 32, 2);
    } else if (cat === 'hydra') {
      g.fillStyle = metal(g, -8, 10, '#d4af55'); g.beginPath(); g.arc(2, 2, 9, 0, 7); g.fill();
      g.strokeStyle = '#7a5a12'; g.lineWidth = 1.4; g.stroke();
      g.fillStyle = '#1f2937'; g.font = '900 9px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', 2, 2.5);
      g.fillStyle = '#cbd5e1';
      [-16, -4, 8, 20].forEach(x => { g.beginPath(); g.arc(x, -10, 2.3, 0, 7); g.fill(); });
    } else if (cat === 'moto') {
      g.fillStyle = metal(g, -16, 8, cols[1]);
      rr(g, -22, -16, 46, 16, 5); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.2; rr(g, -22, -16, 46, 16, 5); g.stroke();
      g.fillStyle = cols[2]; g.fillRect(-18, -10, 38, 3);
    } else if (cat === 'driver') {
      g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1.1;
      g.beginPath(); g.moveTo(-18, 4); g.quadraticCurveTo(0, 10, 20, 2); g.stroke();
    }
    g.restore();
  }

  function drawGloveIcon(canvas, sk, rarColor){
    const g = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const rc = rarColor || '#f472b6';
    const cols = sk.col || ['#1f2937', '#64748b', '#e5e7eb'];
    const cat = sk.cat || sk.t || 'sport';
    g.clearRect(0, 0, W, H);
    backdrop(g, W, H, rc);
    g.save();
    g.translate(W * 0.5, H * 0.54);
    const s = Math.min(W / 210, H / 150) * 0.98;
    g.scale(s, s);
    g.save(); g.globalAlpha = 0.4; g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, 62, 78, 7, 0, 0, 7); g.fill(); g.restore();
    g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 8 / s; g.shadowOffsetY = 3 / s;
    g.save(); g.translate(-38, 4); g.rotate(-0.12); drawOneGlove(g, cat, cols, sk.pat, false); g.restore();
    g.save(); g.translate(40, 6); g.rotate(0.14); drawOneGlove(g, cat, cols, sk.pat, true); g.restore();
    g.restore();
    g.fillStyle = rc; g.fillRect(0, H - Math.max(3, H * 0.035), W, Math.max(3, H * 0.035));
  }

  function isGloveArt(sk){
    return Boolean(sk && (sk.glove || ['sport','hydra','driver','moto'].includes(sk.t)));
  }

  function drawSkinIcon(canvas, sk, rarColor){
    if (isGloveArt(sk)) { drawGloveIcon(canvas, sk, rarColor); return; }
    const g = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const rc = rarColor || '#4b8bff';
    g.clearRect(0, 0, W, H);
    backdrop(g, W, H, rc);
    g.save();
    g.translate(W * 0.5, H * 0.5);
    const span = ['karambit','butterfly','m9','bowie','daggers','navaja','skeleton','fairbairn','kris','kabar'].includes(sk.t) ? 200 : 220;
    const s = Math.min(W / span, H / 120) * 0.95;
    g.scale(s, s);
    // shadow
    g.save(); g.globalAlpha = 0.45; g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, 58, 92, 7, 0, 0, 7); g.fill(); g.restore();
    g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8 / s; g.shadowOffsetY = 4 / s;
    drawWeaponSide(g, sk.t, sk.col, sk.pat);
    g.restore();
    const bar = g.createLinearGradient(0, 0, W, 0);
    bar.addColorStop(0, rc + '00'); bar.addColorStop(0.5, rc); bar.addColorStop(1, rc + '00');
    g.fillStyle = rc; g.fillRect(0, H - Math.max(3, H*0.035), W, Math.max(3, H*0.035));
  }

  function drawWeaponIcon(canvas, modelId, cols){
    drawSkinIcon(canvas, { t: modelId, col: cols || ['#6b7280', '#cbd5e1', '#374151'], pat: 'grad' }, '#38bdf8');
  }

  function drawCaseArt(canvas, cs){
    const g = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    g.clearRect(0, 0, W, H);
    backdrop(g, W, H, cs.color);
    const cx = W/2, cy = H*0.56, w = W*0.62, h = H*0.42;
    g.save();
    g.shadowColor = cs.color; g.shadowBlur = 26;
    // crate body
    const body = g.createLinearGradient(0, cy - h/2, 0, cy + h/2);
    body.addColorStop(0, '#3b4456'); body.addColorStop(0.5, '#232a3a'); body.addColorStop(1, '#11151f');
    g.fillStyle = body; rr(g, cx - w/2, cy - h/2, w, h, 8); g.fill();
    g.shadowBlur = 0;
    // lid
    const lid = g.createLinearGradient(0, cy - h/2 - H*0.12, 0, cy - h/2 + 4);
    lid.addColorStop(0, shade(cs.color, 0.35)); lid.addColorStop(1, shade(cs.color, -0.35));
    g.fillStyle = lid;
    g.beginPath(); g.moveTo(cx - w/2 - 6, cy - h/2 + 2); g.lineTo(cx - w/2 + 10, cy - h/2 - H*0.14); g.lineTo(cx + w/2 - 10, cy - h/2 - H*0.14); g.lineTo(cx + w/2 + 6, cy - h/2 + 2); g.closePath(); g.fill();
    // planks / panel lines
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5;
    for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(cx - w/2, cy - h/2 + h*i/4); g.lineTo(cx + w/2, cy - h/2 + h*i/4); g.stroke(); }
    // metal corner brackets
    g.fillStyle = '#8b95a7';
    const b = W*0.07;
    [[cx - w/2, cy - h/2],[cx + w/2 - b, cy - h/2],[cx - w/2, cy + h/2 - b],[cx + w/2 - b, cy + h/2 - b]].forEach(([x,y]) => { g.fillRect(x, y, b, b); g.fillStyle = '#3a4150'; g.beginPath(); g.arc(x + b/2, y + b/2, b*0.16, 0, 7); g.fill(); g.fillStyle = '#8b95a7'; });
    // glowing band & emblem
    g.fillStyle = cs.color; g.shadowColor = cs.color; g.shadowBlur = 14; g.fillRect(cx - w/2, cy - 4, w, 8); g.shadowBlur = 0;
    g.fillStyle = '#0b0f1c'; g.beginPath(); g.arc(cx, cy, H*0.13, 0, 7); g.fill();
    g.strokeStyle = cs.color; g.lineWidth = 3; g.stroke();
    g.fillStyle = cs.color; g.font = '900 ' + Math.round(H*0.16) + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('★', cx, cy + 1);
    // latch
    g.fillStyle = '#c0c7d4'; rr(g, cx - W*0.035, cy - h/2 - 4, W*0.07, H*0.08, 3); g.fill();
    g.restore();
  }

  const NADE_ART = {
    he:      { col:'#4b5a34', n:'Осколочная', band:'#8a9a5b' },
    flash:   { col:'#8b929c', n:'Светошумовая', band:'#e5e7eb' },
    molotov: { col:'#9a5a16', n:'Коктейль Молотова', band:'#f1ead6' },
    decoy:   { col:'#3f5b78', n:'Ложная граната', band:'#93c5fd' },
    smoke:   { col:'#5b6670', n:'Дымовая', band:'#cbd5e1' }
  };
  function drawGrenadeArt(canvas, kind){
    const g = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const info = NADE_ART[kind] || NADE_ART.he;
    g.clearRect(0, 0, W, H);
    backdrop(g, W, H, kind === 'molotov' ? '#ff8a1e' : kind === 'he' ? '#84cc16' : '#38bdf8');
    g.save(); g.translate(W/2, H*0.55); const s = H/230; g.scale(s, s);
    g.globalAlpha = .45; g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, 92, 70, 8, 0, 0, 7); g.fill(); g.globalAlpha = 1;
    if (kind === 'molotov') {
      const gl_ = g.createLinearGradient(-40, 0, 40, 0);
      gl_.addColorStop(0, 'rgba(200,230,190,.9)'); gl_.addColorStop(.4, 'rgba(120,170,110,.75)'); gl_.addColorStop(1, 'rgba(60,100,60,.85)');
      g.fillStyle = gl_; rr(g, -40, -60, 80, 150, 18); g.fill();
      const liq = g.createLinearGradient(-32, 0, 32, 0); liq.addColorStop(0, '#d98a2b'); liq.addColorStop(.5, '#a35d12'); liq.addColorStop(1, '#6b3a08');
      g.fillStyle = liq; rr(g, -33, -5, 66, 88, 12); g.fill();
      g.fillStyle = 'rgba(160,200,150,.85)'; rr(g, -14, -110, 28, 56, 5); g.fill();
      g.fillStyle = '#efe6cf'; g.beginPath(); g.moveTo(-11, -108); g.lineTo(11, -108); g.lineTo(16, -140); g.lineTo(-4, -150); g.closePath(); g.fill();
      const fl = g.createRadialGradient(6, -160, 2, 6, -160, 34); fl.addColorStop(0, 'rgba(255,245,190,.98)'); fl.addColorStop(.5, 'rgba(255,140,30,.8)'); fl.addColorStop(1, 'rgba(255,60,0,0)');
      g.fillStyle = fl; g.beginPath(); g.ellipse(6, -160, 20, 36, .1, 0, 7); g.fill();
      g.fillStyle = '#f1ead6'; rr(g, -33, 20, 66, 34, 3); g.fill();
      g.fillStyle = '#5b3a12'; g.font = '900 13px system-ui'; g.textAlign = 'center'; g.fillText('FIRE', 0, 42);
    } else {
      const body = g.createRadialGradient(-18, -30, 4, 0, 0, 90);
      body.addColorStop(0, shade(info.col, .55)); body.addColorStop(.5, info.col); body.addColorStop(1, shade(info.col, -.6));
      g.fillStyle = body; g.beginPath(); g.ellipse(0, 10, 56, 80, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.stroke();
      g.save(); g.beginPath(); g.ellipse(0, 10, 56, 80, 0, 0, 7); g.clip();
      if (kind === 'he') {
        g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2.5;
        for (let y = -50; y <= 80; y += 20) { g.beginPath(); g.moveTo(-60, y); g.lineTo(60, y); g.stroke(); }
        for (let x = -45; x <= 45; x += 18) { g.beginPath(); g.moveTo(x, -70); g.lineTo(x, 95); g.stroke(); }
      } else {
        g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = -30; y <= 60; y += 26) g.fillRect(-60, y, 120, 6);
      }
      g.fillStyle = info.band; g.fillRect(-60, 0, 120, 18);
      g.restore();
      g.fillStyle = '#111827'; g.font = '900 12px system-ui'; g.textAlign = 'center'; g.fillText(info.n.toUpperCase(), 0, 14);
      g.fillStyle = metal(g, -92, -66, '#6b7280'); rr(g, -18, -92, 36, 28, 4); g.fill();
      g.fillStyle = metal(g, -90, 10, '#9aa3b2'); g.beginPath(); g.moveTo(14, -90); g.lineTo(36, -82); g.lineTo(40, 20); g.lineTo(30, 22); g.lineTo(26, -74); g.lineTo(12, -78); g.closePath(); g.fill();
      g.strokeStyle = '#d4dae4'; g.lineWidth = 4; g.beginPath(); g.arc(-34, -84, 16, 0, 7); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(-24, -24, 8, 22, .3, 0, 7); g.fill();
    }
    g.restore();
  }
  return { drawSkinIcon, drawWeaponSide, drawWeaponIcon, drawCaseArt, drawGrenadeArt, drawGloveIcon, shade };
})();
