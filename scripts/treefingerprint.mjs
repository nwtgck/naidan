// Parse the raw Git tree and hash bounded batches. All command execution
// stays with the other source checks in release-integrity.mjs.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

function hashBatch({entries, tree, readBlobs}) {
  const bytes = readBlobs(entries.map(({oid}) => `${oid}\n`).join(''));
  let offset = 0;
  for (const {mode, path, header, size} of entries) {
    // A missing object can still give cat-file a zero exit status. Require the
    // exact response for each request and treat blob contents as opaque bytes.
    assert.equal(bytes.toString('latin1', offset, offset + header.length), header, 'Unexpected Git blob header');
    offset += header.length;
    assert.equal(bytes[offset + size], 10, 'Missing Git blob terminator');
    const digest = createHash('sha256').update(bytes.subarray(offset, offset + size)).digest('hex');
    tree.update(mode).update('\0').update(path).update('\0').update(digest).update('\0');
    offset += size + 1;
  }
  assert.equal(offset, bytes.length, 'Unexpected trailing Git output');
}

// Return undefined only for inputs that require the streaming Bash recipe.
export function hashGitTree({records, maxBuffer, readBlobs}) {
  const tree = createHash('sha256');
  let batch = [];
  let batchBytes = 0;
  let offset = 0;
  while (offset < records.length) {
    const end = records.indexOf(0, offset);
    const tab = records.indexOf(9, offset);
    assert.ok(tab > offset && tab + 1 < end, 'Malformed Git tree record');
    const metadata = records.toString('latin1', offset, tab);
    // The recipe handles nested Git links, including non-UTF-8 submodule paths.
    if (metadata.startsWith('160000 commit ')) {
      return undefined;
    }
    const entry = /^(100644|100755|120000) blob ([0-9a-f]{40}|[0-9a-f]{64}) +(\d+)$/.exec(metadata);
    assert.ok(entry, 'Unsupported or unreadable Git tree entry');
    const [, mode, oid, length] = entry;
    const size = Number(length);
    const header = `${oid} blob ${size}\n`;
    const responseBytes = header.length + size + 1;
    if (responseBytes > maxBuffer) {
      return undefined;
    }
    if (batchBytes + responseBytes > maxBuffer) {
      hashBatch({entries: batch, tree, readBlobs});
      batch = [];
      batchBytes = 0;
    }
    batch.push({mode, oid, size, header, path: records.subarray(tab + 1, end)});
    batchBytes += responseBytes;
    offset = end + 1;
  }
  if (batch.length) {
    hashBatch({entries: batch, tree, readBlobs});
  }
  return tree.digest('hex');
}
