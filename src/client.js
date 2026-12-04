import { execute, introspect, normalizeResult } from './core.js';
import evaluate from '@cocreate/evaluate';

async function init(client = globalThis.window?.CoCreate, options = {}) {
    const root = options.runtime || globalThis.window;
    if (!root) throw new Error('Browser Agent requires a window runtime.');
    const agent = {
        introspect: async ({ path = '' } = {}) => ({ data: introspect(root, path) }),
        execute: async call => ({
            callId: call.id || call.callId,
            status: 'completed',
            data: await execute(root, call, {
                maxBytes: options.maxBytes,
                authorize: options.authorize,
                evaluate: request => evaluate({ ...request, runtime: root })
            })
        }),
        normalize: normalizeResult,
        handle: async message => {
            const isIntrospection = message.action === 'introspect' || message.call?.arguments?.action === 'introspect';
            const result = isIntrospection
                ? await agent.introspect(message.call?.arguments || message)
                : await agent.execute(message.call || message);
            return client?.socket?.send?.({
                execute: 'agent.runtime.result',
                uuid: message.uuid,
                executionId: message.executionId,
                conversation_id: message.conversation_id,
                organizationId: message.organizationId,
                userId: message.userId,
                callId: result.callId,
                ...result
            });
        }
    };
    if (client) client.agent = agent;
    const socket = client?.socket;
    if (socket?.addListener) {
        socket.listen('agent.runtime.execute', agent.handle);
        socket.listen('agent.runtime.introspect', message => agent.handle({ ...message, action: 'introspect' }));
    } else if (socket?.on) {
        socket.on('agent.runtime.execute', agent.handle);
        socket.on('agent.runtime.introspect', message => agent.handle({ ...message, action: 'introspect' }));
    } else if (socket?.addEventListener) {
        socket.addEventListener('agent.runtime.execute', event => agent.handle(event.detail));
    }
    return agent;
}

const Agent = { init };
export default Agent;
export { init };
