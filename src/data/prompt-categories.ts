export const PROMPT_CATEGORY_MAP: Record<string, string> = {
  specialized: "专项",
  marketing: "营销",
  engineering: "工程",
  gis: "地理信息",
  security: "安全",
  testing: "测试",
  sales: "销售",
  finance: "金融",
  design: "设计",
  support: "客服",
  "project-management": "项目管理",
  "paid-media": "付费投放",
  "spatial-computing": "空间计算",
  examples: "示例",
  academic: "学术",
  "supply-chain": "供应链",
  product: "产品",
  "game-development": "游戏开发",
  legal: "法务",
  hr: "人事",
  integrations: "集成",
  strategy: "战略",
};

export function getPromptCategoryLabel(dir: string): string {
  return PROMPT_CATEGORY_MAP[dir] || dir;
}
