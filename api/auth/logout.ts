import type { IncomingMessage, ServerResponse } from 'node:http'
import { handleLogout } from '../_lib/handlers.ts'

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  handleLogout(req, res, process.env)
}
