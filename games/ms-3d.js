'use strict';
window.MS3D = (function () {
  const T = window.THREE;
  if (!T) { console.error('Three.js not loaded'); return null; }

  let renderer = null;
  let worldScene = null, worldCam = null;
  let vmScene = null, vmCam = null;
  let envRT = null, envTex = null;
  let sunLight = null, hemiLight = null, rimLight = null, muzzleWorldLight = null;
  let vmKeyLight = null, vmRimLight = null, vmRimLight2 = null, vmFillLight = null, vmHemiLight = null, vmMuzzleLight = null;
  let skyMesh = null, skyUniforms = null;
  let mapGroup = null;
  let dynGroup = null;
  let vmRoot = null, vmWeaponGroup = null, vmBolt = null, vmFlash = null;
  let vmCurrentKey = '';

  const mapMatCache = new Map();
  const doorMeshes = new Map();
  const skinMatCache = new Map();
  const opPool = new Map(); // key -> operator rig
  let sharedMats = null;
  let sharedGeos = null;

  /* ================= PROCEDURAL TEXTURES ================= */
  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  function makeBrushedMetalBump() {
    const c = makeCanvas(256, 256), g = c.getContext('2d');
    g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const v = 112 + ((Math.sin(y * 1.7) * 14 + (y * 37 % 23)) | 0);
      g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      g.fillRect(0, y, 256, 1);
    }
    for (let i = 0; i < 600; i++) {
      const x = (i * 73) % 256, y = (i * 41) % 256, l = 12 + (i % 40);
      g.fillStyle = i % 2 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.09)';
      g.fillRect(x, y, l, 1);
    }
    const tx = new T.CanvasTexture(c);
    tx.wrapS = tx.wrapT = T.RepeatWrapping;
    return tx;
  }

  function makePolymerBump() {
    const c = makeCanvas(128, 128), g = c.getContext('2d');
    g.fillStyle = '#787878'; g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 3) {
      for (let x = 0; x < 128; x += 3) {
        const v = 90 + ((x * 13 + y * 29) % 75);
        g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
        g.fillRect(x, y, 2, 2);
      }
    }
    const tx = new T.CanvasTexture(c);
    tx.wrapS = tx.wrapT = T.RepeatWrapping;
    tx.repeat.set(4, 4);
    return tx;
  }

  function makeWoodTextures() {
    const S = 768;
    const c = makeCanvas(S, 384), g = c.getContext('2d');
    const b = makeCanvas(S, 384), bg = b.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 384);
    grad.addColorStop(0, '#8b6040');
    grad.addColorStop(0.48, '#725032');
    grad.addColorStop(1, '#4c301e');
    g.fillStyle = grad; g.fillRect(0, 0, S, 384);
    bg.fillStyle = '#808080'; bg.fillRect(0, 0, S, 384);
    for (let y = 0; y < 384; y++) {
      const wave = Math.sin(y * 0.11) * 12 + Math.cos(y * 0.037) * 18;
      const grain = Math.sin((y + wave) * 0.31) + Math.sin((y + wave) * 0.071) * 0.55;
      const dark = (grain + 1.55) / 3.1;
      const alpha = 0.08 + dark * 0.16;
      g.fillStyle = dark > 0.55 ? 'rgba(31,16,8,' + alpha.toFixed(3) + ')' : 'rgba(225,166,102,' + alpha.toFixed(3) + ')';
      g.fillRect(0, y, S, 1);
      const bv = Math.round(102 + dark * 52);
      bg.fillStyle = 'rgb(' + bv + ',' + bv + ',' + bv + ')'; bg.fillRect(0, y, S, 1);
    }
    // Long wavy pores and subtle scratches follow the grain instead of repeating as straight stripes.
    for (let i = 0; i < 94; i++) {
      const y0 = (i * 47 + (i % 7) * 13) % 384;
      const amp = 1.4 + (i % 5) * 0.8, freq = 0.018 + (i % 4) * 0.004;
      g.strokeStyle = i % 3 ? 'rgba(35,18,9,0.20)' : 'rgba(224,169,108,0.16)';
      g.lineWidth = i % 6 === 0 ? 1.7 : 0.8;
      g.beginPath();
      for (let x = 0; x <= S; x += 12) {
        const y = y0 + Math.sin(x * freq + i) * amp + Math.sin(x * 0.006 + i * 0.7) * 2.4;
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
      bg.strokeStyle = i % 3 ? '#666666' : '#a0a0a0'; bg.lineWidth = i % 6 === 0 ? 2 : 1;
      bg.beginPath();
      for (let x = 0; x <= S; x += 12) {
        const y = y0 + Math.sin(x * freq + i) * amp + Math.sin(x * 0.006 + i * 0.7) * 2.4;
        x ? bg.lineTo(x, y) : bg.moveTo(x, y);
      }
      bg.stroke();
    }
    // A few understated knots and worn edges make wooden grips read as shaped wood.
    for (const [x, y, rx, ry] of [[164, 104, 36, 10], [510, 276, 28, 8], [642, 78, 22, 7]]) {
      for (let ring = 0; ring < 4; ring++) {
        g.strokeStyle = ring % 2 ? 'rgba(36,18,8,0.30)' : 'rgba(205,145,83,0.22)';
        g.lineWidth = 1.2;
        g.beginPath(); g.ellipse(x, y, rx - ring * 5, ry - ring * 1.4, -0.06, 0, Math.PI * 2); g.stroke();
        bg.strokeStyle = ring % 2 ? '#5f5f5f' : '#999999'; bg.lineWidth = 1.3;
        bg.beginPath(); bg.ellipse(x, y, rx - ring * 5, ry - ring * 1.4, -0.06, 0, Math.PI * 2); bg.stroke();
      }
    }
    for (let i = 0; i < 520; i++) {
      const x = (i * 137) % S, y = (i * 73) % 384, l = 4 + (i % 23);
      g.strokeStyle = i % 2 ? 'rgba(25,14,8,0.13)' : 'rgba(245,205,155,0.10)';
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + Math.sin(i) * 0.8); g.stroke();
    }
    const map = new T.CanvasTexture(c);
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.encoding = T.sRGBEncoding;
    map.anisotropy = Math.min(8, renderer ? renderer.capabilities.getMaxAnisotropy() : 4);
    const bump = new T.CanvasTexture(b);
    bump.wrapS = bump.wrapT = T.RepeatWrapping;
    bump.anisotropy = map.anisotropy;
    return { map, bump };
  }

  function makePbrFromDiffuseCanvas(srcCanvas, kind) {
    // Keep normal and roughness maps compact so material variants stay responsive.
    const S = 512;
    const bc = makeCanvas(S, S), bg = bc.getContext('2d');
    bg.drawImage(srcCanvas, 0, 0, S, S);
    const img = bg.getImageData(0, 0, S, S);
    const d = img.data;
    const rc = makeCanvas(S, S), rg = rc.getContext('2d');
    const rImg = rg.createImageData(S, S);
    const rd = rImg.data;
    const isMetal = /metal|corrug|steel|iron|tech|crate/i.test(kind || '');
    for (let i = 0; i < d.length; i += 4) {
      const lum = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114);
      const bv = Math.max(0, Math.min(255, Math.round((lum - 128) * 1.45 + 128)));
      d[i] = d[i + 1] = d[i + 2] = bv; d[i + 3] = 255;
      const rv = isMetal
        ? Math.max(55, Math.min(210, Math.round(170 - lum * 0.42)))
        : Math.max(120, Math.min(245, Math.round(235 - lum * 0.35)));
      rd[i] = rd[i + 1] = rd[i + 2] = rv; rd[i + 3] = 255;
    }
    bg.putImageData(img, 0, 0);
    rg.putImageData(rImg, 0, 0);
    const maxA = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;
    const map = new T.CanvasTexture(srcCanvas);
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.encoding = T.sRGBEncoding;
    map.anisotropy = maxA;
    const bumpMap = new T.CanvasTexture(bc);
    bumpMap.wrapS = bumpMap.wrapT = T.RepeatWrapping;
    bumpMap.anisotropy = maxA;
    const roughnessMap = new T.CanvasTexture(rc);
    roughnessMap.wrapS = roughnessMap.wrapT = T.RepeatWrapping;
    roughnessMap.anisotropy = maxA;
    return { map, bumpMap, roughnessMap };
  }

  function makeSkinMaterial(sk) {
    if (!sk || !sk.c1) return null;
    const key = [sk.c1, sk.c2, sk.c3, sk.pat || 'grad'].join('|');
    if (skinMatCache.has(key)) return skinMatCache.get(key);
    const S = 512, c = makeCanvas(S, S), g = c.getContext('2d');
    const c1 = sk.c1 || '#38bdf8', c2 = sk.c2 || c1, c3 = sk.c3 || '#111827', pat = sk.pat || 'grad';
    const gr = g.createLinearGradient(0, 0, S, S);
    gr.addColorStop(0, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, c3);
    g.fillStyle = gr; g.fillRect(0, 0, S, S);

    if (pat === 'stripes') {
      g.fillStyle = c2;
      for (let i = -S; i < S * 2; i += 44) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 20, 0); g.lineTo(i - 120, S); g.lineTo(i - 140, S); g.closePath(); g.fill();
      }
    } else if (pat === 'camo') {
      for (let i = 0; i < 42; i++) {
        g.fillStyle = i % 2 ? c2 : c3;
        g.beginPath();
        g.ellipse((i * 137) % S, (i * 89) % S, 42 + (i % 45), 22 + (i % 28), (i % 6) * 0.5, 0, Math.PI * 2);
        g.fill();
      }
    } else if (pat === 'hex') {
      g.strokeStyle = c2; g.lineWidth = 3;
      const r = 24;
      for (let y = 0; y < S + r; y += r * 1.5) {
        for (let x = 0; x < S + r; x += r * 1.73) {
          const ox = ((Math.round(y / (r * 1.5)) % 2) ? r * 0.86 : 0);
          g.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = k * Math.PI / 3 + Math.PI / 6;
            const px = x + ox + Math.cos(a) * r, py = y + Math.sin(a) * r;
            if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
          }
          g.closePath(); g.stroke();
        }
      }
    } else if (pat === 'flame') {
      for (let i = 0; i < 16; i++) {
        const x = i * (S / 12);
        const fg = g.createLinearGradient(x, S, x, 0);
        fg.addColorStop(0, c3); fg.addColorStop(0.5, c1); fg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = fg;
        g.beginPath(); g.moveTo(x - 36, S); g.quadraticCurveTo(x + 28, S * 0.55, x, S * 0.12 + (i % 3) * 40);
        g.quadraticCurveTo(x - 18, S * 0.58, x + 36, S); g.fill();
      }
    } else if (pat === 'neon' || pat === 'waves') {
      g.strokeStyle = c2; g.lineWidth = pat === 'neon' ? 5 : 9;
      for (let y = 24; y < S; y += 38) {
        g.beginPath();
        for (let x = 0; x <= S; x += 16) {
          const py = y + Math.sin(x * 0.03 + y * 0.05) * 16;
          if (x === 0) g.moveTo(x, py); else g.lineTo(x, py);
        }
        g.stroke();
      }
    } else if (pat === 'fade') {
      const fg = g.createLinearGradient(0, 0, S, 0);
      fg.addColorStop(0, c1); fg.addColorStop(0.5, c2); fg.addColorStop(1, c3);
      g.fillStyle = fg; g.fillRect(0, 0, S, S);
    } else if (pat === 'scales' || pat === 'dots') {
      g.fillStyle = c2;
      for (let y = 16; y < S; y += 32) {
        for (let x = 16; x < S; x += 32) {
          g.beginPath(); g.arc(x + ((y / 32) % 2) * 16, y, pat === 'scales' ? 13 : 7, 0, Math.PI * 2); g.fill();
        }
      }
    }
    // Subtle metallic sheen overlay
    const sh = g.createLinearGradient(0, 0, 0, S);
    sh.addColorStop(0, 'rgba(255,255,255,0.16)');
    sh.addColorStop(0.5, 'rgba(255,255,255,0.0)');
    sh.addColorStop(1, 'rgba(0,0,0,0.22)');
    g.fillStyle = sh; g.fillRect(0, 0, S, S);

    const tx = new T.CanvasTexture(c);
    tx.wrapS = tx.wrapT = T.RepeatWrapping;
    tx.encoding = T.sRGBEncoding;
    const mat = new T.MeshStandardMaterial({
      map: tx,
      bumpMap: sharedMats.metalBump,
      bumpScale: 0.0025,
      metalness: pat === 'fade' || pat === 'neon' ? 0.72 : 0.48,
      roughness: pat === 'fade' ? 0.22 : 0.34
    });
    skinMatCache.set(key, mat);
    return mat;
  }

  /* ================= ENVIRONMENT MAP ================= */
  function buildEnvMap() {
    const pmrem = new T.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const es = new T.Scene();
    const sky = new T.Mesh(
      new T.SphereGeometry(20, 24, 16),
      new T.MeshBasicMaterial({ color: 0x3b4d6e, side: T.BackSide })
    );
    es.add(sky);
    // Warm overhead softbox + cool fill panels + ground bounce for realistic metal reflections
    const addPanel = (col, x, y, z, sx, sy, sz) => {
      const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), new T.MeshBasicMaterial({ color: col }));
      m.position.set(x, y, z); es.add(m);
    };
    addPanel(0xfff4df, 6, 10, 5, 10, 0.5, 10);
    addPanel(0x88ccff, -9, 6, -6, 8, 5, 0.5);
    addPanel(0xffd2a6, 9, 4, -8, 6, 4, 0.5);
    addPanel(0x1f2532, 0, -10, 0, 28, 0.5, 28);
    envRT = pmrem.fromScene(es, 0.04);
    envTex = envRT.texture;
    pmrem.dispose();
  }

  function initSharedMaterials() {
    const metalBump = makeBrushedMetalBump();
    const polyBump = makePolymerBump();
    const wood = makeWoodTextures();
    sharedMats = {
      metalBump, polyBump,
      gunmetal: new T.MeshStandardMaterial({ color: 0x2c323c, metalness: 0.84, roughness: 0.28, bumpMap: metalBump, bumpScale: 0.002 }),
      darkSteel: new T.MeshStandardMaterial({ color: 0x1b2028, metalness: 0.88, roughness: 0.23, bumpMap: metalBump, bumpScale: 0.0018 }),
      chrome: new T.MeshStandardMaterial({ color: 0xd5dde8, metalness: 0.96, roughness: 0.14 }),
      brass: new T.MeshStandardMaterial({ color: 0xdcb34a, metalness: 0.92, roughness: 0.22 }),
      polymer: new T.MeshStandardMaterial({ color: 0x181c24, metalness: 0.12, roughness: 0.74, envMapIntensity: 0.35, bumpMap: polyBump, bumpScale: 0.003 }),
      tanPoly: new T.MeshStandardMaterial({ color: 0xb09064, metalness: 0.10, roughness: 0.62, envMapIntensity: 0.35, bumpMap: polyBump, bumpScale: 0.0025 }),
      olivePoly: new T.MeshStandardMaterial({ color: 0x364630, metalness: 0.10, roughness: 0.64, envMapIntensity: 0.35, bumpMap: polyBump, bumpScale: 0.0025 }),
      wood: new T.MeshStandardMaterial({ map: wood.map, bumpMap: wood.bump, bumpScale: 0.0045, metalness: 0.04, roughness: 0.52, envMapIntensity: 0.45 }),
      opticGlass: new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0b3a54, emissiveIntensity: 0.65, metalness: 0.25, roughness: 0.05, transparent: true, opacity: 0.72 }),
      redDot: new T.MeshBasicMaterial({ color: 0xff2e44 }),
      tritium: new T.MeshBasicMaterial({ color: 0x3dff7a }),
      sleeve: new T.MeshStandardMaterial({ color: 0x141922, metalness: 0.02, roughness: 0.94, envMapIntensity: 0.15, bumpMap: polyBump, bumpScale: 0.003 }),
      glove: new T.MeshStandardMaterial({ color: 0x10141b, metalness: 0.06, roughness: 0.86, envMapIntensity: 0.20, bumpMap: polyBump, bumpScale: 0.004 }),
      glovePad: new T.MeshStandardMaterial({ color: 0x242b36, metalness: 0.25, roughness: 0.52, envMapIntensity: 0.40 }),
      skinHand: new T.MeshStandardMaterial({ color: 0xd9ad8b, metalness: 0.02, roughness: 0.68 }),
      clearMag: new T.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.15, roughness: 0.18, transparent: true, opacity: 0.48 }),
      flashMat: new T.MeshBasicMaterial({ color: 0xfff0a8, transparent: true, opacity: 0.92, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false }),
      tracerMat: new T.MeshBasicMaterial({ color: 0xffe985, transparent: true, opacity: 0.92 }),
      sparkMat: new T.MeshBasicMaterial({ color: 0xffb347 }),
      bloodSparkMat: new T.MeshBasicMaterial({ color: 0xff4040 }),
      decalMat: new T.MeshBasicMaterial({ color: 0x0a0b0e, transparent: true, opacity: 0.72, depthWrite: false }),
      wallTrim: new T.MeshStandardMaterial({ color: 0x46505a, metalness: 0.34, roughness: 0.52, bumpMap: metalBump, bumpScale: 0.0016 }),
      doorHandle: new T.MeshStandardMaterial({ color: 0xc4ced8, metalness: 0.88, roughness: 0.22, bumpMap: metalBump, bumpScale: 0.001 }),
      lamp: new T.MeshStandardMaterial({ color: 0xffebc3, emissive: 0xffc66d, emissiveIntensity: 1.8, roughness: 0.3 }),
      smokeMat: new T.MeshStandardMaterial({ color: 0xdbe3ec, roughness: 0.95, metalness: 0.0, transparent: true, opacity: 0.86 }),
      fireMat: new T.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.82, blending: T.AdditiveBlending, depthWrite: false }),
      fireCoreMat: new T.MeshBasicMaterial({ color: 0xffe57f, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false })
    };
    sharedGeos = {
      box: new T.BoxGeometry(1, 1, 1),
      cyl: new T.CylinderGeometry(1, 1, 1, 14),
      sph: new T.SphereGeometry(1, 14, 10)
    };
  }

  /* ================= INIT ================= */
  function init(canvas) {
    if (renderer) return true;
    renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.autoClear = false;

    buildEnvMap();
    initSharedMaterials();
    initHandMaterials();

    // World Scene
    worldScene = new T.Scene();
    worldScene.environment = envTex;
    worldCam = new T.PerspectiveCamera(72, 16 / 9, 0.08, 260);
    worldCam.rotation.order = 'YXZ';

    hemiLight = new T.HemisphereLight(0xd8e8ff, 0x4a4035, 0.75);
    worldScene.add(hemiLight);

    sunLight = new T.DirectionalLight(0xfff5e4, 1.35);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 140;
    const sc = 46;
    sunLight.shadow.camera.left = -sc;
    sunLight.shadow.camera.right = sc;
    sunLight.shadow.camera.top = sc;
    sunLight.shadow.camera.bottom = -sc;
    sunLight.shadow.bias = -0.0005;
    worldScene.add(sunLight);

    rimLight = new T.DirectionalLight(0x7cb8ff, 0.42);
    rimLight.position.set(-28, 18, -24);
    worldScene.add(rimLight);

    muzzleWorldLight = new T.PointLight(0xffb85c, 0, 12, 1.8);
    worldScene.add(muzzleWorldLight);

    // Sky Dome
    skyUniforms = {
      uTop: { value: new T.Color(0x1f4b8f) },
      uHor: { value: new T.Color(0x9fc4e8) },
      uSunDir: { value: new T.Vector3(0.5, 0.7, 0.4).normalize() },
      uSunCol: { value: new T.Color(0xfff2d6) },
      uNight: { value: 0.0 }
    };
    const skyMat = new T.ShaderMaterial({
      uniforms: skyUniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: [
        'varying vec3 vDir;',
        'void main(){',
        '  vDir = normalize(position);',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec3 vDir;',
        'uniform vec3 uTop, uHor, uSunDir, uSunCol;',
        'uniform float uNight;',
        'void main(){',
        '  vec3 d = normalize(vDir);',
        '  float h = clamp(d.y, 0.0, 1.0);',
        '  vec3 col = mix(uHor, uTop, pow(h, 0.52));',
        '  if (d.y < 0.0) col = mix(uHor, uHor * 0.45, clamp(-d.y * 3.0, 0.0, 1.0));',
        '  float sd = max(dot(d, normalize(uSunDir)), 0.0);',
        '  col += uSunCol * (pow(sd, 180.0) * 1.4 + pow(sd, 14.0) * 0.24);',
        '  if (uNight > 0.5 && d.y > 0.05) {',
        '    vec2 g = floor(d.xz / (d.y + 0.15) * 42.0);',
        '    float st = fract(sin(dot(g, vec2(127.1, 311.7))) * 43758.5453);',
        '    if (st > 0.992) col += vec3(0.85, 0.92, 1.0) * (st - 0.992) * 120.0;',
        '  }',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n')
    });
    skyMesh = new T.Mesh(new T.SphereGeometry(190, 32, 20), skyMat);
    worldScene.add(skyMesh);

    mapGroup = new T.Group();
    worldScene.add(mapGroup);

    dynGroup = new T.Group();
    worldScene.add(dynGroup);

    // Viewmodel Scene (dedicated lighting + depth clear)
    vmScene = new T.Scene();
    vmScene.environment = envTex;
    vmCam = new T.PerspectiveCamera(60, 16 / 9, 0.01, 15);
    vmHemiLight = new T.HemisphereLight(0xeef5ff, 0x3b3530, 0.85);
    vmScene.add(vmHemiLight);
    vmKeyLight = new T.DirectionalLight(0xfff4e0, 1.55);
    vmKeyLight.position.set(2.5, 3.2, 2.2);
    vmScene.add(vmKeyLight);
    vmRimLight = new T.DirectionalLight(0x9fd4ff, 1.35);
    vmRimLight.position.set(-2.4, 1.6, -2.2);
    vmScene.add(vmRimLight);
    vmRimLight2 = new T.DirectionalLight(0xffe0b0, 0.72);
    vmRimLight2.position.set(2.4, 0.6, -1.6);
    vmScene.add(vmRimLight2);
    vmFillLight = new T.DirectionalLight(0xf2f6ff, 0.42);
    vmFillLight.position.set(-0.4, -1.2, 2.4);
    vmScene.add(vmFillLight);
    vmMuzzleLight = new T.PointLight(0xffb84d, 0, 3.5, 2.0);
    vmMuzzleLight.position.set(0.18, -0.08, -0.95);
    vmScene.add(vmMuzzleLight);

    vmRoot = new T.Group();
    vmScene.add(vmRoot);

    return true;
  }

  function resize(w, h) {
    if (!renderer) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    const asp = w / Math.max(1, h);
    if (worldCam) { worldCam.aspect = asp; worldCam.updateProjectionMatrix(); }
    if (vmCam) { vmCam.aspect = asp; vmCam.updateProjectionMatrix(); }
  }

  /* ================= MAP BUILDER ================= */
  function getMapMatSet(map) {
    if (mapMatCache.has(map.id)) return mapMatCache.get(map.id);
    const out = {};
    for (const [k, def] of Object.entries(map.texDefs || {})) {
      const size = (k === 'floor' || k === 'wall') ? 1024 : 512;
      const canvas = window.MS_MAPS.makeTexCanvas(def[0], def[1], def[2], def[3], def[4], size);
      const spec = (window.MS_MAPS.MAT_SPEC && window.MS_MAPS.MAT_SPEC[def[0]]) || 0.25;
      const pbr = makePbrFromDiffuseCanvas(canvas, def[0] + '_' + k);
      const isMetal = /metal|corrug|steel|tech|rail|cont/i.test(def[0] + '_' + k) || spec >= 0.45;
      out[k] = {
        pbr,
        metalness: isMetal ? 0.52 : 0.06,
        roughness: isMetal ? 0.42 : Math.max(0.52, 0.92 - spec * 0.48),
        bumpScale: isMetal ? 0.028 : 0.045
      };
    }
    mapMatCache.set(map.id, out);
    return out;
  }

  function makeTiledMat(entry, repX, repY) {
    const map = entry.pbr.map.clone();
    map.needsUpdate = true;
    map.repeat.set(repX, repY);
    const bumpMap = entry.pbr.bumpMap.clone();
    bumpMap.needsUpdate = true;
    bumpMap.repeat.set(repX, repY);
    const roughnessMap = entry.pbr.roughnessMap.clone();
    roughnessMap.needsUpdate = true;
    roughnessMap.repeat.set(repX, repY);
    return new T.MeshStandardMaterial({
      map, bumpMap, bumpScale: entry.bumpScale,
      roughnessMap, metalness: entry.metalness, roughness: entry.roughness
    });
  }

  function loadMap(map, boxes) {
    if (!worldScene) return;
    while (mapGroup.children.length) {
      const ch = mapGroup.children.pop();
      ch.traverse(obj => {
        if (obj.geometry && obj.geometry !== sharedGeos.box) obj.geometry.dispose();
        if (obj.material && !Array.isArray(obj.material)) obj.material.dispose();
      });
    }
    doorMeshes.clear();

    // Atmosphere & lights
    const sd = new T.Vector3(map.sunDir[0], map.sunDir[1], map.sunDir[2]).normalize();
    skyUniforms.uTop.value.setRGB(map.skyTop[0], map.skyTop[1], map.skyTop[2]);
    skyUniforms.uHor.value.setRGB(map.skyHorizon[0], map.skyHorizon[1], map.skyHorizon[2]);
    skyUniforms.uSunDir.value.copy(sd);
    skyUniforms.uSunCol.value.setRGB(map.sunColor[0], map.sunColor[1], map.sunColor[2]);
    skyUniforms.uNight.value = map.night ? 1.0 : 0.0;

    sunLight.position.copy(sd).multiplyScalar(55);
    sunLight.color.setRGB(map.sunColor[0], map.sunColor[1], map.sunColor[2]);
    sunLight.intensity = map.night ? 0.85 : 1.42;
    hemiLight.color.setRGB(
      Math.min(1, map.ambient[0] * 1.35 + 0.15),
      Math.min(1, map.ambient[1] * 1.35 + 0.18),
      Math.min(1, map.ambient[2] * 1.45 + 0.22)
    );
    hemiLight.groundColor.setRGB(map.ambient[0] * 0.65, map.ambient[1] * 0.62, map.ambient[2] * 0.58);
    hemiLight.intensity = map.night ? 0.76 : 0.94;

    const fogCol = new T.Color(map.fogColor[0], map.fogColor[1], map.fogColor[2]);
    worldScene.fog = new T.FogExp2(fogCol.getHex(), (map.fogDensity || 0.008) * 0.85);

    const matSet = getMapMatSet(map);
    const flEntry = matSet.floor || Object.values(matSet)[0];
    const flGeo = new T.PlaneGeometry(map.half * 2 + 8, map.half * 2 + 8);
    const flMat = makeTiledMat(flEntry, map.half / 2.0, map.half / 2.0);
    const floor = new T.Mesh(flGeo, flMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    mapGroup.add(floor);

    const tileCache = new Map();
    const getBoxMat = (texKey, rx, ry) => {
      const k = texKey + ':' + rx.toFixed(1) + ':' + ry.toFixed(1);
      if (tileCache.has(k)) return tileCache.get(k);
      const entry = matSet[texKey] || matSet.wall || flEntry;
      const m = makeTiledMat(entry, rx, ry);
      tileCache.set(k, m);
      return m;
    };

    for (const b of boxes) {
      const rx = Math.max(1, Math.round((Math.max(b.w, b.d) / 3.2) * 2) / 2);
      const ry = Math.max(1, Math.round((b.h / 3.2) * 2) / 2);
      const boxMat = b.lamp ? sharedMats.lamp : getBoxMat(b.tex, rx, ry);
      if (b.door) {
        const frame = new T.Group();
        frame.position.set(b.x, b.y, b.z);
        for (const side of [-1, 1]) {
          const post = new T.Mesh(new T.BoxGeometry(0.105, b.h + 0.12, b.d + 0.10), sharedMats.wallTrim);
          post.position.x = side * (b.w / 2 + 0.025); frame.add(post);
        }
        const lintel = new T.Mesh(new T.BoxGeometry(b.w + 0.15, 0.11, b.d + 0.10), sharedMats.wallTrim);
        lintel.position.y = b.h / 2 + 0.015; frame.add(lintel); mapGroup.add(frame);
        const hinge = new T.Group();
        hinge.position.set(b.x - b.w / 2, b.y, b.z);
        const leaf = new T.Group(); leaf.position.x = b.w / 2;
        const panel = new T.Mesh(new T.BoxGeometry(b.w, b.h, b.d), boxMat);
        panel.castShadow = true; panel.receiveShadow = true; leaf.add(panel);
        for (const side of [-1, 1]) {
          const face = side * (b.d / 2 + 0.012);
          const inset = new T.Mesh(new T.BoxGeometry(b.w * 0.72, b.h * 0.72, 0.018), sharedMats.wallTrim);
          inset.position.set(0, 0.01, face); leaf.add(inset);
          const grip = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 0.13, 14), sharedMats.doorHandle);
          grip.position.set(b.w * 0.32, -0.025, side * (b.d / 2 + 0.035)); leaf.add(grip);
          for (const yy of [-0.082, 0.032]) {
            const foot = new T.Mesh(new T.SphereGeometry(0.012, 10, 8), sharedMats.doorHandle);
            foot.position.set(b.w * 0.32, yy, side * (b.d / 2 + 0.035)); leaf.add(foot);
          }
          const plate = new T.Mesh(new T.BoxGeometry(0.055, 0.19, 0.012), sharedMats.darkSteel);
          plate.position.set(b.w * 0.32, -0.02, side * (b.d / 2 + 0.022)); leaf.add(plate);
        }
        for (let i = 0; i < 3; i++) {
          const hingePin = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.20, 12), sharedMats.doorHandle);
          hingePin.position.set(-b.w / 2 - 0.012, -b.h * 0.32 + i * b.h * 0.32, 0); hinge.add(hingePin);
        }
        hinge.add(leaf); mapGroup.add(hinge); doorMeshes.set(b.door, hinge);
      } else {
        const mesh = new T.Mesh(new T.BoxGeometry(b.w, b.h, b.d), boxMat);
        mesh.position.set(b.x, b.y, b.z);
        mesh.castShadow = true; mesh.receiveShadow = true;
        mapGroup.add(mesh);
        if (b.lamp) {
          const glow = new T.PointLight(0xffd49a, 2.05, 19, 1.6);
          glow.position.set(b.x, b.y - 0.22, b.z); mapGroup.add(glow);
        }
      }

      // Long poured-concrete perimeter walls gain real expansion joints and steel reveal strips.
      if (b.tex === 'wall' && b.h >= 5 && Math.max(b.w, b.d) >= 12) {
        const alongX = b.w >= b.d, span = alongX ? b.w : b.d;
        for (const side of [-1, 1]) {
          const face = alongX
            ? new T.Vector3(b.x, b.y, b.z + side * (b.d / 2 + 0.012))
            : new T.Vector3(b.x + side * (b.w / 2 + 0.012), b.y, b.z);
          const count = Math.max(2, Math.floor(span / 5.2));
          for (let i = 1; i < count; i++) {
            const offset = -span / 2 + span * i / count;
            const seam = new T.Mesh(alongX ? new T.BoxGeometry(0.038, b.h - 0.12, 0.018) : new T.BoxGeometry(0.018, b.h - 0.12, 0.038), sharedMats.wallTrim);
            seam.position.copy(face);
            if (alongX) seam.position.x += offset; else seam.position.z += offset;
            mapGroup.add(seam);
          }
          for (const t of [0.24, 0.52, 0.80]) {
            const seamY = b.y - b.h / 2 + b.h * t;
            const seam = new T.Mesh(alongX ? new T.BoxGeometry(span - 0.08, 0.026, 0.018) : new T.BoxGeometry(0.018, 0.026, span - 0.08), sharedMats.wallTrim);
            seam.position.set(face.x, seamY, face.z); mapGroup.add(seam);
          }
          for (let i = 1; i < count; i++) {
            const offset = -span / 2 + span * i / count;
            for (const t of [0.24, 0.80]) {
              const bolt = new T.Mesh(new T.SphereGeometry(0.026, 10, 8), sharedMats.doorHandle);
              bolt.position.copy(face); bolt.position.y = b.y - b.h / 2 + b.h * t;
              if (alongX) bolt.position.x += offset; else bolt.position.z += offset;
              mapGroup.add(bolt);
            }
          }
        }
      }

      // Architectural top trim cap on medium/low cover boxes for extra crispness
      if (b.h >= 1.0 && b.h <= 4.2 && b.w < map.half && b.d < map.half) {
        const cap = new T.Mesh(
          new T.BoxGeometry(b.w + 0.06, 0.07, b.d + 0.06),
          sharedMats.darkSteel
        );
        cap.position.set(b.x, b.y + b.h / 2 + 0.02, b.z);
        cap.receiveShadow = true;
        mapGroup.add(cap);
      }
    }
  }

  function setDoorOpen(id, open) {
    const hinge = doorMeshes.get(id);
    if (!hinge) return;
    const from = hinge.rotation.y, to = open ? -Math.PI * 0.48 : 0;
    if (Math.abs(from - to) < 0.01) return;
    const token = (hinge.userData.animToken || 0) + 1;
    hinge.userData.animToken = token;
    const started = performance.now(), duration = 420;
    const frame = now => {
      if (hinge.userData.animToken !== token) return;
      const p = Math.min(1, (now - started) / duration), eased = 1 - Math.pow(1 - p, 3);
      hinge.rotation.y = from + (to - from) * eased;
      if (p < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* ================= 3D FIRST-PERSON WEAPON BUILDER ================= */
  function addPart(parent, geo, mat, x, y, z, rx, ry, rz) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    parent.add(m);
    return m;
  }

  function addCylZ(parent, rTop, rBot, len, mat, x, y, z, segs) {
    const m = new T.Mesh(new T.CylinderGeometry(rTop, rBot, len, segs || 18), mat);
    m.rotation.x = Math.PI / 2;
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }

  function addPicatinnyRail(parent, x, y, zStart, zEnd, teeth) {
    const len = Math.abs(zEnd - zStart);
    const zMid = (zStart + zEnd) * 0.5;
    addPart(parent, new T.BoxGeometry(0.024, 0.008, len), sharedMats.darkSteel, x, y, zMid);
    const n = teeth || Math.max(4, Math.floor(len / 0.018));
    const step = len / n;
    for (let i = 0; i < n; i++) {
      addPart(parent, new T.BoxGeometry(0.026, 0.006, step * 0.52), sharedMats.gunmetal, x, y + 0.005, zStart - (i + 0.5) * step);
    }
  }

  function addRedDotSight(parent, x, y, z) {
    addPart(parent, new T.BoxGeometry(0.030, 0.010, 0.062), sharedMats.darkSteel, x, y, z);
    addPart(parent, new T.BoxGeometry(0.004, 0.028, 0.044), sharedMats.darkSteel, x - 0.015, y + 0.017, z);
    addPart(parent, new T.BoxGeometry(0.004, 0.028, 0.044), sharedMats.darkSteel, x + 0.015, y + 0.017, z);
    addPart(parent, new T.BoxGeometry(0.034, 0.004, 0.044), sharedMats.darkSteel, x, y + 0.031, z);
    addPart(parent, new T.BoxGeometry(0.026, 0.024, 0.002), sharedMats.opticGlass, x, y + 0.018, z - 0.008);
    addPart(parent, new T.SphereGeometry(0.0024, 8, 8), sharedMats.redDot, x, y + 0.018, z - 0.006);
  }

  function addSniperScope(parent, x, y, z, big) {
    const r = big ? 0.020 : 0.016;
    const len = big ? 0.28 : 0.22;
    // Mount rings
    addPart(parent, new T.BoxGeometry(0.024, 0.028, 0.016), sharedMats.darkSteel, x, y - 0.018, z + len * 0.22);
    addPart(parent, new T.BoxGeometry(0.024, 0.028, 0.016), sharedMats.darkSteel, x, y - 0.018, z - len * 0.22);
    // Main tube
    addCylZ(parent, r, r, len, sharedMats.darkSteel, x, y, z, 20);
    // Front objective bell
    addCylZ(parent, r * 1.48, r * 1.1, 0.065, sharedMats.gunmetal, x, y, z - len * 0.5 - 0.025, 20);
    // Rear eyepiece bell
    addCylZ(parent, r * 1.1, r * 1.32, 0.055, sharedMats.gunmetal, x, y, z + len * 0.5 + 0.02, 20);
    // Elevation & windage turrets
    addPart(parent, new T.CylinderGeometry(0.009, 0.009, 0.022, 12), sharedMats.gunmetal, x, y + r + 0.007, z);
    addPart(parent, new T.CylinderGeometry(0.008, 0.008, 0.020, 12), sharedMats.gunmetal, x + r + 0.007, y, z, 0, 0, Math.PI / 2);
    // Reflective glass lenses
    addCylZ(parent, r * 1.32, r * 1.32, 0.004, sharedMats.opticGlass, x, y, z - len * 0.5 - 0.056, 18);
    addCylZ(parent, r * 1.15, r * 1.15, 0.004, sharedMats.opticGlass, x, y, z + len * 0.5 + 0.046, 18);
  }

  function canvasTex(c, srgb) {
    const tx = new T.CanvasTexture(c);
    tx.wrapS = tx.wrapT = T.RepeatWrapping;
    tx.anisotropy = 8;
    if (srgb) tx.encoding = T.sRGBEncoding;
    return tx;
  }

  function makeRipstopTextures() {
    const S = 512;
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    g.fillStyle = '#2c3426';
    g.fillRect(0, 0, S, S);
    const blobs = [
      ['#1b2218', 70, 80, 90, 54],
      ['#3a4332', 250, 60, 78, 46],
      ['#232830', 390, 180, 96, 62],
      ['#454c38', 140, 280, 84, 58],
      ['#1a1f1c', 330, 360, 110, 70],
      ['#343c2c', 40, 400, 72, 48],
      ['#2a3038', 460, 40, 64, 42],
      ['#3e4634', 200, 460, 88, 50]
    ];
    for (const b of blobs) {
      g.fillStyle = b[0];
      g.beginPath();
      g.ellipse(b[1], b[2], b[3], b[4], (b[1] % 7) * 0.2, 0, Math.PI * 2);
      g.fill();
    }
    // ripstop grid
    g.strokeStyle = 'rgba(168, 176, 146, 0.22)';
    g.lineWidth = 1.4;
    for (let i = 0; i <= S; i += 18) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, S); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(S, i); g.stroke();
    }
    g.strokeStyle = 'rgba(12, 14, 12, 0.28)';
    g.lineWidth = 1;
    for (let i = 9; i <= S; i += 18) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, S); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(S, i); g.stroke();
    }
    // fabric grain
    for (let i = 0; i < 4200; i++) {
      const v = 30 + Math.random() * 50;
      g.fillStyle = 'rgba(' + v + ',' + (v + 6) + ',' + (v - 4) + ',' + (0.08 + Math.random() * 0.12) + ')';
      g.fillRect(Math.random() * S, Math.random() * S, 1.4, 1.4);
    }
    const b = document.createElement('canvas');
    b.width = b.height = S;
    const bg = b.getContext('2d');
    bg.fillStyle = '#808080';
    bg.fillRect(0, 0, S, S);
    bg.strokeStyle = '#c8c8c8';
    bg.lineWidth = 2;
    for (let i = 0; i <= S; i += 18) {
      bg.beginPath(); bg.moveTo(i, 0); bg.lineTo(i, S); bg.stroke();
      bg.beginPath(); bg.moveTo(0, i); bg.lineTo(S, i); bg.stroke();
    }
    for (let i = 0; i < 3000; i++) {
      const v = 90 + Math.random() * 70;
      bg.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.35)';
      bg.fillRect(Math.random() * S, Math.random() * S, 1.6, 1.6);
    }
    const map = canvasTex(c, true);
    map.repeat.set(2.2, 2.2);
    const bump = canvasTex(b, false);
    bump.repeat.set(2.2, 2.2);
    return { map, bump };
  }

  function makeGloveTextures() {
    const S = 512;
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    const base = g.createLinearGradient(0, 0, S, S);
    base.addColorStop(0, '#29313b'); base.addColorStop(0.52, '#1a1e25'); base.addColorStop(1, '#11151b');
    g.fillStyle = base; g.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 7) {
      g.strokeStyle = y % 14 ? 'rgba(210,220,235,0.035)' : 'rgba(0,0,0,0.09)';
      g.lineWidth = 1; g.beginPath(); g.moveTo(0, y); g.lineTo(S, y + 10); g.stroke();
    }
    for (let x = 14; x < S; x += 28) {
      g.strokeStyle = 'rgba(220,225,235,0.025)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 7, S); g.stroke();
    }
    for (let i = 0; i < 1800; i++) {
      const v = 18 + Math.random() * 28;
      g.fillStyle = 'rgba(' + v + ',' + (v + 1) + ',' + (v + 3) + ',0.45)';
      g.beginPath();
      g.ellipse(Math.random() * S, Math.random() * S, 2 + Math.random() * 5, 1.2 + Math.random() * 3, Math.random() * 3, 0, Math.PI * 2);
      g.fill();
    }
    // stitched panel seams
    g.strokeStyle = 'rgba(92, 86, 74, 0.55)';
    g.lineWidth = 1.6;
    g.setLineDash([5, 4]);
    for (let y = 28; y < S; y += 64) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(S, y + 8); g.stroke();
    }
    for (let x = 36; x < S; x += 78) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 6, S); g.stroke();
    }
    g.setLineDash([]);
    const b = document.createElement('canvas');
    b.width = b.height = S;
    const bg = b.getContext('2d');
    bg.fillStyle = '#7a7a7a';
    bg.fillRect(0, 0, S, S);
    for (let i = 0; i < 2200; i++) {
      const v = 80 + Math.random() * 90;
      bg.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.4)';
      bg.beginPath();
      bg.ellipse(Math.random() * S, Math.random() * S, 2 + Math.random() * 4, 1 + Math.random() * 2.5, Math.random(), 0, Math.PI * 2);
      bg.fill();
    }
    bg.strokeStyle = '#d0d0d0';
    bg.lineWidth = 1.5;
    bg.setLineDash([5, 4]);
    for (let y = 28; y < S; y += 64) {
      bg.beginPath(); bg.moveTo(0, y); bg.lineTo(S, y + 8); bg.stroke();
    }
    bg.setLineDash([]);
    const map = canvasTex(c, true);
    map.repeat.set(2.4, 2.4);
    const bump = canvasTex(b, false);
    bump.repeat.set(2.4, 2.4);
    return { map, bump };
  }

  /* ================= CS2-STYLE GLOVE LOOKS ================= */
  let gloveLook = { cat: 'default', cols: ['#1a1c20', '#242b36', '#8d7b62'], pat: 'tactical', name: '', id: null };
  let gloveKey = 'default';
  const gloveTexTrash = [];

  function hexToInt(h) {
    const s = String(h || '#888888').replace('#', '');
    const f = s.length === 3 ? s.split('').map(c => c + c).join('') : s.padEnd(6, '8');
    return parseInt(f.slice(0, 6), 16) || 0x888888;
  }
  function shadeHex(hex, amt) {
    const n = hexToInt(hex);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  function disposeMatMaps(mat) {
    if (!mat) return;
    if (mat.map) { mat.map.dispose(); mat.map = null; }
    if (mat.bumpMap) { mat.bumpMap.dispose(); mat.bumpMap = null; }
  }
  function paintNoise(g, S, n, a) {
    for (let i = 0; i < n; i++) {
      const v = 40 + Math.random() * 80;
      g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + a + ')';
      g.fillRect(Math.random() * S, Math.random() * S, 1.4, 1.4);
    }
  }
  function makeGloveSkinTextures(look) {
    const S = 768;
    const c = makeCanvas(S, S), g = c.getContext('2d');
    const b = makeCanvas(S, S), bg = b.getContext('2d');
    const cols = look.cols || ['#1a1c20', '#242b36', '#8d7b62'];
    const cat = look.cat || 'default';
    const pat = look.pat || 'tactical';
    g.fillStyle = cols[0]; g.fillRect(0, 0, S, S);
    bg.fillStyle = '#808080'; bg.fillRect(0, 0, S, S);

    if (cat === 'sport' || pat === 'mesh') {
      const grd = g.createLinearGradient(0, 0, S, S);
      grd.addColorStop(0, cols[0]); grd.addColorStop(0.55, cols[1]); grd.addColorStop(1, shadeHex(cols[0], -0.25));
      g.fillStyle = grd; g.fillRect(0, 0, S, S);
      for (let y = 6; y < S; y += 9) {
        for (let x = 6; x < S; x += 9) {
          g.fillStyle = 'rgba(0,0,0,0.28)';
          g.beginPath(); g.arc(x + ((y / 9) % 2) * 4, y, 2.1, 0, Math.PI * 2); g.fill();
          bg.fillStyle = '#4a4a4a';
          bg.beginPath(); bg.arc(x + ((y / 9) % 2) * 4, y, 2.1, 0, Math.PI * 2); bg.fill();
        }
      }
      g.fillStyle = cols[2]; g.globalAlpha = 0.18; g.fillRect(0, 0, S, 48); g.globalAlpha = 1;
    } else if (cat === 'driver') {
      g.fillStyle = cols[0]; g.fillRect(0, 0, S, S);
      for (let i = 0; i < 2400; i++) {
        g.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
        g.beginPath(); g.ellipse(Math.random() * S, Math.random() * S, 3 + Math.random() * 7, 1.4 + Math.random() * 3, Math.random() * 3, 0, Math.PI * 2); g.fill();
      }
      if (pat === 'snake') {
        g.strokeStyle = cols[1]; g.lineWidth = 7;
        for (let k = 0; k < 9; k++) {
          g.beginPath();
          for (let x = 0; x <= S; x += 6) {
            const y = 28 + k * 54 + Math.sin(x * 0.045 + k) * 16;
            x ? g.lineTo(x, y) : g.moveTo(x, y);
          }
          g.stroke();
        }
        g.fillStyle = cols[2];
        for (let i = 0; i < 70; i++) { g.beginPath(); g.ellipse((i * 73) % S, (i * 41) % S, 9, 4.5, i, 0, Math.PI * 2); g.fill(); }
      } else if (pat === 'plaid') {
        g.globalAlpha = 0.55;
        g.fillStyle = cols[1]; for (let x = 0; x < S; x += 28) g.fillRect(x, 0, 8, S);
        g.fillStyle = cols[2]; for (let y = 0; y < S; y += 28) g.fillRect(0, y, S, 8);
        g.globalAlpha = 0.28; g.fillStyle = shadeHex(cols[0], 0.4);
        for (let x = 12; x < S; x += 28) g.fillRect(x, 0, 3, S);
        g.globalAlpha = 1;
      } else if (pat === 'leopard') {
        for (let i = 0; i < 90; i++) {
          const x = (i * 67) % S, y = (i * 97) % S;
          g.strokeStyle = cols[1]; g.lineWidth = 3;
          g.beginPath(); g.ellipse(x, y, 14, 9, i, 0, Math.PI * 2); g.stroke();
          g.fillStyle = cols[2]; g.beginPath(); g.ellipse(x, y, 6, 3.5, i, 0, Math.PI * 2); g.fill();
        }
      } else {
        g.strokeStyle = cols[1]; g.lineWidth = 2; g.globalAlpha = 0.45;
        for (let i = -S; i < S; i += 10) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + S, S); g.stroke(); }
        g.strokeStyle = cols[2];
        for (let i = -S; i < S; i += 10) { g.beginPath(); g.moveTo(i, S); g.lineTo(i + S, 0); g.stroke(); }
        g.globalAlpha = 1;
      }
    } else if (cat === 'hydra' && pat === 'spine') {
      const leather = g.createLinearGradient(0, 0, S, S);
      leather.addColorStop(0, shadeHex(cols[0], 0.12)); leather.addColorStop(0.55, cols[0]); leather.addColorStop(1, shadeHex(cols[2], -0.12));
      g.fillStyle = leather; g.fillRect(0, 0, S, S);
      const scalePath = (ctx, x, y, w, h) => {
        ctx.beginPath(); ctx.moveTo(x, y - h * 0.55);
        ctx.quadraticCurveTo(x + w * 0.55, y - h * 0.40, x + w * 0.48, y + h * 0.08);
        ctx.quadraticCurveTo(x + w * 0.34, y + h * 0.46, x, y + h * 0.58);
        ctx.quadraticCurveTo(x - w * 0.34, y + h * 0.46, x - w * 0.48, y + h * 0.08);
        ctx.quadraticCurveTo(x - w * 0.55, y - h * 0.40, x, y - h * 0.55); ctx.closePath();
      };
      const scaleW = 48, scaleH = 34;
      for (let row = -1; row < Math.ceil(S / scaleH) + 1; row++) {
        for (let col = -1; col < Math.ceil(S / scaleW) + 1; col++) {
          const x = col * scaleW + (row % 2 ? scaleW * 0.5 : 0), y = row * scaleH;
          const metal = g.createLinearGradient(x - 18, y - 16, x + 18, y + 18);
          metal.addColorStop(0, shadeHex(cols[1], 0.24)); metal.addColorStop(0.48, cols[1]); metal.addColorStop(1, shadeHex(cols[2], -0.14));
          scalePath(g, x, y, scaleW * 0.88, scaleH * 0.88);
          g.fillStyle = metal; g.strokeStyle = shadeHex(cols[2], -0.18); g.lineWidth = 2.2; g.fill(); g.stroke();
          g.save(); g.globalAlpha = 0.5; g.strokeStyle = shadeHex(cols[1], 0.34); g.lineWidth = 1.5;
          scalePath(g, x, y - 2, scaleW * 0.72, scaleH * 0.60); g.stroke(); g.restore();
          scalePath(bg, x, y, scaleW * 0.88, scaleH * 0.88); bg.fillStyle = '#b9b9b9'; bg.fill(); bg.strokeStyle = '#414141'; bg.lineWidth = 2; bg.stroke();
        }
      }
      g.strokeStyle = shadeHex(cols[1], 0.3); g.lineWidth = 5; g.globalAlpha = 0.7;
      for (let x = 14; x < S; x += 96) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 8, S); g.stroke(); }
      g.globalAlpha = 1;
    } else if (cat === 'hydra' || pat === 'tactical') {
      g.fillStyle = cols[0]; g.fillRect(0, 0, S, S);
      g.strokeStyle = shadeHex(cols[1], 0.1); g.lineWidth = 1.4;
      for (let i = 0; i <= S; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, S); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(S, i); g.stroke(); }
      g.fillStyle = cols[1]; g.globalAlpha = 0.22;
      for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse((i * 83) % S, (i * 47) % S, 40, 22, i, 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 1;
    } else if (cat === 'moto' || pat === 'carbon') {
      const cell = 12;
      for (let y = 0; y < S; y += cell) for (let x = 0; x < S; x += cell) {
        const odd = ((x / cell) + (y / cell)) % 2 === 0;
        g.fillStyle = odd ? cols[0] : shadeHex(cols[0], -0.25);
        g.fillRect(x, y, cell, cell);
        g.fillStyle = odd ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.18)';
        g.fillRect(x + 1, y + 1, cell - 2, 3);
      }
      g.fillStyle = cols[1]; g.globalAlpha = 0.35; g.fillRect(0, 210, S, 36); g.globalAlpha = 1;
      g.fillStyle = cols[2]; g.fillRect(0, 248, S, 10);
    } else {
      const base = makeGloveTextures();
      return base;
    }
    paintNoise(g, S, 2800, 0.10);
    paintNoise(bg, S, 2600, 0.28);
    const map = canvasTex(c, true); map.repeat.set(2.1, 2.1);
    const bump = canvasTex(b, false); bump.repeat.set(2.1, 2.1);
    gloveTexTrash.push(map, bump);
    return { map, bump };
  }

  function applyGloveLook(look) {
    if (!sharedMats) return;
    const next = look && look.cat ? look : { cat: 'default', cols: ['#1a1c20', '#242b36', '#8d7b62'], pat: 'tactical', name: '', id: null };
    gloveLook = next;
    const cols = next.cols || ['#1a1c20', '#242b36', '#8d7b62'];
    const cat = next.cat || 'default';
    disposeMatMaps(sharedMats.glove);
    disposeMatMaps(sharedMats.glovePad);
    const tex = cat === 'default' ? makeGloveTextures() : makeGloveSkinTextures(next);
    const leather = cat === 'driver';
    const mesh = cat === 'sport';
    sharedMats.glove = new T.MeshStandardMaterial({
      map: tex.map, bumpMap: tex.bump, bumpScale: leather ? 0.008 : mesh ? 0.005 : 0.006,
      color: 0xffffff, metalness: cat === 'moto' ? 0.22 : leather ? 0.12 : 0.08,
      roughness: leather ? 0.48 : mesh ? 0.72 : cat === 'moto' ? 0.42 : 0.62,
      envMapIntensity: leather ? 0.55 : 0.42
    });
    sharedMats.glovePad = new T.MeshStandardMaterial({
      map: cat === 'moto' ? tex.map : makeCarbonTexture(), bumpMap: tex.bump, bumpScale: 0.004,
      color: cat === 'sport' ? hexToInt(cols[1]) : cat === 'moto' ? hexToInt(cols[2]) : 0xffffff,
      metalness: cat === 'moto' ? 0.72 : 0.42, roughness: cat === 'moto' ? 0.22 : 0.32, envMapIntensity: 0.75
    });
    sharedMats.gloveInsert = new T.MeshStandardMaterial({
      color: hexToInt(cat === 'sport' ? cols[2] : cat === 'driver' ? cols[1] : '#8d7b62'),
      metalness: 0.04, roughness: 0.78, bumpMap: tex.bump, bumpScale: 0.004, envMapIntensity: 0.25
    });
    sharedMats.gloveAccent = new T.MeshStandardMaterial({
      map: tex.map, color: hexToInt(cols[1]), metalness: mesh ? 0.06 : 0.18, roughness: mesh ? 0.68 : 0.5, envMapIntensity: 0.4
    });
    sharedMats.gloveShell = new T.MeshStandardMaterial({
      color: hexToInt(cols[2] || cols[1]), metalness: 0.78, roughness: 0.2, envMapIntensity: 0.85
    });
    sharedMats.gloveMetal = new T.MeshStandardMaterial({
      color: cat === 'hydra' ? hexToInt(cols[1] || '#d4af55') : 0xc5ced8, metalness: 0.92, roughness: 0.22, envMapIntensity: 0.9
    });
    sharedMats.skinHand = new T.MeshStandardMaterial({ color: 0xd9ad8b, metalness: 0.02, roughness: 0.68 });
    if (sharedMats.cuff) {
      sharedMats.cuff.color.setHex(cat === 'sport' ? hexToInt(cols[1]) : cat === 'moto' ? hexToInt(cols[0]) : cat === 'driver' ? hexToInt(cols[0]) : 0xc8c4b4);
    }
  }

  function setGlove(def) {
    const key = def && def.cat ? (String(def.id) + '|' + def.cat + '|' + (def.s || def.name || '') + '|' + (def.pat || '')) : 'default';
    if (key === gloveKey) return;
    gloveKey = key;
    applyGloveLook(def && def.cat ? { cat: def.cat, cols: def.cols || def.col, pat: def.pat, name: def.name || def.s, id: def.id } : null);
    vmCurrentKey = '';
  }

  function makeCarbonTexture() {
    const S = 256;
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    g.fillStyle = '#14161a';
    g.fillRect(0, 0, S, S);
    const cell = 10;
    for (let y = 0; y < S; y += cell) {
      for (let x = 0; x < S; x += cell) {
        const odd = ((x / cell) + (y / cell)) % 2 === 0;
        g.fillStyle = odd ? '#2a2e34' : '#0e1013';
        g.fillRect(x + 1, y + 1, cell - 2, cell - 2);
        g.fillStyle = odd ? 'rgba(180,190,200,0.16)' : 'rgba(90,100,110,0.10)';
        g.fillRect(x + 2, y + 2, cell - 4, 2);
      }
    }
    const tx = canvasTex(c, true);
    tx.repeat.set(2, 2);
    return tx;
  }

  function makeWatchDial() {
    const S = 256;
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    g.fillStyle = '#0b0e12';
    g.fillRect(0, 0, S, S);
    g.strokeStyle = '#8d949c';
    g.lineWidth = 10;
    g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#1c2228';
    g.lineWidth = 6;
    g.beginPath(); g.arc(128, 128, 98, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const r0 = i % 3 === 0 ? 62 : 72;
      g.strokeStyle = '#7dff9a';
      g.lineWidth = i % 3 === 0 ? 7 : 4;
      g.beginPath();
      g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0);
      g.lineTo(128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88);
      g.stroke();
    }
    g.strokeStyle = '#d7ffe4';
    g.lineWidth = 5;
    g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 34, 128 - 28); g.stroke();
    g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 18, 128 - 46); g.stroke();
    g.fillStyle = '#9dffb4';
    g.beginPath(); g.arc(128, 128, 6, 0, Math.PI * 2); g.fill();
    const tx = new T.CanvasTexture(c);
    tx.encoding = T.sRGBEncoding;
    tx.anisotropy = 8;
    return tx;
  }

  function initHandMaterials() {
    const rip = makeRipstopTextures();
    const gl = makeGloveTextures();
    sharedMats.sleeve = new T.MeshStandardMaterial({
      map: rip.map, bumpMap: rip.bump, bumpScale: 0.012,
      color: 0xffffff, metalness: 0.02, roughness: 0.85, envMapIntensity: 0.28
    });
    sharedMats.cuff = new T.MeshStandardMaterial({
      map: rip.map, bumpMap: rip.bump, bumpScale: 0.008,
      color: 0xc8c4b4, metalness: 0.04, roughness: 0.78, envMapIntensity: 0.25
    });
    sharedMats.velcro = new T.MeshStandardMaterial({ color: 0x1a1d18, metalness: 0.05, roughness: 0.92 });
    sharedMats.stitch = new T.MeshStandardMaterial({ color: 0x6e6758, metalness: 0.02, roughness: 0.7 });
    applyGloveLook(null);
    sharedMats.watchStrap = new T.MeshStandardMaterial({ color: 0x0c0d10, metalness: 0.08, roughness: 0.7, bumpMap: gl.bump, bumpScale: 0.003 });
    sharedMats.watchBezel = new T.MeshStandardMaterial({ color: 0xb7bec6, metalness: 0.92, roughness: 0.22 });
    sharedMats.watchDial = new T.MeshStandardMaterial({
      map: makeWatchDial(), emissive: 0x1f6a38, emissiveIntensity: 0.35,
      metalness: 0.2, roughness: 0.28
    });
    sharedGeos.tacticalSleeve = makeTacticalSleeveGeometry();
  }

  // Hand local frame: the gripped object runs along local Z through the origin.
  // Fingers curl in the XY plane around that axis. side = 1 right hand, -1 left hand (mirrored on X).
  let HS = 1; // -1 builds a left hand (mirror on X)
  function hSphere(parent, mat, x, y, z, sx, sy, sz, seg) {
    x *= HS;
    const radial = Math.max(20, seg || 20);
    const m = new T.Mesh(new T.SphereGeometry(1, radial, Math.max(14, Math.floor(radial * 0.72))), mat);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    parent.add(m);
    return m;
  }

  function addCapsuleBetween(parent, ax, ay, az, bx, by, bz, radius, mat) {
    ax *= HS; bx *= HS;
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.hypot(dx, dy, dz) || 0.001;
    const geo = new T.CapsuleGeometry(radius, Math.max(0.002, len), 6, 18);
    const m = new T.Mesh(geo, mat);
    m.position.set((ax + bx) * 0.5, (ay + by) * 0.5, (az + bz) * 0.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(dx / len, dy / len, dz / len));
    parent.add(m);
    return m;
  }

  function addWatch(arm) {
    // arm local: forearm runs along +Z from wrist (z=0) toward elbow (+Z). Watch sits on back (+Y) of left wrist.
    const wg = new T.Group();
    wg.scale.setScalar(0.86);
    const strap = new T.Mesh(new T.CylinderGeometry(0.0365, 0.0370, 0.025, 22), sharedMats.watchStrap);
    strap.rotation.x = Math.PI / 2;
    strap.position.set(0, 0, 0.010);
    wg.add(strap);
    const strap2 = new T.Mesh(new T.BoxGeometry(0.022, 0.006, 0.025), sharedMats.watchStrap);
    strap2.position.set(0, 0.035, 0.010);
    wg.add(strap2);
    const caseM = new T.Mesh(new T.CylinderGeometry(0.020, 0.020, 0.009, 24), sharedMats.watchBezel);
    caseM.position.set(0, 0.037, 0.010);
    wg.add(caseM);
    const bezel = new T.Mesh(new T.TorusGeometry(0.0182, 0.0028, 8, 24), sharedMats.watchBezel);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(0, 0.0418, 0.010);
    wg.add(bezel);
    const dial = new T.Mesh(new T.CircleGeometry(0.0165, 24), sharedMats.watchDial);
    dial.rotation.x = -Math.PI / 2;
    dial.position.set(0, 0.0422, 0.010);
    wg.add(dial);
    const glass = new T.Mesh(new T.CircleGeometry(0.0165, 24), new T.MeshStandardMaterial({ color: 0x9fb8c8, metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.18 }));
    glass.rotation.x = -Math.PI / 2;
    glass.position.set(0, 0.0432, 0.010);
    wg.add(glass);
    const crown = new T.Mesh(new T.CylinderGeometry(0.0030, 0.0030, 0.007, 8), sharedMats.watchBezel);
    crown.rotation.z = Math.PI / 2;
    crown.position.set(0.022, 0.037, 0.010);
    wg.add(crown);
    arm.add(wg);
  }

  const tacticalSleeveProfile = [
    [0.045, 0.034, 0.037, 0.000, 0.000],
    [0.095, 0.036, 0.040, -0.001, 0.001],
    [0.200, 0.044, 0.048, -0.003, 0.001],
    [0.340, 0.052, 0.055, -0.008, 0.001],
    [0.490, 0.058, 0.060, -0.013, 0.000],
    [0.630, 0.054, 0.057, -0.017, -0.002],
    [0.775, 0.049, 0.053, -0.020, -0.003]
  ];

  function sleeveProfileAt(z) {
    const p = tacticalSleeveProfile;
    if (z <= p[0][0]) return { rx: p[0][1], ry: p[0][2], cx: p[0][3], cy: p[0][4] };
    if (z >= p[p.length - 1][0]) {
      const q = p[p.length - 1];
      return { rx: q[1], ry: q[2], cx: q[3], cy: q[4] };
    }
    let i = 0;
    while (i < p.length - 2 && z > p[i + 1][0]) i++;
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
    const t = (z - p1[0]) / (p2[0] - p1[0]);
    const catmull = (col) => 0.5 * (
      2 * p1[col] + (-p0[col] + p2[col]) * t +
      (2 * p0[col] - 5 * p1[col] + 4 * p2[col] - p3[col]) * t * t +
      (-p0[col] + 3 * p1[col] - 3 * p2[col] + p3[col]) * t * t * t
    );
    return { rx: catmull(1), ry: catmull(2), cx: catmull(3), cy: catmull(4) };
  }

  function makeTacticalSleeveGeometry() {
    const rings = 48, sides = 40, z0 = 0.045, z1 = 0.775;
    const positions = [], uvs = [], indices = [];
    for (let i = 0; i <= rings; i++) {
      const v = i / rings, z = z0 + (z1 - z0) * v, p = sleeveProfileAt(z);
      for (let j = 0; j <= sides; j++) {
        const u = j / sides, a = u * Math.PI * 2;
        const wristFold = 0.020 * Math.exp(-Math.pow((z - 0.105) / 0.040, 2)) * Math.cos(a * 2 + 0.5);
        const cuffFold = -0.015 * Math.exp(-Math.pow((z - 0.175) / 0.035, 2)) * Math.cos(a * 2 - 0.3);
        const elbowFold = 0.010 * Math.exp(-Math.pow((z - 0.645) / 0.060, 2)) * Math.sin(a * 3 + 0.4);
        const fold = 1 + wristFold + cuffFold + elbowFold;
        positions.push(p.cx + Math.cos(a) * p.rx * fold, p.cy + Math.sin(a) * p.ry * fold, z);
        uvs.push(u, v);
      }
    }
    for (let i = 0; i < rings; i++) {
      for (let j = 0; j < sides; j++) {
        const a = i * (sides + 1) + j, b = a + 1, d = a + sides + 1, c = d + 1;
        indices.push(a, b, c, a, c, d);
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  }

  function addSleeveSeams(arm) {
    const seamAngles = [0.72, Math.PI - 0.72];
    for (const angle of seamAngles) {
      const points = [];
      for (let i = 0; i <= 22; i++) {
        const z = 0.100 + (0.600 * i / 22), p = sleeveProfileAt(z);
        const x = Math.cos(angle) * p.rx, y = Math.sin(angle) * p.ry;
        const n = new T.Vector3(Math.cos(angle) / p.rx, Math.sin(angle) / p.ry, 0).normalize();
        points.push(new T.Vector3(p.cx + x + n.x * 0.0012, p.cy + y + n.y * 0.0012, z));
      }
      arm.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points), 32, 0.0011, 5, false), sharedMats.stitch));
    }
    for (const z of [0.105, 0.175, 0.645]) {
      const points = [];
      for (let i = 0; i < 48; i++) {
        const a = i / 48 * Math.PI * 2, p = sleeveProfileAt(z);
        const ripple = 0.001 * Math.sin(a * 3 + z * 18);
        points.push(new T.Vector3(p.cx + Math.cos(a) * (p.rx + ripple), p.cy + Math.sin(a) * (p.ry + ripple), z + 0.0015 * Math.sin(a * 2)));
      }
      arm.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points, true, 'centripetal'), 48, 0.0010, 5, true), sharedMats.stitch));
    }
  }

  function addForearm(g, side, watch, armRot, wrist) {
    const arm = new T.Group();
    arm.position.set(wrist[0] * HS, wrist[1], wrist[2]);
    arm.rotation.set(armRot[0], armRot[1] * HS, armRot[2] * HS);
    // Smooth glove-to-wrist bridge (no gap or pinch between palm heel and cuff)
    const wristBridge = new T.Mesh(new T.SphereGeometry(0.029, 24, 18), sharedMats.glove);
    wristBridge.scale.set(1.06, 0.90, 1.15);
    wristBridge.position.set(0, 0, -0.016);
    arm.add(wristBridge);
    const wristCuff = new T.Mesh(new T.CylinderGeometry(0.029, 0.033, 0.040, 20), sharedMats.glove);
    wristCuff.rotation.x = Math.PI / 2;
    wristCuff.scale.set(1.06, 1.0, 0.92);
    wristCuff.position.set(0, 0, -0.002);
    arm.add(wristCuff);
    const cat = gloveLook.cat;
    if (cat === 'sport') {
      const band = new T.Mesh(new T.CylinderGeometry(0.034, 0.036, 0.048, 22), sharedMats.gloveAccent);
      band.rotation.x = Math.PI / 2; band.scale.set(1.06, 1.0, 0.94); band.position.set(0, 0, 0.032); arm.add(band);
      const trim = new T.Mesh(new T.TorusGeometry(0.0354, 0.0032, 8, 22), sharedMats.gloveInsert);
      trim.scale.set(1.06, 0.94, 1.0); trim.position.set(0, 0, 0.010); arm.add(trim);
    } else if (cat === 'driver') {
      const cuff = new T.Mesh(new T.CylinderGeometry(0.033, 0.035, 0.042, 22), sharedMats.glove);
      cuff.rotation.x = Math.PI / 2; cuff.scale.set(1.06, 1.0, 0.94); cuff.position.set(0, 0, 0.030); arm.add(cuff);
      const strap = new T.Mesh(new T.BoxGeometry(0.046, 0.008, 0.018), sharedMats.gloveAccent);
      strap.position.set(0, 0.030, 0.030); arm.add(strap);
      const buckle = new T.Mesh(new T.BoxGeometry(0.010, 0.007, 0.014), sharedMats.gloveMetal);
      buckle.position.set(0.022 * HS, 0.033, 0.030); arm.add(buckle);
    } else if (cat === 'moto') {
      const cuff = new T.Mesh(new T.CylinderGeometry(0.038, 0.042, 0.070, 22), sharedMats.glovePad);
      cuff.rotation.x = Math.PI / 2; cuff.scale.set(1.08, 1.0, 0.96); cuff.position.set(0, 0, 0.040); arm.add(cuff);
      const plate = new T.Mesh(new T.BoxGeometry(0.028, 0.012, 0.050), sharedMats.gloveShell);
      plate.position.set(0, 0.036, 0.040); arm.add(plate);
    } else if (cat === 'hydra') {
      const cuff = new T.Mesh(new T.CylinderGeometry(0.033, 0.036, 0.036, 22), sharedMats.glove);
      cuff.rotation.x = Math.PI / 2; cuff.scale.set(1.06, 1.0, 0.94); cuff.position.set(0, 0, 0.028); arm.add(cuff);
      const stud = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.008, 10), sharedMats.gloveMetal);
      stud.rotation.x = Math.PI / 2; stud.position.set(0.028 * HS, 0.012, 0.028); arm.add(stud);
    } else {
      // Thickened velcro tactical cuff
      const cuff = new T.Mesh(new T.CylinderGeometry(0.035, 0.038, 0.056, 22), sharedMats.cuff);
      cuff.rotation.x = Math.PI / 2;
      cuff.scale.set(1.06, 1.0, 0.94);
      cuff.position.set(0, 0, 0.036);
      arm.add(cuff);
      const cuffEdge = new T.Mesh(new T.TorusGeometry(0.0358, 0.0026, 6, 22), sharedMats.velcro);
      cuffEdge.scale.set(1.06, 0.94, 1.0);
      cuffEdge.position.set(0, 0, 0.010);
      arm.add(cuffEdge);
      const strap = new T.Mesh(new T.BoxGeometry(0.020, 0.009, 0.044), sharedMats.velcro);
      strap.position.set(0.032 * HS, 0.012, 0.036);
      strap.rotation.z = 0.35 * HS;
      arm.add(strap);
      const buckle = new T.Mesh(new T.BoxGeometry(0.010, 0.007, 0.018), sharedMats.watchBezel);
      buckle.position.set(0.038 * HS, 0.017, 0.036);
      arm.add(buckle);
    }
    // Smooth, shaped ripstop sleeve follows the forearm from cuff to elbow.
    const sleeve = new T.Mesh(sharedGeos.tacticalSleeve, sharedMats.sleeve);
    sleeve.castShadow = true;
    sleeve.receiveShadow = true;
    arm.add(sleeve);
    addSleeveSeams(arm);
    if (watch && gloveLook.cat === 'default') addWatch(arm);
    g.add(arm);
    return arm;
  }

  // One finger: joints along a polyline, capsules between joints, joint bulges, knuckle guard, back pad.
  function addFingerChain(g, pts, radii, knuckle) {
    const cat = gloveLook.cat;
    const last = pts.length - 1;
    for (let i = 0; i < last; i++) {
      const a = pts[i], b = pts[i + 1];
      const mat = (cat === 'hydra' && i === last - 1) ? sharedMats.skinHand
        : (cat === 'sport' && i >= 1) ? sharedMats.gloveAccent
        : sharedMats.glove;
      addCapsuleBetween(g, a[0], a[1], a[2], b[0], b[1], b[2], (radii[i] + radii[i + 1]) * 0.5, mat);
    }
    for (let i = 1; i < last; i++) {
      const mat = (cat === 'hydra' && i === last - 1) ? sharedMats.skinHand : sharedMats.glove;
      hSphere(g, mat, pts[i][0], pts[i][1], pts[i][2], radii[i] * 1.06, radii[i] * 1.06, radii[i] * 1.06, 10);
    }
    const tip = pts[last];
    const tipMat = cat === 'hydra' ? sharedMats.skinHand : (cat === 'sport' ? sharedMats.gloveAccent : sharedMats.glove);
    hSphere(g, tipMat, tip[0], tip[1], tip[2], radii[last] * 0.95, radii[last] * 0.95, radii[last] * 0.95, 10);
    if (knuckle) {
      const k = pts[0];
      const kl = Math.hypot(k[0], k[1]) || 1;
      if (cat === 'driver') {
        hSphere(g, sharedMats.skinHand, k[0] + k[0] / kl * radii[0] * 0.35, k[1] + k[1] / kl * radii[0] * 0.35, k[2], radii[0] * 0.72, radii[0] * 0.42, radii[0] * 0.72, 10);
        const ring = hSphere(g, sharedMats.glove, k[0] + k[0] / kl * radii[0] * 0.55, k[1] + k[1] / kl * radii[0] * 0.55, k[2], radii[0] * 1.18, radii[0] * 0.38, radii[0] * 1.12, 12);
        ring.lookAt(k[0] * 2, k[1] * 2, k[2]);
      } else if (cat === 'hydra') {
        const stud = hSphere(g, sharedMats.gloveMetal, k[0] + k[0] / kl * radii[0] * 0.78, k[1] + k[1] / kl * radii[0] * 0.78, k[2], radii[0] * 0.55, radii[0] * 0.38, radii[0] * 0.55, 10);
        stud.lookAt(k[0] * 2, k[1] * 2, k[2]);
      } else if (cat === 'moto') {
        const pad = hSphere(g, sharedMats.gloveShell, k[0] + k[0] / kl * radii[0] * 0.78, k[1] + k[1] / kl * radii[0] * 0.78, k[2], radii[0] * 1.55, radii[0] * 0.82, radii[0] * 1.45, 12);
        pad.lookAt(k[0] * 2, k[1] * 2, k[2]);
        const mid = pts[1];
        hSphere(g, sharedMats.glovePad, mid[0], mid[1], mid[2] + radii[1] * 0.35, radii[1] * 1.18, radii[1] * 0.55, radii[1] * 1.12, 10);
      } else if (cat === 'sport') {
        const pad = hSphere(g, sharedMats.gloveAccent, k[0] + k[0] / kl * radii[0] * 0.5, k[1] + k[1] / kl * radii[0] * 0.5, k[2], radii[0] * 1.12, radii[0] * 0.5, radii[0] * 1.08, 12);
        pad.lookAt(k[0] * 2, k[1] * 2, k[2]);
      } else {
        const pad = hSphere(g, sharedMats.glovePad, k[0] + k[0] / kl * radii[0] * 0.62, k[1] + k[1] / kl * radii[0] * 0.62, k[2], radii[0] * 1.25, radii[0] * 0.62, radii[0] * 1.2, 12);
        pad.lookAt(k[0] * 2, k[1] * 2, k[2]);
      }
    }
    const a = pts[0], b = pts[1];
    const seam = addCapsuleBetween(g, a[0] + a[0] / (Math.hypot(a[0], a[1]) || 1) * radii[0] * 0.92, a[1] + a[1] / (Math.hypot(a[0], a[1]) || 1) * radii[0] * 0.92, a[2] + radii[0] * 0.55,
      b[0] + b[0] / (Math.hypot(b[0], b[1]) || 1) * radii[1] * 0.92, b[1] + b[1] / (Math.hypot(b[0], b[1]) || 1) * radii[1] * 0.92, b[2] + radii[1] * 0.55, 0.0009, sharedMats.stitch);
    void seam;
  }

  function addGlovedHand(parent, px, py, pz, side, gripMode, rot, scl, armOpts) {
    const g = new T.Group();
    g.position.set(px, py, pz);
    if (rot) g.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
    const s = scl || 1;
    g.scale.setScalar(s);
    HS = side < 0 ? -1 : 1;
    const pose = gripMode || 'grip';
    const watch = side < 0;

    // Pose table. Angles in radians around the grip axis, 0 = +X, PI/2 = +Y.
    let P;
    if (pose === 'knife') {
      P = { R: 0.0265, a0: 1.90, sweep: 3.70, palmA: 0.35, palmD: 0.039, palmZ: 0.006,
            thumb: [[0.035, 0.020, 0.036], [0.028, 0.036, 0.004], [0.004, 0.039, -0.026]],
            armRot: [0.42, 0.32, -0.08], wrist: [0.028, -0.026, 0.052] };
    } else if (pose === 'support') {
      // Left hand cradling underside/left of rifle handguard
      P = { R: 0.0325, a0: -2.65, sweep: 3.20, palmA: -1.85, palmD: 0.044, palmZ: 0.004,
            thumb: [[-0.038, -0.010, 0.032], [-0.044, 0.014, -0.002], [-0.036, 0.034, -0.032]],
            armRot: [0.35, -0.30, 0.10], wrist: [-0.020, -0.028, 0.068] };
    } else if (pose === 'pistolR') {
      // Right primary pistol grip hand
      P = { R: 0.0280, a0: 0.25, sweep: 2.85, palmA: 0.05, palmD: 0.040, palmZ: 0.006,
            thumb: [[0.032, 0.022, 0.034], [0.010, 0.038, 0.004], [-0.018, 0.035, -0.018]],
            armRot: [0.45, 0.35, -0.08], wrist: [-0.024, 0.026, 0.016] };
    } else if (pose === 'pistolL') {
      // Left support hand cupping tightly over the right hand's fingers (thumbs-forward CS2 stance)
      P = { R: 0.0340, a0: 0.35, sweep: 2.55, palmA: 0.15, palmD: 0.045, palmZ: 0.006,
            thumb: [[0.034, 0.024, 0.034], [0.018, 0.040, -0.004], [0.002, 0.042, -0.034]],
            armRot: [0.45, 0.35, -0.08], wrist: [-0.026, 0.026, 0.020] };
    } else if (pose === 'pgrip') {
      P = { R: 0.0280, a0: 0.15, sweep: 2.95, palmA: 0.04, palmD: 0.040, palmZ: 0.006,
            thumb: [[0.033, 0.022, 0.034], [0.018, 0.039, 0.000], [-0.006, 0.039, -0.024]],
            armRot: [0.45, 0.35, -0.08], wrist: [0.030, -0.026, 0.048] };
    } else if (pose === 'ready') {
      // Relaxed open/semi-curled tactical balance hand (CS2 knife left hand)
      P = { R: 0.030, a0: -0.40, sweep: 2.30, palmA: -1.15, palmD: 0.022, palmZ: 0.004,
            thumb: [[0.028, -0.010, 0.028], [0.034, 0.012, 0.002], [0.024, 0.028, -0.022]],
            armRot: [0.40, 0.25, -0.10], wrist: [0.010, -0.018, 0.046] };
    } else {
      // generic grip (grenades, pushdaggers, etc.)
      P = { R: 0.029, a0: 0.20, sweep: 3.05, palmA: 0.0, palmD: 0.041, palmZ: 0.006,
            thumb: [[0.033, 0.022, 0.034], [0.018, 0.039, 0.000], [-0.006, 0.039, -0.024]],
            armRot: [0.42, 0.32, -0.10], wrist: [0.028, -0.026, 0.048] };
    }

    // Palm + heel + back-of-hand + carbon knuckle plate + sand palm insert
    const pcx = Math.cos(P.palmA) * P.palmD, pcy = Math.sin(P.palmA) * P.palmD;
    const palm = hSphere(g, sharedMats.glove, pcx, pcy, P.palmZ, 0.020, 0.034, 0.040, 18);
    palm.rotation.z = P.palmA;
    const heel = hSphere(g, sharedMats.glove, pcx * 1.02 + Math.cos(P.palmA) * 0.002, pcy * 1.02, P.palmZ + 0.030, 0.019, 0.028, 0.024, 14);
    heel.rotation.z = P.palmA;
    const bx = Math.cos(P.palmA) * (P.palmD + 0.014), by = Math.sin(P.palmA) * (P.palmD + 0.014);
    const back = hSphere(g, sharedMats.glove, bx, by, P.palmZ - 0.004, 0.008, 0.032, 0.036, 14);
    back.rotation.z = P.palmA;
    const kx = Math.cos(P.palmA) * (P.palmD + 0.019), ky = Math.sin(P.palmA) * (P.palmD + 0.019);
    const cat = gloveLook.cat;
    if (cat === 'moto') {
      const plate = hSphere(g, sharedMats.gloveShell, kx, ky, P.palmZ - 0.024, 0.0085, 0.034, 0.020, 14);
      plate.rotation.z = P.palmA;
      const ridge = hSphere(g, sharedMats.glovePad, kx, ky, P.palmZ - 0.030, 0.004, 0.026, 0.010, 12);
      ridge.rotation.z = P.palmA;
    } else if (cat === 'hydra') {
      const med = hSphere(g, sharedMats.gloveMetal, bx, by, P.palmZ - 0.012, 0.0048, 0.013, 0.013, 16);
      med.rotation.z = P.palmA;
      hSphere(g, sharedMats.gloveMetal, kx, ky, P.palmZ - 0.020, 0.0036, 0.018, 0.008, 10);
      if (gloveLook.pat === 'spine') {
        const dirX = -Math.sin(P.palmA), dirY = Math.cos(P.palmA);
        for (let i = -2; i <= 2; i++) {
          const x = kx + dirX * i * 0.010, y = ky + dirY * i * 0.010;
          const scale = hSphere(g, sharedMats.gloveMetal, x, y, P.palmZ - 0.031, 0.0037, 0.0066, 0.010, 14);
          scale.rotation.z = P.palmA + (i % 2 ? 0.07 : -0.07);
        }
        for (const side of [-1, 1]) for (let i = -1; i <= 1; i++) {
          const x = kx + Math.cos(P.palmA) * side * 0.010 + dirX * i * 0.010;
          const y = ky + Math.sin(P.palmA) * side * 0.010 + dirY * i * 0.010;
          const scale = hSphere(g, sharedMats.gloveShell, x, y, P.palmZ - 0.027, 0.0028, 0.0048, 0.0075, 12);
          scale.rotation.z = P.palmA;
        }
      }
    } else if (cat === 'sport') {
      const plate = hSphere(g, sharedMats.gloveAccent, kx, ky, P.palmZ - 0.020, 0.0048, 0.028, 0.014, 14);
      plate.rotation.z = P.palmA;
    } else if (cat === 'driver') {
      const stitch = hSphere(g, sharedMats.stitch, kx, ky, P.palmZ - 0.016, 0.0022, 0.026, 0.008, 10);
      stitch.rotation.z = P.palmA;
    } else {
      const plate = hSphere(g, sharedMats.glovePad, kx, ky, P.palmZ - 0.022, 0.0055, 0.030, 0.016, 14);
      plate.rotation.z = P.palmA;
    }
    const ix = Math.cos(P.palmA) * (P.palmD - 0.017), iy = Math.sin(P.palmA) * (P.palmD - 0.017);
    const ins = hSphere(g, cat === 'hydra' ? sharedMats.skinHand : sharedMats.gloveInsert, ix, iy, P.palmZ + 0.002, 0.003, 0.020, 0.022, 12);
    ins.rotation.z = P.palmA;
    hSphere(g, sharedMats.glove, P.wrist[0] * 0.82, P.wrist[1] * 0.82, P.wrist[2] * 0.74, 0.024, 0.022, 0.024, 14);

    // Four articulated fingers
    const zs = [-0.029, -0.010, 0.009, 0.028];
    const rf = [0.0074, 0.0080, 0.0078, 0.0069];
    const lenK = [0.92, 1.0, 0.97, 0.86];
    for (let i = 0; i < 4; i++) {
      const a0 = P.a0;
      const a1 = P.a0 + P.sweep * lenK[i];
      const R = P.R;
      const pts = [];
      for (let k = 0; k <= 3; k++) {
        const t = k / 3;
        const a = a0 + (a1 - a0) * t;
        const rr = R + (k === 0 ? 0.006 : 0);
        pts.push([Math.cos(a) * rr, Math.sin(a) * rr, zs[i]]);
      }
      const r0 = rf[i];
      addFingerChain(g, pts, [r0, r0 * 0.96, r0 * 0.90, r0 * 0.82], true);
      const padMat = cat === 'moto' ? sharedMats.gloveShell : cat === 'sport' ? sharedMats.gloveAccent : sharedMats.glovePad;
      const knuckle = pts[1], radial = Math.hypot(knuckle[0], knuckle[1]) || 1;
      const pad = hSphere(g, padMat, knuckle[0] + knuckle[0] / radial * r0 * 0.42, knuckle[1] + knuckle[1] / radial * r0 * 0.42, knuckle[2], r0 * 1.14, r0 * 0.68, r0 * 0.72, 12);
      pad.lookAt(knuckle[0] * 2, knuckle[1] * 2, knuckle[2]);
    }

    // A stitched retention band keeps the glove cuff and sleeve joint visually readable.
    const cuff = new T.Mesh(new T.TorusGeometry(0.0235, 0.0022, 8, 20), sharedMats.stitch);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set((side < 0 ? -1 : 1) * P.wrist[0] * 0.72, P.wrist[1] * 0.72, P.wrist[2] * 0.62);
    g.add(cuff);

    // Thumb (two phalanges)
    const th = P.thumb;
    const thumbTipMat = gloveLook.cat === 'hydra' ? sharedMats.skinHand : (gloveLook.cat === 'sport' ? sharedMats.gloveAccent : sharedMats.glove);
    addCapsuleBetween(g, th[0][0], th[0][1], th[0][2], th[1][0], th[1][1], th[1][2], 0.0092, sharedMats.glove);
    addCapsuleBetween(g, th[1][0], th[1][1], th[1][2], th[2][0], th[2][1], th[2][2], 0.0080, thumbTipMat);
    hSphere(g, sharedMats.glove, th[1][0], th[1][1], th[1][2], 0.0090, 0.0090, 0.0090, 10);
    hSphere(g, thumbTipMat, th[2][0], th[2][1], th[2][2], 0.0078, 0.0078, 0.0078, 10);
    hSphere(g, gloveLook.cat === 'moto' ? sharedMats.gloveShell : sharedMats.glovePad, th[0][0] * 1.08, th[0][1] * 1.08, th[0][2], 0.0075, 0.0075, 0.009, 10);

    const armObj = addForearm(g, side, watch, P.armRot, P.wrist);
    const dirVec = (armOpts && armOpts.dir) || null;
    if (dirVec && parent) {
      // Explicit parent-space elbow direction + stable up vector so watch/cuff never roll randomly
      g.updateMatrix();
      const hqInv = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(g.matrix)).invert();
      const zAxis = new T.Vector3(dirVec[0], dirVec[1], dirVec[2]).normalize().applyQuaternion(hqInv).normalize();
      const upRaw = (armOpts && armOpts.up) ? new T.Vector3(armOpts.up[0], armOpts.up[1], armOpts.up[2]) : new T.Vector3(0, 1, 0);
      const upLocal = upRaw.normalize().applyQuaternion(hqInv).normalize();
      let xAxis = new T.Vector3().crossVectors(upLocal, zAxis);
      if (xAxis.lengthSq() < 1e-4) xAxis.set(1, 0, 0);
      xAxis.normalize();
      const yAxis = new T.Vector3().crossVectors(zAxis, xAxis).normalize();
      armObj.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xAxis, yAxis, zAxis));
    }
    HS = 1;
    parent.add(g);
    return g;
  }

  function buildMuzzleFlash() {
    const fg = new T.Group();
    for (let i = 0; i < 3; i++) {
      const pl = new T.Mesh(new T.PlaneGeometry(0.16, 0.16), sharedMats.flashMat);
      pl.rotation.z = (i * Math.PI) / 3;
      fg.add(pl);
    }
    const core = new T.Mesh(new T.SphereGeometry(0.032, 8, 8), sharedMats.flashMat);
    fg.add(core);
    fg.visible = false;
    return fg;
  }

  function addRoundedPart(parent, w, h, d, radius, mat, x, y, z, rx, ry, rz) {
    const edge = Math.max(0.0007, Math.min(radius, w * 0.20, h * 0.20, d * 0.24));
    const hw = Math.max(0.001, w / 2 - edge), hh = Math.max(0.001, h / 2 - edge);
    const cr = Math.max(0.0005, Math.min(edge * 0.62, hw * 0.45, hh * 0.45));
    const shape = new T.Shape();
    shape.moveTo(-hw + cr, -hh); shape.lineTo(hw - cr, -hh); shape.quadraticCurveTo(hw, -hh, hw, -hh + cr);
    shape.lineTo(hw, hh - cr); shape.quadraticCurveTo(hw, hh, hw - cr, hh);
    shape.lineTo(-hw + cr, hh); shape.quadraticCurveTo(-hw, hh, -hw, hh - cr);
    shape.lineTo(-hw, -hh + cr); shape.quadraticCurveTo(-hw, -hh, -hw + cr, -hh); shape.closePath();
    const depth = Math.max(0.001, d - edge * 2);
    const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: edge, bevelSize: edge, bevelSegments: 3, curveSegments: 5, steps: 1 });
    geo.translate(0, 0, -depth / 2);
    const mesh = new T.Mesh(geo, mat);
    mesh.position.set(x || 0, y || 0, z || 0);
    if (rx) mesh.rotation.x = rx; if (ry) mesh.rotation.y = ry; if (rz) mesh.rotation.z = rz;
    parent.add(mesh); return mesh;
  }

  function buildWeapon3D(wpId, sk, heldNade) {
    const g = new T.Group();
    vmBolt = null;
    vmFlash = null;

    if (heldNade) {
      // 3D Grenade in right hand
      const ng = new T.Group();
      ng.position.set(0.18, -0.17, -0.36);
      if (heldNade === 'molotov') {
        addPart(ng, new T.CylinderGeometry(0.032, 0.036, 0.12, 16), new T.MeshStandardMaterial({ color: 0xb86b1c, transparent: true, opacity: 0.78, roughness: 0.12, metalness: 0.1 }), 0, 0, 0);
        addPart(ng, new T.CylinderGeometry(0.013, 0.026, 0.06, 14), sharedMats.opticGlass, 0, 0.085, 0);
        addPart(ng, new T.ConeGeometry(0.024, 0.065, 10), sharedMats.fireMat, 0, 0.145, 0);
        addPart(ng, new T.ConeGeometry(0.013, 0.04, 8), sharedMats.fireCoreMat, 0, 0.135, 0);
      } else if (heldNade === 'he') {
        addPart(ng, new T.SphereGeometry(0.042, 14, 12), sharedMats.olivePoly, 0, 0, 0);
        addPart(ng, new T.CylinderGeometry(0.014, 0.016, 0.03, 12), sharedMats.gunmetal, 0, 0.045, 0);
        addPart(ng, new T.TorusGeometry(0.014, 0.0025, 8, 16), sharedMats.chrome, 0.018, 0.052, 0);
      } else {
        const col = heldNade === 'flash' ? 0x9aa4b2 : heldNade === 'decoy' ? 0x3b6594 : 0x5c6b73;
        addPart(ng, new T.CylinderGeometry(0.028, 0.028, 0.115, 16), new T.MeshStandardMaterial({ color: col, metalness: 0.55, roughness: 0.35 }), 0, 0, 0);
        addPart(ng, new T.CylinderGeometry(0.030, 0.030, 0.018, 16), sharedMats.brass, 0, 0.022, 0);
        addPart(ng, new T.CylinderGeometry(0.014, 0.014, 0.024, 12), sharedMats.darkSteel, 0, 0.066, 0);
      }
      addGlovedHand(ng, 0.022, -0.022, 0.032, 1, 'grip', null, 0.98, { dir: [0.36, -0.40, 0.84], up: [0, 1, 0] });
      g.add(ng);
      return g;
    }

    const skinMat = makeSkinMaterial(sk);
    const bodyMat = skinMat || sharedMats.gunmetal;

    /* ---- KNIVES ---- */
    if (wpId === 'bayonet' || wpId === 'karambit' || wpId === 'pushdaggers' || wpId === 'butterfly' || wpId === 'navaja' || wpId === 'skeleton' || wpId === 'fairbairn' || wpId === 'kris' || wpId === 'kabar') {
      const bladeMat = skinMat || sharedMats.chrome;
      if (wpId === 'pushdaggers') {
        for (const s of [-1, 1]) {
          const dg = new T.Group();
          dg.position.set(s * 0.21, -0.18, -0.38);
          dg.rotation.set(0.25, -s * 0.25, s * 0.15);
          addPart(dg, new T.CylinderGeometry(0.015, 0.015, 0.095, 12), sharedMats.polymer, 0, 0, 0, 0, 0, Math.PI / 2);
          const sh = new T.Shape();
          sh.moveTo(-0.018, 0); sh.lineTo(0.018, 0); sh.lineTo(0.004, 0.13); sh.lineTo(0, 0.155); sh.lineTo(-0.004, 0.13); sh.closePath();
          const bGeo = new T.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 });
          const bMesh = new T.Mesh(bGeo, bladeMat);
          bMesh.rotation.x = -Math.PI / 2; bMesh.position.set(0, 0.004, -0.01);
          dg.add(bMesh);
          addGlovedHand(dg, 0, -0.004, 0.0, s, 'grip', [0, Math.PI / 2, 0], 0.98, { dir: [s * 0.42, -0.36, 0.83], up: [0, 1, 0] });
          g.add(dg);
        }
        return g;
      }
      const kg = new T.Group();
      kg.position.set(0.17, -0.118, -0.40);
      kg.rotation.set(0.10, 0.32, -0.14);
      if (wpId === 'karambit') {
        addPart(kg, new T.TorusGeometry(0.020, 0.0055, 10, 18), sharedMats.darkSteel, 0, -0.005, 0.078);
        addCylZ(kg, 0.015, 0.017, 0.11, sharedMats.polymer, 0, 0, 0.01, 12);
        const sh = new T.Shape();
        sh.moveTo(0, -0.014); sh.quadraticCurveTo(0.08, -0.028, 0.14, -0.095);
        sh.quadraticCurveTo(0.115, -0.01, 0.04, 0.016); sh.lineTo(0, 0.014); sh.closePath();
        const bGeo = new T.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 });
        const bm = new T.Mesh(bGeo, bladeMat);
        bm.rotation.y = Math.PI / 2; bm.position.set(-0.003, 0.006, -0.045);
        kg.add(bm);
      } else if (wpId === 'butterfly') {
        const butterflyHandles = [];
        for (const side of [-1, 1]) {
          const hinge = new T.Group();
          hinge.position.set(side * 0.014, 0, -0.045);
          addPart(hinge, new T.BoxGeometry(0.016, 0.014, 0.13), sharedMats.gunmetal, 0, 0, 0.065);
          addPart(hinge, new T.BoxGeometry(0.003, 0.010, 0.104), sharedMats.polymer, side * 0.008, 0, 0.064);
          addPart(hinge, new T.BoxGeometry(0.002, 0.008, 0.068), sharedMats.gloveShell, side * 0.010, 0, 0.064);
          for (const z of [0.014, 0.116]) addPart(hinge, new T.CylinderGeometry(0.0038, 0.0038, 0.003, 14), sharedMats.chrome, 0, 0, z, 0, 0, Math.PI / 2);
          kg.add(hinge);
          butterflyHandles.push(hinge);
        }
        addPart(kg, new T.CylinderGeometry(0.006, 0.006, 0.040, 18), sharedMats.chrome, 0, 0, -0.045, 0, 0, Math.PI / 2);
        const sh = new T.Shape();
        sh.moveTo(0, -0.015); sh.lineTo(0.16, -0.011); sh.lineTo(0.19, 0); sh.lineTo(0.16, 0.011); sh.lineTo(0, 0.015); sh.closePath();
        const bGeo = new T.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 3 });
        const bm = new T.Mesh(bGeo, bladeMat);
        bm.rotation.y = Math.PI / 2; bm.position.set(-0.003, 0, -0.045);
        bm.castShadow = true; bm.receiveShadow = true;
        kg.add(bm);
        kg.userData.butterflyHandles = butterflyHandles;
      } else if (wpId === 'navaja') {
        kg.position.set(0.170, -0.115, -0.40);
        kg.rotation.set(0.10, 0.32, -0.14);
        kg.scale.setScalar(1.00);
        // Spanish folding navaja: curved handle, brass bolsters, wood/marble scales, rivets, narrow clip-point blade.
        const brass = new T.MeshStandardMaterial({ color: 0xd4af55, metalness: 0.92, roughness: 0.24 });
        const scaleMat = skinMat || sharedMats.wood;
        const extr = (shape, depth, mat, yOff) => {
          const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.0016, bevelSize: 0.0014, bevelSegments: 2 });
          const mesh = new T.Mesh(geo, mat);
          mesh.rotation.y = Math.PI / 2;
          mesh.position.set(-depth / 2, yOff || 0, 0);
          kg.add(mesh);
          return mesh;
        };
        const handle = new T.Shape();
        handle.moveTo(0.012, 0.016);
        handle.quadraticCurveTo(-0.045, 0.030, -0.095, 0.026);
        handle.quadraticCurveTo(-0.140, 0.020, -0.162, 0.002);
        handle.quadraticCurveTo(-0.168, -0.016, -0.146, -0.030);
        handle.quadraticCurveTo(-0.112, -0.034, -0.070, -0.024);
        handle.quadraticCurveTo(-0.030, -0.016, 0.012, -0.014);
        handle.closePath();
        extr(handle, 0.016, new T.MeshStandardMaterial({ color: 0x5a3216, metalness: 0.08, roughness: 0.5, map: sharedMats.wood.map, bumpMap: sharedMats.wood.bumpMap, bumpScale: 0.004 }), 0);

        const inlay = new T.Shape();
        inlay.moveTo(-0.028, 0.012);
        inlay.quadraticCurveTo(-0.070, 0.022, -0.112, 0.016);
        inlay.quadraticCurveTo(-0.132, 0.010, -0.128, -0.006);
        inlay.quadraticCurveTo(-0.100, -0.016, -0.062, -0.012);
        inlay.quadraticCurveTo(-0.038, -0.008, -0.028, -0.004);
        inlay.closePath();
        extr(inlay, 0.019, scaleMat, 0);

        // front bolster at the pivot and rear bolster at the curved pommel
        addPart(kg, new T.BoxGeometry(0.020, 0.036, 0.028), brass, 0, 0.002, -0.004);
        addPart(kg, new T.BoxGeometry(0.019, 0.034, 0.030), brass, 0, -0.004, 0.150);
        // pivot pin
        addPart(kg, new T.CylinderGeometry(0.0055, 0.0055, 0.024, 14), sharedMats.chrome, 0, 0.002, -0.002, 0, 0, Math.PI / 2);
        // rivets along the scales
        for (const z of [0.040, 0.072, 0.104]) {
          addPart(kg, new T.SphereGeometry(0.0042, 10, 8), brass, 0.010, 0.004, z);
          addPart(kg, new T.SphereGeometry(0.0042, 10, 8), brass, -0.010, 0.004, z);
        }

        const blade = new T.Shape();
        blade.moveTo(0.010, -0.009);
        blade.lineTo(0.145, -0.006);
        blade.quadraticCurveTo(0.188, -0.004, 0.214, 0.010);
        blade.lineTo(0.196, 0.016);
        blade.quadraticCurveTo(0.150, 0.018, 0.020, 0.013);
        blade.closePath();
        extr(blade, 0.0065, bladeMat, 0.001);
        // bright edge highlight strip
        addPart(kg, new T.BoxGeometry(0.0016, 0.0022, 0.175), sharedMats.chrome, 0.0042, -0.004, -0.100);

      } else if (wpId === 'skeleton' || wpId === 'fairbairn' || wpId === 'kris' || wpId === 'kabar') {
        kg.position.set(0.170, -0.115, -0.40);
        kg.rotation.set(0.10, 0.32, -0.14);
        kg.scale.setScalar(1.00);
        const extr = (shape, depth, mat, yOff) => {
          const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.0014, bevelSize: 0.0012, bevelSegments: 2, curveSegments: 18 });
          const mesh = new T.Mesh(geo, mat);
          mesh.rotation.y = Math.PI / 2;
          mesh.position.set(-depth / 2, yOff || 0, 0);
          kg.add(mesh);
          return mesh;
        };
        const steel = new T.MeshStandardMaterial({ color: 0xb7c0cc, metalness: 0.9, roughness: 0.22 });
        const darkSteel = sharedMats.darkSteel;
        const brass = new T.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.9, roughness: 0.26 });
        const cord = new T.MeshBasicMaterial({ color: 0x1c2118 });
        const leather = new T.MeshBasicMaterial({ color: 0x6b3a1c });
        const leatherDark = new T.MeshBasicMaterial({ color: 0x3a1e0e });
        const horn = new T.MeshStandardMaterial({ color: 0x120c09, metalness: 0.22, roughness: 0.24, envMapIntensity: 0.35 });

        if (wpId === 'skeleton') {
          // One-piece tactical skeleton knife: finger ring, slots, paracord wrap, pointed blade
          const body = new T.Shape();
          body.moveTo(0.012, 0.016);
          body.lineTo(-0.118, 0.018);
          body.quadraticCurveTo(-0.150, 0.016, -0.156, -0.002);
          body.quadraticCurveTo(-0.150, -0.022, -0.118, -0.020);
          body.lineTo(0.012, -0.016);
          body.closePath();
          const ring = new T.Path();
          ring.absarc(-0.122, -0.001, 0.016, 0, Math.PI * 2, true);
          body.holes.push(ring);
          for (const cx of [-0.040, -0.072]) {
            const slot = new T.Path();
            slot.absellipse(cx, 0.001, 0.014, 0.0045, 0, Math.PI * 2, true);
            body.holes.push(slot);
          }
          extr(body, 0.010, skinMat || steel, 0);
          // paracord wrap across the grip
          for (let i = 0; i < 5; i++) {
            const z = 0.022 + i * 0.012;
            addPart(kg, new T.BoxGeometry(0.014, 0.010, 0.0052), cord, 0, 0.001, z);
          }
          const blade = new T.Shape();
          blade.moveTo(0.008, -0.016);
          blade.lineTo(0.150, -0.012);
          blade.lineTo(0.214, 0.000);
          blade.lineTo(0.150, 0.014);
          blade.lineTo(0.008, 0.016);
          blade.closePath();
          extr(blade, 0.006, bladeMat, 0);
          addPart(kg, new T.BoxGeometry(0.002, 0.003, 0.16), darkSteel, 0.004, 0.001, -0.090);
        } else if (wpId === 'fairbairn') {
          // Fairbairn–Sykes: long narrow double-edged blade, central ridge, oval guard, ribbed spindle grip
          const blade = new T.Shape();
          blade.moveTo(0.006, -0.011);
          blade.lineTo(0.175, -0.007);
          blade.lineTo(0.250, 0.000);
          blade.lineTo(0.175, 0.007);
          blade.lineTo(0.006, 0.011);
          blade.closePath();
          extr(blade, 0.0055, bladeMat, 0);
          addPart(kg, new T.BoxGeometry(0.0032, 0.0045, 0.22), steel, 0, 0.000, -0.120);
          // oval guard
          const guard = new T.Mesh(new T.CylinderGeometry(0.028, 0.028, 0.008, 22), steel);
          guard.rotation.z = Math.PI / 2;
          guard.scale.set(1, 1, 0.55);
          guard.position.set(0, 0, 0.004);
          kg.add(guard);
          // spindle grip, thicker in the middle, with ribs
          addCylZ(kg, 0.013, 0.010, 0.125, skinMat || darkSteel, 0, 0, 0.070, 16);
          addPart(kg, new T.SphereGeometry(0.016, 14, 10), skinMat || darkSteel, 0, 0, 0.068);
          for (let i = 0; i < 8; i++) {
            addCylZ(kg, 0.0155, 0.0155, 0.0032, brass, 0, 0, 0.028 + i * 0.012, 14);
          }
          addPart(kg, new T.SphereGeometry(0.012, 12, 10), steel, 0, 0, 0.136);
        } else if (wpId === 'kris') {
          // Indonesian kris: wavy flame blade, asymmetric base, curved carved handle
          const blade = new T.Shape();
          const waves = 4;
          blade.moveTo(0.006, -0.022);
          blade.lineTo(0.026, -0.030); // asymmetric ganja base
          for (let i = 0; i <= 64; i++) {
            const t = i / 64;
            const x = 0.026 + t * 0.205;
            const amp = 0.011 * (1 - t * 0.35);
            const wave = Math.sin(t * Math.PI * waves);
            const y = -0.016 + wave * amp - t * 0.004;
            blade.lineTo(x, y);
          }
          blade.lineTo(0.248, 0.004);
          for (let i = 64; i >= 0; i--) {
            const t = i / 64;
            const x = 0.018 + t * 0.214;
            const amp = 0.011 * (1 - t * 0.35);
            const wave = Math.sin(t * Math.PI * waves);
            const y = 0.016 + wave * amp - t * 0.002;
            blade.lineTo(x, y);
          }
          blade.lineTo(0.006, 0.018);
          blade.closePath();
          extr(blade, 0.0062, bladeMat, 0);
          // curved carved handle
          const h = new T.Shape();
          h.moveTo(0.008, 0.012);
          h.quadraticCurveTo(-0.040, 0.020, -0.078, 0.006);
          h.quadraticCurveTo(-0.112, -0.010, -0.128, -0.034);
          h.quadraticCurveTo(-0.108, -0.046, -0.090, -0.028);
          h.quadraticCurveTo(-0.070, -0.006, -0.036, -0.012);
          h.quadraticCurveTo(-0.010, -0.014, 0.008, -0.012);
          h.closePath();
          extr(h, 0.016, horn, 0);
          const carve = new T.MeshStandardMaterial({ color: 0x070504, metalness: 0.15, roughness: 0.4 });
          for (const z of [0.028, 0.046, 0.064, 0.082]) {
            addPart(kg, new T.BoxGeometry(0.018, 0.0032, 0.004), carve, 0, -0.002 - z * 0.10, z, 0.2, 0, 0.4);
          }
          for (const z of [0.030, 0.055, 0.080]) {
            addPart(kg, new T.SphereGeometry(0.0032, 8, 6), brass, 0.009, -0.004 - z * 0.12, z);
          }
          addPart(kg, new T.BoxGeometry(0.018, 0.010, 0.012), brass, 0, 0.000, 0.006);
        } else {
          // KA-BAR: clip-point blade with fuller, straight guard, stacked leather, metal pommel
          const blade = new T.Shape();
          blade.moveTo(0.008, -0.018);
          blade.lineTo(0.155, -0.016);
          blade.quadraticCurveTo(0.205, -0.012, 0.228, 0.006);
          blade.lineTo(0.198, 0.018);
          blade.lineTo(0.150, 0.020);
          blade.lineTo(0.008, 0.018);
          blade.closePath();
          extr(blade, 0.007, bladeMat, 0);
          addPart(kg, new T.BoxGeometry(0.0024, 0.006, 0.145), darkSteel, 0.0042, 0.004, -0.090);
          // straight steel guard
          addPart(kg, new T.BoxGeometry(0.012, 0.062, 0.010), steel, 0, 0.000, 0.006);
          // stacked leather washers
          for (let i = 0; i < 9; i++) {
            const z = 0.020 + i * 0.012;
            addCylZ(kg, 0.0155, 0.0155, 0.010, i % 2 ? leatherDark : leather, 0, 0, z, 14);
          }
          addCylZ(kg, 0.017, 0.015, 0.016, steel, 0, 0, 0.136, 14);
        }
      } else {
        // M9 Bayonet
        addCylZ(kg, 0.017, 0.019, 0.125, sharedMats.olivePoly, 0, 0, 0.025, 14);
        addPart(kg, new T.BoxGeometry(0.018, 0.068, 0.012), sharedMats.darkSteel, 0, 0, -0.042);
        const sh = new T.Shape();
        sh.moveTo(0, -0.018); sh.lineTo(0.175, -0.014); sh.lineTo(0.215, 0.002); sh.lineTo(0.172, 0.018); sh.lineTo(0, 0.018); sh.closePath();
        const bGeo = new T.ExtrudeGeometry(sh, { depth: 0.007, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 });
        const bm = new T.Mesh(bGeo, bladeMat);
        bm.rotation.y = Math.PI / 2; bm.position.set(-0.0035, 0, -0.048);
        kg.add(bm);
      }
      const knifeHand = addGlovedHand(kg, 0.0, -0.006, 0.058, 1, 'knife', [0.04, 0.0, -0.18], 0.95, { dir: [0.46, -0.34, 0.82], up: [0.22, 1, 0] });
      if (wpId === 'butterfly' && kg.userData.butterflyHandles) {
        // Keep the glove planted while the knife spins around the grip point.
        kg.updateMatrix(); knifeHand.updateMatrix();
        const handMatrix = new T.Matrix4().multiplyMatrices(kg.matrix, knifeHand.matrix);
        knifeHand.position.setFromMatrixPosition(handMatrix);
        knifeHand.rotation.setFromRotationMatrix(handMatrix);
        knifeHand.scale.setFromMatrixScale(handMatrix);
        kg.remove(knifeHand);
        const pivot = new T.Group();
        pivot.position.copy(knifeHand.position);
        kg.position.sub(pivot.position);
        pivot.add(kg); g.add(pivot); g.add(knifeHand);
        g.userData.butterflyMotion = { pivot, knife: kg, handles: kg.userData.butterflyHandles, hand: knifeHand };
      } else {
        g.add(kg);
      }
      const leftReady = addGlovedHand(g, -0.205, -0.135, -0.39, -1, 'ready', [-0.24, -0.36, 0.32], 0.94, { dir: [-0.44, -0.36, 0.82], up: [-0.12, 1, 0] });
      leftReady.userData.ready = true;
      return g;
    }

    /* ---- PISTOLS ---- */
    if (wpId === 'usp' || wpId === 'glock' || wpId === 'deagle' || wpId === 'fiveseven' || wpId === 'makarov') {
      const big = wpId === 'deagle';
      const sil = wpId === 'usp';
      const isMakarov = wpId === 'makarov';
      const slideMat = skinMat || (big ? sharedMats.chrome : sharedMats.gunmetal);
      const pg = new T.Group();
      pg.position.set(0.135, -0.092, -0.40);
      pg.rotation.set(0.025, 0.090, -0.025);

      // Slide (moves back as bolt)
      const slideLen = big ? 0.24 : isMakarov ? 0.178 : 0.205;
      const slideH = big ? 0.044 : isMakarov ? 0.031 : 0.036;
      const slideW = big ? 0.036 : isMakarov ? 0.027 : 0.030;
      const slide = new T.Group();
      addRoundedPart(slide, slideW, slideH, slideLen, 0.006, slideMat, 0, 0.022, -0.04);
      // Slide serrations
      for (let i = 0; i < (isMakarov ? 5 : 6); i++) {
        addPart(slide, new T.BoxGeometry(slideW + 0.002, slideH * 0.65, 0.004), sharedMats.darkSteel, 0, 0.021, 0.035 - i * (isMakarov ? 0.008 : 0.009));
      }
      // Ejection port
      addPart(slide, new T.BoxGeometry(0.012, 0.016, 0.042), sharedMats.darkSteel, slideW * 0.42, 0.028, -0.02);
      // Glowing tritium iron sights
      addPart(slide, new T.BoxGeometry(0.020, 0.009, 0.008), sharedMats.darkSteel, 0, 0.022 + slideH / 2 + 0.004, 0.052);
      addPart(slide, new T.BoxGeometry(0.004, 0.004, 0.002), sharedMats.tritium, -0.006, 0.022 + slideH / 2 + 0.005, 0.057);
      addPart(slide, new T.BoxGeometry(0.004, 0.004, 0.002), sharedMats.tritium, 0.006, 0.022 + slideH / 2 + 0.005, 0.057);
      addPart(slide, new T.BoxGeometry(0.005, 0.009, 0.008), sharedMats.darkSteel, 0, 0.022 + slideH / 2 + 0.004, -0.04 - slideLen / 2 + 0.012);
      addPart(slide, new T.BoxGeometry(0.003, 0.004, 0.002), sharedMats.tritium, 0, 0.022 + slideH / 2 + 0.005, -0.04 - slideLen / 2 + 0.016);
      if (big) addPart(slide, new T.BoxGeometry(0.024, 0.009, 0.16), sharedMats.darkSteel, 0, 0.048, -0.06);
      pg.add(slide);
      vmBolt = slide;

      // Lower frame + underbarrel rail
      addRoundedPart(pg, slideW * 0.92, 0.022, slideLen * 0.92, 0.004, sharedMats.polymer, 0, -0.002, -0.032);
      // Barrel
      addCylZ(pg, big ? 0.012 : 0.0085, big ? 0.012 : 0.0085, slideLen + 0.02, sharedMats.darkSteel, 0, 0.020, -0.05, 14);
      let muzZ = -0.04 - slideLen / 2 - 0.02;
      if (sil) {
        addCylZ(pg, 0.017, 0.017, 0.16, sharedMats.darkSteel, 0, 0.020, muzZ - 0.075, 18);
        for (let i = 0; i < 4; i++) addCylZ(pg, 0.0182, 0.0182, 0.006, sharedMats.gunmetal, 0, 0.020, muzZ - 0.03 - i * 0.032, 18);
        muzZ -= 0.16;
      }
      // Pistol grip
      addRoundedPart(pg, 0.028, 0.105, 0.046, 0.005, sharedMats.polymer, 0, -0.056, 0.036, 0.24, 0, 0);
      if (isMakarov) {
        // Short, squared PM slide, brown grip panels and a visible single-stack magazine base.
        for (const side of [-1, 1]) {
          addRoundedPart(pg, 0.006, 0.068, 0.043, 0.004, sharedMats.wood, side * 0.016, -0.054, 0.036, 0.10, 0, 0);
          const screw = new T.Mesh(new T.SphereGeometry(0.0026, 10, 8), sharedMats.chrome);
          screw.position.set(side * 0.020, -0.042, 0.044); pg.add(screw);
        }
        addRoundedPart(pg, 0.022, 0.040, 0.026, 0.003, sharedMats.darkSteel, 0, -0.105, 0.036, 0.04, 0, 0);
        addRoundedPart(pg, 0.032, 0.006, 0.030, 0.002, sharedMats.gunmetal, 0, -0.127, 0.036);
      }
      // Trigger guard
      addPart(pg, new T.BoxGeometry(0.012, 0.006, 0.048), sharedMats.polymer, 0, -0.034, -0.008);
      addPart(pg, new T.BoxGeometry(0.006, 0.020, 0.006), sharedMats.chrome, 0, -0.020, 0.004, 0.25, 0, 0);

      // Hands
      addGlovedHand(pg, 0.006, -0.046, 0.040, 1, 'pistolR', [Math.PI / 2 - 0.24, 0, Math.PI], 0.94, { dir: [0.42, -0.34, 0.84], up: [0.15, 1, 0] });
      addGlovedHand(pg, -0.016, -0.056, 0.020, -1, 'pistolL', [Math.PI / 2 - 0.26, -0.16, Math.PI + 0.12], 0.95, { dir: [-0.56, -0.30, 0.77], up: [-0.22, 1, 0] });

      vmFlash = buildMuzzleFlash();
      vmFlash.position.set(0, 0.020, muzZ - 0.02);
      vmFlash.scale.setScalar(sil ? 0.45 : big ? 1.25 : 0.85);
      pg.add(vmFlash);

      g.add(pg);
      return g;
    }

    /* ---- LONG GUNS (RIFLES, SMGS, SHOTGUNS, LMGS, SNIPERS) ---- */
    const wg = new T.Group();
    wg.position.set(0.185, -0.135, -0.48);
    wg.rotation.set(0.022, 0.095, -0.018);

    const isAK = wpId === 'ak47';
    const isM4 = wpId === 'm4a1s';
    const isScar = wpId === 'scarl';
    const isFamas = wpId === 'famas';
    const isAug = wpId === 'aug';
    const isSniper = wpId === 'awp' || wpId === 'ssg08' || wpId === 'svd';
    const isScout = wpId === 'ssg08';
    const isShotgun = wpId === 'nova' || wpId === 'benellim4';
    const isLMG = wpId === 'm249';
    const isP90 = wpId === 'p90';
    const isVector = wpId === 'vector';
    const isSMG = ['mp9', 'mac10', 'mp5', 'mp7', 'p90', 'vector'].includes(wpId);
    const hasSil = wpId === 'm4a1s' || wpId === 'mp5';

    const recMat = skinMat || (isScout || isAug || wpId === 'awp' ? sharedMats.olivePoly : isScar ? sharedMats.tanPoly : sharedMats.gunmetal);
    const hgMat = (isAK || wpId === 'svd' || wpId === 'nova') ? sharedMats.wood : (isScout || isAug ? sharedMats.olivePoly : isScar ? sharedMats.tanPoly : sharedMats.polymer);
    const stockMat = (isAK || wpId === 'svd' || wpId === 'nova') ? sharedMats.wood : (isScout || isAug || wpId === 'awp') ? sharedMats.olivePoly : isScar ? sharedMats.tanPoly : sharedMats.polymer;

    // 1. Receiver
    const recLen = isLMG ? 0.34 : isSniper ? 0.30 : isSMG ? 0.24 : 0.28;
    const recH = isLMG ? 0.082 : isP90 ? 0.068 : 0.062;
    const recW = isLMG ? 0.068 : 0.048;
    addRoundedPart(wg, recW, recH, recLen, 0.009, recMat, 0, 0.02, 0.0);
    // Chamfered dust cover and upper receiver catch the scene lights along their edges.
    addRoundedPart(wg, recW * 0.86, 0.018, recLen * 0.94, 0.004, sharedMats.darkSteel, 0, 0.02 + recH / 2 + 0.006, 0.0);
    // Ejection port + metallic bolt carrier (animated on fire!)
    addPart(wg, new T.BoxGeometry(0.010, 0.020, 0.064), sharedMats.darkSteel, recW / 2 - 0.002, 0.030, -0.02);
    const bolt = new T.Group();
    addPart(bolt, new T.BoxGeometry(0.009, 0.016, 0.052), sharedMats.chrome, recW / 2 + 0.001, 0.030, -0.02);
    addPart(bolt, new T.CylinderGeometry(0.005, 0.005, 0.024, 10), sharedMats.chrome, recW / 2 + 0.012, 0.030, -0.035, 0, 0, Math.PI / 2);
    if (isScout) {
      addPart(bolt, new T.CylinderGeometry(0.004, 0.004, 0.028, 10), sharedMats.gunmetal, recW / 2 + 0.025, 0.030, -0.012, 0, 0, Math.PI / 2);
      const knob = new T.Mesh(new T.SphereGeometry(0.007, 12, 10), sharedMats.chrome);
      knob.position.set(recW / 2 + 0.042, 0.030, -0.012); bolt.add(knob);
    }
    wg.add(bolt);
    vmBolt = bolt;

    // Stamped side plates, pins and selector hardware break up the receiver silhouette.
    for (const side of [-1, 1]) {
      addRoundedPart(wg, 0.006, recH * 0.58, recLen * 0.48, 0.002, sharedMats.darkSteel, side * (recW / 2 + 0.002), 0.020, -0.018);
      for (const z of [-0.095, -0.015, 0.067]) {
        const pin = new T.Mesh(new T.SphereGeometry(0.0032, 10, 8), sharedMats.chrome);
        pin.position.set(side * (recW / 2 + 0.006), 0.020, z); wg.add(pin);
      }
      if (isAK) {
        const selector = new T.Mesh(new T.BoxGeometry(0.008, 0.038, 0.010), sharedMats.gunmetal);
        selector.position.set(side * (recW / 2 + 0.009), -0.006, 0.070); selector.rotation.z = side * -0.24; wg.add(selector);
        addRoundedPart(wg, 0.012, 0.012, 0.035, 0.0025, sharedMats.darkSteel, side * (recW / 2 + 0.010), 0.001, 0.073, 0, 0, -0.24);
      }
    }

    // 2. Stock
    addRoundedPart(wg, 0.038, 0.062, isScout ? 0.21 : 0.20, 0.008, stockMat, 0, 0.002, recLen / 2 + 0.095, -0.06, 0, 0);
    addRoundedPart(wg, 0.042, 0.075, 0.018, 0.006, sharedMats.polymer, 0, -0.002, recLen / 2 + 0.195);
    if (isScout) {
      addRoundedPart(wg, 0.046, 0.016, 0.12, 0.006, sharedMats.olivePoly, 0, 0.040, recLen / 2 + 0.075, -0.04, 0, 0);
      addRoundedPart(wg, 0.046, 0.082, 0.012, 0.004, sharedMats.darkSteel, 0, -0.002, recLen / 2 + 0.205);
    }

    // 3. Handguard
    const hgLen = isScout ? 0.20 : isSniper ? 0.24 : isShotgun ? 0.26 : isLMG ? 0.24 : isSMG ? 0.13 : 0.22;
    const hgZ = -recLen / 2 - hgLen / 2;
    if (isP90) {
      // Translucent top-mounted horizontal 50-round magazine with visible brass rounds
      addPart(wg, new T.BoxGeometry(0.046, 0.024, 0.24), sharedMats.clearMag, 0, 0.065, -0.04);
      for (let i = 0; i < 12; i++) {
        addPart(wg, new T.CylinderGeometry(0.0035, 0.0035, 0.036, 8), sharedMats.brass, 0, 0.064, 0.06 - i * 0.018, 0, 0, Math.PI / 2);
      }
      addPart(wg, new T.BoxGeometry(0.052, 0.055, 0.14), sharedMats.polymer, 0, 0.005, -0.15);
    } else if (isVector) {
      // Deep angled Super-V housing
      addPart(wg, new T.BoxGeometry(0.048, 0.11, 0.12), recMat, 0, -0.022, -0.14, 0.22, 0, 0);
      addPart(wg, new T.BoxGeometry(0.044, 0.042, 0.10), sharedMats.polymer, 0, 0.025, -0.16);
    } else {
      addRoundedPart(wg, isLMG ? 0.062 : 0.046, isLMG ? 0.058 : 0.044, hgLen, 0.007, hgMat, 0, 0.014, hgZ);
      // Ventilation slots / M-LOK detail on tactical handguards
      if (!isAK && wpId !== 'svd' && wpId !== 'nova') {
        for (let i = 0; i < 4; i++) {
          const vz = hgZ + hgLen * 0.34 - i * (hgLen * 0.22);
          addPart(wg, new T.BoxGeometry(0.050, 0.012, 0.024), sharedMats.darkSteel, 0, 0.016, vz);
        }
      }
      if (isAK || wpId === 'svd') {
        // Upper wooden handguard + gas tube
        addPart(wg, new T.BoxGeometry(0.036, 0.022, hgLen * 0.72), sharedMats.wood, 0, 0.042, hgZ + 0.02);
        addCylZ(wg, 0.008, 0.008, hgLen * 0.9, sharedMats.darkSteel, 0, 0.044, hgZ - 0.01, 12);
      }
    }

    // 4. Barrel + Muzzle / Suppressor
    const barLen = isSniper ? 0.36 : isShotgun ? 0.32 : isLMG ? 0.28 : isSMG ? 0.11 : 0.20;
    const barZ = -recLen / 2 - (isP90 ? 0.12 : hgLen) - barLen / 2;
    const barR = isSniper ? 0.012 : isShotgun ? 0.015 : 0.010;
    addCylZ(wg, barR, barR * 1.12, barLen, sharedMats.darkSteel, 0, 0.024, barZ, 16);
    if (isShotgun) {
      // Underbarrel tubular magazine
      addCylZ(wg, 0.013, 0.013, barLen + hgLen * 0.7, sharedMats.gunmetal, 0, -0.002, barZ + 0.06, 14);
      // Ribbed pump forend
      for (let i = 0; i < 6; i++) {
        addCylZ(wg, 0.024, 0.024, 0.012, hgMat, 0, -0.002, hgZ + 0.04 - i * 0.022, 14);
      }
    }
    let muzZ = barZ - barLen / 2;
    if (hasSil) {
      addCylZ(wg, 0.021, 0.021, 0.20, sharedMats.darkSteel, 0, 0.024, muzZ - 0.095, 20);
      for (let i = 0; i < 5; i++) addCylZ(wg, 0.0225, 0.0225, 0.007, sharedMats.gunmetal, 0, 0.024, muzZ - 0.025 - i * 0.036, 20);
      muzZ -= 0.20;
    } else {
      // Muzzle brake / flash hider
      addCylZ(wg, barR * 1.45, barR * 1.3, 0.046, sharedMats.gunmetal, 0, 0.024, muzZ - 0.018, 14);
      muzZ -= 0.042;
    }

    // 5. Magazine / Ammo Box
    if (isAK) {
      // One curved stamped magazine replaces the visibly segmented block stack.
      const magMat = new T.MeshStandardMaterial({ color: 0x704323, metalness: 0.28, roughness: 0.46, bumpMap: sharedMats.metalBump, bumpScale: 0.0014 });
      const magShape = new T.Shape();
      magShape.moveTo(0.050, -0.038);
      magShape.quadraticCurveTo(0.099, -0.046, 0.103, -0.090);
      magShape.quadraticCurveTo(0.107, -0.126, 0.073, -0.158);
      magShape.lineTo(0.047, -0.143);
      magShape.quadraticCurveTo(0.078, -0.102, 0.044, -0.060);
      magShape.closePath();
      const magGeo = new T.ExtrudeGeometry(magShape, { depth: 0.034, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.002, bevelSegments: 3, curveSegments: 12 });
      magGeo.translate(0, 0, -0.017);
      const magazine = new T.Mesh(magGeo, magMat); magazine.rotation.y = Math.PI / 2; magazine.castShadow = true; wg.add(magazine);
      addRoundedPart(wg, 0.036, 0.012, 0.062, 0.003, sharedMats.darkSteel, 0, -0.039, -0.065);
      for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
        addPart(wg, new T.BoxGeometry(0.002, 0.042, 0.005), sharedMats.darkSteel, side * 0.0172, -0.078 - i * 0.020, -0.070 - i * 0.008);
      }
    } else if (isLMG) {
      // Huge olive-drab 100-round box mag + gleaming brass bullet belt
      addPart(wg, new T.BoxGeometry(0.095, 0.115, 0.115), sharedMats.olivePoly, -0.01, -0.072, -0.04);
      for (let i = 0; i < 6; i++) {
        addPart(wg, new T.CylinderGeometry(0.0045, 0.0045, 0.034, 8), sharedMats.brass, -0.044, -0.015 + i * 0.006, -0.065 + i * 0.011, 0, 0, 0.7);
      }
    } else if (isFamas || isAug) {
      // Bullpup magazine behind pistol grip
      addPart(wg, new T.BoxGeometry(0.028, 0.12, 0.054), isAug ? sharedMats.clearMag : sharedMats.darkSteel, 0, -0.055, 0.095, -0.12, 0, 0);
    } else if (!isP90 && !isShotgun) {
      const mH = isSniper ? 0.075 : isVector ? 0.155 : 0.125;
      const mZ = isVector ? -0.145 : -0.065;
      addPart(wg, new T.BoxGeometry(0.026, mH, isSMG ? 0.036 : 0.054), sharedMats.darkSteel, 0, -0.01 - mH / 2, mZ, isSMG ? 0.08 : 0.16, 0, 0);
    }

    // 6. Pistol grip + vertical foregrip (MP7, AUG, MP9)
    addRoundedPart(wg, 0.030, 0.095, 0.044, 0.006, sharedMats.polymer, 0, -0.055, 0.055, 0.28, 0, 0);
    if (wpId === 'mp7' || wpId === 'aug' || wpId === 'mp9') {
      addPart(wg, new T.CylinderGeometry(0.013, 0.014, 0.085, 12), sharedMats.polymer, 0, -0.042, hgZ - 0.01);
    }

    // 7. Top Picatinny Rail & Optics / Sights
    const topY = 0.02 + recH / 2 + 0.015;
    if (isFamas) {
      // Tall FAMAS carrying handle
      addPart(wg, new T.BoxGeometry(0.026, 0.012, 0.24), sharedMats.polymer, 0, topY + 0.038, -0.03);
      addPart(wg, new T.BoxGeometry(0.024, 0.042, 0.016), sharedMats.polymer, 0, topY + 0.018, 0.07);
      addPart(wg, new T.BoxGeometry(0.024, 0.042, 0.016), sharedMats.polymer, 0, topY + 0.018, -0.13);
      addRedDotSight(wg, 0, topY + 0.048, -0.02);
    } else {
      addPicatinnyRail(wg, 0, topY, recLen * 0.42, -recLen * 0.45 - (isM4 || isScar ? hgLen * 0.7 : 0), isM4 || isScar ? 14 : 9);
      if (isSniper || isAug) {
        addSniperScope(wg, 0, topY + 0.038, -0.02, wpId === 'awp');
      } else if (isM4 || isScar || isLMG || wpId === 'mp7' || isVector || isP90 || wpId === 'mp9') {
        addRedDotSight(wg, 0, topY + 0.008, -0.01);
      } else {
        // Detailed iron sights with tritium dots
        addPart(wg, new T.BoxGeometry(0.022, 0.018, 0.014), sharedMats.darkSteel, 0, topY + 0.011, 0.09);
        addPart(wg, new T.BoxGeometry(0.004, 0.004, 0.003), sharedMats.tritium, -0.007, topY + 0.013, 0.098);
        addPart(wg, new T.BoxGeometry(0.004, 0.004, 0.003), sharedMats.tritium, 0.007, topY + 0.013, 0.098);
        addPart(wg, new T.BoxGeometry(0.010, 0.026, 0.014), sharedMats.darkSteel, 0, 0.037, muzZ + 0.065);
      }
    }

    // 8. Gloved Hands (right on pistol grip, left supporting handguard)
    addGlovedHand(wg, 0.010, -0.064, 0.074, 1, 'pgrip', [Math.PI / 2 - 0.22, 0, Math.PI], 0.95, { dir: [0.46, -0.40, 0.79], up: [0.15, 1, 0] });
    addGlovedHand(wg, -0.018, -0.016, isP90 ? -0.15 : hgZ - 0.030, -1, 'support', [0.06, 0.12, 0.30], 0.98, { dir: [-0.52, -0.40, 0.76], up: [-0.32, 1, 0] });

    // 9. 3D Muzzle Flash
    vmFlash = buildMuzzleFlash();
    vmFlash.position.set(0, 0.024, muzZ - 0.03);
    vmFlash.scale.setScalar(hasSil ? 0.35 : isSniper || isLMG || isShotgun ? 1.35 : 0.95);
    wg.add(vmFlash);

    g.add(wg);
    return g;
  }

  function ensureViewmodel(wpId, sk, heldNade) {
    const key = (heldNade ? 'nade:' + heldNade : wpId) + '|' + (sk ? (sk.c1 + sk.c2 + sk.pat) : 'def') + '|g:' + gloveKey;
    if (key === vmCurrentKey && vmWeaponGroup) return;
    vmCurrentKey = key;
    if (vmWeaponGroup) vmRoot.remove(vmWeaponGroup);
    vmWeaponGroup = buildWeapon3D(wpId, sk, heldNade);
    vmRoot.add(vmWeaponGroup);
  }

  /* ================= 3D TACTICAL OPERATORS ================= */
  function createOperatorRig(team) {
    const isA = team === 'A';
    const vestMat = new T.MeshStandardMaterial({ color: isA ? 0x1d4e89 : 0x8c2320, metalness: 0.18, roughness: 0.62 });
    const visorMat = new T.MeshStandardMaterial({
      color: isA ? 0x38bdf8 : 0xff7033,
      emissive: isA ? 0x1d88d8 : 0xd44010,
      emissiveIntensity: 0.95,
      metalness: 0.6, roughness: 0.15
    });
    const suitMat = new T.MeshStandardMaterial({ color: 0x262c36, metalness: 0.1, roughness: 0.78 });
    const bootMat = sharedMats.darkSteel;

    const root = new T.Group();
    const body = new T.Group();
    root.add(body);

    // Legs (pivoted at hip)
    const makeLeg = (sx) => {
      const leg = new T.Group();
      leg.position.set(sx * 0.13, 0.78, 0);
      addPart(leg, new T.CylinderGeometry(0.088, 0.075, 0.42, 12), suitMat, 0, -0.21, 0);
      addPart(leg, new T.BoxGeometry(0.11, 0.11, 0.12), bootMat, 0, -0.42, -0.02); // knee pad
      addPart(leg, new T.CylinderGeometry(0.072, 0.064, 0.32, 12), suitMat, 0, -0.56, 0);
      addPart(leg, new T.BoxGeometry(0.15, 0.14, 0.25), bootMat, 0, -0.71, -0.04); // combat boot
      body.add(leg);
      return leg;
    };
    const legL = makeLeg(-1);
    const legR = makeLeg(1);

    // Torso & armored plate carrier
    const torso = new T.Group();
    torso.position.set(0, 0.80, 0);
    body.add(torso);
    addPart(torso, new T.BoxGeometry(0.44, 0.11, 0.26), bootMat, 0, 0.02, 0); // tactical belt
    addPart(torso, new T.BoxGeometry(0.48, 0.54, 0.29), vestMat, 0, 0.33, 0); // plate carrier
    // Chest magazine pouches
    for (let i = -1; i <= 1; i++) {
      addPart(torso, new T.BoxGeometry(0.10, 0.16, 0.07), bootMat, i * 0.12, 0.26, -0.16);
    }
    // Shoulder pads
    addPart(torso, new T.SphereGeometry(0.12, 12, 10), vestMat, -0.29, 0.52, 0);
    addPart(torso, new T.SphereGeometry(0.12, 12, 10), vestMat, 0.29, 0.52, 0);

    // Arms aiming forward (-Z)
    const armL = new T.Group();
    armL.position.set(-0.29, 0.48, -0.04);
    addCylZ(armL, 0.065, 0.072, 0.44, suitMat, 0.08, -0.06, -0.20, 10);
    torso.add(armL);
    const armR = new T.Group();
    armR.position.set(0.29, 0.48, -0.04);
    addCylZ(armR, 0.065, 0.072, 0.44, suitMat, -0.06, -0.06, -0.20, 10);
    torso.add(armR);

    // Held 3D rifle
    const gun = new T.Group();
    gun.position.set(0.14, 0.39, -0.44);
    addPart(gun, new T.BoxGeometry(0.065, 0.095, 0.46), sharedMats.gunmetal, 0, 0, 0);
    addCylZ(gun, 0.018, 0.020, 0.34, sharedMats.darkSteel, 0, 0.015, -0.34, 10);
    addPart(gun, new T.BoxGeometry(0.042, 0.15, 0.075), sharedMats.darkSteel, 0, -0.10, -0.06, 0.2, 0, 0);
    torso.add(gun);

    // Head, tactical rounded helmet & curved glowing visor
    const head = new T.Group();
    head.position.set(0, 0.74, 0);
    addPart(head, new T.SphereGeometry(0.145, 16, 12), suitMat, 0, 0, 0);
    addPart(head, new T.SphereGeometry(0.172, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), suitMat, 0, 0.04, 0);
    addPart(head, new T.BoxGeometry(0.24, 0.078, 0.08), visorMat, 0, 0.015, -0.13);
    torso.add(head);

    root.traverse((obj) => {
      if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = true; }
    });
    return { root, body, legL, legR, torso, team };
  }

  /* ================= RENDER FRAME ================= */
  function renderFrame(state) {
    if (!renderer || !worldScene || !worldCam) return;
    const {
      ME, WP, sk, glove, heldNade, VM, now,
      remotePlayers, localBots, tracers, sparks, impactDecals, nadeProj, nadeFx
    } = state;
    setGlove(glove || null);

    const eyeY = ME.y + 1.58 - 0.45 * (ME.eyeK || 0) + Math.sin(ME.bob) * 0.026 * (1 - 0.5 * (ME.eyeK || 0));
    const wp = WP[ME.wp] || WP.ak47;
    let fov = (ME.scoped && wp && wp.zoom) ? wp.zoom : 72;
    const asp = renderer.domElement.width / Math.max(1, renderer.domElement.height);
    if (asp < 1) {
      const fr = fov * Math.PI / 180;
      const hf = 2 * Math.atan(Math.tan(fr / 2) * 0.78);
      fov = Math.min(106, (2 * Math.atan(Math.tan(hf / 2) / asp)) * 180 / Math.PI);
    }
    if (Math.abs(worldCam.fov - fov) > 0.05) {
      worldCam.fov = fov;
      worldCam.updateProjectionMatrix();
    }
    worldCam.position.set(ME.x, eyeY, ME.z);
    worldCam.rotation.set(ME.pitch, ME.yaw, 0, 'YXZ');
    worldCam.updateMatrixWorld();

    if (skyMesh) skyMesh.position.copy(worldCam.position);

    // Muzzle flash light in world
    if (ME.muzzlePulse > 0.05) {
      muzzleWorldLight.position.set(ME.x, eyeY - 0.1, ME.z);
      muzzleWorldLight.intensity = ME.muzzlePulse * 2.4;
    } else {
      muzzleWorldLight.intensity = 0;
    }

    // Sync operators (bots + remote players)
    const activeKeys = new Set();
    const tSec = now * 0.001;
    const syncOp = (key, p) => {
      if (!p.alive) return;
      activeKeys.add(key);
      let rig = opPool.get(key);
      if (!rig || rig.team !== p.team) {
        if (rig) worldScene.remove(rig.root);
        rig = createOperatorRig(p.team);
        opPool.set(key, rig);
        worldScene.add(rig.root);
      }
      rig.root.visible = true;
      rig.root.position.set(p.x, p.y, p.z);
      rig.root.rotation.y = p.yaw || 0;
      const stride = p.moving ? Math.sin(tSec * 10) * 0.45 : 0;
      rig.legL.rotation.x = stride;
      rig.legR.rotation.x = -stride;
      rig.body.scale.y = p.crouch ? 0.78 : 1.0;
    };
    let bi = 0;
    for (const bot of localBots) syncOp('bot_' + (bi++), bot);
    for (const [id, rp] of remotePlayers.entries()) syncOp('rp_' + id, rp);
    for (const [k, rig] of opPool.entries()) {
      if (!activeKeys.has(k)) rig.root.visible = false;
    }

    // Rebuild dynamic FX group (tracers, sparks, grenades, smoke, fire, decals)
    while (dynGroup.children.length) dynGroup.remove(dynGroup.children[0]);

    for (const tr of tracers) {
      const mx = (tr.x1 + tr.x2) * 0.5, my = (tr.y1 + tr.y2) * 0.5, mz = (tr.z1 + tr.z2) * 0.5;
      const len = Math.min(45, Math.hypot(tr.x2 - tr.x1, tr.y2 - tr.y1, tr.z2 - tr.z1));
      const m = new T.Mesh(sharedGeos.box, sharedMats.tracerMat);
      m.position.set(mx, my, mz);
      m.scale.set(0.025, 0.025, len);
      m.lookAt(tr.x2, tr.y2, tr.z2);
      dynGroup.add(m);
    }
    for (const sp of sparks) {
      const isBlood = sp.col && sp.col[1] < 0.5;
      const m = new T.Mesh(sharedGeos.sph, isBlood ? sharedMats.bloodSparkMat : sharedMats.sparkMat);
      m.position.set(sp.x, sp.y, sp.z);
      m.scale.setScalar(0.045 * Math.min(1, sp.t * 4));
      dynGroup.add(m);
    }
    for (const dc of impactDecals) {
      const m = new T.Mesh(sharedGeos.box, sharedMats.decalMat);
      m.position.set(dc.x, dc.y, dc.z);
      m.scale.set(dc.r, dc.r, dc.r);
      dynGroup.add(m);
    }
    for (const p of nadeProj) {
      const m = new T.Mesh(sharedGeos.sph, sharedMats.olivePoly);
      m.position.set(p.x, p.y, p.z);
      m.scale.setScalar(0.11);
      dynGroup.add(m);
    }
    for (const fx of nadeFx) {
      if (fx.kind === 'smoke') {
        const age = (now - fx.start) / 1000;
        const grow = Math.min(1, age / 0.8);
        const r = fx.radius * grow;
        const m = new T.Mesh(sharedGeos.sph, sharedMats.smokeMat);
        m.position.set(fx.x, fx.y + r * 0.45, fx.z);
        m.scale.set(r, r * 0.82, r);
        dynGroup.add(m);
      } else if (fx.kind === 'fire') {
        const pulse = 0.88 + Math.sin(tSec * 14 + fx.x) * 0.14;
        const m = new T.Mesh(sharedGeos.sph, sharedMats.fireMat);
        m.position.set(fx.x, fx.y + 0.35, fx.z);
        m.scale.set(fx.radius * 0.72 * pulse, 0.45 * pulse, fx.radius * 0.72 * pulse);
        dynGroup.add(m);
      }
    }

    // Pass 1: Render World
    renderer.clear();
    renderer.render(worldScene, worldCam);

    // Pass 2: Render First-Person 3D Weapon Viewmodel
    if (ME.alive && !ME.scoped) {
      ensureViewmodel(ME.wp, sk, heldNade);

      // Smooth viewmodel animations (bob, recoil kick, draw, reload, inspect, knife slash)
      const drawK = Math.max(0, 1 - (VM.drawT || 1) / 0.24);
      const bobX = Math.cos(ME.bob) * 0.008 * (ME.movingNow ? 1 : 0.15);
      const bobY = Math.abs(Math.sin(ME.bob)) * -0.011 * (ME.movingNow ? 1 : 0.12);
      const rec = ME.recoil || 0;
      const relT = ME.reloading > 0 ? Math.sin(Math.min(1, ME.reloading) * Math.PI) : 0;
      const slash = ME.swing || 0;

      const butterflyMotion = vmWeaponGroup && vmWeaponGroup.userData.butterflyMotion;
      if (butterflyMotion) {
        const inspectP = VM.inspectAt >= 0 ? (now - VM.inspectAt) / 2400 : -1;
        if (inspectP >= 0 && inspectP <= 1) {
          const p = inspectP, eased = p * p * (3 - 2 * p), arc = Math.sin(p * Math.PI);
          const fingerFlick = Math.sin(p * Math.PI * 4) * arc;
          // Three timed rolls around the planted grip, with two open-and-catch handle beats.
          butterflyMotion.pivot.rotation.set(
            Math.sin(p * Math.PI * 2) * 0.16,
            arc * 0.30,
            Math.PI * 6 * eased + Math.sin(p * Math.PI * 6) * arc * 0.12
          );
          butterflyMotion.handles[0].rotation.set(fingerFlick * 1.22, 0, fingerFlick * 0.25);
          butterflyMotion.handles[1].rotation.set(-fingerFlick * 1.08, 0, -fingerFlick * 0.20);
        } else {
          butterflyMotion.pivot.rotation.set(0, 0, 0);
          butterflyMotion.handles[0].rotation.set(0, 0, 0);
          butterflyMotion.handles[1].rotation.set(0, 0, 0);
        }
      }

      let inspRotY = 0, inspRotZ = 0, inspX = 0;
      if (VM.inspectAt >= 0) {
        const p = (now - VM.inspectAt) / 2200;
        if (p >= 0 && p <= 1) {
          const k = Math.sin(p * Math.PI);
          inspRotY = k * 0.72;
          inspRotZ = k * 0.28;
          inspX = -k * 0.06;
        }
      }

      vmRoot.position.set(
        bobX + inspX - (VM.swayX || 0) * 0.015,
        bobY - drawK * 0.22 - relT * 0.14 - (VM.swayY || 0) * 0.012,
        rec * 0.38 - slash * 0.14
      );
      vmRoot.rotation.set(
        rec * 1.15 - drawK * 0.45 - relT * 0.42 - slash * 0.45,
        inspRotY + slash * (VM.slashSide || 1) * 0.55,
        inspRotZ + relT * 0.32 - (VM.swayX || 0) * 0.06
      );

      if (vmBolt) {
        vmBolt.position.z = Math.min(0.055, rec * 0.48);
      }
      if (vmFlash) {
        vmFlash.visible = ME.muzzlePulse > 0.35;
        if (vmFlash.visible) vmFlash.rotation.z = Math.random() * Math.PI;
      }
      vmMuzzleLight.intensity = ME.muzzlePulse > 0.1 ? ME.muzzlePulse * 2.8 : 0;

      renderer.clearDepth();
      renderer.render(vmScene, vmCam);
    }
  }

  function project(x, y, z, W, H) {
    if (!worldCam) return null;
    const v = new T.Vector3(x, y, z);
    const d = v.distanceTo(worldCam.position);
    v.project(worldCam);
    if (v.z > 1) return null;
    return {
      x: (v.x * 0.5 + 0.5) * W,
      y: (-v.y * 0.5 + 0.5) * H,
      d
    };
  }

  return { init, resize, loadMap, renderFrame, project, setGlove, setDoorOpen };
})();
