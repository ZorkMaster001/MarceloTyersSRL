"use client";
/* Bucla R3F mută intenționat obiecte three.js în useFrame, iar texturile
   sunt generate o singură dată cu Math.random — tiparul standard R3F. */
/* eslint-disable react-hooks/immutability, react-hooks/purity */

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/* ---------------------------------------------------------------
   Roata OTR procedurală (anvelopă cu crampoane în V + jantă galbenă).
   Starea vine din afară (ScrollTrigger), prin `state` — un obiect
   mutabil, ca scroll-ul să nu declanșeze render-uri React.
---------------------------------------------------------------- */

export type WheelState = {
  /** 0..1 — trecerea din ecranul de încărcare în hero (pan spre dreapta) */
  intro: number;
  /** 0..1 — ieșirea la scroll (0 = în hero, 1 = ieșită prin dreapta) */
  roll: number;
  /** 0..1 — cât de vizibile rămân efectele (umbră, urme, praf) */
  fx: number;
  /** interacțiune: rotire din drag (rad) și înclinare după pointer (-1..1) */
  dragYaw: number;
  px: number;
  py: number;
  /** 0..1 — după video: roata trece prin fața ecranului și dezvăluie textul (0 = inactiv) */
  pass: number;
  /** ieșire: poziția roții pe ecran (0 = stânga, 1 = dreapta), citită de HeroIntro */
  sx: number;
  sxPass: number; // valoarea lui `pass` pentru care a fost calculat `sx` (ca textul să nu folosească o poziție veche)
};

const R = 1.07; // raza de rulare (vârful crampoanelor)
const GROUND = -R;
const LUGS = 20; // crampoane mari, rare — profil OTR (L-3/E-3)

/* ---------- texturi generate (fără descărcări) ---------- */
function noiseCanvas(size: number, paint: (ctx: CanvasRenderingContext2D, s: number) => void) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  paint(c.getContext("2d")!, size);
  return c;
}

function useTextures() {
  return useMemo(() => {
    // cauciuc: granulație fină + pete de praf
    const rubber = noiseCanvas(256, (ctx, s) => {
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, s, s);
      const img = ctx.getImageData(0, 0, s, s);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 110 + Math.random() * 40;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      }
      ctx.putImageData(img, 0, 0);
    });
    const dust = noiseCanvas(256, (ctx, s) => {
      ctx.fillStyle = "#6e6c6a";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 90; i++) {
        const x = Math.random() * s, y = Math.random() * s, r = 6 + Math.random() * 26;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(128,116,100,${0.1 + Math.random() * 0.16})`);
        g.addColorStop(1, "rgba(128,116,100,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    });
    // jantă: vopsea galbenă uzată, cu zgârieturi și rugină
    const paint = noiseCanvas(512, (ctx, s) => {
      ctx.fillStyle = "#d9a10b";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 160; i++) {
        const x = Math.random() * s, y = Math.random() * s, r = 4 + Math.random() * 30;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const dark = Math.random() < 0.55;
        g.addColorStop(0, dark ? `rgba(70,45,10,${0.25 + Math.random() * 0.35})` : `rgba(255,205,60,${0.2 + Math.random() * 0.2})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      ctx.strokeStyle = "rgba(40,28,10,.55)";
      for (let i = 0; i < 70; i++) {
        ctx.lineWidth = 0.6 + Math.random() * 1.6;
        ctx.beginPath();
        const x = Math.random() * s, y = Math.random() * s;
        ctx.moveTo(x, y);
        ctx.lineTo(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 14);
        ctx.stroke();
      }
    });
    // urme de anvelopă: crampoane în V, repetabile pe orizontală
    const track = noiseCanvas(256, (ctx, s) => {
      ctx.clearRect(0, 0, s, s);
      ctx.fillStyle = "rgba(20,16,12,1)";
      const pitch = s / 2;
      for (let k = 0; k < 2; k++) {
        const x0 = k * pitch;
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(x0 + pitch * 0.5 + (side > 0 ? pitch * 0.5 : 0), s / 2);
          ctx.beginPath();
          ctx.moveTo(-pitch * 0.18, 0);
          ctx.lineTo(pitch * 0.18, 0);
          ctx.lineTo(pitch * 0.18 + side * 0 + pitch * 0.42, side * s * 0.46);
          ctx.lineTo(-pitch * 0.18 + pitch * 0.42, side * s * 0.46);
          ctx.closePath();
          ctx.globalAlpha = 0.85;
          ctx.fill();
          ctx.restore();
        }
      }
    });
    const soft = noiseCanvas(64, (ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.45, "rgba(255,255,255,.45)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    });

    const t = (c: HTMLCanvasElement, srgb = false) => {
      const tx = new THREE.CanvasTexture(c);
      tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
      if (srgb) tx.colorSpace = THREE.SRGBColorSpace;
      tx.anisotropy = 4;
      return tx;
    };
    const rubberT = t(rubber);
    rubberT.repeat.set(6, 2);
    const dustT = t(dust, true);
    dustT.repeat.set(3, 1);
    const paintT = t(paint, true);
    const trackT = t(track);
    trackT.wrapT = THREE.ClampToEdgeWrapping;
    return { rubberT, dustT, paintT, trackT, softT: t(soft) };
  }, []);
}

/* ---------- geometrii ---------- */
const lathe = (pts: [number, number][], seg = 96) => {
  const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
  g.rotateX(Math.PI / 2); // axa roții pe Z
  return g;
};

function useGeometry() {
  return useMemo(() => {
    const tire = lathe([
      [0.6, 0.33], [0.66, 0.37], [0.76, 0.395], [0.86, 0.39], [0.925, 0.362], [0.93, 0.31],
      [0.905, 0.16], [0.9, 0], [0.905, -0.16], [0.93, -0.31], [0.925, -0.362], [0.86, -0.39],
      [0.76, -0.395], [0.66, -0.37], [0.6, -0.33],
    ], 128);
    const rim = lathe([
      [0.5, 0.3], [0.6, 0.33], [0.625, 0.305], [0.57, 0.27], [0.545, 0.21], [0.54, 0.1],
      [0.54, -0.1], [0.545, -0.21], [0.57, -0.27], [0.625, -0.305], [0.6, -0.33], [0.5, -0.3],
    ]);
    const disc = lathe([[0.545, 0.1], [0.5, 0.115], [0.4, 0.15], [0.26, 0.165], [0.0, 0.165]], 64);
    const discBack = lathe([[0.0, -0.165], [0.26, -0.165], [0.4, -0.15], [0.5, -0.115], [0.545, -0.1]], 64);
    const hub = lathe([[0.2, 0.16], [0.2, 0.2], [0.18, 0.225], [0.11, 0.235], [0.1, 0.27], [0.06, 0.285], [0.0, 0.288]], 48);
    const ring = new THREE.TorusGeometry(0.8, 0.012, 8, 128);
    const lug = new RoundedBoxGeometry(0.2, 0.17, 0.47, 2, 0.03);
    const bolt = new THREE.CylinderGeometry(0.026, 0.03, 0.06, 6);
    bolt.rotateX(Math.PI / 2);
    return { tire, rim, disc, discBack, hub, lug, bolt, ring };
  }, []);
}

/* matricile crampoanelor (V decalat, ca la anvelopele OTR tip L-3/E-3) */
function lugMatrices() {
  const out: THREE.Matrix4[] = [];
  const pitch = (Math.PI * 2) / LUGS;
  const a = 0.5;
  const qz = new THREE.Quaternion(), qy = new THREE.Quaternion();
  for (let i = 0; i < LUGS; i++) {
    for (const side of [1, -1]) {
      const th = i * pitch + (side < 0 ? pitch / 2 : 0);
      qz.setFromAxisAngle(new THREE.Vector3(0, 0, 1), th - Math.PI / 2);
      qy.setFromAxisAngle(new THREE.Vector3(0, 1, 0), side * a);
      const q = qz.clone().multiply(qy);
      const r = 0.985; // baza crampoanelor stă în carcasă (0.9), vârful la ~1.07
      const p = new THREE.Vector3(Math.cos(th) * r, Math.sin(th) * r, side * 0.2);
      out.push(new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1)));
    }
  }
  return out;
}

/* ---------- praf ---------- */
type Contact = { x: number; y: number; s: number; v: number };
const DUST = 180;
function Dust({ state, contact, soft }: { state: WheelState; contact: React.RefObject<Contact>; soft: THREE.Texture }) {
  const mat = useRef<THREE.PointsMaterial>(null);
  const sim = useMemo(() => ({
    pos: new Float32Array(DUST * 3).fill(-99),
    vel: new Float32Array(DUST * 3),
    life: new Float32Array(DUST).fill(0),
    floor: new Float32Array(DUST).fill(-99),
    next: 0,
  }), []);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(sim.pos, 3));
    return g;
  }, [sim]);

  useFrame((_, dt) => {
    dt = Math.min(dt, 1 / 30);
    const c = contact.current;
    // v = viteza față de sol; praful iese din spatele punctului de contact
    const emit = Math.min(7, Math.abs(c.v) * 1.3) * state.fx;
    let n = Math.floor(emit + Math.random());
    while (n-- > 0) {
      const i = sim.next;
      sim.next = (sim.next + 1) % DUST;
      const dir = Math.sign(c.v || 1);
      sim.pos[i * 3] = c.x - dir * (0.2 + Math.random() * 0.4) * c.s;
      sim.pos[i * 3 + 1] = c.y + 0.03 * c.s;
      sim.pos[i * 3 + 2] = (Math.random() - 0.5) * 0.9 * c.s;
      sim.vel[i * 3] = -dir * Math.min(4, Math.abs(c.v)) * (0.08 + Math.random() * 0.14);
      sim.vel[i * 3 + 1] = (0.25 + Math.random() * 0.55) * c.s;
      sim.vel[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
      sim.floor[i] = c.y + 0.02;
      sim.life[i] = 1;
    }
    for (let i = 0; i < DUST; i++) {
      if (sim.life[i] <= 0) { sim.pos[i * 3 + 1] = -99; continue; }
      sim.life[i] -= dt * 0.8;
      sim.vel[i * 3] *= 0.96;
      sim.vel[i * 3 + 1] = sim.vel[i * 3 + 1] * 0.97 - dt * 0.12;
      sim.pos[i * 3] += sim.vel[i * 3] * dt;
      sim.pos[i * 3 + 1] = Math.max(sim.floor[i], sim.pos[i * 3 + 1] + sim.vel[i * 3 + 1] * dt);
      sim.pos[i * 3 + 2] += sim.vel[i * 3 + 2] * dt;
    }
    geo.attributes.position.needsUpdate = true;
    if (mat.current) {
      mat.current.opacity = 0.34 * state.fx;
      mat.current.size = 0.34 * c.s;
    }
  });

  return (
    <points geometry={geo} frustumCulled={false}>
      <pointsMaterial ref={mat} map={soft} color="#b5a189" size={0.34} sizeAttenuation transparent depthWrite={false} opacity={0.34} />
    </points>
  );
}

/* ---------- scena ---------- */
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function Rig({ state }: { state: WheelState }) {
  const { camera, size } = useThree();
  const tex = useTextures();
  const geo = useGeometry();
  const lugMesh = useRef<THREE.InstancedMesh>(null);
  const boltMesh = useRef<THREE.InstancedMesh>(null);
  const rig = useRef<THREE.Group>(null);
  const travel = useRef<THREE.Group>(null);
  const yaw = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const blob = useRef<THREE.Mesh>(null);
  const trackMesh = useRef<THREE.Mesh>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const contact = useRef<Contact>({ x: 0, y: GROUND, s: 1, v: 0 });
  const sim = useRef({ roll: 0, yaw: -0.22, px: 0, py: 0, angle: 0, prevPan: 0, prevX: 0, first: true });

  useEffect(() => {
    lugMatrices().forEach((mx, i) => lugMesh.current!.setMatrixAt(i, mx));
    lugMesh.current!.instanceMatrix.needsUpdate = true;
    const bm = new THREE.Matrix4();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      bm.makeTranslation(Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0.185);
      boltMesh.current!.setMatrixAt(i, bm);
    }
    boltMesh.current!.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(0, 0.55, 7);
    cam.lookAt(0, -0.12, 0);
    cam.updateProjectionMatrix();
  }, [camera, size]);

  useFrame((st, dt) => {
    dt = Math.min(dt, 1 / 20);
    const s = sim.current;
    s.roll = THREE.MathUtils.damp(s.roll, state.roll, 8, dt);
    s.px = THREE.MathUtils.damp(s.px, state.px, 4, dt);
    s.py = THREE.MathUtils.damp(s.py, state.py, 4, dt);

    // dimensiunile ecranului în unități 3D, în planul roții
    const cam = st.camera as THREE.PerspectiveCamera;
    const vh = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z;
    const vw = vh * cam.aspect;

    const ie = ease(THREE.MathUtils.clamp(state.intro, 0, 1));
    // 1) încărcare: roata mică, la mijloc, rulează pe loc
    // 2) pan spre dreapta: roata crește și se așază în hero
    // 3) scroll: roata se rostogolește și iese prin dreapta
    // pe telefon (portret): aceeași mișcare, roata mai mică, sus pe centru
    const portrait = vw < vh * 0.9;
    const fit = Math.min(1, ((portrait ? 0.5 : 0.42) * vw) / (2 * R), (0.6 * vh) / (2 * R));
    let sc = THREE.MathUtils.lerp(fit * (portrait ? 0.62 : 0.5), fit, ie);
    const xH = portrait ? 0 : -vw * 0.24;
    let x = THREE.MathUtils.lerp(0, xH, ie);
    let y = THREE.MathUtils.lerp(-vh * 0.13, portrait ? vh * 0.17 : -vh * 0.04, ie);
    const xEnd = vw / 2 + R * fit * 2.4;
    const rollE = s.roll * s.roll; // pornește greu, apoi accelerează
    x = THREE.MathUtils.lerp(x, xEnd, rollE);

    // 4) după video: roata trece de la stânga la dreapta prin fața textului
    const passing = state.pass > 0 && state.pass < 1;
    let trackFrom = xH;
    if (passing) {
      sc = fit * (portrait ? 0.6 : 0.62);
      const m = R * sc * 1.4;
      trackFrom = -vw / 2 - m;
      x = THREE.MathUtils.lerp(trackFrom, vw / 2 + m, state.pass);
      y = -vh * 0.02;
    }
    state.sx = x / vw + 0.5;
    state.sxPass = passing ? state.pass : -1;

    // distanța față de sol = mers pe loc (încărcare) + pan-ul camerei + deplasarea pe ecran
    const pan = ie * vw * 1.1;
    if (s.first) { s.prevPan = pan; s.prevX = x; s.first = false; }
    const dGround = dt * 3.2 * (1 - ie) + (pan - s.prevPan) + (x - s.prevX);
    s.prevPan = pan;
    s.prevX = x;
    s.angle -= dGround / (R * sc);
    const v = dGround / Math.max(dt, 1e-3);

    const rolling = THREE.MathUtils.smoothstep(s.roll, 0, 0.1);
    const t = st.clock.elapsedTime;
    const idleYaw = -0.62 + Math.sin(t * 0.35) * 0.16 + state.dragYaw;
    let targetYaw = THREE.MathUtils.lerp(-0.24, idleYaw, ie);
    targetYaw = THREE.MathUtils.lerp(targetYaw, -0.18, rolling);
    if (passing) targetYaw = -0.2;
    s.yaw = THREE.MathUtils.damp(s.yaw, targetYaw, 4, dt);
    const rest = ie * (1 - rolling); // cât de „în repaus” e roata (doar în hero)

    rig.current!.position.set(0, y, 0);
    rig.current!.scale.setScalar(sc);
    travel.current!.position.x = x / sc;
    travel.current!.position.y = rest * Math.sin(t * 0.9) * 0.015;
    yaw.current!.rotation.set(s.py * 0.08 * rest, s.yaw + s.px * 0.12 * rest, 0);
    spin.current!.rotation.z = s.angle + rest * Math.sin(t * 0.25) * 0.05;

    contact.current.x = x;
    contact.current.y = y + GROUND * sc;
    contact.current.s = sc;
    contact.current.v = v;

    if (blob.current) {
      blob.current.position.x = x / sc + 0.25;
      (blob.current.material as THREE.MeshBasicMaterial).opacity = 0.7 * state.fx;
    }
    if (trackMesh.current) {
      const x0 = trackFrom / sc;
      const len = Math.max(0.001, x / sc - x0 - 0.2) * Number(s.roll > 0.002 || passing);
      trackMesh.current.scale.x = Math.max(0.001, len);
      trackMesh.current.position.x = x0 + len / 2;
      tex.trackT.repeat.set(Math.max(0.01, len / 0.55), 1);
      (trackMesh.current.material as THREE.MeshBasicMaterial).opacity = 0.3 * state.fx * Math.min(1, len * 2);
    }
    if (key.current) {
      key.current.position.set(x - 3.2, y + 6, 4);
      key.current.target.position.set(x, y + GROUND * sc, 0);
      key.current.target.updateMatrixWorld();
    }
  });

  return (
    <>
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#fff3df" position={[-4, 5, 3]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#ffd9a8" position={[5, 1, -2]} scale={[2, 6, 1]} />
        <Lightformer form="ring" intensity={0.8} color="#9fb4ff" position={[0, -3, 4]} scale={4} />
        <Lightformer form="rect" intensity={0.6} color="#ffffff" position={[0, 6, -6]} scale={[10, 2, 1]} />
      </Environment>
      <ambientLight intensity={0.22} />
      <directionalLight
        ref={key}
        intensity={2.8}
        color="#fff1dc"
      />
      <spotLight position={[4, 2.5, -4]} angle={0.7} penumbra={1} intensity={30} color="#ffb070" />

      <group ref={rig}>
        <group ref={travel}>
          <group ref={yaw}>
            <group ref={spin}>
              <mesh geometry={geo.tire}>
                <meshStandardMaterial color="#242220" map={tex.dustT} roughness={0.92} metalness={0} bumpMap={tex.rubberT} bumpScale={0.5} side={THREE.DoubleSide} envMapIntensity={0.75} />
              </mesh>
              <instancedMesh ref={lugMesh} args={[geo.lug, undefined, LUGS * 2]}>
                <meshStandardMaterial color="#4f4b46" map={tex.dustT} roughness={0.82} bumpMap={tex.rubberT} bumpScale={0.7} envMapIntensity={0.85} />
              </instancedMesh>
              <mesh geometry={geo.rim}>
                <meshStandardMaterial map={tex.paintT} color="#e8e2d6" roughness={0.5} metalness={0.35} envMapIntensity={0.9} side={THREE.DoubleSide} />
              </mesh>
              <mesh geometry={geo.disc}>
                <meshStandardMaterial map={tex.paintT} roughness={0.66} metalness={0.2} envMapIntensity={0.6} side={THREE.DoubleSide} />
              </mesh>
              <mesh geometry={geo.discBack}>
                <meshStandardMaterial map={tex.paintT} roughness={0.66} metalness={0.2} envMapIntensity={0.6} side={THREE.DoubleSide} />
              </mesh>
              <mesh geometry={geo.hub}>
                <meshStandardMaterial color="#4b4e52" roughness={0.42} metalness={0.75} side={THREE.DoubleSide} />
              </mesh>
              {[0.388, -0.388].map((z) => (
                <mesh key={z} geometry={geo.ring} position-z={z}>
                  <meshStandardMaterial color="#262523" roughness={0.8} />
                </mesh>
              ))}
              <instancedMesh ref={boltMesh} args={[geo.bolt, undefined, 12]}>
                <meshStandardMaterial color="#8a7e6c" roughness={0.38} metalness={0.85} />
              </instancedMesh>
            </group>
          </group>
        </group>

        <mesh ref={blob} rotation-x={-Math.PI / 2} position={[0, GROUND + 0.004, -0.1]} scale={[3.6, 1.5, 1]}>
          <planeGeometry />
          <meshBasicMaterial map={tex.softT} color="#000" transparent opacity={0.55} depthWrite={false} />
        </mesh>
        <mesh ref={trackMesh} rotation-x={-Math.PI / 2} position={[0, GROUND + 0.006, 0]} scale={[0.001, 1, 1]}>
          <planeGeometry args={[1, 0.8]} />
          <meshBasicMaterial map={tex.trackT} alphaMap={tex.trackT} color="#2a221a" transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
      <Dust state={state} contact={contact} soft={tex.softT} />
    </>
  );
}

/* Placa video poate reseta contextul WebGL (driver, memorie, laptop trezit din sleep):
   canvas-ul rămâne gol, deci anunțăm părintele să treacă pe roata 2D. */
function ContextGuard({ onLost }: { onLost: () => void }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const el = gl.domElement;
    el.addEventListener("webglcontextlost", onLost);
    return () => el.removeEventListener("webglcontextlost", onLost);
  }, [gl, onLost]);
  return null;
}

const START_MS = 5000; // atât are scena la dispoziție ca să pornească după descărcare

export default function WheelScene({ state, active, onReady, onFail }: { state: WheelState; active: boolean; onReady?: () => void; onFail: () => void }) {
  // DPR plafonat; scade automat dacă dispozitivul nu ține pasul
  const [dpr, setDpr] = useState(1.5);
  const started = useRef(false);
  // crearea renderer-ului e asincronă: o eroare acolo nu ajunge la SceneGuard, doar nu mai pornește
  useEffect(() => {
    const t = setTimeout(() => { if (!started.current) onFail(); }, START_MS);
    return () => clearTimeout(t);
  }, [onFail]);
  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: 30, near: 0.1, far: 60 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        started.current = true;
        onReady?.();
      }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      aria-hidden="true"
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)} flipflops={3} onFallback={() => setDpr(1)} />
      <ContextGuard onLost={onFail} />
      <Rig state={state} />
    </Canvas>
  );
}
