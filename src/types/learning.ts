export interface LearningFile {
  id: string;
  path: string;
  title: string;
  summary?: string;
  language?: string;
  kind: 'markdown' | 'source';
  body?: string;
  sourceUrl?: string;
  size: number;
}

export interface LearningModule {
  id: string;
  title: string;
  description?: string;
  files: LearningFile[];
}

export interface LearningTrack {
  id: string;
  title: string;
  description?: string;
  modules: LearningModule[];
}

export interface LearningLibrary {
  tracks: LearningTrack[];
}
