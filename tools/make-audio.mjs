#!/usr/bin/env node
// Paw Quest — generate pronunciation audio for every string in UNIT.clips.
//
//   node tools/make-audio.mjs            # make missing files only
//   node tools/make-audio.mjs --force    # remake everything
//
// macOS only: uses `say -v Daniel` (British English) and `afconvert` (AAC in .m4a).
// Writes audio/<slug>.m4a (normal speed) and audio/<slug>-slow.m4a (slow):
//   single words -> `say -r 120`; phrases -> one word at a time with [[slnc 350]] pauses.
// No dependencies. Fails loudly if two different texts produce the same file name.

import { readFileSync, existsSync, mkdirSync, readdirSync, rmSync, mkdtempSync, renameSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { tmpdir, cpus } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const run = promisify(execFile);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const audioDir = join(root, "audio");
const force = process.argv.includes("--force");
const VOICE = "Daniel";

// ---- load data.js in a sandbox with a fake window ----
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(readFileSync(join(root, "data.js"), "utf8"), sandbox, { filename: "data.js" });
const { UNIT, slug } = sandbox.window;
if (!UNIT || !Array.isArray(UNIT.clips) || typeof slug !== "function") {
  console.error("data.js must define window.UNIT.clips and window.slug");
  process.exit(1);
}

// ---- build the job list and check for file-name collisions ----
const files = new Map(); // file name -> text
const claim = (name, text) => {
  const prev = files.get(name);
  if (prev !== undefined && prev !== text) {
    console.error(`Slug collision: ${JSON.stringify(prev)} and ${JSON.stringify(text)} both -> audio/${name}`);
    process.exit(1);
  }
  files.set(name, text);
};
const jobs = [];
for (const text of UNIT.clips) {
  const s = slug(text);
  if (!s) { console.error(`Empty slug for ${JSON.stringify(text)}`); process.exit(1); }
  claim(`${s}.m4a`, text);
  claim(`${s}-slow.m4a`, text);
  jobs.push({ text, file: `${s}.m4a`, slow: false }, { text, file: `${s}-slow.m4a`, slow: true });
}

mkdirSync(audioDir, { recursive: true });
const todo = jobs.filter(j => force || !existsSync(join(audioDir, j.file)));
const tmp = mkdtempSync(join(tmpdir(), "paw-quest-audio-"));

async function make(job, n) {
  const words = job.text.trim().split(/\s+/);
  let args;
  if (!job.slow) args = ["-v", VOICE, job.text];
  else if (words.length === 1) args = ["-v", VOICE, "-r", "120", job.text];
  else args = ["-v", VOICE, "-r", "150", words.join(" [[slnc 350]] ")];
  const aiff = join(tmp, `${n}.aiff`);
  const m4a = join(tmp, `${n}.m4a`);
  await run("say", ["-o", aiff, ...args]);
  await run("afconvert", ["-f", "m4af", "-d", "aac", "-b", "48000", aiff, m4a]);
  renameSync(m4a, join(audioDir, job.file)); // only appears once complete
  rmSync(aiff, { force: true });
}

let done = 0, failed = 0;
const queue = todo.map((job, n) => ({ job, n }));
const workers = Array.from({ length: Math.min(6, cpus().length) }, async () => {
  while (queue.length) {
    const { job, n } = queue.shift();
    try {
      await make(job, n);
      done++;
      if (done % 25 === 0) console.log(`  ${done}/${todo.length}`);
    } catch (err) {
      failed++;
      console.error(`FAILED ${job.file} (${JSON.stringify(job.text)}): ${err.message}`);
    }
  }
});
await Promise.all(workers);
rmSync(tmp, { recursive: true, force: true });

// ---- report files that no clip uses any more (not deleted automatically) ----
const orphans = readdirSync(audioDir).filter(f => f.endsWith(".m4a") && !files.has(f));
if (orphans.length) console.log(`Unused files in audio/ (safe to delete):\n  ${orphans.join("\n  ")}`);

console.log(`${UNIT.clips.length} clips, ${jobs.length} files: ${done} made, ` +
  `${jobs.length - todo.length} already there, ${failed} failed.`);
if (failed) process.exit(1);
