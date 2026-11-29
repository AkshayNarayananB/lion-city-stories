"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  BLOCK,
  BOUNDS,
  MARKER_RADIUS,
  WATER_Z,
  blocks,
  hitsBlock,
  markers,
  rng,
  roadLines,
  type Marker,
  type MarkerId,
} from "./layout";
import { setNearby, world } from "./store";

const FOG = new THREE.Color("#2a1240");
const FOG_NEAR = 70;
const FOG_FAR = 280;

/* ───────────────────────────── sky + sun */

function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        vertexShader: /* glsl */ `
          varying vec3 vPos;
          void main() { vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          varying vec3 vPos;
          void main() {
            float h = normalize(vPos).y;
            vec3 horizon = vec3(1.0, 0.42, 0.28);
            vec3 mid = vec3(0.85, 0.16, 0.55);
            vec3 top = vec3(0.08, 0.03, 0.18);
            vec3 c = mix(horizon, mid, smoothstep(-0.02, 0.12, h));
            c = mix(c, top, smoothstep(0.1, 0.55, h));
            c = mix(c, vec3(0.16, 0.07, 0.25), smoothstep(0.0, -0.1, h));
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    [],
  );
  return (
    <mesh material={mat} renderOrder={-2}>
      <sphereGeometry args={[480, 32, 16]} />
    </mesh>
  );
}

function Sun() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        fog: false,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vec2 p = vUv - 0.5;
            if (length(p) > 0.5) discard;
            float y = vUv.y;
            // retro horizontal cut-outs that get thicker toward the bottom
            if (y < 0.5 && fract(y * 16.0) < (0.5 - y) * 1.3) discard;
            vec3 c = mix(vec3(1.0, 0.25, 0.55), vec3(1.0, 0.85, 0.3), smoothstep(0.1, 0.9, y));
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    [],
  );
  return (
    <mesh position={[0, 18, -440]} material={mat} renderOrder={-1}>
      <planeGeometry args={[150, 150]} />
    </mesh>
  );
}

/* ───────────────────────────── buildings */

type Building = { x: number; z: number; w: number; d: number; h: number; color: THREE.Color; neon?: THREE.Color };

const PALETTE = ["#2d2148", "#35284f", "#222c48", "#3b2643", "#282b40", "#1f1d33"].map((c) => new THREE.Color(c));
const NEONS = ["#ff3ea5", "#22e4d4", "#ffb627", "#a78bfa", "#ff7a3d"].map((c) => new THREE.Color(c));

function makeBuildings(): Building[] {
  const r = rng(1337);
  const out: Building[] = [];
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];

  for (const b of blocks) {
    if (b.kind === "towers") {
      // three-tower skyline landmark
      for (const dx of [-11, 0, 11]) {
        out.push({ x: b.x + dx, z: b.z, w: 6, d: 9, h: 46, color: new THREE.Color("#2b2f52"), neon: NEONS[3] });
      }
      continue;
    }
    if (b.kind !== "buildings") continue;

    const dist = Math.hypot(b.x, b.z);
    const centerBoost = Math.max(0, 1 - dist / 130);

    if (r() < 0.22) {
      const h = 18 + r() * 25 + centerBoost * 30;
      out.push({ x: b.x, z: b.z, w: 16 + r() * 3, d: 16 + r() * 3, h, color: pick(PALETTE), neon: r() < 0.6 ? pick(NEONS) : undefined });
      continue;
    }
    for (const ox of [-5.5, 5.5]) {
      for (const oz of [-5.5, 5.5]) {
        if (r() < 0.08) continue;
        const h = 5 + r() * 14 + centerBoost * r() * 38;
        out.push({
          x: b.x + ox,
          z: b.z + oz,
          w: 6.5 + r() * 3,
          d: 6.5 + r() * 3,
          h,
          color: pick(PALETTE),
          neon: r() < 0.35 ? pick(NEONS) : undefined,
        });
      }
    }
  }
  return out;
}

const buildingMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: {
      fogColor: { value: FOG },
      fogNear: { value: FOG_NEAR },
      fogFar: { value: FOG_FAR },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying vec3 vColor;
      void main() {
        vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        vNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);
        vColor = instanceColor;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 fogColor;
      uniform float fogNear;
      uniform float fogFar;
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying vec3 vColor;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec3 n = normalize(vNormal);
        float light = 0.45 + 0.55 * max(dot(n, normalize(vec3(-0.3, 0.6, -0.8))), 0.0);
        vec3 col = vColor * light;
        if (abs(n.y) < 0.5) {
          float u = abs(n.x) > 0.5 ? vWorld.z : vWorld.x;
          vec2 cell = vec2(u / 1.8, vWorld.y / 2.6);
          vec2 id = floor(cell);
          vec2 f = fract(cell);
          float win = step(0.22, f.x) * step(f.x, 0.78) * step(0.28, f.y) * step(f.y, 0.78);
          float h = hash(id + floor(vec2(vWorld.x + vWorld.z * 3.0) / 7.0) + n.x * 7.0);
          float lit = step(0.58, h);
          vec3 warm = vec3(1.0, 0.78, 0.45);
          vec3 cool = vec3(0.55, 0.9, 1.0);
          vec3 wc = mix(warm, cool, step(0.9, h));
          float aboveGround = step(1.4, vWorld.y);
          col = mix(col, col * 0.55 + vec3(0.02, 0.03, 0.06), win * aboveGround);
          col += win * lit * aboveGround * wc * 0.95;
        } else {
          col *= 0.8;
        }
        float d = distance(vWorld, cameraPosition);
        gl_FragColor = vec4(mix(col, fogColor, smoothstep(fogNear, fogFar, d)), 1.0);
      }`,
  });

function Buildings() {
  const list = useMemo(() => makeBuildings(), []);
  const neonList = useMemo(() => list.filter((b) => b.neon), [list]);
  const ref = useRef<THREE.InstancedMesh>(null);
  const neonRef = useRef<THREE.InstancedMesh>(null);
  const mat = useMemo(() => buildingMaterial(), []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const mesh = ref.current!;
    list.forEach((b, i) => {
      m.compose(new THREE.Vector3(b.x, b.h / 2, b.z), new THREE.Quaternion(), new THREE.Vector3(b.w, b.h, b.d));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, b.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    const neon = neonRef.current!;
    neonList.forEach((b, i) => {
      m.compose(new THREE.Vector3(b.x, b.h - 1.2, b.z), new THREE.Quaternion(), new THREE.Vector3(b.w + 0.2, 0.45, b.d + 0.2));
      neon.setMatrixAt(i, m);
      neon.setColorAt(i, b.neon!);
    });
    neon.instanceMatrix.needsUpdate = true;
    if (neon.instanceColor) neon.instanceColor.needsUpdate = true;
  }, [list, neonList]);

  return (
    <>
      <instancedMesh ref={ref} args={[undefined, mat, list.length]} frustumCulled={false}>
        <boxGeometry />
      </instancedMesh>
      <instancedMesh ref={neonRef} args={[undefined, undefined, neonList.length]} frustumCulled={false}>
        <boxGeometry />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </>
  );
}

/* ───────────────────────────── ground, blocks, roads, lights */

function Ground() {
  const sidewalks = useMemo(() => blocks.filter((b) => b.kind !== "plaza"), []);
  const parks = useMemo(() => blocks.filter((b) => b.kind === "park"), []);
  const walkRef = useRef<THREE.InstancedMesh>(null);
  const dashRef = useRef<THREE.InstancedMesh>(null);
  const poleRef = useRef<THREE.InstancedMesh>(null);
  const bulbRef = useRef<THREE.InstancedMesh>(null);

  const dashes = useMemo(() => {
    const d: { x: number; z: number; rot: number }[] = [];
    for (const line of roadLines) {
      for (let t = -BOUNDS + 2; t < BOUNDS; t += 5) {
        d.push({ x: line, z: t, rot: 0 });
        d.push({ x: t, z: line, rot: Math.PI / 2 });
      }
    }
    return d;
  }, []);

  const lamps = useMemo(() => {
    const l: { x: number; z: number }[] = [];
    for (const a of roadLines) for (const b of roadLines) {
      l.push({ x: a + 4.6, z: b + 4.6 }, { x: a - 4.6, z: b - 4.6 });
    }
    return l;
  }, []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    sidewalks.forEach((b, i) => {
      m.compose(new THREE.Vector3(b.x, 0.15, b.z), q, new THREE.Vector3(BLOCK, 0.3, BLOCK));
      walkRef.current!.setMatrixAt(i, m);
    });
    walkRef.current!.instanceMatrix.needsUpdate = true;

    const up = new THREE.Vector3(0, 1, 0);
    dashes.forEach((d, i) => {
      m.compose(new THREE.Vector3(d.x, 0.02, d.z), new THREE.Quaternion().setFromAxisAngle(up, d.rot), new THREE.Vector3(0.25, 0.02, 2));
      dashRef.current!.setMatrixAt(i, m);
    });
    dashRef.current!.instanceMatrix.needsUpdate = true;

    lamps.forEach((l, i) => {
      m.compose(new THREE.Vector3(l.x, 2.5, l.z), q, new THREE.Vector3(1, 1, 1));
      poleRef.current!.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(l.x, 5.1, l.z), q, new THREE.Vector3(1, 1, 1));
      bulbRef.current!.setMatrixAt(i, m);
    });
    poleRef.current!.instanceMatrix.needsUpdate = true;
    bulbRef.current!.instanceMatrix.needsUpdate = true;
  }, [sidewalks, dashes, lamps]);

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
        <planeGeometry args={[600, 600]} />
        <meshStandardMaterial color="#1a1424" roughness={0.9} />
      </mesh>
      {/* water */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, WATER_Z + 150]}>
        <planeGeometry args={[900, 300]} />
        <meshStandardMaterial color="#123247" metalness={0.6} roughness={0.25} emissive="#0b1d33" />
      </mesh>
      <instancedMesh ref={walkRef} args={[undefined, undefined, sidewalks.length]} frustumCulled={false}>
        <boxGeometry />
        <meshStandardMaterial color="#2c2439" roughness={0.85} />
      </instancedMesh>
      {parks.map((p) => (
        <mesh key={`${p.i},${p.j}`} position={[p.x, 0.32, p.z]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[BLOCK - 1.5, BLOCK - 1.5]} />
          <meshStandardMaterial color="#1d3b2c" roughness={1} />
        </mesh>
      ))}
      {/* plaza */}
      <mesh position={[0, 0.03, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[7, 7.6, 48]} />
        <meshBasicMaterial color="#ff3ea5" toneMapped={false} />
      </mesh>
      <instancedMesh ref={dashRef} args={[undefined, undefined, dashes.length]} frustumCulled={false}>
        <boxGeometry />
        <meshBasicMaterial color="#d9a441" />
      </instancedMesh>
      <instancedMesh ref={poleRef} args={[undefined, undefined, lamps.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.12, 0.15, 5, 6]} />
        <meshStandardMaterial color="#3a3350" />
      </instancedMesh>
      <instancedMesh ref={bulbRef} args={[undefined, undefined, lamps.length]} frustumCulled={false}>
        <sphereGeometry args={[0.35, 8, 6]} />
        <meshBasicMaterial color="#ffd38a" toneMapped={false} />
      </instancedMesh>
    </>
  );
}

function Palms() {
  const spots = useMemo(() => {
    const r = rng(42);
    const s: { x: number; z: number; h: number }[] = [];
    for (const [x, z] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) s.push({ x, z, h: 6 });
    for (const b of blocks.filter((b) => b.kind === "park")) {
      for (let k = 0; k < 6; k++) s.push({ x: b.x + (r() - 0.5) * 16, z: b.z + (r() - 0.5) * 16, h: 4.5 + r() * 3 });
    }
    // waterfront row
    for (let x = -110; x <= 110; x += 14) s.push({ x, z: WATER_Z - 4, h: 5 + r() * 2 });
    return s;
  }, []);
  return (
    <>
      {spots.map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]}>
          <mesh position={[0, p.h / 2, 0]} rotation-z={0.06}>
            <cylinderGeometry args={[0.18, 0.28, p.h, 6]} />
            <meshStandardMaterial color="#5b3a2a" />
          </mesh>
          {[0, 1, 2, 3, 4].map((k) => (
            <mesh key={k} position={[0, p.h, 0]} rotation={[0.9, (k / 5) * Math.PI * 2, 0]}>
              <coneGeometry args={[0.5, 3.4, 4]} />
              <meshStandardMaterial color="#1f7a4a" emissive="#0b3322" />
            </mesh>
          ))}
        </group>
      ))}
    </>
  );
}

/* ───────────────────────────── landmarks */

function Flyer() {
  const wheel = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (wheel.current) wheel.current.rotation.z += dt * 0.12;
  });
  const b = blocks.find((b) => b.kind === "flyer")!;
  const R = 13;
  return (
    <group position={[b.x, 0, b.z]} rotation-y={Math.PI / 5}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 5, 8, 0]} rotation-z={-s * 0.32}>
          <boxGeometry args={[0.8, 17, 0.8]} />
          <meshStandardMaterial color="#c9c3d9" />
        </mesh>
      ))}
      <group ref={wheel} position={[0, 17, 0]}>
        <mesh>
          <torusGeometry args={[R, 0.25, 8, 64]} />
          <meshBasicMaterial color="#22e4d4" toneMapped={false} />
        </mesh>
        {Array.from({ length: 12 }, (_, k) => {
          const a = (k / 12) * Math.PI * 2;
          return (
            <group key={k}>
              <mesh rotation-z={a}>
                <boxGeometry args={[0.12, R * 2, 0.12]} />
                <meshStandardMaterial color="#8d86a6" />
              </mesh>
              <mesh position={[Math.cos(a) * R, Math.sin(a) * R, 0]}>
                <sphereGeometry args={[0.9, 10, 8]} />
                <meshBasicMaterial color={k % 2 ? "#ff3ea5" : "#ffb627"} toneMapped={false} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

function SkyDeck() {
  const b = blocks.find((b) => b.kind === "towers")!;
  return (
    <group position={[b.x, 46.8, b.z]}>
      <mesh>
        <boxGeometry args={[34, 1.4, 7]} />
        <meshStandardMaterial color="#3d3566" />
      </mesh>
      <mesh position={[0, -0.75, 0]}>
        <boxGeometry args={[34.2, 0.15, 7.2]} />
        <meshBasicMaterial color="#a78bfa" toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ───────────────────────────── markers */

function Beam({ m, onEnter }: { m: Marker; onEnter: (id: MarkerId) => void }) {
  const gem = useRef<THREE.Mesh>(null);
  const beam = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { color: { value: new THREE.Color(m.color) }, t: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform vec3 color; uniform float t; varying vec2 vUv;
          void main() {
            float a = (1.0 - vUv.y) * (0.55 + 0.25 * sin(t * 3.0 + vUv.y * 8.0));
            gl_FragColor = vec4(color * a, a);
          }`,
      }),
    [m.color],
  );
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (beam.current) (beam.current.material as THREE.ShaderMaterial).uniforms.t.value = t;
    if (gem.current) {
      gem.current.rotation.y = t * 1.5;
      gem.current.position.y = 8 + Math.sin(t * 2 + m.x) * 0.5;
    }
  });
  return (
    <group position={[m.x, 0, m.z]}>
      <mesh
        ref={beam}
        material={mat}
        position={[0, 3.5, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onEnter(m.id);
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <cylinderGeometry args={[3, 3, 7, 32, 1, true]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.06, 0]}>
        <ringGeometry args={[3, 3.5, 40]} />
        <meshBasicMaterial color={m.color} toneMapped={false} />
      </mesh>
      <mesh ref={gem} position={[0, 8, 0]}>
        <octahedronGeometry args={[1]} />
        <meshBasicMaterial color={m.color} toneMapped={false} />
      </mesh>
      <Html position={[0, 11, 0]} center distanceFactor={95} zIndexRange={[10, 0]}>
        <button
          onClick={() => onEnter(m.id)}
          className="display whitespace-nowrap px-3 py-1 text-[22px] text-night border-2 border-black shadow-[3px_3px_0_#000] cursor-pointer"
          style={{ background: m.color }}
        >
          {m.label}
        </button>
      </Html>
    </group>
  );
}

/* ───────────────────────────── car + camera */

const ACCEL = 30;
const MAX_FWD = 38;
const MAX_REV = 12;
const DRAG = 1.4;
const BRAKE = 55;
const TURN = 2.3;
const CAR_R = 1.6;

function Car() {
  const group = useRef<THREE.Group>(null);
  const wheels = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const camPos = useRef(new THREE.Vector3(120, 70, 120));
  const look = useRef(new THREE.Vector3());

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const c = world.car;
    const inp = world.input;

    if (world.driving) {
      const throttle = (inp.up ? 1 : 0) - (inp.down ? 1 : 0);
      const steer = (inp.left ? 1 : 0) - (inp.right ? 1 : 0);
      if (inp.brake) c.speed -= Math.sign(c.speed) * Math.min(Math.abs(c.speed), BRAKE * dt);
      else if (throttle !== 0) {
        // braking when pressing against current motion feels better
        const opposing = Math.sign(throttle) !== Math.sign(c.speed) && Math.abs(c.speed) > 0.5;
        c.speed += throttle * (opposing ? BRAKE * 0.7 : ACCEL) * dt;
      } else c.speed *= 1 - DRAG * dt;
      c.speed = THREE.MathUtils.clamp(c.speed, -MAX_REV, MAX_FWD);
      if (Math.abs(c.speed) < 0.05 && throttle === 0) c.speed = 0;

      const grip = THREE.MathUtils.clamp(c.speed / 8, -1, 1);
      c.heading += steer * TURN * grip * dt;

      const nx = c.x + Math.sin(c.heading) * c.speed * dt;
      const nz = c.z + Math.cos(c.heading) * c.speed * dt;
      const lim = BOUNDS;
      const zMax = WATER_Z - 6;
      const ok = (x: number, z: number) => !hitsBlock(x, z, CAR_R) && Math.abs(x) < lim && z > -lim && z < zMax;
      if (ok(nx, nz)) {
        c.x = nx;
        c.z = nz;
      } else if (ok(nx, c.z)) {
        c.x = nx;
        c.speed *= 0.92;
      } else if (ok(c.x, nz)) {
        c.z = nz;
        c.speed *= 0.92;
      } else {
        c.speed *= -0.3;
      }

      // nearest marker
      let near: MarkerId | null = null;
      for (const m of markers) {
        if (Math.hypot(m.x - c.x, m.z - c.z) < MARKER_RADIUS) near = m.id;
      }
      setNearby(near);
    } else {
      setNearby(null);
    }

    if (group.current) {
      group.current.position.set(c.x, 0, c.z);
      group.current.rotation.y = c.heading;
    }
    if (wheels.current) {
      wheels.current.children.forEach((w) => (w.rotation.x += (c.speed * dt) / 0.45));
    }

    // camera
    const t = state.clock.elapsedTime;
    if (world.driving) {
      const fx = Math.sin(c.heading);
      const fz = Math.cos(c.heading);
      camPos.current.lerp(new THREE.Vector3(c.x - fx * 13, 6.5, c.z - fz * 13), 1 - Math.exp(-4 * dt));
      look.current.lerp(new THREE.Vector3(c.x + fx * 6, 1.5, c.z + fz * 6), 1 - Math.exp(-6 * dt));
    } else {
      const a = t * 0.05 + 0.8;
      camPos.current.lerp(new THREE.Vector3(Math.cos(a) * 125, 62, Math.sin(a) * 125), 1 - Math.exp(-1.2 * dt));
      look.current.lerp(new THREE.Vector3(0, 6, 0), 1 - Math.exp(-2 * dt));
    }
    camera.position.copy(camPos.current);
    camera.lookAt(look.current);
  });

  return (
    <group ref={group}>
      {/* body */}
      <mesh position={[0, 0.75, 0]}>
        <boxGeometry args={[2.1, 0.7, 4.3]} />
        <meshStandardMaterial color="#ff3ea5" emissive="#6a1040" metalness={0.4} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.35, -0.25]}>
        <boxGeometry args={[1.8, 0.6, 2.1]} />
        <meshStandardMaterial color="#1a1030" metalness={0.8} roughness={0.15} />
      </mesh>
      {/* stripe */}
      <mesh position={[0, 1.11, 0]}>
        <boxGeometry args={[0.5, 0.02, 4.32]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {/* lights */}
      {[-0.7, 0.7].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.8, 2.16]}>
            <boxGeometry args={[0.5, 0.18, 0.05]} />
            <meshBasicMaterial color="#fff6d0" toneMapped={false} />
          </mesh>
          <mesh position={[x, 0.8, -2.16]}>
            <boxGeometry args={[0.5, 0.18, 0.05]} />
            <meshBasicMaterial color="#ff2040" toneMapped={false} />
          </mesh>
        </group>
      ))}
      <spotLight position={[0, 1, 2.2]} angle={0.55} penumbra={0.6} distance={40} intensity={60} color="#fff2c4" target-position={[0, 0, 14]} />
      {/* wheels */}
      <group ref={wheels}>
        {[[-1.05, 1.35], [1.05, 1.35], [-1.05, -1.35], [1.05, -1.35]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.45, z]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.45, 0.45, 0.35, 12]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        ))}
      </group>
      {/* neon underglow */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.04, 0]}>
        <planeGeometry args={[2.8, 5]} />
        <meshBasicMaterial color="#22e4d4" transparent opacity={0.35} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Spotlight targets need to be in the scene graph; fix up after mount. */
function SpotTargetFix() {
  const { scene } = useThree();
  useLayoutEffect(() => {
    scene.traverse((o) => {
      if (o instanceof THREE.SpotLight && o.parent && o.target.parent !== o.parent) o.parent.add(o.target);
    });
  }, [scene]);
  return null;
}

/* ───────────────────────────── root */

export default function CityScene({ onEnter, active }: { onEnter: (id: MarkerId) => void; active: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.6]}
      camera={{ fov: 55, near: 0.5, far: 1200, position: [120, 70, 120] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      fallback={<div className="absolute inset-0 bg-gradient-to-b from-[#ff7a3d] via-[#ff3ea5] to-[#2a1240]" />}
    >
      <color attach="background" args={["#1a0b2e"]} />
      <fog attach="fog" args={[FOG, FOG_NEAR, FOG_FAR]} />
      <hemisphereLight args={["#ff9ad5", "#1a1030", 1.1]} />
      <directionalLight position={[-40, 60, -120]} intensity={1.4} color="#ffb38a" />
      <Sky />
      <Sun />
      <Ground />
      <Buildings />
      <Palms />
      <Flyer />
      <SkyDeck />
      {markers.map((m) => (
        <Beam key={m.id} m={m} onEnter={onEnter} />
      ))}
      <Car />
      <SpotTargetFix />
    </Canvas>
  );
}
