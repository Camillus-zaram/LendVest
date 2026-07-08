import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const root = process.cwd();
const publicDir = path.join(root, "dist", "public");

// Step 1: Clean and create dist directories
if (fs.existsSync(path.join(root, "dist"))) {
  fs.rmSync(path.join(root, "dist"), { recursive: true });
}
fs.mkdirSync(publicDir, { recursive: true });

// Step 2: Build frontend with Vite
console.log("Building frontend...");
execSync("npx vite build", { stdio: "inherit", cwd: root });

// Step 3: Build backend with esbuild
console.log("Building backend...");
execSync(
  `npx esbuild api/boot.ts --platform=node --bundle --format=esm --outdir=dist --banner:js="import { createRequire } from 'module';const require = createRequire(import.meta.url);" --external:@aws-sdk/*`,
  { stdio: "inherit", cwd: root }
);

// Step 4: Copy email templates if they exist
const templatesDir = path.join(root, "api", "templates");
if (fs.existsSync(templatesDir)) {
  const destTemplates = path.join(root, "dist", "templates");
  fs.mkdirSync(destTemplates, { recursive: true });
  fs.cpSync(templatesDir, destTemplates, { recursive: true });
}

console.log("Build complete!");
