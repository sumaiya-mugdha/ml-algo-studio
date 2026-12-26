// Exercise the sidebar preference and resize timing without a browser dependency.
const assert = require('node:assert/strict');
global.window = global;
let desktop = true, observer, nextFrame;
global.matchMedia = () => ({matches: desktop});
global.ResizeObserver = class {
  constructor(handle) { observer = handle; }
  observe(table) { assert.equal(table, grid); }
};
global.requestAnimationFrame = callback => { nextFrame = callback; };
global.Playback = {patch() {}};
require('../js/liveResults');

const button = {scrollIntoView() {}};
const area = {clientWidth: 308, querySelector: () => ({rows: []})};
const grid = {offsetWidth: 300, parentElement: area, isConnected: true, closest: () => host};
const classes = new Set();
const panel = {
  classList: {
    toggle(name, value) { if (value) classes.add(name); else classes.delete(name); },
    contains(name) { return classes.has(name); }
  },
  querySelector: selector => selector === 'table' ? grid : button
};
const host = {
  parentElement: {matches: () => true},
  querySelector(selector) {
    if (selector === '.linked-data') return panel;
    if (selector === '.xl-scroll') return area;
    return {};
  }
};
const render = () => LiveResults.display(host, {columns:['x','y'],rows:[],plots:[['x','y'],['y','x']],title:'test'});
const measure = () => observer([{target:grid}]);
render();
measure();
assert.equal(nextFrame, undefined);
desktop = false;
grid.offsetWidth = 400;
measure();
assert.equal(nextFrame, undefined);
desktop = true;
measure();
assert.equal(classes.size, 0);
nextFrame();
assert(classes.has('wide-table'));
button.onclick();
assert.equal(classes.size, 0);
nextFrame = undefined;
measure();
assert.equal(nextFrame, undefined, 'A manual sidebar selection wins over automatic sizing');
button.onclick();
assert(classes.has('wide-table'));
host.wideTable = null;
measure();
grid.isConnected = false;
host.placeTable = () => assert.fail('A stale resize must not move the new table');
nextFrame();
console.log('Responsive table placement and manual override passed');
