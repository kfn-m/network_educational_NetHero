import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const PALETTE = ['#22d3ee', '#8b5cf6', '#f59e0b', '#34d399'];

function makeRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function buildNetwork(count = 26) {
  const random = makeRandom(42);
  const nodes = [];
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * golden;
    const radius = 2.1 + (random() - 0.5) * 0.32;
    nodes.push(
      new THREE.Vector3(
        Math.cos(theta) * ring * radius,
        y * radius * 0.92,
        Math.sin(theta) * ring * radius
      )
    );
  }

  const links = [];
  nodes.forEach((node, i) => {
    const nearest = nodes
      .map((other, j) => ({ j, distance: node.distanceTo(other) }))
      .filter((entry) => entry.j !== i)
      .sort((a, b) => a.distance - b.distance);

    for (let k = 0; k < 2; k += 1) {
      const j = nearest[k].j;
      if (j > i) links.push([i, j]);
    }
  });

  return { nodes, links };
}

function buildPackets(links) {
  const random = makeRandom(7);
  return Array.from({ length: 18 }, () => ({
    link: links[Math.floor(random() * links.length)],
    t: random(),
    speed: 0.05 + random() * 0.1,
    offset: random() * 0.16,
  }));
}

function CameraFit() {
  const { camera, size } = useThree();

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    camera.position.z = aspect < 1 ? Math.min(12.5, 7 / Math.max(0.52, aspect * 1.1)) : 6.8;
    camera.updateProjectionMatrix();
  }, [camera, size]);

  return null;
}

function Network({ still }) {
  const group = useRef(null);
  const packetsRef = useRef(null);
  const initialised = useRef(false);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const { nodes, links } = useMemo(() => buildNetwork(26), []);
  const packets = useMemo(() => buildPackets(links), [links]);

  const lineGeometry = useMemo(() => {
    const points = links.flatMap(([a, b]) => [nodes[a], nodes[b]]);
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [links, nodes]);

  const placePackets = () => {
    if (!packetsRef.current) return;
    packets.forEach((packet, i) => {
      const [a, b] = packet.link;
      dummy.position.lerpVectors(nodes[a], nodes[b], packet.t);
      dummy.position.y += Math.sin(packet.t * Math.PI) * 0.18;
      dummy.scale.setScalar(0.035 + Math.sin(packet.t * Math.PI) * 0.02);
      dummy.updateMatrix();
      packetsRef.current.setMatrixAt(i, dummy.matrix);
    });
    packetsRef.current.instanceMatrix.needsUpdate = true;
  };

  useFrame((state, delta) => {
    if (!initialised.current) {
      placePackets();
      initialised.current = true;
    }
    if (still) return;

    const mesh = group.current;
    if (!mesh) return;

    mesh.rotation.y += Math.min(delta, 0.05) * 0.055;
    mesh.rotation.x += (state.pointer.y * 0.12 - mesh.rotation.x) * 0.03;
    mesh.position.x += (state.pointer.x * 0.3 - mesh.position.x) * 0.035;
    mesh.position.y += (state.pointer.y * 0.2 - mesh.position.y) * 0.035;

    packets.forEach((packet, i) => {
      packet.t = (packet.t + delta * packet.speed) % 1;
      const [a, b] = packet.link;
      dummy.position.lerpVectors(nodes[a], nodes[b], packet.t);
      dummy.position.y += Math.sin(packet.t * Math.PI) * 0.18;
      dummy.scale.setScalar(0.032 + Math.sin(packet.t * Math.PI) * 0.022);
      dummy.updateMatrix();
      packetsRef.current.setMatrixAt(i, dummy.matrix);
    });
    packetsRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={group}>
      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial
          color="#67e8f9"
          transparent
          opacity={0.16}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>

      {nodes.map((position, i) => (
        <mesh key={i} position={position}>
          <sphereGeometry args={[0.042 + (i % 3) * 0.007, 14, 14]} />
          <meshStandardMaterial
            color="#0a1422"
            emissive={PALETTE[i % PALETTE.length]}
            emissiveIntensity={1.5}
            roughness={0.35}
            metalness={0.45}
          />
        </mesh>
      ))}

      <instancedMesh ref={packetsRef} args={[null, null, packets.length]}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial color="#e6fdff" toneMapped={false} />
      </instancedMesh>

      <mesh>
        <icosahedronGeometry args={[2.48, 1]} />
        <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.055} />
      </mesh>

      <mesh>
        <sphereGeometry args={[2.7, 32, 32]} />
        <meshBasicMaterial
          color="#8b5cf6"
          transparent
          opacity={0.035}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export default function HeroScene() {
  const still = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  return (
    <Canvas
      dpr={[1, 1.6]}
      camera={{ position: [0, 0, 7], fov: 44, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      frameloop={still ? 'demand' : 'always'}
    >
      <CameraFit />
      <ambientLight intensity={1.1} />
      <pointLight position={[5, 4, 6]} intensity={34} color="#22d3ee" distance={22} />
      <pointLight position={[-5, -3, 4]} intensity={26} color="#8b5cf6" distance={22} />
      <Network still={still} />
    </Canvas>
  );
}
