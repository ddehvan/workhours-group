# Payroll: HTTPS when moving to our own server

Current hosting (GitHub Pages) already redirects every `http://` address to
`https://` with a 301, and `.htaccess` / `web.config` are inert there. These
files travel with the repository so the move later needs no code change.
GitHub Pages may not serve dotfiles such as `.htaccess`, but the file is in
the repository and will be there when the folder is copied to our server.

Important: no redirect file or script can create a certificate. The future
server still needs a valid SSL certificate for the domain, installed and
auto-renewing, before HTTPS forcing is switched on. The in-page guard in
`index.html` is only a safety net; the server redirect below is the real one.

## 1. Get a free certificate (Let's Encrypt)

- Apache or Nginx on Linux: install Certbot, then for example
  `sudo certbot --nginx -d example.com -d www.example.com`
  (or `--apache`). Certbot installs the certificate, can add the redirect,
  and sets up automatic renewal (systemd timer or cron running
  `certbot renew`). Check it with `sudo certbot renew --dry-run`.
- IIS on Windows: use win-acme (wacs.exe) to obtain and bind the
  certificate; it creates a scheduled task for automatic renewal.
- Point DNS at the server first, and keep port 80 reachable so renewal
  challenges keep working; the redirect below does not block them because
  Certbot answers the challenge before redirecting (webroot/standalone
  plugins handle this; if renewal fails, exempt `/.well-known/acme-challenge/`).

## 2. Force HTTPS on the server

- Apache / LiteSpeed: the `.htaccess` in this folder already does a 301
  redirect to HTTPS and sends conservative HSTS
  (`max-age=31536000`, no `includeSubDomains`, no `preload`).
  Requires `mod_rewrite` (and `mod_headers` for HSTS) and
  `AllowOverride` permitting it, or paste the same rules into the vhost.
- IIS: the `web.config` in this folder does the same via URL Rewrite.
- Nginx: add a port-80 server block that only redirects:

  ```nginx
  server {
      listen 80;
      server_name example.com www.example.com;
      return 301 https://$host$request_uri;
  }
  ```

  And in the HTTPS server block, optionally:
  `add_header Strict-Transport-Security "max-age=31536000" always;`

## 3. After the move, verify

- `curl -I http://example.com/` returns `301` with a `Location: https://...`.
- `curl -I https://example.com/` returns `200` and the HSTS header.
- The certificate is valid for every hostname used, and renewal is
  scheduled (Certbot timer / win-acme task), tested with a dry run.
- Only consider HSTS `includeSubDomains` / `preload` later, once every
  subdomain is confirmed HTTPS-ready; preload is hard to undo.

## Dedicated-server migration: security checklist

Two different moves, two different risk levels:

- **Frontend-only move** (the app files go to our server, Supabase stays):
  today's protections stay as they are — Supabase Auth holds the passwords,
  row-level security isolates organizations, and queries stay parameterized.
  Only the HTTPS items above are new work.
- **Backend/database move** (our own API and database replace Supabase):
  every protection Supabase gives today must be rebuilt and tested before
  go-live, then live-tested again after the move. Do not go live on the
  checklist below unchecked:

  - [ ] HTTPS everywhere with HSTS and an auto-renewing certificate
        (Let's Encrypt / Certbot or win-acme), renewal dry-run tested.
  - [ ] Parameterized queries only, never string-built SQL
        (in .NET: `SqlParameter` or Entity Framework parameters;
        no `"SELECT ..." + userInput` anywhere).
  - [ ] Passwords stored only as Argon2 or bcrypt hashes — never plain,
        never reversibly encrypted, never in code or logs.
  - [ ] Secrets (DB connection, API keys, mail password) in environment
        variables or a vault, never committed to the repository.
  - [ ] Server-side authorization on every request, the equivalent of
        today's row-level security: a user can only ever reach their own
        organizations' data, checked on the server, not just hidden in UI.
  - [ ] XSS escaping: user text is escaped on output, no raw HTML from
        user input, no `javascript:` links.
  - [ ] Login rate limiting / lockout after repeated failures, plus
        generic error messages that do not reveal whether an account exists.
  - [ ] Least-privilege database user: the app account can do only what
        the app needs, no admin/owner rights.
  - [ ] Firewall on, only needed ports open; OS and web-server updates
        applied regularly.
  - [ ] Backups scheduled and restore actually tested, not just assumed.
