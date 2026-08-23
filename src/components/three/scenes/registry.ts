import type { ComponentType } from 'react'

import type { SceneKey } from '@/data/slides'

import {
  GitAddScene,
  GitCommitScene,
  GitInitScene,
  GitPushScene,
  NewRepoScene,
  RepoLiveScene,
} from './git-scenes'
import {
  CoverScene,
  GithubDesktopScene,
  GithubLoginScene,
  InstallGitScene,
  RoadmapScene,
  TerminalLoginScene,
  type SceneProps,
} from './setup-scenes'
import {
  RecapScene,
  VercelBuildingScene,
  VercelConfigScene,
  VercelImportScene,
  VercelLiveScene,
} from './vercel-scenes'

export const sceneRegistry: Record<SceneKey, ComponentType<SceneProps>> = {
  cover: CoverScene,
  roadmap: RoadmapScene,
  'install-git': InstallGitScene,
  'github-desktop': GithubDesktopScene,
  'github-login': GithubLoginScene,
  'terminal-login': TerminalLoginScene,
  'new-repo': NewRepoScene,
  'git-init': GitInitScene,
  'git-add': GitAddScene,
  'git-commit': GitCommitScene,
  'git-push': GitPushScene,
  'repo-live': RepoLiveScene,
  'vercel-import': VercelImportScene,
  'vercel-config': VercelConfigScene,
  'vercel-building': VercelBuildingScene,
  'vercel-live': VercelLiveScene,
  recap: RecapScene,
}
