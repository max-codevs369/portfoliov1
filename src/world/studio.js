import {
  AdditiveBlending,
  AmbientLight,
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Euler,
  FogExp2,
  Group,
  HemisphereLight,
  InstancedBufferAttribute,
  InstancedMesh,
  Line,
  LineBasicMaterial,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Points,
  PointsMaterial,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { booksTexture, brickTexture, concreteTexture, glowTexture, rugTexture, skyTexture, woodTexture } from "./canvas";

// A glass studio on a rooftop at night. The visitor stands on the terrace, steps inside, and every part of
// the site hangs somewhere real: the intro on a billboard across the street, projects on the desk monitor,
// the game in an arcade cabinet, the contact form on a drafting table.
//
// Units are metres. The studio floor is y = 0; the street is 70 m below.

export const STATIONS = ["home", "about", "divider", "skills", "projects", "certificates", "game", "contact", "chat", "footer"];

// How much scrolling each stop gets, relative to one screen height.
export const WEIGHTS = [1, 1.15, 0.7, 1.15, 1.3, 1, 0.9, 1.25, 1.2, 1];

const ROOM = { x: 6, z: 4.5, h: 3.4 };
const TERRACE = 10.4;

const std = (color, rough = 0.8, metal = 0, extra = {}) => new MeshStandardMaterial({ color: new Color(color), roughness: rough, metalness: metal, ...extra });

function mesh(geometry, material, x = 0, y = 0, z = 0) {
  const m = new Mesh(geometry, material);
  m.position.set(x, y, z);
  return m;
}

const quat = (x, y, z = 0) => new Quaternion().setFromEuler(new Euler(x, y, z, "YXZ"));

// ---------------------------------------------------------------------------------------------------------
// The city

// One shader for every building: lit and dark windows from the world position, fading into the haze.
function buildingMaterial() {
  return new ShaderMaterial({
    uniforms: { uFog: { value: new Color("#161226") }, uDensity: { value: 0.0058 } },
    vertexShader: /* glsl */ `
      attribute float aRand;
      varying vec3 vWorld;
      varying vec3 vN;
      varying float vRand;
      void main() {
        #ifdef USE_INSTANCING
          mat4 m = modelMatrix * instanceMatrix;
        #else
          mat4 m = modelMatrix;
        #endif
        vec4 wp = m * vec4(position, 1.0);
        vWorld = wp.xyz;
        vN = normalize(mat3(m) * normal);
        vRand = aRand;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uFog;
      uniform float uDensity;
      varying vec3 vWorld;
      varying vec3 vN;
      varying float vRand;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec3 n = normalize(vN);
        vec3 col = vec3(0.03, 0.032, 0.045) * (0.7 + 0.6 * vRand);
        if (abs(n.y) < 0.5) {
          vec2 p = abs(n.x) > 0.5 ? vec2(vWorld.z, vWorld.y) : vec2(vWorld.x, vWorld.y);
          vec2 g = p / vec2(1.7, 3.2);
          vec2 cell = floor(g);
          vec2 f = fract(g);
          float win = step(0.2, f.x) * step(f.x, 0.8) * step(0.3, f.y) * step(f.y, 0.78);
          float h = hash(cell + vRand * 31.0);
          float lit = step(0.7, h);
          vec3 warm = mix(vec3(1.0, 0.7, 0.4), vec3(0.62, 0.78, 1.0), step(0.85, hash(cell * 1.7 + vRand)));
          col += win * (lit * warm * (0.35 + 0.9 * hash(cell + 2.0)) + (1.0 - lit) * vec3(0.02, 0.025, 0.04));
        } else {
          col *= 1.4;
        }
        float fog = 1.0 - exp(-length(vWorld - cameraPosition) * uDensity);
        gl_FragColor = vec4(mix(col, uFog, fog), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

function city(scene, keep, glow, mobile) {
  const mat = keep(buildingMaterial());
  const box = keep(new BoxGeometry(1, 1, 1).translate(0, 0.5, 0));
  const spots = [];
  const r = (() => {
    let s = 17;
    return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  })();
  // City blocks on a grid of streets every 40 m, with a few buildings per block.
  for (let bx = -8; bx <= 8; bx++) {
    for (let bz = -6; bz <= 9; bz++) {
      const cx = bx * 40;
      const cz = bz * 40;
      const dist = Math.hypot(cx, cz);
      if (dist > 340) continue;
      for (let k = 0; k < 3; k++) {
        const w = 10 + r() * 14;
        const d = 10 + r() * 14;
        const x = cx + (r() - 0.5) * (34 - w);
        const z = cz + (r() - 0.5) * (34 - d);
        // Keep our own building and the one with the billboard clear.
        if (Math.abs(x) < 22 && z > -20 && z < 50) continue;
        const far = Math.min(1, dist / 260);
        const top = -70 + 25 + r() * (45 + far * 60) + (r() > 0.92 ? 50 : 0);
        spots.push([x, z, w, d, top + 70]);
      }
    }
  }
  const count = mobile ? Math.min(spots.length, 320) : spots.length;
  const inst = new InstancedMesh(box, mat, count);
  const rand = new Float32Array(count);
  const m4 = new Matrix4();
  for (let i = 0; i < count; i++) {
    const [x, z, w, d, h] = spots[i];
    m4.makeScale(w, h, d).setPosition(x, -70, z);
    inst.setMatrixAt(i, m4);
    rand[i] = r();
  }
  box.setAttribute("aRand", new InstancedBufferAttribute(rand, 1));
  inst.frustumCulled = false;
  scene.add(inst);

  // The street lights below, and the traffic moving along the streets.
  const lights = [];
  for (let s = -8; s <= 8; s++) {
    for (let t = -300; t <= 360; t += 7) {
      lights.push(s * 40 + 20, -69.5, t, t, -69.5, s * 40 + 20);
    }
  }
  const lg = new BufferGeometry();
  lg.setAttribute("position", new BufferAttribute(new Float32Array(lights), 3));
  const lamps = new Points(lg, new PointsMaterial({ map: glow, color: new Color("#ffb46b"), size: 3.2, transparent: true, depthWrite: false, blending: AdditiveBlending }));
  scene.add(lamps);

  const CARS = mobile ? 160 : 420;
  const seed = new Float32Array(CARS * 4);
  for (let i = 0; i < CARS; i++) {
    seed[i * 4] = Math.floor(r() * 17) - 8; // street index
    seed[i * 4 + 1] = r() > 0.5 ? 1 : 0; // along x or along z
    seed[i * 4 + 2] = r(); // phase
    seed[i * 4 + 3] = r() > 0.5 ? 1 : -1; // direction
  }
  const cg = new BufferGeometry();
  cg.setAttribute("position", new BufferAttribute(new Float32Array(CARS * 3), 3));
  cg.setAttribute("aSeed", new BufferAttribute(seed, 4));
  const cars = new Points(
    cg,
    new ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPixel: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute vec4 aSeed;
        uniform float uTime;
        uniform float uPixel;
        varying vec3 vColor;
        void main() {
          float lane = aSeed.x * 40.0 + 20.0 + aSeed.w * 2.2;
          float along = mod(aSeed.z * 660.0 + uTime * 11.0 * aSeed.w, 660.0) - 300.0;
          vec3 p = aSeed.y > 0.5 ? vec3(along, -69.6, lane) : vec3(lane, -69.6, along);
          vColor = aSeed.w > 0.0 ? vec3(1.0, 0.92, 0.75) : vec3(1.0, 0.18, 0.12);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = 160.0 * uPixel / -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        void main() {
          float r = length(gl_PointCoord - 0.5);
          gl_FragColor = vec4(vColor * smoothstep(0.5, 0.0, r) * 0.9, 1.0);
        }`,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  cars.frustumCulled = false;
  scene.add(cars);

  // Warm haze of the streets rising between the buildings.
  const haze = mesh(new PlaneGeometry(900, 900), new MeshBasicMaterial({ map: glow, color: new Color("#ff9a5a").multiplyScalar(0.18), transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }), 0, -66, 60);
  haze.rotation.x = -Math.PI / 2;
  scene.add(haze);

  return { mat, cars };
}

function sky(scene, keep, glow) {
  const dome = mesh(new SphereGeometry(420, 32, 16), new MeshBasicMaterial({ map: keep(skyTexture()), side: BackSide, fog: false, depthWrite: false }));
  dome.renderOrder = -1;
  scene.add(dome);
  const stars = [];
  let s = 5;
  const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 700; i++) {
    const a = r() * Math.PI * 2;
    const y = 0.15 + r() * 0.85;
    const k = Math.sqrt(1 - y * y);
    stars.push(Math.cos(a) * k * 400, y * 400, Math.sin(a) * k * 400);
  }
  const sg = new BufferGeometry();
  sg.setAttribute("position", new BufferAttribute(new Float32Array(stars), 3));
  scene.add(new Points(sg, new PointsMaterial({ color: "#d9d6ff", size: 1.4, sizeAttenuation: false, transparent: true, opacity: 0.7, fog: false, depthWrite: false })));
  // The moon, low over the city, with its halo.
  const moonDir = new Vector3(-0.45, 0.32, 1).normalize();
  const moon = mesh(new CircleGeometry(7, 32), new MeshBasicMaterial({ color: new Color("#fff4dc").multiplyScalar(1.4), fog: false }));
  moon.position.copy(moonDir).multiplyScalar(380);
  moon.lookAt(0, 0, 0);
  const halo = mesh(new PlaneGeometry(90, 90), new MeshBasicMaterial({ map: glow, color: new Color("#b9b0ff").multiplyScalar(0.35), transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
  halo.position.copy(moonDir).multiplyScalar(385);
  halo.lookAt(0, 0, 0);
  scene.add(moon, halo);
}

// ---------------------------------------------------------------------------------------------------------
// The studio

export function buildStudio({ renderer, mobile }) {
  const scene = new Scene();
  scene.fog = new FogExp2("#161226", 0.0058);
  const disposables = [];
  const keep = (x) => (disposables.push(x), x);
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const pmrem = new PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  scene.environment = keep(pmrem.fromScene(envScene, 0.04).texture);
  scene.environmentIntensity = 0.12;
  pmrem.dispose();

  const glow = keep(glowTexture());
  const { mat: cityMat, cars } = city(scene, keep, glow, mobile);
  sky(scene, keep, glow);

  const glowSprite = (color, size, intensity = 1) =>
    new PointsMaterial({ map: glow, color: new Color(color).multiplyScalar(intensity), size, transparent: true, depthWrite: false, blending: AdditiveBlending });
  const shadowMat = new MeshBasicMaterial({ map: glow, color: "#000000", transparent: true, opacity: 0.7, depthWrite: false });
  const contactShadow = (x, z, w, d, y = 0.004) => {
    const m = mesh(new PlaneGeometry(w, d), shadowMat, x, y, z);
    m.rotation.x = -Math.PI / 2;
    scene.add(m);
  };

  // ---- our building and the terrace ----
  const concrete = std("#ffffff", 0.9, 0, { map: keep(concreteTexture([6, 6])) });
  const own = mesh(new BoxGeometry(17, 70, 19).translate(0, -35, 0), cityMat, 0, -0.25, 2.8);
  scene.add(own);
  const deckTex = keep(woodTexture([3, 2]));
  deckTex.anisotropy = anisotropy;
  const deck = mesh(new PlaneGeometry(ROOM.x * 2 + 1, TERRACE - ROOM.z + 0.4), std("#b9a896", 0.7, 0, { map: deckTex }), 0, 0, (TERRACE + ROOM.z) / 2);
  deck.rotation.x = -Math.PI / 2;
  scene.add(deck);
  scene.add(mesh(new BoxGeometry(17, 0.25, 0.3), concrete, 0, 0.12, TERRACE + 0.2));
  [-1, 1].forEach((s) => scene.add(mesh(new BoxGeometry(0.3, 0.25, TERRACE - ROOM.z + 0.6), concrete, s * 6.65, 0.12, (TERRACE + ROOM.z) / 2)));
  // Glass balustrade with a steel handrail.
  const glass = std("#9fb4c8", 0.05, 0.1, { transparent: true, opacity: 0.1, depthWrite: false, side: DoubleSide });
  const steel = std("#1b1c20", 0.35, 0.8);
  scene.add(mesh(new PlaneGeometry(13.3, 1.0), glass, 0, 0.75, TERRACE + 0.2));
  scene.add(mesh(new BoxGeometry(13.3, 0.05, 0.07), steel, 0, 1.27, TERRACE + 0.2));
  [-1, 1].forEach((s) => {
    const side = mesh(new PlaneGeometry(TERRACE - ROOM.z + 0.6, 1.0), glass, s * 6.65, 0.75, (TERRACE + ROOM.z) / 2);
    side.rotation.y = Math.PI / 2;
    scene.add(side, mesh(new BoxGeometry(0.07, 0.05, TERRACE - ROOM.z + 0.6), steel, s * 6.65, 1.27, (TERRACE + ROOM.z) / 2));
  });
  // Planters with grasses along both sides of the terrace.
  const planter = std("#2a2a2e", 0.7);
  const leaf = std("#2f4a33", 0.85);
  [-1, 1].forEach((s) => {
    scene.add(mesh(new BoxGeometry(0.6, 0.5, 4.6), planter, s * 6.1, 0.25, 7.6));
    for (let i = 0; i < 9; i++) {
      const tuft = mesh(new ConeGeometry(0.16, 0.7 + (i % 3) * 0.2, 6), leaf, s * 6.1 + Math.sin(i * 2.3) * 0.15, 0.8, 5.6 + i * 0.5);
      tuft.rotation.z = Math.sin(i * 1.7) * 0.25;
      scene.add(tuft);
    }
  });

  // String lights from the studio roof to posts at the balustrade.
  const bulbs = [];
  const wire = new LineBasicMaterial({ color: "#0a0a0a" });
  [-5.8, -2.9, 2.9, 5.8].forEach((x) => {
    scene.add(mesh(new CylinderGeometry(0.035, 0.035, 2.6, 8), steel, x, 1.3, TERRACE + 0.05));
    const pts = [];
    const from = new Vector3(x, 3.0, ROOM.z + 0.1);
    const to = new Vector3(x, 2.55, TERRACE + 0.05);
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const p = from.clone().lerp(to, t);
      p.y -= Math.sin(t * Math.PI) * 0.45;
      pts.push(p);
      if (i % 2 === 1) bulbs.push(p.clone().add(new Vector3(0, -0.05, 0)));
    }
    scene.add(new Line(new BufferGeometry().setFromPoints(pts), wire));
  });
  const bulbMesh = new InstancedMesh(new SphereGeometry(0.035, 8, 6), new MeshBasicMaterial({ color: new Color("#ffd9a0").multiplyScalar(3) }), bulbs.length);
  const m4 = new Matrix4();
  bulbs.forEach((p, i) => bulbMesh.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z)));
  scene.add(bulbMesh);
  scene.add(new Points(new BufferGeometry().setFromPoints(bulbs), glowSprite("#ffbf73", 0.28, 0.8)));
  const terraceLight = new PointLight("#ffc98a", 5, 9, 2);
  terraceLight.position.set(0, 2.4, 7.2);
  scene.add(terraceLight);

  // ---- the building across the street, with the billboard ----
  scene.add(mesh(new BoxGeometry(24, 70, 14).translate(0, -35, 0), cityMat, 0, -3, 33));
  const billboard = new Group();
  billboard.position.set(0, 4.6, 26.6);
  scene.add(billboard);
  const truss = std("#15161a", 0.5, 0.7);
  [-5, 5].forEach((x) => billboard.add(mesh(new BoxGeometry(0.35, 6, 0.35), truss, x, 0, 0.6)));
  const boardBack = mesh(new BoxGeometry(1, 1, 0.3), truss, 0, 0, 0.25);
  const boardFace = mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ color: new Color("#0c0b12") }), 0, 0, 0.09);
  boardFace.rotation.y = Math.PI;
  boardBack.rotation.y = Math.PI;
  billboard.add(boardBack, boardFace);
  const boardGlow = mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: glow, color: new Color("#9b87ff").multiplyScalar(0.25), transparent: true, depthWrite: false, blending: AdditiveBlending }), 0, 0, -0.2);
  boardGlow.rotation.y = Math.PI;
  billboard.add(boardGlow);
  const boardLamps = new Group();
  billboard.add(boardLamps);

  // ---- the studio itself ----
  const floorTex = keep(woodTexture([5, 4]));
  floorTex.anisotropy = anisotropy;
  const floor = mesh(new PlaneGeometry(ROOM.x * 2, ROOM.z * 2), std("#ffffff", 0.42, 0, { map: floorTex }), 0, 0.001, 0);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const brickTex = keep(brickTexture([5, 2.4]));
  brickTex.anisotropy = anisotropy;
  const brick = std("#ffffff", 0.9, 0, { map: brickTex });
  const plaster = std("#2c2b30", 0.92);
  const back = mesh(new PlaneGeometry(ROOM.x * 2, ROOM.h), brick, 0, ROOM.h / 2, -ROOM.z);
  const left = mesh(new PlaneGeometry(ROOM.z * 2, ROOM.h), plaster, -ROOM.x, ROOM.h / 2, 0);
  left.rotation.y = Math.PI / 2;
  const right = mesh(new PlaneGeometry(ROOM.z * 2, ROOM.h), plaster, ROOM.x, ROOM.h / 2, 0);
  right.rotation.y = -Math.PI / 2;
  const ceiling = mesh(new PlaneGeometry(ROOM.x * 2, ROOM.z * 2), std("#17171a", 0.9), 0, ROOM.h, 0);
  ceiling.rotation.x = Math.PI / 2;
  scene.add(back, left, right, ceiling);
  // Roof slab seen from the terrace, and dark steel beams under the ceiling.
  scene.add(mesh(new BoxGeometry(ROOM.x * 2 + 0.4, 0.35, ROOM.z * 2 + 0.4), concrete, 0, ROOM.h + 0.175, 0));
  for (let x = -4.5; x <= 4.5; x += 1.5) scene.add(mesh(new BoxGeometry(0.12, 0.22, ROOM.z * 2), steel, x, ROOM.h - 0.11, 0));
  // Skirting.
  scene.add(mesh(new BoxGeometry(ROOM.x * 2, 0.1, 0.02), std("#111", 0.6), 0, 0.05, -ROOM.z + 0.01));

  // Glass front with steel mullions; the middle panes slide open onto the terrace.
  const front = new Group();
  front.position.z = ROOM.z;
  scene.add(front);
  for (let x = -ROOM.x; x <= ROOM.x + 0.01; x += 1.5) front.add(mesh(new BoxGeometry(0.06, ROOM.h, 0.08), steel, x, ROOM.h / 2, 0));
  front.add(mesh(new BoxGeometry(ROOM.x * 2, 0.06, 0.08), steel, 0, 2.7, 0), mesh(new BoxGeometry(ROOM.x * 2, 0.08, 0.1), steel, 0, 0.04, 0));
  [-4.5, -3, 1.5, 3, 4.5].forEach((x) => front.add(mesh(new PlaneGeometry(1.44, ROOM.h), glass, x + 0.75, ROOM.h / 2, 0)));
  const slid = mesh(new PlaneGeometry(1.44, 2.66), glass, -3 + 0.75, 1.33, -0.08);
  front.add(slid);

  // Rug, sofa and coffee table in the middle of the room.
  const rug = mesh(new PlaneGeometry(4.2, 2.8), std("#ffffff", 0.95, 0, { map: keep(rugTexture()) }), -1.2, 0.006, 1.6);
  rug.rotation.x = -Math.PI / 2;
  scene.add(rug);
  const fabric = std("#3b3a44", 0.95);
  const sofa = new Group();
  sofa.position.set(-1.4, 0, 1.2);
  sofa.add(mesh(new BoxGeometry(2.3, 0.42, 0.9), fabric, 0, 0.21, 0));
  sofa.add(mesh(new BoxGeometry(2.3, 0.45, 0.22), fabric, 0, 0.62, -0.36));
  [-1, 1].forEach((s) => sofa.add(mesh(new BoxGeometry(0.22, 0.32, 0.9), fabric, s * 1.15, 0.55, 0)));
  [-0.55, 0.55].forEach((x) => sofa.add(mesh(new BoxGeometry(1.0, 0.12, 0.75), std("#45444f", 0.95), x, 0.47, 0.05)));
  scene.add(sofa);
  contactShadow(-1.4, 1.2, 2.9, 1.4);
  const table = std("#2a1f17", 0.45);
  scene.add(mesh(new CylinderGeometry(0.45, 0.45, 0.04, 32), table, -1.4, 0.42, 2.45));
  scene.add(mesh(new CylinderGeometry(0.05, 0.08, 0.4, 12), steel, -1.4, 0.2, 2.45));
  scene.add(mesh(new BoxGeometry(0.22, 0.03, 0.3), std("#9b87ff", 0.6), -1.3, 0.455, 2.4));

  // Credenza with books under the pinboard, and a tall plant in the corner.
  const credenza = std("#2a1f17", 0.5);
  scene.add(mesh(new BoxGeometry(2.6, 0.62, 0.42), credenza, -2.9, 0.31, -ROOM.z + 0.22));
  const books = mesh(new PlaneGeometry(1.4, 0.35), std("#ffffff", 0.85, 0, { map: keep(booksTexture()), transparent: true, alphaTest: 0.5 }), -3.3, 0.8, -ROOM.z + 0.2);
  scene.add(books);
  const potMat = std("#c9b98f", 0.7);
  const plant = (x, z, h = 1.6) => {
    scene.add(mesh(new CylinderGeometry(0.22, 0.17, 0.42, 20), potMat, x, 0.21, z));
    for (let i = 0; i < 7; i++) {
      const l = mesh(new SphereGeometry(1, 10, 8), leaf, x + Math.sin(i * 2.1) * 0.22, 0.6 + (i / 7) * (h - 0.6), z + Math.cos(i * 2.1) * 0.22);
      l.scale.set(0.28, 0.12, 0.16);
      l.rotation.set(i, i * 1.3, 0.4);
      scene.add(l);
    }
    contactShadow(x, z, 0.9, 0.9);
  };
  plant(-5.4, -3.9, 1.9);
  plant(5.4, 4.0, 1.7);
  plant(-5.3, 4.0, 1.4);

  // Pendant lamps.
  const shadeMat = std("#121214", 0.4, 0.7, { side: DoubleSide });
  const lamps = [
    [-2.6, 0.6],
    [0.6, -0.4],
    [3.6, 1.6],
  ];
  const bulbGlow = [];
  lamps.forEach(([x, z]) => {
    scene.add(mesh(new CylinderGeometry(0.006, 0.006, 0.9, 6), steel, x, ROOM.h - 0.45, z));
    const shade = mesh(new ConeGeometry(0.24, 0.24, 24, 1, true), shadeMat, x, ROOM.h - 1.0, z);
    scene.add(shade);
    scene.add(mesh(new SphereGeometry(0.05, 12, 8), new MeshBasicMaterial({ color: new Color("#ffe2b0").multiplyScalar(3) }), x, ROOM.h - 1.1, z));
    bulbGlow.push(new Vector3(x, ROOM.h - 1.12, z));
    const light = new PointLight("#ffc98a", 9, 9, 1.8);
    light.position.set(x, ROOM.h - 1.2, z);
    scene.add(light);
  });
  scene.add(new Points(new BufferGeometry().setFromPoints(bulbGlow), glowSprite("#ffc98a", 0.9, 0.7)));

  scene.add(new AmbientLight("#6a6390", 0.5));
  scene.add(new HemisphereLight("#8a92d0", "#2a1d13", 0.75));

  // ---- the places the page content hangs ----
  // Each surface: where the HTML panel sits, how wide it is in the room (m) and on the page (px), and a
  // frame that grows with the panel once its real height is known.
  const surfaces = [];
  const surface = (s) => (surfaces.push(s), s);
  const frameBox = (group, mat, depth, border, y0 = 0) => {
    const box = mesh(new BoxGeometry(1, 1, depth), mat, 0, y0, -depth / 2 - 0.005);
    group.add(box);
    return (w, h) => {
      box.scale.set(w + border * 2, h + border * 2, 1);
    };
  };

  // Billboard across the street: the intro.
  surface({
    id: "home",
    width: 15,
    px: 820,
    position: new Vector3(0, 4.6, 26.4),
    quaternion: quat(0, Math.PI),
    camera: { pos: new Vector3(0, 1.7, 8.7) },
    resize(w, h) {
      boardBack.scale.set(w + 0.6, h + 0.6, 1);
      boardFace.scale.set(w + 0.2, h + 0.2, 1);
      boardGlow.scale.set(w * 2.2, h * 2.6, 1);
      boardLamps.clear();
      for (let i = 0; i < 5; i++) {
        const x = (i / 4 - 0.5) * (w - 1);
        boardLamps.add(mesh(new BoxGeometry(0.5, 0.12, 0.35), truss, x, h / 2 + 0.55, -0.4));
      }
      // Posts from the roof (3 m below the street-facing parapet) up to the bottom of the board.
      const length = 4.6 + 3 - h / 2;
      [-1, 1].forEach((side, i) => {
        const post = billboard.children[i];
        post.scale.y = length / 6;
        post.position.set(side * Math.min(5, w / 3), -h / 2 - length / 2, 0.6);
      });
    },
  });

  // Pinboard on the brick wall: about me and the journey.
  {
    const g = new Group();
    g.position.set(-2.9, 1.82, -ROOM.z + 0.06);
    scene.add(g);
    const fit = frameBox(g, std("#3b2a1c", 0.6), 0.05, 0.05);
    surface({ id: "about", width: 2.55, px: 1100, position: g.position.clone(), quaternion: quat(0, 0), yaw: 0.16, resize: fit });
  }

  // Neon on the brick wall.
  surface({ id: "divider", width: 3.4, px: 1200, position: new Vector3(0.55, 2.72, -ROOM.z + 0.05), quaternion: quat(0, 0), yaw: 0, fill: 0.72, resize() {} });

  // Glass whiteboard: skills.
  {
    const g = new Group();
    g.position.set(3.45, 1.55, -ROOM.z + 0.06);
    scene.add(g);
    const fit = frameBox(g, std("#0d0d10", 0.3, 0.6), 0.03, 0.03);
    [-1, 1].forEach((s) => g.add(mesh(new CylinderGeometry(0.018, 0.018, 0.06, 10), std("#c9c9c9", 0.2, 0.9), s * 1.1, 0.6, 0.01).rotateX(Math.PI / 2)));
    surface({ id: "skills", width: 2.45, px: 1150, position: g.position.clone(), quaternion: quat(0, 0), yaw: -0.16, resize: fit });
  }

  // Desk along the right wall with a wide monitor: projects.
  {
    const desk = std("#3a2a1e", 0.45);
    const DX = ROOM.x - 0.45;
    scene.add(mesh(new BoxGeometry(0.8, 0.05, 2.6), desk, DX, 0.74, -0.5));
    [-1.2, 0.2].forEach((z) => scene.add(mesh(new BoxGeometry(0.7, 0.72, 0.05), steel, DX, 0.36, z)));
    scene.add(mesh(new BoxGeometry(0.16, 0.02, 0.48), std("#1a1a1d", 0.5), DX - 0.15, 0.775, -0.5));
    scene.add(mesh(new BoxGeometry(0.07, 0.025, 0.11), std("#1a1a1d", 0.4), DX - 0.15, 0.78, -0.05));
    scene.add(mesh(new CylinderGeometry(0.045, 0.04, 0.1, 16), std("#e8e2d6", 0.4), DX, 0.82, -1.55));
    contactShadow(DX, -0.5, 1.2, 3.0);
    const g = new Group();
    g.position.set(ROOM.x - 0.38, 1.36, -0.5);
    g.quaternion.copy(quat(0, -Math.PI / 2));
    scene.add(g);
    const fit = frameBox(g, std("#0b0b0d", 0.3, 0.5), 0.04, 0.025);
    const stand = mesh(new BoxGeometry(0.08, 0.4, 0.05), std("#1a1a1d", 0.3, 0.8), 0, -0.4, -0.12);
    g.add(stand);
    const screenGlow = new PointLight("#7aa8ff", 1.2, 3, 2);
    screenGlow.position.set(ROOM.x - 1.0, 1.3, -0.5);
    scene.add(screenGlow);
    surface({
      id: "projects",
      width: 1.55,
      px: 1250,
      position: g.position.clone(),
      quaternion: g.quaternion.clone(),
      yaw: 0.14,
      resize(w, h) {
        fit(w, h);
        stand.position.y = -h / 2 - 0.2;
        stand.scale.y = Math.max(0.2, (g.position.y - h / 2 - 0.77) / 0.4);
        stand.position.y = -h / 2 - (g.position.y - h / 2 - 0.77) / 2;
      },
    });
  }

  // The certificate, framed on the right wall.
  {
    const g = new Group();
    g.position.set(ROOM.x - 0.05, 1.66, 2.15);
    g.quaternion.copy(quat(0, -Math.PI / 2));
    scene.add(g);
    const fit = frameBox(g, std("#15110e", 0.5), 0.05, 0.04);
    surface({ id: "certificates", width: 1.7, px: 1000, position: g.position.clone(), quaternion: g.quaternion.clone(), yaw: -0.14, resize: fit });
  }

  // Arcade cabinet in the front-right corner: the game.
  {
    const cab = new Group();
    cab.position.set(4.95, 0, 3.75);
    cab.rotation.y = -2.4;
    scene.add(cab);
    const body = std("#2c2350", 0.45, 0.2);
    cab.add(mesh(new BoxGeometry(0.72, 1.0, 0.66), body, 0, 0.5, 0));
    cab.add(mesh(new BoxGeometry(0.72, 0.86, 0.52), body, 0, 1.43, -0.07));
    cab.add(mesh(new BoxGeometry(0.72, 0.05, 0.3), std("#151026", 0.6), 0, 1.0, 0.36));
    cab.add(mesh(new BoxGeometry(0.72, 0.17, 0.12), new MeshBasicMaterial({ color: new Color("#9b87ff").multiplyScalar(1.3) }), 0, 1.95, 0.14));
    const stick = mesh(new SphereGeometry(0.024, 12, 8), std("#f472b6", 0.3), -0.13, 1.1, 0.4);
    cab.add(stick, mesh(new CylinderGeometry(0.008, 0.008, 0.08, 8), std("#ddd", 0.3, 0.8), -0.13, 1.05, 0.4));
    [0.05, 0.14, 0.23].forEach((x, i) => cab.add(mesh(new CylinderGeometry(0.022, 0.022, 0.015, 14), std(["#dcf763", "#9b87ff", "#60a5fa"][i], 0.4), x, 1.035, 0.4)));
    const pool = mesh(new PlaneGeometry(2, 2), new MeshBasicMaterial({ map: glow, color: new Color("#9b87ff").multiplyScalar(0.4), transparent: true, depthWrite: false, blending: AdditiveBlending }), 0, 0.006, 0.6);
    pool.rotation.x = -Math.PI / 2;
    cab.add(pool);
    contactShadow(4.95, 3.75, 1.1, 1.1);
    const screen = new Group();
    screen.position.set(0, 1.45, 0.2);
    screen.rotation.x = -0.14;
    cab.add(screen);
    cab.updateMatrixWorld(true);
    const pos = new Vector3();
    const q = new Quaternion();
    screen.getWorldPosition(pos);
    screen.getWorldQuaternion(q);
    surface({ id: "game", width: 0.6, px: 680, position: pos, quaternion: q, yaw: 0.22, fill: 0.4, resize() {} });
  }

  // Drafting table on the left: the contact form, on paper.
  {
    const t = new Group();
    t.position.set(-5.05, 0, 2.55);
    scene.add(t);
    const wood = std("#3a2a1e", 0.5);
    [-0.45, 0.45].forEach((z) => {
      t.add(mesh(new BoxGeometry(0.05, 0.9, 0.05), steel, -0.25, 0.45, z), mesh(new BoxGeometry(0.05, 0.75, 0.05), steel, 0.25, 0.375, z));
    });
    const board = new Group();
    board.position.set(0.05, 1.0, 0);
    board.quaternion.copy(quat(-0.78, Math.PI / 2));
    t.add(board);
    const fit = frameBox(board, wood, 0.04, 0.06);
    contactShadow(-5.05, 2.55, 1.4, 1.6);
    t.updateMatrixWorld(true);
    const pos = new Vector3();
    const q = new Quaternion();
    board.getWorldPosition(pos);
    board.getWorldQuaternion(q);
    surface({
      id: "contact",
      width: 0.95,
      px: 900,
      position: pos,
      quaternion: q,
      yaw: 0,
      resize: (w, h) => fit(w, h),
    });
  }

  // TV on the left wall above a low cabinet: the chat room.
  {
    const g = new Group();
    g.position.set(-ROOM.x + 0.06, 1.62, -1.55);
    g.quaternion.copy(quat(0, Math.PI / 2));
    scene.add(g);
    const fit = frameBox(g, std("#09090b", 0.3, 0.5), 0.05, 0.02);
    scene.add(mesh(new BoxGeometry(0.45, 0.45, 2.2), credenza, -ROOM.x + 0.25, 0.225, -1.55));
    contactShadow(-ROOM.x + 0.3, -1.55, 0.9, 2.6);
    surface({ id: "chat", width: 1.5, px: 900, position: g.position.clone(), quaternion: g.quaternion.clone(), yaw: 0.14, resize: fit });
  }

  // Lettering on the glass balustrade, the city behind it: the footer.
  surface({ id: "footer", width: 3.6, px: 1100, position: new Vector3(0, 2.1, TERRACE + 0.12), quaternion: quat(0, Math.PI), yaw: 0, fill: 0.8, resize() {} });

  return {
    scene,
    surfaces,
    resize(pixel) {
      cars.material.uniforms.uPixel.value = pixel;
    },
    update(time) {
      cars.material.uniforms.uTime.value = time;
    },
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose();
        if (o.material) o.material.dispose();
      });
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
