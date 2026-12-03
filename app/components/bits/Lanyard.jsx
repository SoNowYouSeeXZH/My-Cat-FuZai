/* eslint-disable react-hooks/immutability */
'use client';

import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, extend, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useTexture, Environment, Lightformer } from '@react-three/drei';
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
} from '@react-three/rapier';
import { MeshLineGeometry, MeshLineMaterial } from 'meshline';
import * as THREE from 'three';
import {
  areBodiesSleeping,
  BAND_SETTLE_DISTANCE,
  getBandLerpAlpha,
  getMotionDelta,
  updateBandGeometry,
} from './lanyard-motion.mjs';
import './Lanyard.css';

extend({ MeshLineGeometry, MeshLineMaterial });

const BASE_PATH = process.env.NEXT_PUBLIC_SITE_BASE_PATH ?? '';
const CARD_GLB = `${BASE_PATH}/card.glb`;
const LANYARD_PNG = `${BASE_PATH}/lanyard.png`;

const CN_FONT = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
const CARD_TEXTURE_WIDTH = 512;
const CARD_TEXTURE_HEIGHT = 720;
const CARD_TEXTURE_SCALE = 2;

function makeCardCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_TEXTURE_WIDTH * CARD_TEXTURE_SCALE;
  canvas.height = CARD_TEXTURE_HEIGHT * CARD_TEXTURE_SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to create the badge texture canvas');

  // Rasterize text at 2× without changing any of the original layout coordinates.
  ctx.scale(CARD_TEXTURE_SCALE, CARD_TEXTURE_SCALE);
  return { canvas, ctx };
}

function makeCardTexture(canvas, anisotropy) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

function makeFrontTexture(anisotropy) {
  const { canvas, ctx } = makeCardCanvas();

  ctx.fillStyle = '#fff8e7';
  ctx.fillRect(0, 0, 512, 720);

  ctx.strokeStyle = '#e8655a';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 476, 684);

  ctx.fillStyle = '#c0392b';
  ctx.font = `bold 44px ${CN_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('宠物身份证', 256, 100);

  ctx.fillStyle = '#7a7a7a';
  ctx.font = `22px ${CN_FONT}`;
  ctx.fillText('猫咪的可爱通行证', 256, 138);

  ctx.strokeStyle = '#f0c4b5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, 170);
  ctx.lineTo(452, 170);
  ctx.stroke();

  const items = [
    ['姓　名', '猫咪'],
    ['职　务', '首席治愈官'],
    ['技　能', '吃饭睡觉'],
    ['爱　好', '晒太阳'],
    ['心　情', '每天晴'],
  ];
  items.forEach(([k, v], i) => {
    const y = 240 + i * 78;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8a8a8a';
    ctx.font = `26px ${CN_FONT}`;
    ctx.fillText(k, 72, y);
    ctx.fillStyle = '#c0392b';
    ctx.fillText('：', 168, y);
    ctx.fillStyle = '#2c3e50';
    ctx.font = `bold 34px ${CN_FONT}`;
    ctx.fillText(v, 206, y);
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8655a';
  ctx.font = `bold 24px ${CN_FONT}`;
  ctx.fillText('🐾 猫咪可爱认证 🐾', 256, 660);

  return makeCardTexture(canvas, anisotropy);
}

function makeBackTexture(anisotropy) {
  const { canvas, ctx } = makeCardCanvas();

  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#1f2937');
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 720);

  ctx.strokeStyle = '#f8d5c4';
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 22, 468, 676);

  ctx.fillStyle = '#fbe7c6';
  ctx.font = `bold 82px ${CN_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('猫咪的', 256, 300);
  ctx.fillText('小日子', 256, 400);

  ctx.fillStyle = '#d1a987';
  ctx.font = `22px "Courier New", monospace`;
  ctx.fillText('Cat Diary Club', 256, 450);

  ctx.strokeStyle = '#d1a987';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(120, 490);
  ctx.lineTo(392, 490);
  ctx.stroke();

  ctx.fillStyle = '#f8d5c4';
  ctx.font = `24px ${CN_FONT}`;
  ctx.fillText('员工编号：001', 256, 550);
  ctx.fillText('营业状态：每天可爱', 256, 592);
  ctx.fillText('岗　　位：首席搞笑官', 256, 634);

  return makeCardTexture(canvas, anisotropy);
}

export default function Lanyard({
  position = [0, 0, 30],
  gravity = [0, -40, 0],
  fov = 20,
  transparent = true,
  suspended = false,
}) {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );
  const [visible, setVisible] = useState(() => !document.hidden);
  const [idle, setIdle] = useState(false);
  const active = visible && !suspended;

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    const handleVisibility = () => setVisible(!document.hidden);
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <div className="lanyard-wrapper">
      <Canvas
        frameloop={active ? 'demand' : 'never'}
        camera={{ position: position, fov: fov }}
        // Supersample non-Retina screens, with a 2× ceiling for GPU fill cost.
        dpr={[1.5, isMobile ? 1.5 : 2]}
        gl={{ alpha: transparent, antialias: true }}
        // Pointer events are read from the whole page so the canvas itself can stay
        // click-through; Band only turns it on while the card is under the pointer.
        eventSource={document.body}
        onCreated={({ gl, setEvents }) => {
          gl.setClearColor(new THREE.Color(0x000000), transparent ? 0 : 1);
          setEvents({
            compute: (event, state) => {
              state.pointer.set(
                ((event.clientX - state.size.left) / state.size.width) * 2 - 1,
                -((event.clientY - state.size.top) / state.size.height) * 2 + 1
              );
              state.raycaster.setFromCamera(state.pointer, state.camera);
            },
          });
        }}
      >
        <ambientLight intensity={Math.PI} />
        {/* Keep asynchronous model/physics loading inside the canvas. Bubbling
            Suspense to the DOM can replay Canvas cleanup on the same renderer. */}
        <Suspense fallback={null}>
          {/* Moving bodies request frames. Following demand also stops the
              stepper itself when idle, rather than retaining a separate RAF. */}
          <Physics
            gravity={gravity}
            timeStep={isMobile ? 1 / 30 : 1 / 60}
            updateLoop="follow"
            updatePriority={-1}
            paused={idle || !active}
          >
            <Band isMobile={isMobile} visible={active} idle={idle} setIdle={setIdle} />
          </Physics>
          <Environment blur={0.75}>
            <Lightformer
              intensity={2}
              color="white"
              position={[0, -1, 5]}
              rotation={[0, 0, Math.PI / 3]}
              scale={[100, 0.1, 1]}
            />
            <Lightformer
              intensity={3}
              color="white"
              position={[-1, -1, 1]}
              rotation={[0, 0, Math.PI / 3]}
              scale={[100, 0.1, 1]}
            />
            <Lightformer
              intensity={3}
              color="white"
              position={[1, 1, 1]}
              rotation={[0, 0, Math.PI / 3]}
              scale={[100, 0.1, 1]}
            />
            <Lightformer
              intensity={10}
              color="white"
              position={[-10, 0, 14]}
              rotation={[0, Math.PI / 2, Math.PI / 3]}
              scale={[100, 10, 1]}
            />
          </Environment>
        </Suspense>
      </Canvas>
    </div>
  );
}

function Band({ maxSpeed = 50, minSpeed = 0, isMobile = false, visible, idle, setIdle }) {
  const band = useRef(),
    fixed = useRef(),
    j1 = useRef(),
    j2 = useRef(),
    j3 = useRef(),
    card = useRef();
  const bodies = useMemo(() => [j1, j2, j3, card], []);
  const scratch = useMemo(() => ({
    vec: new THREE.Vector3(),
    ang: new THREE.Vector3(),
    rot: new THREE.Quaternion(),
    dir: new THREE.Vector3(),
    target: new THREE.Vector3(),
  }), []);
  const { vec, ang, rot, dir, target } = scratch;
  const continuous = useRef(false);
  const motionDelta = useRef(0);
  const dragOffset = useRef(null);
  const capture = useRef(null);
  const samples = useMemo(
    () => Array.from({ length: (isMobile ? 16 : 32) + 1 }, () => new THREE.Vector3()),
    [isMobile]
  );
  const segmentProps = {
    type: 'dynamic',
    canSleep: true,
    colliders: false,
    angularDamping: 4,
    linearDamping: 4,
  };
  const { nodes, materials } = useGLTF(CARD_GLB);
  const bandTexture = useTexture(LANYARD_PNG);

  const gl = useThree((state) => state.gl);
  const anisotropy = Math.min(16, gl.capabilities.getMaxAnisotropy());
  const frontTexture = useMemo(() => makeFrontTexture(anisotropy), [anisotropy]);
  const backTexture = useMemo(() => makeBackTexture(anisotropy), [anisotropy]);

  useEffect(() => () => {
    frontTexture.dispose();
    backTexture.dispose();
  }, [frontTexture, backTexture]);

  const cardDims = useMemo(() => {
    const geom = nodes?.card?.geometry;
    if (!geom) return { width: 0.7, height: 1, depth: 0.01, cx: 0, cy: 0, cz: 0 };
    geom.computeBoundingBox();
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    geom.boundingBox.getSize(size);
    geom.boundingBox.getCenter(center);
    return { width: size.x, height: size.y, depth: size.z, cx: center.x, cy: center.y, cz: center.z };
  }, [nodes]);

  const [curve] = useState(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
      ])
  );
  const [dragged, drag] = useState(false);
  const [hovered, hover] = useState(false);
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const get = useThree((state) => state.get);
  const setEvents = useThree((state) => state.setEvents);

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1]);
  useSphericalJoint(j3, card, [
    [0, 0, 0],
    [0, 1.5, 0],
  ]);

  useEffect(() => {
    if (visible && hovered) {
      document.body.style.cursor = dragged ? 'grabbing' : 'grab';
      return () => void (document.body.style.cursor = 'auto');
    }
  }, [visible, hovered, dragged]);

  // Only the card catches the mouse; elsewhere clicks fall through to the page.
  useEffect(() => {
    canvas.style.pointerEvents = visible && (hovered || dragged) ? 'auto' : 'none';
  }, [canvas, visible, hovered, dragged]);

  const wake = useCallback(() => {
    bodies.forEach(ref => ref.current?.wakeUp());
    continuous.current = false;
    // Reset the clock before the follow stepper consumes an idle interval.
    get().clock.getDelta();
    setIdle(false);
    invalidate();
  }, [bodies, get, invalidate, setIdle]);

  const finishDrag = useCallback((event) => {
    if (!dragOffset.current) return;
    if (event?.pointerId !== undefined && event.pointerId !== capture.current?.pointerId) return;
    dragOffset.current = null;
    const captured = capture.current;
    capture.current = null;
    if (captured?.target.hasPointerCapture?.(captured.pointerId)) {
      captured.target.releasePointerCapture(captured.pointerId);
    }
    drag(false);
    wake();
  }, [wake]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) finishDrag();
    };
    // Pointer capture may belong to a page element: events are read from body.
    document.addEventListener('pointercancel', finishDrag, true);
    document.addEventListener('lostpointercapture', finishDrag, true);
    window.addEventListener('blur', finishDrag);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('pointercancel', finishDrag, true);
      document.removeEventListener('lostpointercapture', finishDrag, true);
      window.removeEventListener('blur', finishDrag);
      document.removeEventListener('visibilitychange', handleVisibility);
      const captured = capture.current;
      capture.current = null;
      dragOffset.current = null;
      if (captured?.target.hasPointerCapture?.(captured.pointerId)) {
        captured.target.releasePointerCapture(captured.pointerId);
      }
      canvas.style.pointerEvents = 'none';
      delete canvas.dataset.lanyardState;
    };
  }, [canvas, finishDrag]);

  useEffect(() => {
    if (!visible) finishDrag();
  }, [finishDrag, visible]);

  useLayoutEffect(() => {
    // Invisible cards must not raycast against pointer events from document.body.
    setEvents({ enabled: visible });
    continuous.current = false;
    if (visible) {
      // Runs before the first physics frame after asynchronous mounting too.
      // Loading/idle time belongs to the page, not this new physics world.
      get().clock.getDelta();
      invalidate();
    }
    else canvas.dataset.lanyardState = 'hidden';
  }, [canvas, get, invalidate, setEvents, visible, idle]);

  // Physical writes precede Rapier's follow step (-1). Never wake a sleeping
  // body merely to correct its orientation.
  useFrame((state, delta) => {
    if (document.hidden || !fixed.current || bodies.some(ref => !ref.current)) {
      continuous.current = false;
      return;
    }
    const moving = !!dragOffset.current || !areBodiesSleeping(bodies.map(ref => ref.current));
    motionDelta.current = getMotionDelta(delta, continuous.current);
    continuous.current = moving;
    if (dragOffset.current) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));
      card.current.setNextKinematicTranslation({
        x: vec.x - dragOffset.current.x,
        y: vec.y - dragOffset.current.y,
        z: vec.z - dragOffset.current.z,
      });
    }
    if (!dragOffset.current && !card.current.isSleeping()) {
      ang.copy(card.current.angvel());
      rot.copy(card.current.rotation());
      card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z }, false);
    }
  }, -2);

  useFrame(() => {
    if (document.hidden || !band.current || !fixed.current || bodies.some(ref => !ref.current)) return;
    const sleeping = !dragOffset.current && areBodiesSleeping(bodies.map(ref => ref.current));
    let smoothing = false;
    for (const ref of [j1, j2]) {
      target.copy(ref.current.translation());
      if (!ref.current.lerped) ref.current.lerped = target.clone();
      const distance = ref.current.lerped.distanceTo(target);
      if (distance <= BAND_SETTLE_DISTANCE) {
        ref.current.lerped.copy(target);
      } else {
        ref.current.lerped.lerp(
          target,
          getBandLerpAlpha(distance, motionDelta.current, minSpeed, maxSpeed)
        );
        smoothing = true;
      }
    }
    curve.points[0].copy(j3.current.translation());
    curve.points[1].copy(j2.current.lerped);
    curve.points[2].copy(j1.current.lerped);
    curve.points[3].copy(fixed.current.translation());
    updateBandGeometry(band.current.geometry, curve, samples);
    canvas.dataset.lanyardState = sleeping && !smoothing ? 'idle' : 'active';
    if (sleeping && !idle) setIdle(true);
    // Only self-invalidate while bodies move or the visual lerp has a tail.
    if (!sleeping || smoothing) {
      if (sleeping) continuous.current = true;
      invalidate();
    }
  });

  curve.curveType = 'chordal';
  bandTexture.wrapS = bandTexture.wrapT = THREE.RepeatWrapping;

  const planeW = cardDims.width * 0.92;
  const planeH = cardDims.height * 0.92;
  const frontZ = cardDims.cz + cardDims.depth / 2 + 0.003;
  const backZ = cardDims.cz - cardDims.depth / 2 - 0.003;

  return (
    <>
      <group position={[0, 4, 0]}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[0.5, 0, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1, 0, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1.5, 0, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody
          position={[2, 0, 0]}
          ref={card}
          {...segmentProps}
          type={dragged ? 'kinematicPosition' : 'dynamic'}
        >
          <CuboidCollider args={[0.8, 1.125, 0.01]} />
          <group
            scale={2.25}
            position={[0, -1.2, -0.05]}
            onPointerOver={() => hover(true)}
            onPointerOut={() => hover(false)}
            onPointerUp={finishDrag}
            onPointerDown={(event) => {
              if (document.hidden || dragOffset.current) return;
              dragOffset.current = new THREE.Vector3()
                .copy(event.point)
                .sub(vec.copy(card.current.translation()));
              capture.current = { target: event.target, pointerId: event.pointerId };
              event.target.setPointerCapture(event.pointerId);
              drag(true);
              wake();
            }}
          >
            <mesh geometry={nodes.card.geometry}>
              <meshPhysicalMaterial
                map={materials.base.map}
                map-anisotropy={16}
                clearcoat={isMobile ? 0 : 1}
                clearcoatRoughness={0.15}
                roughness={0.9}
                metalness={0.8}
              />
            </mesh>
            <mesh position={[cardDims.cx, cardDims.cy, frontZ]}>
              <planeGeometry args={[planeW, planeH]} />
              <meshBasicMaterial map={frontTexture} toneMapped={false} />
            </mesh>
            <mesh
              position={[cardDims.cx, cardDims.cy, backZ]}
              rotation={[0, Math.PI, 0]}
            >
              <planeGeometry args={[planeW, planeH]} />
              <meshBasicMaterial map={backTexture} toneMapped={false} />
            </mesh>
            <mesh geometry={nodes.clip.geometry} material={materials.metal} material-roughness={0.3} />
            <mesh geometry={nodes.clamp.geometry} material={materials.metal} />
          </group>
        </RigidBody>
      </group>
      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial
          color="white"
          depthTest={false}
          resolution={isMobile ? [1000, 2000] : [1000, 1000]}
          useMap
          map={bandTexture}
          repeat={[-4, 1]}
          lineWidth={1}
        />
      </mesh>
    </>
  );
}

useGLTF.preload(CARD_GLB);
