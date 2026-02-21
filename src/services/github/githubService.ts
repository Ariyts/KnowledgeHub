import { Octokit } from 'octokit';
import type { AppConfig } from '@/types/knowledge-hub';

export interface GitHubFile {
  path: string;
  content: string;
  sha?: string;
}

class GitHubService {
  private octokit: Octokit | null = null;
  private owner: string = '';
  private repo: string = '';

  initialize(token: string, repository: string) {
    this.octokit = new Octokit({ auth: token });
    
    const parts = repository.split('/');
    if (parts.length === 2) {
      this.owner = parts[0];
      this.repo = parts[1];
    }
  }

  private ensureInitialized() {
    if (!this.octokit || !this.owner || !this.repo) {
      throw new Error('GitHub service not initialized. Please set up your repository and token.');
    }
  }

  async getBranch(branch: string): Promise<boolean> {
    this.ensureInitialized();
    
    try {
      await this.octokit!.rest.repos.getBranch({
        owner: this.owner,
        repo: this.repo,
        branch,
      });
      return true;
    } catch {
      return false;
    }
  }

  async getFile(path: string, branch: string): Promise<GitHubFile | null> {
    this.ensureInitialized();
    
    try {
      const response = await this.octokit!.rest.repos.getContent({
        owner: this.owner,
        repo: this.repo,
        path,
        ref: branch,
      });

      if ('content' in response.data && 'sha' in response.data) {
        return {
          path,
          content: Buffer.from(response.data.content, 'base64').toString('utf-8'),
          sha: response.data.sha,
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  async createFile(path: string, content: string, message: string, branch: string): Promise<void> {
    this.ensureInitialized();
    
    await this.octokit!.rest.repos.createOrUpdateFileContents({
      owner: this.owner,
      repo: this.repo,
      path,
      message,
      content: Buffer.from(content).toString('base64'),
      branch,
    });
  }

  async updateFile(
    path: string,
    content: string,
    message: string,
    sha: string,
    branch: string
  ): Promise<void> {
    this.ensureInitialized();
    
    await this.octokit!.rest.repos.createOrUpdateFileContents({
      owner: this.owner,
      repo: this.repo,
      path,
      message,
      content: Buffer.from(content).toString('base64'),
      sha,
      branch,
    });
  }

  async deleteFile(path: string, message: string, sha: string, branch: string): Promise<void> {
    this.ensureInitialized();
    
    await this.octokit!.rest.repos.deleteFile({
      owner: this.owner,
      repo: this.repo,
      path,
      message,
      sha,
      branch,
    });
  }

  async listFiles(path: string, branch: string): Promise<string[]> {
    this.ensureInitialized();
    
    try {
      const response = await this.octokit!.rest.repos.getContent({
        owner: this.owner,
        repo: this.repo,
        path,
        ref: branch,
      });

      if (Array.isArray(response.data)) {
        return response.data.map((file) => file.path);
      }
      return [];
    } catch {
      return [];
    }
  }
}

export const githubService = new GitHubService();
