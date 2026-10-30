/**
 * Metro Exports & Compatibility Patch for Expo CLI on Node.js 20+
 * Resolves:
 * 1. ERR_PACKAGE_PATH_NOT_EXPORTED for metro subpaths
 * 2. Cannot find module 'metro-core/private/canonicalize'
 * 3. TypeError: Cannot read properties of undefined (reading 'sourceMapString')
 * 4. TypeError: Cannot read properties of undefined (reading 'push') in LogRespectingTerminal
 * 5. TypeError: (0, metro_cache_key_1.default) is not a function
 * 6. TypeError: eventsQueue is not iterable in metro-file-map / Expo watcher listeners
 */
const fs = require('fs');
const path = require('path');

const nmPath = path.resolve(__dirname, '../node_modules');
if (fs.existsSync(nmPath)) {
  // 1. Patch package.json export maps across all metro* packages
  fs.readdirSync(nmPath)
    .filter((name) => name.startsWith('metro'))
    .forEach((pkgName) => {
      const pkgJsonPath = path.join(nmPath, pkgName, 'package.json');
      if (fs.existsSync(pkgJsonPath)) {
        try {
          const json = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
          let mainEntry = json.main;
          if (mainEntry) {
            if (!mainEntry.startsWith('./')) {
              mainEntry = './' + mainEntry;
            }
            if (mainEntry === './src') {
              mainEntry = './src/index.js';
            }
          } else {
            mainEntry = pkgName === 'metro-runtime' ? undefined : './src/index.js';
          }

          json.exports = {
            ...(mainEntry ? { '.': mainEntry } : {}),
            './package.json': './package.json',
            './private/*.js': './src/*.js',
            './private/*': './src/*.js',
            './src/*.js': './src/*.js',
            './src/*/*.js': './src/*/*.js',
            './src/*/*/*.js': './src/*/*/*.js',
            './src/*/*/*/*.js': './src/*/*/*/*.js',
            './src/*': './src/*.js',
            './src/*/*': './src/*/*.js',
            './src/*/*/*': './src/*/*/*.js',
            './src/*/*/*/*': './src/*/*/*/*.js',
          };

          if (pkgName === 'metro-runtime') {
            json.exports['./modules/asyncRequire'] = './src/modules/asyncRequire.js';
            json.exports['./modules/empty-module'] = './src/modules/empty-module.js';
            json.exports['./modules/HMRClient'] = './src/modules/HMRClient.js';
            json.exports['./modules/null-module'] = './src/modules/null-module.js';
            json.exports['./polyfills/require'] = './src/polyfills/require.js';
          }

          fs.writeFileSync(pkgJsonPath, JSON.stringify(json, null, 2), 'utf8');
        } catch (err) {
          // Ignore
        }
      }
    });

  // 2. Patch sourceMapString.js to expose default export for @expo/metro-config
  const smsPath = path.join(nmPath, 'metro/src/DeltaBundler/Serializers/sourceMapString.js');
  if (fs.existsSync(smsPath)) {
    try {
      let content = fs.readFileSync(smsPath, 'utf8');
      if (!content.includes('exports.default =')) {
        content += '\nexports.default = sourceMapString;\n';
        fs.writeFileSync(smsPath, content, 'utf8');
      }
    } catch (err) {}
  }

  // 3. Patch JsFileWrapping.js to expose default export for @expo/metro-config
  const jsfPath = path.join(nmPath, 'metro/src/ModuleGraph/worker/JsFileWrapping.js');
  if (fs.existsSync(jsfPath)) {
    try {
      let content = fs.readFileSync(jsfPath, 'utf8');
      if (!content.includes('exports.default =')) {
        content += '\nexports.default = { wrapPolyfill, wrapModule, wrapJson, jsonToCommonJS, WRAP_NAME };\n';
        fs.writeFileSync(jsfPath, content, 'utf8');
      }
    } catch (err) {}
  }

  // 4. Patch @expo/cli instantiateMetro.js to use terminal.log instead of private _logLines/_scheduleUpdate
  const instMetroPath = path.join(nmPath, '@expo/cli/build/src/start/server/metro/instantiateMetro.js');
  if (fs.existsSync(instMetroPath)) {
    try {
      let content = fs.readFileSync(instMetroPath, 'utf8');
      const targetPattern = `this._logLines.push(// format args like console.log\n            _nodeUtil().default.format(...args));\n            // @ts-expect-error\n            this._scheduleUpdate();`;
      if (content.includes(targetPattern)) {
        content = content.replace(
          targetPattern,
          `this.log(_nodeUtil().default.format(...args));`
        );
        fs.writeFileSync(instMetroPath, content, 'utf8');
      }
    } catch (err) {}
  }

  // 5. Patch metro-cache-key to provide default export for @expo/metro-config
  const mckPath = path.join(nmPath, 'metro-cache-key/src/index.js');
  if (fs.existsSync(mckPath)) {
    try {
      let content = fs.readFileSync(mckPath, 'utf8');
      if (!content.includes('exports.default =')) {
        content += '\nexports.default = getCacheKey;\n';
        fs.writeFileSync(mckPath, content, 'utf8');
      }
    } catch (err) {}
  }

  // 6. Patch metro-file-map/src/index.js to inject eventsQueue into change events for Expo CLI watcher listeners
  const mfmPath = path.join(nmPath, 'metro-file-map/src/index.js');
  if (fs.existsSync(mfmPath)) {
    try {
      let content = fs.readFileSync(mfmPath, 'utf8');
      if (!content.includes('// EXPO_EVENTS_QUEUE_SHIM')) {
        const shimCode = `
// EXPO_EVENTS_QUEUE_SHIM
const _origEmit = FileMap.prototype.emit;
FileMap.prototype.emit = function (eventName, ...args) {
  if (eventName === 'change' && args[0] && typeof args[0] === 'object') {
    if (!args[0].eventsQueue) {
      const eq = [];
      const changes = args[0].changes;
      if (changes) {
        if (changes.addedFiles) {
          for (const [filePath, metadata] of changes.addedFiles) {
            eq.push({ type: 'add', filePath, metadata });
          }
        }
        if (changes.modifiedFiles) {
          for (const [filePath, metadata] of changes.modifiedFiles) {
            eq.push({ type: 'change', filePath, metadata });
          }
        }
        if (changes.removedFiles) {
          for (const [filePath, metadata] of changes.removedFiles) {
            eq.push({ type: 'delete', filePath, metadata });
          }
        }
      }
      args[0].eventsQueue = eq;
    }
  }
  return _origEmit.call(this, eventName, ...args);
};
`;
        content += '\n' + shimCode + '\n';
        fs.writeFileSync(mfmPath, content, 'utf8');
      }
    } catch (err) {}
  }

  // 7. Patch metro Server.js _symbolicate to gracefully handle undefined/unbuffered req.rawBody
  const serverPath = path.join(nmPath, 'metro/src/Server.js');
  if (fs.existsSync(serverPath)) {
    try {
      let content = fs.readFileSync(serverPath, 'utf8');
      const target = 'const body = await req.rawBody;\n      const parsedBody = JSON.parse(body);';
      if (content.includes(target)) {
        const replacement = `let body = await req.rawBody;
      if (!body) {
        body = await new Promise((resolve) => {
          let data = '';
          req.on('data', (chunk) => { data += chunk; });
          req.on('end', () => resolve(data));
          req.on('error', () => resolve(''));
        });
      }
      if (!body) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Empty symbolication request body' }));
        return;
      }
      const parsedBody = JSON.parse(body);`;
        content = content.replace(target, replacement);
        fs.writeFileSync(serverPath, content, 'utf8');
      }
    } catch (err) {}
  }

  console.log('[Metro Patch] Configured export maps, default exports, and FileMap event shims across metro packages');
}
