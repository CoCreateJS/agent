# Configuration

Resolve defaults, local `server.config.get('agent')`, then database-backed `server.config.query('agent')`. Config derives the organization and runtime scope from the server and merges matching wildcard, cluster, server ID, and worker records. Merge using CoCreate Utils dot-notation semantics. Preserve foundational tools and instructions. Expose the resolved object as `server.agent.config`. Default inactivity is 300000 ms; context is an array of strings; tools is an array of definitions. Global mutation is configuration-managed.

Database configuration example:
```js
{ type: 'agent', enabled: true, config: { inactivity: 300000, context: [], tools: [] } }
```
MCP model association belongs to trusted adapter configuration, not AI arguments. Global tool and context defaults are seeded as CoCreate Config records of type `agent`; `app/src/apps/configs/config/ai/tools.js` and `contexts.js` provide the shared platform seeds. Agent loads those records through `server.config.query('agent')` and merges them with its built-in fallback definitions. Provider and cycle adaptation belongs to the single `workflow.agent` middleware seeded in `app/src/apps/workflows/config/agent.js`.
