#!/usr/bin/env node
/**
 * Prints the exact artwork the app is still missing, so you know what to drop
 * into assets/nodes/ and assets/categories/ (see gen-assets.mjs).
 *
 * Uses the live backend (default http://localhost:8001) to list every content
 * node; compares against image files already present on disk. Slugs shown
 * with ✓ already have art.
 */
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const GRAPHQL = process.env.GRAPHQL_URL || 'http://localhost:8001/graphql';
const EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

function present(dir) {
  const full = join(ROOT, dir);
  try {
    return new Set(
      readdirSync(full)
        .filter((n) => EXTS.has(n.slice(n.lastIndexOf('.')).toLowerCase()))
        .map((n) => n.slice(0, n.lastIndexOf('.'))),
    );
  } catch {
    return new Set();
  }
}

const body = JSON.stringify({
  query: `query { nodes(limit: 1000, offset: 0, search: "") { slug nodeType title } }`,
});

const res = await fetch(GRAPHQL, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body,
});
if (!res.ok) throw new Error(`GraphQL ${res.status}: ${await res.text()}`);
const json = await res.json();
if (json.errors) throw new Error(JSON.stringify(json.errors));
const nodes = json.data?.nodes ?? [];

const typed = [...new Set(nodes.map((n) => n.nodeType))].sort();
const haveNodes = present('assets/nodes');
const haveCats = present('assets/categories');

console.log('\nCategory panels — assets/categories/<type>.<ext>');
for (const t of typed) console.log(`  ${haveCats.has(t) ? '✓' : '✗'} ${t}.jpg`);
const missingPanels = typed.filter((t) => !haveCats.has(t));

console.log(`\nNode imagery — assets/nodes/<slug>.<ext> (${haveNodes.size} present, covering ${nodes.filter((n) => haveNodes.has(n.slug)).length}/${nodes.length} nodes)`);
const missing = nodes.filter((n) => !haveNodes.has(n.slug));
for (const n of missing) console.log(`  ${n.slug}`);

console.log(`\nTotals: ${missing.length} node image(s) missing, ${missingPanels.length} category panel(s) missing.`);