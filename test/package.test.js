import test from 'node:test';
import assert from 'node:assert/strict';
import Agent from '@cocreate/agent';
import ServerAgent from '../src/server.js';

test('default package entry resolves to server Agent in Node', () => {
    assert.equal(Agent, ServerAgent);
    assert.equal(typeof Agent.init, 'function');
});

test('server introspection inspects initialized runtime and applies authorization', async () => {
    const server = {
        label: 'runtime',
        nested: { value: 9 },
        config: { get: () => null, query: async () => null },
        authorize: { request: async value => value }
    };
    const agent = await Agent.init(server);
    const result = await agent.introspect({ path: 'nested', userId: 'u1' });
    assert.ok(result.data.some(item => item.key === 'value'));
});
