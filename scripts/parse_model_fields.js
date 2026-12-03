const fs = require('fs');
const path = require('path');

const modelsDir = 'backend/src/models';
const files = fs.readdirSync(modelsDir).filter(f => f.endsWith('.js'));

for (const file of files) {
  const content = fs.readFileSync(path.join(modelsDir, file), 'utf8');
  const fieldNames = [];
  const lines = content.split('\n');
  let inSchema = false;
  for (const l of lines) {
    if (l.includes('new mongoose.Schema(') || l.includes('new Schema(')) {
      inSchema = true;
      continue;
    }
    if (inSchema && (l.startsWith('  },') || l.startsWith('  });') || l.startsWith('}, {') || l.startsWith('});'))) {
      inSchema = false;
      break;
    }
    if (inSchema) {
      const match = l.match(/^    ([a-zA-Z0-9_]+)\s*:\s*\{?/);
      if (match) {
        const name = match[1];
        if (!['type', 'ref', 'required', 'trim', 'default', 'index', 'enum', 'min', 'max', 'minlength', 'maxlength', 'validate'].includes(name)) {
          if (!fieldNames.includes(name)) {
            fieldNames.push(name);
          }
        }
      }
    }
  }
  console.log(`\nModel: ${file.replace('.js', '')} (${fieldNames.length} fields)`);
  console.log(`  Fields: ${fieldNames.join(', ')}`);
}
