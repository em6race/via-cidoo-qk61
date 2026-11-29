# Oracle VM Private Hub Deployment

Zero-dependency authenticated gateway + HTTPS Cloudflare Tunnel so WebHID (`navigator.hid`) works over a valid HTTPS Secure Context while keeping the site private behind a 30-day signed `HttpOnly` cookie gate.

## Files on Oracle VM (`/home/ubuntu/qk61-hub/`)
- `dist/` — Built Vite static bundle (`npx vite build`)
- `server.mjs` — Bound to `127.0.0.1:8096` (`401` login gate for unauthenticated requests, `scrypt` password check, `30d` HMAC-signed cookie, rate limiting `6` tries / `10` min, `noindex`)
- `set-password.mjs` — Rotates the password hash & invalidates active sessions:
  ```bash
  /home/ubuntu/.nvm/versions/node/v22.23.5/bin/node /home/ubuntu/qk61-hub/set-password.mjs /home/ubuntu/qk61-hub/.env "YOUR_NEW_PASSWORD"
  sudo systemctl restart qk61-hub-web
  ```
- `run_tunnel.sh` — Exposes `127.0.0.1:8096` via `cloudflared` HTTPS and writes the live URL to `/home/ubuntu/qk61-hub/.tunnel_url`
- Systemd services: `qk61-hub-web.service` & `qk61-hub-tunnel.service`
