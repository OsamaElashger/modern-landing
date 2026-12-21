import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const encoding = '[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; ';
let apps = [];
let version = 0;
let loading = null;

async function powershell(command, extraEnv = {}) {
  if (process.platform !== 'win32') throw new Error('Windows required');
  return run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', encoding + command], {
    env: { ...process.env, ...extraEnv }, windowsHide: true, timeout: 180000, maxBuffer: 12000000
  });
}
async function query(command) {
  const { stdout } = await powershell(command + ' | ConvertTo-Json -Depth 4 -Compress');
  const value = JSON.parse(stdout.replace(/^\uFEFF/, '').trim() || '[]');
  return Array.isArray(value) ? value : [value];
}
function parseUninstaller(entry) {
  if (entry.WindowsInstaller === 1 && /^\{[0-9a-f-]{36}\}$/i.test(entry.PSChildName || '')) {
    return { exe: 'msiexec.exe', args: '/x ' + entry.PSChildName };
  }
  const command = String(entry.UninstallString || '').trim().replace(/%([^%]+)%/g, (full, name) => process.env[name] || full);
  const match = command.match(/^"([^"]+\.exe)"\s*(.*)$/i) || command.match(/^([^"]+?\.exe)(?:\s+(.*))?$/i);
  if (!match) return null;
  const args = /^msiexec(?:\.exe)?$/i.test(match[1]) ? (match[2] || '').replace(/^\/i(?=\s|\{)/i, '/x') : (match[2] || '');
  return { exe: match[1], args };
}
async function readInventory() {
  const registry = "Get-ItemProperty 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*','HKLM:\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*','HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*' -ErrorAction SilentlyContinue | Select-Object DisplayName,DisplayVersion,Publisher,WindowsInstaller,PSChildName,UninstallString,SystemComponent,ParentDisplayName";
  const [entries, start, packages] = await Promise.all([
    query(registry),
    query('Get-StartApps | Select-Object Name,AppID'),
    query('Get-AppxPackage | Select-Object PackageFamilyName,PackageFullName,NonRemovable,IsFramework,IsResourcePackage,Version')
  ]);
  const byName = new Map(start.map(a => [String(a.Name || '').trim().toLowerCase(), a]));
  const byFamily = new Map(packages.map(p => [p.PackageFamilyName, p]));
  const used = new Set();
  const seen = new Set();
  const result = [];
  for (const entry of entries) {
    if (!entry.DisplayName || entry.SystemComponent === 1 || entry.ParentDisplayName) continue;
    const name = String(entry.DisplayName).trim();
    const key = (name + '|' + (entry.DisplayVersion || '')).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const launchId = byName.get(name.toLowerCase())?.AppID || '';
    if (launchId) used.add(launchId);
    result.push({ name, publisher: entry.Publisher || '', version: entry.DisplayVersion || '',
      source: 'Desktop', launchId, uninstall: parseUninstaller(entry) });
  }
  for (const item of start) {
    if (!item.Name || !item.AppID || used.has(item.AppID)) continue;
    const family = item.AppID.split('!')[0];
    const pkg = item.AppID.includes('!') ? byFamily.get(family) : null;
    const removable = pkg && !pkg.NonRemovable && !pkg.IsFramework && !pkg.IsResourcePackage;
    result.push({ name: item.Name, publisher: '', version: pkg?.Version || '',
      source: pkg ? 'Store' : 'Start', launchId: item.AppID,
      package: removable ? pkg.PackageFullName : '' });
  }
  version++;
  apps = result.sort((a, b) => a.name.localeCompare(b.name)).map((app, index) => ({ ...app, id: version + '-' + index }));
  return apps.map(({ id, name, publisher, version, source, launchId, uninstall, package: pkg }) => ({
    id, name, publisher, version, source, canLaunch: !!launchId, canUninstall: !!(uninstall || pkg)
  }));
}
export async function listApps() {
  if (loading) return loading;
  loading = readInventory();
  try { return await loading; } finally { loading = null; }
}
function start(file, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(file, args, { detached: true, stdio: 'ignore' });
    child.once('error', reject);
    child.once('spawn', () => { child.unref(); resolve(); });
  });
}
export async function manageApp(action, id) {
  if (process.platform !== 'win32') throw new Error('Windows required');
  if (action === 'settings') return start('explorer.exe', ['ms-settings:appsfeatures']);
  const app = apps.find(a => a.id === id);
  if (!app) throw new Error('Refresh required');
  if (action === 'launch' && app.launchId) return start('explorer.exe', ['shell:AppsFolder\\' + app.launchId]);
  if (action === 'uninstall' && app.uninstall) {
    await powershell('Start-Process -FilePath $env:MANAGEMENT_VALUE' + (app.uninstall.args ? ' -ArgumentList $env:MANAGEMENT_ARGUMENTS' : ''), {
      MANAGEMENT_VALUE: app.uninstall.exe, MANAGEMENT_ARGUMENTS: app.uninstall.args || ''
    });
    return;
  }
  if (action === 'uninstall' && app.package) {
    await powershell('Remove-AppxPackage -Package $env:MANAGEMENT_VALUE -ErrorAction Stop', { MANAGEMENT_VALUE: app.package });
    return;
  }
  throw new Error('Action unavailable');
}
