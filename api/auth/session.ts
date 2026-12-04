import type { IncomingMessage, ServerResponse } from 'node:http'
import { getGitHubConfig } from '../_lib/github.ts'
import { handleSession } from '../_lib/handlers.ts'

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  const persistence = getGitHubConfig(process.env) ? 'github' : 'download'
  handleSession(req, res, persistence, process.env)
}
