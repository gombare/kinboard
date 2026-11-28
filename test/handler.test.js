import test from 'node:test';
import assert from 'node:assert/strict';

process.env.KINBOARD_TOKEN = 'secret';
process.env.KINBOARD_CONFIG = JSON.stringify({ demo: true, timezone: 'Europe/Rome', language: 'it' });
const { handle } = await import('../src/handler.js');
const { events } = await import('../src/events.js');

test('rejects a wrong token and serves data and PNG with the right one', async () => {
  const bad = await handle({ path: '/api/data', query: new URLSearchParams('token=nope') });
  assert.equal(bad.status, 403);
  const ok = await handle({ path: '/api/data', query: new URLSearchParams('token=secret') });
  const body = JSON.parse(ok.body);
  assert.equal(ok.status, 200);
  assert.ok(body.events.length > 0);
  assert.equal(body.ui.strings.today, 'Oggi');
  const png = await handle({ path: '/api/screen', query: new URLSearchParams('t=secret&battery=10') });
  assert.equal(png.headers['content-type'], 'image/png');
  assert.equal(png.body.subarray(1, 4).toString(), 'PNG');
});

test('reports the Kindle battery when the screensaver image is requested', async () => {
  const seen = [];
  const listener = (e) => seen.push(e);
  events.on('screen', listener);
  await handle({ path: '/api/screen', query: new URLSearchParams('token=nope&battery=50') });
  await handle({ path: '/api/screen', query: new URLSearchParams('t=secret&battery=42&charging=1') });
  events.off('screen', listener);
  assert.equal(seen.length, 1, 'a request with a wrong token is not reported');
  assert.equal(seen[0].battery, 42);
  assert.equal(seen[0].charging, true);
  assert.ok(Math.abs(seen[0].at - Date.now()) < 60000);
});
