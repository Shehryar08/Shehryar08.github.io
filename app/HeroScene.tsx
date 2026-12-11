"use client";

import { Text } from "@react-three/drei";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import * as THREE from "three";

function OrbitAssembly({ reducedMotion }: { reducedMotion: boolean }) {
  const root = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    if (!root.current || !inner.current) return;

    pointer.current.x = state.pointer.x;
    pointer.current.y = state.pointer.y;

    const speed = reducedMotion ? 0 : 1;
    root.current.rotation.y += delta * 0.075 * speed;
    inner.current.rotation.x += delta * 0.045 * speed;
    inner.current.rotation.z -= delta * 0.035 * speed;

    root.current.rotation.x = THREE.MathUtils.damp(
      root.current.rotation.x,
      pointer.current.y * 0.11,
      2.2,
      delta,
    );
    root.current.rotation.z = THREE.MathUtils.damp(
      root.current.rotation.z,
      -pointer.current.x * 0.07,
      2.2,
      delta,
    );
    state.camera.position.x = THREE.MathUtils.damp(
      state.camera.position.x,
      pointer.current.x * 0.18,
      2,
      delta,
    );
    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y,
      -pointer.current.y * 0.12,
      2,
      delta,
    );
    state.camera.lookAt(0, 0, 0);
  });

  const mint = "#72d3bc";
  const ivory = "#d8d2c5";
  const darkMetal = "#26332f";

  return (
    <group ref={root}>
      <group ref={inner}>
        <mesh rotation={[0.42, 0.2, 0.18]}>
          <torusGeometry args={[1.42, 0.025, 12, 160]} />
          <meshStandardMaterial
            color={mint}
            emissive={mint}
            emissiveIntensity={0.75}
            metalness={0.8}
            roughness={0.22}
          />
        </mesh>

        <mesh rotation={[1.12, -0.5, 0.68]}>
          <torusGeometry args={[1.18, 0.018, 10, 144]} />
          <meshStandardMaterial
            color={ivory}
            metalness={0.85}
            roughness={0.28}
          />
        </mesh>

        <mesh rotation={[0.2, 1.05, -0.35]}>
          <torusGeometry args={[0.94, 0.014, 10, 128]} />
          <meshStandardMaterial
            color={mint}
            emissive={mint}
            emissiveIntensity={0.3}
            metalness={0.7}
            roughness={0.3}
          />
        </mesh>

        <mesh>
          <icosahedronGeometry args={[0.47, 1]} />
          <meshPhysicalMaterial
            color={darkMetal}
            metalness={0.72}
            roughness={0.2}
            clearcoat={1}
            clearcoatRoughness={0.12}
          />
        </mesh>

        <mesh scale={0.78}>
          <icosahedronGeometry args={[0.47, 1]} />
          <meshStandardMaterial
            color="#0d1714"
            metalness={0.5}
            roughness={0.24}
            wireframe
          />
        </mesh>

        {[
          [1.42, 0.2, 0.4],
          [-1.32, 0.72, -0.2],
          [0.2, -1.42, 0.35],
          [-0.55, -0.82, 1.05],
          [0.65, 1.08, -0.82],
          [-1.05, -0.35, -0.78],
        ].map((position, index) => (
          <mesh key={index} position={position as [number, number, number]}>
            <sphereGeometry
              args={[index % 2 === 0 ? 0.065 : 0.045, 20, 20]}
            />
            <meshStandardMaterial
              color={mint}
              emissive={mint}
              emissiveIntensity={1.6}
              metalness={0.4}
              roughness={0.18}
            />
          </mesh>
        ))}

        <mesh position={[0, -1.8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.7, 0.008, 6, 160]} />
          <meshBasicMaterial color={mint} transparent opacity={0.28} />
        </mesh>
      </group>
    </group>
  );
}

const CARD_MESSAGES = [
  {
    eyebrow: "MIAN SHEHRYAR HASSAN",
    headline: "BUILD WITH\nINTENTION",
    detail: "Computer Science · UniTrento",
  },
  {
    eyebrow: "SOFTWARE QUALITY",
    headline: "MAKE IT\nDEPENDABLE",
    detail: "Test · Verify · Improve",
  },
  {
    eyebrow: "SYSTEMS THINKING",
    headline: "SEE HOW\nTHINGS CONNECT",
    detail: "Software · Networks · Systems",
  },
  {
    eyebrow: "CURRENTLY LEARNING",
    headline: "ALWAYS IN\nPROGRESS",
    detail: "Algorithms · Data Structures",
  },
];

function ElasticIdentityCard({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const anchor = useMemo(() => new THREE.Vector3(0.82, -0.48, 0.72), []);
  const card = useRef<THREE.Group>(null);
  const elastic = useRef<THREE.Mesh>(null);
  const velocity = useRef(new THREE.Vector3());
  const dragTarget = useRef(new THREE.Vector3());
  const dragging = useRef(false);
  const lastDragX = useRef(0);
  const [messageIndex, setMessageIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const message = CARD_MESSAGES[messageIndex];

  useFrame((state, delta) => {
    if (!card.current) return;

    const dt = Math.min(delta, 0.035);
    const position = card.current.position;

    if (!dragging.current && !reducedMotion) {
      const idleX = Math.sin(state.clock.elapsedTime * 1.05) * 0.035;
      const idleY = Math.sin(state.clock.elapsedTime * 1.45) * 0.025;
      dragTarget.current.set(anchor.x + idleX, anchor.y + idleY, anchor.z);
    }

    const stiffness = dragging.current ? 34 : 15;
    const damping = dragging.current ? 7.5 : 5.2;

    velocity.current.x +=
      (dragTarget.current.x - position.x) * stiffness * dt;
    velocity.current.y +=
      (dragTarget.current.y - position.y) * stiffness * dt;
    velocity.current.z +=
      (dragTarget.current.z - position.z) * stiffness * dt;

    velocity.current.multiplyScalar(Math.exp(-damping * dt));
    position.addScaledVector(velocity.current, dt);

    const pullX = position.x - anchor.x;
    const pullY = position.y - anchor.y;

    card.current.rotation.z = THREE.MathUtils.damp(
      card.current.rotation.z,
      THREE.MathUtils.clamp(-pullX * 0.9, -0.65, 0.65),
      7,
      dt,
    );
    card.current.rotation.x = THREE.MathUtils.damp(
      card.current.rotation.x,
      THREE.MathUtils.clamp(pullY * 0.45, -0.38, 0.38),
      6,
      dt,
    );
    card.current.rotation.y = THREE.MathUtils.damp(
      card.current.rotation.y,
      THREE.MathUtils.clamp(pullX * 0.65, -0.5, 0.5),
      6,
      dt,
    );

    // Stretch the elastic ribbon between the fixed anchor and moving card.
    if (elastic.current) {
      const start = new THREE.Vector3(anchor.x, anchor.y + 0.08, anchor.z);
      const end = new THREE.Vector3(position.x, position.y + 0.22, position.z);
      const direction = end.clone().sub(start);
      const length = direction.length();

      elastic.current.position.copy(start).add(end).multiplyScalar(0.5);
      elastic.current.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.normalize(),
      );
      elastic.current.scale.set(1, Math.max(length, 0.01), 1);
    }
  });

  const beginDrag = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    dragging.current = true;
    setIsDragging(true);
    lastDragX.current = event.point.x;
    dragTarget.current.set(
      THREE.MathUtils.clamp(event.point.x, -1.35, 1.35),
      THREE.MathUtils.clamp(event.point.y, -1.25, 0.95),
      0.78,
    );
    (event.target as unknown as { setPointerCapture?: (id: number) => void })
      .setPointerCapture?.(event.pointerId);
  };

  const moveDrag = (event: ThreeEvent<PointerEvent>) => {
    if (!dragging.current) return;
    event.stopPropagation();

    const nextX = THREE.MathUtils.clamp(event.point.x, -1.35, 1.35);
    const nextY = THREE.MathUtils.clamp(event.point.y, -1.25, 0.95);

    dragTarget.current.set(nextX, nextY, 0.78);

    // Pulling left or right reveals a different holographic identity layer.
    const deltaX = nextX - lastDragX.current;
    if (Math.abs(deltaX) > 0.22) {
      setMessageIndex((current) =>
        (current + (deltaX > 0 ? 1 : CARD_MESSAGES.length - 1)) %
        CARD_MESSAGES.length,
      );
      lastDragX.current = nextX;
    }
  };

  const endDrag = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    dragging.current = false;
    setIsDragging(false);
    (event.target as unknown as { releasePointerCapture?: (id: number) => void })
      .releasePointerCapture?.(event.pointerId);
  };

  const cycleMessage = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setMessageIndex((current) => (current + 1) % CARD_MESSAGES.length);
  };

  return (
    <group>
      {/* Fixed eyelet */}
      <mesh position={[anchor.x, anchor.y + 0.08, anchor.z]}>
        <torusGeometry args={[0.055, 0.009, 10, 32]} />
        <meshStandardMaterial color="#dce8e2" metalness={1} roughness={0.16} />
      </mesh>

      {/* Elastic ribbon: stretches and recoils as the card is pulled */}
      <mesh ref={elastic} position={[anchor.x, anchor.y, anchor.z]}>
        <cylinderGeometry args={[0.009, 0.009, 1, 10]} />
        <meshStandardMaterial
          color="#9bdccc"
          metalness={0.55}
          roughness={0.28}
          emissive="#245b4b"
          emissiveIntensity={0.3}
        />
      </mesh>

      <group ref={card} position={[anchor.x, anchor.y, anchor.z]}>
        {/* Card shadow / dark edge */}
        <mesh position={[0, 0, -0.025]}>
          <boxGeometry args={[0.78, 0.51, 0.055]} />
          <meshStandardMaterial color="#07130f" metalness={0.35} roughness={0.35} />
        </mesh>

        {/* Main glass card */}
        <mesh
          onPointerDown={beginDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClick={cycleMessage}
        >
          <boxGeometry args={[0.76, 0.49, 0.045]} />
          <meshPhysicalMaterial
            color="#16382d"
            metalness={0.38}
            roughness={0.17}
            clearcoat={1}
            clearcoatRoughness={0.08}
            iridescence={1}
            iridescenceIOR={1.32}
            iridescenceThicknessRange={[120, 650]}
          />
        </mesh>

        {/* Holographic sheen panel */}
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[0.72, 0.45]} />
          <meshBasicMaterial
            color="#8cebd1"
            transparent
            opacity={isDragging ? 0.19 : 0.09}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Fine border */}
        <mesh position={[0, 0, 0.027]}>
          <ringGeometry args={[0.345, 0.355, 4]} />
          <meshBasicMaterial color="#a6e9d4" transparent opacity={0.75} />
        </mesh>

        {/* Card typography */}
        <Text
          position={[0, 0.145, 0.032]}
          fontSize={0.043}
          letterSpacing={0.12}
          color="#a9e8d2"
          anchorX="center"
          anchorY="middle"
        >
          {message.eyebrow}
        </Text>

        <Text
          position={[0, 0.005, 0.033]}
          fontSize={0.075}
          lineHeight={1.12}
          textAlign="center"
          anchorX="center"
          anchorY="middle"
          color="#f0fff8"
        >
          {message.headline}
        </Text>

        <Text
          position={[0, -0.175, 0.033]}
          fontSize={0.031}
          color="#b9d8ca"
          anchorX="center"
          anchorY="middle"
        >
          {message.detail}
        </Text>

        {/* Tiny holographic corner marks */}
        {[
          [-0.32, 0.19],
          [0.32, 0.19],
          [-0.32, -0.19],
          [0.32, -0.19],
        ].map(([x, y], index) => (
          <mesh key={index} position={[x, y, 0.035]}>
            <circleGeometry args={[0.012, 16]} />
            <meshBasicMaterial color={index % 2 ? "#b6a8ff" : "#7ff0d0"} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return true;
}

export default function HeroScene() {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const [isVisible, setIsVisible] = useState(false);
  const sceneRef = useRef<HTMLDivElement>(null);
  const mobile = typeof window !== "undefined" && window.matchMedia("(max-width: 860px), (pointer: coarse)").matches;

  useEffect(() => {
    const element = sceneRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: "140px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={sceneRef}
      className="hero-scene"
      aria-label="Interactive 3D orbital composition with a draggable holographic identity card"
    >
      <div className="hero-scene-glow" aria-hidden="true" />

      <Canvas
        frameloop={isVisible ? (mobile ? "demand" : "always") : "never"}
        dpr={mobile ? 1 : [1, 1.35]}
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
        fallback={<div className="hero-scene-fallback">SYSTEMS / IN MOTION</div>}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.85} />
          <directionalLight position={[3, 4, 5]} intensity={2.5} color="#e5fff7" />
          <pointLight position={[-3, -1, 2]} intensity={18} color="#4ed7b5" distance={7} />
          <pointLight position={[2, 2, -2]} intensity={9} color="#c3e9dc" distance={7} />

          <OrbitAssembly reducedMotion={reducedMotion} />
          <ElasticIdentityCard reducedMotion={reducedMotion} />
        </Suspense>
      </Canvas>

      <span className="scene-crosshair" aria-hidden="true">+</span>
    </div>
  );
}
