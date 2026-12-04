import test from 'node:test';
import assert from 'node:assert/strict';
import Agent from '../src/client.js';

test('browser agent registers and executes against injected window runtime', async () => {
    const runtime = { CoCreate: { module: { value: 3, get() { return this.value; } } } };
    const client = {};
    const agent = await Agent.init(client, { runtime });
    assert.equal(client.agent, agent);
    assert.equal((await agent.execute({ id: 'c1', path: 'CoCreate.module.get' })).data, 3);
    assert.ok((await agent.introspect({ path: 'CoCreate.module' })).data.some(item => item.key === 'get'));
});
