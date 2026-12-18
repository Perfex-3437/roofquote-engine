const fs = require('fs');
const path = require('path');
function safeId(value) { return /^[a-z0-9-]{1,64}$/.test(value || '') ? value : null; }
function loadClient(id) {
  const safe = safeId(id);
  if (!safe) return null;
  const file = path.join(process.cwd(), 'clients', safe, 'config.json');
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}
module.exports = { safeId, loadClient };
