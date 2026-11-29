import { ENGINE_CORE_FILES } from './engine-core';
import { EXTRACTOR_FILES } from './extractors';
import { INGESTION_FILES } from './ingestion';
import { INTERFACES_TESTS_FILES } from './interfaces-tests';
import { META_REPO_FILES } from './meta-files';
import { MODELS_STORAGE_FILES } from './models-storage';
import type { RepoFile } from './types';

export type { RepoFile } from './types';

export const PYTHON_REPO_FILES: RepoFile[] = [
  ...META_REPO_FILES,
  ...MODELS_STORAGE_FILES,
  ...INGESTION_FILES,
  ...EXTRACTOR_FILES,
  ...ENGINE_CORE_FILES,
  ...INTERFACES_TESTS_FILES,
];
