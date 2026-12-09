// Runs in front of the site's files so every page gets its own security policy.
import { newNonce, withPagePolicy } from './csp'

type Env = { ASSETS: { fetch(request: Request): Promise<Response> } }

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return withPagePolicy(await env.ASSETS.fetch(request), newNonce())
  },
}
