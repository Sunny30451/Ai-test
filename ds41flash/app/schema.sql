-- Datenbankschema der GitHub-Account-Verwaltung (SQLite)
-- Neuimplementierung im Unterordner app; die Dateien aus crud/ bleiben unveraendert.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS accounts (
    account_id  INTEGER PRIMARY KEY,
    login       TEXT    NOT NULL UNIQUE COLLATE NOCASE,
    name        TEXT,
    email       TEXT,
    avatar_url  TEXT,
    type        TEXT    NOT NULL DEFAULT 'User'
                        CHECK (type IN ('User', 'Organization')),
    html_url    TEXT,
    created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS repositories (
    repository_id  INTEGER PRIMARY KEY,
    account_id     INTEGER NOT NULL
                   REFERENCES accounts (account_id) ON DELETE CASCADE ON UPDATE CASCADE,
    name           TEXT    NOT NULL,
    full_name      TEXT    NOT NULL UNIQUE,
    description    TEXT,
    private        INTEGER NOT NULL DEFAULT 0 CHECK (private IN (0, 1)),
    default_branch TEXT    NOT NULL DEFAULT 'main',
    html_url       TEXT,
    created_at     TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    UNIQUE (account_id, name)
);

CREATE TABLE IF NOT EXISTS branches (
    branch_id    INTEGER PRIMARY KEY,
    repository_id INTEGER NOT NULL
                   REFERENCES repositories (repository_id) ON DELETE CASCADE,
    name         TEXT    NOT NULL,
    commit_sha   TEXT    NOT NULL,
    protected    INTEGER NOT NULL DEFAULT 0 CHECK (protected IN (0, 1)),
    UNIQUE (repository_id, name)
);

CREATE TABLE IF NOT EXISTS commits (
    commit_id    INTEGER PRIMARY KEY,
    repository_id INTEGER NOT NULL
                   REFERENCES repositories (repository_id) ON DELETE CASCADE,
    sha          TEXT    NOT NULL,
    message      TEXT    NOT NULL CHECK (length(trim(message)) > 0),
    author_name  TEXT,
    author_email TEXT,
    committed_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    UNIQUE (repository_id, sha)
);

CREATE INDEX IF NOT EXISTS idx_repositories_account ON repositories (account_id);
CREATE INDEX IF NOT EXISTS idx_branches_repository ON branches (repository_id);
CREATE INDEX IF NOT EXISTS idx_commits_repository ON commits (repository_id, committed_at DESC);

CREATE VIEW IF NOT EXISTS v_account_stats AS
SELECT a.account_id,
       a.login,
       a.type,
       COUNT(DISTINCT r.repository_id) AS repositories,
       COUNT(DISTINCT b.branch_id)     AS branches,
       COUNT(DISTINCT c.commit_id)     AS commits
FROM accounts AS a
LEFT JOIN repositories AS r ON r.account_id = a.account_id
LEFT JOIN branches AS b ON b.repository_id = r.repository_id
LEFT JOIN commits AS c ON c.repository_id = r.repository_id
GROUP BY a.account_id, a.login, a.type;
