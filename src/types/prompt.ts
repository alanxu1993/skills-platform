export interface PromptFrontmatter {
  name: string;
  description: string;
  emoji: string;
  color: string;
}

export interface PromptMeta {
  id: string;
  name: string;
  description: string;
  emoji: string;
  color: string;
  category: string; // 中文分类显示名
}

export interface PromptData extends PromptMeta {
  content: string;
}

export interface PromptListItem {
  id: string;
  name: string;
  description: string;
  emoji: string;
  color: string;
  category: string;
}
