import assert from 'node:assert/strict';
import test from 'node:test';
import { Vector3 } from 'three';
import { MeshLineGeometry } from 'meshline';
import { updateBandGeometry } from './lanyard-motion.mjs';

test('near-coincident endpoints becoming closed update both adjacency buffers', () => {
  const points = [
    new Vector3(0, 0, 0),
    new Vector3(1, 0, 0),
    new Vector3(1, 1, 0),
    new Vector3(0.0000005, 0, 0),
  ];
  const curve = {
    getPoint(t, target) {
      return target.copy(points[Math.round(t * (points.length - 1))]);
    },
  };
  const samples = points.map(() => new Vector3());
  const geometry = new MeshLineGeometry();
  const reference = new MeshLineGeometry();
  updateBandGeometry(geometry, curve, samples);

  for (const endX of [0, 0.0000005, 0]) {
    points[3].x = endX;
    assert.equal(updateBandGeometry(geometry, curve, samples), true);
    reference.setPoints(points);
    for (const name of ['position', 'previous', 'next']) {
      assert.deepEqual(geometry.getAttribute(name).array, reference.getAttribute(name).array, name);
    }
  }
  assert.equal(updateBandGeometry(geometry, curve, samples), false);
  geometry.dispose();
  reference.dispose();
});
