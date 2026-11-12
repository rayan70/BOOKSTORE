"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float } from "@react-three/drei";
import * as THREE from "three";
import { coverColors } from "@/lib/cover-style";
import { makeCoverTexture, makePagesTexture } from "./bookTextures";
import type { Book } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Meshes                                                               */
/* ------------------------------------------------------------------ */

type BookMeshProps = {
  book: Book;
  pages: THREE.Texture;
  position: [number, number, number];
  rotation?: [number, number, number];
  size?: [number, number, number];
};

/** Standing book facing the camera: textured front cover, page edges on 3 sides. */
function StandingBook({ book, pages, position, rotation = [0, 0, 0], size = [1.5, 2, 0.3] }: BookMeshProps) {
  const cover = useMemo(() => makeCoverTexture(book), [book]);
  useEffect(() => () => cover.dispose(), [cover]);
  const color = coverColors(book.subject).bg;

  // BoxGeometry face order: +x, -x, +y, -y, +z (front), -z (back)
  return (
    <mesh position={position} rotation={rotation} castShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial attach="material-0" map={pages} roughness={0.9} />
      <meshStandardMaterial attach="material-1" color={color} roughness={0.6} />
      <meshStandardMaterial attach="material-2" map={pages} roughness={0.9} />
      <meshStandardMaterial attach="material-3" map={pages} roughness={0.9} />
      <meshStandardMaterial attach="material-4" map={cover} roughness={0.45} />
      <meshStandardMaterial attach="material-5" color={color} roughness={0.6} />
    </mesh>
  );
}

/** Book lying flat: coloured top/bottom/spine, page edges elsewhere. */
function LyingBook({
  color,
  pages,
  position,
  rotation = [0, 0, 0],
  size = [2.6, 0.32, 1.9],
}: {
  color: string;
  pages: THREE.Texture;
  position: [number, number, number];
  rotation?: [number, number, number];
  size?: [number, number, number];
}) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial attach="material-0" map={pages} roughness={0.9} />
      <meshStandardMaterial attach="material-1" color={color} roughness={0.55} />
      <meshStandardMaterial attach="material-2" color={color} roughness={0.55} />
      <meshStandardMaterial attach="material-3" color={color} roughness={0.55} />
      <meshStandardMaterial attach="material-4" map={pages} roughness={0.9} />
      <meshStandardMaterial attach="material-5" map={pages} roughness={0.9} />
    </mesh>
  );
}

function Pencil({ position, rotation }: { position: [number, number, number]; rotation: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.07, 2.2, 6]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.5} />
      </mesh>
      <mesh position={[1.22, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.07, 0.24, 6]} />
        <meshStandardMaterial color="#f5deb3" roughness={0.8} />
      </mesh>
      <mesh position={[1.3, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.025, 0.08, 6]} />
        <meshStandardMaterial color="#14213d" />
      </mesh>
      <mesh position={[-1.15, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.072, 0.072, 0.12, 12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[-1.27, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.07, 0.14, 12]} />
        <meshStandardMaterial color="#fda4af" roughness={0.7} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Scene                                                                */
/* ------------------------------------------------------------------ */

function Composition({ books, animate }: { books: Book[]; animate: boolean }) {
  const group = useRef<THREE.Group>(null);
  const pages = useMemo(() => makePagesTexture(), []);
  useEffect(() => () => pages.dispose(), [pages]);

  // Gentle idle sway + follows the pointer a little. Skipped when motion is reduced.
  useFrame((state, delta) => {
    if (!animate || !group.current) return;
    const t = state.clock.elapsedTime;
    const targetY = state.pointer.x * 0.35 + Math.sin(t * 0.35) * 0.12;
    const targetX = -state.pointer.y * 0.12;
    const k = 1 - Math.exp(-delta * 3);
    group.current.rotation.y += (targetY - group.current.rotation.y) * k;
    group.current.rotation.x += (targetX - group.current.rotation.x) * k;
  });

  const floatProps = animate
    ? { speed: 1.6, rotationIntensity: 0.25, floatIntensity: 0.5 }
    : { speed: 0, rotationIntensity: 0, floatIntensity: 0 };

  return (
    <group ref={group} rotation={[0, -0.15, 0]} scale={1.08}>
      {/* base stack */}
      <LyingBook color="#c2410c" pages={pages} position={[0, -1.55, 0]} size={[3.6, 0.34, 2.3]} />
      <LyingBook color="#14213d" pages={pages} position={[0.1, -1.2, 0.05]} rotation={[0, 0.08, 0]} size={[3.2, 0.3, 2.1]} />

      {/* three standing books, one per level */}
      <Float {...floatProps} floatingRange={[0, 0.12]}>
        <StandingBook book={books[0]} pages={pages} position={[-1.35, -0.05, 0.1]} rotation={[0, 0.38, 0.06]} />
      </Float>
      <Float {...floatProps} speed={animate ? 1.3 : 0} floatingRange={[0, 0.16]}>
        <StandingBook book={books[1]} pages={pages} position={[0, 0.15, -0.15]} size={[1.6, 2.15, 0.32]} />
      </Float>
      <Float {...floatProps} speed={animate ? 1.9 : 0} floatingRange={[0, 0.12]}>
        <StandingBook book={books[2]} pages={pages} position={[1.35, -0.05, 0.1]} rotation={[0, -0.38, -0.06]} />
      </Float>

      <Pencil position={[0.2, -0.98, 1.05]} rotation={[0, 0.25, 0]} />

      {/* small decorative spheres */}
      <Float {...floatProps} speed={animate ? 2.2 : 0} floatingRange={[-0.1, 0.1]}>
        <mesh position={[1.9, 1.45, -0.6]}>
          <sphereGeometry args={[0.22, 32, 32]} />
          <meshStandardMaterial color="#f97316" roughness={0.35} />
        </mesh>
      </Float>
      <Float {...floatProps} speed={animate ? 1.7 : 0} floatingRange={[-0.1, 0.1]}>
        <mesh position={[-1.95, 1.25, -0.4]}>
          <sphereGeometry args={[0.14, 32, 32]} />
          <meshStandardMaterial color="#0e7490" roughness={0.35} />
        </mesh>
      </Float>
    </group>
  );
}

export default function HeroBooksScene({
  books,
  reducedMotion,
  onReady,
}: {
  books: Book[];
  reducedMotion: boolean;
  onReady?: () => void;
}) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);

  // Stop rendering when the hero is scrolled out of view (saves battery on phones).
  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrapper} className="size-full">
      <Canvas
        dpr={[1, 2]}
        frameloop={reducedMotion ? "demand" : onScreen ? "always" : "never"}
        camera={{ position: [0, -0.15, 8.4], fov: 34 }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        onCreated={() => onReady?.()}
        style={{ touchAction: "pan-y" }}
      >
        <hemisphereLight args={["#fff7ed", "#c7b8a3", 1.4]} />
        <directionalLight position={[4, 6, 5]} intensity={2.2} castShadow={false} />
        <directionalLight position={[-5, 2, 3]} intensity={0.6} color="#ffd8b0" />
        <Composition books={books} animate={!reducedMotion} />
        <ContactShadows position={[0, -1.9, 0]} opacity={0.35} scale={10} blur={2.6} far={3} frames={reducedMotion ? 1 : Infinity} />
      </Canvas>
    </div>
  );
}
