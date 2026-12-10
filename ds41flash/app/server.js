'use strict';

/**
 * Self-hosted Node.js CRUD-Server fuer die GitHub-Account-Verwaltung.
 *
 * - Keine externen Abhaengigkeiten (node:http, node:sqlite).
 * - Die Originaldateien unter ../crud bleiben unveraendert.
 * - Start: npm start  ->  http://localhost:3000  (index.html)
 */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const PORT = Number(process.env.PORT || 3000);
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'github.db');

if (DB_PATH !== ':memory:') {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
}

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

// ---------------------------------------------------------------- Ressourcen
// Feld- und Tabellenbezeichner stammen ausschliesslich aus dieser Registry.
const RESOURCES = {
  accounts: {
    table: 'accounts',
    pk: 'account_id',
    order: 'login COLLATE NOCASE',
    search: ['login', 'name', 'email'],
    fields: {
      login: { type: 'string', required: true, max: 100 },
      name: { type: 'string', max: 200 },
      email: { type: 'email', max: 254 },
      avatar_url: { type: 'url', max: 500 },
      type: { type: 'enum', values: ['User', 'Organization'] },
      html_url: { type: 'url', max: 500 },
    },
  },
  repositories: {
    table: 'repositories',
    pk: 'repository_id',
    parent: 'account_id',
    order: 'full_name COLLATE NOCASE',
    search: ['name', 'full_name', 'description'],
    fields: {
      account_id: { type: 'int', required: true, min: 1 },
      name: { type: 'string', required: true, max: 200 },
      full_name: { type: 'string', max: 400 },
      description: { type: 'string', max: 2000, nullable: true },
      private: { type: 'bool' },
      default_branch: { type: 'string', max: 200 },
      html_url: { type: 'url', max: 500 },
    },
  },
  branches: {
    table: 'branches',
    pk: 'branch_id',
    parent: 'repository_id',
    order: 'name COLLATE NOCASE',
    search: ['name', 'commit_sha'],
    fields: {
      repository_id: { type: 'int', required: true, min: 1 },
      name: { type: 'string', required: true, max: 200 },
      commit_sha: { type: 'string', required: true, max: 64 },
      protected: { type: 'bool' },
    },
  },
  commits: {
    table: 'commits',
    pk: 'commit_id',
    parent: 'repository_id',
    order: 'committed_at DESC, commit_id DESC',
    search: ['sha', 'message', 'author_name'],
    fields: {
      repository_id: { type: 'int', required: true, min: 1 },
      sha: { type: 'string', required: true, max: 64 },
      message: { type: 'string', required: true, max: 5000 },
      author_name: { type: 'string', max: 200 },
      author_email: { type: 'email', max: 254 },
      committed_at: { type: 'datetime' },
    },
  },
};

const NESTED = {
  'accounts:repositories': 'account_id',
  'repositories:branches': 'repository_id',
  'repositories:commits': 'repository_id',
};

const STATIC_FILES = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
].map(([route, [file, type]]) => [route, { body: fs.readFileSync(path.join(__dirname, file)), type }]));

// ---------------------------------------------------------------- Hilfen
function httpError(status, message, details) {
  const error = new Error(message);
  error.status = status;
  if (details !== undefined) error.details = details;
  return error;
}

function sendJson(res, status, payload) {
  const body = Buffer.from(JSON.stringify(payload, null, 2));
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(httpError(413, 'JSON-Body zu gross'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(httpError(400, 'Ungueltiges JSON'));
      }
    });
    req.on('error', reject);
  });
}

function coerce(name, rule, value) {
  if (rule.type === 'string' || rule.type === 'email' || rule.type === 'url') {
    if (typeof value !== 'string') throw httpError(400, `${name}: Text erwartet`);
    const text = value.trim();
    if (!text && rule.required) throw httpError(400, `${name}: darf nicht leer sein`);
    if (rule.max && text.length > rule.max) {
      throw httpError(400, `${name}: hoechstens ${rule.max} Zeichen`);
    }
    if (text && rule.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
      throw httpError(400, `${name}: ungueltige E-Mail-Adresse`);
    }
    if (text && rule.type === 'url' && !/^https?:\/\//i.test(text)) {
      throw httpError(400, `${name}: URL muss mit http:// oder https:// beginnen`);
    }
    return text;
  }

  if (rule.type === 'int') {
    const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
    if (!Number.isInteger(number)) throw httpError(400, `${name}: Ganzzahl erwartet`);
    if (rule.min !== undefined && number < rule.min) {
      throw httpError(400, `${name}: muss >= ${rule.min} sein`);
    }
    return number;
  }

  if (rule.type === 'bool') {
    if (value === true || value === 1 || value === '1' || value === 'true') return 1;
    if (value === false || value === 0 || value === '0' || value === 'false') return 0;
    throw httpError(400, `${name}: true/false erwartet`);
  }

  if (rule.type === 'enum') {
    if (!rule.values.includes(value)) {
      throw httpError(400, `${name}: erlaubt sind ${rule.values.join(', ')}`);
    }
    return value;
  }

  if (rule.type === 'datetime') {
    if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
      throw httpError(400, `${name}: gueltiges Datum erwartet`);
    }
    return new Date(value).toISOString();
  }

  throw httpError(500, `Unbekannter Feldtyp fuer ${name}`);
}

function validate(spec, payload, { partial = false } = {}) {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    throw httpError(400, 'JSON-Objekt erwartet');
  }

  const unknown = Object.keys(payload).filter((key) => !(key in spec.fields));
  if (unknown.length) {
    throw httpError(400, `Unbekannte oder nicht schreibbare Felder: ${unknown.join(', ')}`);
  }

  const clean = {};
  for (const [name, rule] of Object.entries(spec.fields)) {
    let value = payload[name];

    if (value === undefined) {
      if (!partial && rule.required) throw httpError(400, `Pflichtfeld fehlt: ${name}`);
      continue;
    }

    if (value === null) {
      if (rule.nullable) {
        clean[name] = null;
        continue;
      }
      throw httpError(400, `${name}: darf nicht NULL sein`);
    }

    value = coerce(name, rule, value);
    if (value === '' && !rule.required && rule.nullable) {
      clean[name] = null;
    } else {
      clean[name] = value;
    }
  }

  if (partial && Object.keys(clean).length === 0) {
    throw httpError(400, 'Keine aenderbaren Felder uebergeben');
  }
  return clean;
}

function translateDbError(error) {
  const message = String(error && error.message ? error.message : error);
  if (message.includes('UNIQUE constraint failed')) {
    return httpError(409, 'Datensatz verletzt eine Eindeutigkeitsbedingung.', message);
  }
  if (message.includes('FOREIGN KEY constraint failed')) {
    return httpError(409, 'Verweis auf einen nicht vorhandenen Datensatz.', message);
  }
  if (message.includes('CHECK constraint failed')) {
    return httpError(400, 'Pruefbedingung der Datenbank verletzt.', message);
  }
  if (message.includes('NOT NULL constraint failed')) {
    return httpError(400, 'Pflichtfeld ohne Wert.', message);
  }
  return error;
}

function parseId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) throw httpError(400, 'Ungueltige ID');
  return id;
}

function getResource(name, id) {
  const spec = RESOURCES[name];
  const row = db.prepare(`SELECT * FROM ${spec.table} WHERE ${spec.pk} = ?`).get(id);
  if (!row) throw httpError(404, `${name}: Datensatz ${id} nicht gefunden`);
  return row;
}

function listResource(name, query) {
  const spec = RESOURCES[name];
  const where = [];
  const params = [];

  if (spec.parent && query.get(spec.parent)) {
    where.push(`${spec.parent} = ?`);
    params.push(parseId(query.get(spec.parent)));
  }

  const search = (query.get('search') || '').trim();
  if (search && spec.search) {
    where.push(`(${spec.search.map((column) => `${column} LIKE ?`).join(' OR ')})`);
    for (let i = 0; i < spec.search.length; i += 1) params.push(`%${search}%`);
  }

  let select = '*';
  if (name === 'accounts') {
    select = `accounts.*, (SELECT COUNT(*) FROM repositories r
                 WHERE r.account_id = accounts.account_id) AS repository_count`;
  }

  const sql = `SELECT ${select} FROM ${spec.table}`
    + (where.length ? ` WHERE ${where.join(' AND ')}` : '')
    + ` ORDER BY ${spec.order}`;
  return db.prepare(sql).all(...params);
}

function createResource(name, payload) {
  const spec = RESOURCES[name];
  const data = validate(spec, payload);

  if (name === 'repositories' && !data.full_name) {
    const account = db.prepare('SELECT login FROM accounts WHERE account_id = ?').get(data.account_id);
    if (!account) throw httpError(400, 'account_id verweist auf keinen Account');
    data.full_name = `${account.login}/${data.name}`;
  }

  const columns = Object.keys(data);
  const sql = columns.length
    ? `INSERT INTO ${spec.table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`
    : `INSERT INTO ${spec.table} DEFAULT VALUES`;

  try {
    const result = db.prepare(sql).run(...columns.map((column) => data[column]));
    return getResource(name, Number(result.lastInsertRowid));
  } catch (error) {
    throw translateDbError(error);
  }
}

function updateResource(name, id, payload) {
  const spec = RESOURCES[name];
  getResource(name, id);
  const data = validate(spec, payload, { partial: true });
  const columns = Object.keys(data);
  const sql = `UPDATE ${spec.table} SET ${columns.map((column) => `${column} = ?`).join(', ')}
               WHERE ${spec.pk} = ?`;
  try {
    db.prepare(sql).run(...columns.map((column) => data[column]), id);
  } catch (error) {
    throw translateDbError(error);
  }
  return getResource(name, id);
}

function deleteResource(name, id) {
  const spec = RESOURCES[name];
  getResource(name, id);
  db.prepare(`DELETE FROM ${spec.table} WHERE ${spec.pk} = ?`).run(id);
}

function describe() {
  return {
    name: 'GitHub Account Verwaltung',
    version: '1.0.0',
    resources: Object.entries(RESOURCES).map(([name, spec]) => ({
      resource: name,
      endpoint: `/api/${name}`,
      primaryKey: spec.pk,
      fields: Object.keys(spec.fields),
    })),
  };
}

// ---------------------------------------------------------------- Routing
async function handleApi(req, res, url) {
  const parts = url.pathname.split('/').filter(Boolean);
  const method = req.method;

  if (parts.length === 1 && parts[0] === 'api' && method === 'GET') {
    return sendJson(res, 200, describe());
  }

  // Verschachtelte Listen: /api/accounts/:id/repositories usw.
  if (parts.length === 4 && parts[0] === 'api') {
    const [, parentName, rawId, childName] = parts;
    const foreignKey = NESTED[`${parentName}:${childName}`];
    if (!foreignKey || !RESOURCES[parentName] || !RESOURCES[childName]) {
      throw httpError(404, 'API-Endpunkt nicht gefunden');
    }
    const parentId = parseId(rawId);
    getResource(parentName, parentId);

    if (method === 'GET') {
      const query = new URLSearchParams(url.search);
      query.set(foreignKey, String(parentId));
      return sendJson(res, 200, { data: listResource(childName, query) });
    }
    if (method === 'POST') {
      const payload = await readJson(req);
      payload[foreignKey] = parentId;
      return sendJson(res, 201, { data: createResource(childName, payload) });
    }
    throw httpError(405, 'Methode nicht erlaubt');
  }

  if (parts.length === 2 && parts[0] === 'api') {
    const name = parts[1];
    if (!RESOURCES[name]) throw httpError(404, 'API-Endpunkt nicht gefunden');

    if (method === 'GET') {
      return sendJson(res, 200, { data: listResource(name, url.searchParams) });
    }
    if (method === 'POST') {
      const payload = await readJson(req);
      return sendJson(res, 201, { data: createResource(name, payload) });
    }
    throw httpError(405, 'Methode nicht erlaubt');
  }

  if (parts.length === 3 && parts[0] === 'api') {
    const name = parts[1];
    if (!RESOURCES[name]) throw httpError(404, 'API-Endpunkt nicht gefunden');
    const id = parseId(parts[2]);

    if (method === 'GET') return sendJson(res, 200, { data: getResource(name, id) });
    if (method === 'PUT') {
      const payload = await readJson(req);
      return sendJson(res, 200, { data: updateResource(name, id, payload) });
    }
    if (method === 'DELETE') {
      deleteResource(name, id);
      res.writeHead(204);
      return res.end();
    }
    throw httpError(405, 'Methode nicht erlaubt');
  }

  throw httpError(404, 'API-Endpunkt nicht gefunden');
}

function serveStatic(req, res, pathname) {
  const file = STATIC_FILES.get(pathname);
  if (!file) {
    return sendJson(res, 404, { error: 'Nicht gefunden' });
  }
  res.writeHead(200, {
    'Content-Type': file.type,
    'Content-Length': file.body.length,
    'Cache-Control': 'no-cache',
  });
  res.end(req.method === 'HEAD' ? undefined : file.body);
  return undefined;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url);
      return;
    }
    if (req.method === 'GET' || req.method === 'HEAD') {
      serveStatic(req, res, url.pathname);
      return;
    }
    sendJson(res, 405, { error: 'Methode nicht erlaubt' });
  } catch (error) {
    if (!error.status) {
      console.error(error);
      sendJson(res, 500, { error: 'Interner Serverfehler' });
      return;
    }
    sendJson(res, error.status, {
      error: error.message,
      ...(error.details !== undefined ? { details: error.details } : {}),
    });
  }
});

server.listen(PORT, () => {
  console.log(`GitHub Account Verwaltung laeuft auf http://localhost:${PORT}`);
  console.log(`Datenbank: ${DB_PATH}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => {
      db.close();
      process.exit(0);
    });
  });
}
