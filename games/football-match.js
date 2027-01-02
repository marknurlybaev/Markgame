/* 3D-матч «Футбол»: стадион, игроки, мяч, камеры и повторы. */
(function (global) {
  'use strict';
  const PITCH_L = 105, PITCH_W = 68, GOAL_W = 7.32, GOAL_H = 2.44;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  const CLIP = {
    idle: 'ballcontrol/idle/000',
    jog: 'ballcontrol/walk/000',
    sprint: 'ballcontrol/sprint/000',
    dribble: 'ballcontrol/sprint/000',
    pass: 'pass/idle/000',
    shot: 'shot/idle/020',
    header: 'interfere/idle/000_header_jump',
    tackle: 'sliding/idle/000',
    diveL: 'deflect/idle/090_high_deflect_far',
    diveR: 'deflect/idle/000_high_deflect_sideclose',
    celebrate: 'celebration/happy_normal/000',
    catch: 'deflect/idle/000_high_holdball'
  };
  const ONCE = { pass: 1, shot: 1, header: 1, tackle: 1, diveL: 1, diveR: 1, celebrate: 1, catch: 1 };

  let renderer, scene, camera, canvas, quality = 'medium', ready = false;
  let template = null, clipSource = null, modelsPromise = null, crowdCheerT = 0;
  let ballMesh, crowd = null, nets = [], sun = null;
  let actors = [], match = null, hooks = {};
  let camMode = 'broadcast', replay = null, introT = 0;
  let pending = null;
  let composer = null, faceLight = null;
  const clock3 = { last: performance.now() };

  function qset() {
    const phone = matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 500;
    if (quality === 'low') return { pr: 1, shadow: false, shadowSize: 256, crowd: phone ? 220 : 360, aa: false, bloom: false, fxaa: false, grass: 1024, lamps: false };
    if (quality === 'high') return { pr: Math.min(phone ? 1.25 : 1.6, devicePixelRatio || 1), shadow: true, shadowSize: phone ? 1024 : 2048, crowd: phone ? 700 : 1400, aa: true, bloom: true, fxaa: true, grass: 1536, lamps: true };
    return { pr: Math.min(phone ? 1.15 : 1.35, devicePixelRatio || 1), shadow: true, shadowSize: 1024, crowd: phone ? 420 : 860, aa: true, bloom: false, fxaa: !phone, grass: 1280, lamps: true };
  }

  function detectQuality() {
    const mem = navigator.deviceMemory || 4;
    const coarse = matchMedia('(pointer:coarse)').matches;
    if (mem <= 3 || (coarse && Math.min(innerWidth, innerHeight) < 430)) return 'low';
    if (!coarse && mem >= 8 && innerWidth >= 1100) return 'high';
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

  function hashNoise(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function grassTexture() {
    const size = qset().grass;
    return makeCanvas(size, size / 2, (g, w, h) => {
      const img = g.createImageData(w, h);
      const d = img.data;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const stripe = Math.floor(x / (w / 18)) % 2;
          const n = hashNoise(x * 0.37, y * 0.41) * 0.55 + hashNoise(x * 1.7, y * 1.3) * 0.45;
          const blade = hashNoise(x * 3.1, y * 0.2);
          let r = stripe ? 22 : 16, gg = stripe ? 92 : 72, b = stripe ? 38 : 30;
          r += (n - 0.5) * 14; gg += (n - 0.5) * 22 + blade * 8; b += (n - 0.5) * 8;
          const i = (y * w + x) * 4;
          d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255;
        }
      }
      g.putImageData(img, 0, 0);
      g.strokeStyle = 'rgba(255,255,255,.94)'; g.lineWidth = Math.max(3, w / 420);
      const X = x => x / PITCH_L * w, Z = z => z / PITCH_W * h;
      g.strokeRect(X(0.4), Z(0.4), X(PITCH_L - 0.8), Z(PITCH_W - 0.8));
      g.beginPath(); g.moveTo(X(52.5), Z(0.4)); g.lineTo(X(52.5), Z(PITCH_W - 0.4)); g.stroke();
      g.beginPath(); g.ellipse(X(52.5), Z(34), X(9.15) - X(0), Z(9.15) - Z(0), 0, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(X(52.5), Z(34), Math.max(2, w / 280), 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
      g.strokeRect(X(0.4), Z(34 - 20.16), X(16.5), Z(40.32) - Z(0));
      g.strokeRect(X(PITCH_L - 16.5), Z(34 - 20.16), X(16.5), Z(40.32) - Z(0));
      g.strokeRect(X(0.4), Z(34 - 9.16), X(5.5), Z(18.32) - Z(0));
      g.strokeRect(X(PITCH_L - 5.5), Z(34 - 9.16), X(5.5), Z(18.32) - Z(0));
      g.beginPath(); g.arc(X(11), Z(34), Math.max(2, w / 320), 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(X(PITCH_L - 11), Z(34), Math.max(2, w / 320), 0, Math.PI * 2); g.fill();
    });
  }

  function skyTexture() {
    return makeCanvas(16, 256, (g, w, h) => {
      const grd = g.createLinearGradient(0, 0, 0, h);
      grd.addColorStop(0, '#142044');
      grd.addColorStop(0.42, '#243868');
      grd.addColorStop(0.68, '#6a3d58');
      grd.addColorStop(0.86, '#d47848');
      grd.addColorStop(1, '#f0b070');
      g.fillStyle = grd; g.fillRect(0, 0, w, h);
    });
  }

  function skinTone(seed) {
    return ['#f6d7c0', '#e7b892', '#c68642', '#8d5524', '#5c3a21', '#f3e0d0', '#a86b45'][seed % 7];
  }
  function hairColor(seed) {
    return ['#1a120e', '#3b2416', '#6a3b1c', '#c4a06a', '#8a5a32', '#2a211c', '#d8c39a'][seed % 7];
  }
  function skinMaterial(src, skinHex, seed) {
    const mat = src.clone();
    mat.color.set('#ffffff');
    mat.vertexColors = false;
    mat.roughness = 0.56;
    mat.metalness = 0;
    const tint = new THREE.Color(skinHex);
    const tone = Math.min(1, Math.max(0, (seed % 7) / 6));
    const stubble = seed % 3 === 0 ? 1 : 0;
    mat.onBeforeCompile = shader => {
      shader.uniforms.uSkin = { value: tint };
      shader.uniforms.uTone = { value: 0.16 + tone * 0.48 };
      shader.uniforms.uStubble = { value: stubble };
      shader.vertexShader = 'varying vec3 vSkinPos;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSkinPos = position;');
      shader.fragmentShader = 'uniform vec3 uSkin;\nuniform float uTone;\nuniform float uStubble;\nvarying vec3 vSkinPos;\n' + shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        float skinLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        vec3 toned = uSkin * (0.42 + skinLum * 1.05);
        diffuseColor.rgb = mix(diffuseColor.rgb, toned, uTone);
        float jaw = smoothstep(1.50, 1.40, vSkinPos.y) * smoothstep(1.30, 1.38, vSkinPos.y) * smoothstep(0.02, 0.08, abs(vSkinPos.x) + max(0.0, -vSkinPos.z));
        diffuseColor.rgb *= 1.0 - uStubble * jaw * 0.28;`);
      mat.userData.shader = shader;
    };
    mat.customProgramCacheKey = () => 'skin-' + skinHex + '-' + stubble;
    return mat;
  }

  function adoptBody(clipsGlb, sculptGlb) {
    sculptGlb.scene.updateMatrixWorld(true);
    clipsGlb.scene.updateMatrixWorld(true);
    const bodies = {};
    clipsGlb.scene.traverse(o => { if (o.isSkinnedMesh && o.material) bodies[o.material.name] = o; });
    const anyBody = Object.values(bodies)[0];
    const skeleton = anyBody.skeleton;
    const boneIndex = new Map(skeleton.bones.map((b, i) => [b.name, i]));
    let sculptSkel = null;
    sculptGlb.scene.traverse(o => { if (!sculptSkel && o.isSkinnedMesh) sculptSkel = o.skeleton; });
    const sculptIndex = new Map(sculptSkel.bones.map((b, i) => [b.name, i]));
    const bindToScene = skel => new THREE.Matrix4().multiplyMatrices(skel.bones[0].matrixWorld, skel.boneInverses[0]);
    const clipsBindToScene = bindToScene(skeleton);
    const sculptBindToScene = bindToScene(sculptSkel);
    const toClips = new THREE.Matrix4().copy(clipsBindToScene).invert().multiply(sculptBindToScene);
    const nrmMat = new THREE.Matrix3().getNormalMatrix(toClips);
    const skeletons = new Set();
    clipsGlb.scene.traverse(o => { if (o.isSkinnedMesh) skeletons.add(o.skeleton); });
    const restScene = new THREE.Matrix4(), local = new THREE.Matrix4();
    clipsGlb.scene.traverse(o => {
      if (!o.isBone || !sculptIndex.has(o.name)) return;
      restScene.copy(sculptSkel.boneInverses[sculptIndex.get(o.name)]).invert().premultiply(sculptBindToScene);
      local.copy(o.parent.matrixWorld).invert().multiply(restScene);
      local.decompose(o.position, o.quaternion, o.scale);
      o.updateMatrixWorld(true);
      const inverse = new THREE.Matrix4().copy(restScene).invert().multiply(clipsBindToScene);
      skeletons.forEach(s => { const i = s.bones.indexOf(o); if (i >= 0) s.boneInverses[i] = inverse; });
    });
    sculptSkel.bones.forEach((sb, si) => {
      if (boneIndex.has(sb.name)) return;
      const parent = sb.parent && boneIndex.has(sb.parent.name) && skeleton.bones[boneIndex.get(sb.parent.name)];
      if (!parent) return;
      const bone = new THREE.Bone(); bone.name = sb.name;
      restScene.copy(sculptSkel.boneInverses[si]).invert().premultiply(sculptBindToScene);
      local.copy(parent.matrixWorld).invert().multiply(restScene);
      local.decompose(bone.position, bone.quaternion, bone.scale);
      parent.add(bone); bone.updateMatrixWorld(true);
      const inverse = new THREE.Matrix4().copy(restScene).invert().multiply(clipsBindToScene);
      skeletons.forEach(s => { s.bones.push(bone); s.boneInverses.push(inverse); s.init(); });
      boneIndex.set(sb.name, skeleton.bones.length - 1);
    });
    const v = new THREE.Vector3();
    const replaced = new Set();
    sculptGlb.scene.traverse(o => {
      if (!o.isSkinnedMesh || !o.material) return;
      const dst = bodies[o.material.name];
      const geo = o.geometry;
      const pos = geo.attributes.position, nrm = geo.attributes.normal;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(toClips);
        pos.setXYZ(i, v.x, v.y, v.z);
        if (nrm) {
          v.fromBufferAttribute(nrm, i).applyMatrix3(nrmMat).normalize();
          nrm.setXYZ(i, v.x, v.y, v.z);
        }
      }
      const map = o.skeleton.bones.map(b => boneIndex.get(b.name) ?? 0);
      const idx = geo.attributes.skinIndex;
      for (let i = 0; i < idx.array.length; i++) idx.array[i] = map[idx.array[i]];
      geo.computeBoundingSphere();
      if (dst) { dst.geometry = geo; dst.material = o.material; replaced.add(dst); }
      else {
        const mesh = new THREE.SkinnedMesh(geo, o.material);
        mesh.position.copy(anyBody.position);
        mesh.quaternion.copy(anyBody.quaternion);
        mesh.scale.copy(anyBody.scale);
        mesh.frustumCulled = false;
        anyBody.parent.add(mesh);
        mesh.bind(skeleton, anyBody.bindMatrix);
      }
    });
    Object.keys(bodies).forEach(k => { if (!replaced.has(bodies[k])) bodies[k].parent.remove(bodies[k]); });
    const junk = [];
    clipsGlb.scene.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && o.material && o.material.name === 'hair') junk.push(o); });
    junk.forEach(o => o.parent.remove(o));
    return clipsGlb;
  }

  function loadModels() {
    if (modelsPromise) return modelsPromise;
    const loader = new THREE.GLTFLoader();
    const load = url => new Promise((resolve, reject) => loader.load(url, resolve, undefined, reject));
    modelsPromise = Promise.all([load('models/footballer-clips.glb'), load('models/footballer.glb')]).then(arr => {
      template = adoptBody(arr[0], arr[1]);
      clipSource = template.animations;
      return template;
    });
    return modelsPromise;
  }

  let kitFoldTex = null;
  function kitFolds() {
    if (kitFoldTex) return kitFoldTex;
    kitFoldTex = makeCanvas(256, 256, (g, w, h) => {
      const img = g.createImageData(w, h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const n = hashNoise(x * 0.21, y * 0.21) * 0.55 + hashNoise(x * 0.9, y * 0.17) * 0.45;
          const fold = 0.5 + 0.5 * Math.sin(x * 0.11 + Math.sin(y * 0.07) * 2.0);
          const weave = ((x * 3 + y * 5) & 7) * 4;
          const v = Math.max(0, Math.min(255, 88 + n * 90 + fold * 46 + weave));
          const i = (y * w + x) * 4;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
          img.data[i + 3] = 255;
        }
      }
      g.putImageData(img, 0, 0);
    });
    kitFoldTex.wrapS = kitFoldTex.wrapT = THREE.RepeatWrapping;
    return kitFoldTex;
  }

  function kitMaterial(kit, gk, plate) {
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, metalness: 0.0, vertexColors: false, map: kitFolds() });
    mat.name = 'kit';
    const shirt = new THREE.Color(gk ? '#f0b429' : kit.c1);
    const shorts = new THREE.Color(gk ? '#1a1408' : kit.c2);
    const socks = new THREE.Color(gk ? '#f0b429' : kit.c1);
    const trim = new THREE.Color(gk ? '#1a1408' : kit.c2);
    mat.onBeforeCompile = shader => {
      shader.uniforms.uShirt = { value: shirt };
      shader.uniforms.uShorts = { value: shorts };
      shader.uniforms.uSocks = { value: socks };
      shader.uniforms.uTrim = { value: trim };
      shader.uniforms.uPlate = { value: plate };
      shader.vertexShader = 'attribute float kitH;\nattribute vec3 kitBind;\nvarying float vKitY;\nvarying vec3 vKitBind;\nvarying vec2 vKitUv;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvKitY = kitH;\nvKitBind = kitBind;\nvKitUv = uv;');
      shader.fragmentShader = 'varying float vKitY;\nvarying vec3 vKitBind;\nvarying vec2 vKitUv;\nuniform vec3 uShirt;\nuniform vec3 uShorts;\nuniform vec3 uSocks;\nuniform vec3 uTrim;\nuniform sampler2D uPlate;\n' + shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        vec3 kitCol = vKitY > 1.00 ? uShirt : (vKitY > 0.52 ? uShorts : uSocks);
        float fabric = texture2D(map, vKitUv * vec2(4.2, 3.1)).r;
        float weave = texture2D(map, vKitUv * vec2(16.0, 12.0)).r;
        kitCol *= 0.58 + fabric * 0.52;
        kitCol *= 0.90 + weave * 0.16;
        float collar = smoothstep(1.48, 1.53, vKitY) * step(vKitY, 1.575);
        float cuff = step(1.18, vKitY) * step(vKitY, 1.32) * smoothstep(0.20, 0.28, abs(vKitBind.x));
        float seam = smoothstep(0.012, 0.0, abs(abs(vKitBind.x) - 0.16)) * step(1.05, vKitY);
        kitCol = mix(kitCol, uTrim, max(collar, cuff) * 0.85);
        kitCol *= 1.0 - seam * 0.18;
        diffuseColor.rgb = kitCol;
        if (vKitY > 1.12 && vKitY < 1.42 && abs(vKitBind.x) < 0.11) {
          float front = step(0.02, vKitBind.z);
          float back = step(vKitBind.z, -0.02);
          vec2 nuv = vec2(vKitBind.x / 0.22 + 0.5, (vKitY - 1.12) / 0.30);
          if (front > 0.5) nuv.y = (vKitY - 1.22) / 0.16;
          vec4 mark = texture2D(uPlate, nuv);
          if (mark.a > 0.15 && (front > 0.5 || back > 0.5)) diffuseColor.rgb = mix(diffuseColor.rgb, mark.rgb, mark.a);
        }`);
      mat.userData.shader = shader;
    };
    mat.customProgramCacheKey = () => 'kit2-' + (gk ? 'gk' : kit.c1 + kit.c2);
    return mat;
  }

  function addHairAndBeard(model, seed, hair, skin) {
    const head = model.getObjectByName('head');
    if (!head) return;
    const style = seed % 5;
    let hairMesh = null;
    model.traverse(o => { if (o.isMesh && o.material && o.material.name === 'hair') hairMesh = o; });
    const hairTint = new THREE.Color(hair);
    const hairMat = new THREE.MeshStandardMaterial({ color: hairTint.clone().multiplyScalar(0.55), roughness: 0.78, vertexColors: false });
    if (hairMesh) {
      const hm = hairMesh.material.clone();
      hm.color.set('#ffffff');
      hm.vertexColors = false;
      hm.transparent = false;
      hm.alphaTest = 0.28;
      hm.depthWrite = true;
      hm.side = THREE.DoubleSide;
      hm.roughness = 0.7;
      hm.metalness = 0;
      hm.onBeforeCompile = shader => {
        shader.uniforms.uHair = { value: hairTint };
        shader.fragmentShader = 'uniform vec3 uHair;\n' + shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        float hairLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        float strand = smoothstep(0.08, 0.42, hairLum);
        diffuseColor.rgb = uHair * (0.22 + strand * 0.95 + hairLum * 0.35);`);
      };
      hm.customProgramCacheKey = () => 'hair-' + hair;
      hairMesh.material = hm;
      hairMesh.castShadow = false;
      if (style === 0) hairMesh.scale.set(1.03, 1.02, 1.04);
      if (style === 1) hairMesh.scale.set(0.99, 0.88, 1.0);
      if (style === 2) hairMesh.scale.set(1.1, 1.12, 1.08);
      if (style === 3) hairMesh.scale.set(1.01, 0.78, 1.02);
      if (style === 4) hairMesh.scale.set(1.14, 1.2, 1.12);
    }
    if (seed % 3 === 0) {
      const beard = new THREE.Group();
      [[-0.03, -0.05, 0.05, 0.02], [0, -0.062, 0.058, 0.024], [0.03, -0.05, 0.05, 0.02], [0, -0.038, 0.04, 0.016], [-0.018, -0.028, 0.062, 0.012], [0.018, -0.028, 0.062, 0.012]].forEach(([x, y, z, r]) => {
        const bit = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), hairMat);
        bit.scale.set(1.2, 0.62, 0.5);
        bit.position.set(x, y, z);
        bit.castShadow = false;
        beard.add(bit);
      });
      model.userData.beard = beard;
    }
    if (seed % 4 === 1) {
      head.scale.set(1.04, 0.98, 1.02);
    } else if (seed % 4 === 2) {
      head.scale.set(0.97, 1.03, 0.98);
    }
    void skin;
  }

  function buildRigged(card, kit, gk, idx) {
    const root = new THREE.Group();
    const model = THREE.SkeletonUtils.clone(template.scene);
    const seed = (card.name || '').length * 17 + idx * 13 + (card.ovr || 70);
    const skin = skinTone(seed), hair = hairColor(seed + 3);
    const plate = makeCanvas(256, 256, g => {
      g.clearRect(0, 0, 256, 256);
      g.fillStyle = '#ffffff';
      g.font = 'bold 118px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(String(card.num || idx + 1), 128, 118);
      g.font = 'bold 28px sans-serif';
      g.fillText((card.name || '').split(' ').slice(-1)[0].slice(0, 12), 128, 210);
    });
    plate.needsUpdate = true;
    const kitMat = kitMaterial(kit, gk, plate);
    model.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
      const name = (o.material && o.material.name) || '';
      if (name === 'kit') {
        o.material = kitMat;
        if (!o.geometry.attributes.kitH) {
          const pos = o.geometry.attributes.position;
          const arr = new Float32Array(pos.count);
          const bind = new Float32Array(pos.count * 3);
          for (let i = 0; i < pos.count; i++) {
            arr[i] = pos.getY(i);
            bind[i * 3] = pos.getX(i); bind[i * 3 + 1] = pos.getY(i); bind[i * 3 + 2] = pos.getZ(i);
          }
          o.geometry.setAttribute('kitH', new THREE.BufferAttribute(arr, 1));
          o.geometry.setAttribute('kitBind', new THREE.BufferAttribute(bind, 3));
        }
      }
      else if (name === 'skin') { o.material = skinMaterial(o.material, skin, seed); }
      else if (name === 'glove') {
        o.material = o.material.clone();
        o.material.color.set(gk ? '#f4f7fb' : skin);
        o.material.roughness = 0.48;
        o.material.metalness = 0;
        o.material.vertexColors = false;
      }
      else if (name === 'boot') { o.material = o.material.clone(); o.material.color.set(idx % 2 ? '#1a1a1a' : '#f2f2f2'); o.material.roughness = 0.4; o.material.vertexColors = false; }
      else if (name === 'hair') { o.material = o.material.clone(); o.material.color.set(hair); o.material.vertexColors = false; }
      else if (name === 'brows' || name === 'lashes' || name === 'eye') { o.material = o.material.clone(); o.material.vertexColors = false; }
      const tiny = /^(eye|brows|lashes)$/.test(name);
      if (tiny) { o.castShadow = false; o.receiveShadow = false; }
    });
    addHairAndBeard(model, seed, hair, skin);
    root.add(model);
    if (model.userData.beard) root.add(model.userData.beard);

    const ring = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.5, 20), new THREE.MeshBasicMaterial({ color: 0xffe14a, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.visible = false; root.add(ring);

    const mixer = new THREE.AnimationMixer(model);
    const actions = {};
    clipSource.forEach(clip => {
      const action = mixer.clipAction(clip);
      if (ONCE_CLIP(clip.name)) { action.setLoop(THREE.LoopOnce); action.clampWhenFinished = true; }
      actions[clip.name] = action;
    });
    scene.add(root);
    return { root, model, mixer, actions, current: '', ring, rigged: true, beard: model.userData.beard || null };
  }

  function ONCE_CLIP(name) {
    return Object.keys(ONCE).some(k => CLIP[k] === name);
  }

  function buildStadium() {
    const q = qset();
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(PITCH_L, PITCH_W), new THREE.MeshStandardMaterial({ map: grassTexture(), roughness: 0.92 }));
    grass.rotation.x = -Math.PI / 2; grass.position.set(PITCH_L / 2, 0, PITCH_W / 2); grass.receiveShadow = true;
    scene.add(grass);

    const apron = new THREE.Mesh(new THREE.PlaneGeometry(PITCH_L + 28, PITCH_W + 26), new THREE.MeshStandardMaterial({ color: 0x0e3d22, roughness: 1 }));
    apron.rotation.x = -Math.PI / 2; apron.position.set(PITCH_L / 2, -0.03, PITCH_W / 2); apron.receiveShadow = true; scene.add(apron);

    const concreteTex = makeCanvas(256, 256, (g, w, h) => {
      const img = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const n = hashNoise(x * 0.17, y * 0.19) * 0.6 + hashNoise(x * 0.8, y * 0.7) * 0.4;
        const v = 78 + n * 36;
        const i = (y * w + x) * 4;
        img.data[i] = v; img.data[i + 1] = v + 2; img.data[i + 2] = v + 8; img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
    });
    concreteTex.wrapS = concreteTex.wrapT = THREE.RepeatWrapping;
    concreteTex.repeat.set(8, 2);
    const concrete = new THREE.MeshStandardMaterial({ map: concreteTex, color: 0x8d93a0, roughness: 0.9 });
    const seatA = new THREE.MeshStandardMaterial({ color: 0x1d4f9a, roughness: 0.55 });
    const seatB = new THREE.MeshStandardMaterial({ color: 0xd4ae3a, roughness: 0.55 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x3d4c60, roughness: 0.48, metalness: 0.22 });
    const roofUnder = new THREE.MeshStandardMaterial({ color: 0x2a3344, roughness: 0.7 });

    function standRun(axis, sign) {
      const along = axis === 'x' ? PITCH_L + 18 : PITCH_W + 12;
      const tiers = [
        { dist: 5.4, base: 0.15, rows: 6, rise: 0.36, depth: 0.78 },
        { dist: 11.6, base: 3.15, rows: 7, rise: 0.4, depth: 0.82 }
      ];
      tiers.forEach((t, ti) => {
        const depth = t.rows * t.depth;
        const wallH = t.base + t.rows * t.rise + 0.4;
        const wall = new THREE.Mesh(new THREE.BoxGeometry(axis === 'x' ? along : 0.45, wallH, axis === 'x' ? 0.45 : along), concrete);
        const back = t.dist + depth + 0.3;
        const wx = axis === 'x' ? PITCH_L / 2 : (sign < 0 ? -back : PITCH_L + back);
        const wz = axis === 'z' ? PITCH_W / 2 : (sign < 0 ? -back : PITCH_W + back);
        wall.position.set(wx, wallH / 2, wz); wall.receiveShadow = true; scene.add(wall);
        const frontH = Math.max(0.7, t.base + 0.55);
        const front = new THREE.Mesh(new THREE.BoxGeometry(axis === 'x' ? along : 0.35, frontH, axis === 'x' ? 0.35 : along), concrete);
        const fx = axis === 'x' ? PITCH_L / 2 : (sign < 0 ? -t.dist + 0.2 : PITCH_L + t.dist - 0.2);
        const fz = axis === 'z' ? PITCH_W / 2 : (sign < 0 ? -t.dist + 0.2 : PITCH_W + t.dist - 0.2);
        front.position.set(fx, frontH / 2, fz); scene.add(front);
        for (let r = 0; r < t.rows; r++) {
          const seat = new THREE.Mesh(new THREE.BoxGeometry(axis === 'x' ? along * 0.985 : t.depth * 0.86, 0.12, axis === 'x' ? t.depth * 0.86 : along * 0.985), (r + ti) % 2 ? seatA : seatB);
          const outward = t.dist + r * t.depth + t.depth * 0.45;
          const sy = t.base + r * t.rise + 0.42;
          seat.position.set(
            axis === 'x' ? PITCH_L / 2 : (sign < 0 ? -outward : PITCH_L + outward),
            sy,
            axis === 'z' ? PITCH_W / 2 : (sign < 0 ? -outward : PITCH_W + outward)
          );
          scene.add(seat);
        }
      });
      const roof = new THREE.Mesh(new THREE.BoxGeometry(axis === 'x' ? along + 2 : 7.4, 0.16, axis === 'x' ? 7.4 : along + 2), roofMat);
      const under = new THREE.Mesh(new THREE.BoxGeometry(axis === 'x' ? along + 1.6 : 7.0, 0.06, axis === 'x' ? 7.0 : along + 1.6), roofUnder);
      const rx = axis === 'x' ? PITCH_L / 2 : (sign < 0 ? -16.2 : PITCH_L + 16.2);
      const rz = axis === 'z' ? PITCH_W / 2 : (sign < 0 ? -16.2 : PITCH_W + 16.2);
      roof.position.set(rx, 10.2, rz); under.position.set(rx, 10.02, rz);
      scene.add(roof); scene.add(under);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(axis === 'x' ? along + 3 : 0.28, 0.85, axis === 'x' ? 0.28 : along + 3), roofMat);
      lip.position.set(rx + (axis === 'x' ? 0 : -sign * 4.3), 9.75, rz + (axis === 'z' ? 0 : -sign * 4.3));
      scene.add(lip);
    }
    standRun('x', -1); standRun('x', 1); standRun('z', -1); standRun('z', 1);

    const brands = ['MarkGames', 'Северный Ветер', 'Полярная Искра', 'Ночной Газон', 'Кубок Марка', 'Лазурный Порт'];
    function board(x, z, rot) {
      const i = Math.abs(Math.round(x + z));
      const tex = makeCanvas(256, 64, g => {
        g.fillStyle = i % 2 ? '#10203a' : '#3a1020'; g.fillRect(0, 0, 256, 64);
        g.fillStyle = '#f4f7ff'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center';
        g.fillText(brands[i % brands.length], 128, 40);
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.05), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, emissive: 0x111822, emissiveIntensity: 0.25 }));
      mesh.position.set(x, 0.62, z); mesh.rotation.y = rot; scene.add(mesh);
    }
    for (let i = 0; i < 14; i++) board(6 + i * 7.2, -2.15, 0);
    for (let i = 0; i < 14; i++) board(6 + i * 7.2, PITCH_W + 2.15, Math.PI);
    for (let i = 0; i < 8; i++) board(-2.15, 6 + i * 7.4, Math.PI / 2);
    for (let i = 0; i < 8; i++) board(PITCH_L + 2.15, 6 + i * 7.4, -Math.PI / 2);

    [[0.4, 0.4], [0.4, PITCH_W - 0.4], [PITCH_L - 0.4, 0.4], [PITCH_L - 0.4, PITCH_W - 0.4]].forEach(([x, z]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      pole.position.set(x, 0.8, z); scene.add(pole);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshStandardMaterial({ color: 0xffe14a, side: THREE.DoubleSide }));
      flag.position.set(x + 0.24, 1.42, z); scene.add(flag);
    });
    [[22, -3.4], [PITCH_L - 22, -3.4]].forEach(([x, z]) => {
      const dug = new THREE.Mesh(new THREE.BoxGeometry(9, 1.7, 2.4), new THREE.MeshStandardMaterial({ color: 0x1b2838, roughness: 0.55, metalness: 0.1 }));
      dug.position.set(x, 0.85, z); scene.add(dug);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(9.3, 0.12, 2.7), new THREE.MeshStandardMaterial({ color: 0x8aa0b8, metalness: 0.3, roughness: 0.4 }));
      roof.position.set(x, 1.78, z); scene.add(roof);
    });

    const n = q.crowd;
    const bodyGeo = new THREE.CylinderGeometry(0.13, 0.17, 0.5, 6);
    const headGeo = new THREE.SphereGeometry(0.105, 7, 6);
    const legGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.28, 6);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.72 });
    const headMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
    crowd = new THREE.InstancedMesh(bodyGeo, mat, n);
    const crowdHeads = new THREE.InstancedMesh(headGeo, headMat, n);
    const crowdLegs = new THREE.InstancedMesh(legGeo, new THREE.MeshStandardMaterial({ roughness: 0.8 }), n);
    crowd.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    crowdHeads.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    crowdLegs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    crowd.userData.base = [];
    crowd.userData.heads = crowdHeads;
    crowd.userData.legs = crowdLegs;
    for (let i = 0; i < n; i++) {
      const side = i % 4;
      const tierN = (i >> 2) % 2;
      const rows = tierN ? 7 : 6;
      const row = (i >> 3) % rows;
      const dist = (tierN ? 11.6 : 5.4) + row * (tierN ? 0.82 : 0.78) + 0.3;
      let x, z;
      if (side === 0) { x = 1 + ((i * 17) % 1000) / 1000 * (PITCH_L - 2); z = -dist; }
      else if (side === 1) { x = 1 + ((i * 19) % 1000) / 1000 * (PITCH_L - 2); z = PITCH_W + dist; }
      else if (side === 2) { x = -dist; z = 1 + ((i * 11) % 1000) / 1000 * (PITCH_W - 2); }
      else { x = PITCH_L + dist; z = 1 + ((i * 13) % 1000) / 1000 * (PITCH_W - 2); }
      const y = (tierN ? 3.15 : 0.15) + row * (tierN ? 0.4 : 0.36) + 0.62;
      const tall = 0.92 + (i % 5) * 0.03;
      dummy.position.set(x, y, z);
      dummy.scale.set(1, tall, 1);
      dummy.rotation.set(0, (i % 7) * 0.2, 0);
      dummy.updateMatrix(); crowd.setMatrixAt(i, dummy.matrix);
      dummy.position.y = y - 0.28 * tall;
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix(); crowdLegs.setMatrixAt(i, dummy.matrix);
      dummy.position.y = y + 0.32 * tall;
      dummy.updateMatrix(); crowdHeads.setMatrixAt(i, dummy.matrix);
      col.setHSL((i * 0.17) % 1, 0.55, 0.34 + (i % 5) * 0.05); crowd.setColorAt(i, col);
      col.setHSL(0.08, 0.28, 0.18 + (i % 4) * 0.04); crowdLegs.setColorAt(i, col);
      col.setHSL(0.07, 0.38, 0.38 + (i % 4) * 0.08); crowdHeads.setColorAt(i, col);
      crowd.userData.base.push(y);
    }
    crowd.instanceMatrix.needsUpdate = true;
    crowdHeads.instanceMatrix.needsUpdate = true;
    crowdLegs.instanceMatrix.needsUpdate = true;
    if (crowd.instanceColor) crowd.instanceColor.needsUpdate = true;
    if (crowdHeads.instanceColor) crowdHeads.instanceColor.needsUpdate = true;
    if (crowdLegs.instanceColor) crowdLegs.instanceColor.needsUpdate = true;
    scene.add(crowd); scene.add(crowdHeads); scene.add(crowdLegs);

    function goal(x, dir) {
      const postMat = new THREE.MeshStandardMaterial({ color: 0xf7fbff, roughness: 0.28, metalness: 0.18 });
      const z1 = 34 - GOAL_W / 2, z2 = 34 + GOAL_W / 2;
      const post = z => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, GOAL_H, 12), postMat); m.position.set(x, GOAL_H / 2, z); m.castShadow = true; scene.add(m); };
      post(z1); post(z2);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, GOAL_W + 0.12, 12), postMat);
      bar.rotation.x = Math.PI / 2; bar.position.set(x, GOAL_H, 34); scene.add(bar);
      const netTex = makeCanvas(128, 128, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.strokeStyle = 'rgba(245,248,255,0.92)'; g.lineWidth = 1.2;
        for (let i = 0; i <= w; i += 6) { g.beginPath(); g.moveTo(i + 0.5, 0); g.lineTo(i + 0.5, h); g.stroke(); }
        for (let j = 0; j <= h; j += 6) { g.beginPath(); g.moveTo(0, j + 0.5); g.lineTo(w, j + 0.5); g.stroke(); }
      });
      netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping;
      netTex.repeat.set(10, 6);
      const netMat = new THREE.MeshStandardMaterial({ map: netTex, color: 0xffffff, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide, roughness: 0.7, depthWrite: false });
      const back = new THREE.Mesh(new THREE.PlaneGeometry(GOAL_W, GOAL_H, 28, 18), netMat);
      back.position.set(x + dir * 1.35, GOAL_H / 2, 34); back.rotation.y = Math.PI / 2; scene.add(back);
      const sideN = new THREE.Mesh(new THREE.PlaneGeometry(1.35, GOAL_H, 8, 10), netMat);
      sideN.position.set(x + dir * 0.67, GOAL_H / 2, z1); scene.add(sideN);
      const sideN2 = sideN.clone(); sideN2.position.z = z2; scene.add(sideN2);
      const top = new THREE.Mesh(new THREE.PlaneGeometry(1.35, GOAL_W, 8, 12), netMat);
      top.rotation.x = Math.PI / 2; top.rotation.z = Math.PI / 2; top.position.set(x + dir * 0.67, GOAL_H, 34); scene.add(top);
      nets.push({ mesh: back, x, dir, bulge: 0, hitZ: 34, hitY: 1.2 });
    }
    goal(0, -1); goal(PITCH_L, 1);

    [[6, -16], [PITCH_L - 6, -16], [6, PITCH_W + 16], [PITCH_L - 6, PITCH_W + 16]].forEach(([x, z]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 18, 8), new THREE.MeshStandardMaterial({ color: 0x8b97a8, metalness: 0.4, roughness: 0.4 }));
      pole.position.set(x, 9, z); scene.add(pole);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.45, 1.1), new THREE.MeshStandardMaterial({ color: 0xfff6d2, emissive: 0xfff1b0, emissiveIntensity: 3.4 }));
      lamp.position.set(x, 18.1, z); scene.add(lamp);
      const glow = new THREE.Mesh(new THREE.SphereGeometry(1.6, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff1c2, transparent: true, opacity: quality === 'high' ? 0.22 : 0.1 }));
      glow.position.copy(lamp.position); scene.add(glow);
      if (q.lamps) {
        const spot = new THREE.SpotLight(0xfff4dc, 0.85, 140, 0.78, 0.5, 1.1);
        spot.position.set(x, 18, z); spot.target.position.set(PITCH_L / 2, 0, PITCH_W / 2);
        scene.add(spot); scene.add(spot.target);
      }
    });

    const sky = new THREE.Mesh(new THREE.SphereGeometry(220, 20, 14), new THREE.MeshBasicMaterial({ map: skyTexture(), side: THREE.BackSide, fog: false }));
    scene.add(sky);
  }

  function makeComposer() {
    composer = null;
    const q = qset();
    if (!q.bloom && !q.fxaa) return;
    const w = Math.max(1, Math.floor(innerWidth * q.pr));
    const h = Math.max(1, Math.floor(innerHeight * q.pr));
    const rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    const bright = new THREE.WebGLRenderTarget(Math.max(1, w >> 1), Math.max(1, h >> 1), { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    const blur = bright.clone();
    const quadScene = new THREE.Scene();
    const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial());
    quadScene.add(quad);
    const brightMat = new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: null }, threshold: { value: 0.72 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
      fragmentShader: 'uniform sampler2D tDiffuse; uniform float threshold; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); float b=dot(c.rgb, vec3(0.2126,0.7152,0.0722)); gl_FragColor= b>threshold ? c : vec4(0.0); }'
    });
    const blurMat = new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: null }, dir: { value: new THREE.Vector2(1, 0) }, res: { value: new THREE.Vector2(bright.width, bright.height) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
      fragmentShader: 'uniform sampler2D tDiffuse; uniform vec2 dir; uniform vec2 res; varying vec2 vUv; void main(){ vec2 px=dir/res; vec4 c=texture2D(tDiffuse,vUv)*0.227; c+=texture2D(tDiffuse,vUv+px*1.384)*0.316; c+=texture2D(tDiffuse,vUv-px*1.384)*0.316; c+=texture2D(tDiffuse,vUv+px*3.230)*0.070; c+=texture2D(tDiffuse,vUv-px*3.230)*0.070; gl_FragColor=c; }'
    });
    const outMat = new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: null }, tBloom: { value: null }, bloomOn: { value: q.bloom ? 1 : 0 }, fxaaOn: { value: q.fxaa ? 1 : 0 }, res: { value: new THREE.Vector2(w, h) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
      fragmentShader: 'uniform sampler2D tDiffuse; uniform sampler2D tBloom; uniform float bloomOn; uniform float fxaaOn; uniform vec2 res; varying vec2 vUv; void main(){ vec2 px=1.0/res; vec3 c=texture2D(tDiffuse,vUv).rgb; if(fxaaOn>0.5){ vec3 n=texture2D(tDiffuse,vUv+vec2(0.0,px.y)).rgb; vec3 s=texture2D(tDiffuse,vUv-vec2(0.0,px.y)).rgb; vec3 e=texture2D(tDiffuse,vUv+vec2(px.x,0.0)).rgb; vec3 w=texture2D(tDiffuse,vUv-vec2(px.x,0.0)).rgb; c=(c*2.0+n+s+e+w)/6.0; } if(bloomOn>0.5) c += texture2D(tBloom,vUv).rgb * 0.55; gl_FragColor=vec4(c,1.0); }'
    });
    composer = { rt, bright, blur, quadScene, quadCam, quad, brightMat, blurMat, outMat };
  }

  function drawFrame() {
    if (!composer) { renderer.render(scene, camera); return; }
    const c = composer;
    renderer.setRenderTarget(c.rt); renderer.render(scene, camera);
    if (c.outMat.uniforms.bloomOn.value) {
      c.quad.material = c.brightMat; c.brightMat.uniforms.tDiffuse.value = c.rt.texture;
      renderer.setRenderTarget(c.bright); renderer.render(c.quadScene, c.quadCam);
      c.quad.material = c.blurMat; c.blurMat.uniforms.tDiffuse.value = c.bright.texture; c.blurMat.uniforms.dir.value.set(1, 0);
      renderer.setRenderTarget(c.blur); renderer.render(c.quadScene, c.quadCam);
      c.blurMat.uniforms.tDiffuse.value = c.blur.texture; c.blurMat.uniforms.dir.value.set(0, 1);
      renderer.setRenderTarget(c.bright); renderer.render(c.quadScene, c.quadCam);
    }
    c.quad.material = c.outMat; c.outMat.uniforms.tDiffuse.value = c.rt.texture; c.outMat.uniforms.tBloom.value = c.bright.texture;
    renderer.setRenderTarget(null); renderer.render(c.quadScene, c.quadCam);
  }

  function applyQuality(next) {
    quality = next || quality;
    if (!renderer) return;
    const q = qset();
    renderer.setPixelRatio(q.pr);
    renderer.shadowMap.enabled = q.shadow;
    renderer.setSize(innerWidth, innerHeight, false);
    if (sun) sun.shadow.mapSize.set(q.shadowSize, q.shadowSize);
    makeComposer();
  }

  function init(cv, options) {
    canvas = cv; hooks = options || {};
    quality = (options && options.quality) || detectQuality();
    const q = qset();
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: q.aa, powerPreference: 'high-performance' });
    renderer.setPixelRatio(q.pr);
    renderer.setSize(innerWidth, innerHeight, false);
    renderer.shadowMap.enabled = q.shadow;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
    if (THREE.ACESFilmicToneMapping) { renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9; }
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x1a2744, 70, 210);
    camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 320);
    scene.add(new THREE.HemisphereLight(0x8ea4d4, 0x1a221c, 0.42));
    const fill = new THREE.DirectionalLight(0xffc9a0, 0.22);
    fill.position.set(20, 16, -24); scene.add(fill);
    sun = new THREE.DirectionalLight(0xe7f0ff, 0.95);
    sun.position.set(-30, 28, 18); sun.castShadow = q.shadow;
    sun.shadow.mapSize.set(q.shadowSize, q.shadowSize);
    sun.shadow.camera.left = -55; sun.shadow.camera.right = 55; sun.shadow.camera.top = 45; sun.shadow.camera.bottom = -45;
    sun.shadow.camera.far = 140;
    scene.add(sun);
    faceLight = new THREE.PointLight(0xffe2c4, 0.0, 4.5, 1.4);
    scene.add(faceLight);
    buildStadium();
    const ballTex = makeCanvas(256, 256, g => {
      g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, 256, 256);
      g.fillStyle = '#171717';
      g.beginPath(); g.arc(128, 128, 28, 0, 7); g.fill();
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5 - Math.PI / 2;
        g.beginPath(); g.arc(128 + Math.cos(a) * 62, 128 + Math.sin(a) * 62, 18, 0, 7); g.fill();
      }
    });
    ballMesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.42 }));
    ballMesh.castShadow = true; scene.add(ballMesh);
    makeComposer();
    ready = true;
    loadModels().catch(err => console.error('Не удалось загрузить модели игроков', err));
    addEventListener('resize', onResize);
  }

  function onResize() {
    if (!renderer) return;
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    applyQuality(quality);
  }

  function clearActors() {
    actors.forEach(a => { if (a.view) scene.remove(a.view.root); });
    actors = [];
  }

  function applyPending() {
    if (!pending || !match) return;
    const kind = pending; pending = null;
    if (kind === 'close') forceCloseup();
    else if (kind === 'dive') forceDive();
    else if (kind === 'celebrate') forceCelebrate();
    else if (kind === 'stadium') forceStadium();
  }

  function start(data) {
    if (!ready) return;
    clearActors();
    match = data;
    match.ball.spin = match.ball.spin || 0;
    match.history = [];
    const spawn = () => {
      if (match !== data) return;
      clearActors();
      data.players.forEach((p, i) => {
        p.view = buildRigged(p.card, p.kit, p.gk, i);
        p.anim = 'idle'; p.animT = 0; p.act = null;
        actors.push(p);
      });
      syncViews(0);
      applyPending();
    };
    camMode = 'intro'; introT = 3.2; replay = null;
    if (template) spawn();
    else loadModels().then(spawn).catch(err => console.error(err));
  }

  function stop() { clearActors(); match = null; replay = null; camMode = 'broadcast'; pending = null; }
  function setQuality(q) { quality = q; applyQuality(q); }

  function record() {
    if (!match) return;
    match.history.push({
      t: match.clock,
      ball: { x: match.ball.x, y: match.ball.y, z: match.ball.z },
      players: match.players.map(p => ({ x: p.x, y: p.y, face: p.face, anim: p.anim }))
    });
    if (match.history.length > 220) match.history.shift();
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
    const hx = match.ball.x, hy = match.ball.y;
    for (let i = 1; i <= 28; i++) {
      const k = i / 28;
      match.history.push({
        t: match.clock,
        ball: { x: lerp(side === 0 ? 78 : 27, side === 0 ? PITCH_L + 0.35 : -0.35, k), y: lerp(hy, 34, k), z: 0.25 + Math.sin(k * Math.PI) * 1.35 },
        players: match.players.map(p => ({ x: p.x, y: p.y, face: p.face, anim: p.anim }))
      });
    }
    void hx;
    match.pendingGoal = side;
  }

  function playersReady() { return match && match.players && match.players.length && match.players[0].view; }

  function forceDive() {
    if (!playersReady()) { pending = 'dive'; return; }
    const gk = match.players.find(p => p.gk && p.team === 1);
    if (gk) { gk.act = 'diveR'; gk.animT = 3.2; gk.face = Math.PI; }
    camMode = 'dive';
    match.closeTarget = gk;
  }
  function forceCloseup() {
    if (!playersReady()) { pending = 'close'; return; }
    const p = match.players.find(q => q.ctrl) || match.players[9];
    camMode = 'close'; match.closeTarget = p;
  }
  function forceBroadcast() { camMode = 'broadcast'; introT = 0; }
  function forceStadium() {
    if (!match) { pending = 'stadium'; return; }
    camMode = 'stadium';
  }
  function forceCelebrate() {
    if (!playersReady()) { pending = 'celebrate'; return; }
    const p = match.players.find(q => q.team === 0 && !q.gk) || match.players[9];
    p.act = 'celebrate'; p.animT = 3.5; camMode = 'celebrate'; match.closeTarget = p;
  }

  function animateCrowd(t) {
    if (!crowd) return;
    const dummy = new THREE.Object3D();
    const n = crowd.count;
    const step = quality === 'low' ? 4 : 1;
    for (let i = 0; i < n; i += step) {
      crowd.getMatrixAt(i, dummy.matrix);
      dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale);
      const base = crowd.userData.base[i] || 1.4;
      const bob = Math.sin(t * 2.4 + i) * 0.04 + (crowdCheerT > 0 ? Math.abs(Math.sin(t * 9 + i)) * 0.42 : 0);
      dummy.position.y = base + bob;
      dummy.updateMatrix(); crowd.setMatrixAt(i, dummy.matrix);
      const heads = crowd.userData.heads;
      const legs = crowd.userData.legs;
      if (legs) {
        dummy.position.y = base - 0.28 + bob;
        dummy.updateMatrix(); legs.setMatrixAt(i, dummy.matrix);
      }
      if (heads) {
        dummy.position.y = base + 0.32 + bob;
        dummy.updateMatrix(); heads.setMatrixAt(i, dummy.matrix);
      }
    }
    crowd.instanceMatrix.needsUpdate = true;
    if (crowd.userData.heads) crowd.userData.heads.instanceMatrix.needsUpdate = true;
    if (crowd.userData.legs) crowd.userData.legs.instanceMatrix.needsUpdate = true;
  }

  function deformNets(dt) {
    nets.forEach(n => {
      n.bulge = Math.max(0, n.bulge - dt * 1.1);
      const pos = n.mesh.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i);
        const dz = n.bulge * Math.max(0, 1 - Math.hypot(x - (n.hitZ - 34), y - (n.hitY - GOAL_H / 2)) / 2.4);
        pos.setZ(i, dz);
      }
      pos.needsUpdate = true;
    });
  }

  function hitNet(ball) {
    nets.forEach(n => {
      if (Math.abs(ball.x - n.x) < 2.2 && Math.abs(ball.y - 34) < GOAL_W / 2 + 0.4) {
        n.bulge = 0.9; n.hitZ = ball.y; n.hitY = Math.max(0.3, ball.z);
      }
    });
  }

  function pose(p, dt) {
    const v = p.view; if (!v || !v.rigged) return;
    p.animT = Math.max(0, (p.animT || 0) - dt);
    const spd = Math.hypot(p.vx || 0, p.vy || 0);
    let anim = p.act && p.animT > 0 ? p.act : (spd > 6.2 ? 'sprint' : spd > 1.2 ? 'jog' : 'idle');
    if (match && match.ball.owner === p && spd > 1) anim = p.act && p.animT > 0 ? p.act : 'dribble';
    if (p.gk && match && match.ball.owner === p) anim = 'catch';
    p.anim = anim;
    const name = CLIP[anim] || CLIP.idle;
    if (v.current !== name && v.actions[name]) {
      const next = v.actions[name];
      const prev = v.actions[v.current];
      next.reset();
      next.setLoop(ONCE[anim] ? THREE.LoopOnce : THREE.LoopRepeat, ONCE[anim] ? 1 : Infinity);
      next.clampWhenFinished = !!ONCE[anim];
      next.fadeIn(0.12).play();
      if (prev) prev.fadeOut(0.12);
      v.current = name;
    }
    if (v.mixer) v.mixer.update(dt);
    if (anim === 'diveL' || anim === 'diveR') {
      const s = anim === 'diveL' ? -1 : 1;
      v.root.rotation.z = s * 1.15;
      v.root.position.y = 0.42;
    } else {
      v.root.rotation.z = 0;
      v.root.position.y = 0;
    }
    if (v.beard) {
      const head = v.model.getObjectByName('head');
      if (head) {
        const hp = new THREE.Vector3();
        head.getWorldPosition(hp);
        v.root.updateMatrixWorld(true);
        v.root.worldToLocal(hp);
        v.beard.position.set(hp.x, hp.y - 0.078, hp.z + 0.042);
        v.beard.rotation.set(0, 0, 0);
      }
    }
    v.ring.visible = !!p.ctrl;
  }

  function syncViews(dt) {
    if (!match) return;
    match.players.forEach(p => {
      if (!p.view) return;
      p.view.root.position.set(p.x, 0, p.y);
      p.view.root.rotation.y = Math.PI / 2 - p.face;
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
      tx = lerp(18, b.x, k); ty = lerp(16, 12, k); tz = lerp(-26, b.y - 22, k);
      lx = lerp(52, b.x, k); lz = lerp(34, b.y, k); ly = 2;
      if (introT <= 0) camMode = 'broadcast';
    } else if (camMode === 'replay' && replay) {
      const shot = replay.t < 2.1 ? 0 : replay.t < 3.6 ? 1 : 2;
      const gx = replay.goalX != null ? replay.goalX : (b.x > 52 ? PITCH_L : 0);
      if (shot === 0) { tx = gx + (gx > 52 ? -7.5 : 7.5); ty = 2.2; tz = 27.2; lx = gx * 0.35 + b.x * 0.65; ly = 1.15; lz = 34; }
      else if (shot === 1) { tx = gx + (gx > 52 ? 6.5 : -6.5); ty = 1.7; tz = 34; lx = gx; ly = 1.2; lz = 34; }
      else if (replay.scorer) {
        const s = replay.scorer;
        tx = s.x + Math.cos(s.face) * 1.35; ty = 1.62; tz = s.y + Math.sin(s.face) * 1.35;
        lx = s.x; ly = 1.55; lz = s.y;
      }
    } else if ((camMode === 'close' || camMode === 'celebrate') && match.closeTarget) {
      const p = match.closeTarget;
      p.vx = 0; p.vy = 0;
      const head = p.view && p.view.model && p.view.model.getObjectByName('head');
      const wp = new THREE.Vector3(p.x, 1.58, p.y);
      if (head) head.getWorldPosition(wp);
      const dist = camMode === 'celebrate' ? 2.35 : 1.58;
      tx = wp.x + Math.cos(p.face) * dist; ty = wp.y + 0.1; tz = wp.z + Math.sin(p.face) * dist;
      lx = wp.x; ly = wp.y + 0.05; lz = wp.z;
      camera.fov = camMode === 'celebrate' ? 34 : 30;
      camera.updateProjectionMatrix();
      camera.position.set(tx, ty, tz); camera.lookAt(lx, ly, lz);
      if (faceLight) { faceLight.intensity = 0.55; faceLight.position.set(tx + 0.25, ty + 0.22, tz); }
      return;
    } else if (camMode === 'dive' && match.closeTarget) {
      const p = match.closeTarget;
      tx = p.x - 3.1; ty = 1.15; tz = p.y + 2.6;
      lx = p.x; ly = 0.7; lz = p.y;
      camera.position.set(tx, ty, tz);
      camera.lookAt(lx, ly, lz); return;
    } else if (camMode === 'stadium') {
      camera.position.set(8, 16, -10); camera.lookAt(64, 7, 38); return;
    } else {
      tx = clamp(b.x, 16, 89); ty = 12.5; tz = b.y - 23;
    }
    if (camera.fov !== 42) { camera.fov = 42; camera.updateProjectionMatrix(); }
    camera.position.x = lerp(camera.position.x || tx, tx, 1 - Math.pow(0.002, dt));
    camera.position.y = lerp(camera.position.y || ty, ty, 1 - Math.pow(0.004, dt));
    camera.position.z = lerp(camera.position.z || tz, tz, 1 - Math.pow(0.002, dt));
    camera.lookAt(lx, ly, lz);
    if (faceLight) faceLight.intensity = 0;
  }

  function render(dt) {
    if (!ready) return;
    const t = performance.now() / 1000;
    if (match) {
      if (replay) {
        if (!replay.wall) replay.wall = performance.now();
        replay.t = (performance.now() - replay.wall) / 1000;
        const frames = replay.frames;
        if (frames.length) {
          const span = Math.min(frames.length - 1, 48);
          const start = frames.length - 1 - span;
          const u = clamp(replay.t / 2.6, 0, 1);
          const idx = start + Math.floor(u * span);
          const fr = frames[idx];
          match.ball.x = fr.ball.x; match.ball.y = fr.ball.y; match.ball.z = fr.ball.z;
          match.players.forEach((p, i) => { if (fr.players[i]) { p.x = fr.players[i].x; p.y = fr.players[i].y; p.face = fr.players[i].face; } });
          if (replay.scorer) { replay.scorer.act = 'celebrate'; replay.scorer.animT = 1; }
          hitNet(match.ball);
        }
        if (replay.t >= replay.dur || replay.skip) { replay = null; if (camMode === 'replay') camMode = 'broadcast'; if (hooks.onReplayEnd) hooks.onReplayEnd(); }
      }
      syncViews(dt);
      updateCamera(dt);
      deformNets(dt);
    } else {
      camera.position.set(52, 16, -18); camera.lookAt(52, 1, 34);
    }
    crowdCheerT = Math.max(0, crowdCheerT - dt);
    if (quality !== 'low' || crowdCheerT > 0) animateCrowd(t);
    drawFrame();
    void clock3;
  }

  global.FootballMatch = {
    init, start, stop, render, setQuality, detectQuality, startReplay, skipReplay,
    forceGoal, forceDive, forceCloseup, forceStadium, forceCelebrate, forceBroadcast, cheer() { crowdCheerT = 2.4; }, hitNet, record,
    get quality() { return quality; },
    get replaying() { return !!replay; },
    get camMode() { return camMode; },
    debug() {
      const mats = [];
      if (scene) scene.traverse(o => {
        if (!o.isSkinnedMesh || !o.material) return;
        const m = o.material;
        if (mats.some(x => x.mat === (m.name || m.type) && x.mesh === o.name)) return;
        const skin = o.geometry && o.geometry.attributes.skinIndex;
        const bones = o.skeleton ? o.skeleton.bones.map(b => b.name) : [];
        const used = {};
        if (skin && (m.name === 'glove' || m.name === 'skin')) {
          for (let i = 0; i < skin.count; i++) {
            const bi = skin.getX(i);
            used[bones[bi] || ('?' + bi)] = (used[bones[bi] || ('?' + bi)] || 0) + 1;
          }
        }
        mats.push({
          bones: m.name === 'glove' ? used : undefined,
          mesh: o.name, mat: m.name || m.type,
          map: !!(m.map && m.map.image),
          mapW: m.map && m.map.image ? m.map.image.width : 0,
          color: m.color ? m.color.getHexString() : '',
          vertexColors: !!m.vertexColors,
          transparent: !!m.transparent, alphaTest: m.alphaTest || 0,
          opacity: m.opacity
        });
      });
      return {
        cam: camera ? camera.position.toArray() : null,
        mode: camMode,
        target: match && match.closeTarget ? { x: match.closeTarget.x, y: match.closeTarget.y, face: match.closeTarget.face } : null,
        mats
      };
    },
    resize: onResize
  };
})(window);
