// Injects the Express API (api/index.js -> backend/src/app.js) into the
// Vercel Build Output API directory produced by Nitro's `vercel` preset.
//
// Why: with NITRO_PRESET=vercel, Vercel only deploys what is under
// .vercel/output. Nitro emits the TanStack SSR function (__server.func) and
// static assets, but NOT the root api/index.js Express handler. Without this
// step, /api/* requests would target a function absent from the deployment
// (Codex review P1 on PR #4).
//
// This script runs after `vite build` (see buildCommand in vercel.json) and:
//   1. creates .vercel/output/functions/api.func with the Express app,
//      backend sources and backend node_modules;
//   2. registers /api/* routes in .vercel/output/config.json pointing to
//      that function, before the SSR catch-all.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const outputDir = join(root, ".vercel", "output");
const functionsDir = join(outputDir, "functions");
const apiFuncDir = join(functionsDir, "api.func");
const configPath = join(outputDir, "config.json");

if (!existsSync(join(functionsDir, "__server.func"))) {
  throw new Error(
    "inject-vercel-api-function: .vercel/output/functions/__server.func not found. " +
      "Run the Nitro vercel-preset build first (NITRO_PRESET=vercel npm run build).",
  );
}
if (!existsSync(join(root, "backend", "node_modules"))) {
  throw new Error(
    "inject-vercel-api-function: backend/node_modules not found. " +
      "Install backend dependencies first (installCommand does this).",
  );
}

rmSync(apiFuncDir, { recursive: true, force: true });
mkdirSync(join(apiFuncDir, "backend"), { recursive: true });

// Backend sources + dependencies, preserving the layout backend/src/app.js
// expects (relative imports and node_modules resolution).
cpSync(join(root, "backend", "src"), join(apiFuncDir, "backend", "src"), {
  recursive: true,
});
cpSync(join(root, "backend", "package.json"), join(apiFuncDir, "backend", "package.json"));
cpSync(join(root, "backend", "node_modules"), join(apiFuncDir, "backend", "node_modules"), {
  recursive: true,
});

// Handler entry. The wrapper restores the original /api/* path if the
// platform rewrote req.url to the function path, so Express routes mounted
// under /api/... keep matching.
writeFileSync(
  join(apiFuncDir, "index.js"),
  `import app from "./backend/src/app.js";

export default function handler(req, res) {
  const original =
    req.headers["x-vercel-original-path"] || req.headers["x-original-path"];
  if (typeof original === "string" && original.startsWith("/api")) {
    req.url = original;
  }
  return app(req, res);
}
`,
);
writeFileSync(
  join(apiFuncDir, "package.json"),
  JSON.stringify({ private: true, type: "module" }, null, 2) + "\n",
);

// Match the runtime Nitro chose for __server.func when available.
let runtime = "nodejs24.x";
try {
  const serverConfig = JSON.parse(
    readFileSync(join(functionsDir, "__server.func", ".vc-config.json"), "utf8"),
  );
  if (typeof serverConfig.runtime === "string") runtime = serverConfig.runtime;
} catch {
  // keep default runtime
}
writeFileSync(
  join(apiFuncDir, ".vc-config.json"),
  JSON.stringify(
    {
      handler: "index.js",
      launcherType: "Nodejs",
      shouldAddHelpers: true,
      supportsResponseStreaming: true,
      runtime,
    },
    null,
    2,
  ) + "\n",
);

// Route /api/* to the Express function before filesystem/SSR handling.
// dest must be the function path itself (/api): dest "/api/$1" would target
// a nonexistent function per subpath and Vercel answers NOT_FOUND. The
// function still receives the original /api/... path, so Express routes
// mounted under /api/... keep matching.
const config = JSON.parse(readFileSync(configPath, "utf8"));
const routes = Array.isArray(config.routes) ? config.routes : [];
const withoutApi = routes.filter(
  (route) => !(typeof route.src === "string" && route.src.startsWith("/api")),
);
const apiRoutes = [
  { src: "/api/(.*)", dest: "/api" },
  { src: "/api", dest: "/api" },
];
const filesystemIndex = withoutApi.findIndex((route) => route.handle === "filesystem");
if (filesystemIndex === -1) {
  config.routes = [...apiRoutes, ...withoutApi];
} else {
  config.routes = [
    ...withoutApi.slice(0, filesystemIndex),
    ...apiRoutes,
    ...withoutApi.slice(filesystemIndex),
  ];
}
writeFileSync(configPath, JSON.stringify(config, null, 2) + "\n");

console.log(
  "inject-vercel-api-function: api.func created and /api/* routes registered in .vercel/output/config.json",
);
