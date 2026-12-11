'use strict';

const DATA_KEY = 'promptlab.data.v1';
const SETTINGS_KEY = 'promptlab.settings.v1';
const THEME_KEY = 'promptlab.theme';
const PROJECT_STATUSES = ['active', 'planned', 'paused', 'done'];
const RESULT_STATUSES = ['pending', 'review', 'passed', 'failed'];
const ROUTES = ['home', 'projekte', 'testing', 'auswertung', 'einstellungen'];

const I18N = {
  de: {
    'app.title': 'PromptLab – KI-Testprojekte',
    'skip': 'Zum Inhalt springen',
    'slogan': 'Prompts. Modelle. Ergebnisse.',
    'settings': 'Einstellungen',
    'nav.home': 'Home',
    'nav.projects': 'Projekte',
    'nav.testing': 'Testing',
    'nav.analytics': 'Auswertung',
    'nav.settings': 'Einstellungen',
    'home.eyebrow': 'Dashboard',
    'home.title': 'KI-Testprojekte',
    'home.subtitle': 'Erfasse Testergebnisse, behalte den Projektstatus im Blick und werte Modellresultate aus.',
    'project.new': 'Neues Projekt',
    'active.label': 'Aktives Projekt',
    'active.none': 'Kein aktives Projekt',
    'active.noneHint': 'Lege ein Projekt an, um Ergebnisse zu erfassen.',
    'active.tests': 'Ergebnisse',
    'active.last': 'Letzter Test',
    'active.average': 'Ø Score',
    'active.openTesting': 'Alle Tests ansehen',
    'result.new': 'Neues Ergebnis',
    'result.subtitle': 'Erfasse ein Modellresultat für das aktive Projekt.',
    'field.title': 'Titel',
    'field.model': 'Modell / LLM',
    'field.status': 'Status',
    'field.score': 'Score (0–100)',
    'field.reference': 'Archiv / Referenz',
    'field.prompt': 'Prompt / Prompt-Abfolge',
    'field.notes': 'Notizen',
    'field.projectTitle': 'Projekttitel',
    'field.description': 'Beschreibung',
    'placeholder.resultTitle': 'z. B. Prompt-Abfolge 1',
    'placeholder.model': 'z. B. deepseek-v4.1-flash',
    'placeholder.reference': 'z. B. ds41flash.zip oder Branch-Name',
    'placeholder.prompt': 'Verwendeter Prompt oder Kurzbeschreibung der Prompt-Abfolge',
    'placeholder.notes': 'Beobachtungen, Fehler, nächste Schritte',
    'placeholder.projectTitle': 'z. B. GitHub Account Verwaltung',
    'placeholder.description': 'Kurzbeschreibung des Testprojekts',
    'form.reset': 'Zurücksetzen',
    'result.save': 'Ergebnis speichern',
    'summary.title': 'Projektstatus',
    'recent.title': 'Letzte Ergebnisse',
    'overview.title': 'Übersicht aller Test-Projekte',
    'overview.subtitle': 'Status, Ergebnisstand und letzte Aktivität auf einen Blick.',
    'overview.empty': 'Noch keine Projekte vorhanden.',
    'common.showAll': 'Alle anzeigen',
    'common.noDescription': 'Keine Beschreibung hinterlegt.',
    'common.noData': 'Noch keine Daten vorhanden.',
    'common.noProject': 'Kein Projekt',
    'common.never': 'Noch kein Test',
    'common.edit': 'Bearbeiten',
    'common.delete': 'Löschen',
    'common.activate': 'Aktiv setzen',
    'common.cancel': 'Abbrechen',
    'common.save': 'Speichern',
    'common.createProject': 'Projekt anlegen',
    'common.editProject': 'Projekt bearbeiten',
    'common.titleRequired': 'Bitte einen Projekttitel eingeben.',
    'projects.title': 'Test-Projekte',
    'projects.subtitle': 'Projekte anlegen, bearbeiten und das aktive Projekt auswählen.',
    'search.placeholder': 'Projekte durchsuchen …',
    'filter.allStatuses': 'Alle Status',
    'filter.allProjects': 'Alle Projekte',
    'table.project': 'Projekt',
    'table.status': 'Status',
    'table.tests': 'Tests',
    'table.updated': 'Zuletzt aktualisiert',
    'table.actions': 'Aktionen',
    'table.test': 'Test',
    'table.model': 'Modell',
    'table.score': 'Score',
    'table.reference': 'Referenz',
    'table.date': 'Datum',
    'testing.title': 'Testergebnisse',
    'testing.subtitle': 'Alle erfassten Ergebnisse mit Filter und Verlauf.',
    'testing.new': 'Neues Ergebnis',
    'testing.empty': 'Keine Ergebnisse für diese Auswahl.',
    'analytics.title': 'Auswertung',
    'analytics.subtitle': 'Kennzahlen und Ergebnisverteilung über alle Projekte.',
    'analytics.totalProjects': 'Projekte',
    'analytics.totalTests': 'Tests gesamt',
    'analytics.passRate': 'Bestehensquote',
    'analytics.avgScore': 'Durchschnittsscore',
    'analytics.statusDist': 'Statusverteilung',
    'analytics.byModel': 'Tests je Modell',
    'analytics.byProject': 'Ergebnisse je Projekt',
    'settings.title': 'Einstellungen',
    'settings.subtitle': 'Darstellung, Sprache und lokale Daten verwalten.',
    'settings.appearance': 'Darstellung & Sprache',
    'settings.language': 'Sprache',
    'settings.theme': 'Farbschema',
    'settings.activeProject': 'Aktives Projekt',
    'settings.data': 'Datenverwaltung',
    'settings.export': 'JSON exportieren',
    'settings.import': 'JSON importieren',
    'settings.resetDemo': 'Demo-Daten zurücksetzen',
    'settings.clear': 'Alle Daten löschen',
    'settings.storageNote': 'Alle Daten werden ausschließlich lokal in diesem Browser gespeichert.',
    'theme.light': 'Hell',
    'theme.dark': 'Dunkel',
    'theme.system': 'System',
    'status.active': 'Aktiv',
    'status.planned': 'Geplant',
    'status.paused': 'Pausiert',
    'status.done': 'Abgeschlossen',
    'status.pending': 'Offen',
    'status.review': 'In Prüfung',
    'status.passed': 'Bestanden',
    'status.failed': 'Fehlgeschlagen',
    'footer.projects': 'Projekte',
    'footer.tests': 'Tests',
    'confirm.deleteProject': 'Projekt „{title}“ und alle zugehörigen Ergebnisse löschen?',
    'confirm.deleteResult': 'Ergebnis „{title}“ löschen?',
    'confirm.clear': 'Wirklich alle Projekte und Ergebnisse löschen?',
    'confirm.import': 'Der Import ersetzt alle vorhandenen Daten. Fortfahren?',
    'confirm.resetDemo': 'Alle Änderungen verwerfen und Demo-Daten wiederherstellen?',
    'toast.resultSaved': 'Ergebnis gespeichert.',
    'toast.projectSaved': 'Projekt gespeichert.',
    'toast.deleted': 'Eintrag gelöscht.',
    'toast.activated': 'Aktives Projekt geändert.',
    'toast.exported': 'Export erstellt.',
    'toast.imported': 'Daten importiert.',
    'toast.demoReset': 'Demo-Daten wiederhergestellt.',
    'toast.cleared': 'Alle Daten gelöscht.',
    'toast.importError': 'Die Datei enthält keine gültigen PromptLab-Daten.',
    'toast.storageError': 'Die Daten konnten nicht gespeichert werden.'
  },
  en: {
    'app.title': 'PromptLab – AI test projects',
    'skip': 'Skip to content',
    'slogan': 'Prompts. Models. Results.',
    'settings': 'Settings',
    'nav.home': 'Home',
    'nav.projects': 'Projects',
    'nav.testing': 'Testing',
    'nav.analytics': 'Analytics',
    'nav.settings': 'Settings',
    'home.eyebrow': 'Dashboard',
    'home.title': 'AI test projects',
    'home.subtitle': 'Record test results, track project status and evaluate model outcomes.',
    'project.new': 'New project',
    'active.label': 'Active project',
    'active.none': 'No active project',
    'active.noneHint': 'Create a project to start recording results.',
    'active.tests': 'Results',
    'active.last': 'Last test',
    'active.average': 'Avg. score',
    'active.openTesting': 'View all tests',
    'result.new': 'New result',
    'result.subtitle': 'Record a model result for the active project.',
    'field.title': 'Title',
    'field.model': 'Model / LLM',
    'field.status': 'Status',
    'field.score': 'Score (0–100)',
    'field.reference': 'Archive / reference',
    'field.prompt': 'Prompt / prompt sequence',
    'field.notes': 'Notes',
    'field.projectTitle': 'Project title',
    'field.description': 'Description',
    'placeholder.resultTitle': 'e.g. Prompt sequence 1',
    'placeholder.model': 'e.g. deepseek-v4.1-flash',
    'placeholder.reference': 'e.g. ds41flash.zip or branch name',
    'placeholder.prompt': 'Prompt used or short description of the prompt sequence',
    'placeholder.notes': 'Observations, errors, next steps',
    'placeholder.projectTitle': 'e.g. GitHub account management',
    'placeholder.description': 'Short description of the test project',
    'form.reset': 'Reset',
    'result.save': 'Save result',
    'summary.title': 'Project status',
    'recent.title': 'Recent results',
    'overview.title': 'All test projects',
    'overview.subtitle': 'Status, result count and latest activity at a glance.',
    'overview.empty': 'No projects yet.',
    'common.showAll': 'Show all',
    'common.noDescription': 'No description provided.',
    'common.noData': 'No data available yet.',
    'common.noProject': 'No project',
    'common.never': 'No test yet',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.activate': 'Set active',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.createProject': 'Create project',
    'common.editProject': 'Edit project',
    'common.titleRequired': 'Please enter a project title.',
    'projects.title': 'Test projects',
    'projects.subtitle': 'Create and edit projects and choose the active project.',
    'search.placeholder': 'Search projects …',
    'filter.allStatuses': 'All statuses',
    'filter.allProjects': 'All projects',
    'table.project': 'Project',
    'table.status': 'Status',
    'table.tests': 'Tests',
    'table.updated': 'Last updated',
    'table.actions': 'Actions',
    'table.test': 'Test',
    'table.model': 'Model',
    'table.score': 'Score',
    'table.reference': 'Reference',
    'table.date': 'Date',
    'testing.title': 'Test results',
    'testing.subtitle': 'All recorded results with filters and history.',
    'testing.new': 'New result',
    'testing.empty': 'No results for this selection.',
    'analytics.title': 'Analytics',
    'analytics.subtitle': 'Key figures and result distribution across all projects.',
    'analytics.totalProjects': 'Projects',
    'analytics.totalTests': 'Total tests',
    'analytics.passRate': 'Pass rate',
    'analytics.avgScore': 'Average score',
    'analytics.statusDist': 'Status distribution',
    'analytics.byModel': 'Tests per model',
    'analytics.byProject': 'Results per project',
    'settings.title': 'Settings',
    'settings.subtitle': 'Manage appearance, language and local data.',
    'settings.appearance': 'Appearance & language',
    'settings.language': 'Language',
    'settings.theme': 'Color scheme',
    'settings.activeProject': 'Active project',
    'settings.data': 'Data management',
    'settings.export': 'Export JSON',
    'settings.import': 'Import JSON',
    'settings.resetDemo': 'Reset demo data',
    'settings.clear': 'Delete all data',
    'settings.storageNote': 'All data is stored locally in this browser only.',
    'theme.light': 'Light',
    'theme.dark': 'Dark',
    'theme.system': 'System',
    'status.active': 'Active',
    'status.planned': 'Planned',
    'status.paused': 'Paused',
    'status.done': 'Completed',
    'status.pending': 'Pending',
    'status.review': 'In review',
    'status.passed': 'Passed',
    'status.failed': 'Failed',
    'footer.projects': 'Projects',
    'footer.tests': 'Tests',
    'confirm.deleteProject': 'Delete project "{title}" and all its results?',
    'confirm.deleteResult': 'Delete result "{title}"?',
    'confirm.clear': 'Really delete all projects and results?',
    'confirm.import': 'The import replaces all existing data. Continue?',
    'confirm.resetDemo': 'Discard all changes and restore demo data?',
    'toast.resultSaved': 'Result saved.',
    'toast.projectSaved': 'Project saved.',
    'toast.deleted': 'Entry deleted.',
    'toast.activated': 'Active project changed.',
    'toast.exported': 'Export created.',
    'toast.imported': 'Data imported.',
    'toast.demoReset': 'Demo data restored.',
    'toast.cleared': 'All data deleted.',
    'toast.importError': 'The file does not contain valid PromptLab data.',
    'toast.storageError': 'The data could not be saved.'
  }
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function uid(prefix) {
  const random = globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function'
    ? globalThis.crypto.randomUUID()
    : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
  return prefix + '-' + random;
}

function daysAgo(days) {
  return new Date(Date.now() - days * 86400000).toISOString();
}

function demoData() {
  return {
    version: 1,
    activeProjectId: 'p-github',
    projects: [
      {
        id: 'p-github',
        title: 'GitHub Account Verwaltung',
        status: 'active',
        description: 'Datenbank-Modell und CRUD-Interface für GitHub-Accounts.',
        createdAt: daysAgo(12),
        updatedAt: daysAgo(1)
      },
      {
        id: 'p-skillhub',
        title: 'Skill-Hub Prompt-Vergleich',
        status: 'planned',
        description: 'Vergleich fest definierter Prompt-Abfolgen im Skill-Hub.',
        createdAt: daysAgo(8),
        updatedAt: daysAgo(3)
      },
      {
        id: 'p-agent',
        title: 'Agentische Coding-Workflows',
        status: 'paused',
        description: 'Tests zu Tool-Nutzung und agentischen Coding-Aufgaben.',
        createdAt: daysAgo(6),
        updatedAt: daysAgo(5)
      }
    ],
    results: [
      {
        id: 'r-demo-1',
        projectId: 'p-github',
        title: 'Prompt-Abfolge 1',
        model: 'deepseek-v4.1-flash',
        status: 'review',
        score: 48,
        reference: 'ds41flash.zip',
        prompt: 'Erstelle ein Datenbank-Modell und ein CRUD-Interface für GitHub-Accounts.',
        notes: 'CRUD-Grundlagen vorhanden; Domänenmodell abweichend.',
        createdAt: daysAgo(1)
      },
      {
        id: 'r-demo-2',
        projectId: 'p-github',
        title: 'Prompt-Abfolge 1',
        model: 'glm-5.3',
        status: 'pending',
        score: null,
        reference: '',
        prompt: 'Erstelle ein Datenbank-Modell und ein CRUD-Interface für GitHub-Accounts.',
        notes: '',
        createdAt: daysAgo(2)
      },
      {
        id: 'r-demo-3',
        projectId: 'p-skillhub',
        title: 'Skill-Auswahl',
        model: 'kimi-k3',
        status: 'passed',
        score: 91,
        reference: 'skill-hub-baseline',
        prompt: 'Wähle den passenden Fach-Skill und begründe die Auswahl.',
        notes: 'Skill korrekt erkannt.',
        createdAt: daysAgo(3)
      },
      {
        id: 'r-demo-4',
        projectId: 'p-agent',
        title: 'Tool-Aufrufe',
        model: 'mistral-large-4',
        status: 'failed',
        score: 62,
        reference: 'run-004',
        prompt: 'Führe die definierten Tool-Aufrufe in der vorgegebenen Reihenfolge aus.',
        notes: 'Reihenfolge nicht vollständig eingehalten.',
        createdAt: daysAgo(5)
      }
    ]
  };
}

function normalizeData(raw) {
  if (!raw || !Array.isArray(raw.projects) || !Array.isArray(raw.results)) {
    throw new Error('invalid data');
  }
  const now = new Date().toISOString();
  const projects = raw.projects.map((project) => ({
    id: String(project.id || uid('p')),
    title: String(project.title || 'Unbenannt').slice(0, 120),
    status: PROJECT_STATUSES.includes(project.status) ? project.status : 'planned',
    description: String(project.description || '').slice(0, 1000),
    createdAt: project.createdAt || now,
    updatedAt: project.updatedAt || project.createdAt || now
  }));
  const ids = new Set(projects.map((project) => project.id));
  const results = raw.results
    .filter((result) => ids.has(String(result.projectId)))
    .map((result) => ({
      id: String(result.id || uid('r')),
      projectId: String(result.projectId),
      title: String(result.title || 'Unbenannt').slice(0, 140),
      model: String(result.model || '').slice(0, 100),
      status: RESULT_STATUSES.includes(result.status) ? result.status : 'pending',
      score: Number.isFinite(Number(result.score)) && result.score !== null && result.score !== ''
        ? Math.max(0, Math.min(100, Number(result.score)))
        : null,
      reference: String(result.reference || '').slice(0, 200),
      prompt: String(result.prompt || '').slice(0, 4000),
      notes: String(result.notes || '').slice(0, 4000),
      createdAt: result.createdAt || now
    }));
  const activeProjectId = ids.has(String(raw.activeProjectId))
    ? String(raw.activeProjectId)
    : (projects[0] ? projects[0].id : null);
  return { version: 1, activeProjectId, projects, results };
}

function loadData() {
  try {
    const stored = localStorage.getItem(DATA_KEY);
    return stored ? normalizeData(JSON.parse(stored)) : demoData();
  } catch (error) {
    return demoData();
  }
}

function loadSettings() {
  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
  } catch (error) {
    stored = {};
  }
  let theme = stored.theme;
  try {
    theme = localStorage.getItem(THEME_KEY) || theme;
  } catch (error) { /* localStorage nicht verfügbar */ }
  return {
    language: stored.language === 'en' ? 'en' : 'de',
    theme: ['light', 'dark', 'system'].includes(theme) ? theme : 'system'
  };
}

let settings = loadSettings();
let db = loadData();
const ui = {
  projectQuery: '',
  projectStatus: 'all',
  resultProject: 'all',
  resultStatus: 'all'
};

function t(key, variables) {
  const dictionary = I18N[settings.language] || I18N.de;
  let text = dictionary[key] || I18N.de[key] || key;
  if (variables) {
    for (const [name, value] of Object.entries(variables)) {
      text = text.replaceAll('{' + name + '}', String(value));
    }
  }
  return text;
}

function persist() {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(db));
    return true;
  } catch (error) {
    toast(t('toast.storageError'), true);
    return false;
  }
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    localStorage.setItem(THEME_KEY, settings.theme);
  } catch (error) { /* Einstellungen bleiben für die Sitzung aktiv */ }
}

function applyTheme() {
  document.documentElement.dataset.theme = settings.theme;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
}

function formatDate(value) {
  if (!value) return t('common.never');
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '–';
  return new Intl.DateTimeFormat(settings.language === 'de' ? 'de-DE' : 'en-GB', {
    day: '2-digit', month: 'short', year: 'numeric'
  }).format(date);
}

function projectResults(projectId) {
  return db.results
    .filter((result) => result.projectId === projectId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function averageScore(results) {
  const scores = results.map((result) => result.score).filter((score) => Number.isFinite(score));
  return scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null;
}

function getActiveProject() {
  return db.projects.find((project) => project.id === db.activeProjectId) || null;
}

function badge(status, kind) {
  const allowed = kind === 'project' ? PROJECT_STATUSES : RESULT_STATUSES;
  const fallback = kind === 'project' ? 'planned' : 'pending';
  const safe = allowed.includes(status) ? status : fallback;
  return '<span class="badge status-' + safe + '">' + escapeHtml(t('status.' + safe)) + '</span>';
}

function applyI18n() {
  $$('[data-i18n]').forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  $$('[data-i18n-placeholder]').forEach((element) => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });
  $$('[data-lang]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.lang === settings.language));
  });
  document.documentElement.lang = settings.language;
  document.title = t('app.title');
  $('#theme-select').value = settings.theme;
  $('#settings-theme').value = settings.theme;
  $('#settings-language').value = settings.language;
}

function toast(message, isError = false) {
  const element = $('#toast');
  element.textContent = message;
  element.classList.toggle('error', isError);
  element.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => element.classList.remove('show'), 3200);
}

function renderActiveProject() {
  const project = getActiveProject();
  const form = $('#result-form');
  const empty = $('#no-active');
  const status = $('#active-status');

  if (!project) {
    $('#active-title').textContent = t('active.none');
    $('#active-description').textContent = t('active.noneHint');
    $('#active-test-count').textContent = '0';
    $('#active-last-test').textContent = '–';
    $('#active-average').textContent = '–';
    status.hidden = true;
    form.hidden = true;
    empty.hidden = false;
    return;
  }

  const results = projectResults(project.id);
  const average = averageScore(results);
  $('#active-title').textContent = project.title;
  $('#active-description').textContent = project.description || t('common.noDescription');
  $('#active-test-count').textContent = String(results.length);
  $('#active-last-test').textContent = results.length ? formatDate(results[0].createdAt) : t('common.never');
  $('#active-average').textContent = average === null ? '–' : Math.round(average) + '/100';
  status.hidden = false;
  status.className = 'badge status-' + project.status;
  status.textContent = t('status.' + project.status);
  form.hidden = false;
  empty.hidden = true;
  $('#result-fields').disabled = false;
}

function renderSummary() {
  $('#status-summary').innerHTML = PROJECT_STATUSES.map((status) => {
    const count = db.projects.filter((project) => project.status === status).length;
    return '<div class="summary-row">' + badge(status, 'project') + '<strong>' + count + '</strong></div>';
  }).join('');

  const recent = [...db.results]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);
  $('#recent-results').innerHTML = recent.length ? recent.map((result) => {
    const project = db.projects.find((entry) => entry.id === result.projectId);
    return '<li><strong>' + escapeHtml(result.title) + '</strong><small>'
      + escapeHtml((project ? project.title : t('common.noProject')) + ' · ' + result.model + ' · ' + formatDate(result.createdAt))
      + '</small></li>';
  }).join('') : '<li class="muted">' + escapeHtml(t('common.noData')) + '</li>';
}

function projectActions(project) {
  const active = project.id === db.activeProjectId;
  return (active ? '' : '<button type="button" class="button small ghost" data-action="activate" data-id="'
      + escapeHtml(project.id) + '">' + escapeHtml(t('common.activate')) + '</button>')
    + '<button type="button" class="button small ghost" data-action="edit-project" data-id="'
      + escapeHtml(project.id) + '">' + escapeHtml(t('common.edit')) + '</button>'
    + '<button type="button" class="button small danger" data-action="delete-project" data-id="'
      + escapeHtml(project.id) + '">' + escapeHtml(t('common.delete')) + '</button>';
}

function renderProjectOverview() {
  const container = $('#project-overview');
  if (!db.projects.length) {
    container.innerHTML = '<p class="empty-inline">' + escapeHtml(t('overview.empty')) + '</p>';
    return;
  }
  const projects = [...db.projects].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  container.innerHTML = projects.map((project) => {
    const results = projectResults(project.id);
    const active = project.id === db.activeProjectId;
    return '<article class="project-tile' + (active ? ' is-active' : '') + '">'
      + badge(project.status, 'project')
      + '<h3>' + escapeHtml(project.title) + '</h3>'
      + '<p>' + escapeHtml(project.description || t('common.noDescription')) + '</p>'
      + '<div class="project-meta"><span>' + results.length + ' ' + escapeHtml(t('footer.tests')) + '</span>'
      + '<span>' + escapeHtml(results.length ? formatDate(results[0].createdAt) : t('common.never')) + '</span></div>'
      + '<div class="project-actions">' + projectActions(project) + '</div></article>';
  }).join('');
}

function renderProjectsTable() {
  const query = ui.projectQuery.trim().toLowerCase();
  const projects = db.projects.filter((project) => {
    const matchesQuery = !query || (project.title + ' ' + project.description).toLowerCase().includes(query);
    const matchesStatus = ui.projectStatus === 'all' || project.status === ui.projectStatus;
    return matchesQuery && matchesStatus;
  });
  $('#project-table-body').innerHTML = projects.map((project) => {
    const results = projectResults(project.id);
    return '<tr><td><span class="cell-title">' + escapeHtml(project.title) + '</span>'
      + '<span class="cell-subtitle">' + escapeHtml(project.description || t('common.noDescription')) + '</span></td>'
      + '<td>' + badge(project.status, 'project') + '</td>'
      + '<td>' + results.length + '</td>'
      + '<td>' + escapeHtml(formatDate(project.updatedAt)) + '</td>'
      + '<td class="actions">' + projectActions(project) + '</td></tr>';
  }).join('');
  $('#project-table-empty').hidden = projects.length > 0;
}

function renderResultFilters() {
  const filter = $('#result-project-filter');
  if (ui.resultProject !== 'all' && !db.projects.some((project) => project.id === ui.resultProject)) {
    ui.resultProject = 'all';
  }
  filter.innerHTML = '<option value="all">' + escapeHtml(t('filter.allProjects')) + '</option>'
    + db.projects.map((project) => '<option value="' + escapeHtml(project.id) + '">'
      + escapeHtml(project.title) + '</option>').join('');
  filter.value = ui.resultProject;
  $('#result-status-filter').value = ui.resultStatus;

  const settingsSelect = $('#settings-active-project');
  settingsSelect.innerHTML = db.projects.length
    ? db.projects.map((project) => '<option value="' + escapeHtml(project.id) + '">'
      + escapeHtml(project.title) + '</option>').join('')
    : '<option value="">' + escapeHtml(t('common.noProject')) + '</option>';
  settingsSelect.value = db.activeProjectId || '';
  settingsSelect.disabled = !db.projects.length;
}

function renderResults() {
  const results = [...db.results]
    .filter((result) => ui.resultProject === 'all' || result.projectId === ui.resultProject)
    .filter((result) => ui.resultStatus === 'all' || result.status === ui.resultStatus)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  $('#result-table-body').innerHTML = results.map((result) => {
    const project = db.projects.find((entry) => entry.id === result.projectId);
    return '<tr><td><span class="cell-title">' + escapeHtml(result.title) + '</span>'
      + '<span class="cell-subtitle">' + escapeHtml(result.notes || result.prompt || '') + '</span></td>'
      + '<td>' + escapeHtml(project ? project.title : t('common.noProject')) + '</td>'
      + '<td>' + escapeHtml(result.model) + '</td>'
      + '<td>' + badge(result.status, 'result') + '</td>'
      + '<td>' + (result.score === null ? '–' : escapeHtml(result.score + '/100')) + '</td>'
      + '<td>' + escapeHtml(result.reference || '–') + '</td>'
      + '<td>' + escapeHtml(formatDate(result.createdAt)) + '</td>'
      + '<td class="actions"><button type="button" class="button small danger" data-action="delete-result" data-id="'
      + escapeHtml(result.id) + '">' + escapeHtml(t('common.delete')) + '</button></td></tr>';
  }).join('');
  $('#result-table-empty').hidden = results.length > 0;
}

function renderAnalytics() {
  const total = db.results.length;
  const passed = db.results.filter((result) => result.status === 'passed').length;
  const average = averageScore(db.results);
  $('#stat-projects').textContent = String(db.projects.length);
  $('#stat-tests').textContent = String(total);
  $('#stat-passrate').textContent = total ? Math.round(passed / total * 100) + ' %' : '0 %';
  $('#stat-score').textContent = average === null ? '–' : Math.round(average) + '/100';

  $('#status-bars').innerHTML = RESULT_STATUSES.map((status) => {
    const count = db.results.filter((result) => result.status === status).length;
    const percent = total ? Math.round(count / total * 100) : 0;
    return '<div><div class="bar-label"><span>' + escapeHtml(t('status.' + status)) + '</span><strong>'
      + count + ' · ' + percent + ' %</strong></div><div class="progress-track"><div class="progress-fill '
      + status + '" style="width:' + percent + '%"></div></div></div>';
  }).join('');

  const models = new Map();
  db.results.forEach((result) => models.set(result.model, (models.get(result.model) || 0) + 1));
  const modelEntries = [...models.entries()].sort((a, b) => b[1] - a[1]);
  $('#model-stats').innerHTML = modelEntries.length
    ? modelEntries.map(([model, count]) => '<span class="model-chip">' + escapeHtml(model)
      + '<strong>' + count + '</strong></span>').join('')
    : '<p class="muted">' + escapeHtml(t('common.noData')) + '</p>';

  $('#analytics-project-body').innerHTML = db.projects.length ? db.projects.map((project) => {
    const results = projectResults(project.id);
    const projectAverage = averageScore(results);
    return '<tr><td><span class="cell-title">' + escapeHtml(project.title) + '</span></td>'
      + '<td>' + badge(project.status, 'project') + '</td>'
      + '<td>' + results.length + '</td>'
      + '<td>' + results.filter((result) => result.status === 'passed').length + '</td>'
      + '<td>' + results.filter((result) => result.status === 'failed').length + '</td>'
      + '<td>' + (projectAverage === null ? '–' : Math.round(projectAverage) + '/100') + '</td></tr>';
  }).join('') : '<tr><td colspan="6" class="empty-inline">' + escapeHtml(t('common.noData')) + '</td></tr>';
}

function updateFooter() {
  $('#footer-project-count').textContent = String(db.projects.length);
  $('#footer-test-count').textContent = String(db.results.length);
}

function renderAll() {
  applyI18n();
  renderActiveProject();
  renderSummary();
  renderProjectOverview();
  renderProjectsTable();
  renderResultFilters();
  renderResults();
  renderAnalytics();
  updateFooter();
}

function renderRoute() {
  const requested = location.hash.slice(1);
  const route = ROUTES.includes(requested) ? requested : 'home';
  $$('.view').forEach((view) => { view.hidden = view.dataset.view !== route; });
  $$('[data-route]').forEach((link) => {
    if (link.dataset.route === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (!renderRoute.initial) {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  renderRoute.initial = false;
}

function openProjectDialog(project) {
  const dialog = $('#project-dialog');
  const form = $('#project-form');
  form.reset();
  form.elements.id.value = project ? project.id : '';
  form.elements.title.value = project ? project.title : '';
  form.elements.status.value = project ? project.status : 'active';
  form.elements.description.value = project ? project.description : '';
  $('#project-dialog-title').textContent = t(project ? 'common.editProject' : 'common.createProject');
  $('#project-form-error').textContent = '';
  dialog.showModal();
}

function setLanguage(language) {
  settings.language = language === 'en' ? 'en' : 'de';
  saveSettings();
  renderAll();
}

function setTheme(theme) {
  settings.theme = ['light', 'dark', 'system'].includes(theme) ? theme : 'system';
  applyTheme();
  saveSettings();
  applyI18n();
}

$('#result-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const project = getActiveProject();
  if (!project) return;
  const form = event.currentTarget;
  const data = new FormData(form);
  const scoreRaw = String(data.get('score') || '').trim();
  const parsedScore = Number(scoreRaw);
  const result = {
    id: uid('r'),
    projectId: project.id,
    title: String(data.get('title') || '').trim(),
    model: String(data.get('model') || '').trim(),
    status: RESULT_STATUSES.includes(data.get('status')) ? data.get('status') : 'pending',
    score: scoreRaw === '' || !Number.isFinite(parsedScore)
      ? null
      : Math.max(0, Math.min(100, parsedScore)),
    reference: String(data.get('reference') || '').trim(),
    prompt: String(data.get('prompt') || '').trim(),
    notes: String(data.get('notes') || '').trim(),
    createdAt: new Date().toISOString()
  };
  if (!result.title || !result.model) return;
  db.results.unshift(result);
  project.updatedAt = result.createdAt;
  if (persist()) {
    form.reset();
    renderAll();
    toast(t('toast.resultSaved'));
  }
});

$('#project-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const id = String(data.get('id') || '');
  const title = String(data.get('title') || '').trim();
  if (!title) {
    $('#project-form-error').textContent = t('common.titleRequired');
    return;
  }
  const now = new Date().toISOString();
  if (id) {
    const project = db.projects.find((entry) => entry.id === id);
    if (project) {
      project.title = title;
      project.status = PROJECT_STATUSES.includes(data.get('status')) ? data.get('status') : project.status;
      project.description = String(data.get('description') || '').trim();
      project.updatedAt = now;
    }
  } else {
    const project = {
      id: uid('p'),
      title,
      status: PROJECT_STATUSES.includes(data.get('status')) ? data.get('status') : 'active',
      description: String(data.get('description') || '').trim(),
      createdAt: now,
      updatedAt: now
    };
    db.projects.push(project);
    db.activeProjectId = project.id;
  }
  if (persist()) {
    $('#project-dialog').close();
    renderAll();
    toast(t('toast.projectSaved'));
  }
});

$('#cancel-project').addEventListener('click', () => $('#project-dialog').close());
$('#project-dialog').addEventListener('click', (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});

$$('[data-lang]').forEach((button) => {
  button.addEventListener('click', () => setLanguage(button.dataset.lang));
});
$('#theme-select').addEventListener('change', (event) => setTheme(event.target.value));
$('#settings-theme').addEventListener('change', (event) => setTheme(event.target.value));
$('#settings-language').addEventListener('change', (event) => setLanguage(event.target.value));
$('#settings-active-project').addEventListener('change', (event) => {
  if (!event.target.value) return;
  db.activeProjectId = event.target.value;
  persist();
  renderAll();
  toast(t('toast.activated'));
});

$('#project-search').addEventListener('input', (event) => {
  ui.projectQuery = event.target.value;
  renderProjectsTable();
});
$('#project-status-filter').addEventListener('change', (event) => {
  ui.projectStatus = event.target.value;
  renderProjectsTable();
});
$('#result-project-filter').addEventListener('change', (event) => {
  ui.resultProject = event.target.value;
  renderResults();
});
$('#result-status-filter').addEventListener('change', (event) => {
  ui.resultStatus = event.target.value;
  renderResults();
});

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === 'new-project') {
    openProjectDialog(null);
    return;
  }

  if (action === 'new-result') {
    if (!db.projects.length) {
      openProjectDialog(null);
      return;
    }
    location.hash = 'home';
    setTimeout(() => {
      const input = $('#result-form input[name="title"]');
      if (input) input.focus();
    }, 60);
    return;
  }

  if (action === 'activate') {
    if (!db.projects.some((project) => project.id === id)) return;
    db.activeProjectId = id;
    persist();
    renderAll();
    toast(t('toast.activated'));
    return;
  }

  if (action === 'edit-project') {
    const project = db.projects.find((entry) => entry.id === id);
    if (project) openProjectDialog(project);
    return;
  }

  if (action === 'delete-project') {
    const project = db.projects.find((entry) => entry.id === id);
    if (!project) return;
    if (!window.confirm(t('confirm.deleteProject', { title: project.title }))) return;
    db.projects = db.projects.filter((entry) => entry.id !== id);
    db.results = db.results.filter((result) => result.projectId !== id);
    if (db.activeProjectId === id) db.activeProjectId = db.projects[0] ? db.projects[0].id : null;
    persist();
    renderAll();
    toast(t('toast.deleted'));
    return;
  }

  if (action === 'delete-result') {
    const result = db.results.find((entry) => entry.id === id);
    if (!result) return;
    if (!window.confirm(t('confirm.deleteResult', { title: result.title }))) return;
    db.results = db.results.filter((entry) => entry.id !== id);
    persist();
    renderAll();
    toast(t('toast.deleted'));
  }
});

$('#export-data').addEventListener('click', () => {
  const payload = JSON.stringify({ ...db, exportedAt: new Date().toISOString() }, null, 2);
  const url = URL.createObjectURL(new Blob([payload], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'promptlab-export-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(t('toast.exported'));
});

$('#import-data').addEventListener('change', async (event) => {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  try {
    const imported = normalizeData(JSON.parse(await file.text()));
    if (!window.confirm(t('confirm.import'))) return;
    db = imported;
    persist();
    renderAll();
    toast(t('toast.imported'));
  } catch (error) {
    toast(t('toast.importError'), true);
  } finally {
    event.target.value = '';
  }
});

$('#reset-demo').addEventListener('click', () => {
  if (!window.confirm(t('confirm.resetDemo'))) return;
  db = demoData();
  persist();
  renderAll();
  toast(t('toast.demoReset'));
});

$('#clear-data').addEventListener('click', () => {
  if (!window.confirm(t('confirm.clear'))) return;
  db = { version: 1, activeProjectId: null, projects: [], results: [] };
  persist();
  renderAll();
  toast(t('toast.cleared'));
});

window.addEventListener('hashchange', renderRoute);
window.addEventListener('storage', (event) => {
  if (event.key === DATA_KEY) {
    db = loadData();
    renderAll();
  } else if (event.key === SETTINGS_KEY || event.key === THEME_KEY) {
    settings = loadSettings();
    applyTheme();
    renderAll();
  }
});

applyTheme();
persist();
renderAll();
renderRoute();
