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
  scene.background = new THREE.Color(0xb8dce8);
  scene.fog = new THREE.Fog(0xc5e6d8, 12, 48);

  var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
  camera.position.set(0.15, 1.42, 5.35);
  camera.lookAt(0, 1.05, -0.32);

  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  root.appendChild(renderer.domElement);

  var pivot = new THREE.Group();
  scene.add(pivot);

  /* --- трава --- */
  var grass = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80, 1, 1),
    new THREE.MeshStandardMaterial({
      color: 0x3d8f5a,
      roughness: 0.92,
      metalness: 0,
    })
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = 0;
  grass.receiveShadow = true;
  pivot.add(grass);

  /* --- дорожка (плиты вдоль дуги) --- */
  var pathMat = new THREE.MeshStandardMaterial({
    color: 0x8f8a82,
    roughness: 0.88,
    metalness: 0.05,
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

  /* --- деревья --- */
  function addTree(x, z, s) {
    var g = new THREE.Group();
    var trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12 * s, 0.16 * s, 1.1 * s, 8),
      new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.95, metalness: 0 })
    );
    trunk.position.y = 0.55 * s;
    g.add(trunk);
    var crown = new THREE.Mesh(
      new THREE.ConeGeometry(0.85 * s, 1.6 * s, 10),
      new THREE.MeshStandardMaterial({ color: 0x2d7a4e, roughness: 0.85, metalness: 0 })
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
  var wood = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.78, metalness: 0.08 });
  var woodDark = new THREE.MeshStandardMaterial({ color: 0x4a2f18, roughness: 0.82, metalness: 0.1 });
  var bench = new THREE.Group();

  var legL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.82, 0.14), woodDark);
  legL.position.set(-0.62, 0.41, 0.12);
  bench.add(legL);
  var legR = legL.clone();
  legR.position.set(0.62, 0.41, 0.12);
  bench.add(legR);
  var legBackL = legL.clone();
  legBackL.position.set(-0.62, 0.41, -0.28);
  bench.add(legBackL);
  var legBackR = legL.clone();
  legBackR.position.set(0.62, 0.41, -0.28);
  bench.add(legBackR);

  var seat = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 0.52), wood);
  seat.position.set(0, 0.86, -0.08);
  bench.add(seat);

  var backRest = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.48, 0.09), wood);
  backRest.position.set(0, 1.18, -0.32);
  backRest.rotation.x = -0.12;
  bench.add(backRest);

  var armL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.45), woodDark);
  armL.position.set(-0.72, 0.98, -0.05);
  bench.add(armL);
  var armR = armL.clone();
  armR.position.set(0.72, 0.98, -0.05);
  bench.add(armR);

  bench.position.set(0, 0, -0.35);
  pivot.add(bench);

  var seatTopY = 0.91;

  var skin = 0xf5cbb8;
  var matSkin = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.65, metalness: 0 });

  function limb(color, rough) {
    return new THREE.MeshStandardMaterial({ color: color, roughness: rough != null ? rough : 0.75, metalness: 0.05 });
  }

  /* --- мальчик (слева от камеры) --- */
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
  var boyLegR = boyLegL.clone();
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

  /* --- девочка: ближе, голова на плече --- */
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
  var girlLegR = girlLegL.clone();
  girlLegR.position.set(0.05, 0.02, 0.2);
  girl.add(girlLegR);

  var girlHead = new THREE.Group();
  girlHead.position.set(-0.1, 0.38, 0.06);
  girlHead.rotation.z = 0.55;
  girlHead.rotation.y = 0.15;

  var girlFace = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), matSkin);
  girlHead.add(girlFace);

  var girlHair = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), limb(0x4a3028));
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

  /* --- свет --- */
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  var sun = new THREE.DirectionalLight(0xfff5e6, 0.85);
  sun.position.set(-6, 10, 8);
  pivot.add(sun);
  var fill = new THREE.DirectionalLight(0xb8d4ff, 0.22);
  fill.position.set(5, 4, -4);
  pivot.add(fill);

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
