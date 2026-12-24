// Run with: node tests/run-tests.js   (no packages needed)
'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const { GEMS } = require('../js/gems.js');
const root = join(__dirname, '..');

test('there are ten stones, each with its own id and name', () => {
  assert.equal(GEMS.length, 10);
  assert.equal(new Set(GEMS.map((g) => g.id)).size, 10);
  assert.equal(new Set(GEMS.map((g) => g.name)).size, 10);
});

test('no stone has a missing fact', () => {
  const fields = ['name', 'hindi', 'script', 'colour', 'family', 'formula', 'hardness', 'ri', 'sg', 'cause',
    'sources', 'planet', 'spot', 'jewellery', 'other', 'fakes', 'warning', 'care', 'clue'];
  for (const g of GEMS) for (const f of fields) assert.ok(g[f] && g[f].trim(), g.name + ' has no ' + f);
});

test('hardness is on the Mohs scale and matches the text', () => {
  for (const g of GEMS) {
    assert.ok(g.min >= 1 && g.min <= 10, g.name);
    assert.equal(parseFloat(g.hardness), g.min, g.name);
  }
  assert.equal(GEMS.reduce((a, b) => (a.min > b.min ? a : b)).id, 'diamond');
});

test('price ranges run from low to high and fit the chart', () => {
  for (const g of GEMS) {
    const [low, high] = g.price;
    assert.ok(low < high, g.name);
    assert.ok(low >= 100 && high <= 1000000, g.name);
  }
});

test('ruby and both sapphires are the same mineral', () => {
  const corundum = GEMS.filter((g) => g.family === 'Corundum');
  assert.deepEqual(corundum.map((g) => g.id).sort(), ['blue-sapphire', 'ruby', 'yellow-sapphire']);
  assert.equal(new Set(corundum.map((g) => g.formula + g.ri + g.sg)).size, 1);
});

test('quiz clues do not give away the name', () => {
  for (const g of GEMS) assert.ok(!g.clue.toLowerCase().includes(g.name.toLowerCase()), g.name);
});

test('files the page loads exist, and menu links go somewhere', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  for (const [, file] of html.matchAll(/(?:src|href)="((?:css|js)\/[^"]+)"/g)) assert.ok(existsSync(join(root, file)), file);
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes('id="' + id + '"'), id);
});
