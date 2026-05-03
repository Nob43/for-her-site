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
  scene.background = new THREE.Color(0x6a8ba8);
  scene.fog = new THREE.Fog(0x8aa9b8, 14, 52);

  var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
  camera.position.set(0.15, 1.42, 5.35);
  camera.lookAt(0, 1.05, -0.32);

  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  root.appendChild(renderer.domElement);

  var pivot = new THREE.Group();
  scene.add(pivot);

  /* --- луна (не на pivot — не крутится с парком) --- */
  var moonGroup = new THREE.Group();
  moonGroup.position.set(-5.5, 9, -12);
  scene.add(moonGroup);

  var moonMat = new THREE.MeshStandardMaterial({
    color: 0xf5f0dc,
    emissive: 0xf8f4e0,
    emissiveIntensity: 0.35,
    roughness: 0.9,
    metalness: 0,
  });
  var moon = new THREE.Mesh(new THREE.SphereGeometry(0.85, 24, 20), moonMat);
  moonGroup.add(moon);

  var moonGlow = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 16, 14),
    new THREE.MeshBasicMaterial({
      color: 0xe8f4ff,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    })
  );
  moonGroup.add(moonGlow);

  /* --- трава --- */
  var grass = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80, 1, 1),
    new THREE.MeshStandardMaterial({
      color: 0x3a7d52,
      roughness: 0.94,
      metalness: 0,
    })
  );
  grass.rotation.x = -Math.PI / 2;
  grass.receiveShadow = true;
  pivot.add(grass);

  /* --- дорожка --- */
  var pathMat = new THREE.MeshStandardMaterial({
    color: 0x7a756d,
    roughness: 0.9,
    metalness: 0.04,
  });
  var pathGroup = new THREE.Group();
  for (var p = 0; p < 18; p++) {
    var t = p / 17;
    var z = 4.2 - t * 5.8;
    var x = Math.sin(t * Math.PI * 0.35) * 0.55;
    var tile = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.75), pathMat);
    tile.position.set(x, 0.03, z);
    tile.rotation.y = Math.sin(t * Math.PI * 0.28) * 0.25;
    pathGroup.add(tile);
  }
  pivot.add(pathGroup);

  function addTree(x, z, s) {
    var g = new THREE.Group();
    var trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12 * s, 0.16 * s, 1.1 * s, 8),
      new THREE.MeshStandardMaterial({ color: 0x4a3224, roughness: 0.96, metalness: 0 })
    );
    trunk.position.y = 0.55 * s;
    g.add(trunk);
    var crown = new THREE.Mesh(
      new THREE.ConeGeometry(0.85 * s, 1.6 * s, 10),
      new THREE.MeshStandardMaterial({ color: 0x256340, roughness: 0.88, metalness: 0 })
    );
    crown.position.y = 1.35 * s;
    g.position.set(x, 0, z);
    g.add(crown);
    pivot.add(g);
  }
  addTree(-3.2, -1.8, 1);
  addTree(3.5, -2.2, 0.92);
  addTree(-4, 1.5, 0.75);
  addTree(4.2, 0.8, 0.88);
  addTree(-2.8, 3, 0.65);

  /* --- лавочка --- */
  var wood = new THREE.MeshStandardMaterial({ color: 0x5c3a1f, roughness: 0.8, metalness: 0.06 });
  var woodDark = new THREE.MeshStandardMaterial({ color: 0x3d2612, roughness: 0.84, metalness: 0.08 });
  var bench = new THREE.Group();

  var legGeo = new THREE.BoxGeometry(0.14, 0.82, 0.14);
  var legL = new THREE.Mesh(legGeo, woodDark);
  legL.position.set(-0.62, 0.41, 0.12);
  bench.add(legL);
  var legR = new THREE.Mesh(legGeo, woodDark);
  legR.position.set(0.62, 0.41, 0.12);
  bench.add(legR);
  var legBackL = new THREE.Mesh(legGeo, woodDark);
  legBackL.position.set(-0.62, 0.41, -0.28);
  bench.add(legBackL);
  var legBackR = new THREE.Mesh(legGeo, woodDark);
  legBackR.position.set(0.62, 0.41, -0.28);
  bench.add(legBackR);

  var seat = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 0.52), wood);
  seat.position.set(0, 0.86, -0.08);
  bench.add(seat);

  var backRest = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.48, 0.09), wood);
  backRest.position.set(0, 1.18, -0.32);
  backRest.rotation.x = -0.12;
  bench.add(backRest);

  var armGeo = new THREE.BoxGeometry(0.1, 0.22, 0.45);
  var armL = new THREE.Mesh(armGeo, woodDark);
  armL.position.set(-0.72, 0.98, -0.05);
  bench.add(armL);
  var armR = new THREE.Mesh(armGeo, woodDark);
  armR.position.set(0.72, 0.98, -0.05);
  bench.add(armR);

  bench.position.set(0, 0, -0.35);
  pivot.add(bench);

  var seatTopY = 0.91;
  var matSkin = new THREE.MeshStandardMaterial({ color: 0xf5cbb8, roughness: 0.65, metalness: 0 });

  function limb(color) {
    return new THREE.MeshStandardMaterial({ color: color, roughness: 0.76, metalness: 0.04 });
  }

  var boy = new THREE.Group();
  boy.position.set(-0.3, seatTopY, 0.02);

  var boyTorso = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.16), limb(0x4a6fa5));
  boyTorso.position.set(0, 0.2, 0.04);
  boy.add(boyTorso);

  var boyHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), matSkin);
  boyHead.position.set(0, 0.44, 0.02);
  boy.add(boyHead);

  var boyLegL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.12), limb(0x2c3a4d));
  boyLegL.position.set(-0.06, 0.06, 0.22);
  boy.add(boyLegL);
  var boyLegR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.12), limb(0x2c3a4d));
  boyLegR.position.set(0.06, 0.06, 0.22);
  boy.add(boyLegR);

  var boyArmL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.08), limb(0x4a6fa5));
  boyArmL.position.set(-0.18, 0.22, 0.08);
  boyArmL.rotation.x = 0.35;
  boy.add(boyArmL);
  var boyArmR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.08), limb(0x4a6fa5));
  boyArmR.position.set(0.16, 0.2, 0.12);
  boyArmR.rotation.z = -0.45;
  boyArmR.rotation.x = 0.2;
  boy.add(boyArmR);

  bench.add(boy);

  var girl = new THREE.Group();
  girl.position.set(0.14, seatTopY, 0.02);
  girl.rotation.y = -0.42;
  girl.rotation.z = 0.1;

  var girlTorso = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.15), limb(0xd494b8));
  girlTorso.position.set(0, 0.18, 0.02);
  girl.add(girlTorso);

  var girlSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.14, 12), limb(0xc97daa));
  girlSkirt.position.set(0, 0.05, 0.06);
  girl.add(girlSkirt);

  var girlLegL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.18, 0.1), matSkin);
  girlLegL.position.set(-0.05, 0.02, 0.2);
  girl.add(girlLegL);
  var girlLegR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.18, 0.1), matSkin);
  girlLegR.position.set(0.05, 0.02, 0.2);
  girl.add(girlLegR);

  var girlHead = new THREE.Group();
  girlHead.position.set(-0.1, 0.38, 0.06);
  girlHead.rotation.z = 0.55;
  girlHead.rotation.y = 0.15;

  var girlFace = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), matSkin);
  girlHead.add(girlFace);

  var girlHair = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), limb(0x3d2818));
  girlHair.scale.set(1.08, 0.52, 1.05);
  girlHair.position.set(0, 0.07, -0.04);
  girlHair.rotation.x = -0.25;
  girlHead.add(girlHair);

  girl.add(girlHead);

  var girlArm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.18, 0.07), matSkin);
  girlArm.position.set(-0.08, 0.2, 0.1);
  girlArm.rotation.set(0.5, 0, -0.35);
  girl.add(girlArm);

  bench.add(girl);

  /* свет на сцене, не на pivot — крутится только парк */
  scene.add(new THREE.AmbientLight(0xb8c9e8, 0.38));
  scene.add(new THREE.HemisphereLight(0xd4e8ff, 0x3d5a40, 0.45));

  var sun = new THREE.DirectionalLight(0xffecd4, 0.55);
  sun.position.set(-8, 12, 6);
  scene.add(sun);

  var moonLight = new THREE.PointLight(0xd8e8ff, 0.6, 40, 1.5);
  moonLight.position.copy(moonGroup.position);
  scene.add(moonLight);

  var fill = new THREE.DirectionalLight(0xa8c0ff, 0.18);
  fill.position.set(6, 5, -5);
  scene.add(fill);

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

    var targetRX = reduceMotion ? 0 : mouse.active ? mouse.y * -0.12 : Math.sin(t * 0.12) * 0.04;
    var targetRY = reduceMotion ? 0 : mouse.active ? mouse.x * 0.28 : Math.sin(t * 0.18) * 0.08;
    pivot.rotation.x += (targetRX - pivot.rotation.x) * 0.055;
    pivot.rotation.y += (targetRY - pivot.rotation.y) * 0.055;

    if (!reduceMotion) {
      girlHead.rotation.z = 0.52 + Math.sin(t * 0.8) * 0.02;
      boyArmR.rotation.z = -0.45 + Math.sin(t * 0.6) * 0.03;
    }

    renderer.render(scene, camera);
  }

  tick();
})();
