import type { IncomingMessage, ServerResponse } from 'node:http'
import { commitContentToGitHub, getGitHubConfig } from './_lib/github.ts'
import { handleSaveRequest } from './_lib/handlers.ts'

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await handleSaveRequest(req, res, process.env, async (data, username) => {
    const github = getGitHubConfig(process.env)
    if (!github) {
      return {
        status: 501,
        body: {
          mode: 'download',
          error:
            'Penyimpanan langsung di produksi memerlukan GITHUB_TOKEN dan GITHUB_REPO. Gunakan tombol Unduh content.json.',
        },
      }
    }

    const result = await commitContentToGitHub(
      github,
      {
        resumeText: `${JSON.stringify(data.resume, null, 2)}\n`,
        projectsText: `${JSON.stringify(data.projects, null, 2)}\n`,
      },
      username,
    )

    return {
      status: 200,
      body: {
        mode: 'github',
        commitSha: result.commitSha,
        commitUrl: result.commitUrl,
        message: 'Tersimpan ke GitHub. Vercel akan membangun ulang situs secara otomatis.',
      },
    }
  })
}
