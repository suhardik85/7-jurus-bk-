import * as THREE from 'three';
import { CharacterAnimState, InteractiveTarget3D, PlayerProfile, StageId, StageProgress } from '../types/game';

export interface CharacterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  magnifyingGlass: THREE.Group;
  badgeMesh: THREE.Mesh;
  scarfTail: THREE.Mesh;
  hatGroup: THREE.Group;
  blinkTimer: number;
}

export interface InteractiveMeshEntry {
  target: InteractiveTarget3D;
  group: THREE.Group;
  ring: THREE.Mesh;
  baseY: number;
  collider: THREE.Mesh;
}

export interface WorldBuildResult {
  worldGroup: THREE.Group;
  interactives: InteractiveMeshEntry[];
  animatedProps: Array<(elapsed: number, dt: number) => void>;
  colliders: Array<{ x: number; z: number; rx: number; rz: number }>;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
}

function makeMat(
  color: THREE.ColorRepresentation,
  roughness = 0.72,
  metalness = 0.05,
  emissive?: THREE.ColorRepresentation,
  emissiveIntensity = 0
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    emissive: emissive ? new THREE.Color(emissive) : new THREE.Color(0x000000),
    emissiveIntensity,
  });
}

export function createContactShadow(radius = 0.55, opacity = 0.34): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, `rgba(15, 23, 42, ${opacity})`);
  grad.addColorStop(0.65, `rgba(15, 23, 42, ${opacity * 0.35})`);
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.02;
  return mesh;
}

// Extra-cute Chibi 3D Cartoon Indonesian Student Detective!
export function createDetectiveCharacter(profile?: PlayerProfile | null): CharacterRig {
  const root = new THREE.Group();
  root.add(createContactShadow(0.62, 0.38));

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinColor = profile?.skinTone || '#F6C6A5';
  const hairColor = profile?.hairColor || '#1E293B';
  const accentColor = profile?.uniformAccent || '#1E3A8A';

  const skinMat = makeMat(skinColor, 0.65, 0.02);
  const shirtMat = makeMat('#FFFFFF', 0.84, 0.02);
  const pantsMat = makeMat(accentColor, 0.82, 0.04);
  const shoeMat = makeMat('#0EA5E9', 0.42, 0.12);
  const soleMat = makeMat('#FFFFFF', 0.6, 0.05);
  const hairMat = makeMat(hairColor, 0.78, 0.05);
  const goldMat = makeMat('#F59E0B', 0.2, 0.85, '#F59E0B', 0.16);
  const backpackMat = makeMat('#F97316', 0.75, 0.05);

  // Cute stubby rounded chibi legs + chunky sneakers (hip pivot y = 0.38)
  const makeLeg = (xOffset: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 0.38, 0);
    const legMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.14, 6, 12), pantsMat);
    legMesh.position.y = -0.14;
    legMesh.castShadow = true;
    pivot.add(legMesh);

    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), shoeMat);
    shoe.scale.set(0.95, 0.75, 1.35);
    shoe.position.set(0, -0.29, 0.04);
    shoe.castShadow = true;
    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.125, 0.045, 14), soleMat);
    sole.scale.set(0.95, 1, 1.32);
    sole.position.set(0, -0.35, 0.04);
    pivot.add(shoe, sole);
    return pivot;
  };

  const leftLegPivot = makeLeg(-0.14);
  const rightLegPivot = makeLeg(0.14);
  bodyPivot.add(leftLegPivot, rightLegPivot);

  // Chubby rounded torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.29, 0.44, 18), shirtMat);
  torso.position.y = 0.6;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.14, 18), pantsMat);
  waist.position.y = 0.41;
  waist.castShadow = true;
  bodyPivot.add(waist);

  // Cute red detective scarf + flutter tail
  const scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 10, 20), makeMat('#FB7185', 0.75, 0.03));
  scarfCollar.rotation.x = Math.PI / 2;
  scarfCollar.position.y = 0.81;
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.26, 0.05), makeMat('#F43F5E', 0.75, 0.03));
  scarfTail.position.set(0.1, 0.72, -0.24);
  scarfTail.rotation.x = 0.35;
  bodyPivot.add(scarfCollar, scarfTail);

  // Golden star badge on chest
  const badgeMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), goldMat);
  badgeMesh.position.set(0.14, 0.67, 0.26);
  bodyPivot.add(badgeMesh);

  // Cute rounded backpack with golden charm
  const backpack = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), backpackMat);
  backpack.scale.set(1.0, 1.15, 0.65);
  backpack.position.set(0, 0.6, -0.24);
  backpack.castShadow = true;
  const charm = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), goldMat);
  charm.position.set(-0.14, 0.46, -0.35);
  bodyPivot.add(backpack, charm);

  // Cute stubby arms (shoulder pivot y = 0.77)
  const makeArm = (xOffset: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 0.77, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.11, 6, 10), shirtMat);
    sleeve.position.y = -0.09;
    sleeve.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), skinMat);
    hand.position.y = -0.22;
    hand.castShadow = true;
    pivot.add(sleeve, hand);
    return pivot;
  };

  const leftArmPivot = makeArm(-0.31);
  const rightArmPivot = makeArm(0.31);
  bodyPivot.add(leftArmPivot, rightArmPivot);

  // Magnifying glass held in right hand
  const magnifyingGlass = new THREE.Group();
  magnifyingGlass.position.set(0, -0.25, 0.13);
  magnifyingGlass.rotation.x = Math.PI / 3;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.18, 10), makeMat('#78350F', 0.55, 0.1));
  handle.position.y = -0.04;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 10, 24), goldMat);
  rim.position.y = 0.15;
  const lens = new THREE.Mesh(
    new THREE.CircleGeometry(0.105, 20),
    new THREE.MeshPhysicalMaterial({
      color: '#BAE6FD',
      roughness: 0.1,
      metalness: 0.1,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
    })
  );
  lens.position.y = 0.15;
  magnifyingGlass.add(handle, rim, lens);
  rightArmPivot.add(magnifyingGlass);

  // Big adorable Chibi Head (radius 0.37)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.15, 0);
  bodyPivot.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.37, 24, 22), skinMat);
  head.scale.set(1.05, 0.96, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  // Cute little round ears
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), skinMat);
  earL.position.set(-0.36, -0.02, 0);
  const earR = earL.clone();
  earR.position.x = 0.36;
  headGroup.add(earL, earR);

  // Rosy anime blush cheeks
  const cheekMat = makeMat('#FDA4AF', 0.72, 0);
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), cheekMat);
  cheekL.scale.set(1.3, 0.7, 0.4);
  cheekL.position.set(-0.2, -0.08, 0.31);
  const cheekR = cheekL.clone();
  cheekR.position.x = 0.2;
  headGroup.add(cheekL, cheekR);

  // Big expressive glossy eyes + white sparkle catchlights
  const eyeMat = makeMat('#0F172A', 0.12, 0.15);
  const sparkleMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 14), eyeMat);
  leftEye.scale.set(0.95, 1.18, 0.8);
  leftEye.position.set(-0.13, 0.02, 0.33);
  const sparkL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), sparkleMat);
  sparkL.position.set(-0.11, 0.05, 0.375);

  const rightEye = leftEye.clone();
  rightEye.position.x = 0.13;
  const sparkR = sparkL.clone();
  sparkR.position.x = 0.15;
  headGroup.add(leftEye, rightEye, sparkL, sparkR);

  // Cute tiny smile
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.045, 0.012, 8, 16, Math.PI),
    makeMat('#BE123C', 0.5, 0)
  );
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.07, 0.355);
  headGroup.add(smile);

  // Fluffy hair cap + side tufts
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.388, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.scale.set(1.05, 0.98, 1.02);
  hairCap.rotation.x = -0.18;
  hairCap.castShadow = true;
  headGroup.add(hairCap);

  // Cute Oversized Detective Beret Cap with gold emblem!
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, 0.24, 0.0);
  const capMat = makeMat('#0EA5E9', 0.72, 0.08);
  const capDome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), capMat);
  capDome.scale.set(1.12, 0.55, 1.12);
  capDome.rotation.x = -0.15;
  capDome.castShadow = true;
  const capVisor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.29, 0.035, 18, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
    makeMat('#0369A1', 0.65, 0.1)
  );
  capVisor.position.set(0, -0.05, 0.21);
  capVisor.rotation.x = 0.24;
  const capButton = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), goldMat);
  capButton.position.set(0, 0.18, 0);
  const frontStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), goldMat);
  frontStar.position.set(0, 0.06, 0.33);
  hatGroup.add(capDome, capVisor, capButton, frontStar);
  headGroup.add(hatGroup);

  return {
    root,
    bodyPivot,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    leftEye,
    rightEye,
    magnifyingGlass,
    badgeMesh,
    scarfTail,
    hatGroup,
    blinkTimer: 2.2,
  };
}

export function animateCharacter(
  rig: CharacterRig,
  state: CharacterAnimState,
  elapsed: number,
  dt: number
) {
  rig.blinkTimer -= dt;
  if (rig.blinkTimer <= 0) {
    rig.leftEye.scale.y = 0.15;
    rig.rightEye.scale.y = 0.15;
    if (rig.blinkTimer <= -0.12) {
      rig.leftEye.scale.y = 1.18;
      rig.rightEye.scale.y = 1.18;
      rig.blinkTimer = 2.1 + Math.random() * 2.4;
    }
  } else {
    rig.leftEye.scale.y = THREE.MathUtils.damp(rig.leftEye.scale.y, 1.18, 18, dt);
    rig.rightEye.scale.y = THREE.MathUtils.damp(rig.rightEye.scale.y, 1.18, 18, dt);
  }

  let targetBodyY = 0;
  let targetBodyTilt = 0;
  let targetHeadY = 1.15;
  let targetHeadRotY = 0;
  let targetHeadRotX = 0;
  let targetHeadRotZ = 0;
  let targetLArmX = 0;
  let targetRArmX = 0;
  let targetLArmZ = 0.14;
  let targetRArmZ = -0.14;
  let targetLLegX = 0;
  let targetRLegX = 0;

  if (state === 'walk' || state === 'run') {
    const freq = state === 'run' ? 14 : 9.5;
    const amp = state === 'run' ? 0.78 : 0.56;
    const phase = elapsed * freq;
    targetLLegX = Math.sin(phase) * amp;
    targetRLegX = -Math.sin(phase) * amp;
    targetLArmX = -Math.sin(phase) * amp * 0.9;
    targetRArmX = Math.sin(phase) * amp * 0.75;
    targetBodyY = Math.abs(Math.sin(phase)) * (state === 'run' ? 0.12 : 0.08);
    targetBodyTilt = state === 'run' ? 0.18 : 0.09;
    targetHeadRotZ = Math.sin(phase) * 0.06;
    rig.scarfTail.rotation.x = 0.45 + Math.sin(phase * 1.4) * 0.25;
  } else if (state === 'inspect') {
    targetBodyTilt = 0.16;
    targetRArmX = -1.25;
    targetRArmZ = -0.25;
    targetHeadRotX = 0.18;
    targetHeadRotY = Math.sin(elapsed * 2.8) * 0.18;
  } else if (state === 'celebrate') {
    targetBodyY = Math.abs(Math.sin(elapsed * 7)) * 0.28;
    targetLArmX = -2.5 + Math.sin(elapsed * 9) * 0.3;
    targetRArmX = -2.5 - Math.sin(elapsed * 9) * 0.3;
    targetLArmZ = 0.4;
    targetRArmZ = -0.4;
    targetHeadRotZ = Math.sin(elapsed * 5) * 0.12;
  } else if (state === 'think') {
    targetRArmX = -1.35;
    targetRArmZ = 0.24;
    targetHeadRotZ = 0.12;
    targetHeadRotY = Math.sin(elapsed * 1.6) * 0.22;
  } else if (state === 'talk') {
    targetLArmX = -0.45 + Math.sin(elapsed * 7.5) * 0.25;
    targetRArmX = -0.55 - Math.cos(elapsed * 7) * 0.25;
    targetBodyY = Math.abs(Math.sin(elapsed * 4)) * 0.04;
  } else {
    // Cheerful chibi idle breathing + playful head tilt
    targetBodyY = Math.sin(elapsed * 2.5) * 0.024;
    targetHeadY = 1.15 + Math.sin(elapsed * 2.5) * 0.02;
    targetHeadRotY = Math.sin(elapsed * 0.85) * 0.18;
    targetHeadRotZ = Math.sin(elapsed * 1.2) * 0.05;
    targetLArmZ = 0.15 + Math.sin(elapsed * 2.0) * 0.04;
    targetRArmZ = -0.15 - Math.sin(elapsed * 2.0) * 0.04;
    rig.scarfTail.rotation.x = 0.3 + Math.sin(elapsed * 2.4) * 0.08;
  }

  const speed = 13;
  rig.bodyPivot.position.y = THREE.MathUtils.damp(rig.bodyPivot.position.y, targetBodyY, speed, dt);
  rig.bodyPivot.rotation.x = THREE.MathUtils.damp(rig.bodyPivot.rotation.x, targetBodyTilt, speed, dt);
  rig.headGroup.position.y = THREE.MathUtils.damp(rig.headGroup.position.y, targetHeadY, speed, dt);
  rig.headGroup.rotation.y = THREE.MathUtils.damp(rig.headGroup.rotation.y, targetHeadRotY, speed, dt);
  rig.headGroup.rotation.x = THREE.MathUtils.damp(rig.headGroup.rotation.x, targetHeadRotX, speed, dt);
  rig.headGroup.rotation.z = THREE.MathUtils.damp(rig.headGroup.rotation.z, targetHeadRotZ, speed, dt);
  rig.leftArmPivot.rotation.x = THREE.MathUtils.damp(rig.leftArmPivot.rotation.x, targetLArmX, speed, dt);
  rig.rightArmPivot.rotation.x = THREE.MathUtils.damp(rig.rightArmPivot.rotation.x, targetRArmX, speed, dt);
  rig.leftArmPivot.rotation.z = THREE.MathUtils.damp(rig.leftArmPivot.rotation.z, targetLArmZ, speed, dt);
  rig.rightArmPivot.rotation.z = THREE.MathUtils.damp(rig.rightArmPivot.rotation.z, targetRArmZ, speed, dt);
  rig.leftLegPivot.rotation.x = THREE.MathUtils.damp(rig.leftLegPivot.rotation.x, targetLLegX, speed, dt);
  rig.rightLegPivot.rotation.x = THREE.MathUtils.damp(rig.rightLegPivot.rotation.x, targetRLegX, speed, dt);
  rig.hatGroup.rotation.z = Math.sin(elapsed * 2.4) * 0.03;
  rig.badgeMesh.rotation.y = elapsed * 1.8;
}

export function createNPCCharacter(options: {
  outfitColor: string;
  hairColor?: string;
  isProfessor?: boolean;
  glasses?: boolean;
}): THREE.Group {
  const g = new THREE.Group();
  g.add(createContactShadow(0.54, 0.32));

  const body = new THREE.Group();
  g.add(body);

  const skin = makeMat('#F5C3A2', 0.65, 0.02);
  const outfit = makeMat(options.outfitColor, 0.8, 0.05);
  const hair = makeMat(options.hairColor || (options.isProfessor ? '#CBD5E1' : '#1E293B'), 0.78, 0.05);
  const pants = makeMat('#1E293B', 0.84, 0.05);

  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.2, 6, 10), pants);
  legL.position.set(-0.13, 0.22, 0);
  legL.castShadow = true;
  const legR = legL.clone();
  legR.position.x = 0.13;
  body.add(legL, legR);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.29, options.isProfessor ? 0.58 : 0.48, 16),
    outfit
  );
  torso.position.y = options.isProfessor ? 0.68 : 0.62;
  torso.castShadow = true;
  body.add(torso);

  if (options.isProfessor) {
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.34), makeMat('#1E3A8A', 0.78, 0.08));
    vest.position.set(0, 0.68, 0.05);
    body.add(vest);
  }

  // Cute oversized chibi NPC head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 18), skin);
  head.position.y = options.isProfessor ? 1.24 : 1.14;
  head.castShadow = true;
  body.add(head);

  const cheekMat = makeMat('#FDA4AF', 0.75, 0);
  const chL = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), cheekMat);
  chL.position.set(-0.18, head.position.y - 0.06, 0.28);
  const chR = chL.clone();
  chR.position.x = 0.18;
  body.add(chL, chR);

  const hairMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.355, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hair
  );
  hairMesh.position.y = head.position.y + 0.02;
  hairMesh.rotation.x = -0.2;
  body.add(hairMesh);

  const eyeMat = makeMat('#0F172A', 0.15, 0.1);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), eyeMat);
  eyeL.position.set(-0.12, head.position.y + 0.02, 0.31);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.12;
  body.add(eyeL, eyeR);

  if (options.glasses || options.isProfessor) {
    const rimMat = makeMat('#F59E0B', 0.25, 0.8);
    const glassL = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.013, 8, 16), rimMat);
    glassL.position.set(-0.12, head.position.y + 0.02, 0.33);
    const glassR = glassL.clone();
    glassR.position.x = 0.12;
    body.add(glassL, glassR);
  }

  return g;
}

function createTree(scale = 1, tint = '#22C55E'): THREE.Group {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.26 * scale, 1.3 * scale, 10), makeMat('#78350F', 0.9, 0.02));
  trunk.position.y = 0.65 * scale;
  trunk.castShadow = true;
  tree.add(trunk);

  const leafMat = makeMat(tint, 0.85, 0.02);
  const crown1 = new THREE.Mesh(new THREE.SphereGeometry(0.85 * scale, 14, 12), leafMat);
  crown1.position.y = 1.65 * scale;
  crown1.castShadow = true;
  const crown2 = new THREE.Mesh(new THREE.SphereGeometry(0.62 * scale, 12, 10), leafMat);
  crown2.position.set(0.38 * scale, 2.1 * scale, 0.15 * scale);
  crown2.castShadow = true;
  const crown3 = new THREE.Mesh(new THREE.SphereGeometry(0.58 * scale, 12, 10), leafMat);
  crown3.position.set(-0.35 * scale, 2.0 * scale, -0.15 * scale);
  crown3.castShadow = true;
  tree.add(crown1, crown2, crown3);
  return tree;
}

function createDeskAndChair(x: number, z: number, rotY = 0, deskColor = '#D97706'): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  g.add(createContactShadow(0.75, 0.22));

  const wood = makeMat(deskColor, 0.7, 0.05);
  const metal = makeMat('#475569', 0.38, 0.7);

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 0.78), wood);
  top.position.y = 0.72;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  [
    [-0.54, -0.32],
    [0.54, -0.32],
    [-0.54, 0.32],
    [0.54, 0.32],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), metal);
    leg.position.set(lx, 0.35, lz);
    leg.castShadow = true;
    g.add(leg);
  });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.48), makeMat('#0EA5E9', 0.65, 0.05));
  seat.position.set(0, 0.42, 0.68);
  seat.castShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.42, 0.06), makeMat('#0EA5E9', 0.65, 0.05));
  back.position.set(0, 0.66, 0.9);
  back.castShadow = true;
  g.add(seat, back);

  return g;
}

function createTargetBeacon(target: InteractiveTarget3D, isCollected: boolean): InteractiveMeshEntry {
  const group = new THREE.Group();
  group.position.set(target.position[0], target.position[1], target.position[2]);

  const color = target.color || '#F59E0B';
  const ringMat = new THREE.MeshBasicMaterial({
    color: isCollected ? '#10B981' : color,
    transparent: true,
    opacity: isCollected ? 0.35 : 0.85,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.52, 0.72, 28), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -target.position[1] + 0.035;
  group.add(ring);

  const propGroup = new THREE.Group();
  if (target.type === 'npc') {
    const npc = createNPCCharacter({
      outfitColor: color,
      isProfessor: target.id.includes('gurubk') || target.id.includes('prof'),
      glasses: target.id.includes('gurumapel') || target.id.includes('gurubk') || target.id.includes('prof'),
    });
    propGroup.add(npc);
    const marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.2, 0),
      makeMat(isCollected ? '#10B981' : '#F59E0B', 0.22, 0.65, isCollected ? '#10B981' : '#F59E0B', 0.4)
    );
    marker.position.y = 1.9;
    propGroup.add(marker);
  } else if (target.id === 's1_ball') {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 18), makeMat('#F97316', 0.55, 0.05));
    ball.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.322, 0.02, 6, 20), makeMat('#1E293B', 0.5, 0.1));
    propGroup.add(ball, stripe);
  } else if (target.id === 's1_camera') {
    const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.26), makeMat('#1E293B', 0.45, 0.3));
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.18, 16), makeMat('#38BDF8', 0.15, 0.85));
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.16;
    propGroup.add(camBody, lens);
  } else if (target.id === 's1_book' || target.id === 's4_books' || target.id === 's7_books') {
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.11, 0.34), makeMat('#8B5CF6', 0.7, 0.05));
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.11, 0.32), makeMat('#38BDF8', 0.7, 0.05));
    b2.position.set(0.03, 0.12, 0);
    b2.rotation.y = 0.25;
    const b3 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.3), makeMat('#F59E0B', 0.7, 0.05));
    b3.position.set(-0.02, 0.23, 0);
    b3.rotation.y = -0.2;
    propGroup.add(b1, b2, b3);
  } else if (target.id === 's1_mic') {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.16, 0.7, 12), makeMat('#475569', 0.35, 0.75));
    const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), makeMat('#F59E0B', 0.25, 0.85));
    micHead.position.y = 0.4;
    propGroup.add(stand, micHead);
  } else if (target.id === 's1_brush') {
    const palette = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.045, 16), makeMat('#FDE68A', 0.6, 0.05));
    const brush = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.02, 0.6, 8), makeMat('#EC4899', 0.5, 0.1));
    brush.rotation.z = 0.5;
    brush.position.y = 0.22;
    propGroup.add(palette, brush);
  } else {
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.25, 16), makeMat('#334155', 0.5, 0.4));
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      makeMat(isCollected ? '#10B981' : color, 0.18, 0.45, isCollected ? '#10B981' : color, isCollected ? 0.15 : 0.48)
    );
    gem.position.y = 0.46;
    gem.castShadow = true;
    propGroup.add(pedestal, gem);
  }

  if (isCollected && target.type !== 'npc') {
    propGroup.scale.setScalar(0.68);
  }
  group.add(propGroup);

  const collider = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.85, 2.2, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  collider.position.y = 0.9 - target.position[1];
  collider.layers.set(1);
  collider.userData.targetId = target.id;
  group.add(collider);

  return {
    target,
    group,
    ring,
    baseY: target.position[1],
    collider,
  };
}

export function buildSceneWorld(options: {
  mode: 'splash' | 'hq' | 'map' | 'stage';
  stageId?: StageId;
  targets?: InteractiveTarget3D[];
  collectedIds?: string[];
  stagesProgress?: Record<StageId, StageProgress>;
  classroomClean?: boolean;
  bridgeBuiltCount?: number;
}): WorldBuildResult {
  const worldGroup = new THREE.Group();
  const interactives: InteractiveMeshEntry[] = [];
  const animatedProps: Array<(elapsed: number, dt: number) => void> = [];
  const colliders: Array<{ x: number; z: number; rx: number; rz: number }> = [];
  let bounds = { minX: -7.5, maxX: 7.5, minZ: -6.5, maxZ: 6.5 };

  const addGroundFloor = (w: number, d: number, color: string, accent?: string) => {
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.4, d), makeMat(color, 0.86, 0.03));
    floor.position.y = -0.2;
    floor.receiveShadow = true;
    worldGroup.add(floor);

    if (accent) {
      const rug = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 0.03, d * 0.56), makeMat(accent, 0.9, 0.02));
      rug.position.y = 0.015;
      rug.receiveShadow = true;
      worldGroup.add(rug);
    }
  };

  const addIndoorWalls = (w: number, d: number, wallColor = '#E2E8F0', trimColor = '#1E3A8A') => {
    const h = 3.5;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.3), makeMat(wallColor, 0.85, 0.02));
    backWall.position.set(0, h / 2, -d / 2);
    backWall.receiveShadow = true;
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, d), makeMat(wallColor, 0.85, 0.02));
    leftWall.position.set(-w / 2, h / 2, 0);
    leftWall.receiveShadow = true;
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, d), makeMat(wallColor, 0.85, 0.02));
    rightWall.position.set(w / 2, h / 2, 0);
    rightWall.receiveShadow = true;

    const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.25, 0.34), makeMat(trimColor, 0.6, 0.1));
    trim.position.set(0, 0.125, -d / 2);
    worldGroup.add(backWall, leftWall, rightWall, trim);

    const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 0.12), makeMat('#FFFFFF', 0.4, 0.1));
    windowFrame.position.set(0, 2.0, -d / 2 + 0.14);
    const windowGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(2.9, 1.35),
      makeMat('#7DD3FC', 0.15, 0.2, '#BAE6FD', 0.45)
    );
    windowGlass.position.set(0, 2.0, -d / 2 + 0.21);
    worldGroup.add(windowFrame, windowGlass);
  };

  if (options.mode === 'splash') {
    const lawn = new THREE.Mesh(new THREE.CylinderGeometry(28, 30, 0.8, 48), makeMat('#86EFAC', 0.92, 0.02));
    lawn.position.y = -0.4;
    lawn.receiveShadow = true;
    worldGroup.add(lawn);

    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.5, 0.12, 32), makeMat('#F8FAFC', 0.78, 0.04));
    plaza.position.y = 0.06;
    plaza.receiveShadow = true;
    worldGroup.add(plaza);

    const bldg = new THREE.Group();
    bldg.position.set(0, 0, -6.5);
    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.2, 3.8), makeMat('#F8FAFC', 0.8, 0.05));
    mainBody.position.y = 2.1;
    mainBody.castShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 2.0, 4), makeMat('#0EA5E9', 0.65, 0.1));
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 5.1;
    roof.castShadow = true;
    const tower = new THREE.Mesh(new THREE.BoxGeometry(2.4, 5.8, 2.4), makeMat('#1E3A8A', 0.72, 0.08));
    tower.position.y = 2.9;
    tower.castShadow = true;
    const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.12, 24), makeMat('#FEF3C7', 0.3, 0.1, '#F59E0B', 0.2));
    clockFace.rotation.x = Math.PI / 2;
    clockFace.position.set(0, 4.4, 1.24);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.2, 0.2), makeMat('#F97316', 0.55, 0.12));
    door.position.set(0, 1.1, 1.9);
    bldg.add(mainBody, roof, tower, clockFace, door);
    worldGroup.add(bldg);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 5.2, 10), makeMat('#E2E8F0', 0.3, 0.8));
    pole.position.set(-4.8, 2.6, -2.5);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.04), makeMat('#F59E0B', 0.7, 0.05));
    flag.position.set(-4.2, 4.75, -2.5);
    worldGroup.add(pole, flag);

    [
      [-8, -4],
      [8, -4],
      [-9.5, 2],
      [9.5, 2],
    ].forEach(([tx, tz], i) => {
      const t = createTree(1 + (i % 2) * 0.25, i % 2 === 0 ? '#22C55E' : '#10B981');
      t.position.set(tx, 0, tz);
      worldGroup.add(t);
    });

    animatedProps.push((elapsed) => {
      flag.rotation.y = Math.sin(elapsed * 4.5) * 0.22;
    });
  } else if (options.mode === 'hq') {
    bounds = { minX: -7, maxX: 7, minZ: -6, maxZ: 6 };
    addGroundFloor(16, 14, '#F1F5F9', '#DBEAFE');
    addIndoorWalls(16, 14, '#EFF6FF', '#1E3A8A');

    const hqTargets: InteractiveTarget3D[] = [
      { id: 'hq_prof', label: '👨‍🏫 Profesor BK', subtitle: 'Bicara & Briefing Misi', type: 'npc', position: [-3.8, 0, -3.4], color: '#0EA5E9' },
      { id: 'hq_map', label: '🗺️ Meja Peta 3D', subtitle: 'Buka Mission Map', type: 'station', position: [0, 0.6, -2.0], color: '#F59E0B' },
      { id: 'hq_notebook', label: '📓 Meja Notebook', subtitle: 'Lihat Clue & Materi BK', type: 'station', position: [4.2, 0.7, -3.2], color: '#8B5CF6' },
      { id: 'hq_badges', label: '🏆 Lemari Badge', subtitle: 'Lihat Pencapaian', type: 'station', position: [-4.8, 0.8, 2.2], color: '#10B981' },
      { id: 'hq_portal', label: '🚀 Pintu Misi Aktif', subtitle: 'Langsung ke Stage Berikutnya', type: 'portal', position: [4.6, 0.8, 2.4], color: '#F97316' },
    ];

    const table = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.1, 0.55, 24), makeMat('#1E3A8A', 0.45, 0.2));
    table.position.set(0, 0.275, -2.0);
    table.castShadow = true;
    worldGroup.add(table);
    colliders.push({ x: 0, z: -2.0, rx: 1.4, rz: 1.4 });

    hqTargets.forEach((t) => {
      const entry = createTargetBeacon(t, false);
      worldGroup.add(entry.group);
      interactives.push(entry);
    });

    animatedProps.push((elapsed) => {
      interactives.forEach((item, idx) => {
        if (item.target.type !== 'npc' && item.group.children[1]) {
          item.group.children[1].position.y = 0.25 + Math.sin(elapsed * 2.4 + idx) * 0.08;
          item.group.children[1].rotation.y = elapsed * 0.9;
        }
        item.ring.scale.setScalar(1 + Math.sin(elapsed * 3 + idx) * 0.06);
      });
    });
  } else if (options.mode === 'map') {
    bounds = { minX: -11, maxX: 11, minZ: -8, maxZ: 8 };
    const terrain = new THREE.Mesh(new THREE.CylinderGeometry(24, 26, 0.8, 48), makeMat('#A7F3D0', 0.92, 0.02));
    terrain.position.y = -0.4;
    terrain.receiveShadow = true;
    worldGroup.add(terrain);

    const mapPositions: Array<[StageId, number, number, string, string]> = [
      [1, -7.5, 4.2, '🏀 1. Lapangan Basket', '#0EA5E9'],
      [2, -5.0, -2.5, '🧪 2. Lab Emosi', '#FB7185'],
      [3, -1.5, 3.2, '🌉 3. Sungai Resiliensi', '#F59E0B'],
      [4, 1.2, -3.5, '⚽ 4. Lapangan Bola', '#6366F1'],
      [5, 4.2, 2.8, '🌳 5. Taman Koneksi', '#10B981'],
      [6, 6.8, -2.6, '🔭 6. Observatorium', '#8B5CF6'],
      [7, 8.8, 3.5, '🏫 7. Ruang Kelas 3D', '#14B8A6'],
    ];

    for (let i = 0; i < mapPositions.length - 1; i++) {
      const [, x1, z1] = mapPositions[i];
      const [, x2, z2] = mapPositions[i + 1];
      for (let s = 1; s < 6; s++) {
        const t = s / 6;
        const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 12), makeMat('#F8FAFC', 0.8, 0.05));
        stone.position.set(THREE.MathUtils.lerp(x1, x2, t), 0.04, THREE.MathUtils.lerp(z1, z2, t));
        stone.receiveShadow = true;
        worldGroup.add(stone);
      }
    }

    mapPositions.forEach(([sid, x, z, label, color]) => {
      const prog = options.stagesProgress?.[sid];
      const unlocked = prog?.unlocked ?? sid === 1;
      const completed = prog?.completed ?? false;

      const target: InteractiveTarget3D = {
        id: `map_stage_${sid}`,
        label,
        subtitle: completed ? 'Selesai · Klik Masuk' : unlocked ? 'Terbuka · Klik Masuk' : 'Terkunci',
        type: 'portal',
        position: [x, 0, z],
        collected: completed,
        stageId: sid,
        color: unlocked ? color : '#64748B',
      };

      const entry = createTargetBeacon(target, completed);
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.3, 0.3, 18),
        makeMat(unlocked ? color : '#94A3B8', 0.55, 0.1)
      );
      base.position.y = 0.15;
      base.castShadow = true;
      entry.group.add(base);

      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(0.95, 0.9, 6),
        makeMat(completed ? '#F59E0B' : unlocked ? '#FFFFFF' : '#64748B', 0.45, completed ? 0.65 : 0.1)
      );
      roof.position.y = 1.65;
      roof.castShadow = true;
      entry.group.add(roof);

      worldGroup.add(entry.group);
      interactives.push(entry);
    });

    [
      [-10, -5],
      [-9, 6.5],
      [0, -6.5],
      [0, 6.5],
      [10.5, -5.5],
      [11, 0],
    ].forEach(([tx, tz]) => {
      const t = createTree(0.9, '#22C55E');
      t.position.set(tx, 0, tz);
      worldGroup.add(t);
    });

    animatedProps.push((elapsed) => {
      interactives.forEach((item, idx) => {
        item.ring.scale.setScalar(1 + Math.sin(elapsed * 3.2 + idx) * 0.08);
      });
    });
  } else if (options.mode === 'stage' && options.stageId) {
    const sid = options.stageId;
    const targets = options.targets || [];
    const collected = new Set(options.collectedIds || []);

    if (sid === 1) {
      // STAGE 1: OUTDOOR BASKETBALL COURT & TALENT ARENA!
      const surroundingGrass = new THREE.Mesh(new THREE.CylinderGeometry(24, 26, 0.6, 48), makeMat('#86EFAC', 0.9, 0.02));
      surroundingGrass.position.y = -0.35;
      surroundingGrass.receiveShadow = true;
      worldGroup.add(surroundingGrass);

      const court = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.12, 9.5), makeMat('#FB923C', 0.72, 0.05));
      court.position.y = 0.04;
      court.receiveShadow = true;
      const paintL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.13, 3.6), makeMat('#0284C7', 0.7, 0.05));
      paintL.position.set(-5.3, 0.045, 0);
      const paintR = paintL.clone();
      paintR.position.x = 5.3;
      const centerCircle = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.25, 32), new THREE.MeshBasicMaterial({ color: '#FFFFFF', side: THREE.DoubleSide }));
      centerCircle.rotation.x = -Math.PI / 2;
      centerCircle.position.y = 0.11;
      const centerLine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 9.4), makeMat('#FFFFFF', 0.8, 0));
      centerLine.position.y = 0.105;
      worldGroup.add(court, paintL, paintR, centerCircle, centerLine);

      // Two 3D Basketball Hoops!
      [-6.8, 6.8].forEach((hx) => {
        const hoop = new THREE.Group();
        hoop.position.set(hx, 0, 0);
        const dir = hx < 0 ? 1 : -1;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.3, 12), makeMat('#1E293B', 0.4, 0.7));
        pole.position.y = 1.65;
        pole.castShadow = true;
        const board = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.15, 1.7), makeMat('#FFFFFF', 0.3, 0.1));
        board.position.set(dir * 0.45, 2.85, 0);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 10, 20), makeMat('#EA580C', 0.3, 0.6));
        rim.rotation.x = Math.PI / 2;
        rim.position.set(dir * 0.85, 2.48, 0);
        hoop.add(pole, board, rim);
        worldGroup.add(hoop);
      });

      // Bleachers & trees around the court
      const bleacher = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.65, 1.2), makeMat('#38BDF8', 0.65, 0.05));
      bleacher.position.set(0, 0.32, 5.8);
      bleacher.castShadow = true;
      worldGroup.add(bleacher);

      [
        [-8.5, -5.5],
        [8.5, -5.5],
        [-8.5, 5.5],
        [8.5, 5.5],
      ].forEach(([tx, tz]) => {
        const tree = createTree(1.05, '#22C55E');
        tree.position.set(tx, 0, tz);
        worldGroup.add(tree);
      });
    } else if (sid === 2) {
      // STAGE 2: FUTURISTIC EMOTION LABORATORY!
      addGroundFloor(16, 14, '#1E1B4B', '#312E81');
      addIndoorWalls(16, 14, '#312E81', '#EC4899');

      // Lab glassware & glowing floor rings
      targets.forEach((t) => {
        const pad = new THREE.Mesh(
          new THREE.CylinderGeometry(1.25, 1.35, 0.14, 24),
          makeMat(t.color || '#38BDF8', 0.3, 0.3, t.color, 0.35)
        );
        pad.position.set(t.position[0], 0.07, t.position[2]);
        worldGroup.add(pad);

        // Glass lab tube halo
        const halo = new THREE.Mesh(
          new THREE.TorusGeometry(1.05, 0.04, 10, 28),
          makeMat(t.color || '#38BDF8', 0.2, 0.6, t.color, 0.6)
        );
        halo.rotation.x = Math.PI / 2;
        halo.position.set(t.position[0], 0.16, t.position[2]);
        worldGroup.add(halo);
      });

      // Central sci-fi lab analyzer console
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(0.9, 1.1, 0.75, 16),
        makeMat('#0F172A', 0.3, 0.7, '#818CF8', 0.25)
      );
      core.position.set(0, 0.38, 0.4);
      worldGroup.add(core);
      colliders.push({ x: 0, z: 0.4, rx: 1.15, rz: 1.15 });
    } else if (sid === 3) {
      // STAGE 3: RIVER CANYON & REBUILDING BRIDGE!
      const leftBank = new THREE.Mesh(new THREE.BoxGeometry(13, 1.2, 20), makeMat('#86EFAC', 0.9, 0.02));
      leftBank.position.set(-7.0, -0.6, 0);
      leftBank.receiveShadow = true;
      const rightBank = new THREE.Mesh(new THREE.BoxGeometry(11, 1.2, 20), makeMat('#6EE7B7', 0.9, 0.02));
      rightBank.position.set(9.0, -0.6, 0);
      rightBank.receiveShadow = true;
      const river = new THREE.Mesh(
        new THREE.PlaneGeometry(9, 26),
        makeMat('#0284C7', 0.15, 0.35, '#38BDF8', 0.35)
      );
      river.rotation.x = -Math.PI / 2;
      river.position.set(1.8, -0.45, 0);
      worldGroup.add(leftBank, rightBank, river);

      const builtCount = options.bridgeBuiltCount ?? 0;
      for (let i = 0; i < 5; i++) {
        const seg = new THREE.Group();
        seg.position.set(-0.2 + i * 0.95, 0, 0);
        const plank = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.18, 1.9), makeMat('#D97706', 0.72, 0.05));
        plank.position.y = 0.09;
        plank.castShadow = true;
        const railL = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.55, 0.08), makeMat('#92400E', 0.75, 0.05));
        railL.position.set(0, 0.36, -0.9);
        const railR = railL.clone();
        railR.position.z = 0.9;
        seg.add(plank, railL, railR);
        seg.visible = i < builtCount;
        worldGroup.add(seg);
      }

      [
        [-6.2, -5.0],
        [-6.5, 4.8],
        [6.2, -4.5],
        [6.4, 4.5],
      ].forEach(([tx, tz]) => {
        const t = createTree(1.05, '#10B981');
        t.position.set(tx, 0, tz);
        worldGroup.add(t);
      });

      animatedProps.push((elapsed) => {
        river.position.z = Math.sin(elapsed * 0.8) * 0.6;
      });
    } else if (sid === 4) {
      // STAGE 4: SOCCER FIELD & RUNNING TRACK (LAPANGAN SEPAK BOLA)!
      const trackOuter = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.08, 13.5), makeMat('#E11D48', 0.85, 0.03));
      trackOuter.position.y = 0.01;
      trackOuter.receiveShadow = true;
      const pitch = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.12, 9.2), makeMat('#16A34A', 0.88, 0.02));
      pitch.position.y = 0.04;
      pitch.receiveShadow = true;
      const midLine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 9.1), makeMat('#FFFFFF', 0.8, 0));
      midLine.position.y = 0.11;
      const centerRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.3, 32), new THREE.MeshBasicMaterial({ color: '#FFFFFF', side: THREE.DoubleSide }));
      centerRing.rotation.x = -Math.PI / 2;
      centerRing.position.y = 0.11;
      worldGroup.add(trackOuter, pitch, midLine, centerRing);

      // Two 3D Soccer Goals!
      [-6.5, 6.5].forEach((gx) => {
        const goal = new THREE.Group();
        goal.position.set(gx, 0, 0);
        const postMat = makeMat('#FFFFFF', 0.35, 0.2);
        const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 10), postMat);
        postL.position.set(0, 0.9, -1.4);
        const postR = postL.clone();
        postR.position.z = 1.4;
        const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 10), postMat);
        crossbar.rotation.x = Math.PI / 2;
        crossbar.position.set(0, 1.8, 0);
        goal.add(postL, postR, crossbar);
        worldGroup.add(goal);
      });
    } else if (sid === 5) {
      // STAGE 5: SCHOOL GARDEN & FOUNTAIN PARK!
      const grass = new THREE.Mesh(new THREE.CylinderGeometry(24, 26, 0.8, 48), makeMat('#86EFAC', 0.9, 0.02));
      grass.position.y = -0.4;
      grass.receiveShadow = true;
      worldGroup.add(grass);

      const stonePath = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 6.0, 0.08, 32), makeMat('#FEF3C7', 0.85, 0.03));
      stonePath.position.y = 0.04;
      stonePath.receiveShadow = true;
      worldGroup.add(stonePath);

      const fountainBase = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 0.45, 20), makeMat('#E2E8F0', 0.6, 0.1));
      fountainBase.position.set(0.2, 0.225, 0.2);
      const water = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.48, 20), makeMat('#38BDF8', 0.15, 0.2));
      water.position.set(0.2, 0.24, 0.2);
      worldGroup.add(fountainBase, water);
      colliders.push({ x: 0.2, z: 0.2, rx: 1.35, rz: 1.35 });

      [
        [-6.5, -5.0],
        [6.5, -4.8],
        [-6.8, 4.5],
        [6.8, 4.5],
      ].forEach(([tx, tz], i) => {
        const tree = createTree(1.1, i % 2 === 0 ? '#10B981' : '#F472B6');
        tree.position.set(tx, 0, tz);
        worldGroup.add(tree);
      });
    } else if (sid === 6) {
      // STAGE 6: OBSERVATORY & COLLABORATION HUB!
      const deck = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 10, 0.5, 36), makeMat('#F5F3FF', 0.75, 0.08));
      deck.position.y = -0.25;
      deck.receiveShadow = true;
      const centerPad = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.2, 0.12, 28), makeMat('#7C3AED', 0.4, 0.3, '#8B5CF6', 0.2));
      centerPad.position.y = 0.06;
      const holoRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.45, 0.06, 10, 36),
        makeMat('#A78BFA', 0.2, 0.7, '#A78BFA', 0.5)
      );
      holoRing.rotation.x = Math.PI / 2;
      holoRing.position.y = 0.45;
      worldGroup.add(deck, centerPad, holoRing);

      // Glowing floor beam paths connecting center to 4 corners
      [
        [-4.6, -3.0],
        [4.6, -3.0],
        [-4.6, 3.2],
        [4.6, 3.2],
      ].forEach(([px, pz]) => {
        const len = Math.hypot(px, pz);
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, len), makeMat('#C4B5FD', 0.3, 0.4, '#8B5CF6', 0.35));
        beam.position.set(px / 2, 0.03, pz / 2);
        beam.rotation.y = Math.atan2(px, pz);
        worldGroup.add(beam);
      });

      animatedProps.push((elapsed) => {
        holoRing.rotation.z = elapsed * 0.7;
      });
    } else if (sid === 7) {
      // STAGE 7: FULL 3D SCHOOL CLASSROOM!
      addGroundFloor(16, 14, options.classroomClean ? '#ECFDF5' : '#F1F5F9', options.classroomClean ? '#A7F3D0' : '#E2E8F0');
      addIndoorWalls(16, 14, options.classroomClean ? '#F0FDF4' : '#E2E8F0', options.classroomClean ? '#0D9488' : '#475569');

      // Green chalkboard
      const board = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.65, 0.14), makeMat('#065F46', 0.7, 0.05));
      board.position.set(0, 2.0, -6.78);
      worldGroup.add(board);

      if (options.classroomClean) {
        [-3.0, 0, 3.0].forEach((dx) => {
          [-2.2, 1.4].forEach((dz) => {
            worldGroup.add(createDeskAndChair(dx, dz, 0, '#14B8A6'));
          });
        });
        const student1 = createNPCCharacter({ outfitColor: '#0EA5E9' });
        student1.position.set(-3.0, 0, -1.5);
        const student2 = createNPCCharacter({ outfitColor: '#F59E0B' });
        student2.position.set(3.0, 0, -1.5);
        worldGroup.add(student1, student2);
      } else {
        worldGroup.add(createDeskAndChair(-1.4, 1.2, 0.65, '#F59E0B'));
        worldGroup.add(createDeskAndChair(2.8, -1.8, -0.4, '#D97706'));
        worldGroup.add(createDeskAndChair(-3.8, -1.2, 0.3, '#D97706'));
      }
    }

    targets.forEach((t) => {
      const entry = createTargetBeacon(t, collected.has(t.id));
      worldGroup.add(entry.group);
      interactives.push(entry);
    });

    animatedProps.push((elapsed) => {
      interactives.forEach((item, idx) => {
        if (item.target.type !== 'npc' && item.group.children[1]) {
          item.group.children[1].position.y = Math.sin(elapsed * 2.8 + idx) * 0.11;
          item.group.children[1].rotation.y = elapsed * 1.1;
        } else if (item.target.type === 'npc' && item.group.children[1]) {
          item.group.children[1].position.y = Math.abs(Math.sin(elapsed * 2.4 + idx)) * 0.06;
        }
        item.ring.scale.setScalar(1 + Math.sin(elapsed * 3.5 + idx) * 0.09);
      });
    });
  }

  return {
    worldGroup,
    interactives,
    animatedProps,
    colliders,
    bounds,
  };
}
