import fs from 'fs';
import path from 'path';
import os from 'os';

const deviceCode = 'Hyl9aQMByfe-CDf8AXAUcIjO3qQEDaUk98igj89FVT8';
const intervalSec = 5;

async function poll() {
  console.log('[Antideploy] Polling for user authorization...');
  while (true) {
    try {
      const res = await fetch('https://antideploy.com/api/v1/device/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceCode }),
      });

      const data = await res.json();

      if (res.status === 200 && data.token) {
        const configDir = path.join(os.homedir(), '.antideploy');
        if (!fs.existsSync(configDir)) {
          fs.mkdirSync(configDir, { recursive: true, mode: 0o700 });
        }
        const configFile = path.join(configDir, 'config.json');
        fs.writeFileSync(configFile, JSON.stringify({ token: data.token }, null, 2), {
          mode: 0o600,
        });

        console.log('\n[Antideploy Success] Successfully connected to Antideploy!');
        console.log(`Account: ${data.account?.label || data.account?.email || 'Connected'}`);
        process.exit(0);
      }

      if (data.error === 'authorization_pending') {
        // Still waiting for user approval
        await new Promise((r) => setTimeout(r, intervalSec * 1000));
        continue;
      }

      if (data.error === 'access_denied') {
        console.error('\n[Antideploy] User denied authorization.');
        process.exit(1);
      }

      if (data.error === 'expired_token') {
        console.error('\n[Antideploy] Device code expired. Please request a new code.');
        process.exit(1);
      }

      console.warn('[Antideploy] Unexpected response:', data);
      await new Promise((r) => setTimeout(r, intervalSec * 1000));
    } catch (err) {
      console.error('[Antideploy] Poll error:', err.message);
      await new Promise((r) => setTimeout(r, intervalSec * 1000));
    }
  }
}

poll();
