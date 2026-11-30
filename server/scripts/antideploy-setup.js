import fs from 'fs';
import path from 'path';
import os from 'os';

async function setup() {
  const configPath = path.join(os.homedir(), '.antideploy', 'config.json');
  if (!fs.existsSync(configPath)) {
    console.error('No token found in ~/.antideploy/config.json');
    process.exit(1);
  }
  const { token } = JSON.parse(fs.readFileSync(configPath, 'utf8'));

  // 1. List existing applications
  const listRes = await fetch('https://antideploy.com/api/v1/applications', {
    headers: { Authorization: `Bearer ${token}` },
  });
  const listData = await listRes.json();
  console.log('[Antideploy] Existing applications:', listData.applications?.map((a) => `${a.name} (${a.id})`));

  let appId = null;
  const existing = listData.applications?.find((a) => a.name.toLowerCase() === 'devask' || a.name.toLowerCase() === 'bee-project');
  if (existing) {
    appId = existing.id;
    console.log(`[Antideploy] Reusing existing application: ${existing.name} [${appId}]`);
  } else {
    // 2. Create new application
    console.log('[Antideploy] Creating new application "devask"...');
    const createRes = await fetch('https://antideploy.com/api/v1/applications', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: 'devask' }),
    });
    const createData = await createRes.json();
    if (createRes.status === 409 && createData.applicationId) {
      appId = createData.applicationId;
      console.log(`[Antideploy] Application already exists: [${appId}]`);
    } else if (createRes.ok && createData.applicationId) {
      appId = createData.applicationId;
      console.log(`[Antideploy] Created application: [${appId}] Dashboard: ${createData.dashboard}`);
    } else {
      console.error('[Antideploy] Failed to create application:', createData);
      process.exit(1);
    }
  }

  // 3. Write .antideploy.json
  const targetPath = path.resolve('.antideploy.json');
  fs.writeFileSync(targetPath, JSON.stringify({ applicationId: appId }, null, 2));
  console.log(`[Antideploy] Saved applicationId to ${targetPath}`);
}

setup().catch(console.error);
