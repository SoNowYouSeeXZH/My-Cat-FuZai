import { DynamicDrawUsage } from 'three';

export const BAND_SETTLE_DISTANCE = 0.0001;

export function getMotionDelta(delta, continuous) {
  if (!continuous || !Number.isFinite(delta)) return 0;
  return Math.max(0, Math.min(delta, 1 / 30));
}

export function getBandLerpAlpha(distance, delta, minSpeed, maxSpeed) {
  const reach = Math.max(0.1, Math.min(1, distance));
  return Math.min(1, delta * (minSpeed + reach * (maxSpeed - minSpeed)));
}

export function areBodiesSleeping(bodies) {
  return bodies.length > 0 && bodies.every(body => body && body.isSleeping());
}

// MeshLine's setPoints() reallocates arrays for every attribute. Keep its
// topology/UVs/widths and only rewrite the three position-dependent buffers.
export function updateBandGeometry(geometry, curve, samples) {
  const last = samples.length - 1;
  for (let index = 0; index <= last; index++) {
    curve.getPoint(index / last, samples[index]);
  }
  const closed = samples[0].equals(samples[last]);

  if (geometry.getAttribute('position')?.count !== samples.length * 2) {
    geometry.setPoints(samples);
    geometry.userData.lanyardClosed = closed;
    for (const name of ['position', 'previous', 'next']) {
      geometry.getAttribute(name).setUsage(DynamicDrawUsage);
    }
    return true;
  }

  const position = geometry.getAttribute('position');
  const previous = geometry.getAttribute('previous');
  const next = geometry.getAttribute('next');
  const changed = geometry.userData.lanyardClosed !== closed || samples.some((point, index) => {
    const offset = index * 6;
    return Math.abs(position.array[offset] - point.x) > 0.000001 ||
      Math.abs(position.array[offset + 1] - point.y) > 0.000001 ||
      Math.abs(position.array[offset + 2] - point.z) > 0.000001;
  });
  if (!changed) return false;

  geometry.userData.lanyardClosed = closed;
  for (let index = 0; index <= last; index++) {
    const point = samples[index];
    const before = samples[index > 0 ? index - 1 : closed ? last - 1 : 0];
    const after = samples[index < last ? index + 1 : closed ? 1 : last];
    for (let side = 0; side < 2; side++) {
      const offset = index * 6 + side * 3;
      position.array[offset] = point.x;
      position.array[offset + 1] = point.y;
      position.array[offset + 2] = point.z;
      previous.array[offset] = before.x;
      previous.array[offset + 1] = before.y;
      previous.array[offset + 2] = before.z;
      next.array[offset] = after.x;
      next.array[offset + 1] = after.y;
      next.array[offset + 2] = after.z;
    }
  }
  position.needsUpdate = previous.needsUpdate = next.needsUpdate = true;
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();
  return true;
}
