import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  CanvasTexture,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  LatheGeometry,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// The little robot in the hero of the normal (phone) layout: a glossy ceramic shell, a dark glass visor
// with lit eyes, floating over a soft glow. It looks where you point, blinks, and waves when tapped.

const glowTexture = (inner, outer = "rgba(0,0,0,0)") => {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, inner);
  r.addColorStop(1, outer);
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
};

export function createRobot(canvas, { still = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power", preserveDrawingBuffer: still });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environment = env;

  const camera = new PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0.62, 7.6);
  camera.lookAt(0, 0.42, 0);

  // ---- materials ----
  const shell = new MeshPhysicalMaterial({ color: "#f1ece2", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.3, sheenColor: new Color("#c9c1ff") });
  const glass = new MeshPhysicalMaterial({ color: "#0f0d16", roughness: 0.12, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03 });
  const metal = new MeshStandardMaterial({ color: "#a6a3b3", metalness: 1, roughness: 0.25 });
  const darkMetal = new MeshStandardMaterial({ color: "#3a3646", metalness: 0.9, roughness: 0.35 });
  const accent = new MeshPhysicalMaterial({ color: "#8b75ff", roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  const lime = new MeshBasicMaterial({ color: new Color("#dcf763").multiplyScalar(1.5), toneMapped: false });
  const iris = new MeshBasicMaterial({ color: new Color("#a796ff").multiplyScalar(1.6), toneMapped: false });

  const mesh = (geo, mat, x = 0, y = 0, z = 0) => {
    const m = new Mesh(geo, mat);
    m.position.set(x, y, z);
    return m;
  };

  const robot = new Group();
  scene.add(robot);

  // ---- head ----
  const head = new Group();
  head.position.y = 0.98;
  robot.add(head);
  head.add(mesh(new RoundedBoxGeometry(1.3, 1.02, 1.04, 8, 0.38), shell));
  const visor = mesh(new RoundedBoxGeometry(1.06, 0.66, 0.2, 6, 0.1), glass, 0, -0.02, 0.45);
  head.add(visor);
  const eyes = [];
  [-0.23, 0.23].forEach((x) => {
    const eye = mesh(new CapsuleGeometry(0.075, 0.1, 6, 16), lime, x, 0.04, 0.565);
    eye.scale.z = 0.4;
    head.add(eye);
    eyes.push(eye);
  });
  const smile = mesh(new TorusGeometry(0.1, 0.017, 8, 28, Math.PI * 0.8), lime, 0, -0.14, 0.56);
  smile.rotation.z = Math.PI + Math.PI * 0.1;
  smile.scale.z = 0.4;
  head.add(smile);
  [-1, 1].forEach((s) => {
    const ear = new Group();
    ear.position.set(0.67 * s, 0.02, 0);
    ear.rotation.z = Math.PI / 2;
    ear.add(mesh(new CylinderGeometry(0.21, 0.23, 0.12, 40), accent));
    ear.add(mesh(new CylinderGeometry(0.12, 0.12, 0.14, 32), metal));
    head.add(ear);
  });
  const antenna = new Group();
  antenna.position.set(0, 0.5, 0);
  antenna.rotation.z = -0.12;
  antenna.add(mesh(new CylinderGeometry(0.07, 0.1, 0.07, 24), darkMetal, 0, 0.02, 0));
  antenna.add(mesh(new CylinderGeometry(0.018, 0.018, 0.3, 12), metal, 0, 0.18, 0));
  const bulb = mesh(new SphereGeometry(0.075, 24, 16), lime, 0, 0.36, 0);
  antenna.add(bulb);
  const bulbHalo = new Mesh(new PlaneGeometry(0.6, 0.6), new MeshBasicMaterial({ map: glowTexture("rgba(220,247,99,0.85)"), transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
  bulbHalo.position.set(0, 0.36, 0.02);
  antenna.add(bulbHalo);
  head.add(antenna);

  // ---- neck and body ----
  robot.add(mesh(new CylinderGeometry(0.17, 0.22, 0.2, 32), darkMetal, 0, 0.42, 0));
  const body = new Group();
  body.position.y = -0.08;
  robot.add(body);
  const profile = [
    [0, -0.58],
    [0.3, -0.56],
    [0.5, -0.44],
    [0.6, -0.22],
    [0.63, 0.02],
    [0.59, 0.24],
    [0.46, 0.4],
    [0.26, 0.47],
    [0, 0.48],
  ].map(([x, y]) => new Vector2(x, y));
  body.add(mesh(new LatheGeometry(profile, 64), shell));
  const chest = mesh(new RoundedBoxGeometry(0.5, 0.32, 0.12, 5, 0.06), glass, 0, 0.06, 0.55);
  chest.rotation.x = -0.08;
  body.add(chest);
  // A small level meter on the chest, breathing with the robot.
  const bars = [-0.13, -0.04, 0.05, 0.14].map((x, i) => {
    const bar = mesh(new RoundedBoxGeometry(0.055, 0.16, 0.03, 2, 0.012), i === 3 ? iris : lime, x, 0.05, 0.62);
    bar.rotation.x = -0.08;
    body.add(bar);
    return bar;
  });
  const belt = mesh(new TorusGeometry(0.42, 0.035, 12, 64), darkMetal, 0, -0.5, 0);
  belt.rotation.x = Math.PI / 2;
  body.add(belt);

  // ---- arms ----
  const arm = (s) => {
    const shoulder = new Group();
    shoulder.position.set(0.6 * s, 0.17, 0);
    shoulder.add(mesh(new SphereGeometry(0.14, 24, 16), darkMetal));
    const upper = new Group();
    upper.rotation.z = 0.32 * s;
    shoulder.add(upper);
    upper.add(mesh(new CapsuleGeometry(0.11, 0.26, 8, 20), shell, 0, -0.24, 0));
    const elbow = new Group();
    elbow.position.y = -0.46;
    upper.add(elbow);
    elbow.add(mesh(new SphereGeometry(0.095, 20, 14), metal));
    elbow.add(mesh(new CapsuleGeometry(0.1, 0.2, 8, 20), shell, 0, -0.2, 0));
    const hand = mesh(new SphereGeometry(0.13, 24, 16), accent, 0, -0.42, 0);
    hand.scale.set(1, 0.9, 0.8);
    elbow.add(hand);
    elbow.rotation.x = -0.35;
    body.add(shoulder);
    return { shoulder, upper, elbow };
  };
  const left = arm(-1);
  const right = arm(1);

  // ---- hover glow and shadow ----
  const ring = mesh(new TorusGeometry(0.34, 0.02, 10, 64), iris, 0, -0.82, 0);
  ring.rotation.x = Math.PI / 2;
  robot.add(ring);
  const thrust = new Mesh(new PlaneGeometry(1.4, 1.4), new MeshBasicMaterial({ map: glowTexture("rgba(155,135,255,0.9)"), transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
  thrust.rotation.x = -Math.PI / 2;
  thrust.position.y = -0.84;
  robot.add(thrust);
  const shadow = new Mesh(new PlaneGeometry(2.2, 0.9), new MeshBasicMaterial({ map: glowTexture("rgba(0,0,0,0.55)"), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.42;
  scene.add(shadow);

  // ---- light ----
  scene.add(new AmbientLight("#ffffff", 0.15));
  const key = new DirectionalLight("#fff4e6", 2.4);
  key.position.set(3, 4, 5);
  scene.add(key);
  const rim = new DirectionalLight("#9b87ff", 3.2);
  rim.position.set(-4, 2.5, -3);
  scene.add(rim);
  const rim2 = new DirectionalLight("#dcf763", 1.2);
  rim2.position.set(4, -1, -3);
  scene.add(rim2);
  const under = new PointLight("#9b87ff", 2.2, 3, 2);
  under.position.set(0, -0.95, 0.3);
  robot.add(under);

  // ---- life ----
  const look = { x: 0, y: 0 };
  const aim = { x: 0, y: 0 };
  let time = 0;
  let nextBlink = 1.5;
  let blink = -1;
  let wave = 0.01; // greets once when it appears
  let raf = 0;
  let last = 0;
  let visible = true;

  const pose = (dt) => {
    time += dt;
    look.x += (aim.x - look.x) * (1 - Math.exp(-dt * 4));
    look.y += (aim.y - look.y) * (1 - Math.exp(-dt * 4));

    robot.position.y = Math.sin(time * 1.5) * 0.07;
    robot.rotation.z = Math.sin(time * 0.9) * 0.025;
    robot.rotation.y = look.x * 0.22;
    head.rotation.y = look.x * 0.42;
    head.rotation.x = -look.y * 0.22;
    head.rotation.z = Math.sin(time * 0.7) * 0.03;
    shadow.scale.setScalar(1 - robot.position.y * 0.6);
    shadow.material.opacity = 0.9 - robot.position.y * 1.5;

    const pulse = 0.75 + Math.sin(time * 3) * 0.25;
    bars.forEach((b, i) => (b.scale.y = 0.45 + 0.55 * Math.abs(Math.sin(time * (1.6 + i * 0.7) + i))));
    bulbHalo.scale.setScalar(0.8 + pulse * 0.4);
    thrust.material.opacity = 0.55 + Math.sin(time * 5) * 0.12;
    under.intensity = 1.8 + Math.sin(time * 5) * 0.4;

    // Blink every few seconds, now and then twice.
    if (blink < 0 && time > nextBlink) blink = 0;
    if (blink >= 0) {
      blink += dt;
      const k = blink < 0.08 ? 1 - blink / 0.08 : blink < 0.16 ? (blink - 0.08) / 0.08 : 1;
      eyes.forEach((e) => (e.scale.y = Math.max(0.08, k)));
      if (blink >= 0.16) {
        blink = -1;
        nextBlink = time + (Math.random() < 0.2 ? 0.25 : 2.2 + Math.random() * 3);
      }
    }

    // Arms hang loose and sway; the right one waves on a tap.
    left.upper.rotation.z = -0.32 + Math.sin(time * 1.5 + 1) * 0.05;
    left.upper.rotation.x = Math.sin(time * 1.2) * 0.06;
    let rz = 0.32 + Math.sin(time * 1.5) * 0.05;
    let ex = -0.35;
    if (wave > 0) {
      wave += dt;
      const up = MathUtils.smoothstep(wave, 0, 0.35) * (1 - MathUtils.smoothstep(wave, 1.7, 2.1));
      rz = MathUtils.lerp(rz, 2.6, up);
      ex = MathUtils.lerp(ex, -0.2, up);
      right.elbow.rotation.z = up * Math.sin(wave * 12) * 0.45;
      if (wave > 2.1) wave = 0;
    } else right.elbow.rotation.z = 0;
    right.upper.rotation.z = rz;
    right.elbow.rotation.x = ex;
  };

  const draw = () => renderer.render(scene, camera);
  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    pose(dt);
    draw();
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const run = () => {
    if (still || raf) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  };

  const size = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the whole robot in frame on a narrow canvas.
    camera.position.z = 7.6 * Math.max(1, 0.8 / camera.aspect);
    camera.updateProjectionMatrix();
    if (still || !raf) draw();
  };
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  size();

  const onPointer = (e) => {
    const r = canvas.getBoundingClientRect();
    aim.x = MathUtils.clamp((e.clientX - (r.left + r.width / 2)) / (innerWidth * 0.5), -1, 1);
    aim.y = MathUtils.clamp((e.clientY - (r.top + r.height * 0.3)) / (innerHeight * 0.5), -1, 1);
  };
  const onTap = () => {
    if (wave === 0) wave = 0.01;
  };
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) run();
  });
  const onVisibility = () => !document.hidden && visible && run();

  if (still) {
    pose(0.016);
    draw();
  } else {
    addEventListener("pointermove", onPointer, { passive: true });
    addEventListener("pointerdown", onPointer, { passive: true });
    canvas.addEventListener("pointerdown", onTap);
    document.addEventListener("visibilitychange", onVisibility);
    io.observe(canvas);
  }

  return {
    /** Pose and draw one frame at a given moment (used to make the poster image). */
    snapshot(t = 0.9) {
      wave = 0;
      time = 0;
      pose(t);
      draw();
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      removeEventListener("pointermove", onPointer);
      removeEventListener("pointerdown", onPointer);
      canvas.removeEventListener("pointerdown", onTap);
      document.removeEventListener("visibilitychange", onVisibility);
      scene.traverse((o) => {
        o.geometry?.dispose();
        if (o.material) {
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
      env.dispose();
      renderer.dispose();
    },
  };
}
