// Execute the actual inline workflow JavaScript with mocked GitHub methods.
// No copied implementation, npm packages, credentials, or network are needed.
// !!! ALLOW-EXTERNAL-COMMAND bash -e:* !!! -- Exercise workflow steps with local gh and docker stubs.
import assert from 'node:assert/strict';
import {mkdtemp, mkdir, readFile, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {it} from 'node:test';
import {runCommandSync} from '../../build/command.ts';

const require = createRequire(import.meta.url);
const root = new URL('../../', import.meta.url);
const workflow = await readFile(new URL('.github/workflows/sync-release-notes.yml', root), 'utf8');
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

function inlineScript(stepId) {
  const lines = workflow.split('\n');
  const step = lines.findIndex(line => line.trim() === `id: ${stepId}`);
  assert.ok(step >= 0, `Missing step ${stepId}`);
  const marker = lines.findIndex((line, index) => index > step && line.trim() === 'script: |');
  assert.ok(marker > step);
  const indentation = lines[marker].match(/^ */)[0].length + 2;
  const body = [];
  for (const line of lines.slice(marker + 1)) {
    if (line.trim() && line.match(/^ */)[0].length < indentation) {
      break;
    }
    body.push(line.slice(indentation));
  }
  assert.ok(!body.join('\n').includes('${{'), 'Do not interpolate Actions expressions into JavaScript');
  return new AsyncFunction('github', 'context', 'core', 'require', 'process', 'setTimeout', body.join('\n'));
}

const fetchNotes = inlineScript('fetch_notes');
const applyNotes = inlineScript('apply_notes');
const publicationBody = `\
[Full Changelog][0.2.0] · [Build Attestation][attestation]

[0.2.0]: https://github.com/nwtgck/naidan/compare/v0.1.0...v0.2.0
[attestation]: https://github.com/nwtgck/naidan/attestations/123
`;
const release = (id = 1, tag_name = 'v0.2.0', extra = {}) => ({
  id, tag_name, body: 'old', draft: false, prerelease: false, ...extra,
});
const update = (id = 1, tag_name = 'v0.2.0', body = 'new\n') => ({id, tag_name, body});
const plan = (updates = [update()], create = null, publication = null) => ({updates, create, publication, skipped: []});

async function harness(t, {releases = [release()], updates = plan(), publishTag = '', dryRun = false} = {}) {
  const directory = await mkdtemp(path.join(tmpdir(), 'naidan-release-notes-'));
  t.after(() => rm(directory, {recursive: true, force: true}));
  await mkdir(path.join(directory, 'input'));
  const save = (name, value) => writeFile(path.join(directory, name), JSON.stringify(value));
  await save('input/releases.json', releases);
  await save('input/source.json', {
    repository: 'nwtgck/naidan', changelog_blob: 'test-blob', publish_tag: publishTag,
  });
  await save('updates.json', {...updates, publication: publishTag ? {body: publicationBody, reset_body: null} : null});
  const calls = [], logs = [], delays = [];
  const context = {
    repo: {owner: 'nwtgck', repo: 'naidan'}, eventName: 'push',
    ref: publishTag ? `refs/tags/${publishTag}` : 'refs/heads/develop', sha: 'a'.repeat(40),
  };
  const env = {NOTES_DIR: directory, PUBLISH_TAG: publishTag, DRY_RUN: String(dryRun)};
  const github = {rest: {repos: {
    listReleases: () => {
      throw new Error('Use pagination');
    },
    getCommit: async payload => {
      assert.deepEqual(payload, {...context.repo, ref: `refs/tags/${publishTag}`});
      return {data: {sha: context.sha}};
    },
    updateRelease: async payload => {
      calls.push({method: 'PATCH', payload});
      return {data: payload};
    },
    createRelease: async payload => {
      calls.push({method: 'POST', payload});
      return {data: payload};
    },
    getContent: async payload => {
      calls.push({method: 'GET content', payload});
      return {data: {type: 'file', encoding: 'base64', content: Buffer.from('# Changelog\n').toString('base64'), sha: 'blob'}};
    },
  }}, paginate: async (method, parameters, map) => {
    assert.equal(method, github.rest.repos.listReleases);
    calls.push({method: 'GET releases', payload: parameters});
    // Model two pages to exercise the actual response mapper and flattened result.
    return [...map({data: releases.slice(0, 1)}), ...map({data: releases.slice(1)})];
  }};
  const core = {info: message => logs.push(message)};
  const execute = fn => fn(github, context, core, require, {env}, (callback, delay) => {
    delays.push(delay);
    callback();
  });
  return {directory, save, calls, logs, delays, context, env, github, execute};
}

it('PATCH has an explicit body-only field allowlist and preserves literal Markdown', async t => {
  const body = '日本語\n```js\n"; throw new Error("not code");\n```\n${{ secrets.GITHUB_TOKEN }}\n\n';
  const h = await harness(t, {updates: plan([update(1, 'v0.2.0', body)])});
  await h.execute(applyNotes);
  assert.deepEqual(h.calls, [{method: 'PATCH', payload: {owner: 'nwtgck', repo: 'naidan', release_id: 1, body}}]);
});

it('unchanged or empty plans perform zero writes, including null versus empty bodies', async t => {
  for (const [releases, updates] of [
    [[release()], plan([])], [[release()], plan([update(1, 'v0.2.0', 'old')])],
    [[release(1, 'v0.2.0', {body: null})], plan([update(1, 'v0.2.0', '')])],
  ]) {
    const h = await harness(t, {releases, updates});
    await h.execute(applyNotes);
    assert.deepEqual(h.calls, []);
  }
});

it('dry run validates the complete plan but never calls mutation endpoints', async t => {
  const h = await harness(t, {dryRun: true});
  await h.execute(applyNotes);
  assert.deepEqual(h.calls, []);
  assert.match(h.logs.join('\n'), /Dry run/);
});

it('rejects a changed tag before creating a release or updating its notes', async t => {
  const h = await harness(t, {
    publishTag: 'v0.3.0', updates: plan([update()], {tag_name: 'v0.3.0', body: 'new release'}),
  });
  h.github.rest.repos.getCommit = async () => ({data: {sha: 'b'.repeat(40)}});
  await assert.rejects(h.execute(applyNotes), /no longer points to the signed source commit/);
  assert.deepEqual(h.calls, []);
});

it('validates every update before performing even the first mutation', async t => {
  const badUpdates = [
    {...update(2, 'v0.1.0'), id: '2'}, {...update(2, 'v0.1.0'), id: 1.5},
    {...update(2, 'v0.1.0'), body: null}, {...update(2, 'v0.1.0'), body: 'あ'.repeat(42000)},
    update(999, 'v0.1.0'), update(2, 'v9.0.0'), update(2, '../repos/other'),
    {...update(2, 'v0.1.0'), owner: 'attacker'}, update(),
  ];
  for (const bad of badUpdates) {
    const h = await harness(t, {releases: [release(), release(2, 'v0.1.0')], updates: plan([update(), bad])});
    await assert.rejects(h.execute(applyNotes));
    assert.deepEqual(h.calls, []);
  }
});

it('draft and prerelease destinations are rejected, not silently published', async t => {
  for (const extra of [{draft: true}, {prerelease: true}]) {
    const h = await harness(t, {releases: [release(1, 'v0.2.0', extra)]});
    await assert.rejects(h.execute(applyNotes), /not authorized/);
    assert.deepEqual(h.calls, []);
  }
});

it('rejects malformed plans, snapshots, mode, and repository identity', async t => {
  for (const [file, value] of [
    ['updates.json', []], ['updates.json', {...plan(), url: 'https://attacker.invalid'}],
    ['updates.json', {...plan(), skipped: null}], ['input/releases.json', {}],
    ['input/releases.json', [release(), release()]],
    ['input/releases.json', [release(), release(2)]],
    ['input/releases.json', [release(1, 'v0.2.0', {draft: 0})]],
    ['input/source.json', {repository: 'other/repo', publish_tag: ''}],
  ]) {
    const h = await harness(t);
    await h.save(file, value);
    await assert.rejects(h.execute(applyNotes));
    assert.deepEqual(h.calls, []);
  }
  const h = await harness(t);
  h.env.DRY_RUN = 'not-a-boolean';
  await assert.rejects(h.execute(applyNotes), /dry-run/);
});

it('only an explicitly authorized tag push may create a release with reviewed notes', async t => {
  const h = await harness(t, {releases: [], updates: plan([], {tag_name: 'v0.2.0', body: 'reviewed'}), publishTag: 'v0.2.0'});
  await h.execute(applyNotes);
  assert.deepEqual(h.calls, [{method: 'POST', payload: {
    owner: 'nwtgck', repo: 'naidan', tag_name: 'v0.2.0', name: 'v0.2.0',
    body: 'reviewed', draft: false, prerelease: false,
    generate_release_notes: false,
  }}]);
});

it('validates the publication bodies before any writes', async t => {
  for (const [publishTag, invalidPublication] of [
    ['v0.2.0', null], ['v0.2.0', {body: '', reset_body: null}],
    ['v0.2.0', {body: publicationBody, reset_body: []}], ['', {body: publicationBody, reset_body: null}],
  ]) {
    const h = await harness(t, {publishTag});
    await h.save('updates.json', plan([update()], null, invalidPublication));
    await assert.rejects(h.execute(applyNotes), /bodies are required only for tag publication/);
    assert.deepEqual(h.calls, []);
  }
});

it('rejects unauthorized creation before updating other releases', async t => {
  for (const options of [
    {publishTag: '', create: {tag_name: 'v0.3.0', body: 'notes'}},
    {publishTag: 'v0.3.0', create: {tag_name: 'v0.4.0', body: 'notes'}},
    {publishTag: 'v0.2.0', create: {tag_name: 'v0.2.0', body: 'already exists'}},
    {publishTag: 'v0.3.0', create: {tag_name: 'v0.3.0', body: 'notes', draft: false}},
  ]) {
    const h = await harness(t, {updates: plan([update()], options.create), publishTag: options.publishTag});
    await assert.rejects(h.execute(applyNotes));
    assert.deepEqual(h.calls, []);
  }
});

it('rejects tag publication from manual dispatch or a different ref', async t => {
  for (const change of [{eventName: 'workflow_dispatch'}, {ref: 'refs/heads/develop'}]) {
    const h = await harness(t, {publishTag: 'v0.2.0'});
    Object.assign(h.context, change);
    await assert.rejects(h.execute(fetchNotes), /Publication/);
    await assert.rejects(h.execute(applyNotes), /publication context/);
    assert.deepEqual(h.calls, []);
  }
});

it('requires the requested publication to exist or be created, never promotes draft/prerelease', async t => {
  for (const releases of [[], [release(1, 'v0.2.0', {draft: true})], [release(1, 'v0.2.0', {prerelease: true})]]) {
    const h = await harness(t, {releases, updates: plan([]), publishTag: 'v0.2.0'});
    await assert.rejects(h.execute(applyNotes), /missing or not stable/);
    assert.deepEqual(h.calls, []);
  }
});

it('paces sequential writes without per-release reads', async t => {
  const h = await harness(t, {releases: [release(), release(2, 'v0.1.0')],
    updates: plan([update(), update(2, 'v0.1.0')], {tag_name: 'v0.3.0', body: 'new'}), publishTag: 'v0.3.0'});
  await h.execute(applyNotes);
  assert.deepEqual(h.calls.map(call => call.method), ['POST', 'PATCH', 'PATCH']);
  assert.deepEqual(h.delays, [1000, 1000]);
});

it('a failed write stops further writes; a new snapshot makes a rerun resume idempotently', async t => {
  const releases = [release(), release(2, 'v0.1.0'), release(3, 'v0.0.1')];
  const updates = plan([update(), update(2, 'v0.1.0'), update(3, 'v0.0.1')]);
  const h = await harness(t, {releases, updates});
  h.github.rest.repos.updateRelease = async payload => {
    h.calls.push({method: 'PATCH', payload});
    if (payload.release_id === 2) {
      throw new Error('simulated API failure');
    }
    releases.find(entry => entry.id === payload.release_id).body = payload.body;
  };
  await assert.rejects(h.execute(applyNotes), /simulated API failure/);
  assert.deepEqual(h.calls.map(call => call.payload.release_id), [1, 2]);
  const rerun = await harness(t, {releases, updates});
  await rerun.execute(applyNotes);
  assert.deepEqual(rerun.calls.map(call => call.payload.release_id), [2, 3]);
});

it('fetch always uses current develop and paginates at 100 with only required metadata', async t => {
  const h = await harness(t, {releases: [release(1, 'v0.2.0', {assets: ['not needed']}), release(2, 'v0.1.0')]});
  h.context.sha = 'old-trigger-commit';
  await h.execute(fetchNotes);
  assert.deepEqual(h.calls.map(call => call.method), ['GET content', 'GET releases']);
  assert.equal(h.calls[0].payload.ref, 'refs/heads/develop');
  assert.equal(h.calls[1].payload.per_page, 100);
  const fetched = JSON.parse(await readFile(path.join(h.directory, 'input/releases.json'), 'utf8'));
  assert.deepEqual(fetched, [release(), release(2, 'v0.1.0')]);
  assert.equal(JSON.parse(await readFile(path.join(h.directory, 'input/source.json'), 'utf8')).changelog_blob, 'blob');
});

it('tag publications fetch their immutable commit in addition to canonical develop', async t => {
  const h = await harness(t, {publishTag: 'v0.2.0'});
  await h.execute(fetchNotes);
  assert.deepEqual(h.calls.filter(call => call.method === 'GET content').map(call => call.payload.ref),
    ['refs/heads/develop', 'a'.repeat(40)]);
});

it('missing or invalid canonical content fails rather than falling back to old tagged history', async t => {
  const h = await harness(t, {publishTag: 'v0.2.0'});
  h.github.rest.repos.getContent = async () => {
    throw new Error('404 canonical file missing');
  };
  await assert.rejects(h.execute(fetchNotes), /canonical file missing/);
  h.github.rest.repos.getContent = async () => ({data: {type: 'dir'}});
  await assert.rejects(h.execute(fetchNotes), /base64-encoded/);
});

it('pagination failure fails the fetch step instead of silently planning a partial inventory', async t => {
  const h = await harness(t);
  h.github.paginate = async () => {
    throw new Error('second page failed');
  };
  await assert.rejects(h.execute(fetchNotes), /second page failed/);
});

it('workflow keeps audit boundaries, shared non-dropping lock, and guarded asset publishing', async () => {
  assert.match(workflow, /queue: max/);
  assert.match(workflow, /cancel-in-progress: false/);
  assert.match(workflow, /--network none --read-only --cap-drop=ALL/);
  assert.match(workflow, /--pull=never/);
  assert.match(workflow, /source=\$NOTES_DIR\/input,target=\/input,readonly/);
  const offline = workflow.split('- name: Plan all release-note changes offline')[1].split('- name: Validate')[0];
  assert.doesNotMatch(offline, /GH_TOKEN|GITHUB_TOKEN|docker\.sock|--privileged|--network host/);
  assert.doesNotMatch(workflow, /require\(['"]\.\//);
  const assets = workflow.slice(workflow.indexOf('      # Asset publication stays in the same job/lock'));
  for (const step of assets.split(/^      - name:/m).slice(1)) {
    assert.match(step, /if: \$\{\{ inputs.publish-tag != '' && !inputs.dry-run\b/,
      'Every publication step must require a non-dry tag publication');
  }
  assert.ok(assets.indexOf('id: guard_publication') < assets.indexOf('uses: softprops/action-gh-release'));
  assert.match(assets, /artifact-ids: \$\{\{ inputs\.distribution-artifact-id \}\}/);
  assert.match(assets, /digest-mismatch: error/);
  assert.match(assets, /distribution\/assets\/\*/);
  assert.ok(assets.indexOf('uses: softprops/action-gh-release') < assets.indexOf('id: publish_integrity'));
  assert.doesNotMatch(assets, /actions\/attest|goreleaser\/goreleaser-action|attestation\.bundle\.json/);
  assert.doesNotMatch(assets, /^\s+(body|body_path|generate_release_notes):/m);
});

it('shares the signed candidate across push builds and both Release destinations', async () => {
  const main = await readFile(new URL('.github/workflows/main.yml', root), 'utf8');
  const [candidate, publications] = main.split('  prepare_release:\n')[1].split('  release_to_github:\n');
  const [stable, prerelease] = publications.split('  prerelease_to_github:\n');
  assert.match(candidate, /needs: \[build, build_naidan_server, test_naidan_server, test_release_tooling\]/);
  assert.match(candidate.split('    steps:')[0], /^    if: github\.event_name == 'push'$/m);
  assert.match(candidate, /id-token: write/);
  assert.match(candidate, /attestations: write/);
  assert.doesNotMatch(candidate, /setup-go@|goreleaser-action@|go mod download|goreleaser release/);
  assert.match(candidate, /name: Download the CI server binary\n +if: github\.ref_type == 'branch'[\s\S]*?artifact-ids: \$\{\{ needs\.build_naidan_server\.outputs\.binary-artifact-id \}\}\n +digest-mismatch: error\n +path: dist\/ci-server/);
  assert.match(candidate, /name: Download tagged server packages\n +if: github\.ref_type == 'tag'[\s\S]*?artifact-ids: \$\{\{ needs\.build_naidan_server\.outputs\.packages-artifact-id \}\}\n +digest-mismatch: error\n +path: dist\/goreleaser-dist/);
  for (const step of candidate.split(/^      - name:/m)) {
    if (/id: (prepare|attest|distribution)\b/.test(step)) {
      assert.doesNotMatch(step, /\n        if:/);
    }
  }
  assert.match(candidate, /subject-digest: sha256:\$\{\{ steps\.prepare\.outputs\.sha256 \}\}/);
  assert.match(candidate, /attestation-url: \$\{\{ steps\.attest\.outputs\.attestation-url \}\}/);
  assert.match(candidate, /attestation\.bundle\.json/);
  assert.match(candidate, /name: naidan-integrity-\$\{\{ github\.run_attempt \}\}\n +path: \$\{\{ runner\.temp \}\}\/distribution\/naidan-release-integrity\.yaml/);
  assert.match(candidate, /WEB_ARTIFACT_DIGESTS: \$\{\{ needs\.build\.outputs\.artifact-digests \}\}/);
  assert.match(candidate, /SERVER_BINARY_DIGEST: \$\{\{ needs\.build_naidan_server\.outputs\.binary-artifact-digest \}\}/);
  assert.match(candidate, /SERVER_BINARY_NAME: \$\{\{ needs\.build_naidan_server\.outputs\.binary-artifact-name \}\}/);
  assert.match(candidate, /SERVER_PACKAGES_DIGEST: \$\{\{ needs\.build_naidan_server\.outputs\.packages-artifact-digest \}\}/);
  assert.match(candidate, /SERVER_PACKAGES_NAME: \$\{\{ needs\.build_naidan_server\.outputs\.packages-artifact-name \}\}/);
  assert.match(candidate, /--arg binary_name "\$SERVER_BINARY_NAME" --arg binary "\$SERVER_BINARY_DIGEST"[\s\S]*\{\(\$binary_name\): \$binary\}/);
  assert.match(candidate, /-e NAIDAN_WORKFLOW_ARTIFACTS/);
  assert.match(candidate, /path: \$\{\{ runner\.temp \}\}\/distribution\//);
  assert.match(stable, /!contains\(github\.ref_name, '-'\)/);
  assert.match(stable, /distribution-artifact-id: \$\{\{ needs\.prepare_release\.outputs\.artifact-id \}\}/);
  assert.match(stable, /attestation-url: \$\{\{ needs\.prepare_release\.outputs\.attestation-url \}\}/);
  assert.match(workflow, /--attestation-url "\$ATTESTATION_URL"/);
  assert.match(prerelease, /&& contains\(github\.ref_name, '-'\)/);
  assert.match(prerelease, /artifact-ids: \$\{\{ needs\.prepare_release\.outputs\.artifact-id \}\}/);
  assert.match(prerelease, /--verify-tag --prerelease --latest=false/);
  assert.match(prerelease, /ATTESTATION_URL: \$\{\{ needs\.prepare_release\.outputs\.attestation-url \}\}/);
  assert.match(prerelease, /\[Build Attestation\]\[attestation\]/);
  assert.match(prerelease, /--notes "\$notes"/);
  assert.match(prerelease, /commits\/refs%2Ftags%2F\$TAG"\)" = "\$GITHUB_SHA"/);
  assert.match(prerelease, /distribution\/naidan-release-integrity\.yaml/);
  assert.doesNotMatch(publications, /attestations: write|goreleaser|actions\/attest/);
});

it('includes the published changelog in server archives without collecting unreleased drafts', async () => {
  const config = await readFile(new URL('.goreleaser.yaml', root), 'utf8');
  const archiveFiles = config.match(/^archives:\n[\s\S]*?^    files:\n((?:^ {6,}.+\n)+)/m)?.[1];
  assert.ok(archiveFiles);
  const sources = [...archiveFiles.matchAll(/^ {6}- (?:src: )?(.+)$/gm)].map(match => match[1]);
  assert.deepEqual(sources.sort(), ['CHANGELOG.md', 'LICENSE', 'README.md', 'naidan-server/THIRD-PARTY-NOTICES.txt']);
});

it('publishes prerelease notes with the build attestation when no changelog is present', async t => {
  const directory = await mkdtemp(path.join(tmpdir(), 'naidan-prerelease-'));
  t.after(() => rm(directory, {recursive: true, force: true}));
  const main = await readFile(new URL('.github/workflows/main.yml', root), 'utf8');
  const run = main.match(/- name: Publish the candidate as a GitHub prerelease\n[\s\S]*?\n {8}run: \|\n((?: {10}[^\n]*\n)+)/)?.[1];
  assert.ok(run);
  const stub = `\
gh() {
  if [[ "$1" == api ]]; then
    printf '%s\\n' "$GITHUB_SHA"
  else
    printf '%s\\0' "$@"
  fi
}
`;
  const tag = 'v0.72.1-release-trigger-2';
  const runPrerelease = ({url}) => runCommandSync({
    argv: ['bash', '-e', '-c', stub + run],
    options: {
      cwd: directory, encoding: 'utf8', timeout: 10000,
      env: {ATTESTATION_URL: url, GITHUB_REPOSITORY: 'nwtgck/naidan', GITHUB_SHA: 'a'.repeat(40), RUNNER_TEMP: directory, TAG: tag},
    },
  });
  const url = 'https://github.com/nwtgck/naidan/attestations/123';
  const result = runPrerelease({url});
  assert.equal(result.status, 0, result.stderr || result.error?.message);
  const args = result.stdout.split('\0');
  assert.deepEqual(args.slice(0, 3), ['release', 'create', tag]);
  assert.equal(args[args.indexOf('--notes') + 1], `[Build Attestation][attestation]\n\n[attestation]: ${url}\n`);
  const invalid = runPrerelease({url: ''});
  assert.equal(invalid.status, 1);
  assert.equal(invalid.stdout, '');
});

it('action lockfile covers every dependency moved into the reusable workflow', async () => {
  const lockfile = await readFile(new URL('.github/workflows/actions.lock', root), 'utf8');
  const section = lockfile.split("    '.github/workflows/sync-release-notes.yml':\n")[1]
    ?.split(/^    '/m)[0];
  assert.ok(section, 'Missing lockfile entry for new workflow');
  const recorded = [...section.matchAll(/^        - '([^']+)'$/gm)].map(match => match[1]).sort();
  const expected = [...new Set([...workflow.matchAll(/^\s+uses: ([^\s#]+)$/gm)]
    .map(match => match[1]).filter(value => !value.startsWith('$/')))].sort();
  assert.deepEqual(recorded, expected);
  for (const ref of recorded) {
    assert.ok(lockfile.includes(`    '${ref}':\n`), `Missing dependency pin for ${ref}`);
  }
});

it('draft tags and bodies never reach fetched snapshots or published artifacts', async t => {
  const h = await harness(t, {releases: [release(), release(9, 'secret-draft', {draft: true, body: 'confidential'})]});
  await h.execute(fetchNotes);
  const snapshot = await readFile(path.join(h.directory, 'input/releases.json'), 'utf8');
  assert.deepEqual(JSON.parse(snapshot), [release()]);
  assert.doesNotMatch(snapshot + h.logs.join(' '), /secret-draft|confidential/);
});

it('fetch rejects existing draft/prerelease publication instead of hiding the collision', async t => {
  for (const state of [{draft: true}, {prerelease: true}]) {
    const h = await harness(t, {releases: [release(1, 'v0.2.0', state)], publishTag: 'v0.2.0'});
    await assert.rejects(h.execute(fetchNotes), /Refusing to republish/);
    assert.ok(h.calls.every(call => call.method.startsWith('GET')));
  }
});

it('shared changelog formatting changes trigger release-note synchronization', () => {
  const push = workflow.split('  workflow_dispatch:')[0];
  assert.match(push, /^      - scripts\/changelog_format\.py$/m);
  assert.doesNotMatch(push, /^      - changelog-unreleased/m);
});

it('protects host publication tooling and Git state across dependency installation and build', async () => {
  const main = await readFile(new URL('.github/workflows/main.yml', root), 'utf8');
  const build = main.split('  build:\n')[1].split(/^  [a-z_]+:/m)[0];
  for (const name of ['scripts', 'build', '.git']) {
    assert.ok(build.includes(`-v "$PWD/${name}:/work/${name}:ro"`));
  }
  assert.ok(build.indexOf('capture-source') < build.indexOf('name: Install dependencies'));
  assert.ok(build.indexOf('rev-parse HEAD)" = "$GITHUB_SHA"') < build.indexOf('name: Run build'));
  assert.ok(build.includes('diff --quiet --no-ext-diff "$GITHUB_SHA" --'));
  assert.ok(build.indexOf('seal-build') < build.indexOf('name: Upload full dist build artifact'));
  assert.doesNotMatch(build, /setup-go@|go mod download|go run build\.go|naidan-server-binary/);
});

it('waits for the same attempt and only hands off verified Standalone builds', async t => {
  const main = await readFile(new URL('.github/workflows/main.yml', root), 'utf8');
  const hosted = main.split('  build:\n')[1].split(/^  [a-z_]+:/m)[0];
  const standalone = main.split('  build_standalone:\n')[1].split(/^  [a-z_]+:/m)[0];
  assert.doesNotMatch(hosted + standalone, /^    needs:/m);
  assert.match(standalone, /if: github\.run_attempt == '1'[\s\S]*\*web-source[\s\S]*\*web-install[\s\S]*\*web-check[\s\S]*npm run build:standalone/);
  assert.match(standalone, /if: failure\(\)[\s\S]*Re-run failed jobs[\s\S]*GITHUB_STEP_SUMMARY/);
  for (const job of [hosted, standalone]) {
    assert.ok(job.includes('name: standalone-input-${{ github.run_attempt }}'));
  }
  assert.match(hosted, /if \[ "\$GITHUB_RUN_ATTEMPT" = 1 \]; then[\s\S]*--detach.*\/handoff:ro[\s\S]*args=\(hosted\)/);
  assert.match(hosted, /name: standalone-input-.+\n +digest-mismatch: error\n +path: .*\/standalone/);
  assert.match(hosted, /cmp .*naidan-standalone-source\.json[\s\S]*touch .*\/handoff\/ready[\s\S]*docker wait naidan-hosted[\s\S]*test "\$status" = 0[\s\S]*seal-build/);
  assert.ok(hosted.includes('cmp "$archive" "dist/${archive##*/}"'));
  const poll = hosted.split('Wait for this attempt')[1].split('run: |\n')[1].split('\n      - name:')[0];
  assert.ok(poll.includes('select(.name == "build_standalone")'));
  const cwd = await mkdtemp(path.join(tmpdir(), 'naidan-ci-poll-'));
  t.after(() => rm(cwd, {recursive: true, force: true}));
  const stub = `\
docker() { echo "$RUNNING"; }
gh() {
  test "$1" = api || exit 10
  test "$2" = "repos/example/repo/actions/runs/42/attempts/1/jobs?per_page=100" || exit 11
  if [[ "$STATE" == unavailable || "$STATE" == transient ]]; then return 1; fi
  echo "$STATE"
}
sleep() { if [[ "$STATE" != unavailable ]]; then STATE=success; fi; }
`;
  for (const [running, state, expected] of [
    ['true', 'success', 0], ['true', 'in_progress', 0], ['true', 'failure', 1],
    ['true', 'cancelled', 1], ['true', 'skipped', 1], ['false', 'success', 1],
    ['true', 'unavailable', 1], ['true', 'transient', 0],
  ]) {
    const result = runCommandSync({
      argv: ['bash', '-e', '-c', stub + poll],
      options: {cwd, encoding: 'utf8', timeout: 3000, env: {
        RUNNING: running, STATE: state, GITHUB_REPOSITORY: 'example/repo', GITHUB_RUN_ID: '42', GITHUB_RUN_ATTEMPT: '1',
      }},
    });
    assert.equal(result.status, expected, result.stderr || result.error?.message);
  }
});

it('keeps CI builds, tests and release checks in offline containers with preloaded images', async () => {
  const workflow = await readFile(new URL('.github/workflows/main.yml', root), 'utf8');
  const commands = workflow.replaceAll(/\\\n\s*/g, ' ').split('\n').filter(line => line.includes('docker run '));
  for (const command of commands) {
    assert.match(command, /--pull=never\b/);
    assert.match(command, /--network none\b/);
    assert.match(command, /--cap-drop=ALL\b/);
    assert.match(command, /--security-opt=no-new-privileges:true/);
  }
  for (const entry of ['node scripts/ci-web-build.mjs', 'node scripts/release-integrity.mjs',
    'node --test scripts/tests/*.test.mjs', 'npm run test -- --run --config build/vitest.ci.config.ts',
    'npm run test:docs -- --maxWorkers=2', 'npm run build:docs']) {
    assert.ok(commands.some(command => command.includes(entry)), `Expected offline command: ${entry}`);
  }
  const {scripts} = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));
  assert.equal(scripts['test:docs'], 'vitest run --config docs/vitest.config.ts docs');
  assert.match(scripts['build:docs'], /^npm run typecheck:docs && /);
});

it('keeps checkout code and lifecycle hooks out of the network-enabled install', async () => {
  const install = await readFile(new URL('.github/actions/retry-npm-ci/action.yml', root), 'utf8');
  const containers = install.split('docker run ').slice(1);
  assert.equal(containers.length, 3);
  const [offline, download, rebuild] = containers;
  for (const block of [offline, rebuild]) {
    assert.match(block, /--pull=never --network none --read-only/);
  }
  assert.ok(rebuild.includes('-v "$GITHUB_WORKSPACE:/work:ro"'));
  assert.ok(rebuild.includes('-e ONNXRUNTIME_NODE_INSTALL=skip'));
  const manifests = [
    '$GITHUB_WORKSPACE/package.json:/work/package.json:ro',
    '$GITHUB_WORKSPACE/package-lock.json:/work/package-lock.json:ro',
  ];
  assert.deepEqual([...offline.matchAll(/-v "([^"]+)"/g)].map(match => match[1]), [
    ...manifests,
    '$stage:/work/node_modules',
    '$HOME/.npm:/npm-cache:ro',
  ]);
  assert.match(offline, /"\$NODE_IMAGE" npm ci --offline --ignore-scripts &&\s+\(cd "\$stage" .*native-packages"\); then\s+mv -T "\$stage" "\$GITHUB_WORKSPACE\/node_modules"\s+echo 'installed=true'/);
  assert.match(download, /"\$NODE_IMAGE" npm ci --ignore-scripts &&\s+\(cd "\$GITHUB_WORKSPACE\/node_modules" .*native-packages"\); then/);
  assert.doesNotMatch(download, /\$stage|\/scripts|bash -/);
  assert.deepEqual([...download.matchAll(/-v "([^"]+)"/g)].map(match => match[1]), [
    ...manifests,
    '$GITHUB_WORKSPACE/node_modules:/work/node_modules',
    '$HOME/.npm:/npm-cache',
  ]);
  assert.match(rebuild, /"\$NODE_IMAGE" npm rebuild --offline/);
  assert.equal(install.match(/if: steps\.cache\.outputs\.installed != 'true'/g)?.length, 1);
  assert.ok(install.indexOf('if: steps.cache.outputs.installed') < install.indexOf('npm ci --ignore-scripts'));
  assert.doesNotMatch(install.slice(install.indexOf('- name: Run dependency install scripts')), /if:/);
});

it('rejects partial native installs even when npm ci returns zero and retries the download', async t => {
  const install = await readFile(new URL('.github/actions/retry-npm-ci/action.yml', root), 'utf8');
  const step = name => install.split(`    - name: ${name}`)[1].split('      run: |\n')[1].split('\n    - name:')[0];
  const cache = step('Try the npm cache without network access');
  const download = step('Download dependencies with npm ci (network enabled)');
  const cwd = await mkdtemp(path.join(tmpdir(), 'naidan-native-'));
  t.after(() => rm(cwd, {recursive: true, force: true}));
  await mkdir(path.join(cwd, '.npm/_cacache'), {recursive: true});
  const nested = 'vite/node_modules/lightningcss-linux-x64-gnu/package.json';
  await writeFile(path.join(cwd, 'native-packages'), `@esbuild/linux-x64/package.json\0${nested}\0`);
  // Simulate a successful npm exit with a missing nested native dependency
  // both on the offline attempt and on the first network attempt.
  const script = `\
docker() {
  dest=\${stage:-node_modules}
  mkdir -p "$dest/@esbuild/linux-x64"
  touch "$dest/@esbuild/linux-x64/package.json"
  if [ "$attempt" = 2 ]; then
    mkdir -p "$dest/${path.dirname(nested)}"
    touch "$dest/${nested}"
  fi
}
sleep() { :; }
(
${cache}
)
test ! -s "$GITHUB_OUTPUT"
test ! -e node_modules
(
${download}
)
test -f "node_modules/${nested}"
`;
  const result = runCommandSync({
    argv: ['bash', '-e', '-c', script],
    options: {cwd, encoding: 'utf8', env: {
      HOME: cwd, RUNNER_TEMP: cwd, GITHUB_WORKSPACE: cwd, GITHUB_OUTPUT: path.join(cwd, 'outputs'),
    }},
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

it('restores the original ZIPs before verifying the server inputs and the release candidate', async () => {
  const main = await readFile(new URL('.github/workflows/main.yml', root), 'utf8');
  assert.match(main, /name: full-dist-build[\s\S]*?path: \|\n +dist\/\n +!dist\/\*\.zip/);
  assert.ok(main.includes('hosted-artifact-id: ${{ steps.hosted.outputs.artifact-id }}'));
  assert.match(main, /artifact-ids: \$\{\{ needs\.build\.outputs\.hosted-artifact-id \}\}\n +digest-mismatch: error/);
  for (const name of ['build_naidan_server', 'prepare_release']) {
    const job = main.split(`  ${name}:\n`)[1].split(/^  [a-z_]+:/m)[0];
    assert.match(job, /Download the web build[\s\S]*download-hosted-zip[\s\S]*restore-release-zips[\s\S]*verify-build/);
  }
  assert.ok(main.includes('cp "$RUNNER_TEMP/hosted-archive/naidan-hosted.zip" dist/'));
  assert.ok(main.includes('cp dist/hosted/naidan-standalone*.zip dist/'));
});

it('requires both Local-Only deployments for the original status and reports only the primary URL', async () => {
  const main = await readFile(new URL('.github/workflows/main.yml', root), 'utf8');
  const primary = main.split('  publish_local_primary:\n')[1].split(/^  [a-z_]+:/m)[0];
  const legacy = main.split('  publish_local_legacy:\n')[1].split(/^  [a-z_]+:/m)[0];
  const status = main.split('  publish_to_cloudflare_local_only:\n')[1].split(/^  [a-z_]+:/m)[0];
  assert.match(primary, /LOCAL_ONLY_CLOUDFLARE_API_TOKEN[\s\S]*--project-name=naidan-local-only\n/);
  assert.match(legacy, /ONLY_LOCAL_CLOUDFLARE_API_TOKEN[\s\S]*--project-name=naidan-only-local\n/);
  assert.doesNotMatch(primary + legacy, /createCommitStatus/);
  assert.match(status, /needs: \[build, build_docs, publish_local_primary, publish_local_legacy\]/);
  assert.match(status, /needs\.build\.result == 'success' && needs\.build_docs\.result == 'success'/);
  assert.match(status, /test "\$PRIMARY" = success && test "\$LEGACY" = success && test -n "\$URL"[\s\S]*createCommitStatus/);
  assert.ok(status.includes('DEPLOYMENT_URL: ${{ needs.publish_local_primary.outputs.url }}'));
  assert.ok(status.includes('target_url: process.env.DEPLOYMENT_URL'));
});

it('starts Go tests independently and builds the server from the verified Web build alongside Cloudflare', async () => {
  const main = await readFile(new URL('.github/workflows/main.yml', root), 'utf8');
  for (const name of ['publish_to_cloudflare', 'publish_local_primary', 'publish_local_legacy', 'publish_to_cloudflare_curated']) {
    const deployment = main.split(`  ${name}:\n`)[1].split(/^  [a-z_]+:/m)[0];
    assert.match(deployment, /^    needs: \[build, build_docs\]$/m);
  }

  const server = main.split('  build_naidan_server:\n')[1].split(/^  [a-z_]+:/m)[0];
  const tests = main.split('  test_naidan_server:\n')[1].split(/^  [a-z_]+:/m)[0];
  const release = main.split('  prepare_release:\n')[1].split(/^  [a-z_]+:/m)[0];
  assert.match(server, /^    needs: build$/m);
  const binaryName = server.match(/^      binary-artifact-name: (naidan-server-binary-\$\{\{ github\.run_attempt \}\})$/m)?.[1];
  assert.ok(binaryName);
  assert.equal(binaryName, server.split('name: Upload naidan-server binary artifact')[1].match(/^          name: (.+)$/m)?.[1]);
  assert.doesNotMatch(tests, /^    needs:|^      - name: Download the web build/m);
  assert.doesNotMatch(server, /id-token: write|attestations: write/);
  assert.match(server, /artifact-ids: \$\{\{ needs\.build\.outputs\.artifact-id \}\}\n +digest-mismatch: error/);
  for (const [job, sequence] of [
    [server, ['&pull-node-image', 'docker pull node:22-bookworm', 'actions/checkout', 'go mod download',
      '&check-node-image', 'docker run --detach --name naidan-go-dependencies', 'Download the web build',
      'verify-build dist/naidan-build-receipt.json', 'docker wait naidan-go-dependencies']],
    [release, ['*pull-node-image', 'actions/checkout', 'Download the web build', 'Download the CI server binary',
      'Download tagged server packages', '*check-node-image', 'verify-build dist/naidan-build-receipt.json']],
  ]) {
    let previous = -1;
    for (const marker of sequence) {
      const position = job.indexOf(marker);
      assert.ok(position > previous, `Missing or out of order: ${marker}`);
      previous = position;
    }
  }
  assert.match(server, /flock -w \d+ "\$RUNNER_TEMP\/node-pull\.status"[\s\S]*exit "\$\(cat "\$RUNNER_TEMP\/node-pull\.status"\)"/);
  assert.match(server, /docker wait naidan-go-dependencies[\s\S]*test "\$status" = 0/);
  assert.match(server, /always\(\) && steps\.go_dependencies\.outcome == 'success'[\s\S]*docker rm --force naidan-go-dependencies/);
  assert.ok(server.indexOf('docker wait naidan-go-dependencies') < server.indexOf('Build the branch server binary'));
  assert.ok(server.indexOf('docker wait naidan-go-dependencies') < server.indexOf('Package server targets for this tag'));

  for (const job of [server, tests]) {
    const serverModules = job.split('name: Download Go modules')[1].split(/^      - name:/m)[0];
    assert.match(serverModules, /working-directory: naidan-server[\s\S]*GOMODCACHE: \$\{\{ runner\.temp \}\}\/naidan-go-mod/);
    assert.match(serverModules, /cat-file -e "\$GITHUB_SHA:naidan-server\/go\.sum"\n +go mod download\n +git --no-replace-objects diff --exit-code --no-ext-diff "\$GITHUB_SHA" -- go\.mod go\.sum/);
  }
  const dependencies = server.split('id: go_dependencies')[1].split(/^      - name:/m)[0];
  assert.match(dependencies, /source=\$PWD\/naidan-server,target=\/work\/naidan-server,readonly/);
  assert.doesNotMatch(dependencies, /source=\$PWD,|\/dist\b|go run|main\.go/);
  assert.match(dependencies, /go build \.\/internal\/packbuild[\s\S]*CGO_ENABLED=0[\s\S]*go build -trimpath \.\/internal\/packedfs/);
  const branch = server.split('name: Build the branch server binary')[1].split(/^      - name:/m)[0];
  const tag = server.split('name: Package server targets for this tag')[1].split(/^      - name:/m)[0];
  const race = tests.split('name: Test the server offline with the race detector')[1];
  for (const step of [dependencies, branch, tag, race]) {
    assert.match(step, /--pull=never --network none --read-only/);
    assert.match(step, /source=\$RUNNER_TEMP\/naidan-go-mod,target=\/gomod,readonly/);
    assert.match(step, /-e GOMODCACHE=\/gomod -e GOPROXY=off/);
    assert.match(step, /source=\$RUNNER_TEMP\/naidan-go,target=\/scratch/);
    assert.match(step, /GOCACHE=\/scratch\/cache -e GOTMPDIR=\/scratch/);
  }
  assert.match(branch, /if: github\.ref_type == 'branch'[\s\S]*go run build\.go/);
  assert.match(tag, /if: github\.ref_type == 'tag'[\s\S]*goreleaser release --skip=publish --clean/);
  assert.match(tag, /source=\$PWD\/dist\/hosted,target=\/work\/dist\/hosted,readonly/);
  assert.match(race, /CGO_ENABLED=1[\s\S]*go test -race \.\/internal\/packedfs \.\/internal\/packbuild/);
  assert.match(server, /name: Reuse the tagged Linux binary for the CI artifact\n +if: github\.ref_type == 'tag'/);
  assert.match(server, /name: Upload tagged server packages\n +if: github\.ref_type == 'tag'/);
});
