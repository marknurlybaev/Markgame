'use strict';
window.MS_MAPS = (function(){
  function rng(seed){
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  // High-resolution procedural textures: 1024x1024 default, 2048x2048 for hero floor/wall surfaces.
  // All detail is drawn in a normalized 1024-unit space scaled by k = S/1024.
  function addNoise(g, S, seed, amp){
    const N = 256, nc = document.createElement('canvas'); nc.width = N; nc.height = N;
    const ng = nc.getContext('2d'), img = ng.createImageData(N, N), d = img.data, r = rng(seed * 7919 + 17);
    for (let i = 0; i < d.length; i += 4) { const v = r(); d[i] = d[i+1] = d[i+2] = v * 255; d[i+3] = amp; }
    ng.putImageData(img, 0, 0);
    g.save(); g.imageSmoothingEnabled = false; g.drawImage(nc, 0, 0, S, S); g.restore();
    const M = 64, mc = document.createElement('canvas'); mc.width = M; mc.height = M;
    const mg = mc.getContext('2d'), im2 = mg.createImageData(M, M), d2 = im2.data;
    for (let i = 0; i < d2.length; i += 4) { d2[i] = d2[i+1] = d2[i+2] = r() * 255; d2[i+3] = amp * 0.45; }
    mg.putImageData(im2, 0, 0);
    g.save(); g.imageSmoothingEnabled = true; g.drawImage(mc, 0, 0, S, S); g.restore();
  }
  function edgeAO(g, S){
    const w = S * 0.035;
    const sides = [[0,0,w,0],[S,0,S-w,0],[0,0,0,w],[0,S,0,S-w]];
    for (const [x0,y0,x1,y1] of sides) {
      const lg = g.createLinearGradient(x0,y0,x1,y1);
      lg.addColorStop(0, 'rgba(0,0,0,0.20)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = lg; g.fillRect(0, 0, S, S);
    }
  }
  function makeTexCanvas(kind, c1, c2, c3, seed, size){
    const S = size || 1024, k = S / 1024;
    const c = document.createElement('canvas'); c.width = S; c.height = S;
    const g = c.getContext('2d'); const r = rng(seed || 1);
    const grd = g.createLinearGradient(0, 0, S, S);
    grd.addColorStop(0, c1); grd.addColorStop(0.5, c2); grd.addColorStop(1, c1);
    g.fillStyle = grd; g.fillRect(0, 0, S, S);

    if (kind === 'concrete' || kind === 'asphalt') {
      for (let i = 0; i < 70; i++) {
        const x = r()*S, y = r()*S, rad = (40 + r()*150) * k;
        const rg = g.createRadialGradient(x, y, 2, x, y, rad);
        rg.addColorStop(0, r() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = rg; g.fillRect(x-rad, y-rad, rad*2, rad*2);
      }
      addNoise(g, S, seed, 26);
      for (let i = 0; i < 2600; i++) {
        const x = r()*S, y = r()*S, s = (1.2 + r()*3.4) * k;
        g.fillStyle = r() > 0.55 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.13)';
        g.beginPath(); g.ellipse(x, y, s, s*(0.6+r()*0.5), r()*3, 0, Math.PI*2); g.fill();
      }
      g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 1.4*k;
      for (let i = 0; i < 7; i++) {
        let x = r()*S, y = r()*S; g.beginPath(); g.moveTo(x, y);
        for (let j = 0; j < 6; j++) { x += (r()-0.5)*120*k; y += (r()-0.5)*120*k; g.lineTo(x, y); }
        g.stroke();
      }
      // Soft, irregular casting marks keep concrete from repeating as a tiled grid.
      for (let i = 0; i < 46; i++) {
        const x = r() * S, y = r() * S, w = (28 + r() * 120) * k, h = (5 + r() * 22) * k;
        const rg = g.createRadialGradient(x, y, 1, x, y, Math.max(w, h));
        rg.addColorStop(0, r() > 0.5 ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.075)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.7);
        g.fillStyle = rg; g.fillRect(-w, -h, w * 2, h * 2); g.restore();
      }
      if (kind === 'asphalt') {
        g.fillStyle = 'rgba(240,225,150,0.55)';
        for (let x = 60*k; x < S; x += 200*k) g.fillRect(x, S*0.5 - 9*k, 120*k, 18*k);
        for (let i = 0; i < 8; i++) {
          const x = r()*S, y = r()*S, rad = (30+r()*70)*k;
          const rg = g.createRadialGradient(x, y, 2, x, y, rad);
          rg.addColorStop(0, 'rgba(0,0,0,0.22)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = rg; g.fillRect(x-rad, y-rad, rad*2, rad*2);
        }
      }
      // Fine aggregate, small chips and water streaks add close-up depth without obvious repeated bolts.
      for (let i = 0; i < 960; i++) {
        const x = r() * S, y = r() * S, s = (0.55 + r() * 1.6) * k;
        g.fillStyle = r() > 0.48 ? 'rgba(224,228,232,0.12)' : 'rgba(20,24,30,0.16)';
        g.beginPath(); g.ellipse(x, y, s * 1.7, s, r() * Math.PI, 0, Math.PI * 2); g.fill();
      }
      for (let i = 0; i < 22; i++) {
        const x = r() * S, y = r() * S, h = (30 + r() * 180) * k, w = (1 + r() * 3) * k;
        const sg = g.createLinearGradient(x, y, x, y + h);
        sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(0.35, 'rgba(22,26,32,0.10)'); sg.addColorStop(1, 'rgba(22,26,32,0)');
        g.fillStyle = sg; g.fillRect(x, y, w, h);
      }
    } else if (kind === 'sandstone') {
      const RH = S / 8;
      for (let y = 0, row = 0; y < S; y += RH, row++) {
        const off = (row % 2) * S/4;
        for (let x = -S/2; x < S; x += S/2) {
          const v = (r() - 0.5) * 0.12;
          g.fillStyle = v > 0 ? 'rgba(255,240,205,' + v.toFixed(3) + ')' : 'rgba(70,40,12,' + (-v).toFixed(3) + ')';
          g.fillRect(x + off, y, S/2, RH);
          const bg = g.createLinearGradient(0, y, 0, y + RH);
          bg.addColorStop(0, 'rgba(255,246,222,0.12)'); bg.addColorStop(0.7, 'rgba(0,0,0,0)'); bg.addColorStop(1, 'rgba(60,34,10,0.16)');
          g.fillStyle = bg; g.fillRect(x + off, y, S/2, RH);
          g.fillStyle = 'rgba(80,46,16,0.18)';
          if (r() > 0.5) { g.beginPath(); g.moveTo(x+off, y); g.lineTo(x+off+(8+r()*14)*k, y); g.lineTo(x+off, y+(6+r()*12)*k); g.fill(); }
        }
      }
      addNoise(g, S, seed, 22);
      for (let y = 0, row = 0; y < S; y += RH, row++) {
        g.fillStyle = 'rgba(50,28,10,0.38)'; g.fillRect(0, y + RH - 3*k, S, 3*k);
        g.fillStyle = 'rgba(255,244,214,0.16)'; g.fillRect(0, y, S, 2*k);
        const off = (row % 2) * S/4;
        for (let x = off; x < S + S/2; x += S/2) {
          g.fillStyle = 'rgba(50,28,10,0.36)'; g.fillRect(x, y, 3*k, RH);
          g.fillStyle = 'rgba(255,244,214,0.14)'; g.fillRect(x + 3*k, y, 2*k, RH);
        }
      }
    } else if (kind === 'stone') {
      const RH = S / 8, BW = S / 3;
      g.fillStyle = 'rgba(30,32,38,0.55)'; g.fillRect(0, 0, S, S);
      for (let y = 0, row = 0; y < S; y += RH, row++) {
        const off = (row % 2) * BW/2;
        for (let x = -BW; x < S; x += BW) {
          const bx = x + off + 5*k, by = y + 5*k, bw = BW - 10*k, bh = RH - 10*k;
          g.fillStyle = r() > 0.5 ? c1 : c2; g.fillRect(bx, by, bw, bh);
          const v = (r() - 0.5) * 0.16;
          g.fillStyle = v > 0 ? 'rgba(255,255,255,' + v.toFixed(3) + ')' : 'rgba(0,0,0,' + (-v).toFixed(3) + ')';
          g.fillRect(bx, by, bw, bh);
          g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(bx, by, bw, 4*k); g.fillRect(bx, by, 4*k, bh);
          g.fillStyle = 'rgba(0,0,0,0.30)'; g.fillRect(bx, by + bh - 4*k, bw, 4*k); g.fillRect(bx + bw - 4*k, by, 4*k, bh);
          g.strokeStyle = 'rgba(0,0,0,0.07)'; g.lineWidth = 1.2*k;
          for (let j = 0; j < 9; j++) { const sx = bx + r()*bw, sy = by + r()*bh; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (10+r()*26)*k, sy + (r()-0.5)*8*k); g.stroke(); }
        }
      }
      addNoise(g, S, seed, 20);
    } else if (kind === 'metal' || kind === 'container') {
      const RW = S / 16;
      for (let x = 0; x < S; x += RW) {
        const lg = g.createLinearGradient(x, 0, x + RW, 0);
        lg.addColorStop(0, 'rgba(0,0,0,0.30)');
        lg.addColorStop(0.18, 'rgba(255,255,255,0.20)');
        lg.addColorStop(0.40, 'rgba(255,255,255,0.05)');
        lg.addColorStop(0.62, 'rgba(0,0,0,0.10)');
        lg.addColorStop(0.85, 'rgba(0,0,0,0.22)');
        lg.addColorStop(1, 'rgba(0,0,0,0.32)');
        g.fillStyle = lg; g.fillRect(x, 0, RW, S);
      }
      addNoise(g, S, seed, 12);
      g.lineWidth = 1*k;
      for (let i = 0; i < 160; i++) {
        const x = r()*S, y = r()*S, l = (20 + r()*160) * k;
        g.strokeStyle = r() > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.09)';
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + l*0.3, y + l); g.stroke();
      }
      for (let i = 0; i < 14; i++) {
        const x = r()*S, y = r()*S*0.5, h = (60 + r()*220) * k;
        const rg = g.createLinearGradient(0, y, 0, y + h);
        rg.addColorStop(0, 'rgba(140,70,25,0.22)'); rg.addColorStop(1, 'rgba(140,70,25,0)');
        g.fillStyle = rg; g.fillRect(x, y, (3 + r()*5) * k, h);
      }
      g.fillStyle = 'rgba(0,0,0,0.36)'; g.fillRect(0, 0, S, 44*k); g.fillRect(0, S - 44*k, S, 44*k);
      g.fillStyle = c3 || '#f5b041'; g.fillRect(0, 40*k, S, 12*k); g.fillRect(0, S - 52*k, S, 12*k);
      for (let x = 32*k; x < S; x += 64*k) {
        for (const y of [22*k, S - 22*k]) {
          g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.arc(x+2*k, y+2*k, 7*k, 0, Math.PI*2); g.fill();
          const rg = g.createRadialGradient(x-2*k, y-2*k, 1, x, y, 7*k);
          rg.addColorStop(0, 'rgba(255,255,255,0.85)'); rg.addColorStop(1, 'rgba(90,95,105,0.7)');
          g.fillStyle = rg; g.beginPath(); g.arc(x, y, 6.5*k, 0, Math.PI*2); g.fill();
        }
      }
      if (kind === 'container') {
        for (const x of [S*0.25, S*0.75]) {
          g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x - 7*k, 56*k, 14*k, S - 112*k);
          g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x - 7*k, 56*k, 4*k, S - 112*k);
        }
        g.fillStyle = 'rgba(255,255,255,0.55)';
        g.font = '900 ' + Math.round(62*k) + 'px system-ui, Arial, sans-serif';
        g.fillText('MG-0' + ((seed % 9) + 1) + ' 42G1', 70*k, 170*k);
        g.font = '700 ' + Math.round(30*k) + 'px system-ui, Arial, sans-serif';
        g.fillStyle = 'rgba(255,255,255,0.42)';
        g.fillText('MAX GROSS  30 480 KG', 70*k, S - 150*k);
        g.fillText('TARE        3 750 KG', 70*k, S - 110*k);
        g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 4*k; g.strokeRect(S - 250*k, 110*k, 170*k, 110*k);
        g.fillStyle = 'rgba(255,255,255,0.5)'; g.font = '900 ' + Math.round(54*k) + 'px system-ui, Arial, sans-serif';
        g.fillText(String(10 + (seed % 80)), S - 228*k, 188*k);
      } else {
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, S*0.5, S, 3*k);
        g.save(); g.beginPath(); g.rect(0, S*0.72, S, 60*k); g.clip();
        let idx = 0;
        for (let x = -60*k; x < S + 60*k; x += 60*k, idx++) {
          g.fillStyle = idx % 2 === 0 ? (c3 || '#f5b041') : 'rgba(20,20,24,0.85)';
          g.beginPath(); g.moveTo(x, S*0.72 + 60*k); g.lineTo(x + 30*k, S*0.72); g.lineTo(x + 60*k, S*0.72); g.lineTo(x + 30*k, S*0.72 + 60*k); g.closePath(); g.fill();
        }
        g.restore();
      }
    } else if (kind === 'paint') {
      addNoise(g, S, seed, 14);
      for (let i = 0; i < 220; i++) {
        const x = r() * S, y = r() * S, len = (2 + r() * 16) * k;
        g.strokeStyle = r() > 0.5 ? 'rgba(255,244,190,0.22)' : 'rgba(45,34,18,0.24)';
        g.lineWidth = (0.7 + r() * 1.8) * k;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y + (r() - 0.5) * 2 * k); g.stroke();
      }
    } else if (kind === 'crate') {
      const PH = (S - 96*k) / 6;
      for (let y = 48*k; y < S - 48*k; y += PH) {
        const pg = g.createLinearGradient(0, y, 0, y + PH);
        pg.addColorStop(0, 'rgba(255,225,180,0.10)'); pg.addColorStop(1, 'rgba(30,15,5,0.16)');
        g.fillStyle = pg; g.fillRect(48*k, y, S - 96*k, PH - 3*k);
        g.lineWidth = 1.3*k;
        for (let j = 0; j < 26; j++) {
          const gy = y + r()*(PH - 4*k);
          g.strokeStyle = r() > 0.4 ? 'rgba(50,26,8,0.20)' : 'rgba(255,220,170,0.14)';
          g.beginPath(); g.moveTo(48*k, gy);
          for (let x = 48*k; x < S - 48*k; x += 64*k) g.lineTo(x, gy + Math.sin(x*0.01 + j)*3*k);
          g.stroke();
        }
        if (r() > 0.4) {
          const kx = 100*k + r()*(S - 200*k), ky = y + PH*0.5;
          g.strokeStyle = 'rgba(50,26,8,0.28)';
          for (let q = 4; q > 0; q--) { g.beginPath(); g.ellipse(kx, ky, q*7*k, q*3.5*k, 0, 0, Math.PI*2); g.stroke(); }
        }
        g.fillStyle = 'rgba(20,10,3,0.45)'; g.fillRect(48*k, y + PH - 3*k, S - 96*k, 3*k);
      }
      addNoise(g, S, seed, 12);
      g.strokeStyle = 'rgba(52,30,12,0.85)'; g.lineWidth = 46*k; g.strokeRect(24*k, 24*k, S - 48*k, S - 48*k);
      g.lineWidth = 30*k; g.beginPath(); g.moveTo(50*k, 50*k); g.lineTo(S - 50*k, S - 50*k); g.moveTo(S - 50*k, 50*k); g.lineTo(50*k, S - 50*k); g.stroke();
      g.strokeStyle = 'rgba(255,220,170,0.12)'; g.lineWidth = 3*k; g.strokeRect(6*k, 6*k, S - 12*k, S - 12*k);
      const B = 96*k;
      for (const [cx, cy] of [[0,0],[S-B,0],[0,S-B],[S-B,S-B]]) {
        const sg = g.createLinearGradient(cx, cy, cx + B, cy + B);
        sg.addColorStop(0, '#4b5563'); sg.addColorStop(0.5, '#2b323c'); sg.addColorStop(1, '#3a4350');
        g.fillStyle = sg; g.fillRect(cx, cy, B, B);
        g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 3*k; g.strokeRect(cx, cy, B, B);
        for (const [ox, oy] of [[24,24],[72,24],[24,72],[72,72]]) {
          g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.arc(cx + ox*k + 1.5*k, cy + oy*k + 1.5*k, 6*k, 0, Math.PI*2); g.fill();
          g.fillStyle = 'rgba(210,215,225,0.75)'; g.beginPath(); g.arc(cx + ox*k, cy + oy*k, 5.5*k, 0, Math.PI*2); g.fill();
        }
      }
      g.fillStyle = 'rgba(20,12,4,0.55)'; g.textAlign = 'center';
      g.font = '900 ' + Math.round(58*k) + 'px system-ui, Arial, sans-serif';
      g.fillText('MARK', S*0.5, S*0.5 - 6*k);
      g.font = '700 ' + Math.round(30*k) + 'px system-ui, Arial, sans-serif';
      g.fillText('ГРУЗ · 120 КГ', S*0.5, S*0.5 + 34*k);
      g.textAlign = 'left';
    } else if (kind === 'snow') {
      for (let i = 0; i < 90; i++) {
        const x = r()*S, y = r()*S, rx = (50 + r()*170)*k, ry = (18 + r()*60)*k;
        const rg = g.createRadialGradient(x, y, 2, x, y, rx);
        rg.addColorStop(0, r() > 0.35 ? 'rgba(255,255,255,0.30)' : 'rgba(120,165,220,0.18)');
        rg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, rx, ry, -0.2, 0, Math.PI*2); g.fill();
      }
      addNoise(g, S, seed, 14);
      for (let i = 0; i < 1500; i++) {
        g.fillStyle = 'rgba(255,255,255,0.55)';
        g.fillRect(r()*S, r()*S, (1.5 + r()*2)*k, (1.5 + r()*2)*k);
      }
      g.strokeStyle = 'rgba(120,160,210,0.16)'; g.lineWidth = 6*k;
      for (let i = 0; i < 5; i++) { g.beginPath(); let x = r()*S; g.moveTo(x, 0); for (let y = 0; y < S; y += 80*k) { x += (r()-0.5)*40*k; g.lineTo(x, y); } g.stroke(); }
    } else if (kind === 'tile' || kind === 'marble') {
      const T = S / 4;
      for (let y = 0; y < S; y += T) for (let x = 0; x < S; x += T) {
        const tg = g.createLinearGradient(x, y, x + T, y + T);
        tg.addColorStop(0, ((x + y) / T) % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.05)');
        tg.addColorStop(1, 'rgba(0,0,0,0.07)');
        g.fillStyle = tg; g.fillRect(x + 3*k, y + 3*k, T - 6*k, T - 6*k);
        g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(x + 3*k, y + 3*k, T - 6*k, 3*k);
        g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x, y, T, 3*k); g.fillRect(x, y, 3*k, T);
      }
      if (kind === 'marble') {
        for (let i = 0; i < 40; i++) {
          g.strokeStyle = r() > 0.5 ? 'rgba(255,255,255,0.20)' : 'rgba(70,80,100,0.16)';
          g.lineWidth = (0.8 + r()*2.2) * k;
          g.beginPath(); let px = r()*S, py = r()*S; g.moveTo(px, py);
          for (let q = 0; q < 8; q++) { px += (r()-0.5)*220*k; py += (r()-0.5)*220*k; g.quadraticCurveTo(px + (r()-0.5)*60*k, py + (r()-0.5)*60*k, px, py); }
          g.stroke();
        }
        const lg = g.createLinearGradient(0, 0, S, S);
        lg.addColorStop(0.35, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,0.10)'); lg.addColorStop(0.65, 'rgba(255,255,255,0)');
        g.fillStyle = lg; g.fillRect(0, 0, S, S);
      }
      addNoise(g, S, seed, 8);
    } else if (kind === 'canyon') {
      let y = 0;
      while (y < S) {
        const h = (18 + r()*46) * k;
        const bg = g.createLinearGradient(0, y, 0, y + h);
        bg.addColorStop(0, r() > 0.5 ? 'rgba(255,195,140,0.18)' : 'rgba(70,20,8,0.18)');
        bg.addColorStop(1, 'rgba(40,12,6,0.06)');
        g.fillStyle = bg; g.fillRect(0, y, S, h);
        g.fillStyle = 'rgba(40,10,4,0.22)'; g.fillRect(0, y + h - 2*k, S, 2*k);
        y += h;
      }
      addNoise(g, S, seed, 20);
      g.strokeStyle = 'rgba(40,10,4,0.25)'; g.lineWidth = 2*k;
      for (let i = 0; i < 10; i++) { let x = r()*S; g.beginPath(); g.moveTo(x, 0); for (let yy = 0; yy < S; yy += 60*k) { x += (r()-0.5)*30*k; g.lineTo(x, yy); } g.stroke(); }
    } else if (kind === 'glass') {
      g.fillStyle = c1; g.fillRect(0, 0, S, S);
      const lg = g.createLinearGradient(0, 0, S, S);
      lg.addColorStop(0, 'rgba(255,255,255,0.32)'); lg.addColorStop(0.28, 'rgba(180,235,255,0.08)');
      lg.addColorStop(0.52, 'rgba(255,255,255,0.24)'); lg.addColorStop(0.75, 'rgba(140,210,255,0.05)');
      lg.addColorStop(1, 'rgba(255,255,255,0.28)');
      g.fillStyle = lg; g.fillRect(0, 0, S, S);
      g.fillStyle = 'rgba(20,40,70,0.10)';
      for (let x = 0; x < S; x += 70*k) { const h = (80 + r()*260)*k; g.fillRect(x, S - h, 50*k, h); }
      g.strokeStyle = c3 || '#1e293b'; g.lineWidth = 22*k; g.strokeRect(11*k, 11*k, S - 22*k, S - 22*k);
      g.lineWidth = 14*k; g.beginPath(); g.moveTo(S/2, 0); g.lineTo(S/2, S); g.moveTo(0, S/2); g.lineTo(S, S/2); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 3*k; g.beginPath(); g.moveTo(S/2 + 10*k, 0); g.lineTo(S/2 + 10*k, S); g.stroke();
    }
    edgeAO(g, S);
    return c;
  }

  function addPerimeter(boxes, half, h, tex){
    const t = 1.6;
    boxes.push({ x: 0, y: h/2, z: -half - t/2, w: half*2 + t*2, h, d: t, tex, col: true });
    boxes.push({ x: 0, y: h/2, z:  half + t/2, w: half*2 + t*2, h, d: t, tex, col: true });
    boxes.push({ x: -half - t/2, y: h/2, z: 0, w: t, h, d: half*2, tex, col: true });
    boxes.push({ x:  half + t/2, y: h/2, z: 0, w: t, h, d: half*2, tex, col: true });
  }

  function B(x, y, z, w, h, d, tex, col = true){
    return { x, y: y + h/2, z, w, h, d, tex, col };
  }

  // Material specularity lookup
  const MAT_SPEC = {
    concrete: 0.14, asphalt: 0.22, sandstone: 0.10, stone: 0.16, paint: 0.28,
    metal: 0.65, container: 0.50, crate: 0.12, snow: 0.42,
    tile: 0.58, marble: 0.72, canyon: 0.10, glass: 0.90
  };

  const MAPS = [
    {
      id: 'warehouse', name: 'Склад', subtitle: 'Контейнеры, ящики и верхняя галерея', accent: '#ffb02e',
      night: false,
      skyTop: [0.12, 0.24, 0.48], skyHorizon: [0.64, 0.74, 0.86],
      fogColor: [0.52, 0.60, 0.70], fogDensity: 0.0058,
      sunDir: [0.55, 0.78, 0.30], sunColor: [1.0, 0.95, 0.85], ambient: [0.50, 0.54, 0.62],
      half: 28,
      texDefs: {
        floor:  ['concrete', '#727984', '#5b626d', '#3c424c', 11],
        wall:   ['concrete', '#858b94', '#69717c', '#404751', 12],
        accent: ['container', '#2678c5', '#174e87', '#ffd066', 13],
        accent2:['container', '#d44732', '#8e2c22', '#ffd066', 14],
        crate:  ['crate', '#a37846', '#825c31', '#4a3319', 15],
        metal:  ['metal', '#626d79', '#3c4651', '#f5b041', 16],
        safety: ['paint', '#f0b52d', '#d48d16', '#252a31', 17]
      },
      build() {
        const b = [];
        addPerimeter(b, 28, 7, 'wall');
        // Corrugated ceiling panels close the hangar and catch the warm service lighting.
        for (let i = 0; i < 8; i++) {
          const z = -24.5 + i * 7;
          b.push(B(0, 6.59, z, 56, 0.14, 7.0, 'metal', false));
        }
        // Yellow safety lines frame the central combat lane.
        for (const x of [-5.2, 5.2]) b.push(B(x, 0.025, 0, 0.16, 0.04, 46, 'safety', false));
        // Steel roof trusses and service lamps give the warehouse a readable industrial ceiling.
        for (let i = 0; i < 8; i++) {
          const z = -25 + i * 7;
          b.push(B(0, 6.44, z, 57.6, 0.22, 0.26, 'metal', false));
        }
        for (let i = 0; i < 8; i++) {
          const x = -25 + i * 7;
          b.push(B(x, 6.24, 0, 0.22, 0.42, 54.4, 'metal', false));
        }
        for (const x of [-14, 0, 14]) for (const z of [-15, 5, 20]) {
          const lamp = B(x, 5.98, z, 1.55, 0.10, 0.36, 'metal', false);
          lamp.lamp = true; b.push(lamp);
        }
        b.push(B(0, 0, 0, 4.2, 3.2, 10, 'accent'));
        b.push(B(-9, 0, -6, 3.6, 3.2, 8.5, 'accent2'));
        b.push(B(9, 0, 6, 3.6, 3.2, 8.5, 'accent2'));
        b.push(B(-12, 0, 9, 8.5, 3.2, 3.6, 'accent'));
        b.push(B(12, 0, -9, 8.5, 3.2, 3.6, 'accent'));
        b.push(B(-4.5, 0, -13, 2.6, 2.2, 2.6, 'crate'));
        b.push(B(4.5, 0, 13, 2.6, 2.2, 2.6, 'crate'));
        b.push(B(-18, 0, -14, 3.2, 2.4, 3.2, 'crate'));
        b.push(B(18, 0, 14, 3.2, 2.4, 3.2, 'crate'));
        b.push(B(0, 0, -18, 6, 1.8, 2.2, 'crate'));
        b.push(B(0, 0, 18, 6, 1.8, 2.2, 'crate'));
        b.push(B(-18, 0, 0, 1.2, 6, 1.2, 'metal'));
        b.push(B(18, 0, 0, 1.2, 6, 1.2, 'metal'));
        b.push(B(0, 5.2, -16, 36, 0.5, 2.2, 'metal', false));
        b.push(B(0, 5.2, 16, 36, 0.5, 2.2, 'metal', false));
        b.push(B(-16, 0, -21, 5, 2.4, 1.4, 'wall'));
        b.push(B(16, 0, 21, 5, 2.4, 1.4, 'wall'));
        // Service-room divider with a real, locally interactive steel door.
        b.push(B(-3.1, 0, 23, 3.8, 4.4, 0.6, 'wall'));
        b.push(B(3.1, 0, 23, 3.8, 4.4, 0.6, 'wall'));
        b.push(B(0, 2.2, 23, 2.4, 2.0, 0.6, 'wall'));
        const serviceDoor = B(0, 0, 23, 2.4, 2.2, 0.32, 'metal');
        serviceDoor.door = 'warehouse_service';
        b.push(serviceDoor);
        return b;
      }
    },
    {
      id: 'desert', name: 'Песчаный квартал', subtitle: 'Солнечный двор, арки и центральная аллея', accent: '#f5b85c',
      night: false,
      skyTop: [0.16, 0.46, 0.86], skyHorizon: [0.95, 0.85, 0.66],
      fogColor: [0.88, 0.78, 0.62], fogDensity: 0.0065,
      sunDir: [0.65, 0.70, 0.25], sunColor: [1.0, 0.94, 0.78], ambient: [0.46, 0.40, 0.34],
      half: 29,
      texDefs: {
        floor:  ['sandstone', '#ccaE7c', '#ba9762', '#8f7245', 21],
        wall:   ['sandstone', '#dcc092', '#c2a270', '#8e6e42', 22],
        accent: ['sandstone', '#bd7d4d', '#995f35', '#5c361a', 23],
        accent2:['metal', '#3d727c', '#2a525c', '#e6c28b', 24],
        crate:  ['crate', '#a87d48', '#866032', '#4d361b', 25],
        metal:  ['stone', '#a29076', '#85745c', '#594b39', 26]
      },
      build() {
        const b = [];
        addPerimeter(b, 29, 6.5, 'wall');
        b.push(B(-7, 0, -4, 6, 5.2, 6, 'wall'));
        b.push(B(7, 0, 4, 6, 5.2, 6, 'wall'));
        b.push(B(0, 3.8, -4, 8, 1.4, 2.2, 'accent', false));
        b.push(B(0, 3.8, 4, 8, 1.4, 2.2, 'accent', false));
        b.push(B(0, 0, 0, 2.6, 1.6, 2.6, 'crate'));
        b.push(B(-16, 0, -8, 5, 4.5, 8, 'wall'));
        b.push(B(16, 0, 8, 5, 4.5, 8, 'wall'));
        b.push(B(-15, 0, 12, 7, 3.4, 3.4, 'accent'));
        b.push(B(15, 0, -12, 7, 3.4, 3.4, 'accent'));
        b.push(B(0, 0, -17, 4.5, 7.5, 4.5, 'wall'));
        b.push(B(0, 0, 17, 4.5, 7.5, 4.5, 'wall'));
        b.push(B(-9, 0, -18, 5.5, 1.6, 1.2, 'metal'));
        b.push(B(9, 0, 18, 5.5, 1.6, 1.2, 'metal'));
        b.push(B(-20, 0, 2, 2.4, 2.2, 4.5, 'crate'));
        b.push(B(20, 0, -2, 2.4, 2.2, 4.5, 'crate'));
        return b;
      }
    },
    {
      id: 'castle', name: 'Старый замок', subtitle: 'Каменные стены, башни и внутренний двор', accent: '#9eb4d4',
      night: false,
      skyTop: [0.18, 0.26, 0.42], skyHorizon: [0.60, 0.66, 0.75],
      fogColor: [0.52, 0.58, 0.66], fogDensity: 0.0085,
      sunDir: [-0.45, 0.75, 0.45], sunColor: [0.94, 0.96, 1.0], ambient: [0.38, 0.41, 0.48],
      half: 28,
      texDefs: {
        floor:  ['stone', '#6a7078', '#555a63', '#3a3e45', 31],
        wall:   ['stone', '#828892', '#666c75', '#40454d', 32],
        accent: ['stone', '#545a65', '#40464f', '#282c33', 33],
        accent2:['crate', '#735031', '#563921', '#362212', 34],
        crate:  ['crate', '#7f5a39', '#614226', '#382514', 35],
        metal:  ['metal', '#3e4550', '#2c323b', '#8a94a6', 36]
      },
      build() {
        const b = [];
        addPerimeter(b, 28, 7.5, 'wall');
        for (const sx of [-19, 19]) for (const sz of [-19, 19]) b.push(B(sx, 0, sz, 5.5, 9, 5.5, 'accent'));
        b.push(B(0, 0, 0, 6.5, 2.0, 6.5, 'accent'));
        b.push(B(0, 2.0, 0, 2.4, 3.8, 2.4, 'wall'));
        b.push(B(-10, 0, 0, 2.2, 4.8, 11, 'wall'));
        b.push(B(10, 0, 0, 2.2, 4.8, 11, 'wall'));
        b.push(B(0, 0, -11, 10, 4.2, 2.2, 'wall'));
        b.push(B(0, 0, 11, 10, 4.2, 2.2, 'wall'));
        b.push(B(-16, 0, -6, 3.2, 2.2, 2.2, 'crate'));
        b.push(B(16, 0, 6, 3.2, 2.2, 2.2, 'crate'));
        b.push(B(-6, 0, -19, 4.5, 1.8, 1.6, 'crate'));
        b.push(B(6, 0, 19, 4.5, 1.8, 1.6, 'crate'));
        return b;
      }
    },
    {
      id: 'port', name: 'Ночной порт', subtitle: 'Причал, контейнеры и тёплые прожекторы', accent: '#38bdf8',
      night: true,
      skyTop: [0.02, 0.04, 0.12], skyHorizon: [0.09, 0.16, 0.30],
      fogColor: [0.07, 0.12, 0.22], fogDensity: 0.010,
      sunDir: [0.30, 0.85, -0.40], sunColor: [1.0, 0.80, 0.54], ambient: [0.24, 0.30, 0.42],
      half: 28,
      texDefs: {
        floor:  ['asphalt', '#303845', '#242a34', '#181c22', 41],
        wall:   ['metal', '#3e4b5b', '#2d3743', '#ff9d3b', 42],
        accent: ['container', '#1f76ad', '#15547d', '#ffd166', 43],
        accent2:['container', '#cc5f1e', '#964212', '#ffe394', 44],
        crate:  ['container', '#2f8258', '#215e3f', '#c7f9cc', 45],
        metal:  ['metal', '#505b6a', '#37404d', '#ffae42', 46]
      },
      build() {
        const b = [];
        addPerimeter(b, 28, 6.5, 'wall');
        b.push(B(-8, 0, -4, 3.6, 3.2, 9.5, 'accent'));
        b.push(B(-8, 3.2, -4, 3.6, 3.2, 9.5, 'accent2', false));
        b.push(B(8, 0, 4, 3.6, 3.2, 9.5, 'accent2'));
        b.push(B(8, 3.2, 4, 3.6, 3.2, 9.5, 'crate', false));
        b.push(B(0, 0, -13, 9.5, 3.2, 3.6, 'crate'));
        b.push(B(0, 0, 13, 9.5, 3.2, 3.6, 'accent'));
        b.push(B(-17, 0, 9, 3.6, 3.2, 8.5, 'accent2'));
        b.push(B(17, 0, -9, 3.6, 3.2, 8.5, 'crate'));
        b.push(B(-20, 0, -18, 1.8, 11, 1.8, 'metal'));
        b.push(B(20, 0, 18, 1.8, 11, 1.8, 'metal'));
        b.push(B(0, 9.5, 0, 46, 1.2, 1.6, 'metal', false));
        b.push(B(0, 0, 0, 4.0, 2.0, 4.0, 'metal'));
        return b;
      }
    },
    {
      id: 'factory', name: 'Промзона', subtitle: 'Стальные колонны, турбинный цех и трубы', accent: '#f97316',
      night: false,
      skyTop: [0.18, 0.16, 0.24], skyHorizon: [0.54, 0.40, 0.32],
      fogColor: [0.40, 0.34, 0.31], fogDensity: 0.0085,
      sunDir: [-0.6, 0.72, 0.35], sunColor: [1.0, 0.86, 0.68], ambient: [0.34, 0.32, 0.35],
      half: 28,
      texDefs: {
        floor:  ['concrete', '#4d5259', '#3c4147', '#292d32', 51],
        wall:   ['metal', '#60656c', '#494e55', '#f97316', 52],
        accent: ['metal', '#bc580b', '#8c3e06', '#fde047', 53],
        accent2:['metal', '#37465b', '#212d40', '#94a3b8', 54],
        crate:  ['crate', '#7e664d', '#614d39', '#3d3023', 55],
        metal:  ['metal', '#687990', '#4b5a6e', '#f59e0b', 56]
      },
      build() {
        const b = [];
        addPerimeter(b, 28, 8, 'wall');
        for (const x of [-14, 0, 14]) for (const z of [-12, 12]) b.push(B(x, 0, z, 2.2, 8, 2.2, 'accent2'));
        b.push(B(0, 0, 0, 8, 3.0, 4.5, 'accent'));
        b.push(B(-10, 0, 0, 4.5, 2.6, 6.5, 'metal'));
        b.push(B(10, 0, 0, 4.5, 2.6, 6.5, 'metal'));
        b.push(B(0, 6.2, -12, 48, 1.0, 1.0, 'accent', false));
        b.push(B(0, 6.2, 12, 48, 1.0, 1.0, 'accent', false));
        b.push(B(-19, 0, -16, 5, 3.4, 4, 'wall'));
        b.push(B(19, 0, 16, 5, 3.4, 4, 'wall'));
        b.push(B(7, 0, -18, 4.5, 2.0, 2.2, 'crate'));
        b.push(B(-7, 0, 18, 4.5, 2.0, 2.2, 'crate'));
        return b;
      }
    },
    {
      id: 'arctic', name: 'Снежная база', subtitle: 'Укреплённые бункеры и полярный радар', accent: '#7dd3fc',
      night: false,
      skyTop: [0.16, 0.48, 0.88], skyHorizon: [0.82, 0.92, 0.99],
      fogColor: [0.78, 0.88, 0.96], fogDensity: 0.007,
      sunDir: [0.50, 0.68, -0.50], sunColor: [0.98, 0.99, 1.0], ambient: [0.48, 0.54, 0.64],
      half: 29,
      texDefs: {
        floor:  ['snow', '#e2edf7', '#cadbec', '#9eb8d1', 61],
        wall:   ['concrete', '#909ead', '#738291', '#4a5563', 62],
        accent: ['metal', '#1f53de', '#1e3a8a', '#93c5fd', 63],
        accent2:['metal', '#e07d08', '#b45309', '#fde68a', 64],
        crate:  ['crate', '#69798f', '#4b596d', '#cbd5e1', 65],
        metal:  ['metal', '#4b596d', '#354052', '#e2e8f0', 66]
      },
      build() {
        const b = [];
        addPerimeter(b, 29, 6.5, 'wall');
        b.push(B(-12, 0, -10, 7, 3.8, 6, 'wall'));
        b.push(B(12, 0, 10, 7, 3.8, 6, 'wall'));
        b.push(B(-14, 0, 11, 6, 3.2, 5, 'accent'));
        b.push(B(14, 0, -11, 6, 3.2, 5, 'accent'));
        b.push(B(0, 0, 0, 4.4, 3.2, 4.4, 'metal'));
        b.push(B(0, 3.2, 0, 1.8, 6.5, 1.8, 'accent2', false));
        b.push(B(0, 9.2, 0, 5.2, 1.4, 1.2, 'accent', false));
        b.push(B(0, 0, -16, 8, 2.0, 2.2, 'crate'));
        b.push(B(0, 0, 16, 8, 2.0, 2.2, 'crate'));
        b.push(B(-20, 0, 0, 3.2, 2.2, 6, 'crate'));
        b.push(B(20, 0, 0, 3.2, 2.2, 6, 'crate'));
        return b;
      }
    },
    {
      id: 'metro', name: 'Станция метро', subtitle: 'Подземный зал, колоннада и вагоны поезда', accent: '#60a5fa',
      night: true,
      skyTop: [0.08, 0.11, 0.18], skyHorizon: [0.18, 0.22, 0.30],
      fogColor: [0.14, 0.18, 0.24], fogDensity: 0.010,
      sunDir: [0.10, 0.98, 0.10], sunColor: [0.96, 0.98, 1.0], ambient: [0.46, 0.49, 0.56],
      half: 28,
      texDefs: {
        floor:  ['marble', '#c0c6cf', '#a0a8b5', '#6b7280', 71],
        wall:   ['tile', '#d2dce8', '#9aa8bc', '#475569', 72],
        accent: ['metal', '#1f53de', '#1e3a8a', '#93c5fd', 73],
        accent2:['glass', '#38bdf8', '#0284c7', '#1e293b', 74],
        crate:  ['marble', '#dcd9d7', '#b0aaa6', '#57534e', 75],
        metal:  ['metal', '#4b596d', '#354052', '#e2e8f0', 76]
      },
      build() {
        const b = [];
        addPerimeter(b, 28, 6.8, 'wall');
        b.push(B(0, 6.6, 0, 58, 0.6, 58, 'metal', false));
        b.push(B(-10, 0, -21, 14, 3.6, 3.8, 'accent'));
        b.push(B(10, 0, -21, 14, 3.6, 3.8, 'accent'));
        b.push(B(-10, 0, 21, 14, 3.6, 3.8, 'accent'));
        b.push(B(10, 0, 21, 14, 3.6, 3.8, 'accent'));
        for (const x of [-18, -9, 0, 9, 18]) {
          b.push(B(x, 0, -7, 2.2, 6.6, 2.2, 'crate'));
          b.push(B(x, 0, 7, 2.2, 6.6, 2.2, 'crate'));
        }
        b.push(B(-4.5, 0, 0, 3.6, 2.6, 3.2, 'accent2'));
        b.push(B(4.5, 0, 0, 3.6, 2.6, 3.2, 'accent2'));
        b.push(B(-18, 0, 0, 4.5, 1.4, 1.6, 'metal'));
        b.push(B(18, 0, 0, 4.5, 1.4, 1.6, 'metal'));
        return b;
      }
    },
    {
      id: 'office', name: 'Бизнес-центр', subtitle: 'Стеклянный атриум, мрамор и переговорные', accent: '#34d399',
      night: false,
      skyTop: [0.24, 0.56, 0.92], skyHorizon: [0.86, 0.93, 0.99],
      fogColor: [0.82, 0.89, 0.95], fogDensity: 0.0055,
      sunDir: [0.40, 0.85, 0.35], sunColor: [1.0, 0.99, 0.96], ambient: [0.52, 0.54, 0.58],
      half: 27,
      texDefs: {
        floor:  ['marble', '#e6ecf4', '#cfd9e6', '#94a3b8', 81],
        wall:   ['tile', '#f4f7fb', '#cfd9e6', '#64748b', 82],
        accent: ['glass', '#38bdf8', '#0ea5e9', '#1e293b', 83],
        accent2:['metal', '#223045', '#111a2c', '#38bdf8', 84],
        crate:  ['crate', '#98704a', '#785636', '#45311d', 85],
        metal:  ['marble', '#cfd9e6', '#99a8bd', '#475569', 86]
      },
      build() {
        const b = [];
        addPerimeter(b, 27, 7, 'wall');
        b.push(B(-10, 0, -8, 8, 3.8, 1.0, 'accent'));
        b.push(B(-14, 0, -4, 1.0, 3.8, 7, 'accent'));
        b.push(B(10, 0, 8, 8, 3.8, 1.0, 'accent'));
        b.push(B(14, 0, 4, 1.0, 3.8, 7, 'accent'));
        b.push(B(0, 0, 0, 6, 1.5, 2.8, 'accent2'));
        for (const sx of [-9, 9]) for (const sz of [-15, 15]) b.push(B(sx, 0, sz, 2.0, 7, 2.0, 'metal'));
        b.push(B(-12, 0, 10, 6, 2.2, 1.2, 'crate'));
        b.push(B(12, 0, -10, 6, 2.2, 1.2, 'crate'));
        b.push(B(0, 0, -17, 7, 2.4, 1.4, 'accent2'));
        b.push(B(0, 0, 17, 7, 2.4, 1.4, 'accent2'));
        b.push(B(-20, 0, 0, 3, 2.2, 5, 'crate'));
        b.push(B(20, 0, 0, 3, 2.2, 5, 'crate'));
        return b;
      }
    },
    {
      id: 'rooftops', name: 'Крыши города', subtitle: 'Закатные небоскрёбы, блоки вентиляции и мосты', accent: '#f472b6',
      night: false,
      skyTop: [0.14, 0.10, 0.34], skyHorizon: [0.96, 0.48, 0.34],
      fogColor: [0.72, 0.42, 0.38], fogDensity: 0.0075,
      sunDir: [-0.75, 0.32, 0.55], sunColor: [1.0, 0.72, 0.48], ambient: [0.38, 0.30, 0.42],
      half: 27,
      texDefs: {
        floor:  ['concrete', '#505a68', '#3a4350', '#1f2937', 91],
        wall:   ['glass', '#38485e', '#1f2b3d', '#f472b6', 92],
        accent: ['metal', '#687990', '#4b5a6e', '#f59e0b', 93],
        accent2:['concrete', '#707885', '#4f5866', '#111827', 94],
        crate:  ['metal', '#99a8bd', '#687990', '#334155', 95],
        metal:  ['metal', '#223045', '#111a2c', '#fb7185', 96]
      },
      build() {
        const b = [];
        addPerimeter(b, 27, 2.2, 'accent2');
        b.push(B(-12, 0, -10, 7, 5.2, 6, 'wall'));
        b.push(B(12, 0, 10, 7, 5.2, 6, 'wall'));
        b.push(B(0, 0, -8, 5, 2.4, 3.2, 'crate'));
        b.push(B(0, 0, 8, 5, 2.4, 3.2, 'crate'));
        b.push(B(-14, 0, 9, 4.5, 2.2, 4.5, 'accent'));
        b.push(B(14, 0, -9, 4.5, 2.2, 4.5, 'accent'));
        b.push(B(0, 0, 0, 7, 1.3, 7, 'metal'));
        b.push(B(-22, 0, -22, 1.4, 12, 1.4, 'metal', false));
        b.push(B(22, 0, 22, 1.4, 12, 1.4, 'metal', false));
        b.push(B(-18, 0, 0, 2.4, 2.4, 6, 'accent2'));
        b.push(B(18, 0, 0, 2.4, 2.4, 6, 'accent2'));
        return b;
      }
    },
    {
      id: 'canyon', name: 'Красный каньон', subtitle: 'Скалы-месы, аванпосты и переправа через ущелье', accent: '#fb7185',
      night: false,
      skyTop: [0.18, 0.34, 0.68], skyHorizon: [0.94, 0.60, 0.42],
      fogColor: [0.84, 0.56, 0.40], fogDensity: 0.0075,
      sunDir: [0.70, 0.58, -0.40], sunColor: [1.0, 0.84, 0.62], ambient: [0.46, 0.34, 0.30],
      half: 29,
      texDefs: {
        floor:  ['canyon', '#be6c46', '#9e5232', '#6e341c', 101],
        wall:   ['canyon', '#ac5034', '#863922', '#542011', 102],
        accent: ['crate', '#7e5532', '#5d3c21', '#382311', 103],
        accent2:['metal', '#57606c', '#3d454f', '#fb923c', 104],
        crate:  ['crate', '#9a6b40', '#78502c', '#472e17', 105],
        metal:  ['canyon', '#c86d45', '#a04f2c', '#6b2e16', 106]
      },
      build() {
        const b = [];
        addPerimeter(b, 29, 8.5, 'wall');
        b.push(B(-10, 0, -6, 6.5, 6.5, 6.5, 'wall'));
        b.push(B(10, 0, 6, 6.5, 6.5, 6.5, 'wall'));
        b.push(B(-14, 0, 12, 7, 5.0, 5, 'metal'));
        b.push(B(14, 0, -12, 7, 5.0, 5, 'metal'));
        b.push(B(0, 0, 0, 5.5, 2.2, 5.5, 'accent2'));
        b.push(B(0, 4.4, 0, 20, 0.7, 3.0, 'accent', false));
        b.push(B(0, 0, -17, 7, 3.0, 3.2, 'accent'));
        b.push(B(0, 0, 17, 7, 3.0, 3.2, 'accent'));
        b.push(B(-19, 0, -10, 3.2, 2.2, 4.2, 'crate'));
        b.push(B(19, 0, 10, 3.2, 2.2, 4.2, 'crate'));
        b.push(B(-7, 0, 16, 4.2, 1.8, 2.0, 'crate'));
        b.push(B(7, 0, -16, 4.2, 1.8, 2.0, 'crate'));
        return b;
      }
    }
  ];

  const BY_ID = {};
  MAPS.forEach(m => { BY_ID[m.id] = m; });

  function drawPreview(map, canvas){
    const g = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const rgb = a => `rgb(${Math.round(a[0]*255)},${Math.round(a[1]*255)},${Math.round(a[2]*255)})`;
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, rgb(map.skyTop));
    grd.addColorStop(0.56, rgb(map.skyHorizon));
    grd.addColorStop(0.56, map.texDefs.floor[1]);
    grd.addColorStop(1, map.texDefs.floor[2]);
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);

    // Sun / moon glow
    const sx = w * 0.78, sy = h * 0.24;
    const sg = g.createRadialGradient(sx, sy, 2, sx, sy, 28);
    sg.addColorStop(0, map.night ? 'rgba(200,225,255,0.9)' : 'rgba(255,248,215,0.95)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sg; g.fillRect(sx - 28, sy - 28, 56, 56);

    const boxes = map.build().filter(b => b.w < map.half * 1.5 && b.d < map.half * 1.5);
    for (let i = 0; i < Math.min(boxes.length, 10); i++) {
      const bx = boxes[i];
      const px = w * 0.5 + (bx.x / map.half) * (w * 0.42);
      const py = h * 0.62 + (bx.z / map.half) * (h * 0.18);
      const bw = Math.max(12, Math.min(48, bx.w * 4.2));
      const bh = Math.max(14, Math.min(54, bx.h * 6.5));
      const td = map.texDefs[bx.tex] || map.texDefs.wall;
      g.fillStyle = 'rgba(0,0,0,0.22)';
      g.fillRect(px - bw/2 + 4, py - 2, bw, 5);
      g.fillStyle = td[1];
      g.fillRect(px - bw/2, py - bh, bw, bh);
      g.fillStyle = td[2];
      g.fillRect(px + bw*0.1, py - bh, bw*0.4, bh);
      g.strokeStyle = 'rgba(255,255,255,0.18)';
      g.lineWidth = 1;
      g.strokeRect(px - bw/2, py - bh, bw, bh);
    }
    g.fillStyle = map.accent;
    g.fillRect(0, h - 4, w, 4);
  }

  return { LIST: MAPS, BY_ID, MAT_SPEC, makeTexCanvas, drawPreview };
})();
