const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');
const moduleExports = {};
vm.runInNewContext(ts.transpileModule(readFileSync('src/components/ui/task-item-geometry.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText, { exports: moduleExports });
const { createTaskItemPath } = moduleExports;
function curves(path) {
  const values = path.match(/-?\d+(?:\.\d+)?/g).map(Number);
  let start = values.splice(0, 2);
  const result = [];
  while (values.length) {
    const next = values.splice(0, 6);
    const curve = [start, next.slice(0, 2), next.slice(2, 4), next.slice(4, 6)];
    result.push(curve); start = curve[3];
  }
  return result;
}
function at(c, t) {
  return [0, 1].map(axis => (1-t)**3*c[0][axis] + 3*(1-t)**2*t*c[1][axis] +
    3*(1-t)*t*t*c[2][axis] + t**3*c[3][axis]);
}
function close(a, b) { a.forEach((v, i) => assert.ok(Math.abs(v-b[i]) < .001)); }
test('350 × 58 reproduces the final Pending paper, including its position in the frame', () => {
  const svg = readFileSync('assets/sketch-card/task-item-pending-reference.svg', 'utf8');
  const source = curves(svg.match(/ d="([^"]+)"/)[1]);
  const actual = curves(createTaskItemPath(350, 58));
  source.forEach((c, edge) => {
    for(let step=0; step<=100; step++) {
      const t=step/100, segment=t<.15?0:t<.85?1:2;
      const local=segment===0?t/.15:segment===1?(t-.15)/.7:(t-.85)/.15;
      close(at(actual[edge*3+segment],local),at(c,t).map((v,i)=>v-[3,1-1.040732741355896][i]));
    }
  });
});
test('width and title growth translate rigid ends without flattening the side curves', () => {
  const source=curves(createTaskItemPath(350,58));
  for(const [w,h] of [[280,58],[280,70],[350,100]]) {
    const grown=curves(createTaskItemPath(w,h));
    const dx=w-350,dy=h-58,offsets=[[0,0],[dx,0],[dx,dy/2],[dx,dy],[0,dy],[0,dy/2]];
    for(let edge=0;edge<6;edge++) for(const part of [0,2]) {
      const offset=offsets[(edge+(part===2?1:0))%6];
      grown[edge*3+part].forEach((p,i)=>close(p,source[edge*3+part][i].map((v,a)=>v+offset[a])));
    }
    assert.equal(createTaskItemPath(w,h),createTaskItemPath(w,h));
  }
});
test('invalid dimensions emit no artwork', () => {
  for(const pair of [[0,58],[350,-1],[NaN,58],[350,Infinity]]) assert.equal(createTaskItemPath(...pair),'');
});
