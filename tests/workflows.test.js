import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';

const workflows = new URL('../.github/workflows/', import.meta.url);

/** Whoever controls an action can move its tags, but not a commit. */
test('workflows pin every action to a commit', async () => {
  for (const file of await readdir(workflows)) {
    const workflow = await readFile(new URL(file, workflows), 'utf8');
    const actions = [...workflow.matchAll(/uses:\s*(\S+)/g)].map((match) => match[1]);
    const unpinned = actions.filter((action) => !/@[0-9a-f]{40}$/.test(action));
    assert.deepEqual(unpinned, [], file);
  }
});
