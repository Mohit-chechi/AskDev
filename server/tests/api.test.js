import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { authLimiter, mutationLimiter } from '../middleware/rateLimiter.js';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-key';

const { default: app } = await import('../server.js');

const requestJson = (server, path) =>
  new Promise((resolve, reject) => {
    const { port } = server.address();
    http
      .get(`http://127.0.0.1:${port}${path}`, (res) => {
        let body = '';
        res.on('data', (chunk) => { body += chunk; });
        res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(body) }));
      })
      .on('error', reject);
  });

describe('AskDev server smoke tests', () => {
  it('exports authLimiter and mutationLimiter middleware functions', () => {
    assert.equal(typeof authLimiter, 'function');
    assert.equal(typeof mutationLimiter, 'function');
  });

  it('returns health metadata on /api/health and JSON 404 on unknown API route', async () => {
    const server = app.listen(0, '127.0.0.1');
    try {
      const health = await requestJson(server, '/api/health');
      assert.equal(health.status, 200);
      assert.equal(health.body.authMode, 'jwt');

      const missing = await requestJson(server, '/api/does-not-exist');
      assert.equal(missing.status, 404);
      assert.match(missing.body.error, /API route not found/);
    } finally {
      server.close();
    }
  });
});
