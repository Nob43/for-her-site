(function () {
  var THREE = window.THREE;
  if (!THREE) return;

  var root = document.getElementById("canvas-root");
  if (!root) return;

  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0712);
  scene.fog = new THREE.FogExp2(0x151028, 0.038);

  var camera = new THREE.PerspectiveCamera(48, 1, 0.1, 80);
  camera.position.set(0, 0.35, 4.8);

  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  root.appendChild(renderer.domElement);

  var pivot = new THREE.Group();
  scene.add(pivot);

  function buildLantern() {
    var g = new THREE.Group();

    var paper = new THREE.MeshStandardMaterial({
      color: 0xfff3dc,
      emissive: 0xff9a3c,
      emissiveIntensity: reduceMotion ? 0.22 : 0.38,
      roughness: 0.42,
      metalness: 0.04,
      transparent: true,
      opacity: 0.94,
      side: THREE.DoubleSide,
    });

    var body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.46, 1.05, 40, 1, true),
      paper
    );
    body.castShadow = false;
    g.add(body);

    var rimMat = new THREE.MeshStandardMaterial({
      color: 0xc4753a,
      roughness: 0.55,
      metalness: 0.15,
      emissive: 0x331100,
      emissiveIntensity: 0.15,
    });
    var topRim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 10, 48), rimMat);
    topRim.rotation.x = Math.PI / 2;
    topRim.position.y = 0.52;
    g.add(topRim);

    var botRim = topRim.clone();
    botRim.position.y = -0.52;
    g.add(botRim);

    var lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.22, 0.18, 20),
      rimMat
    );
    lid.position.y = 0.62;
    g.add(lid);

    var inner = new THREE.PointLight(0xffb56b, reduceMotion ? 1.2 : 2.4, 6, 1.8);
    inner.position.set(0, 0.05, 0);
    g.add(inner);

    var fill = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xffe0a8 })
    );
    fill.position.y = -0.15;
    g.add(fill);

    return g;
  }

  var lantern = buildLantern();
  pivot.add(lantern);

  var amb = new THREE.AmbientLight(0x3a3560, 0.35);
  scene.add(amb);

  var rimLight = new THREE.DirectionalLight(0xffc4a8, 0.45);
  rimLight.position.set(3, 2, 4);
  scene.add(rimLight);

  var cool = new THREE.DirectionalLight(0x8899ff, 0.12);
  cool.position.set(-4, -1, -2);
  scene.add(cool);

  var count = Math.min(2400, Math.floor((window.innerWidth * window.innerHeight) / 420));
  var positions = new Float32Array(count * 3);
  var colors = new Float32Array(count * 3);
  var velocities = new Float32Array(count * 3);
  var phases = new Float32Array(count);

  var palette = [
    new THREE.Color(0xffe8c4),
    new THREE.Color(0xffc978),
    new THREE.Color(0xffaa55),
    new THREE.Color(0xffeedd),
    new THREE.Color(0xffb8a0),
  ];

  for (var i = 0; i < count; i++) {
    var u = Math.random();
    var v = Math.random();
    var theta = u * Math.PI * 2;
    var phi = Math.acos(2 * v - 1);
    var r = 1.2 + Math.random() * 4.2;
    var sinPhi = Math.sin(phi);
    positions[i * 3] = r * sinPhi * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) * 0.85 + (Math.random() - 0.5) * 0.6;
    positions[i * 3 + 2] = r * sinPhi * Math.sin(theta);

    var c = palette[(Math.random() * palette.length) | 0];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;

    velocities[i * 3] = (Math.random() - 0.5) * 0.0022;
    velocities[i * 3 + 1] = 0.001 + Math.random() * 0.004;
    velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.0022;
    phases[i] = Math.random() * Math.PI * 2;
  }

  var pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  var pMat = new THREE.PointsMaterial({
    size: reduceMotion ? 0.045 : 0.055,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  var fireflies = new THREE.Points(pGeo, pMat);
  scene.add(fireflies);

  var mouse = { x: 0, y: 0, active: false };
  function onPointer(ev) {
    mouse.active = true;
    mouse.x = (ev.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (ev.clientY / window.innerHeight) * 2 - 1;
  }
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("pointerdown", onPointer, { passive: true });

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener("resize", onResize);
  onResize();

  var clock = new THREE.Clock();

  function tick() {
    requestAnimationFrame(tick);
    var t = clock.getElapsedTime();
    var posAttr = pGeo.attributes.position;
    var arr = posAttr.array;

    if (!reduceMotion) {
      lantern.position.y = Math.sin(t * 0.9) * 0.08;
      lantern.rotation.z = Math.sin(t * 0.45) * 0.04;
    }

    var targetRX = reduceMotion ? 0 : mouse.active ? mouse.y * -0.18 : Math.sin(t * 0.15) * 0.06;
    var targetRY = reduceMotion ? 0 : mouse.active ? mouse.x * 0.42 : Math.sin(t * 0.22) * 0.2;
    pivot.rotation.x += (targetRX - pivot.rotation.x) * 0.06;
    pivot.rotation.y += (targetRY - pivot.rotation.y) * 0.06;

    for (var j = 0; j < count; j++) {
      var ix = j * 3;
      arr[ix] += velocities[ix];
      arr[ix + 1] += velocities[ix + 1];
      arr[ix + 2] += velocities[ix + 2];

      arr[ix] += Math.sin(t * 0.7 + phases[j]) * 0.00035;
      arr[ix + 2] += Math.cos(t * 0.55 + phases[j]) * 0.00035;

      var dist = Math.sqrt(arr[ix] * arr[ix] + arr[ix + 1] * arr[ix + 1] + arr[ix + 2] * arr[ix + 2]);
      if (dist > 6.2 || arr[ix + 1] > 3.2) {
        var u2 = Math.random();
        var v2 = Math.random();
        var th = u2 * Math.PI * 2;
        var ph = Math.acos(2 * v2 - 1);
        var r2 = 1.4 + Math.random() * 2.2;
        var sp = Math.sin(ph);
        arr[ix] = r2 * sp * Math.cos(th);
        arr[ix + 1] = -1.8 - Math.random() * 1.5;
        arr[ix + 2] = r2 * sp * Math.sin(th);
      }
    }
    posAttr.needsUpdate = true;

    renderer.render(scene, camera);
  }

  tick();
})();
