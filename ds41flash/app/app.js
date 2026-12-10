'use strict';

// Konfiguration der CRUD-Oberflaeche. Die Fachlogik liegt im Server (server.js).
const CONFIG = {
  accounts: {
    label: 'Accounts',
    singular: 'Account',
    pk: 'account_id',
    columns: [
      { key: 'login', label: 'Login' },
      { key: 'name', label: 'Name' },
      { key: 'type', label: 'Typ' },
      { key: 'email', label: 'E-Mail' },
      { key: 'repository_count', label: 'Repositories' },
      { key: 'created_at', label: 'Angelegt', format: 'date' },
    ],
    fields: [
      { name: 'login', label: 'Login', type: 'text', required: true },
      { name: 'name', label: 'Anzeigename', type: 'text' },
      { name: 'email', label: 'E-Mail', type: 'email' },
      { name: 'type', label: 'Typ', type: 'select', options: ['User', 'Organization'], default: 'User' },
      { name: 'avatar_url', label: 'Avatar-URL', type: 'url', full: true },
      { name: 'html_url', label: 'Profil-URL', type: 'url', full: true },
    ],
  },
  repositories: {
    label: 'Repositories',
    singular: 'Repository',
    pk: 'repository_id',
    columns: [
      { key: 'full_name', label: 'Repository' },
      { key: 'account_id', label: 'Account', format: 'fk:accounts' },
      { key: 'private', label: 'Sichtbarkeit', format: 'visibility' },
      { key: 'default_branch', label: 'Default-Branch' },
      { key: 'description', label: 'Beschreibung' },
    ],
    fields: [
      { name: 'account_id', label: 'Account', type: 'fk', resource: 'accounts', required: true },
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'full_name', label: 'Vollstaendiger Name', type: 'text', placeholder: 'leer = account/name' },
      { name: 'default_branch', label: 'Default-Branch', type: 'text', default: 'main' },
      { name: 'description', label: 'Beschreibung', type: 'textarea', full: true },
      { name: 'private', label: 'Privat', type: 'checkbox' },
      { name: 'html_url', label: 'Repository-URL', type: 'url', full: true },
    ],
  },
  branches: {
    label: 'Branches',
    singular: 'Branch',
    pk: 'branch_id',
    columns: [
      { key: 'name', label: 'Branch' },
      { key: 'repository_id', label: 'Repository', format: 'fk:repositories' },
      { key: 'commit_sha', label: 'Commit-SHA' },
      { key: 'protected', label: 'Geschuetzt', format: 'bool' },
    ],
    fields: [
      { name: 'repository_id', label: 'Repository', type: 'fk', resource: 'repositories', required: true },
      { name: 'name', label: 'Branch-Name', type: 'text', required: true },
      { name: 'commit_sha', label: 'Commit-SHA', type: 'text', required: true },
      { name: 'protected', label: 'Geschuetzt', type: 'checkbox' },
    ],
  },
  commits: {
    label: 'Commits',
    singular: 'Commit',
    pk: 'commit_id',
    columns: [
      { key: 'sha', label: 'SHA' },
      { key: 'message', label: 'Nachricht' },
      { key: 'repository_id', label: 'Repository', format: 'fk:repositories' },
      { key: 'author_name', label: 'Autor' },
      { key: 'committed_at', label: 'Zeitpunkt', format: 'date' },
    ],
    fields: [
      { name: 'repository_id', label: 'Repository', type: 'fk', resource: 'repositories', required: true },
      { name: 'sha', label: 'SHA', type: 'text', required: true },
      { name: 'message', label: 'Nachricht', type: 'textarea', required: true, full: true },
      { name: 'author_name', label: 'Autor-Name', type: 'text' },
      { name: 'author_email', label: 'Autor-E-Mail', type: 'email' },
      { name: 'committed_at', label: 'Zeitpunkt', type: 'datetime-local' },
    ],
  },
};

const state = {
  resource: 'accounts',
  items: [],
  lookups: { accounts: [], repositories: [] },
  editing: null,
  searchTimer: null,
};

const tabsEl = document.querySelector('#tabs');
const searchEl = document.querySelector('#search');
const statusEl = document.querySelector('#status');
const headEl = document.querySelector('#table-head');
const bodyEl = document.querySelector('#table-body');
const editorEl = document.querySelector('#editor');
const formEl = document.querySelector('#editor-form');
const fieldsEl = document.querySelector('#editor-fields');
const errorEl = document.querySelector('#editor-error');
const toastEl = document.querySelector('#toast');
const saveButton = formEl.querySelector('button[type="submit"]');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  if (response.status === 204) return null;
  const body = await response.json().catch(() => ({ error: 'Ungueltige Serverantwort' }));
  if (!response.ok) throw new Error(body.error || `HTTP ${response.status}`);
  return body;
}

function toast(message, isError = false) {
  toastEl.textContent = message;
  toastEl.classList.toggle('error-toast', isError);
  toastEl.classList.add('show');
  clearTimeout(toastEl.timer);
  toastEl.timer = setTimeout(() => toastEl.classList.remove('show'), 3200);
}

function lookup(resource, id) {
  return state.lookups[resource].find((entry) => entry[CONFIG[resource].pk] === Number(id));
}

function lookupLabel(resource, id) {
  const entry = lookup(resource, id);
  if (!entry) return `#${id}`;
  return resource === 'accounts' ? entry.login : entry.full_name;
}

function formatCell(row, column) {
  const value = row[column.key];
  if (value === null || value === undefined || value === '') return '—';
  if (column.format === 'bool') return Number(value) ? 'Ja' : 'Nein';
  if (column.format === 'visibility') return Number(value) ? 'privat' : 'oeffentlich';
  if (column.format === 'date') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('de-DE');
  }
  if (column.format && column.format.startsWith('fk:')) {
    return lookupLabel(column.format.slice(3), value);
  }
  return String(value);
}

function renderTabs() {
  tabsEl.innerHTML = '';
  for (const [name, config] of Object.entries(CONFIG)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = config.label;
    button.classList.toggle('active', state.resource === name);
    button.addEventListener('click', async () => {
      state.resource = name;
      searchEl.value = '';
      renderTabs();
      await load();
    });
    tabsEl.append(button);
  }
}

function renderTable() {
  const config = CONFIG[state.resource];
  headEl.innerHTML = `<tr>${config.columns.map((c) => `<th>${escapeHtml(c.label)}</th>`).join('')}<th></th></tr>`;

  if (!state.items.length) {
    bodyEl.innerHTML = `<tr><td colspan="${config.columns.length + 1}">Keine Eintraege vorhanden.</td></tr>`;
    return;
  }

  bodyEl.innerHTML = state.items.map((row) => {
    const id = row[config.pk];
    const cells = config.columns.map((column) => {
      const text = formatCell(row, column);
      return `<td><span class="cell-text" title="${escapeHtml(text)}">${escapeHtml(text)}</span></td>`;
    }).join('');
    return `<tr>${cells}<td class="actions">
      <button type="button" class="small" data-action="edit" data-id="${id}">Bearbeiten</button>
      <button type="button" class="small danger" data-action="delete" data-id="${id}">Loeschen</button>
    </td></tr>`;
  }).join('');
}

async function load() {
  const config = CONFIG[state.resource];
  statusEl.textContent = 'Lade Daten …';
  const query = new URLSearchParams();
  if (searchEl.value.trim()) query.set('search', searchEl.value.trim());
  try {
    const body = await api(`/api/${state.resource}?${query.toString()}`);
    state.items = body.data;
    renderTable();
    statusEl.textContent = `${state.items.length} ${state.items.length === 1 ? 'Eintrag' : 'Eintraege'} in ${config.label}`;
  } catch (error) {
    state.items = [];
    renderTable();
    statusEl.textContent = `Fehler: ${error.message}`;
    toast(error.message, true);
  }
}

async function loadLookups() {
  try {
    const [accounts, repositories] = await Promise.all([
      api('/api/accounts'),
      api('/api/repositories'),
    ]);
    state.lookups.accounts = accounts.data;
    state.lookups.repositories = repositories.data;
  } catch (error) {
    toast(`Auswahllisten konnten nicht geladen werden: ${error.message}`, true);
  }
}

function toLocalInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function buildField(field, item) {
  const label = document.createElement('label');
  if (field.full || field.type === 'textarea') label.classList.add('full');
  label.append(document.createTextNode(field.label + (field.required ? ' *' : '')));

  let input;
  if (field.type === 'textarea') {
    input = document.createElement('textarea');
  } else if (field.type === 'select') {
    input = document.createElement('select');
    for (const option of field.options) {
      input.append(new Option(option, option));
    }
  } else if (field.type === 'fk') {
    input = document.createElement('select');
    const entries = state.lookups[field.resource];
    if (!entries.length) {
      input.append(new Option('Bitte zuerst einen passenden Eintrag anlegen', ''));
    }
    for (const entry of entries) {
      input.append(new Option(lookupLabel(field.resource, entry[CONFIG[field.resource].pk]),
        entry[CONFIG[field.resource].pk]));
    }
  } else if (field.type === 'checkbox') {
    input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = item ? Boolean(Number(item[field.name])) : Boolean(field.default);
  } else {
    input = document.createElement('input');
    input.type = field.type;
  }

  input.name = field.name;
  if (field.required) input.required = true;
  if (field.placeholder) input.placeholder = field.placeholder;

  if (field.type === 'checkbox') {
    // Checkbox-Wert wird unten aus input.checked gelesen.
  } else if (item && item[field.name] !== null && item[field.name] !== undefined) {
    input.value = field.type === 'datetime-local' ? toLocalInput(item[field.name]) : item[field.name];
  } else if (field.default !== undefined && field.type !== 'select') {
    input.value = field.default;
  } else if (field.default !== undefined && field.type === 'select') {
    input.value = field.default;
  }

  label.append(input);
  return label;
}

function openEditor(item) {
  state.editing = item;
  const config = CONFIG[state.resource];
  document.querySelector('#editor-title').textContent =
    `${item ? 'Bearbeiten' : 'Neu'}: ${config.singular}`;
  errorEl.textContent = '';
  fieldsEl.innerHTML = '';
  for (const field of config.fields) {
    fieldsEl.append(buildField(field, item));
  }
  editorEl.showModal();
}

function collectPayload() {
  const config = CONFIG[state.resource];
  const payload = {};
  for (const field of config.fields) {
    const input = formEl.elements[field.name];
    if (field.type === 'checkbox') {
      payload[field.name] = input.checked;
      continue;
    }
    const value = input.value;
    if (field.type === 'datetime-local') {
      if (value) payload[field.name] = new Date(value).toISOString();
      continue;
    }
    if (field.type === 'fk') {
      if (value) payload[field.name] = Number(value);
      continue;
    }
    if (value === '' && !field.required && !state.editing) continue;
    payload[field.name] = value;
  }
  return payload;
}

async function save(event) {
  event.preventDefault();
  const config = CONFIG[state.resource];
  saveButton.disabled = true;
  errorEl.textContent = '';
  try {
    const payload = collectPayload();
    const editing = state.editing;
    const url = editing ? `/api/${state.resource}/${editing[config.pk]}` : `/api/${state.resource}`;
    await api(url, {
      method: editing ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    });
    editorEl.close();
    toast(editing ? 'Aenderungen gespeichert.' : 'Eintrag angelegt.');
    await loadLookups();
    await load();
  } catch (error) {
    errorEl.textContent = error.message;
  } finally {
    saveButton.disabled = false;
  }
}

async function remove(item) {
  const config = CONFIG[state.resource];
  const label = config.columns.length ? formatCell(item, config.columns[0]) : item[config.pk];
  if (!window.confirm(`"${label}" wirklich loeschen? Abhaengige Datensaetze werden mitgeloescht.`)) return;
  try {
    await api(`/api/${state.resource}/${item[config.pk]}`, { method: 'DELETE' });
    toast('Eintrag geloescht.');
    await loadLookups();
    await load();
  } catch (error) {
    toast(error.message, true);
  }
}

bodyEl.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const config = CONFIG[state.resource];
  const item = state.items.find((entry) => entry[config.pk] === Number(button.dataset.id));
  if (!item) return;
  if (button.dataset.action === 'edit') openEditor(item);
  if (button.dataset.action === 'delete') remove(item);
});

document.querySelector('#new-entry').addEventListener('click', () => openEditor(null));
document.querySelector('#cancel-edit').addEventListener('click', () => editorEl.close());
formEl.addEventListener('submit', save);
searchEl.addEventListener('input', () => {
  clearTimeout(state.searchTimer);
  state.searchTimer = setTimeout(load, 250);
});

renderTabs();
loadLookups().then(load);
