const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

function load(file, dependency) {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText, { exports, require: () => dependency });
  return exports;
}
const geometry = load('src/components/ui/task-setup-geometry.ts', require('../../assets/sketch-card/task-setup-profiles.json'));
const { taskOptionsMotionBasis, taskOptionsPathAtHeight } = load('src/features/sketch-card/task-options-motion-geometry.ts', geometry);
const numbers = path => path.match(/-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/gi).map(Number);

for (const width of [280, 350]) {
  test(`motion at width ${width}: intermediate frames preserve the approved fixed-corner adapter`, () => {
    const basis = taskOptionsMotionBasis(width);
    for (const height of [70, 71.25, 100, 180.3, 320, 740, 1240]) {
      const actual = numbers(taskOptionsPathAtHeight(basis, height));
      const expected = numbers(geometry.createTaskSetupPath(width, height, 'collapsed'));
      assert.equal(actual.length, expected.length);
      actual.forEach((n, i) => {
        assert.ok(Number.isFinite(n));
        assert.ok(Math.abs(n - expected[i]) < 0.000002, `${height}: coordinate ${i}`);
      });
      assert.ok(taskOptionsPathAtHeight(basis, height).endsWith(' Z'));
    }
  });
}
