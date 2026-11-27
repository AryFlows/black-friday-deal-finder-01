// main.ts — hand-in program for the Frost Friday entry.
//
// Copies app/ and screenshots/ into the output directory and writes the
// dossier.json the scorer checks, using the kit's buildDossier. Node 22,
// standard library only, no build step: `node main.ts`.
//
// The output directory comes from MAKEFUN_OUTPUT_DIR (defaults to
// /output). Only the directory's CONTENTS are cleared — never the
// directory itself, since the grader may mount it.

import { buildDossier } from "./vendor/makefun-frontend.ts";
import { cp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const repoRoot = new URL(".", import.meta.url).pathname;

async function clearContents(dir: string): Promise<void> {
  await mkdir(dir, { recursive: true });
  for (const entry of await readdir(dir)) {
    await rm(join(dir, entry), { recursive: true, force: true });
  }
}

async function main(): Promise<void> {
  await clearContents(outDir);
  await cp(join(repoRoot, "app"), join(outDir, "app"), { recursive: true });
  await cp(join(repoRoot, "screenshots"), join(outDir, "screenshots"), {
    recursive: true,
  });
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  await writeFile(join(outDir, "dossier.json"), dossier);
  const appFiles = await readdir(join(outDir, "app"));
  console.log(
    "wrote " + join(outDir, "dossier.json") +
    " (" + dossier.length + " bytes, " + appFiles.length + " files under app/)",
  );
}

await main();
