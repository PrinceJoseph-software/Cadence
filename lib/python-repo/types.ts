export interface RepoFile {
  path: string;
  language: 'python' | 'markdown' | 'toml' | 'sql' | 'text';
  summary: string;
  content: string;
}
