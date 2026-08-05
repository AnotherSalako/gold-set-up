const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// expo-sqlite's web build ships a WASM SQLite engine (wa-sqlite). Metro
// only treats an extension as a bundleable asset if it's registered here —
// without this, `import wasmModule from './wa-sqlite.wasm'` fails to
// resolve even though the file exists on disk.
config.resolver.assetExts.push('wasm');

// Required for expo-sqlite's web worker to load the WASM module via
// SharedArrayBuffer-backed storage (OPFS). Without these headers the
// browser keeps cross-origin isolation off and the worker fails silently.
config.server = {
  ...config.server,
  enhanceMiddleware: (middleware) => {
    return (req, res, next) => {
      res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
      res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
      return middleware(req, res, next);
    };
  },
};

module.exports = config;
