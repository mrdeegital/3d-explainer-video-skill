import * as THREE from "three";

export type Vec3 = readonly [number, number, number];

export const clamp = (val: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, val));

export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

export const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

export const lerpVec3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

/**
 * Transforms a local 3D anchor coordinate into world space using Euler XYZ
 * rotation + translation so 2D SVG callout leader lines stay locked to rotating parts.
 */
export function localToWorld(
  localPos: Vec3,
  groupPos: Vec3,
  groupRot: Vec3,
): Vec3 {
  const v = new THREE.Vector3(localPos[0], localPos[1], localPos[2]);
  v.applyEuler(new THREE.Euler(groupRot[0], groupRot[1], groupRot[2], "XYZ"));
  v.add(new THREE.Vector3(groupPos[0], groupPos[1], groupPos[2]));
  return [v.x, v.y, v.z];
}

/**
 * Projects a 3D world position deterministically into 2D pixel coordinates
 * matching the Remotion <ThreeCanvas> PerspectiveCamera.
 */
export function projectWorldToScreen(
  worldPos: Vec3,
  cameraPos: Vec3,
  cameraTarget: Vec3,
  width: number,
  height: number,
  fov: number,
): { x: number; y: number; visible: boolean } {
  const cam = new THREE.PerspectiveCamera(fov, width / height, 0.1, 100);
  cam.position.set(cameraPos[0], cameraPos[1], cameraPos[2]);
  cam.lookAt(cameraTarget[0], cameraTarget[1], cameraTarget[2]);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();

  const v = new THREE.Vector3(worldPos[0], worldPos[1], worldPos[2]).project(
    cam,
  );
  return {
    x: (v.x * 0.5 + 0.5) * width,
    y: (-v.y * 0.5 + 0.5) * height,
    visible: v.z >= -1 && v.z <= 1,
  };
}
