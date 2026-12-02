import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSpotifySearchPath,
  createLatestRequestGuard,
  isSpotifyAbort,
  spotifyApiRequest,
} from '../lib/spotify-api.mjs';

test('requests Spotify JSON with the bearer token and preserves the API path', async () => {
  let captured;
  const payload = { id: 'user-1', display_name: 'Luiz' };
  const result = await spotifyApiRequest({
    token: 'access-token',
    path: '/me',
    fetchImpl: async (url, init) => {
      captured = { url, init };
      return new Response(JSON.stringify(payload), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    },
  });
  assert.deepEqual(result, payload);
  assert.equal(captured.url, 'https://api.spotify.com/v1/me');
  assert.equal(new Headers(captured.init.headers).get('Authorization'), 'Bearer access-token');
});

test('treats 204 as an empty result', async () => {
  const result = await spotifyApiRequest({
    token: 'token',
    path: '/me/player/currently-playing',
    fetchImpl: async () => new Response(null, { status: 204 }),
  });
  assert.equal(result, null);
});

test('throws distinct recovery errors for unauthorized, forbidden, and rate-limited responses', async () => {
  for (const [status, kind] of [
    [401, 'reconnect'],
    [403, 'forbidden'],
    [429, 'rate-limit'],
  ]) {
    await assert.rejects(
      spotifyApiRequest({
        token: 'token',
        path: '/me',
        fetchImpl: async () =>
          new Response('{}', {
            status,
            headers: status === 429 ? { 'Retry-After': '17' } : {},
          }),
      }),
      (error) => {
        assert.equal(error.kind, kind);
        assert.equal(error.status, status);
        assert.equal(error.retryAfter, status === 429 ? 17 : 0);
        return true;
      },
    );
  }
});

test('builds the capped multi-type Spotify search path safely', () => {
  assert.equal(
    buildSpotifySearchPath('rap nacional & trap'),
    '/search?q=rap%20nacional%20%26%20trap&type=track%2Cartist%2Calbum%2Cplaylist&limit=10',
  );
  assert.equal(buildSpotifySearchPath('   '), '');
});

test('recognizes aborts without treating normal errors as cancelled requests', () => {
  assert.equal(isSpotifyAbort(new DOMException('cancelled', 'AbortError')), true);
  assert.equal(isSpotifyAbort(new Error('offline')), false);
});

test('latest-request guard prevents stale search results from publishing', () => {
  const guard = createLatestRequestGuard();
  const first = guard.begin();
  assert.equal(guard.isCurrent(first), true);
  const second = guard.begin();
  assert.equal(second > first, true);
  assert.equal(guard.isCurrent(first), false);
  assert.equal(guard.isCurrent(second), true);
});

test('retries once with renewed credentials after an unauthorized response', async () => {
  const rejected = [];
  const sent = [];
  const result = await spotifyApiRequest({
    path: '/me',
    getAccessToken: async previous => { rejected.push(previous); return previous ? 'renewed' : 'original'; },
    fetchImpl: async (_, init) => {
      sent.push(init.headers.get('Authorization'));
      return sent.length === 1 ? new Response(null, { status: 401 }) : Response.json({ ok: true });
    },
  });
  assert.deepEqual(rejected, [undefined, 'original']);
  assert.deepEqual(sent, ['Bearer original', 'Bearer renewed']);
  assert.deepEqual(result, { ok: true });
});

test('a repeated 401 stops after one retry without requesting account authorization', async () => {
  let attempts = 0;
  await assert.rejects(spotifyApiRequest({
    path: '/me',
    getAccessToken: async () => 'test',
    fetchImpl: async () => { attempts++; return new Response(null, { status: 401 }); },
  }), /após renovar/);
  assert.equal(attempts, 2);
});
