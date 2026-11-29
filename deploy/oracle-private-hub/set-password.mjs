import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const envPath = path.resolve(process.argv[2] || '.env');
const newPassword = process.argv[3];

if (!newPassword || newPassword.length < 4) {
  console.error('Usage: node set-password.mjs <.env path> <new_password_min_4_chars>');
  process.exit(1);
}

const salt = crypto.randomBytes(16).toString('hex');
const hash = crypto.scryptSync(newPassword, salt, 32).toString('hex');
const sessionSecret = crypto.randomBytes(32).toString('hex');

const content = [
  'HOST=127.0.0.1',
  'PORT=8096',
  'DIST_DIR=/home/ubuntu/qk61-hub/dist',
  `ACCESS_SALT=${salt}`,
  `ACCESS_SCRYPT_HASH=${hash}`,
  `SESSION_SECRET=${sessionSecret}`,
].join('\n') + '\n';

fs.writeFileSync(envPath, content, {mode: 0o600});
console.log(`Updated credentials hash safely in ${envPath} (previous sessions invalidated).`);
