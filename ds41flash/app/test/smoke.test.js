'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const PORT = 3400 + Math.floor(Math.random() * 500);
const BASE = `http://127.0.0.1:${PORT}`;
const DB_PATH = path.join(os.tmpdir(), `github-crud-${process.pid}.db`);
let child;

async function api(route, options = {}) {
  const response = await fetch(BASE + route, {
    ...options,
    headers: { 'Content-Type': 'application/json' },
  });
  const body = response.status === 204 ? null : await response.json();
  return { status: response.status, body };
}

before(async () => {
  child = spawn(process.execPath, ['server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(PORT), DB_PATH },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stderr.on('data', (chunk) => process.stderr.write(chunk));
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Serverstart timeout')), 10000);
    child.stdout.on('data', (chunk) => {
      if (chunk.toString().includes('laeuft auf')) {
        clearTimeout(timer);
        resolve();
      }
    });
    child.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Server vorzeitig beendet (${code})`));
    });
  });
});

after(() => {
  if (child && !child.killed) child.kill('SIGTERM');
  for (const suffix of ['', '-wal', '-shm']) {
    fs.rmSync(DB_PATH + suffix, { force: true });
  }
});

test('CRUD-Smoke-Test der GitHub-Verwaltung', async (t) => {
  let accountId;
  let repositoryId;

  await t.test('index.html und API-Beschreibung sind erreichbar', async () => {
    const index = await fetch(BASE + '/');
    assert.equal(index.status, 200);
    assert.match(await index.text(), /GitHub Account Verwaltung/);
    const apiInfo = await api('/api');
    assert.equal(apiInfo.status, 200);
    assert.deepEqual(apiInfo.body.resources.map((r) => r.resource),
      ['accounts', 'repositories', 'branches', 'commits']);
  });

  await t.test('Account anlegen, lesen, validieren und doppelt ablehnen', async () => {
    const created = await api('/api/accounts', {
      method: 'POST',
      body: JSON.stringify({ login: 'TestUser', name: 'Test User', email: 'test@example.org', type: 'User' }),
    });
    assert.equal(created.status, 201);
    accountId = created.body.data.account_id;
    assert.equal(created.body.data.login, 'TestUser');

    const duplicate = await api('/api/accounts', {
      method: 'POST',
      body: JSON.stringify({ login: 'testuser' }),
    });
    assert.equal(duplicate.status, 409);

    const invalid = await api('/api/accounts', {
      method: 'POST',
      body: JSON.stringify({ name: 'Ohne Login' }),
    });
    assert.equal(invalid.status, 400);
  });

  await t.test('Repository mit Auto-full_name und verschachtelter Liste', async () => {
    const created = await api(`/api/accounts/${accountId}/repositories`, {
      method: 'POST',
      body: JSON.stringify({ name: 'demo-repo', description: 'Test', private: true, default_branch: 'main' }),
    });
    assert.equal(created.status, 201);
    repositoryId = created.body.data.repository_id;
    assert.equal(created.body.data.full_name, 'TestUser/demo-repo');
    assert.equal(created.body.data.private, 1);

    const nested = await api(`/api/accounts/${accountId}/repositories`);
    assert.equal(nested.status, 200);
    assert.equal(nested.body.data.length, 1);
  });

  await t.test('Branches und Commits anlegen und filtern', async () => {
    const branch = await api(`/api/repositories/${repositoryId}/branches`, {
      method: 'POST',
      body: JSON.stringify({ name: 'main', commit_sha: 'abc123', protected: true }),
    });
    assert.equal(branch.status, 201);
    assert.equal(branch.body.data.protected, 1);

    const commit = await api(`/api/repositories/${repositoryId}/commits`, {
      method: 'POST',
      body: JSON.stringify({ sha: 'abc123', message: 'Initial commit', author_name: 'Test User' }),
    });
    assert.equal(commit.status, 201);
    assert.equal(commit.body.data.repository_id, repositoryId);

    const filtered = await api('/api/commits?search=Initial');
    assert.equal(filtered.status, 200);
    assert.equal(filtered.body.data.length, 1);
  });

  await t.test('Aktualisieren und kaskadierend loeschen', async () => {
    const updated = await api(`/api/accounts/${accountId}`, {
      method: 'PUT',
      body: JSON.stringify({ name: 'Geaenderter Name' }),
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.name, 'Geaenderter Name');

    const deleted = await api(`/api/accounts/${accountId}`, { method: 'DELETE' });
    assert.equal(deleted.status, 204);

    const repository = await api(`/api/repositories/${repositoryId}`);
    assert.equal(repository.status, 404);
  });
});
