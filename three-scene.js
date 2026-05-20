/* ============================================================
   THREE.JS BACKGROUND SCENE — v2
   Wireframe globe + floating finance data nodes + orbit rings
   Tech-finance aesthetic: dark navy, electric blue, cyan
   Mouse parallax + scroll-driven camera
   ============================================================ */

(function () {
  if (typeof THREE === 'undefined') return;

  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: window.devicePixelRatio < 2, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 300);
  camera.position.set(0, 0, 32);

  const isMobile = window.innerWidth < 768;
  const R = 10; // globe radius

  /* ── GLOBE WIREFRAME LAYERS ─────────────────────────────── */
  function makeGlobe(radius, detail, color, opacity) {
    const geo = new THREE.IcosahedronGeometry(radius, detail);
    const mat = new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity });
    return new THREE.Mesh(geo, mat);
  }

  const globe      = makeGlobe(R,        isMobile ? 3 : 5, 0x06B6D4, 0.08);
  const innerGlobe = makeGlobe(R * 0.72, isMobile ? 2 : 4, 0x3B82F6, 0.04);
  const outerGlobe = makeGlobe(R * 1.22, 2,                0x818CF8, 0.025);
  scene.add(globe, innerGlobe, outerGlobe);

  /* ── SURFACE PARTICLES ──────────────────────────────────── */
  const PC  = isMobile ? 700 : 1800;
  const pos = new Float32Array(PC * 3);
  const col = new Float32Array(PC * 3);
  const sz  = new Float32Array(PC);
  const cC  = new THREE.Color('#06B6D4');
  const cB  = new THREE.Color('#3B82F6');
  const cI  = new THREE.Color('#818CF8');
  const cD  = new THREE.Color('#1E3A5F');

  for (let i = 0; i < PC; i++) {
    const phi = Math.acos(2 * Math.random() - 1);
    const th  = 2 * Math.PI * Math.random();
    const r   = Math.random() < 0.65 ? R + (Math.random() - 0.5) * 1.8 : R * (0.4 + Math.random() * 1.4);
    pos[i*3]   = r * Math.sin(phi) * Math.cos(th);
    pos[i*3+1] = r * Math.sin(phi) * Math.sin(th);
    pos[i*3+2] = r * Math.cos(phi);
    const t = Math.random();
    const c = t < 0.2 ? cC : t < 0.45 ? cB : t < 0.65 ? cI : cD;
    const b = 0.3 + Math.random() * 0.7;
    col[i*3]   = c.r * b; col[i*3+1] = c.g * b; col[i*3+2] = c.b * b;
    sz[i] = 0.3 + Math.random() * 1.5;
  }

  const ptGeo = new THREE.BufferGeometry();
  ptGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  ptGeo.setAttribute('color',    new THREE.BufferAttribute(col, 3));
  ptGeo.setAttribute('size',     new THREE.BufferAttribute(sz, 1));

  const ptMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `
      attribute float size; attribute vec3 color; varying vec3 vColor;
      uniform float uTime; uniform float uPR;
      void main() {
        vColor = color;
        vec3 p = position;
        p += normalize(p) * sin(uTime * 0.4 + length(p) * 0.25) * 0.2;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = size * uPR * (280.0 / -mv.z);
        gl_Position  = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        gl_FragColor = vec4(vColor, (1.0 - smoothstep(0.15, 0.5, d)) * 0.9);
      }
    `,
    transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, vertexColors: true,
  });

  const points = new THREE.Points(ptGeo, ptMat);
  scene.add(points);

  /* ── ORBIT RINGS ─────────────────────────────────────────── */
  if (!isMobile) {
    [[12.5, 0x06B6D4, 0.10, 0.2, 0.5], [14.8, 0x3B82F6, 0.06, -0.5, 1.3]].forEach(([r, color, op, rx, rz]) => {
      const geo = new THREE.RingGeometry(r - 0.03, r + 0.03, 100);
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(geo, mat);
      ring.rotation.x = Math.PI / 2 + rx;
      ring.rotation.z = rz;
      scene.add(ring);
    });
  }

  /* ── EQUATOR + MERIDIANS ─────────────────────────────────── */
  const eqPts = Array.from({ length: 129 }, (_, i) => {
    const a = (i / 128) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * R, 0, Math.sin(a) * R);
  });
  scene.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(eqPts),
    new THREE.LineBasicMaterial({ color: 0x06B6D4, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending })
  ));

  [0, 1.05, 2.1].forEach((off) => {
    const mPts = Array.from({ length: 81 }, (_, i) => {
      const a = (i / 80) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a + off) * R, Math.sin(a) * R * 0.88, Math.sin(a + off) * R * 0.44);
    });
    scene.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(mPts),
      new THREE.LineBasicMaterial({ color: 0x3B82F6, transparent: true, opacity: 0.055, blending: THREE.AdditiveBlending })
    ));
  });

  /* ── FINANCE DATA NODES ──────────────────────────────────── */
  const nodeGroup = new THREE.Group();
  scene.add(nodeGroup);

  const nodeConfig = [
    { r: 13.5, spd:  0.28, tilt: 0.45, size: 0.22, color: 0x06B6D4 },
    { r: 14.3, spd: -0.20, tilt:-0.65, size: 0.18, color: 0x3B82F6 },
    { r: 12.9, spd:  0.16, tilt: 1.10, size: 0.20, color: 0x818CF8 },
    { r: 15.1, spd: -0.13, tilt: 0.80, size: 0.15, color: 0x06B6D4 },
    { r: 13.2, spd:  0.25, tilt:-0.30, size: 0.16, color: 0x3B82F6 },
  ];

  const nodeMeshes = nodeConfig.map((nd) => {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(nd.size, 8, 8),
      new THREE.MeshBasicMaterial({ color: nd.color, transparent: true, opacity: 0.9 })
    );
    mesh.userData = nd;
    mesh.position.set(nd.r, 0, 0);
    nodeGroup.add(mesh);

    /* Connection line to centre */
    const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), mesh.position.clone()]);
    const line = new THREE.Line(lineGeo,
      new THREE.LineBasicMaterial({ color: nd.color, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending })
    );
    line.userData.node = mesh;
    nodeGroup.add(line);
    return mesh;
  });

  /* ── MOUSE / SCROLL ──────────────────────────────────────── */
  const mouse = { x: 0, y: 0 }, sm = { x: 0, y: 0 };
  let scrollY = 0;
  window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth  - 0.5) * 2;
    mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
  });
  window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    ptMat.uniforms.uPR.value = renderer.getPixelRatio();
  });

  /* ── RENDER LOOP ─────────────────────────────────────────── */
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t  = clock.getElapsedTime();
    ptMat.uniforms.uTime.value = t;

    /* Smooth mouse → camera */
    sm.x += (mouse.x - sm.x) * 0.035;
    sm.y += (mouse.y - sm.y) * 0.035;
    const sf     = Math.min(scrollY / Math.max(document.body.scrollHeight - window.innerHeight, 1), 1);
    const tgtZ   = 32 - sf * 9;
    camera.position.x += (sm.x * 2.5 - camera.position.x) * 0.05;
    camera.position.y += (-sm.y * 1.8 - camera.position.y) * 0.05;
    camera.position.z += (tgtZ - camera.position.z) * 0.04;
    camera.lookAt(scene.position);

    /* Globe layers rotate at different speeds */
    globe.rotation.y       =  t * 0.05;  globe.rotation.x       = t * 0.018;
    innerGlobe.rotation.y  = -t * 0.08;  innerGlobe.rotation.z  = t * 0.028;
    outerGlobe.rotation.y  =  t * 0.028; outerGlobe.rotation.x  = -t * 0.012;
    points.rotation.y = t * 0.035; points.rotation.x = t * 0.012;

    /* Orbit nodes */
    nodeMeshes.forEach((mesh) => {
      const nd = mesh.userData;
      const a  = t * nd.spd;
      mesh.position.set(nd.r * Math.cos(a), Math.sin(a * 0.7 + nd.tilt) * 2.8, nd.r * Math.sin(a));
    });

    /* Update line endpoints */
    nodeGroup.children.forEach((child) => {
      if (child.userData.node) {
        const p = child.geometry.attributes.position;
        const m = child.userData.node.position;
        p.setXYZ(1, m.x, m.y, m.z);
        p.needsUpdate = true;
      }
    });

    /* Fade scene on deep scroll */
    const fade = 1 - sf * 0.5;
    globe.material.opacity      = 0.08  * fade;
    innerGlobe.material.opacity = 0.04  * fade;
    outerGlobe.material.opacity = 0.025 * fade;

    renderer.render(scene, camera);
  }

  animate();
})();
