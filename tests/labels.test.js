/** Names on the map: the names beside the pins keep clear of the neighbourhood chips (js/map-layers.js, js/app.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');

test('labels: whenever the chips of the neighbourhoods change, the names beside the pins are laid out after them', () => {
  assert.match(app, /installRecordLabels\([\s\S]{0,400}avoid: '#nb-labels \.area-label:not\(\[hidden\]\)'/);
  const updates = [...app.matchAll(/state\.nbLabels\?\.update\(/g)];
  assert.ok(updates.length >= 1);
  for (const u of updates) assert.match(app.slice(u.index, u.index + 120), /^state\.nbLabels\?\.update\([^\n]*\n\s*state\.recordLabels\?\.layout\(\);/);
});
