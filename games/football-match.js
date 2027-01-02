/* 3D-матч «Футбол»: стадион, игроки, мяч, камеры и повторы. */
(function (global) {
  'use strict';
  const PITCH_L = 105, PITCH_W = 68, GOAL_W = 7.32, GOAL_H = 2.44;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  let renderer, scene, camera, canvas, quality = 'medium', ready = false;
  let pitchMesh, ballMesh, crowd = null, nets = [], lights = [];
  let actors = [], match = null, hooks = {};
  let camMode = 'broadcast', camT = 0, replay = null, introT = 0;
  let shared = null;
  const clock3 = { last: performance.now() };

  function qset() {
    if (quality === 'low') return { pr: 1, shadow: false, crowd: 280, segs: 8, aa: false };
    if (quality === 'high') return { pr: Math.min(1.75, devicePixelRatio || 1), shadow: true, crowd: 900, segs: 14, aa: true };
    return { pr: Math.min(1.25, devicePixelRatio || 1), shadow: true, crowd: 520, segs: 10, aa: true };
  }

  function detectQuality() {
    const mem = navigator.deviceMemory || 4;
    const coarse = matchMedia('(pointer:coarse)').matches;
    if (mem <= 3 || (coarse && Math.min(innerWidth, innerHeight) < 420)) return 'low';
    if (!coarse && mem >= 8) return 'high';
    return 'medium';
  }

  function makeCanvas(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = quality === 'low' ? 1 : 4;
    if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function grassTexture() {
    return makeCanvas(1024, 512, (g, w, h) => {
      for (let i = 0; i < 16; i++) {
        g.fillStyle = i % 2 ? '#1f8f3e' : '#187536';
        g.fillRect(i * w / 16, 0, w / 16 + 1, h);
      }
      for (let i = 0; i < 1800; i++) {
        g.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.04) + ')';
        g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
      g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 4;
      const X = x => x / PITCH_L * w, Z = z => z / PITCH_W * h;
      g.strokeRect(X(0.4), Z(0.4), X(PITCH_L - 0.8), Z(PITCH_W - 0.8));
      g.beginPath(); g.moveTo(X(52.5), Z(0.4)); g.lineTo(X(52.5), Z(PITCH_W - 0.4)); g.stroke();
      g.beginPath(); g.ellipse(X(52.5), Z(34), X(9.15) - X(0), Z(9.15) - Z(0), 0, 0, Math.PI * 2); g.stroke();
      g.strokeRect(X(0.4), Z(34 - 20.16), X(16.5), Z(40.32) - Z(0));
      g.strokeRect(X(PITCH_L - 16.5), Z(34 - 20.16), X(16.5), Z(40.32) - Z(0));
      g.strokeRect(X(0.4), Z(34 - 9.16), X(5.5), Z(18.32) - Z(0));
      g.strokeRect(X(PITCH_L - 5.5), Z(34 - 9.16), X(5.5), Z(18.32) - Z(0));
    });
  }

  function faceTexture(p) {
    return makeCanvas(128, 128, (g, w, h) => {
      g.fillStyle = p.skin; g.fillRect(0, 0, w, h);
      g.fillStyle = p.hair;
      g.beginPath(); g.ellipse(64, 28, 46, 28, 0, Math.PI, 0); g.fill();
      g.fillStyle = '#fff';
      g.beginPath(); g.ellipse(46, 58, 10, 7, 0, 0, 7); g.ellipse(82, 58, 10, 7, 0, 0, 7); g.fill();
      g.fillStyle = '#2a2118';
      g.beginPath(); g.arc(47, 59, 3.4, 0, 7); g.arc(83, 59, 3.4, 0, 7); g.fill();
      g.strokeStyle = '#3a2a20'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(36, 48); g.quadraticCurveTo(46, 44, 56, 48); g.moveTo(72, 48); g.quadraticCurveTo(82, 44, 92, 48); g.stroke();
      g.fillStyle = 'rgba(120,70,50,.35)';
      g.beginPath(); g.ellipse(64, 72, 5, 8, 0, 0, 7); g.fill();
      g.strokeStyle = '#8a4038'; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(50, 90); g.quadraticCurveTo(64, 98, 78, 90); g.stroke();
    });
  }

  function kitTexture(kit, num, name, gk) {
    return makeCanvas(256, 256, (g, w, h) => {
      g.fillStyle = gk ? '#f0a020' : kit.c1; g.fillRect(0, 0, w, h);
      g.fillStyle = kit.c2; g.fillRect(0, 28, w, 16);
      g.fillStyle = kit.stripe ? kit.c2 : 'transparent';
      if (kit.stripe) for (let x = 0; x < w; x += 28) g.fillRect(x, 0, 14, h);
      g.fillStyle = '#fff'; g.font = 'bold 78px sans-serif'; g.textAlign = 'center';
      g.fillText(String(num), 128, 150);
      g.font = 'bold 22px sans-serif';
      const short = (name || '').split(' ').slice(-1)[0].slice(0, 12);
      g.fillText(short, 128, 196);
    });
  }

  function ensureShared() {
    if (shared) return;
    const s = qset().segs;
    shared = {
      thigh: new THREE.CapsuleGeometry(0.09, 0.34, 4, s),
      shin: new THREE.CapsuleGeometry(0.075, 0.32, 4, s),
      arm: new THREE.CapsuleGeometry(0.06, 0.28, 4, s),
      torso: new THREE.CapsuleGeometry(0.22, 0.38, 4, s),
      head: new THREE.SphereGeometry(0.16, s, s),
      boot: new THREE.BoxGeometry(0.12, 0.07, 0.24),
      ball: new THREE.SphereGeometry(0.22, 16, 12)
    };
  }

  function skinTone(seed) {
    const tones = ['#f1c7a1', '#e0ac7a', '#c68642', '#8d5524', '#5c3a21', '#f6d7b0'];
    return tones[seed % tones.length];
  }
  function hairColor(seed) {
    return ['#1a120c', '#3b2414', '#6b4423', '#c2a15a', '#111111', '#4a2c1a'][seed % 6];
  }

  function buildPlayer(card, kit, gk, idx) {
    ensureShared();
    const seed = (card.name || '').length * 17 + idx * 13 + (card.ovr || 70);
    const look = { skin: skinTone(seed), hair: hairColor(seed + 3), hairStyle: seed % 3 };
    const root = new THREE.Group();
    const matSkin = new THREE.MeshStandardMaterial({ color: look.skin, roughness: 0.62 });
    const matKit = new THREE.MeshStandardMaterial({ map: kitTexture(kit, card.num || idx + 1, card.name, gk), roughness: 0.55 });
    const matShort = new THREE.MeshStandardMaterial({ color: kit.c2, roughness: 0.6 });
    const matBoot = new THREE.MeshStandardMaterial({ color: '#151515', roughness: 0.4 });
    const matHair = new THREE.MeshStandardMaterial({ color: look.hair, roughness: 0.8 });
    const matFace = new THREE.MeshStandardMaterial({ map: faceTexture(look), roughness: 0.58 });

    const hips = new THREE.Group(); hips.position.y = 0.92; root.add(hips);
    const torso = new THREE.Mesh(shared.torso, matKit); torso.position.y = 0.28; torso.castShadow = true; hips.add(torso);
    const head = new THREE.Mesh(shared.head, matSkin); head.position.y = 0.72; head.castShadow = true; hips.add(head);
    const faceMap = faceTexture(look); faceMap.flipY = false;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.26), new THREE.MeshBasicMaterial({ map: faceMap, transparent: true }));
    face.position.set(0, 0.70, 0.19); face.scale.y = -1; hips.add(face);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.165, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), matHair);
    hair.position.y = 0.76; hips.add(hair);

    function limb(geo, mat, x, y) {
      const pivot = new THREE.Group(); pivot.position.set(x, y, 0); hips.add(pivot);
      const mesh = new THREE.Mesh(geo, mat); mesh.position.y = -0.2; mesh.castShadow = true; pivot.add(mesh);
      return pivot;
    }
    const lArm = limb(shared.arm, matKit, -0.28, 0.46);
    const rArm = limb(shared.arm, matKit, 0.28, 0.46);
    const lThigh = new THREE.Group(); lThigh.position.set(-0.1, 0.0, 0); hips.add(lThigh);
    const rThigh = new THREE.Group(); rThigh.position.set(0.1, 0.0, 0); hips.add(rThigh);
    const lShin = new THREE.Group(); lShin.position.y = -0.4; lThigh.add(lShin);
    const rShin = new THREE.Group(); rShin.position.y = -0.4; rThigh.add(rShin);
    [[lThigh, matShort], [rThigh, matShort]].forEach(([p, m]) => { const mesh = new THREE.Mesh(shared.thigh, m); mesh.position.y = -0.2; mesh.castShadow = true; p.add(mesh); });
    [[lShin, matSkin], [rShin, matSkin]].forEach(([p, m]) => { const mesh = new THREE.Mesh(shared.shin, m); mesh.position.y = -0.2; mesh.castShadow = true; p.add(mesh); });
    const lBoot = new THREE.Mesh(shared.boot, matBoot); lBoot.position.set(0, -0.42, 0.04); lShin.add(lBoot);
    const rBoot = new THREE.Mesh(shared.boot, matBoot); rBoot.position.set(0, -0.42, 0.04); rShin.add(rBoot);

    const ring = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.5, 20), new THREE.MeshBasicMaterial({ color: 0xffe14a, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.visible = false; root.add(ring);

    scene.add(root);
    return { root, hips, torso, head, lArm, rArm, lThigh, rThigh, lShin, rShin, ring, look };
  }

  function buildStadium() {
    const q = qset();
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(PITCH_L, PITCH_W), new THREE.MeshStandardMaterial({ map: grassTexture(), roughness: 0.9 }));
    grass.rotation.x = -Math.PI / 2; grass.position.set(PITCH_L / 2, 0, PITCH_W / 2); grass.receiveShadow = true;
    scene.add(grass); pitchMesh = grass;

    const apron = new THREE.Mesh(new THREE.PlaneGeometry(PITCH_L + 18, PITCH_W + 16), new THREE.MeshStandardMaterial({ color: 0x14632c, roughness: 1 }));
    apron.rotation.x = -Math.PI / 2; apron.position.set(PITCH_L / 2, -0.02, PITCH_W / 2); apron.receiveShadow = true; scene.add(apron);

    const standMat = new THREE.MeshStandardMaterial({ color: 0x2a3148, roughness: 0.85 });
    function stand(x, z, w, d, h) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), standMat);
      m.position.set(x, h / 2, z); m.receiveShadow = true; scene.add(m);
    }
    stand(PITCH_L / 2, -6.5, PITCH_L + 16, 8, 7);
    stand(PITCH_L / 2, PITCH_W + 6.5, PITCH_L + 16, 8, 7);
    stand(-6.5, PITCH_W / 2, 8, PITCH_W + 8, 6);
    stand(PITCH_L + 6.5, PITCH_W / 2, 8, PITCH_W + 8, 6);

    const n = q.crowd;
    const geo = new THREE.BoxGeometry(0.28, 0.42, 0.22);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.7 });
    crowd = new THREE.InstancedMesh(geo, mat, n);
    crowd.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const side = i % 4;
      let x, z;
      if (side === 0) { x = 4 + (i * 17) % (PITCH_L - 4); z = -2.4 - (i % 5) * 0.55; }
      else if (side === 1) { x = 4 + (i * 19) % (PITCH_L - 4); z = PITCH_W + 2.4 + (i % 5) * 0.55; }
      else if (side === 2) { x = -2.3 - (i % 4) * 0.5; z = 4 + (i * 11) % (PITCH_W - 4); }
      else { x = PITCH_L + 2.3 + (i % 4) * 0.5; z = 4 + (i * 13) % (PITCH_W - 4); }
      dummy.position.set(x, 2.1 + (i % 5) * 0.7, z);
      dummy.scale.set(1.3, 1.5, 1.3);
      dummy.updateMatrix(); crowd.setMatrixAt(i, dummy.matrix);
      col.setHSL((i * 0.07) % 1, 0.45, 0.48); crowd.setColorAt(i, col);
      crowd.userData.base = crowd.userData.base || [];
      crowd.userData.base.push(dummy.position.y);
    }
    crowd.instanceMatrix.needsUpdate = true;
    if (crowd.instanceColor) crowd.instanceColor.needsUpdate = true;
    scene.add(crowd);

    function goal(x, dir) {
      const postMat = new THREE.MeshStandardMaterial({ color: 0xf4f7ff, roughness: 0.35, metalness: 0.15 });
      const z1 = 34 - GOAL_W / 2, z2 = 34 + GOAL_W / 2;
      const post = (z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, GOAL_H, 8), postMat); m.position.set(x, GOAL_H / 2, z); m.castShadow = true; scene.add(m); };
      post(z1); post(z2);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, GOAL_W, 8), postMat);
      bar.rotation.x = Math.PI / 2; bar.position.set(x, GOAL_H, 34); scene.add(bar);
      const netGeo = new THREE.PlaneGeometry(GOAL_W, GOAL_H, 12, 8);
      const net = new THREE.Mesh(netGeo, new THREE.MeshStandardMaterial({ color: 0xe7eef8, transparent: true, opacity: 0.22, side: THREE.DoubleSide, roughness: 0.8, wireframe: true }));
      net.position.set(x + dir * 1.15, GOAL_H / 2, 34);
      net.rotation.y = Math.PI / 2;
      scene.add(net);
      nets.push({ mesh: net, x, dir, bulge: 0, hitZ: 34, hitY: 1.2 });
    }
    goal(0, -1); goal(PITCH_L, 1);

    [[8, -10], [PITCH_L - 8, -10], [8, PITCH_W + 10], [PITCH_L - 8, PITCH_W + 10]].forEach(([x, z]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 14, 8), new THREE.MeshStandardMaterial({ color: 0x8899aa }));
      pole.position.set(x, 7, z); scene.add(pole);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.3, 0.8), new THREE.MeshStandardMaterial({ color: 0xfff6d2, emissive: 0xfff1b0, emissiveIntensity: 0.8 }));
      lamp.position.set(x, 14.1, z); scene.add(lamp);
      if (qset().shadow) {
        const spot = new THREE.SpotLight(0xfff4d6, 0.55, 80, 0.7, 0.4, 1);
        spot.position.set(x, 14, z); spot.target.position.set(PITCH_L / 2, 0, PITCH_W / 2);
        scene.add(spot); scene.add(spot.target); lights.push(spot);
      }
    });

    const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 16, 12), new THREE.MeshBasicMaterial({ color: 0x8eb6e0, side: THREE.BackSide }));
    scene.add(sky);
  }

  function applyQuality(next) {
    quality = next || quality;
    if (!renderer) return;
    const q = qset();
    renderer.setPixelRatio(q.pr);
    renderer.shadowMap.enabled = q.shadow;
    renderer.setSize(innerWidth, innerHeight, false);
  }

  function init(cv, options) {
    canvas = cv; hooks = options || {};
    quality = (options && options.quality) || detectQuality();
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: qset().aa, powerPreference: 'high-performance' });
    renderer.setPixelRatio(qset().pr);
    renderer.setSize(innerWidth, innerHeight, false);
    renderer.shadowMap.enabled = qset().shadow;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x8eb6e0, 70, 160);
    camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 240);
    scene.add(new THREE.HemisphereLight(0xddeeff, 0x3d6b3a, 0.72));
    const sun = new THREE.DirectionalLight(0xfff3d6, 1.05);
    sun.position.set(30, 42, -18); sun.castShadow = qset().shadow;
    sun.shadow.mapSize.set(quality === 'high' ? 1024 : 512, quality === 'high' ? 1024 : 512);
    sun.shadow.camera.left = -40; sun.shadow.camera.right = 40; sun.shadow.camera.top = 40; sun.shadow.camera.bottom = -40;
    scene.add(sun);
    buildStadium();
    const ballTex = makeCanvas(128, 128, (g) => {
      g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, 128, 128);
      g.fillStyle = '#1b1b1b';
      g.beginPath(); g.arc(64, 64, 16, 0, 7); g.fill();
      g.strokeStyle = '#222'; g.lineWidth = 3;
      for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(64, 64, 28, i, i + 0.8); g.stroke(); }
    });
    ballMesh = new THREE.Mesh(shared ? shared.ball : new THREE.SphereGeometry(0.22, 16, 12), new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.45 }));
    ballMesh.castShadow = true; scene.add(ballMesh);
    ready = true;
    addEventListener('resize', onResize);
  }

  function onResize() {
    if (!renderer) return;
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    applyQuality(quality);
  }

  function clearActors() {
    actors.forEach(a => scene.remove(a.view.root));
    actors = [];
  }

  function start(data) {
    if (!ready) return;
    clearActors();
    match = data;
    match.ball.spin = match.ball.spin || 0;
    match.history = [];
    data.players.forEach((p, i) => {
      p.view = buildPlayer(p.card, p.kit, p.gk, i);
      p.anim = 'idle'; p.animT = 0; p.act = null;
      actors.push(p);
    });
    camMode = 'intro'; introT = 3.2; replay = null;
    syncViews(0);
  }

  function stop() { clearActors(); match = null; replay = null; camMode = 'broadcast'; }

  function setQuality(q) { quality = q; applyQuality(q); }

  function record() {
    if (!match) return;
    match.history.push({
      t: match.clock,
      ball: { x: match.ball.x, y: match.ball.y, z: match.ball.z },
      players: match.players.map(p => ({ x: p.x, y: p.y, face: p.face, anim: p.anim }))
    });
    if (match.history.length > 180) match.history.shift();
  }

  function startReplay(scorer) {
    replay = { t: 0, dur: 5.4, frames: match.history.slice(), scorer, skip: false, goalX: match.ball.x > 52 ? PITCH_L : 0 };
    camMode = 'replay';
  }
  function skipReplay() { if (replay) replay.skip = true; }

  function forceGoal(team) {
    if (!match) return;
    const side = team == null ? 0 : team;
    match.ball.owner = null;
    match.ball.x = side === 0 ? PITCH_L + 0.4 : -0.4;
    match.ball.y = 34; match.ball.z = 1.1;
    match.ball.vx = side === 0 ? 8 : -8; match.ball.vy = 0; match.ball.vz = 0;
    match.ball.lastTeam = side;
    match.pendingGoal = side;
  }

  function forceDive() {
    if (!match) return;
    const gk = match.players.find(p => p.gk && p.team === 1);
    if (gk) { gk.act = 'diveR'; gk.animT = 0.9; }
    camMode = 'close';
    match.closeTarget = gk;
  }
  function forceCloseup() {
    if (!match) return;
    const p = match.players.find(q => q.ctrl) || match.players[9];
    camMode = 'close'; match.closeTarget = p;
  }

  function animateCrowd(t) {
    if (!crowd) return;
    const dummy = new THREE.Object3D();
    const n = crowd.count;
    const step = quality === 'low' ? 3 : 1;
    for (let i = 0; i < n; i += step) {
      crowd.getMatrixAt(i, dummy.matrix);
      dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale);
      dummy.position.y = (crowd.userData.base[i] || 1.4) + Math.sin(t * 3 + i) * 0.05;
      dummy.updateMatrix(); crowd.setMatrixAt(i, dummy.matrix);
    }
    crowd.instanceMatrix.needsUpdate = true;
  }

  function deformNets(dt) {
    nets.forEach(n => {
      n.bulge = Math.max(0, n.bulge - dt * 1.4);
      const pos = n.mesh.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i);
        const dz = n.bulge * Math.max(0, 1 - Math.hypot(x - (n.hitZ - 34), y - (n.hitY - GOAL_H / 2)) / 2.2);
        pos.setZ(i, dz);
      }
      pos.needsUpdate = true;
    });
  }

  function hitNet(ball) {
    nets.forEach(n => {
      if (Math.abs(ball.x - n.x) < 1.6 && Math.abs(ball.y - 34) < GOAL_W / 2 + 0.4) {
        n.bulge = 0.85; n.hitZ = ball.y; n.hitY = ball.z;
      }
    });
  }

  function pose(p, dt) {
    const v = p.view; if (!v) return;
    p.animT = Math.max(0, (p.animT || 0) - dt);
    const spd = Math.hypot(p.vx, p.vy);
    let anim = p.act && p.animT > 0 ? p.act : (spd > 6.2 ? 'sprint' : spd > 1.2 ? 'jog' : 'idle');
    if (match && match.ball.owner === p && spd > 1) anim = p.act && p.animT > 0 ? p.act : 'dribble';
    p.anim = anim;
    const t = performance.now() / 1000;
    const swing = Math.sin(t * (anim === 'sprint' ? 14 : 9)) * (anim === 'idle' ? 0.08 : anim === 'sprint' ? 0.85 : 0.55);
    v.lThigh.rotation.x = swing; v.rThigh.rotation.x = -swing;
    v.lShin.rotation.x = Math.max(0, -swing) * 0.6; v.rShin.rotation.x = Math.max(0, swing) * 0.6;
    v.lArm.rotation.x = -swing * 0.7; v.rArm.rotation.x = swing * 0.7;
    v.hips.position.y = 0.92 + Math.abs(Math.sin(t * 9)) * (spd > 1 ? 0.03 : 0.01);
    v.root.rotation.z = 0; v.root.rotation.x = 0;
    if (anim === 'shot' || anim === 'pass') {
      const k = 1 - p.animT / 0.45;
      v.rThigh.rotation.x = -0.9 + k * 1.6;
      v.torso.rotation.x = -0.15 + k * 0.25;
    }
    if (anim === 'tackle') { v.root.rotation.z = 1.15; v.hips.position.y = 0.45; }
    if (anim === 'header') { v.hips.position.y = 1.25; v.head.rotation.x = 0.4; }
    if (anim === 'celebrate') { v.lArm.rotation.z = -2.2; v.rArm.rotation.z = 2.2; v.hips.position.y = 0.92 + Math.abs(Math.sin(t * 8)) * 0.12; }
    if (anim === 'diveL' || anim === 'diveR') {
      const s = anim === 'diveL' ? -1 : 1;
      v.root.rotation.z = s * 1.25; v.hips.position.y = 0.55;
      v.lArm.rotation.z = s * 1.2; v.rArm.rotation.z = s * 1.2;
    }
    if (anim === 'catch') { v.lArm.rotation.x = -1.3; v.rArm.rotation.x = -1.3; }
    v.ring.visible = !!p.ctrl;
  }

  function syncViews(dt) {
    if (!match) return;
    match.players.forEach(p => {
      if (!p.view) return;
      p.view.root.position.set(p.x, 0, p.y);
      p.view.root.rotation.y = -p.face + Math.PI / 2;
      pose(p, dt);
    });
    const b = match.ball;
    ballMesh.position.set(b.x, Math.max(0.22, b.z + 0.22), b.y);
    ballMesh.rotation.x += (b.vz || 0) * dt;
    ballMesh.rotation.z += (b.vx || 0) * dt * 0.4;
  }

  function updateCamera(dt) {
    if (!match) return;
    const b = match.ball;
    let tx = b.x, ty = 8.5, tz = b.y - 22, lx = b.x, ly = 1.2, lz = b.y;
    if (camMode === 'intro') {
      introT -= dt;
      const k = 1 - clamp(introT / 3.2, 0, 1);
      tx = lerp(8, b.x, k); ty = lerp(22, 12, k); tz = lerp(-8, b.y - 20, k);
      lx = lerp(52, b.x, k); lz = lerp(34, b.y, k);
      if (introT <= 0) camMode = 'broadcast';
    } else if (camMode === 'replay' && replay) {
      const shot = replay.t < 1.8 ? 0 : replay.t < 3.4 ? 1 : 2;
      const gx = (replay.goalX != null) ? replay.goalX : (b.x > 52 ? PITCH_L : 0);
      if (shot === 0) { tx = gx + (gx > 52 ? -4.5 : 4.5); ty = 1.8; tz = 36.2; lx = gx; ly = 1.2; lz = 34; }
      else if (shot === 1) { tx = gx + (gx > 52 ? 7 : -7); ty = 2.6; tz = 34; lx = gx; ly = 1.1; lz = 34; }
      else if (replay.scorer) { const s = replay.scorer; tx = s.x + Math.cos(s.face) * 1.8; ty = 1.65; tz = s.y + Math.sin(s.face) * 1.8; lx = s.x; ly = 1.45; lz = s.y; }
    } else if (camMode === 'close' && match.closeTarget) {
      const p = match.closeTarget;
      tx = p.x + Math.cos(p.face) * 1.7; ty = 1.62; tz = p.y + Math.sin(p.face) * 1.7; lx = p.x; ly = 1.5; lz = p.y;
      camera.position.set(tx, ty, tz); camera.lookAt(lx, ly, lz); return;
    } else {
      tx = clamp(b.x, 18, 87); ty = 13.5; tz = b.y - 24;
    }
    camera.position.x = lerp(camera.position.x || tx, tx, 1 - Math.pow(0.002, dt));
    camera.position.y = lerp(camera.position.y || ty, ty, 1 - Math.pow(0.004, dt));
    camera.position.z = lerp(camera.position.z || tz, tz, 1 - Math.pow(0.002, dt));
    camera.lookAt(lx, ly, lz);
  }

  function render(dt) {
    if (!ready) return;
    const t = performance.now() / 1000;
    if (match) {
      if (replay) {
        replay.t += dt;
        const frames = replay.frames;
        if (frames.length) {
          const idx = clamp(Math.floor((replay.t / replay.dur) * (frames.length - 1) * 0.55), 0, frames.length - 1);
          const fr = frames[idx];
          match.ball.x = fr.ball.x; match.ball.y = fr.ball.y; match.ball.z = fr.ball.z;
          match.players.forEach((p, i) => { if (fr.players[i]) { p.x = fr.players[i].x; p.y = fr.players[i].y; p.face = fr.players[i].face; } });
          if (replay.scorer) replay.scorer.act = 'celebrate', replay.scorer.animT = 1;
        }
        if (replay.t >= replay.dur || replay.skip) { replay = null; camMode = 'broadcast'; if (hooks.onReplayEnd) hooks.onReplayEnd(); }
      }
      syncViews(dt);
      updateCamera(dt);
      deformNets(dt);
    } else {
      camera.position.set(52, 16, -18); camera.lookAt(52, 1, 34);
    }
    if (quality !== 'low') animateCrowd(t);
    renderer.render(scene, camera);
  }

  global.FootballMatch = {
    init, start, stop, render, setQuality, detectQuality, startReplay, skipReplay,
    forceGoal, forceDive, forceCloseup, hitNet, record,
    get quality() { return quality; },
    get replaying() { return !!replay; },
    get camMode() { return camMode; },
    resize: onResize
  };
})(window);
