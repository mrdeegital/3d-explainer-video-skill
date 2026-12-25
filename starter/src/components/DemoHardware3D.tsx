import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { Vec3 } from "../data/mathUtils";
import {
  createBrushedMetalRoughnessMap,
  createMoldedABSRoughnessMap,
  createPCBAlbedoMap,
} from "./pbrTextures";

interface DemoHardware3DProps {
  readonly position: Vec3;
  readonly rotation: Vec3;
  readonly explodeProgress: number;
  readonly pulseIntensity: number;
}

function createRoundedRectShape(
  width: number,
  height: number,
  radius: number,
): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  s.moveTo(-hw + radius, -hh);
  s.lineTo(hw - radius, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + radius);
  s.lineTo(hw, hh - radius);
  s.quadraticCurveTo(hw, hh, hw - radius, hh);
  s.lineTo(-hw + radius, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - radius);
  s.lineTo(-hw, -hh + radius);
  s.quadraticCurveTo(-hw, -hh, -hw + radius, -hh);
  return s;
}

/**
 * Procedural 3D hardware cutaway starter demonstrating:
 * - Sculpted beveled ExtrudeGeometry enclosure halves
 * - Helical copper coil TubeGeometry
 * - Deterministic Mulberry32 PBR textures (EDM ABS, brushed aluminum, FR4 PCB)
 * - React key shader-state recompilation on transparent cutaway transition
 * - Strict WebGL .dispose() cleanup in useEffect
 */
export const DemoHardware3D: React.FC<DemoHardware3DProps> = ({
  position,
  rotation,
  explodeProgress,
  pulseIntensity,
}) => {
  const { shellGeo, bezelGeo, coilGeo, absRoughMap, metalRoughMap, pcbMap } =
    useMemo(() => {
      // Sculpted outer enclosure shell with recessed optical window
      const outer = createRoundedRectShape(1.56, 2.36, 0.34);
      const lensHole = new THREE.Path();
      lensHole.absarc(0, 0.44, 0.34, 0, Math.PI * 2, true);
      outer.holes.push(lensHole);

      const shell = new THREE.ExtrudeGeometry(outer, {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.055,
        bevelSegments: 5,
        curveSegments: 24,
      });
      shell.center();

      // Brushed aluminum precision ring around sensor lens
      const ring = new THREE.Shape();
      ring.absarc(0, 0, 0.41, 0, Math.PI * 2, false);
      const ringHole = new THREE.Path();
      ringHole.absarc(0, 0, 0.33, 0, Math.PI * 2, true);
      ring.holes.push(ringHole);

      const bezel = new THREE.ExtrudeGeometry(ring, {
        depth: 0.09,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.015,
        bevelSegments: 3,
        curveSegments: 36,
      });
      bezel.center();

      // Helical copper electromagnetic coil
      const pts: THREE.Vector3[] = [];
      const turns = 6;
      const samples = 120;
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const theta = u * turns * Math.PI * 2;
        const radius = 0.27;
        const z = (u - 0.5) * 0.32;
        pts.push(
          new THREE.Vector3(Math.cos(theta) * radius, Math.sin(theta) * radius, z),
        );
      }
      const coil = new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(pts),
        140,
        0.024,
        10,
        false,
      );

      return {
        shellGeo: shell,
        bezelGeo: bezel,
        coilGeo: coil,
        absRoughMap: createMoldedABSRoughnessMap(1337),
        metalRoughMap: createBrushedMetalRoughnessMap(4242),
        pcbMap: createPCBAlbedoMap(9001),
      };
    }, []);

  useEffect(() => {
    return () => {
      shellGeo.dispose();
      bezelGeo.dispose();
      coilGeo.dispose();
      absRoughMap.dispose();
      metalRoughMap.dispose();
      pcbMap.dispose();
    };
  }, [shellGeo, bezelGeo, coilGeo, absRoughMap, metalRoughMap, pcbMap]);

  const isCutaway = explodeProgress > 0.02;
  const frontShellZ = 0.24 + explodeProgress * 0.92;
  const backShellZ = -0.24 - explodeProgress * 0.62;
  const coilZ = 0.05 + explodeProgress * 0.36;
  const pcbZ = -0.04 - explodeProgress * 0.14;
  const shellOpacity = isCutaway ? Math.max(0.32, 1 - explodeProgress * 0.65) : 1;

  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
    >
      {/* Front ABS Housing Shell (translucent cutaway on explode) */}
      <group position={[0, 0, frontShellZ]}>
        <mesh geometry={shellGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            key={isCutaway ? "front-shell-cut" : "front-shell-solid"}
            color={isCutaway ? "#475569" : "#242a34"}
            metalness={0.0}
            roughness={0.46}
            roughnessMap={absRoughMap}
            clearcoat={0.28}
            clearcoatRoughness={0.32}
            transparent={isCutaway}
            opacity={shellOpacity}
            depthWrite={!isCutaway}
          />
        </mesh>

        {/* Brushed Aluminum Bezel Ring */}
        <mesh geometry={bezelGeo} position={[0, 0.44, 0.15]} castShadow>
          <meshPhysicalMaterial
            color="#e2e8f0"
            metalness={1.0}
            roughness={0.26}
            roughnessMap={metalRoughMap}
            anisotropy={0.72}
          />
        </mesh>

        {/* Front Clear Polycarbonate Window */}
        <mesh position={[0, 0.44, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.33, 0.33, 0.03, 36]} />
          <meshPhysicalMaterial
            color="#e0f2fe"
            metalness={0.0}
            roughness={0.08}
            transparent
            opacity={0.38}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Internal Copper Electromagnetic Coil + Optical Sensor Core */}
      <group position={[0, 0.44, coilZ]}>
        <mesh geometry={coilGeo} castShadow>
          <meshStandardMaterial
            color="#c86d28"
            metalness={0.92}
            roughness={0.24}
            envMapIntensity={1.2}
          />
        </mesh>

        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.17, 0.17, 0.24, 32]} />
          <meshStandardMaterial
            color="#0284c7"
            emissive="#38bdf8"
            emissiveIntensity={pulseIntensity}
            roughness={0.22}
            metalness={0.0}
          />
        </mesh>
      </group>

      {/* Internal FR4 Control PCB + MCU + SMD Components */}
      <group position={[0, -0.06, pcbZ]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.26, 1.96, 0.07]} />
          <meshPhysicalMaterial
            map={pcbMap}
            metalness={0.12}
            roughness={0.38}
            clearcoat={0.25}
            clearcoatRoughness={0.32}
          />
        </mesh>

        {/* Main QFN Controller IC */}
        <mesh position={[0, -0.34, 0.065]} castShadow>
          <boxGeometry args={[0.42, 0.42, 0.06]} />
          <meshStandardMaterial
            color="#1e293b"
            metalness={0.08}
            roughness={0.48}
          />
        </mesh>

        {/* Gold-Plated Contact Strip */}
        {[-0.24, -0.08, 0.08, 0.24].map((xPos, idx) => (
          <mesh key={idx} position={[xPos, -0.84, 0.055]}>
            <boxGeometry args={[0.09, 0.14, 0.04]} />
            <meshStandardMaterial
              color="#f5ce54"
              metalness={0.95}
              roughness={0.22}
            />
          </mesh>
        ))}
      </group>

      {/* Rear ABS Enclosure Shell */}
      <mesh
        geometry={shellGeo}
        position={[0, 0, backShellZ]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color="#262c36"
          metalness={0.0}
          roughness={0.48}
          roughnessMap={absRoughMap}
          clearcoat={0.22}
          clearcoatRoughness={0.34}
        />
      </mesh>
    </group>
  );
};
