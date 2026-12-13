import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createUiVite, uiPath } from './harness.mjs';

let vite;
let store;
let version = 1;

function setSlice(key, value) {
  version += 1;
  store.apply({ key, version, value });
}

before(async () => {
  vite = await createUiVite();
  store = await vite.ssrLoadModule('/src/core/store.ts');
});
after(async () => {
  await vite.close();
});

test('Glass picker follows the saved setting and defaults to Vinyl', async () => {
  const { GlassCard } = await vite.ssrLoadModule('/src/settings/appearance/GlassCard.tsx');
  const render = () => renderToStaticMarkup(createElement(GlassCard));
  const states = () => [...render().matchAll(/aria-pressed="(true|false)"/g)].map((m) => m[1]);
  assert.deepEqual(states(), ['true', 'false']);
  setSlice('settings.desktop', { cinemaGlass: true });
  assert.deepEqual(states(), ['false', 'true']);

  const cardSource = readFileSync(uiPath('src/settings/appearance/GlassCard.tsx'), 'utf8');
  assert.doesNotMatch(cardSource, /scheme:\s*'dark'/);
});

test('Both decks display one cover with working transport, only Vinyl has a record', async () => {
  const { FlowDeck } = await vite.ssrLoadModule('/src/home/FlowDeck.tsx');
  setSlice('ui.home_layout', { authenticated: true, blocks: ['river'] });
  setSlice('ui.player_track', {
    urn: 'soundcloud:tracks:42',
    title: 'Nightcall',
    artist: 'Kavinsky',
    coverRaw: 'https://i1.sndcdn.com/artworks-test-t500x500.jpg',
    durationMs: 258000,
    isLocal: false,
  });

  setSlice('settings.desktop', { cinemaGlass: false });
  const vinylHtml = renderToStaticMarkup(createElement(FlowDeck));
  assert.match(vinylHtml, /data-ui="deck-cover"/);

  setSlice('settings.desktop', { cinemaGlass: true });
  const cinemaHtml = renderToStaticMarkup(createElement(FlowDeck));
  assert.match(vinylHtml, /record-disc/);
  assert.doesNotMatch(cinemaHtml, /record-disc/);
  for (const html of [vinylHtml, cinemaHtml]) {
    assert.equal(html.match(/data-ui="deck-cover"/g)?.length, 1);
    assert.equal(html.match(/data-ui="play-button"/g)?.length, 1);
    assert.match(html, /data-ui="player-transport".*data-ui="play-button"/);
    assert.doesNotMatch(html, /deck-cover-fade|ui-seek__playhead/);
  }
});

test('LoginPage renders window controls for frameless windows', async () => {
  const { LoginPage } = await vite.ssrLoadModule('/src/auth/LoginPage.tsx');
  const html = renderToStaticMarkup(createElement(LoginPage));
  assert.match(html, /data-ui="window-controls"/);
});

test('Glass CSS uses accent tokens, --titlebar-height, and no prefixed backdrop-filter', () => {
  const glassCss = readFileSync(uiPath('src/shell/Glass.css'), 'utf8');
  const deckCss = readFileSync(uiPath('src/home/FlowDeck.css'), 'utf8');
  const tokensCss = readFileSync(uiPath('src/ui/tokens.css'), 'utf8');

  assert.doesNotMatch(glassCss, /-webkit-backdrop-filter/);
  assert.doesNotMatch(deckCss, /-webkit-backdrop-filter/);
  assert.doesNotMatch(glassCss, /#ff5a08|#ff7733|#151210/i);
  assert.doesNotMatch(deckCss, /#151210/i);
  assert.match(tokensCss, /--titlebar-height:\s*56px/);
  assert.match(glassCss, /--titlebar-height:\s*64px/);
});

test('Legacy billing links return to music', async () => {
  const { matchRoute } = await vite.ssrLoadModule('/src/router/routes.ts');
  assert.deepEqual(matchRoute('/star'), matchRoute('/home'));
});
