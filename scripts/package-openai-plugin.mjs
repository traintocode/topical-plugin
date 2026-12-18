#!/usr/bin/env node
/**
 * Builds dist/topical-chatgpt-plugin.zip from the repository root in the Agent Plugins
 * (agent-plugins.org) single-root ZIP format expected by platform.openai.com/apps-manage.
 *
 * Excludes Claude-only dotfiles (.claude-plugin/, .mcp.json), scripts/, and dist/, and
 * always writes POSIX forward-slash ZIP entry paths so the archive unpacks cleanly on
 * Linux/macOS/Windows.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pluginSrcDir = rootDir;
const outDir = path.join(rootDir, "dist");
const outZip = path.join(outDir, "topical-chatgpt-plugin.zip");

const EXCLUDED_NAMES = new Set([
  ".claude-plugin",
  ".mcp.json",
  ".DS_Store",
  "Thumbs.db",
  "claude",
  "dist",
  "scripts",
]);

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function validatePlugin() {
  const pluginJsonPath = path.join(pluginSrcDir, "plugin.json");
  const mcpJsonPath = path.join(pluginSrcDir, "mcp.json");
  const plugin = readJson(pluginJsonPath);
  const mcp = readJson(mcpJsonPath);

  if (!plugin.name || !plugin.version) {
    throw new Error("plugin.json must define name and version.");
  }

  const servers = Object.entries(mcp.mcpServers ?? {});
  if (servers.length !== 1) {
    throw new Error(`mcp.json must declare exactly 1 MCP server (found ${servers.length}).`);
  }
  const [serverName, serverCfg] = servers[0];
  if (serverCfg.type !== "streamable-http" || !/^https:\/\//.test(String(serverCfg.url ?? ""))) {
    throw new Error(`MCP server "${serverName}" must use type "streamable-http" and an https:// url.`);
  }
  const openaiAuth = serverCfg.extensions?.["com.openai"]?.auth;
  if (openaiAuth && (openaiAuth.type === "oauth" || openaiAuth.type === "mixed")) {
    if (!/^https:\/\//.test(String(openaiAuth.authorizationUrl ?? "")) || !/^https:\/\//.test(String(openaiAuth.tokenUrl ?? ""))) {
      throw new Error(`MCP server "${serverName}" OAuth config must declare https:// authorizationUrl and tokenUrl.`);
    }
  }

  const openaiExt = plugin.extensions?.["com.openai"];
  const relativeRefs = [
    openaiExt?.onboardingSkill,
    openaiExt?.interface?.logo,
    openaiExt?.interface?.composerIcon,
  ].filter(Boolean);
  for (const rel of relativeRefs) {
    const resolved = path.resolve(pluginSrcDir, rel);
    if (!fs.existsSync(resolved)) {
      throw new Error(`Referenced plugin file does not exist: ${rel}`);
    }
  }
  return plugin;
}

function collectFiles(dir, prefix) {
  const entries = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (EXCLUDED_NAMES.has(entry.name) || entry.name.startsWith(".")) continue;
    const fullPath = path.join(dir, entry.name);
    const zipPath = `${prefix}/${entry.name}`;
    if (entry.isDirectory()) {
      entries.push(...collectFiles(fullPath, zipPath));
    } else if (entry.isFile()) {
      entries.push({ fullPath, zipPath });
    }
  }
  return entries;
}

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZip(files) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { fullPath, zipPath } of files) {
    const nameBuf = Buffer.from(zipPath, "utf8");
    const raw = fs.readFileSync(fullPath);
    const compressed = zlib.deflateRawSync(raw, { level: 9 });
    const crc = crc32(raw);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 flag
    localHeader.writeUInt16LE(8, 8);      // deflate
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(raw.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(raw.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    localParts.push(localHeader, nameBuf, compressed);
    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuf, eocd]);
}

const plugin = validatePlugin();
const files = collectFiles(pluginSrcDir, plugin.name);
fs.mkdirSync(outDir, { recursive: true });
const zipBuf = buildZip(files);
fs.writeFileSync(outZip, zipBuf);

console.log(`Packaged ${outZip} (${zipBuf.length} bytes, ${files.length} files):`);
for (const f of files) {
  console.log(`  - ${f.zipPath}`);
}
