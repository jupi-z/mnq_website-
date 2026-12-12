# MonarQue contact email relay

This small service receives the bilingual static site's contact form and relays
the message to `contact@monarquegrp.com` over Hostinger SMTP. It listens only on
loopback and is intended to be exposed through the site's existing HTTPS Nginx
virtual host at `POST /api/contact`.

## Runtime configuration

Install a root-owned `/etc/monarque-contact-relay.env` with mode `0600`:

```ini
CONTACT_RELAY_HOST=127.0.0.1
CONTACT_RELAY_PORT=4177
CONTACT_ALLOWED_ORIGINS=https://monarquegrp.com
CONTACT_RECIPIENT=contact@monarquegrp.com
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_USER=contact@monarquegrp.com
SMTP_PASSWORD_BASE64=BASE64_ENCODED_MAILBOX_PASSWORD
```

On the authorized Windows workstation, run the script with Windows PowerShell
5.1 or newer (`powershell.exe`); it prompts for the mailbox password with hidden
input and writes the settings to the VPS over the existing `kit-service` SSH
alias with root-only permissions. Use an absolute script path when the shell is
currently in another project directory.

The SMTP password must only exist in this server-side environment file or a
secret manager. Store its UTF-8 value as Base64 in `SMTP_PASSWORD_BASE64` to
avoid environment-file quoting problems; Base64 is encoding, not encryption.
Never commit the password or its encoded value, pass it in a command-line
argument, or expose it to browser code. Hostinger lists `smtp.hostinger.com:465` with SSL/TLS as its
standard outgoing configuration; port 587 with STARTTLS is the documented
fallback.

## Deployment

Install the package dependencies in this directory, place the release under
`/opt/monarque-contact-relay/releases/<git-sha>`, and update the `current`
symlink atomically. Install the included systemd unit as
`/etc/systemd/system/monarque-contact-relay.service`. Do not enable the service
until the environment file is present and its permissions have been checked.

Add this location only to the `monarquegrp.com` TLS server block, then run
`nginx -t` before reloading Nginx:

```nginx
location = /api/contact {
    client_max_body_size 12k;
    proxy_pass http://127.0.0.1:4177/api/contact;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_connect_timeout 3s;
    proxy_send_timeout 25s;
    proxy_read_timeout 25s;
}
```

After configuration, validate the relay health check locally and submit one
authorized end-to-end test message. The form must only report success after the
mail server has accepted the message. The service does not persist form bodies.
