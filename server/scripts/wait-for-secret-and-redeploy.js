import fs from 'fs';
import path from 'path';
import os from 'os';
import { execSync } from 'child_process';

async function waitForSecret() {
  const configPath = path.join(os.homedir(), '.antideploy', 'config.json');
  const { token } = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const { applicationId: appId } = JSON.parse(fs.readFileSync('.antideploy.json', 'utf8'));

  console.log('[Antideploy] Waiting for user to submit MONGO_URI...');
  while (true) {
    await new Promise((r) => setTimeout(r, 4000));
    try {
      const res = await fetch(`https://antideploy.com/api/v1/secrets?applicationId=${appId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.keys && data.keys.includes('MONGO_URI')) {
        console.log('\n[Antideploy] MONGO_URI detected in encrypted application secrets!');
        console.log('[Antideploy] Triggering deployment with new secrets...');
        execSync('node server/scripts/deploy-antideploy.js', { stdio: 'inherit' });
        process.exit(0);
      }
    } catch (e) {
      console.error('[Error polling secrets]:', e.message);
    }
  }
}

waitForSecret().catch(console.error);
