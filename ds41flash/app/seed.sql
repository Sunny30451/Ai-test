-- Beispieldaten (fiktiv, nur fuer Entwicklung und Tests)
DELETE FROM commits;
DELETE FROM branches;
DELETE FROM repositories;
DELETE FROM accounts;

INSERT INTO accounts (login, name, email, type, html_url) VALUES
    ('octocat', 'The Octocat', 'octocat@example.org', 'User', 'https://github.com/octocat'),
    ('acme-org', 'ACME Organisation', 'info@example.org', 'Organization', 'https://github.com/acme-org');

INSERT INTO repositories (account_id, name, full_name, description, private, default_branch, html_url) VALUES
    (1, 'hello-world', 'octocat/hello-world', 'Oeffentliches Beispiel-Repository', 0, 'main', 'https://github.com/octocat/hello-world'),
    (1, 'private-notes', 'octocat/private-notes', 'Privates Notiz-Repository', 1, 'main', 'https://github.com/octocat/private-notes'),
    (2, 'platform', 'acme-org/platform', 'Interne Plattform', 1, 'develop', 'https://github.com/acme-org/platform');

INSERT INTO branches (repository_id, name, commit_sha, protected) VALUES
    (1, 'main', 'a1b2c3d4', 1),
    (1, 'develop', 'b2c3d4e5', 0),
    (3, 'develop', 'c3d4e5f6', 1);

INSERT INTO commits (repository_id, sha, message, author_name, author_email) VALUES
    (1, 'a1b2c3d4', 'Initial commit', 'The Octocat', 'octocat@example.org'),
    (1, 'b2c3d4e5', 'Add README', 'The Octocat', 'octocat@example.org'),
    (3, 'c3d4e5f6', 'Bootstrap platform', 'ACME Bot', 'bot@example.org');
