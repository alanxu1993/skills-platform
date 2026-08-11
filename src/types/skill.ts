export interface SkillFrontmatter {
  name: string;
  description: string;
  category: string;
  tags: string[];
}

export interface SkillMeta {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
}

export interface SkillData extends SkillMeta {
  content: string;
  attachments: SkillAttachment[];
}

export interface SkillAttachment {
  path: string;
  type: "file" | "directory";
  name: string;
}

export interface SkillListItem {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
}

export interface SkillListResponse {
  skills: SkillListItem[];
  categories: string[];
}

export interface SkillDetailResponse {
  skill: SkillData;
}