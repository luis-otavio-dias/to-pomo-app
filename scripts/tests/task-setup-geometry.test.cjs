const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');
const profiles = require('../../assets/sketch-card/task-setup-profiles.json');
const moduleExports = {};
vm.runInNewContext(ts.transpileModule(readFileSync('src/components/ui/task-setup-geometry.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText, { exports: moduleExports, require: () => profiles });
const { createTaskSetupPath } = moduleExports;
const numbers = (path) => path.match(/-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/gi).map(Number);
for (const state of ['expanded', 'collapsed']) {
  test(`${state}: reference size preserves the original Figma vector`, () => {
    const source = profiles[state];
    const actual = numbers(createTaskSetupPath(source.width, source.height, state));
    numbers(source.path).forEach((n, i) => assert.ok(Math.abs(n - actual[i]) < 0.000001));
  });
  test(`${state}: resizing preserves fixed corner bands and deterministic artwork`, () => {
    const source = profiles[state];
    const before = numbers(source.path);
    for (const [width, height] of [[280, source.height], [350, source.height + 150]]) {
      const path = createTaskSetupPath(width, height, state), after = numbers(path);
      assert.equal(path, createTaskSetupPath(width, height, state));
      for (const i of [0, ...Array.from({ length: (before.length - 2) / 6 }, (_, k) => 6 + k * 6)]) {
        for (let axis = 0; axis < 2; axis++) {
          const n = before[i + axis], length = axis ? source.height : source.width;
          const delta = axis ? height - source.height : width - source.width;
          const band = axis ? 22 : 40;
          if (n <= band) assert.ok(Math.abs(n - after[i + axis]) < 0.000001);
          if (n >= length - band) assert.ok(Math.abs(n + delta - after[i + axis]) < 0.000001);
        }
      }
      // Every cubic keeps the source direction/length of both tangent handles.
      // Anchor-adjacent handles move together, even when the center grows.
      let start = before.slice(0, 2), movedStart = after.slice(0, 2);
      for (let i = 2; i < before.length; i += 6) {
        for (let axis = 0; axis < 2; axis++) {
          assert.ok(Math.abs((before[i + axis] - start[axis]) - (after[i + axis] - movedStart[axis])) < 0.000002);
          assert.ok(Math.abs((before[i + 4 + axis] - before[i + 2 + axis]) - (after[i + 4 + axis] - after[i + 2 + axis])) < 0.000002);
        }
        start = before.slice(i + 4, i + 6); movedStart = after.slice(i + 4, i + 6);
      }
    }
  });
}
test('collapsed paper uses its own compact profile', () => {
  assert.notEqual(createTaskSetupPath(350, 70, 'collapsed'), createTaskSetupPath(350, 70, 'expanded'));
});
test('invalid dimensions emit no artwork', () => {
  for (const [w,h] of [[0,70], [350,-1], [NaN,70], [350,Infinity]]) assert.equal(createTaskSetupPath(w,h,'collapsed'), '');
});
