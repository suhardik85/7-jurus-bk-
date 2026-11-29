import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  animateCharacter,
  buildSceneWorld,
  CharacterRig,
  createDetectiveCharacter,
  WorldBuildResult,
} from '../three/proceduralModels';
import {
  CharacterAnimState,
  InteractiveTarget3D,
  PlayerProfile,
  StageId,
  StageProgress,
  WorldActionEvent,
} from '../types/game';
import { audioEngine } from '../utils/audio';

interface ProjectedIcon {
  target: InteractiveTarget3D;
  x: number;
  y: number;
  visible: boolean;
  done: boolean;
}

interface GameCanvas3DProps {
  mode: 'splash' | 'hq' | 'map' | 'stage';
  stageId?: StageId;
  profile: PlayerProfile | null;
  targets?: InteractiveTarget3D[];
  collectedIds?: string[];
  stagesProgress?: Record<StageId, StageProgress>;
  classroomClean?: boolean;
  bridgeBuiltCount?: number;
  controlsEnabled?: boolean;
  animOverride?: CharacterAnimState | null;
  crossingSequence?: boolean;
  joystickVector?: { x: number; y: number };
  onInteractTarget?: (event: WorldActionEvent) => void;
  onNearestTargetChange?: (target: InteractiveTarget3D | null) => void;
  interactTriggerCount?: number;
}

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _camPos = new THREE.Vector3();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _mouseNdc = new THREE.Vector2();

const isSoftwareGl = (() => {
  if (typeof document === 'undefined') return false;
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
})();

export const GameCanvas3D: React.FC<GameCanvas3DProps> = ({
  mode,
  stageId,
  profile,
  targets,
  collectedIds,
  stagesProgress,
  classroomClean,
  bridgeBuiltCount,
  controlsEnabled = true,
  animOverride = null,
  crossingSequence = false,
  joystickVector = { x: 0, y: 0 },
  onInteractTarget,
  onNearestTargetChange,
  interactTriggerCount = 0,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelContainerRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [projectedIcons, setProjectedIcons] = useState<ProjectedIcon[]>([]);

  const propsRef = useRef({
    mode,
    stageId,
    profile,
    targets,
    collectedIds,
    stagesProgress,
    classroomClean,
    bridgeBuiltCount,
    controlsEnabled,
    animOverride,
    crossingSequence,
    joystickVector,
    onInteractTarget,
    onNearestTargetChange,
  });
  propsRef.current = {
    mode,
    stageId,
    profile,
    targets,
    collectedIds,
    stagesProgress,
    classroomClean,
    bridgeBuiltCount,
    controlsEnabled,
    animOverride,
    crossingSequence,
    joystickVector,
    onInteractTarget,
    onNearestTargetChange,
  };

  const sceneRef = useRef<THREE.Scene | null>(null);
  const worldContainerRef = useRef<THREE.Group | null>(null);
  const worldDataRef = useRef<WorldBuildResult | null>(null);
  const characterRef = useRef<CharacterRig | null>(null);
  const walkTargetRef = useRef<THREE.Vector3 | null>(null);
  const pendingInteractRef = useRef<InteractiveTarget3D | null>(null);
  const nearestTargetRef = useRef<InteractiveTarget3D | null>(null);
  const clickMarkerRef = useRef<THREE.Mesh | null>(null);
  const cameraYawRef = useRef(0);
  const cameraZoomRef = useRef(1);

  const walkToAndInteract = (target: InteractiveTarget3D) => {
    const rig = characterRef.current;
    if (!rig) return;
    const dist = Math.hypot(
      rig.root.position.x - target.position[0],
      rig.root.position.z - target.position[2]
    );
    if (dist < 2.5 || propsRef.current.mode === 'map') {
      audioEngine.playClick();
      propsRef.current.onInteractTarget?.({
        targetId: target.id,
        type: target.type,
        label: target.label,
      });
    } else {
      walkTargetRef.current = new THREE.Vector3(target.position[0], 0, target.position[2]);
      pendingInteractRef.current = target;
      if (clickMarkerRef.current) {
        clickMarkerRef.current.position.set(target.position[0], 0.04, target.position[2]);
        clickMarkerRef.current.visible = true;
      }
    }
  };

  const rebuildWorld = () => {
    const container = worldContainerRef.current;
    if (!container) return;

    while (container.children.length > 0) {
      container.remove(container.children[0]);
    }

    const p = propsRef.current;
    const built = buildSceneWorld({
      mode: p.mode,
      stageId: p.stageId,
      targets: p.targets,
      collectedIds: p.collectedIds,
      stagesProgress: p.stagesProgress,
      classroomClean: p.classroomClean,
      bridgeBuiltCount: p.bridgeBuiltCount,
    });
    container.add(built.worldGroup);
    worldDataRef.current = built;

    const scene = sceneRef.current;
    if (scene) {
      let skyHex = 0xdbeafe;
      if (p.mode === 'map') skyHex = 0xdcfce7;
      else if (p.mode === 'stage') {
        switch (p.stageId) {
          case 1: skyHex = 0xbae6fd; break; // Sunny basketball court
          case 2: skyHex = 0x1e1b4b; break; // Futuristic emotion lab
          case 3: skyHex = 0xe0f2fe; break; // River canyon
          case 4: skyHex = 0xdbeafe; break; // Soccer stadium
          case 5: skyHex = 0xfef3c7; break; // Golden hour park
          case 6: skyHex = 0xede9fe; break; // Observatory
          case 7: skyHex = p.classroomClean ? 0xecfdf5 : 0xe2e8f0; break;
        }
      }
      scene.background = new THREE.Color(skyHex);
      scene.fog = new THREE.FogExp2(skyHex, p.mode === 'map' ? 0.013 : 0.016);
    }
  };

  useEffect(() => {
    if (interactTriggerCount > 0 && nearestTargetRef.current && propsRef.current.onInteractTarget) {
      const t = nearestTargetRef.current;
      audioEngine.playClick();
      propsRef.current.onInteractTarget({
        targetId: t.id,
        type: t.type,
        label: t.label,
      });
    }
  }, [interactTriggerCount]);

  useEffect(() => {
    rebuildWorld();
    if (characterRef.current) {
      const rig = characterRef.current;
      walkTargetRef.current = null;
      pendingInteractRef.current = null;
      if (propsRef.current.mode === 'splash') {
        rig.root.position.set(0, 0, 1.5);
        rig.root.rotation.y = 0;
      } else if (propsRef.current.mode === 'stage' && propsRef.current.stageId === 3) {
        rig.root.position.set(-3.6, 0, 0);
        rig.root.rotation.y = Math.PI / 2;
      } else if (propsRef.current.mode === 'map') {
        rig.root.position.set(-7.5, 0.3, 5.4);
        rig.root.rotation.y = 0;
      } else {
        rig.root.position.set(0, 0, 3.8);
        rig.root.rotation.y = Math.PI;
      }
    }
  }, [mode, stageId, classroomClean, bridgeBuiltCount, JSON.stringify(collectedIds), JSON.stringify(stagesProgress)]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (characterRef.current) {
      const prevPos = characterRef.current.root.position.clone();
      const prevRot = characterRef.current.root.rotation.y;
      scene.remove(characterRef.current.root);
      const nextRig = createDetectiveCharacter(profile);
      nextRig.root.position.copy(prevPos);
      nextRig.root.rotation.y = prevRot;
      scene.add(nextRig.root);
      characterRef.current = nextRig;
    }
  }, [profile?.uniformAccent, profile?.hairColor, profile?.skinTone]);

  useEffect(() => {
    if (crossingSequence && characterRef.current) {
      characterRef.current.root.position.set(-1.5, 0, 0);
      walkTargetRef.current = new THREE.Vector3(5.2, 0, 0);
    }
  }, [crossingSequence]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbeafe);
    scene.fog = new THREE.FogExp2(0xdbeafe, 0.016);
    sceneRef.current = scene;

    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 140);
    camera.position.set(0, 6.8, 10.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x94a3b8, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.35);
    keyLight.position.set(8, 14, 9);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 40;
    const d = 12;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.45);
    rimLight.position.set(-8, 7, -9);
    scene.add(rimLight);

    const worldContainer = new THREE.Group();
    scene.add(worldContainer);
    worldContainerRef.current = worldContainer;

    const marker = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.44, 24),
      new THREE.MeshBasicMaterial({
        color: '#F59E0B',
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      })
    );
    marker.rotation.x = -Math.PI / 2;
    marker.position.y = 0.03;
    marker.visible = false;
    scene.add(marker);
    clickMarkerRef.current = marker;

    const rig = createDetectiveCharacter(propsRef.current.profile);
    rig.root.position.set(0, 0, 1.5);
    scene.add(rig.root);
    characterRef.current = rig;

    rebuildWorld();
    if (!isSoftwareGl) renderer.compile(scene, camera);

    const keys: Record<string, boolean> = {};
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      keys[e.code] = true;
      if ((e.code === 'KeyE' || e.code === 'Space') && propsRef.current.controlsEnabled) {
        if (nearestTargetRef.current && propsRef.current.onInteractTarget) {
          e.preventDefault();
          audioEngine.playClick();
          propsRef.current.onInteractTarget({
            targetId: nearestTargetRef.current.id,
            type: nearestTargetRef.current.type,
            label: nearestTargetRef.current.label,
          });
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    let pointerDownPos = { x: 0, y: 0 };
    let isDraggingCam = false;
    let lastDragX = 0;

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      lastDragX = e.clientX;
      isDraggingCam = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingCam || !propsRef.current.controlsEnabled) return;
      const dx = e.clientX - lastDragX;
      lastDragX = e.clientX;
      if (Math.abs(e.clientX - pointerDownPos.x) > 8) {
        cameraYawRef.current = THREE.MathUtils.clamp(
          cameraYawRef.current - dx * 0.0055,
          -0.85,
          0.85
        );
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      isDraggingCam = false;
      if (!propsRef.current.controlsEnabled || propsRef.current.mode === 'splash') return;
      const movedDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (movedDist > 10) return;

      const rect = renderer.domElement.getBoundingClientRect();
      _mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      const built = worldDataRef.current;
      if (built) {
        raycaster.setFromCamera(_mouseNdc, camera);
        const colliders = built.interactives.map((i) => i.collider);
        const hits = raycaster.intersectObjects(colliders, false);
        if (hits.length > 0) {
          const hitId = hits[0].object.userData.targetId as string;
          const entry = built.interactives.find((i) => i.target.id === hitId);
          if (entry) {
            walkToAndInteract(entry.target);
            return;
          }
        }
      }

      const floorRay = new THREE.Raycaster();
      floorRay.setFromCamera(_mouseNdc, camera);
      const hitPoint = new THREE.Vector3();
      if (floorRay.ray.intersectPlane(_groundPlane, hitPoint)) {
        const b = built?.bounds || { minX: -7, maxX: 7, minZ: -6, maxZ: 6 };
        hitPoint.x = THREE.MathUtils.clamp(hitPoint.x, b.minX, b.maxX);
        hitPoint.z = THREE.MathUtils.clamp(hitPoint.z, b.minZ, b.maxZ);
        walkTargetRef.current = hitPoint;
        pendingInteractRef.current = null;
        marker.position.set(hitPoint.x, 0.04, hitPoint.z);
        marker.visible = true;
      }
    };

    const onWheel = (e: WheelEvent) => {
      cameraZoomRef.current = THREE.MathUtils.clamp(
        cameraZoomRef.current + e.deltaY * 0.0008,
        0.72,
        1.4
      );
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let stepAudioCooldown = 0;
    let lastNearestId: string | null = null;
    let labelUpdateAccum = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.06);
      const elapsed = clock.getElapsedTime();
      const p = propsRef.current;
      const built = worldDataRef.current;

      if (built) {
        for (let i = 0; i < built.animatedProps.length; i++) {
          built.animatedProps[i](elapsed, dt);
        }
      }

      let animState: CharacterAnimState = p.animOverride || 'idle';
      if (p.mode !== 'splash' && (p.controlsEnabled || p.crossingSequence)) {
        let moveX = 0;
        let moveZ = 0;

        if (!p.crossingSequence) {
          if (keys['KeyW'] || keys['ArrowUp']) moveZ -= 1;
          if (keys['KeyS'] || keys['ArrowDown']) moveZ += 1;
          if (keys['KeyA'] || keys['ArrowLeft']) moveX -= 1;
          if (keys['KeyD'] || keys['ArrowRight']) moveX += 1;

          if (Math.abs(p.joystickVector.x) > 0.1 || Math.abs(p.joystickVector.y) > 0.1) {
            moveX += p.joystickVector.x;
            moveZ += p.joystickVector.y;
          }
        }

        const hasManualInput = Math.hypot(moveX, moveZ) > 0.12;
        if (hasManualInput) {
          walkTargetRef.current = null;
          pendingInteractRef.current = null;
          marker.visible = false;
        }

        const isSprint = Boolean(keys['ShiftLeft'] || keys['ShiftRight']);
        const moveSpeed = isSprint ? 5.9 : 4.2;

        if (hasManualInput) {
          const sinY = Math.sin(cameraYawRef.current);
          const cosY = Math.cos(cameraYawRef.current);
          const worldDx = moveX * cosY + moveZ * sinY;
          const worldDz = -moveX * sinY + moveZ * cosY;
          _v1.set(worldDx, 0, worldDz).normalize();

          rig.root.position.x += _v1.x * moveSpeed * dt;
          rig.root.position.z += _v1.z * moveSpeed * dt;

          const targetAngle = Math.atan2(_v1.x, _v1.z);
          let diff = targetAngle - rig.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          rig.root.rotation.y += diff * Math.min(1, 14 * dt);

          animState = isSprint ? 'run' : 'walk';
        } else if (walkTargetRef.current) {
          _v2.copy(walkTargetRef.current).sub(rig.root.position);
          _v2.y = 0;
          const dist = _v2.length();
          const stopDist = pendingInteractRef.current ? 1.55 : 0.22;

          if (dist > stopDist) {
            _v2.normalize();
            rig.root.position.x += _v2.x * 4.5 * dt;
            rig.root.position.z += _v2.z * 4.5 * dt;

            const targetAngle = Math.atan2(_v2.x, _v2.z);
            let diff = targetAngle - rig.root.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            rig.root.rotation.y += diff * Math.min(1, 12 * dt);

            animState = 'walk';
          } else {
            walkTargetRef.current = null;
            marker.visible = false;
            if (pendingInteractRef.current) {
              const target = pendingInteractRef.current;
              pendingInteractRef.current = null;
              audioEngine.playClick();
              p.onInteractTarget?.({
                targetId: target.id,
                type: target.type,
                label: target.label,
              });
            }
          }
        }

        if (built) {
          rig.root.position.x = THREE.MathUtils.clamp(
            rig.root.position.x,
            built.bounds.minX,
            built.bounds.maxX
          );
          rig.root.position.z = THREE.MathUtils.clamp(
            rig.root.position.z,
            built.bounds.minZ,
            built.bounds.maxZ
          );
          for (let i = 0; i < built.colliders.length; i++) {
            const c = built.colliders[i];
            const dx = rig.root.position.x - c.x;
            const dz = rig.root.position.z - c.z;
            if (Math.abs(dx) < c.rx && Math.abs(dz) < c.rz) {
              if (c.rx - Math.abs(dx) < c.rz - Math.abs(dz)) {
                rig.root.position.x = c.x + Math.sign(dx || 1) * c.rx;
              } else {
                rig.root.position.z = c.z + Math.sign(dz || 1) * c.rz;
              }
            }
          }
        }

        if (animState === 'walk' || animState === 'run') {
          stepAudioCooldown -= dt;
          if (stepAudioCooldown <= 0) {
            audioEngine.playStep();
            stepAudioCooldown = animState === 'run' ? 0.23 : 0.32;
          }
        }

        if (built) {
          let nearest: InteractiveTarget3D | null = null;
          let bestDist = 2.65;
          for (let i = 0; i < built.interactives.length; i++) {
            const item = built.interactives[i];
            const dist = Math.hypot(
              rig.root.position.x - item.target.position[0],
              rig.root.position.z - item.target.position[2]
            );
            if (dist < bestDist) {
              bestDist = dist;
              nearest = item.target;
            }
          }
          nearestTargetRef.current = nearest;
          const nextId = nearest?.id || null;
          if (nextId !== lastNearestId) {
            lastNearestId = nextId;
            p.onNearestTargetChange?.(nearest);
          }
        }
      } else if (p.mode === 'splash') {
        animState = 'inspect';
        rig.root.position.x = Math.sin(elapsed * 0.55) * 0.7;
        rig.root.rotation.y = Math.sin(elapsed * 0.45) * 0.4;
      }

      if (marker.visible) {
        marker.scale.setScalar(1 + Math.sin(elapsed * 6) * 0.14);
      }

      animateCharacter(rig, animState, elapsed, dt);

      if (p.mode === 'splash') {
        _camPos.set(Math.sin(elapsed * 0.25) * 2.2, 4.2, 8.2);
        _camTarget.set(0, 1.4, -1.5);
      } else if (p.mode === 'map') {
        const z = cameraZoomRef.current;
        _camPos.set(
          rig.root.position.x * 0.45 + Math.sin(cameraYawRef.current) * 8 * z,
          12.5 * z,
          rig.root.position.z * 0.45 + Math.cos(cameraYawRef.current) * 13 * z
        );
        _camTarget.set(rig.root.position.x * 0.45, 0.5, rig.root.position.z * 0.45);
      } else {
        const z = cameraZoomRef.current;
        const dist = 7.4 * z;
        const height = 5.6 * z;
        _camPos.set(
          rig.root.position.x + Math.sin(cameraYawRef.current) * dist,
          height,
          rig.root.position.z + Math.cos(cameraYawRef.current) * dist
        );
        _camTarget.set(rig.root.position.x, 1.0, rig.root.position.z - 0.5);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camPos.x, 5.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camPos.y, 5.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPos.z, 5.5, dt);
      camera.lookAt(_camTarget);

      renderer.render(scene, camera);

      // Update projected floating 3D icon labels smoothly (~20fps to keep React lightweight)
      labelUpdateAccum += dt;
      if (labelUpdateAccum > 0.05 && built && mount) {
        labelUpdateAccum = 0;
        const w = mount.clientWidth || window.innerWidth;
        const h = mount.clientHeight || window.innerHeight;
        const collectedSet = new Set(p.collectedIds || []);
        const nextIcons: ProjectedIcon[] = built.interactives.map((entry) => {
          _projVec.set(
            entry.target.position[0],
            entry.target.position[1] + (entry.target.type === 'npc' ? 2.15 : 1.45),
            entry.target.position[2]
          );
          _projVec.project(camera);
          const sx = ((_projVec.x + 1) / 2) * w;
          const sy = (-(_projVec.y - 1) / 2) * h;
          const vis = _projVec.z < 1 && sx > 20 && sx < w - 20 && sy > 50 && sy < h - 50;
          return {
            target: entry.target,
            x: sx,
            y: sy,
            visible: vis,
            done: collectedSet.has(entry.target.id) || Boolean(entry.target.collected),
          };
        });
        setProjectedIcons(nextIcons);
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Direct Floating 3D Icon Markers inside the World */}
      {controlsEnabled && mode !== 'splash' && (
        <div ref={labelContainerRef} className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
          {projectedIcons.map((item) => {
            if (!item.visible) return null;
            return (
              <button
                key={item.target.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  walkToAndInteract(item.target);
                }}
                style={{
                  transform: `translate3d(${item.x}px, ${item.y}px, 0) translate(-50%, -100%)`,
                }}
                className={`pointer-events-auto absolute top-0 left-0 px-2.5 py-1 rounded-xl border text-[11px] font-bold shadow-md transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                  item.done
                    ? 'bg-emerald-600/95 text-white border-emerald-300'
                    : 'bg-white/95 hover:bg-amber-50 text-slate-900 border-amber-400'
                }`}
              >
                <span>{item.target.label}</span>
                {item.done && <span>✓</span>}
              </button>
            );
          })}
        </div>
      )}

      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-sky-950/90 text-white p-6 text-center">
          <div>
            <h3 className="text-xl font-bold mb-2">Menyegarkan Tampilan 3D...</h3>
            <p className="text-sm text-sky-200">Konteks grafis sedang dipulihkan secara otomatis.</p>
          </div>
        </div>
      )}
    </div>
  );
};
