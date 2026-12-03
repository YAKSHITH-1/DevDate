const fs = require('fs');
const path = require('path');

// 1. EXTRACT REST API ENDPOINTS
// Let's inspect backend/src/app.js to see base route prefixes
// and inspect each route file
const appJs = fs.readFileSync('backend/src/app.js', 'utf8');

// Let's parse all routes
const routeFiles = [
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

console.log('--- ROUTE FILES CONTENT SUMMARY ---');
const endpoints = [];

for (const rf of routeFiles) {
  const content = fs.readFileSync(rf.file, 'utf8');
  console.log(`\n=== ${rf.file} (prefix: ${rf.prefix}) ===`);
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    // match router.get/post/put/delete/patch or app.get/post/all
    const match = line.match(/(router|app)\.(get|post|put|delete|patch|all)\(\s*["']([^"']+)["']/);
    if (match) {
      const method = match[2].toUpperCase();
      const subpath = match[3];
      const fullPath = (rf.prefix + (subpath === '/' ? '' : subpath)) || '/';
      endpoints.push({ method, path: fullPath, file: rf.file, line: idx + 1, raw: match[0] });
      console.log(`  ${method} ${fullPath} (${rf.file}:${idx+1})`);
    }
  });
}

console.log('\nTotal endpoints found:', endpoints.length);
