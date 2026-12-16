const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { test } = require("node:test");
const { setup } = require("./setup.cjs");

function github(overrides = {}) {
  return (command) => {
    assert.match(command, /^gh api /);
    return JSON.stringify({
      name: "My.Client_app",
      id: 12345,
      is_template: false,
      fork: false,
      ...overrides,
    });
  };
}

function project(t) {
  const dir = mkdtempSync(join(tmpdir(), "client-hosting-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("Cloudflare sets up two Workers with native dev previews and no GitHub workflow", (t) => {
  const dir = project(t);
  setup("cloudflare", dir, github());
  const config = JSON.parse(readFileSync(join(dir, "wrangler.jsonc")));
  assert.equal(config.name, "my-client-app-12345");
  assert.deepEqual(Object.keys(config.env).sort(), ["dev", "prod"]);
  assert.deepEqual(config.env.dev.previews, {});
  assert.equal(config.env.prod.previews, undefined);
  assert.equal(config.env.prod.assets.directory, "./public");
  assert.deepEqual(config.env.dev.assets, config.env.prod.assets);
  assert.equal(existsSync(join(dir, ".github", "workflows")), false);
});

test("explicit provisioning deploys both matching branches, stopping on the first failure", (t) => {
  const dir = project(t);
  setup("cloudflare", dir, github());
  const commands = [];
  const run = (command) => {
    if (command.startsWith("gh ")) return github()(command);
    if (command.startsWith("git ")) return "";
    commands.push(command);
  };
  setup("cloudflare", dir, run, "--provision");
  assert.equal(commands.length, 2);
  assert.match(commands[0], /wrangler@[\d.]+ deploy --config wrangler\.jsonc --env dev$/);
  assert.match(commands[1], /wrangler@[\d.]+ deploy --config wrangler\.jsonc --env prod$/);
  const failed = (command) => {
    if (command.includes("--env dev")) throw new Error("dev failed");
    return run(command);
  };
  assert.throws(() => setup("cloudflare", dir, failed, "--provision"), /dev failed/);
  assert.equal(commands.length, 2);
});

test("provisioning rejects local differences, wrong Worker names and unsupported options", (t) => {
  const dir = project(t);
  setup("cloudflare", dir, github());
  const changed = (command) =>
    command.startsWith("git ") ? "public/index.html" : github()(command);
  assert.throws(() => setup("cloudflare", dir, changed, "--provision"), /main.*develop/);
  assert.throws(() => setup("cloudflare", dir, github({ id: 777 }), "--provision"), /match/);
  assert.throws(() => setup("azure", dir, github(), "--provision"), /cloudflare/);
});

test("the CLI refuses mixed live and dry-run flags before contacting a provider", () => {
  const result = spawnSync(
    process.execPath,
    [join(__dirname, "setup.cjs"), "cloudflare", "--provision", "--dry-run"],
    {
      encoding: "utf8",
      env: { ...process.env, PATH: "" },
    },
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Choose one host/);
});

test("long or punctuation-only repository names remain valid and distinct", (t) => {
  for (const name of ["..._" + "A".repeat(90), "___"]) {
    const names = [1234567890, 1234567891].map((id) => {
      const dir = project(t);
      setup("cloudflare", dir, github({ name, id }));
      const config = JSON.parse(readFileSync(join(dir, "wrangler.jsonc")));
      assert.match(`${config.name}-prod`, /^[a-z0-9][a-z0-9-]{0,62}$/);
      return config.name;
    });
    assert.notEqual(names[0], names[1]);
  }
});

test("Azure installs only its workflow and prevents adding Cloudflare on top", (t) => {
  const dir = project(t);
  setup("azure", dir, github());
  const workflow = join(dir, ".github", "workflows", "azure-static-web-apps.yml");
  assert.equal(readFileSync(workflow, "utf8"), readFileSync(join(__dirname, "azure.yml"), "utf8"));
  assert.throws(() => setup("cloudflare", dir, github()), /already/);
  assert.equal(existsSync(join(dir, "wrangler.jsonc")), false);
});

test("unconfigured, fork, template and unverifiable targets cannot activate hosting", (t) => {
  const dir = project(t);
  assert.throws(() => setup("other", dir, github()), /cloudflare.*azure/);
  for (const change of [{ is_template: true }, { fork: true }, { id: undefined }]) {
    assert.throws(() => setup("cloudflare", dir, github(change)), /repository/);
  }
  assert.equal(existsSync(join(dir, "wrangler.jsonc")), false);
});

test("existing project settings are not overwritten or mixed with Azure", (t) => {
  const dir = project(t);
  const config = join(dir, "wrangler.toml");
  writeFileSync(config, 'name = "existing"');
  for (const provider of ["cloudflare", "azure"]) {
    assert.throws(() => setup(provider, dir, github()), /already/);
  }
  assert.equal(readFileSync(config, "utf8"), 'name = "existing"');
  assert.equal(existsSync(join(dir, ".github")), false);
});

test("existing Azure workflows block activation, unrelated CI and client files survive", (t) => {
  const dir = project(t);
  const workflows = join(dir, ".github", "workflows");
  mkdirSync(workflows, { recursive: true });
  writeFileSync(join(workflows, "ci.yml"), "name: unit tests");
  writeFileSync(join(dir, "README.md"), "Client instructions");
  setup("cloudflare", dir, github());
  assert.equal(readFileSync(join(dir, "README.md"), "utf8"), "Client instructions");
  assert.equal(readFileSync(join(workflows, "ci.yml"), "utf8"), "name: unit tests");

  const existing = project(t);
  const other = join(existing, ".github", "workflows");
  mkdirSync(other, { recursive: true });
  writeFileSync(join(other, "custom.yaml"), "- uses: Azure/static-web-apps-deploy@v1");
  assert.throws(() => setup("azure", existing, github()), /already/);
});

test("Axiom provisions only the reviewed development build, never both Workers", (t) => {
  const dir = project(t);
  const repo = github({ name: "axiom", id: 1498638670 });
  setup("cloudflare", dir, repo);
  const config = readFileSync(join(dir, "wrangler.jsonc"), "utf8");
  assert.deepEqual(
    JSON.parse(config),
    JSON.parse(readFileSync(join(__dirname, "..", "wrangler.jsonc"))),
  );
  const commands = [];
  const run = (command) => {
    if (command.startsWith("gh ")) return repo(command);
    if (command.startsWith("git ")) return "";
    commands.push(command);
  };
  assert.throws(() => setup("cloudflare", dir, run, "--provision"), /dev/);
  assert.throws(() => setup("cloudflare", dir, run, "--provision", "prod"), /Choose/);
  assert.throws(
    () =>
      setup(
        "cloudflare",
        dir,
        (command) => (command.includes("origin/develop") ? "src/routes/index.tsx" : run(command)),
        "--provision",
        "dev",
      ),
    /develop/,
  );
  assert.deepEqual(commands, []);
  setup("cloudflare", dir, run, "--provision", "dev");
  assert.deepEqual(commands, [
    "bun run build",
    "npx --yes wrangler@4.173.1 deploy --config wrangler.jsonc --env dev",
  ]);
});

test("Axiom serves every branch preview as a subdomain of its development domain", () => {
  const { env } = JSON.parse(readFileSync(join(__dirname, "..", "wrangler.jsonc")));
  assert.deepEqual(env.dev.routes, [
    { pattern: "axiom.jamesconsulting.biz", custom_domain: true, previews_enabled: true },
  ]);
});

test("a failed site build cannot publish a stale Worker", (t) => {
  const dir = project(t);
  const repo = github({ name: "axiom", id: 1498638670 });
  setup("cloudflare", dir, repo);
  assert.throws(
    () =>
      setup(
        "cloudflare",
        dir,
        (command) => {
          if (command.startsWith("gh ")) return repo(command);
          if (command.startsWith("git ")) return "";
          if (command === "bun run build") throw new Error("build failed");
          assert.fail(command);
        },
        "--provision",
        "dev",
      ),
    /build failed/,
  );
});

test("every site build packages the media the pages link to", () => {
  const { scripts } = JSON.parse(readFileSync(join(__dirname, "..", "package.json")));
  for (const name of ["build", "build:dev"]) {
    assert.match(scripts[name], /^vite build.* && node hosting\/assets\.cjs$/, name);
  }
});

test("media packaging rejects a changed asset before writing it", async (t) => {
  const { stageAssets } = require("./assets.cjs");
  const dir = project(t);
  await assert.rejects(
    stageAssets(dir, async () => new Response("not the project asset")),
    /integrity/,
  );
  assert.equal(existsSync(join(dir, "__l5e")), false);
});

test("media packaging stops if the Lovable project is unavailable", async (t) => {
  const { stageAssets } = require("./assets.cjs");
  const dir = project(t);
  await assert.rejects(
    stageAssets(dir, async () => new Response(null, { status: 503 })),
    /503/,
  );
  assert.equal(existsSync(join(dir, "__l5e")), false);
});

test("the install manifest points to real PNGs of the advertised sizes", () => {
  const publicDir = join(__dirname, "..", "public");
  const manifest = JSON.parse(readFileSync(join(publicDir, "site.webmanifest")));
  assert.ok(manifest.icons.some((icon) => icon.purpose === "maskable"));
  for (const icon of manifest.icons) {
    const png = readFileSync(join(publicDir, icon.src));
    assert.equal(png.toString("ascii", 1, 4), "PNG");
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, icon.sizes);
  }
});
