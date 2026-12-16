const { createHash } = require("node:crypto");
const { mkdir, writeFile } = require("node:fs/promises");
const { dirname, join } = require("node:path");

// Lovable's preview proxy serves these paths in the editor, but not in a Worker.
const assets = [
  [
    require("../src/assets/axiom-logo.png.asset.json"),
    "101502822ad8ff6e0514680332572740237efb29c2fec3eac5b8d329fe01f901",
  ],
  [
    require("../src/assets/neighborhood-architecture.jpg.asset.json"),
    "8de9b40792b34e7b508b2036fe4f209ec6fcb77e7337942c256f2831edd2cfda",
  ],
  [
    require("../src/assets/axiom-development-profile.pdf.asset.json"),
    "991321e3a3e61ce1918ec5df9a6a96d43f6e927bbd029ca57a41bffe67a0ef2f",
  ],
];

/** Package the reviewed media under the URLs rendered by TanStack. Fail the build on drift. */
async function stageAssets(output, request = fetch) {
  for (const [asset, expected] of assets) {
    if (!/^\/__l5e\/assets-v1\/[a-f0-9-]{36}\/[\w-]+\.(png|jpg|pdf)$/.test(asset.url)) {
      throw new Error("Unexpected Lovable asset path");
    }
    const response = await request(
      `https://id-preview--899c6971-4445-406e-b948-7217321531da.lovable.app${asset.url}`,
      {
        redirect: "error",
        signal: AbortSignal.timeout(30000),
      },
    );
    if (!response.ok) throw new Error(`Cannot fetch ${asset.url}: HTTP ${response.status}`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (createHash("sha256").update(bytes).digest("hex") !== expected) {
      throw new Error(`Asset integrity check failed: ${asset.url}`);
    }
    const path = join(output, asset.url);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, bytes);
  }
}

module.exports = { stageAssets };

if (require.main === module) {
  stageAssets(join(__dirname, "..", ".output", "public")).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
