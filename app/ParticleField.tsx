"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function subscribeToTheme(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function getThemeSnapshot(): "light" | "dark" {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getServerThemeSnapshot(): "light" | "dark" {
  return "light";
}

function ParticleCloud({ theme }: { theme: "light" | "dark" }) {
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const reducedMotion = useRef(false);
  const pointer = useRef({ x: 0, y: 0, scroll: 0 });
  const target = useRef({ x: 0, y: 0, scroll: 0 });
  const color = useMemo(
    () => new THREE.Color(theme === "dark" ? "#83d8ba" : "#668c78"),
    [theme],
  );

  const geometry = useMemo(() => {
    const mobile = typeof window !== "undefined" && window.matchMedia("(max-width: 860px), (pointer: coarse)").matches;
    const count = mobile ? 220 : 1450;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    let seed = 731;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (random() - 0.5) * 34;
      positions[i * 3 + 1] = (random() - 0.5) * 21;
      positions[i * 3 + 2] = (random() - 0.5) * 19;
      sizes[i] = 0.65 + random() * 1.9;
      phases[i] = random() * Math.PI * 2;
    }

    const result = new THREE.BufferGeometry();
    result.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    result.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    result.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    return result;
  }, []);

  useEffect(() => {
    if (material.current) material.current.uniforms.uColor.value.copy(color);
  }, [color]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => { reducedMotion.current = motionQuery.matches; };
    const updatePointer = (event: PointerEvent) => {
      target.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      target.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    const updateScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      target.current.scroll = window.scrollY / max;
    };

    updateMotion();
    updateScroll();
    motionQuery.addEventListener("change", updateMotion);
    window.addEventListener("pointermove", updatePointer, { passive: true });
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => {
      motionQuery.removeEventListener("change", updateMotion);
      window.removeEventListener("pointermove", updatePointer);
      window.removeEventListener("scroll", updateScroll);
    };
  }, []);

  useFrame((state, delta) => {
    if (!group.current || !material.current) return;
    if (reducedMotion.current) {
      group.current.rotation.set(0, 0, 0);
      group.current.position.set(0, 0, 0);
      material.current.uniforms.uTime.value = 0;
      return;
    }

    pointer.current.x = THREE.MathUtils.damp(pointer.current.x, target.current.x, 1.35, delta);
    pointer.current.y = THREE.MathUtils.damp(pointer.current.y, target.current.y, 1.35, delta);
    pointer.current.scroll = THREE.MathUtils.damp(pointer.current.scroll, target.current.scroll, 0.9, delta);
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, pointer.current.x * 0.07, 1, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -pointer.current.y * 0.04 + pointer.current.scroll * 0.07, 1, delta);
    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, pointer.current.scroll * 0.62, 0.9, delta);
    material.current.uniforms.uTime.value = state.clock.elapsedTime;
    material.current.uniforms.uPointer.value.set(pointer.current.x, pointer.current.y);
  });

  return (
    <group ref={group}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={material}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={{
            uTime: { value: 0 },
            uColor: { value: color.clone() },
            uPointer: { value: new THREE.Vector2() },
          }}
          vertexShader={`
            attribute float aSize;
            attribute float aPhase;
            uniform float uTime;
            uniform vec2 uPointer;
            varying float vAlpha;
            void main() {
              vec3 p = position;
              float drift = sin(uTime * 0.20 + aPhase) * 0.065;
              p.x += drift + uPointer.x * (0.08 + abs(position.z) * 0.005);
              p.y += cos(uTime * 0.17 + aPhase) * 0.045 - uPointer.y * (0.06 + abs(position.z) * 0.004);
              vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
              float twinkle = 0.52 + 0.48 * sin(uTime * (0.7 + aSize * 0.10) + aPhase);
              vAlpha = (0.16 + 0.52 * twinkle) * smoothstep(-13.0, 5.0, position.z);
              gl_PointSize = aSize * (32.0 / max(1.0, -mvPosition.z));
              gl_Position = projectionMatrix * mvPosition;
            }
          `}
          fragmentShader={`
            uniform vec3 uColor;
            varying float vAlpha;
            void main() {
              vec2 uv = gl_PointCoord - 0.5;
              float d = length(uv);
              float core = 1.0 - smoothstep(0.0, 0.19, d);
              float halo = (1.0 - smoothstep(0.08, 0.5, d)) * 0.30;
              float alpha = (core + halo) * vAlpha;
              if (alpha < 0.012) discard;
              gl_FragColor = vec4(uColor, alpha);
            }
          `}
        />
      </points>
    </group>
  );
}

export default function ParticleField() {
  const theme = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getServerThemeSnapshot);
  const [pageVisible, setPageVisible] = useState(true);
  const mobile = typeof window !== "undefined" && window.matchMedia("(max-width: 860px), (pointer: coarse)").matches;

  useEffect(() => {
    const updateVisibility = () => setPageVisible(document.visibilityState === "visible");
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  return (
    <div className={`particle-field particle-field-${theme}`} aria-hidden="true">
      <Canvas
        dpr={mobile ? 1 : [1, 1.35]}
        camera={{ position: [0, 0, 18], fov: 58, near: 0.1, far: 80 }}
        gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
        frameloop={mobile ? "demand" : pageVisible ? "always" : "never"}
      >
        <ParticleCloud theme={theme} />
      </Canvas>
    </div>
  );
}
