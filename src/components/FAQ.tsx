const faqs = [
  {
    q: "什么是 Agent Skills？",
    a: "Agent Skills 是 Claude Code 的可复用功能包，包含完整的技能流程、使用规则和自动化步骤。每个 Skill 封装了特定领域的知识和操作流程，让 AI 能更高效地完成特定任务。",
  },
  {
    q: "如何安装 Skills？",
    a: "使用一键安装命令即可：npx skills add codefather/skill-id。安装后 Skills 会自动注册到 Claude Code 的全局或项目级技能目录中，下次对话即可使用。",
  },
  {
    q: "Claude Skills 如何工作？",
    a: "Skills 通过标准化的 SKILL.md 文件定义，包含 YAML 元数据（名称、描述、分类、标签）和 Markdown 正文（流程、规则、步骤）。Claude 在对话中根据上下文自动匹配并加载对应的 Skill。",
  },
  {
    q: "我可以同时使用多个 Skills 吗？",
    a: "可以。Claude 会根据当前任务上下文自动选择最合适的 Skill 组合。多个 Skills 可以协同工作，但建议一次聚焦一个核心任务以获得最佳效果。",
  },
  {
    q: "如何获取最新的 Skills？",
    a: "定期运行 npx skills update 即可同步最新版本。你也可以关注本平台获取新发布的 Skills 和更新通知。",
  },
  {
    q: "我可以创建自己的 Skills 吗？",
    a: "当然可以。按照 SKILL.md 规范编写你的 Skill 文件，放置到 ~/.claude/skills/ 目录即可。你也可以通过本平台的提交功能分享你的 Skills 给社区。",
  },
];

export function FAQ() {
  return (
    <div className="mt-14 pt-10" style={{ borderTop: "1px solid var(--divider)" }}>
      <h2 className="text-xl font-bold tracking-tight mb-6" style={{ color: "var(--text-primary)" }}>
        常见问题
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {faqs.map((faq) => (
          <div key={faq.q} className="comic-card p-5" style={{ background: "var(--bg-elv)" }}>
            <h3 className="text-base font-bold mb-2" style={{ color: "var(--text-primary)" }}>
              {faq.q}
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)", fontWeight: 500 }}>
              {faq.a}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}