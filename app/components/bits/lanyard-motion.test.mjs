import assert from 'node:assert/strict';
import test from 'node:test';
import { CatmullRomCurve3, Vector3 } from 'three';
import { MeshLineGeometry } from 'meshline';
import {
  areBodiesSleeping,
  getBandLerpAlpha,
  getMotionDelta,
  updateBandGeometry,
} from './lanyard-motion.mjs';

function makeCurve() {
  const curve = new CatmullRomCurve3([
    new Vector3(0, -1, 0),
    new Vector3(0.4, 0, 0.1),
    new Vector3(0.2, 1, 0),
    new Vector3(0, 2, 0),
  ]);
  curve.curveType = 'chordal';
  return curve;
}

function assertSameGeometry(actual, expected) {
  for (const name of ['position', 'previous', 'next', 'side', 'width', 'uv', 'counters']) {
    assert.deepEqual(actual.getAttribute(name).array, expected.getAttribute(name).array, name);
  }
  assert.deepEqual(actual.index.array, expected.index.array);
  assert.deepEqual(actual.boundingBox, expected.boundingBox);
  assert.deepEqual(actual.boundingSphere, expected.boundingSphere);
}

test('motion resumes without consuming idle/background time', () => {
  assert.equal(getMotionDelta(30, false), 0);
  assert.equal(getMotionDelta(30, true), 1 / 30);
  assert.equal(getMotionDelta(1 / 60, true), 1 / 60);
  assert.equal(getMotionDelta(Number.NaN, true), 0);
  assert.equal(getMotionDelta(-1, true), 0);
});

test('lerp retains the original speed and cannot overshoot', () => {
  assert.equal(getBandLerpAlpha(0.01, 1 / 60, 0, 50), 5 / 60);
  assert.equal(getBandLerpAlpha(3, 1 / 30, 0, 50), 1);
  assert.equal(getBandLerpAlpha(1, 0, 0, 50), 0);
});

test('idle requires every dynamic body to be present and asleep', () => {
  const sleeping = { isSleeping: () => true };
  const active = { isSleeping: () => false };
  assert.equal(areBodiesSleeping([]), false);
  assert.equal(areBodiesSleeping([sleeping, undefined]), false);
  assert.equal(areBodiesSleeping([sleeping, active]), false);
  assert.equal(areBodiesSleeping([sleeping, sleeping]), true);
});

test('buffer reuse produces exactly the MeshLine geometry for a moving rope', () => {
  const curve = makeCurve();
  const samples = Array.from({ length: 33 }, () => new Vector3());
  const geometry = new MeshLineGeometry();
  const reference = new MeshLineGeometry();
  updateBandGeometry(geometry, curve, samples);
  const attributes = { ...geometry.attributes };
  const arrays = Object.fromEntries(Object.entries(attributes).map(([name, attr]) => [name, attr.array]));
  const index = geometry.index;
  for (let frame = 0; frame < 20; frame++) {
    curve.points[1].x = Math.sin(frame / 3);
    updateBandGeometry(geometry, curve, samples);
    reference.setPoints(curve.getPoints(32));
    assertSameGeometry(geometry, reference);
    for (const name of Object.keys(attributes)) {
      assert.equal(geometry.getAttribute(name), attributes[name], name);
      assert.equal(geometry.getAttribute(name).array, arrays[name], name);
    }
    assert.equal(geometry.index, index);
  }
  geometry.dispose();
  reference.dispose();
});

test('unchanged geometry does not upload buffers again', () => {
  const curve = makeCurve();
  const samples = Array.from({ length: 33 }, () => new Vector3());
  const geometry = new MeshLineGeometry();
  updateBandGeometry(geometry, curve, samples);
  const versions = Object.fromEntries(
    Object.entries(geometry.attributes).map(([name, attr]) => [name, attr.version])
  );
  assert.equal(updateBandGeometry(geometry, curve, samples), false);
  for (const name of Object.keys(versions)) {
    assert.equal(geometry.getAttribute(name).version, versions[name], name);
  }
  geometry.dispose();
});

test('resizing sample count rebuilds once and then reuses the new buffers', () => {
  const curve = makeCurve();
  const geometry = new MeshLineGeometry();
  const small = Array.from({ length: 17 }, () => new Vector3());
  const large = Array.from({ length: 33 }, () => new Vector3());
  updateBandGeometry(geometry, curve, small);
  updateBandGeometry(geometry, curve, large);
  assert.equal(geometry.getAttribute('position').count, 66);
  const position = geometry.getAttribute('position');
  assert.equal(updateBandGeometry(geometry, curve, large), false);
  assert.equal(geometry.getAttribute('position'), position);
  geometry.dispose();
});
