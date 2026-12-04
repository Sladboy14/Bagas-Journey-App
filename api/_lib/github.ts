import type { EnvSource } from './auth.ts'

export type GitHubConfig = {
  token: string
  repo: string
  branch: string
}

export function getGitHubConfig(env: EnvSource = process.env): GitHubConfig | null {
  const token = env.GITHUB_TOKEN?.trim() ?? ''
  const repo = env.GITHUB_REPO?.trim() ?? ''
  const branch = env.GITHUB_BRANCH?.trim() || 'main'
  if (!token || !repo) return null
  return { token, repo, branch }
}

async function ghRequest<T>(config: GitHubConfig, path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`https://api.github.com/repos/${config.repo}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${config.token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(`GitHub API ${response.status}: ${detail.slice(0, 200)}`)
  }
  return (await response.json()) as T
}

async function createBlob(config: GitHubConfig, content: string): Promise<string> {
  const blob = await ghRequest<{ sha: string }>(config, '/git/blobs', {
    method: 'POST',
    body: JSON.stringify({ content, encoding: 'utf-8' }),
  })
  return blob.sha
}

/**
 * Meng-commit resume.json dan projects.json dalam satu commit GitHub
 * agar Vercel hanya menjalankan satu deploy ulang.
 */
export async function commitContentToGitHub(
  config: GitHubConfig,
  files: { resumeText: string; projectsText: string },
  authorName: string,
): Promise<{ commitSha: string; commitUrl: string }> {
  const ref = await ghRequest<{ object: { sha: string } }>(
    config,
    `/git/ref/heads/${encodeURIComponent(config.branch)}`,
  )
  const parentSha = ref.object.sha

  const parentCommit = await ghRequest<{ tree: { sha: string } }>(
    config,
    `/git/commits/${parentSha}`,
  )

  const [resumeBlobSha, projectsBlobSha] = await Promise.all([
    createBlob(config, files.resumeText),
    createBlob(config, files.projectsText),
  ])

  const tree = await ghRequest<{ sha: string }>(config, '/git/trees', {
    method: 'POST',
    body: JSON.stringify({
      base_tree: parentCommit.tree.sha,
      tree: [
        {
          path: 'src/content/resume.json',
          mode: '100644',
          type: 'blob',
          sha: resumeBlobSha,
        },
        {
          path: 'src/content/projects.json',
          mode: '100644',
          type: 'blob',
          sha: projectsBlobSha,
        },
      ],
    }),
  })

  const commit = await ghRequest<{ sha: string; html_url: string }>(config, '/git/commits', {
    method: 'POST',
    body: JSON.stringify({
      message: `chore(content): update resume & projects via /admin (${authorName})`,
      tree: tree.sha,
      parents: [parentSha],
    }),
  })

  await ghRequest(config, `/git/refs/heads/${encodeURIComponent(config.branch)}`, {
    method: 'PATCH',
    body: JSON.stringify({ sha: commit.sha }),
  })

  return { commitSha: commit.sha, commitUrl: commit.html_url }
}
