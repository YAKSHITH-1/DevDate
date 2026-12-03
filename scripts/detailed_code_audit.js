const fs = require('fs');
const path = require('path');

// ==========================================
// 1. REST API ENDPOINTS
// ==========================================
const routeModuleMap = [
  { prefix: '', file: 'backend/src/app.js' },
  { prefix: '/api/auth', file: 'backend/src/modules/auth/auth.routes.js' },
  { prefix: '/api/skills', file: 'backend/src/modules/skills/skill.routes.js' },
  { prefix: '/api/projects', file: 'backend/src/modules/projects/project.routes.js' },
  { prefix: '/api/discovery', file: 'backend/src/modules/discovery/discovery.routes.js' },
  { prefix: '/api/invitations', file: 'backend/src/modules/invitations/invitation.routes.js' },
  { prefix: '/api/notifications', file: 'backend/src/modules/notifications/notification.routes.js' },
  { prefix: '/api/matching', file: 'backend/src/modules/matching/matching.routes.js' },
  { prefix: '/api/chat', file: 'backend/src/modules/chat/chat.routes.js' }
];

const allEndpoints = [];

for (const rm of routeModuleMap) {
  const content = fs.readFileSync(rm.file, 'utf8');
  
  // Also check healthRoutes array in app.js
  if (rm.file === 'backend/src/app.js') {
    const healthMatch = content.match(/const healthRoutes\s*=\s*\[([\s\S]*?)\];/);
    if (healthMatch) {
      const routes = healthMatch[1].match(/["']([^"']+)["']/g).map(s => s.replace(/["']/g, ''));
      routes.forEach(r => {
        allEndpoints.push({ method: 'ALL (GET/HEAD)', path: r, file: rm.file });
      });
    }
  }

  // Regex matching router.<method> or app.<method> across potential newlines
  const regex = /(router|app)\.(get|post|put|delete|patch|all)\s*\(\s*["']([^"']+)["']/g;
  let m;
  while ((m = regex.exec(content)) !== null) {
    const method = m[2].toUpperCase();
    const subpath = m[3];
    const fullPath = (rm.prefix + (subpath === '/' ? '' : subpath)) || '/';
    allEndpoints.push({ method, path: fullPath, file: rm.file });
  }
}

console.log('=== REST API ENDPOINTS (' + allEndpoints.length + ') ===');
allEndpoints.forEach((e, idx) => {
  console.log(`${idx + 1}. ${e.method} ${e.path}`);
});

// ==========================================
// 2. SOCKET.IO EVENTS
// ==========================================
console.log('\n=== SOCKET.IO EVENTS ===');
const socketFiles = [
  'backend/src/sockets/index.js',
  'backend/src/sockets/projectChat.js',
  'app/context/AppContext.js'
];

const serverOnEvents = new Set();
const serverEmitEvents = new Set();
const clientOnEvents = new Set();
const clientEmitEvents = new Set();

function extractSocketEvents(filePath, onSet, emitSet) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  
  // match socket.on('eventName' or io.on('eventName' or socket.io.on('eventName'
  const onMatches = content.matchAll(/(?:socket|io|socketRef\.current|socket\.io)\.on\(\s*["']([^"']+)["']/g);
  for (const m of onMatches) onSet.add(m[1]);

  // match socket.emit('eventName' or io.emit('eventName' or io.to(...).emit('eventName'
  const emitMatches = content.matchAll(/(?:socket|io|socketRef\.current|socket\.to\([^)]*\))\.(?:emit|to\([^)]*\)\.emit)\(\s*["']([^"']+)["']/g);
  for (const m of emitMatches) emitSet.add(m[1]);
}

extractSocketEvents('backend/src/sockets/index.js', serverOnEvents, serverEmitEvents);
extractSocketEvents('backend/src/sockets/projectChat.js', serverOnEvents, serverEmitEvents);
extractSocketEvents('app/context/AppContext.js', clientOnEvents, clientEmitEvents);

// Also scan all backend src for any other io.emit or io.to().emit (e.g. services)
function scanDirForEmits(dir) {
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) scanDirForEmits(full);
    else if (f.endsWith('.js')) {
      const c = fs.readFileSync(full, 'utf8');
      const emits = c.matchAll(/\.emit\(\s*["']([^"']+)["']/g);
      for (const m of emits) serverEmitEvents.add(m[1]);
    }
  }
}
scanDirForEmits('backend/src');

console.log('Server On (listened by server):', [...serverOnEvents]);
console.log('Server Emit (broadcast by server):', [...serverEmitEvents]);
console.log('Client On (listened by client):', [...clientOnEvents]);
console.log('Client Emit (dispatched by client):', [...clientEmitEvents]);

const allSocketEvents = new Set([...serverOnEvents, ...serverEmitEvents, ...clientOnEvents, ...clientEmitEvents]);
console.log('Total unique Socket.IO events:', allSocketEvents.size);
console.log('All unique Socket.IO events:', [...allSocketEvents]);

// ==========================================
// 3. MONGODB COLLECTIONS / MODELS
// ==========================================
console.log('\n=== MONGODB MODELS AND MAIN FIELDS ===');
const modelsDir = 'backend/src/models';
const modelFiles = fs.readdirSync(modelsDir).filter(f => f.endsWith('.js'));
const models = [];

for (const mf of modelFiles) {
  const content = fs.readFileSync(path.join(modelsDir, mf), 'utf8');
  const modelName = mf.replace('.js', '');
  
  // Extract schema field names (top-level properties in new mongoose.Schema({ ... }))
  // Let's parse fields: keys followed by : { or : type or : String etc.
  const schemaMatch = content.match(/new\s+(?:mongoose\.)?Schema\(\s*\{([\s\S]*?)\}\s*,\s*\{/);
  const fields = [];
  if (schemaMatch) {
    const schemaBody = schemaMatch[1];
    const lines = schemaBody.split('\n');
    lines.forEach(l => {
      const fieldMatch = l.match(/^\s*([a-zA-Z0-9_]+)\s*:\s*\{?/);
      if (fieldMatch && !['timestamps', '_id'].includes(fieldMatch[1])) {
        // Only top level fields (2-4 spaces indent)
        const indent = l.match(/^(\s*)/)[1].length;
        if (indent <= 6 && !fields.includes(fieldMatch[1])) {
          fields.push(fieldMatch[1]);
        }
      }
    });
  }
  models.push({ modelName, fields });
  console.log(`\nModel: ${modelName} (${fields.length} main fields)`);
  console.log(`  Fields: ${fields.join(', ')}`);
}

// ==========================================
// 4. APP SCREENS & REUSABLE COMPONENTS
// ==========================================
console.log('\n=== APP SCREENS & REUSABLE COMPONENTS ===');
const screensDir = 'app/screens';
const componentsDir = 'app/components';

const screens = fs.readdirSync(screensDir).filter(f => f.endsWith('.js'));
const components = fs.readdirSync(componentsDir).filter(f => f.endsWith('.js'));

console.log(`App Screens (${screens.length}):`);
screens.forEach(s => console.log(`  - ${s}`));

console.log(`\nReusable Components (${components.length}):`);
components.forEach(c => console.log(`  - ${c}`));
