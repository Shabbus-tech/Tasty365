import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { SCENE_STOPS, easeInOut, foodColors as F, skyAt, type FoodColor } from "@tasty365/design";

/**
 * The 3D "day of food" world behind the home page (D34): a thali at sunrise, breakfast, a spice box,
 * floating vegetables and a dinner handi lit by diyas at night. Everything is built in code from
 * simple shapes and drawn textures: no downloaded models or images. Scroll progress (0..1) moves the
 * camera between the stops; the pointer adds a little parallax.
 */
export interface World {
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  resize(width: number, height: number): void;
  dispose(): void;
}

export interface WorldOptions {
  /** No camera travel or floating; the sky still follows the time of day. */
  reducedMotion: boolean;
  /** Phones and low-power devices: fewer particles, no shadows, lower resolution. */
  lowPower: boolean;
}

/** Small seeded random so the world looks the same on every visit. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const TAU = Math.PI * 2;

interface Floater {
  obj: THREE.Object3D;
  baseY: number;
  amp: number;
  speed: number;
  phase: number;
  spin: THREE.Vector3;
}

export function createWorld(canvas: HTMLCanvasElement, opts: WorldOptions): World {
  const rand = seeded(365);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !opts.lowPower, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.lowPower ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = !opts.lowPower;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const sky0 = skyAt(0);
  scene.background = new THREE.Color(sky0.sky);
  scene.fog = new THREE.Fog(sky0.sky, 16, 58);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 220);

  // Soft studio reflections so steel thalis and katoris shine instead of looking black.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envMap = pmrem.fromScene(room, 0.04).texture;
  scene.environment = envMap;
  scene.environmentIntensity = 0.5;
  room.dispose();
  pmrem.dispose();

  // ---------- materials and textures ----------
  const disposables: { dispose(): void }[] = [];
  const track = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);
  const mats = new Map<string, THREE.MeshStandardMaterial>();
  const mat = (color: FoodColor, rough = 0.65, metal = 0, extra: THREE.MeshStandardMaterialParameters = {}) => {
    const key = `${color}|${rough}|${metal}|${JSON.stringify(extra)}`;
    let m = mats.get(key);
    if (!m) {
      m = track(new THREE.MeshStandardMaterial({ color: F[color], roughness: rough, metalness: metal, ...extra }));
      mats.set(key, m);
    }
    return m;
  };
  const steel = () => mat("steel", 0.28, 0.75);
  const canvasTexture = (size: number, draw: (g: CanvasRenderingContext2D, s: number) => void) => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d")!;
    draw(g, size);
    const t = track(new THREE.CanvasTexture(c));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const speckled = (base: string, spots: string[], count: number, maxR: number) =>
    canvasTexture(256, (g, s) => {
      g.fillStyle = base;
      g.fillRect(0, 0, s, s);
      for (let i = 0; i < count; i++) {
        g.fillStyle = spots[i % spots.length]!;
        g.globalAlpha = 0.35 + rand() * 0.5;
        g.beginPath();
        g.ellipse(rand() * s, rand() * s, 1 + rand() * maxR, 1 + rand() * maxR * 0.7, rand() * TAU, 0, TAU);
        g.fill();
      }
      g.globalAlpha = 1;
    });
  const rotiTex = speckled(F.roti, [F.cinnamon, F.garamMasala], 70, 9);
  const riceTex = speckled(F.rice, [F.saffronRice, F.orange, F.rice], 900, 3);
  const glowTex = canvasTexture(128, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.35, "rgba(255,255,255,0.45)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, s, s);
  });
  const rangoliTex = canvasTexture(512, (g, s) => {
    const c = s / 2;
    const ring = (n: number, r: number, size: number, color: string, stretch = 1.8) => {
      g.fillStyle = color;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        g.save();
        g.translate(c + Math.cos(a) * r, c + Math.sin(a) * r);
        g.rotate(a);
        g.beginPath();
        g.ellipse(0, 0, size * stretch, size, 0, 0, TAU);
        g.fill();
        g.restore();
      }
    };
    g.clearRect(0, 0, s, s);
    g.fillStyle = F.curd;
    g.beginPath();
    g.arc(c, c, s * 0.48, 0, TAU);
    g.fill();
    ring(24, s * 0.4, s * 0.04, F.orange);
    ring(16, s * 0.3, s * 0.045, F.chilliPowder);
    ring(12, s * 0.19, s * 0.04, F.turmeric);
    ring(8, s * 0.09, s * 0.035, F.leaf);
    g.fillStyle = F.berry;
    g.beginPath();
    g.arc(c, c, s * 0.04, 0, TAU);
    g.fill();
  });

  // ---------- geometry helpers ----------
  const floaters: Floater[] = [];
  const float = (obj: THREE.Object3D, amp = 0.15, speed = 0.8, spin = 0.2) => {
    floaters.push({
      obj,
      baseY: obj.position.y,
      amp,
      speed: speed * (0.7 + rand() * 0.6),
      phase: rand() * TAU,
      spin: new THREE.Vector3((rand() - 0.5) * spin, (rand() - 0.5) * spin * 2, (rand() - 0.5) * spin),
    });
    return obj;
  };
  const mesh = (geo: THREE.BufferGeometry, m: THREE.Material, shadow = true) => {
    const x = new THREE.Mesh(track(geo), m);
    x.castShadow = shadow;
    x.receiveShadow = true;
    return x;
  };
  const at = (o: THREE.Object3D, x: number, y: number, z: number) => (o.position.set(x, y, z), o);
  const dome = (r: number, color: FoodColor | THREE.Material, squash = 0.55) => {
    const m = mesh(new THREE.SphereGeometry(r, 32, 16, 0, TAU, 0, Math.PI / 2), typeof color === "string" ? mat(color, 0.9) : color);
    m.scale.y = squash;
    return m;
  };
  const katori = (r: number, filling: FoodColor | null) => {
    const g = new THREE.Group();
    const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(r * 0.75, 0), new THREE.Vector2(r * 0.95, r * 0.35), new THREE.Vector2(r, r * 0.75), new THREE.Vector2(r * 0.96, r * 0.78)];
    g.add(mesh(new THREE.LatheGeometry(pts, 40), steel()));
    if (filling) g.add(at(mesh(new THREE.CylinderGeometry(r * 0.93, r * 0.93, 0.02, 40), mat(filling, 0.85)), 0, r * 0.62, 0));
    return g;
  };
  const roti = (r: number) => {
    const m = mesh(new THREE.CylinderGeometry(r, r * 0.98, 0.045, 48), new THREE.MeshStandardMaterial({ map: rotiTex, roughness: 0.95 }));
    track(m.material as THREE.Material);
    return m;
  };
  const tomato = (r: number) => {
    const g = new THREE.Group();
    const body = mesh(new THREE.SphereGeometry(r, 24, 16), mat("tomato", 0.35));
    body.scale.y = 0.85;
    g.add(body);
    for (let i = 0; i < 5; i++) {
      const leaf = mesh(new THREE.ConeGeometry(r * 0.12, r * 0.6, 4), mat("leaf", 0.7), false);
      leaf.rotation.set(Math.PI / 2.4, 0, 0);
      const holder = new THREE.Group();
      holder.add(at(leaf, 0, r * 0.85, r * 0.22));
      holder.rotation.y = (i / 5) * TAU;
      g.add(holder);
    }
    return g;
  };
  const capsule = (r: number, len: number, color: FoodColor, rough = 0.45) => mesh(new THREE.CapsuleGeometry(r, len, 8, 16), mat(color, rough));
  const chilli = (color: FoodColor, len = 0.8) => {
    const g = new THREE.Group();
    const body = capsule(0.06, len, color, 0.35);
    body.rotation.z = Math.PI / 2;
    body.scale.set(1, 1, 0.9);
    g.add(body);
    const stem = mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.18, 8), mat("leaf"), false);
    stem.rotation.z = Math.PI / 2.6;
    g.add(at(stem, len / 2 + 0.1, 0.05, 0));
    return g;
  };
  const glass = (h: number, r: number, fill: FoodColor) => {
    const g = new THREE.Group();
    const shell = mesh(new THREE.CylinderGeometry(r, r * 0.82, h, 32, 1, true), new THREE.MeshStandardMaterial({ color: F.salt, transparent: true, opacity: 0.28, roughness: 0.05, side: THREE.DoubleSide }), false);
    track(shell.material as THREE.Material);
    g.add(shell);
    g.add(at(mesh(new THREE.CylinderGeometry(r * 0.93, r * 0.78, h * 0.78, 32), mat(fill, 0.4)), 0, -h * 0.1, 0));
    return g;
  };
  const rangoli = (r: number) => {
    const m = mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshStandardMaterial({ map: rangoliTex, transparent: true, roughness: 1 }), false);
    track(m.material as THREE.Material);
    m.rotation.x = -Math.PI / 2;
    return m;
  };

  // ---------- ground ----------
  const groundMat = track(new THREE.MeshStandardMaterial({ color: sky0.ground, roughness: 1 }));
  const ground = mesh(new THREE.PlaneGeometry(500, 500), groundMat, false);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.08, -60);
  scene.add(ground);

  // ---------- stop 1: morning thali ----------
  const thali = new THREE.Group();
  const plate = mesh(new THREE.CylinderGeometry(2.2, 2.0, 0.12, 72), steel());
  thali.add(plate);
  const rim = mesh(new THREE.TorusGeometry(2.17, 0.055, 12, 110), steel());
  rim.rotation.x = Math.PI / 2;
  thali.add(at(rim, 0, 0.07, 0));
  (["dal", "curd", "sabzi", "curry", "saffronRice"] as const).forEach((fill, i) => {
    const a = -0.55 + (i / 5) * TAU * 0.62;
    thali.add(at(katori(0.42, fill), Math.cos(a) * 1.45, 0.06, Math.sin(a) * 1.45));
  });
  const rice = dome(0.62, new THREE.MeshStandardMaterial({ map: riceTex, roughness: 0.9 }));
  track(rice.material as THREE.Material);
  thali.add(at(rice, -0.35, 0.06, 0.55));
  for (let i = 0; i < 3; i++) {
    const r = roti(0.62);
    r.rotation.set(0.12 + i * 0.05, 0, -0.35);
    thali.add(at(r, 0.75 + i * 0.04, 0.12 + i * 0.05, 0.55 + i * 0.02));
  }
  const lemon = mesh(new THREE.SphereGeometry(0.16, 16, 12, 0, Math.PI), mat("lemon", 0.5));
  thali.add(at(lemon, 0.15, 0.1, 1.45));
  const gc = chilli("greenChilli", 0.55);
  gc.rotation.y = 0.6;
  thali.add(at(gc, -1.05, 0.12, 1.2));
  thali.rotation.set(0.08, -0.4, 0);
  thali.scale.setScalar(0.92);
  thali.add(at(rangoli(3.4), 0, -0.07, 0));
  scene.add(thali);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    const pick = [tomato(0.22), chilli("redChilli", 0.6), chilli("greenChilli", 0.5)][i % 3]!;
    // Only on the far side of the thali, away from the heading.
    pick.position.set(2.2 + Math.cos(a) * 2.2, 1.6 + rand() * 1.4, -1.8 + Math.sin(a) * 1.6);
    scene.add(float(pick, 0.25, 0.7, 0.6));
  }

  // ---------- stop 2: breakfast ----------
  const breakfast = new THREE.Group();
  breakfast.position.set(3.2, 0, -22);
  const smallPlate = mesh(new THREE.CylinderGeometry(1.1, 1.0, 0.08, 56), steel());
  breakfast.add(smallPlate);
  for (let i = 0; i < 3; i++) {
    const idli = dome(0.36, "curd", 0.5);
    breakfast.add(at(idli, Math.cos(i * 2.1) * 0.48, 0.05, Math.sin(i * 2.1) * 0.48));
  }
  breakfast.add(at(katori(0.3, "curd"), 1.5, 0, 0.4));
  breakfast.add(at(katori(0.3, "dal"), 1.6, 0, -0.5));
  const chai = glass(0.75, 0.24, "chai");
  breakfast.add(at(chai, -1.4, 0.38, 0.3));
  const lassi = glass(1.0, 0.28, "orange");
  breakfast.add(at(lassi, -1.0, 0.5, -0.8));
  const smoothie = glass(0.95, 0.27, "berry");
  breakfast.add(at(smoothie, -1.9, 0.48, -0.6));
  const dosa = mesh(new THREE.ConeGeometry(0.32, 2.6, 32, 1, true), mat("saffronRice", 0.7, 0, { side: THREE.DoubleSide }));
  dosa.rotation.set(0, 0.5, Math.PI / 2);
  breakfast.add(at(dosa, 0.2, 0.4, 1.3));
  scene.add(breakfast);
  for (let i = 0; i < 9; i++) {
    const fruit =
      i % 3 === 0
        ? mesh(new THREE.TorusGeometry(0.4, 0.09, 10, 24, Math.PI * 0.8), mat("banana", 0.6))
        : mesh(new THREE.SphereGeometry(i % 3 === 1 ? 0.22 : 0.09, 20, 14), mat(i % 3 === 1 ? "orange" : "berry", 0.4));
    fruit.position.set(3.2 + (rand() - 0.5) * 6, 1.3 + rand() * 2.2, -22 + (rand() - 0.5) * 4);
    scene.add(float(fruit, 0.3, 0.8, 0.8));
  }

  // ---------- stop 3: spice box (masala dabba) ----------
  const dabba = new THREE.Group();
  dabba.position.set(-3.2, 0, -44);
  dabba.add(mesh(new THREE.CylinderGeometry(2, 1.95, 0.5, 72, 1, true), mat("steel", 0.25, 0.9, { side: THREE.DoubleSide })));
  dabba.add(at(mesh(new THREE.CylinderGeometry(1.95, 1.95, 0.04, 72), steel()), 0, -0.23, 0));
  const spices: FoodColor[] = ["turmeric", "chilliPowder", "cumin", "coriander", "mustard", "garamMasala", "salt"];
  spices.forEach((s, i) => {
    const a = (i / 6) * TAU;
    const pos = i === 6 ? [0, 0] : [Math.cos(a) * 1.18, Math.sin(a) * 1.18];
    const k = katori(0.5, null);
    k.scale.y = 0.7;
    dabba.add(at(k, pos[0]!, -0.2, pos[1]!));
    dabba.add(at(dome(0.46, s, 0.5), pos[0]!, 0.05, pos[1]!));
  });
  const lid = mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.08, 72), steel());
  lid.rotation.set(1.15, 0, 0.12);
  dabba.add(at(lid, 0, 1.6, -2.1));
  dabba.rotation.x = 0.1;
  scene.add(dabba);
  for (let i = 0; i < 14; i++) {
    let w: THREE.Object3D;
    if (i % 4 === 0) {
      w = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 12), mat("cinnamon", 0.9));
    } else if (i % 4 === 1) {
      w = capsule(0.07, 0.12, "cardamom", 0.8);
    } else if (i % 4 === 2) {
      w = chilli("redChilli", 0.55);
    } else {
      const star = new THREE.Group();
      for (let p = 0; p < 8; p++) {
        const arm = mesh(new THREE.ConeGeometry(0.06, 0.3, 6), mat("cinnamon", 0.8), false);
        arm.rotation.z = Math.PI / 2;
        const h = new THREE.Group();
        h.add(at(arm, 0.15, 0, 0));
        h.rotation.y = (p / 8) * TAU;
        star.add(h);
      }
      w = star;
    }
    w.position.set(-3.2 + (rand() - 0.5) * 7, 1.2 + rand() * 2.6, -44 + (rand() - 0.5) * 5);
    w.rotation.set(rand() * TAU, rand() * TAU, rand() * TAU);
    scene.add(float(w, 0.3, 0.6, 1.2));
  }

  // ---------- stop 4: fresh produce ----------
  const makeProduce = (i: number): THREE.Object3D => {
    switch (i % 6) {
      case 0:
        return tomato(0.3);
      case 1: {
        const g = new THREE.Group();
        const b = mesh(new THREE.SphereGeometry(0.3, 24, 16), mat("onion", 0.35));
        b.scale.y = 0.9;
        g.add(b);
        g.add(at(mesh(new THREE.ConeGeometry(0.08, 0.25, 12), mat("onion", 0.5)), 0, 0.34, 0));
        return g;
      }
      case 2: {
        const g = new THREE.Group();
        const c = mesh(new THREE.ConeGeometry(0.13, 0.95, 18), mat("carrot", 0.6));
        c.rotation.z = Math.PI;
        g.add(c);
        for (let k = 0; k < 3; k++) {
          const l = mesh(new THREE.ConeGeometry(0.04, 0.4, 5), mat("leaf"), false);
          l.rotation.z = (k - 1) * 0.35;
          g.add(at(l, (k - 1) * 0.06, 0.6, 0));
        }
        return g;
      }
      case 3:
        return chilli("greenChilli", 0.7);
      case 4: {
        const leaf = mesh(new THREE.CircleGeometry(0.22, 7), mat("leaf", 0.6, 0, { side: THREE.DoubleSide }), false);
        leaf.scale.set(1, 0.7, 1);
        return leaf;
      }
      default: {
        const pod = new THREE.Group();
        pod.add(capsule(0.08, 0.5, "pea", 0.6));
        pod.children[0]!.rotation.z = Math.PI / 2;
        return pod;
      }
    }
  };
  const producePile = new THREE.Group();
  producePile.position.set(2.6, 0, -66);
  const basket = mesh(new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(1.3, 0), new THREE.Vector2(1.7, 0.6), new THREE.Vector2(1.75, 0.62)], 48), mat("wood", 0.9, 0, { side: THREE.DoubleSide }));
  producePile.add(basket);
  for (let i = 0; i < 12; i++) {
    const p = makeProduce(i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2);
    p.position.set((rand() - 0.5) * 1.8, 0.35 + rand() * 0.35, (rand() - 0.5) * 1.8);
    p.rotation.set(rand(), rand() * TAU, rand());
    producePile.add(p);
  }
  scene.add(producePile);
  for (let i = 0; i < (opts.lowPower ? 22 : 36); i++) {
    const p = makeProduce(i);
    p.position.set(2.6 + (rand() - 0.5) * 10, 1 + rand() * 4, -66 + (rand() - 0.5) * 9);
    p.rotation.set(rand() * TAU, rand() * TAU, rand() * TAU);
    scene.add(float(p, 0.35, 0.6, 1));
  }

  // ---------- stop 5: dinner handi with diyas ----------
  const dinner = new THREE.Group();
  dinner.position.set(-2.2, 0, -88);
  const potProfile = [
    [0, 0],
    [0.9, 0],
    [1.35, 0.35],
    [1.55, 0.9],
    [1.45, 1.4],
    [1.15, 1.7],
    [1.1, 1.85],
    [1.2, 1.95],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  dinner.add(mesh(new THREE.LatheGeometry(potProfile, 56), mat("clay", 0.85, 0, { side: THREE.DoubleSide })));
  const seal = mesh(new THREE.TorusGeometry(1.15, 0.12, 12, 60), mat("roti", 0.95));
  seal.rotation.x = Math.PI / 2;
  dinner.add(at(seal, 0, 1.95, 0));
  const biryani = dome(1.08, new THREE.MeshStandardMaterial({ map: riceTex, roughness: 0.9 }), 0.45);
  track(biryani.material as THREE.Material);
  dinner.add(at(biryani, 0, 1.82, 0));
  for (let i = 0; i < 6; i++) {
    const leafy = mesh(new THREE.CircleGeometry(0.09, 6), mat("leaf", 0.6, 0, { side: THREE.DoubleSide }), false);
    leafy.rotation.set(-Math.PI / 2 + rand() * 0.5, 0, rand() * TAU);
    dinner.add(at(leafy, (rand() - 0.5) * 1.2, 2.25 + rand() * 0.1, (rand() - 0.5) * 1.2));
  }
  dinner.add(at(rangoli(3.6), 0, -0.07, 0));
  scene.add(dinner);
  const steam: THREE.Sprite[] = [];
  const steamMat = track(new THREE.SpriteMaterial({ map: glowTex, color: F.salt, transparent: true, opacity: 0.32, depthWrite: false }));
  for (let i = 0; i < 9; i++) {
    const s = new THREE.Sprite(steamMat);
    s.position.set(-2.2 + (rand() - 0.5) * 0.8, 2.3 + i * 0.35, -88 + (rand() - 0.5) * 0.8);
    s.scale.setScalar(0.8 + rand() * 0.6);
    s.userData = { phase: i / 9 };
    steam.push(s);
    scene.add(s);
  }
  const flameMat = track(new THREE.MeshBasicMaterial({ color: F.flame }));
  const flameGlowMat = track(new THREE.SpriteMaterial({ map: glowTex, color: F.flame, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  const diyaLights: THREE.PointLight[] = [];
  const diyaSpots: [number, number][] = [
    [-5.2, -86],
    [0.8, -85],
    [-4.6, -91.5],
    [1.4, -91],
    [-2.2, -84.2],
  ];
  diyaSpots.forEach(([x, z], i) => {
    const d = new THREE.Group();
    const bowl = mesh(new THREE.SphereGeometry(0.28, 20, 10, 0, TAU, Math.PI / 2, Math.PI / 2), mat("clay", 0.8, 0, { side: THREE.DoubleSide }));
    bowl.scale.y = 0.55;
    d.add(at(bowl, 0, 0.15, 0));
    const flame = mesh(new THREE.ConeGeometry(0.06, 0.24, 12), flameMat, false);
    d.add(at(flame, 0.12, 0.3, 0));
    const halo = new THREE.Sprite(flameGlowMat);
    halo.scale.setScalar(1.1);
    d.add(at(halo, 0.12, 0.32, 0));
    if (i < (opts.lowPower ? 2 : 4)) {
      const light = new THREE.PointLight(F.flame, 0, 7, 1.6);
      d.add(at(light, 0.12, 0.5, 0));
      diyaLights.push(light);
    }
    d.position.set(x, 0, z);
    scene.add(d);
  });

  // ---------- drifting grains and spice dust along the whole way ----------
  const dustGroups: THREE.Group[] = [];
  const dustCount = opts.lowPower ? 220 : 520;
  const grainGeo = track(new THREE.CapsuleGeometry(0.025, 0.09, 3, 6));
  const dotGeo = track(new THREE.SphereGeometry(0.035, 6, 4));
  (
    [
      [grainGeo, "rice"],
      [dotGeo, "turmeric"],
      [dotGeo, "chilliPowder"],
      [dotGeo, "cardamom"],
    ] as const
  ).forEach(([geo, color]) => {
    const n = Math.round(dustCount / 4);
    const inst = new THREE.InstancedMesh(geo, mat(color, 0.6), n);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    for (let i = 0; i < n; i++) {
      q.setFromEuler(e.set(rand() * TAU, rand() * TAU, rand() * TAU));
      m.compose(new THREE.Vector3((rand() - 0.5) * 16, 0.5 + rand() * 7, 6 - rand() * 100), q, new THREE.Vector3(1, 1, 1));
      inst.setMatrixAt(i, m);
    }
    const g = new THREE.Group();
    g.add(inst);
    g.userData = { speed: 0.02 + rand() * 0.03 };
    dustGroups.push(g);
    scene.add(g);
  });

  // ---------- night sky ----------
  const starGeo = track(new THREE.BufferGeometry());
  const starPos: number[] = [];
  for (let i = 0; i < 500; i++) {
    const a = rand() * TAU;
    const h = 0.15 + rand() * 0.85;
    starPos.push(Math.cos(a) * 120 * (1 - h * 0.4), 18 + h * 70, -88 + Math.sin(a) * 120 * (1 - h * 0.4));
  }
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
  const starMat = track(new THREE.PointsMaterial({ color: F.salt, size: 0.9, sizeAttenuation: true, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  scene.add(new THREE.Points(starGeo, starMat));

  // ---------- lights ----------
  const hemi = new THREE.HemisphereLight(sky0.sky, sky0.ground, sky0.ambient);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(sky0.sun, sky0.sunIntensity);
  sun.castShadow = !opts.lowPower;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -9;
  sun.shadow.camera.right = sun.shadow.camera.top = 9;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 40;
  sun.shadow.bias = -0.0008;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target);

  // ---------- camera path: a stop at every even point, a sweep in between ----------
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const camPath = new THREE.CatmullRomCurve3([
    V(0.4, 4.5, 9),
    V(-1.8, 4.6, -6),
    V(0.4, 2.9, -14.8),
    V(2.2, 5.2, -30),
    V(0.2, 4.3, -36.5),
    V(-2.4, 3.2, -52),
    V(-0.2, 2.8, -58.5),
    V(2.2, 4.2, -74),
    V(0.8, 3.4, -80.5),
  ]);
  const lookPath = new THREE.CatmullRomCurve3([
    V(0, 0.2, 0),
    V(1.6, 1.2, -14),
    V(3, 0.7, -22),
    V(-1.2, 1.4, -38),
    V(-3.1, 0.2, -44),
    V(1.2, 1.8, -60),
    V(2.6, 1.3, -66),
    V(-0.8, 1.4, -82),
    V(-2.2, 1.3, -88),
  ]);
  const segments = SCENE_STOPS.length - 1;
  /** Scroll progress to a point on the path: stops at SCENE_STOPS, eased so the camera lingers there. */
  const pathT = (p: number) => {
    for (let k = 0; k < segments; k++) {
      const a = SCENE_STOPS[k]!.at;
      const b = SCENE_STOPS[k + 1]!.at;
      if (p < b) return (k + easeInOut((p - a) / (b - a))) / segments;
    }
    return 1;
  };

  // ---------- state and loop ----------
  let target = 0;
  let current = 0;
  let px = 0;
  let py = 0;
  let cpx = 0;
  let cpy = 0;
  let width = 1;
  let height = 1;
  let frame = 0;
  let last = performance.now();
  const clock = new THREE.Clock();
  const pos = new THREE.Vector3();
  const look = new THREE.Vector3();
  const skyColor = new THREE.Color();

  const applySky = (p: number) => {
    const s = skyAt(p);
    skyColor.set(s.sky);
    (scene.background as THREE.Color).copy(skyColor);
    (scene.fog as THREE.Fog).color.copy(skyColor);
    groundMat.color.set(s.ground);
    hemi.color.set(s.sky);
    hemi.groundColor.set(s.ground);
    hemi.intensity = s.ambient * 0.6;
    sun.color.set(s.sun);
    sun.intensity = s.sunIntensity;
    const night = THREE.MathUtils.smoothstep(p, 0.72, 0.96);
    starMat.opacity = night;
    flameGlowMat.opacity = 0.25 + night * 0.75;
    for (const l of diyaLights) l.intensity = night * 6;
    steamMat.opacity = 0.32 - night * 0.18;
  };

  /** Shift the picture so the hero scene sits beside the heading (wide) or below it (tall). */
  const applyViewOffset = (p: number) => {
    const settle = 1 - THREE.MathUtils.smoothstep(p, 0, 0.12);
    const aspect = width / height;
    const dx = aspect > 1.15 ? -width * 0.26 * settle : 0;
    const dy = aspect < 0.85 ? -height * 0.12 * settle : 0;
    camera.setViewOffset(width, height, dx, dy, width, height);
  };

  const render = () => {
    const now = performance.now();
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const t = clock.getElapsedTime();
    if (opts.reducedMotion) {
      current = 0;
    } else {
      current += (target - current) * (1 - Math.exp(-dt * 3.2));
      cpx += (px - cpx) * (1 - Math.exp(-dt * 2.5));
      cpy += (py - cpy) * (1 - Math.exp(-dt * 2.5));
    }
    const u = pathT(current);
    camPath.getPoint(u, pos);
    lookPath.getPoint(u, look);
    camera.position.set(pos.x + cpx * 0.7, pos.y - cpy * 0.4, pos.z);
    camera.lookAt(look);
    applySky(opts.reducedMotion ? target : current);
    applyViewOffset(current);
    sun.position.set(look.x + 6, look.y + 11, look.z + 7);
    sun.target.position.copy(look);

    if (!opts.reducedMotion) {
      thali.rotation.y = -0.4 + t * 0.06;
      dabba.rotation.y = t * 0.05;
      for (const f of floaters) {
        f.obj.position.y = f.baseY + Math.sin(t * f.speed + f.phase) * f.amp;
        f.obj.rotation.x += f.spin.x * dt;
        f.obj.rotation.y += f.spin.y * dt;
        f.obj.rotation.z += f.spin.z * dt;
      }
      for (const g of dustGroups) g.rotation.y = Math.sin(t * g.userData.speed) * 0.05;
      for (const s of steam) {
        const k = (t * 0.12 + s.userData.phase) % 1;
        s.position.y = 2.2 + k * 3.2;
        s.material.opacity = steamMat.opacity;
        s.scale.setScalar(0.7 + k * 1.6);
      }
    }
    renderer.render(scene, camera);
  };

  const loop = () => {
    frame = requestAnimationFrame(loop);
    if (document.hidden) return;
    render();
  };
  frame = requestAnimationFrame(loop);

  return {
    setProgress(p) {
      target = Math.min(1, Math.max(0, p));
    },
    setPointer(x, y) {
      px = x;
      py = y;
    },
    resize(w, h) {
      width = Math.max(1, w);
      height = Math.max(1, h);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.fov = width / height < 0.85 ? 52 : 38;
      camera.updateProjectionMatrix();
    },
    dispose() {
      cancelAnimationFrame(frame);
      for (const d of disposables) d.dispose();
      envMap.dispose();
      renderer.dispose();
    },
  };
}
