// Configuración de Metro. Habilita que expo-sqlite funcione en la plataforma WEB: en el navegador
// SQLite corre sobre wa-sqlite (WebAssembly) y persiste en OPFS, lo que exige servir el bundle con
// aislamiento de origen cruzado (SharedArrayBuffer) y permitir el empaquetado de ficheros `.wasm`.
// Sin esto la UI web (la que verificamos con Playwright) fallaría al abrir la base de datos.

const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// 1. Permite que Metro empaquete el binario .wasm de wa-sqlite como asset.
if (!config.resolver.assetExts.includes('wasm')) {
  config.resolver.assetExts.push('wasm');
}

// 2. Cabeceras COOP/COEP: activan crossOriginIsolated y, con ello, SharedArrayBuffer y el VFS OPFS
//    que usa expo-sqlite en web. Se aplican al dev server de Metro.
const enhanceMiddleware = config.server.enhanceMiddleware;
config.server.enhanceMiddleware = (middleware, metroServer) => {
  const enhancedMiddleware = enhanceMiddleware
    ? enhanceMiddleware(middleware, metroServer)
    : middleware;
  return (req, res, next) => {
    res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    return enhancedMiddleware(req, res, next);
  };
};

module.exports = config;
