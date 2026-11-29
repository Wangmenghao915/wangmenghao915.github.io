export interface ResearchGroup {
  title: string;
  icon?: 'cpu' | 'shield' | 'book';
  topics: string[];
}

export interface SidebarConfig {
  alternate_name?: string;
  motto?: string;
  currently_exploring?: string[];
  research_groups?: ResearchGroup[];
  show_snapshot?: boolean;
}

export interface SidebarStats {
  publications: number;
  firstAuthor: number;
}
