# Isomorphic runtime

## Package structure

`src/server.js` owns server Agent lifecycle and `src/client.js` provides the browser runtime adapter. `src/core.js` contains shared path resolution, introspection, execution and normalization. The package conditional exports retain the default `@cocreate/agent` import convention.

## Discovery and execution

Server discovery uses the initialized server object; browser discovery uses `window`. Dotted paths include inherited value properties and methods while excluding unsafe names and avoiding getter invocation. Invocation preserves the method receiver. Browser access is limited by same-origin policy and runtime authorization.

Evaluate AST operations run through the existing CoCreate Evaluate interface. Keep independent actions as separate flat calls and compose dependent actions in Evaluate or Workflow. DOM elements normalize to HTML, collections to arrays, promises settle before normalization, and response size limits explicitly mark truncation.

## Distributed calls

A server call identifies a browser runtime and target client/frame. The CoCreate Socket carries the request and its result; execution IDs, call IDs, conversation scope and trusted identity correlate the response. The server accepts one completion for a pending authorized request and rejects unknown, duplicate or identity-mismatched results. Disconnected clients and timeouts produce structured operation errors.

## Await and continuation

`await` defaults to true. `await: false` returns a running acknowledgment after initiation and associates later completion or error with the original call ID. Native inference consumes completion results on continuation; if inference is active, settled results wait for the next cycle. Independent execution may provide an optional completion callback. Outstanding operations are in-memory and subject to inactivity handling; they are not durable jobs.

## Declarative application capabilities and intelligence

Agent should prefer existing declarative HTML, CSS, CRUD, rendering, observer, editor, CRDT, workflow and file interfaces when authorized. Observer-driven behavior and source-component refresh techniques are application-specific and must be validated after mutation. Preserve validated discoveries through existing context and tool scopes, refine stale techniques, and keep trusted identity independent of generated arguments.
