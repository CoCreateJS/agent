const blockedKeys = new Set(['__proto__', 'prototype', 'constructor']);

export function resolvePath(root, path = '') {
    if (!path || typeof path !== 'string')
        return { value: root, receiver: undefined, key: undefined };
    const parts = path.split('.');
    let value = root;
    let receiver;
    let key;
    for (const part of parts) {
        if (!part || blockedKeys.has(part) || part.startsWith('_'))
            throw new Error('Invalid runtime path.');
        if (value == null || !['object', 'function'].includes(typeof value))
            throw new Error('Invalid runtime target.');
        receiver = value;
        key = part;
        const descriptor = findDescriptor(value, part);
        if (!descriptor) throw new Error('Runtime path is unavailable.');
        value = 'value' in descriptor
            ? descriptor.value
            : descriptor.get?.call(receiver);
        if (!('value' in descriptor) && !descriptor.get)
            throw new Error('Runtime path is unavailable.');
    }
    return { value, receiver, key };
}

function findDescriptor(target, key) {
    for (let object = target; object; object = Object.getPrototypeOf(object)) {
        const descriptor = Object.getOwnPropertyDescriptor(object, key);
        if (descriptor) return descriptor;
    }
}

export function introspect(root, path = '') {
    const { value: target } = resolvePath(root, path);
    if (target == null || !['object', 'function'].includes(typeof target))
        throw new Error('Target has no inspectable interface.');
    const found = new Set();
    const results = [];
    for (let object = target; object && object !== Object.prototype; object = Object.getPrototypeOf(object)) {
        for (const [key, descriptor] of Object.entries(Object.getOwnPropertyDescriptors(object))) {
            if (found.has(key) || key.startsWith('_') || blockedKeys.has(key)) continue;
            found.add(key);
            results.push({ key, type: 'value' in descriptor ? typeof descriptor.value : 'accessor' });
        }
    }
    return results;
}

export async function normalizeResult(value, { maxBytes = 65536 } = {}) {
    const seen = new WeakSet();
    const normalize = async item => {
        item = await item;
        if (item == null || ['string', 'number', 'boolean'].includes(typeof item)) return item;
        if (typeof item === 'bigint') return item.toString();
        if (typeof item === 'function' || typeof item === 'symbol') return String(item);
        if (typeof item.nodeType === 'number') return item.outerHTML ?? item.textContent ?? null;
        if (typeof item.length === 'number' && typeof item.item === 'function')
            return Promise.all(Array.from(item, normalize));
        if (seen.has(item)) return '[Circular]';
        seen.add(item);
        if (Array.isArray(item)) return Promise.all(item.map(normalize));
        const result = {};
        for (const key of Object.keys(item)) {
            try { result[key] = await normalize(item[key]); } catch { result[key] = '[Unavailable]'; }
        }
        return result;
    };
    const result = await normalize(value);
    let json;
    try { json = JSON.stringify(result); } catch { json = JSON.stringify(String(result)); }
    if (json.length <= maxBytes) return result;
    return { data: json.slice(0, maxBytes), truncated: true, originalBytes: json.length };
}

export async function execute(root, call, options = {}) {
    if (options.authorize) await options.authorize(call);
    if (call.executeAST !== undefined) {
        if (!options.evaluate) throw new Error('Evaluate runtime is unavailable.');
        return normalizeResult(await options.evaluate({ executeAST: call.executeAST, payload: call }), options);
    }
    const { value, receiver } = resolvePath(root, call.path || call.execute);
    const result = typeof value === 'function'
        ? value.apply(receiver, call.arguments ?? [])
        : value;
    return normalizeResult(result, options);
}
