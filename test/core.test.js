import test from 'node:test';
import assert from 'node:assert/strict';
import { execute, introspect, normalizeResult, resolvePath } from '../src/core.js';

test('resolves nested paths and preserves method receivers', async () => {
    const root = { nested: { value: 7, read() { return this.value; } } };
    assert.equal((await execute(root, { path: 'nested.read' })), 7);
    assert.equal(resolvePath(root, 'nested.value').value, 7);
    const accessorRoot = { get nested() { return this.target; }, target: { value: 11 } };
    assert.equal((await execute(accessorRoot, { path: 'nested.value' })), 11);
});

test('introspection includes inherited methods and omits unsafe names', () => {
    class Example { run() {} }
    const result = introspect({ item: new Example() }, 'item');
    assert.ok(result.some(item => item.key === 'run' && item.type === 'function'));
    assert.ok(!result.some(item => item.key === 'constructor'));
});

test('normalizes promises and DOM-like objects and bounds output', async () => {
    assert.equal(await normalizeResult(Promise.resolve(4)), 4);
    assert.equal(await normalizeResult({ nodeType: 1, outerHTML: '<input>' }), '<input>');
    const bounded = await normalizeResult('x'.repeat(200), { maxBytes: 20 });
    assert.equal(bounded.truncated, true);
});
