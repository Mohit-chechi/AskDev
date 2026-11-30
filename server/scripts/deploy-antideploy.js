import fs from 'fs';
import path from 'path';
import os from 'os';
import { execSync } from 'child_process';

async function deploy() {
  const configPath = path.join(os.homedir(), '.antideploy', 'config.json');
  if (!fs.existsSync(configPath)) {
    console.error('No token found in ~/.antideploy/config.json');
    process.exit(1);
  }
  const { token } = JSON.parse(fs.readFileSync(configPath, 'utf8'));

  const antideployConfig = JSON.parse(fs.readFileSync('.antideploy.json', 'utf8'));
  const appId = antideployConfig.applicationId;
  console.log(`[Deploy] Target application ID: ${appId}`);

  // 1. Create clean tar archive
  const tarPath = path.resolve('antideploy-bundle.tar.gz');
  if (fs.existsSync(tarPath)) fs.unlinkSync(tarPath);

  console.log('[Deploy] Creating project archive...');
  const excludeArgs = [
    '--exclude=.git',
    '--exclude=node_modules',
    '--exclude=client/node_modules',
    '--exclude=server/node_modules',
    '--exclude=data',
    '--exclude=.env',
    '--exclude=server/.env',
    '--exclude=client/dist',
    '--exclude=antideploy-bundle.tar.gz',
    '--exclude=deploy.tar.gz',
  ].join(' ');

  execSync(`tar -czf "${tarPath}" ${excludeArgs} .`, { stdio: 'inherit' });
  const stat = fs.statSync(tarPath);
  console.log(`[Deploy] Archive created: ${(stat.size / (1024 * 1024)).toFixed(2)} MB`);

  // 2. Upload archive via FormData
  console.log('[Deploy] Uploading archive to Antideploy...');
  const fileBuffer = fs.readFileSync(tarPath);
  const blob = new Blob([fileBuffer], { type: 'application/gzip' });
  const formData = new FormData();
  formData.append('archive', blob, 'archive.tar.gz');

  const deployRes = await fetch(`https://antideploy.com/api/v1/deploy?applicationId=${appId}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  // Clean up tar archive immediately
  if (fs.existsSync(tarPath)) fs.unlinkSync(tarPath);

  const deployData = await deployRes.json();
  console.log('[Deploy] Response:', deployData);

  if (deployRes.status === 200 && deployData.status === 'unchanged') {
    console.log('[Deploy] Code is unchanged since last deploy.');
    return;
  }

  if (deployRes.status !== 202 || !deployData.taskId) {
    console.error('[Deploy Failed to Queue]:', deployData);
    process.exit(1);
  }

  const taskId = deployData.taskId;
  console.log(`[Deploy] Queued successfully! Task ID: ${taskId}`);

  // 3. Poll deployment status
  console.log('[Deploy] Watching build and deployment...');
  let lastStep = '';
  while (true) {
    await new Promise((r) => setTimeout(r, 4000));
    const pollRes = await fetch(`https://antideploy.com/api/v1/deployments/${taskId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const pollData = await pollRes.json();

    const currentStep = pollData.currentStep || pollData.step || pollData.status;
    if (currentStep !== lastStep) {
      console.log(` -> Step: ${currentStep} (${pollData.status})`);
      lastStep = currentStep;
    }

    if (pollData.status === 'succeeded') {
      console.log('\n========================================================');
      console.log('[DEPLOYMENT SUCCEEDED]');
      console.log(`Summary: ${pollData.summary}`);
      console.log(`URL: ${pollData.url || 'https://devask.antideploy.app'}`);
      console.log('========================================================');

      if (pollData.security) {
        console.log('[Security Audit]:', pollData.security);
      }
      break;
    }

    if (pollData.status === 'failed') {
      console.error('\n========================================================');
      console.error('[DEPLOYMENT FAILED]');
      console.error(`Error: ${pollData.error}`);
      console.error(`Failed Step: ${pollData.failedStep}`);
      if (pollData.deployment?.buildLog) {
        console.error('\n--- Build Log Tail ---\n', pollData.deployment.buildLog);
      }
      if (pollData.deployment?.runtimeLog) {
        console.error('\n--- Runtime Log Tail ---\n', pollData.deployment.runtimeLog);
      }
      console.error('========================================================');
      process.exit(1);
    }
  }
}

deploy().catch((err) => {
  console.error('[Deploy Error]:', err);
  process.exit(1);
});
