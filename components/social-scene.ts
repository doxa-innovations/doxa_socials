import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import QRCode from "qrcode";

const width = 620,
  height = 570;
const cardWidth = 264,
  cardHeight = 368;
const face = "#181818";

function sheet(w: number, h: number, scale = 3) {
  const canvas = document.createElement("canvas");
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  return ctx;
}

function texture(ctx: CanvasRenderingContext2D) {
  const map = new T.CanvasTexture(ctx.canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export async function loadPrint() {
  const photo = new Image();
  photo.src = "/selam.webp";
  const mark = new Image();
  mark.src = "/logo.svg";
  const [sprite] = await Promise.all([
    fetch("/platforms.svg").then((r) => r.text()),
    photo.decode(),
    mark.decode(),
    document.fonts.ready,
  ]);
  const svg = new DOMParser().parseFromString(sprite, "image/svg+xml");
  const type = getComputedStyle(document.body).fontFamily;
  const icon = (ctx: CanvasRenderingContext2D, id: string, x: number, y: number, size: number) => {
    const symbol = svg.getElementById(id)!;
    const scale = size / Number(symbol.getAttribute("viewBox")!.split(" ")[2]);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    symbol.querySelectorAll("path").forEach((p) => ctx.fill(new Path2D(p.getAttribute("d")!)));
    ctx.restore();
  };
  return { photo, mark, icon, type };
}

type Print = Awaited<ReturnType<typeof loadPrint>>;

function cardPrint({ photo, mark, icon, type }: Print, back: boolean) {
  const c = sheet(cardWidth, cardHeight);
  const white = "#fafafa";
  const ink = back ? face : white;
  c.fillStyle = back ? white : face;
  c.beginPath();
  c.roundRect(0, 0, cardWidth, cardHeight, 18);
  c.fill();
  c.fillStyle = ink;
  c.save();
  c.beginPath();
  c.arc(51, 73, 24, 0, Math.PI * 2);
  c.clip();
  c.drawImage(photo, 27, 49, 48, 48);
  c.restore();
  c.font = `620 19px ${type}`;
  c.letterSpacing = "-0.6px";
  c.fillText("Selam Bekele", 86, 70);
  c.globalAlpha = 0.76;
  c.font = `450 12px ${type}`;
  c.letterSpacing = "0px";
  c.fillText("Photographer", 87, 87);
  c.globalAlpha = 1;
  if (!back) {
    const qr = QRCode.create("https://socials.doxaplc.com/#how", { errorCorrectionLevel: "M" }).modules;
    c.beginPath();
    c.roundRect(27, 115, 210, 210, 14);
    c.fill();
    const unit = 210 / (qr.size + 8);
    c.fillStyle = "#111";
    for (let row = 0; row < qr.size; row++) {
      for (let col = 0; col < qr.size; col++) {
        if (qr.get(row, col))
          c.fillRect((col + 4) * unit + 27, (row + 4) * unit + 115, unit + 0.2, unit + 0.2);
      }
    }
  } else {
    const rows = [
      ["ig", "Instagram"],
      ["yt", "YouTube"],
      ["tg", "Telegram"],
      ["ws", "Website"],
    ];
    rows.forEach(([id, name], index) => {
      const top = 114 + index * 54;
      c.beginPath();
      c.roundRect(22, top, 220, 46, 11);
      c.strokeStyle = "#cecece";
      c.stroke();
      icon(c, id, 36, top + 13, 20);
      c.font = `560 15px ${type}`;
      c.fillText(name, 69, top + 28);
      c.fillText("↗", 211, top + 28);
    });
  }
  c.fillStyle = ink;
  c.font = `570 12px ${type}`;
  c.letterSpacing = "-0.2px";
  c.filter = back ? "none" : "invert(100%)";
  c.drawImage(mark, 86, 339, 15, 15);
  c.filter = "none";
  c.fillText("Doxa Socials", 107, 351);
  return texture(c);
}

// Rounded caps with a separate bevel, so highlights roll across the edge.
function slab(w: number, h: number, depth: number, radius: number, edge: number, material: T.Material) {
  const x = w / 2 - edge,
    y = h / 2 - edge,
    r = radius - edge;
  const shape = new T.Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y);
  shape.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  shape.lineTo(x, y - r);
  shape.absarc(x - r, y - r, r, 0, Math.PI / 2);
  shape.lineTo(-x + r, y);
  shape.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  shape.lineTo(-x, -y + r);
  shape.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  const geo = new T.ExtrudeGeometry(shape, {
    depth: depth - 2 * edge,
    bevelSegments: 6,
    bevelSize: edge,
    bevelThickness: edge,
    curveSegments: 12,
  });
  geo.center();
  return new T.Mesh(geo, material);
}

function printPlane(w: number, h: number, map: T.Texture) {
  return new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
}

function shadow(w: number, h: number, r: number, blur: number, amount: number) {
  const margin = blur * 3;
  const c = sheet(w + 2 * margin, h + 2 * margin, 1);
  c.filter = `blur(${blur}px)`;
  c.fillStyle = `rgba(10,10,10,${amount})`;
  c.beginPath();
  c.roundRect(margin, margin, w, h, r);
  c.fill();
  return printPlane(c.canvas.width, c.canvas.height, texture(c));
}

const tiles = [
  { id: "ig", x: -189, y: 124, size: 91, rx: 0.24, ry: 0.39, rz: 0.28, dark: false },
  { id: "tw", x: 181, y: 154, size: 77, rx: 0.24, ry: -0.33, rz: -0.24, dark: true },
  { id: "yt", x: 205, y: -47, size: 89, rx: -0.37, ry: -0.43, rz: 0.19, dark: false },
  { id: "tt", x: -207, y: -69, size: 78, rx: -0.27, ry: 0.44, rz: -0.28, dark: true },
  { id: "tg", x: 118, y: -186, size: 72, rx: -0.26, ry: 0.36, rz: -0.13, dark: true },
];

export function createPass(canvas: HTMLCanvasElement, print: Print, onReady: () => void) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 1, 1800);
  camera.position.z = 850;
  const env = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const reflection = pmrem.fromScene(env, 0.03);
  scene.environment = reflection.texture;
  scene.environmentIntensity = 0.58;
  env.dispose();
  pmrem.dispose();

  const key = new T.DirectionalLight(0xffffff, 2.15);
  key.position.set(-4, 6, 6);
  scene.add(key, new T.HemisphereLight(0xffffff, 0x888888, 1.15));
  const graphite = new T.MeshStandardMaterial({ color: 0x232323, roughness: 0.35, metalness: 0.45 });
  const pearl = new T.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.32, metalness: 0.15 });
  const steel = new T.MeshStandardMaterial({
    color: 0xdadada,
    roughness: 0.16,
    metalness: 0.95,
    envMapIntensity: 1.65,
  });

  const card = new T.Group();
  const plate = slab(cardWidth, cardHeight, 9, 20, 2.6, graphite);
  card.add(plate);
  for (const side of [1, -1]) {
    const art = printPlane(cardWidth - 3, cardHeight - 3, cardPrint(print, side === -1));
    art.position.z = side * 4.55;
    art.rotation.y = side > 0 ? 0 : Math.PI;
    const slot = slab(42, 9, 3, 4, 1, steel);
    slot.position.set(0, 162, side * 4.5);
    const inset = slab(39, 6, 2, 3, 0.6, graphite);
    inset.position.set(0, 162, side * 5.4);
    card.add(art, slot, inset);
  }

  // Split steel ring, threaded through the slot on the pass.
  for (let i = 0; i < 2; i++) {
    const ring = new T.Mesh(new T.TorusGeometry(39, 3.4, 16, 80), steel);
    ring.rotation.set(0.42, 1.07, -0.22, "ZXY");
    ring.position.set(6 + i * 5.4, 197 - i, 0);
    card.add(ring);
  }
  const shade = shadow(254, 352, 24, 28, 0.26);
  shade.position.set(4, -25, -180);
  scene.add(card, shade);
  const keys = tiles.map((t) => {
    const keycap = slab(t.size, t.size, 22, t.size * 0.245, 6, t.dark ? graphite : pearl);
    const c = sheet(64, 64, 4);
    c.fillStyle = t.dark ? "#fff" : "#141414";
    print.icon(c, t.id, 0, 0, 64);
    const logo = printPlane(t.size * 0.53, t.size * 0.53, texture(c));
    logo.position.z = 11.1;
    keycap.add(logo);
    const cast = shadow(t.size * 0.86, t.size * 0.86, 18, 13, 0.24);
    cast.position.z = -130;
    scene.add(keycap, cast);
    return { keycap, cast, ...t };
  });

  const pointer = new T.Vector2();
  const tilt = new T.Vector2();
  let painted = false,
    renderWidth = 0;
  let target = 0,
    turn = 0,
    entrance = 0,
    last = 0,
    visible = false,
    playing = false;
  function draw(time: number) {
    const dt = Math.max(0, (time - last) / 1000);
    last = time;
    entrance = Math.min(1, entrance + dt / 1.65);
    const swing = Math.sin(entrance * Math.PI * 3) * (1 - entrance) ** 2;
    turn = T.MathUtils.damp(turn, target, 8, dt);
    tilt.lerp(pointer, 1 - Math.exp(-8 * dt));
    const angle = -0.142 + swing * 0.18 + tilt.x * 0.035;
    card.position.set(swing * 24, -6 + tilt.y * 4, 0);
    card.rotation.set(0.075 - tilt.y * 0.14, -0.19 + tilt.x * 0.23 + Math.PI * turn, angle, "ZXY");
    shade.rotation.z = angle;
    shade.position.x = card.position.x + 8;
    shade.scale.x = 0.22 + 0.78 * Math.abs(Math.cos(card.rotation.y));
    keys.forEach((k, i) => {
      const wave = Math.sin(Math.PI * turn);
      const f = 1 + wave * 0.09 + swing * 0.075;
      const x = k.x * f + tilt.x * (i % 2 ? 13 : 7),
        y = k.y * f + tilt.y * 12 + swing * (i % 2 ? 15 : -18);
      k.keycap.position.set(x, y, 85);
      k.keycap.rotation.set(k.rx - tilt.y * 0.24, k.ry + tilt.x * 0.31 + wave * 0.45, k.rz + swing * 0.2);
      k.cast.position.x = x + 6;
      k.cast.position.y = y - 16;
      k.cast.rotation.z = k.rz;
    });
    const resting = entrance === 1 && Math.abs(turn - target) < 0.0002 && tilt.distanceTo(pointer) < 0.001;
    const pixels = Math.round(renderWidth * Math.min(window.devicePixelRatio, resting ? 2 : 1));
    if (pixels > 0 && canvas.width !== pixels) renderer.setSize(pixels, (pixels * height) / width, false);
    renderer.render(scene, camera);
    if (!painted) {
      painted = true;
      onReady();
    }
    if (resting) stop();
  }
  function stop() {
    renderer.setAnimationLoop(null);
    playing = false;
  }
  function wake() {
    if (!visible || playing) return;
    playing = true;
    last = performance.now();
    renderer.setAnimationLoop(draw);
  }
  function move(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    pointer.set((e.offsetX / canvas.clientWidth) * 2 - 1, 1 - (e.offsetY / canvas.clientHeight) * 2);
    wake();
  }
  function leave() {
    pointer.set(0, 0);
    wake();
  }
  const resize = new ResizeObserver(([entry]) => {
    renderWidth = entry.contentRect.width;
    wake();
  });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
    else stop();
  });
  observer.observe(canvas);
  resize.observe(canvas);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerleave", leave);

  return {
    turn(back: boolean) {
      target = Number(back);
      wake();
    },
    dispose() {
      stop();
      observer.disconnect();
      resize.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      scene.traverse((object) => {
        if (!(object instanceof T.Mesh)) return;
        object.geometry.dispose();
        object.material.map?.dispose();
        object.material.dispose();
      });
      reflection.dispose();
      renderer.dispose();
    },
  };
}
