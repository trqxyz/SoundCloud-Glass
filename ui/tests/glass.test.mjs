import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createUiVite } from './harness.mjs';

let vite;
before(async () => {
  vite = await createUiVite();
});
after(async () => {
  await vite.close();
});

test('Glass picker follows the saved setting and defaults to Vinyl', async () => {
  const { GlassCard } = await vite.ssrLoadModule('/src/settings/appearance/GlassCard.tsx');
  const store = await vite.ssrLoadModule('/src/core/store.ts');
  const render = () => renderToStaticMarkup(createElement(GlassCard));
  const states = () => [...render().matchAll(/aria-pressed="(true|false)"/g)].map((m) => m[1]);
  assert.deepEqual(states(), ['true', 'false']);
  store.apply({ key: 'settings.desktop', version: 1, value: { cinemaGlass: true } });
  assert.deepEqual(states(), ['false', 'true']);
});

test('Legacy billing links return to music', async () => {
  const { matchRoute } = await vite.ssrLoadModule('/src/router/routes.ts');
  assert.deepEqual(matchRoute('/star'), matchRoute('/home'));
});
