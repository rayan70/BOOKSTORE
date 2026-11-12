"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import type { Book } from "@/lib/types";
import { makeBackTexture, makeCoverTexture, makePagesTexture, makeSpineTexture } from "./bookTextures";

/** Rotation request from the buttons / keyboard (id makes repeated requests distinct). */
export type ViewRequest = { y: number; id: number };

type Props = {
  book: Book;
  request: ViewRequest;
  reducedMotion: boolean;
  onReady?: () => void;
  /** Reports the current face so the buttons can show which one is active. */
  onFaceChange?: (face: "front" | "spine" | "back") => void;
};

const SIZE: [number, number, number] = [1.5, 2.05, 0.34];

function useFrontTexture(book: Book) {
  const generated = useMemo(() => makeCoverTexture(book), [book]);
  const [photo, setPhoto] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    if (!book.coverImage) return;
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(
      book.coverImage,
      (tex) => {
        if (cancelled) return tex.dispose();
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        setPhoto(tex);
      },
      undefined,
      () => {
        /* photo blocked or missing: keep the generated cover */
      },
    );
    return () => {
      cancelled = true;
    };
  }, [book.coverImage]);

  useEffect(() => () => generated.dispose(), [generated]);
  useEffect(() => () => photo?.dispose(), [photo]);
  return photo ?? generated;
}

function BookMesh({ book, request, reducedMotion, onFaceChange }: Omit<Props, "onReady">) {
  const group = useRef<THREE.Group>(null);
  const front = useFrontTexture(book);
  const back = useMemo(() => makeBackTexture(book), [book]);
  const spine = useMemo(() => makeSpineTexture(book), [book]);
  const pages = useMemo(() => makePagesTexture(), []);
  useEffect(() => () => [back, spine, pages].forEach((t) => t.dispose()), [back, spine, pages]);

  const { gl } = useThree();

  // Rotation state: target is set by drag or buttons; the mesh eases toward it.
  const target = useRef({ x: -0.08, y: -0.45 });
  const velocity = useRef(0);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const lastInteraction = useRef(0);
  const lastFace = useRef<"front" | "spine" | "back">("front");

  useEffect(() => {
    if (request.id === 0) return;
    // Turn the shortest way to the requested face (no multiple spins).
    const turns = Math.round((target.current.y - request.y) / (2 * Math.PI));
    target.current.y = request.y + turns * 2 * Math.PI;
    target.current.x = -0.08;
    velocity.current = 0;
    lastInteraction.current = performance.now();
  }, [request]);

  // Pointer drag on the canvas: works with mouse, pen and touch (horizontal swipes only on touch).
  useEffect(() => {
    const el = gl.domElement;
    const down = (e: PointerEvent) => {
      drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
      el.setPointerCapture(e.pointerId);
      velocity.current = 0;
    };
    const move = (e: PointerEvent) => {
      if (!drag.current || drag.current.id !== e.pointerId) return;
      const dx = e.clientX - drag.current.x;
      const dy = e.clientY - drag.current.y;
      drag.current.x = e.clientX;
      drag.current.y = e.clientY;
      target.current.y += dx * 0.012;
      target.current.x = THREE.MathUtils.clamp(target.current.x + dy * 0.006, -0.5, 0.5);
      velocity.current = dx * 0.012;
      lastInteraction.current = performance.now();
    };
    const up = (e: PointerEvent) => {
      if (drag.current?.id === e.pointerId) drag.current = null;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [gl]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    // Inertia after a flick
    if (!drag.current && Math.abs(velocity.current) > 0.0005) {
      target.current.y += velocity.current;
      velocity.current *= Math.pow(0.9, delta * 60);
    }
    // Gentle idle sway when nobody touched it for a while
    const idle = !reducedMotion && !drag.current && performance.now() - lastInteraction.current > 4000;
    const sway = idle ? Math.sin(state.clock.elapsedTime * 0.6) * 0.0025 : 0;
    target.current.y += sway;

    const k = reducedMotion ? 1 : 1 - Math.exp(-delta * 7);
    g.rotation.y += (target.current.y - g.rotation.y) * k;
    g.rotation.x += (target.current.x - g.rotation.x) * k;

    // Which face looks at the camera?
    const a = ((g.rotation.y % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const face = a > Math.PI * 0.75 && a < Math.PI * 1.25 ? "back" : a > Math.PI * 0.25 && a < Math.PI * 0.75 ? "spine" : "front";
    if (face !== lastFace.current) {
      lastFace.current = face;
      onFaceChange?.(face);
    }
  });

  // BoxGeometry face order: +x (page edge), -x (spine), +y, -y (page edges), +z (front), -z (back)
  return (
    <group ref={group} rotation={[-0.08, -0.45, 0]}>
      <mesh castShadow>
        <boxGeometry args={SIZE} />
        <meshStandardMaterial attach="material-0" map={pages} roughness={0.9} />
        <meshStandardMaterial attach="material-1" map={spine} roughness={0.55} />
        <meshStandardMaterial attach="material-2" map={pages} roughness={0.9} />
        <meshStandardMaterial attach="material-3" map={pages} roughness={0.9} />
        <meshStandardMaterial attach="material-4" map={front} roughness={0.42} />
        <meshStandardMaterial attach="material-5" map={back} roughness={0.5} />
      </mesh>
    </group>
  );
}

export default function BookViewerScene({ book, request, reducedMotion, onReady, onFaceChange }: Props) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);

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
        frameloop={onScreen ? "always" : "never"}
        camera={{ position: [0, 0.15, 5.2], fov: 32 }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        onCreated={() => onReady?.()}
        // Vertical swipes keep scrolling the page on phones; horizontal swipes turn the book.
        style={{ touchAction: "pan-y" }}
        className="cursor-grab active:cursor-grabbing"
      >
        <hemisphereLight args={["#fff7ed", "#c7b8a3", 1.35]} />
        <directionalLight position={[3, 4, 5]} intensity={2.3} />
        <directionalLight position={[-4, 1, 2]} intensity={0.7} color="#ffd8b0" />
        <directionalLight position={[0, 2, -5]} intensity={0.8} />
        <BookMesh book={book} request={request} reducedMotion={reducedMotion} onFaceChange={onFaceChange} />
        <ContactShadows position={[0, -1.2, 0]} opacity={0.32} scale={6} blur={2.4} far={2.5} />
      </Canvas>
    </div>
  );
}
