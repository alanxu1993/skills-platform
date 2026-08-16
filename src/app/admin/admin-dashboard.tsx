"use client";

import { useCallback, useEffect, useState, type ReactNode, type CSSProperties } from "react";
import toast from "react-hot-toast";
import type { SkillData, SkillAttachment } from "@/types/skill";
import type { PromptData } from "@/types/prompt";

type Tab = "skills" | "prompts";

interface SkillForm {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string;
  content: string;
  attachments: string;
}

interface PromptForm {
  id: string;
  name: string;
  description: string;
  category: string;
  emoji: string;
  color: string;
  content: string;
}

const EMPTY_SKILL: SkillForm = {
  id: "",
  name: "",
  description: "",
  category: "",
  tags: "",
  content: "",
  attachments: "",
};

const EMPTY_PROMPT: PromptForm = {
  id: "",
  name: "",
  description: "",
  category: "",
  emoji: "💬",
  color: "",
  content: "",
};

function toSkillForm(s: SkillData): SkillForm {
  return {
    id: s.id,
    name: s.name,
    description: s.description,
    category: s.category,
    tags: s.tags.join(", "),
    content: s.content,
    attachments: s.attachments.map((a) => `${a.path}\t${a.type}\t${a.name}`).join("\n"),
  };
}

function fromSkillForm(f: SkillForm): SkillData {
  const tags = f.tags
    .split(/[,，]/)
    .map((t) => t.trim())
    .filter(Boolean);
  const attachments: SkillAttachment[] = f.attachments
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [p, type, n] = line.split("\t");
      return {
        path: (p || "").trim(),
        type: type?.trim() === "directory" ? ("directory" as const) : ("file" as const),
        name: (n || "").trim(),
      };
    })
    .filter((a) => a.path !== "");
  return {
    id: f.id.trim(),
    name: f.name.trim(),
    description: f.description.trim(),
    category: f.category.trim(),
    tags,
    content: f.content,
    attachments,
  };
}

function fromPromptForm(f: PromptForm): PromptData {
  return {
    id: f.id.trim(),
    name: f.name.trim(),
    description: f.description.trim(),
    category: f.category.trim(),
    emoji: f.emoji.trim() || "💬",
    color: f.color.trim(),
    content: f.content,
  };
}

function toPromptForm(p: PromptData): PromptForm {
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    category: p.category,
    emoji: p.emoji,
    color: p.color,
    content: p.content,
  };
}

export function AdminDashboard() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [token, setToken] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return sessionStorage.getItem("admin_token") ?? "";
  });
  const [tab, setTab] = useState<Tab>("skills");
  const [skills, setSkills] = useState<SkillData[]>([]);
  const [prompts, setPrompts] = useState<PromptData[]>([]);
  const [query, setQuery] = useState("");
  const [skillForm, setSkillForm] = useState<SkillForm | null>(null);
  const [promptForm, setPromptForm] = useState<PromptForm | null>(null);
  const [saving, setSaving] = useState(false);

  const apiFetch = useCallback(
    async (path: string, opts: { method?: string; body?: unknown } = {}) => {
      const headers: Record<string, string> = {};
      if (token) headers["x-admin-token"] = token;
      if (opts.body !== undefined) headers["Content-Type"] = "application/json";
      const res = await fetch(path, {
        method: opts.method ?? "GET",
        headers,
        body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? `请求失败 (${res.status})`);
      return data;
    },
    [token]
  );

  const loadAll = useCallback(async () => {
    const res = await fetch("/api/admin/skills", {
      headers: token ? { "x-admin-token": token } : undefined,
    });
    if (res.status === 401) {
      setAuthed(false);
      return;
    }
    const [sk, pr] = await Promise.all([
      apiFetch("/api/admin/skills"),
      apiFetch("/api/admin/prompts"),
    ]);
    setSkills((sk as { skills: SkillData[] }).skills);
    setPrompts((pr as { prompts: PromptData[] }).prompts);
    setAuthed(true);
  }, [token, apiFetch]);

  useEffect(() => {
    loadAll();
  }, [token, loadAll]);

  const handleLogin = () => {
    setToken(password.trim());
    sessionStorage.setItem("admin_token", password.trim());
  };

  const handleSaveSkill = async () => {
    if (!skillForm) return;
    const skill = fromSkillForm(skillForm);
    const editingExisting = skills.some((s) => s.id === skill.id);
    setSaving(true);
    try {
      if (editingExisting) {
        await apiFetch(`/api/admin/skills/${skill.id}`, { method: "PUT", body: skill });
        toast.success("技能已更新");
      } else {
        await apiFetch("/api/admin/skills", { method: "POST", body: skill });
        toast.success("技能已创建");
      }
      setSkillForm(null);
      await loadAll();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSkill = async (s: SkillData) => {
    if (!window.confirm(`确定删除技能「${s.name}」（${s.id}）？`)) return;
    try {
      await apiFetch(`/api/admin/skills/${s.id}`, { method: "DELETE" });
      toast.success("技能已删除");
      await loadAll();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const handleSavePrompt = async () => {
    if (!promptForm) return;
    const prompt = fromPromptForm(promptForm);
    const editingExisting = prompts.some((p) => p.id === prompt.id);
    setSaving(true);
    try {
      if (editingExisting) {
        await apiFetch(`/api/admin/prompts/${prompt.id}`, { method: "PUT", body: prompt });
        toast.success("提示词已更新");
      } else {
        await apiFetch("/api/admin/prompts", { method: "POST", body: prompt });
        toast.success("提示词已创建");
      }
      setPromptForm(null);
      await loadAll();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePrompt = async (p: PromptData) => {
    if (!window.confirm(`确定删除提示词「${p.name}」（${p.id}）？`)) return;
    try {
      await apiFetch(`/api/admin/prompts/${p.id}`, { method: "DELETE" });
      toast.success("提示词已删除");
      await loadAll();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  // ---------- 登录门 ----------
  if (authed === null) {
    return (
      <div className="mx-auto max-w-sm px-6 py-20 text-center">
        <div className="comic-card p-8">
          <h1 className="text-xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>
            后台管理
          </h1>
          <p className="text-sm mb-6" style={{ color: "var(--text-tertiary)" }}>
            正在验证访问权限…
          </p>
        </div>
      </div>
    );
  }

  if (authed === false) {
    return (
      <div className="mx-auto max-w-sm px-6 py-20">
        <div className="comic-card p-8">
          <h1 className="text-xl font-bold mb-4 text-center" style={{ color: "var(--text-primary)" }}>
            后台管理
          </h1>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            placeholder="请输入管理密码"
            className="w-full mb-4 px-3 py-2 text-sm rounded-lg outline-none"
            style={{
              color: "var(--text-primary)",
              border: "1px solid var(--divider)",
              background: "var(--bg-elv)",
            }}
          />
          <button onClick={handleLogin} className="comic-btn w-full px-4 py-2 text-sm font-semibold">
            进入管理
          </button>
        </div>
      </div>
    );
  }

  // ---------- 主体 ----------
  const filteredSkills = skills.filter(
    (s) =>
      s.id.toLowerCase().includes(query.toLowerCase()) ||
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.category.toLowerCase().includes(query.toLowerCase())
  );
  const filteredPrompts = prompts.filter(
    (p) =>
      p.id.toLowerCase().includes(query.toLowerCase()) ||
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
          后台管理
        </h1>
        <button
          onClick={() => (tab === "skills" ? setSkillForm(EMPTY_SKILL) : setPromptForm(EMPTY_PROMPT))}
          className="comic-btn px-4 py-2 text-sm font-semibold"
        >
          + 新增{tab === "skills" ? "技能" : "提示词"}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-5">
        {(["skills", "prompts"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="px-4 py-1.5 text-sm rounded-lg"
            style={{
              background: tab === t ? "var(--tag-blue-bg)" : "transparent",
              color: tab === t ? "var(--tag-blue-text)" : "var(--text-secondary)",
              fontWeight: 500,
            }}
          >
            {t === "skills" ? `技能 (${skills.length})` : `提示词 (${prompts.length})`}
          </button>
        ))}
        <div className="flex-1" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索 id / 名称 / 分类…"
          className="px-3 py-1.5 text-sm rounded-lg outline-none w-56"
          style={{ color: "var(--text-primary)", border: "1px solid var(--divider)", background: "var(--bg-elv)" }}
        />
      </div>

      {/* Skills 列表 */}
      {tab === "skills" && (
        <div className="comic-card overflow-hidden" style={{ background: "var(--bg-elv)" }}>
          <div className="grid grid-cols-[1.5fr_2fr_1fr_1.5fr_auto] gap-3 px-4 py-2.5 text-xs font-semibold" style={{ color: "var(--text-tertiary)", borderBottom: "1px solid var(--divider)" }}>
            <span>ID</span>
            <span>名称</span>
            <span>分类</span>
            <span>标签</span>
            <span className="text-right">操作</span>
          </div>
          {filteredSkills.length === 0 && (
            <div className="px-4 py-10 text-center text-sm" style={{ color: "var(--text-tertiary)" }}>
              暂无技能，点击右上角「新增技能」
            </div>
          )}
          {filteredSkills.map((s, i) => (
            <div
              key={s.id}
              className="grid grid-cols-[1.5fr_2fr_1fr_1.5fr_auto] gap-3 items-center px-4 py-3 text-sm"
              style={{ borderTop: i === 0 ? undefined : "1px solid var(--divider)" }}
            >
              <span className="font-mono truncate" style={{ color: "var(--text-primary)" }}>{s.id}</span>
              <span className="truncate" style={{ color: "var(--text-primary)" }}>{s.name}</span>
              <span className="tag-blue w-fit text-xs">{s.category}</span>
              <span className="truncate" style={{ color: "var(--text-tertiary)" }}>{s.tags.join(", ")}</span>
              <span className="flex items-center gap-2 justify-end">
                <button onClick={() => setSkillForm(toSkillForm(s))} className="text-sm hover:opacity-70" style={{ color: "var(--text-primary)" }}>
                  编辑
                </button>
                <button onClick={() => handleDeleteSkill(s)} className="text-sm hover:opacity-70" style={{ color: "var(--text-tertiary)" }}>
                  删除
                </button>
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Prompts 列表 */}
      {tab === "prompts" && (
        <div className="comic-card overflow-hidden" style={{ background: "var(--bg-elv)" }}>
          <div className="grid grid-cols-[1.5fr_2fr_1fr_auto] gap-3 px-4 py-2.5 text-xs font-semibold" style={{ color: "var(--text-tertiary)", borderBottom: "1px solid var(--divider)" }}>
            <span>ID</span>
            <span>名称</span>
            <span>分类</span>
            <span className="text-right">操作</span>
          </div>
          {filteredPrompts.length === 0 && (
            <div className="px-4 py-10 text-center text-sm" style={{ color: "var(--text-tertiary)" }}>
              暂无提示词，点击右上角「新增提示词」
            </div>
          )}
          {filteredPrompts.map((p, i) => (
            <div
              key={p.id}
              className="grid grid-cols-[1.5fr_2fr_1fr_auto] gap-3 items-center px-4 py-3 text-sm"
              style={{ borderTop: i === 0 ? undefined : "1px solid var(--divider)" }}
            >
              <span className="font-mono truncate" style={{ color: "var(--text-primary)" }}>{p.id}</span>
              <span className="truncate" style={{ color: "var(--text-primary)" }}>{p.emoji} {p.name}</span>
              <span className="tag-blue w-fit text-xs">{p.category}</span>
              <span className="flex items-center gap-2 justify-end">
                <button onClick={() => setPromptForm(toPromptForm(p))} className="text-sm hover:opacity-70" style={{ color: "var(--text-primary)" }}>
                  编辑
                </button>
                <button onClick={() => handleDeletePrompt(p)} className="text-sm hover:opacity-70" style={{ color: "var(--text-tertiary)" }}>
                  删除
                </button>
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Skills 编辑弹窗 */}
      {skillForm && (
        <Modal title={skills.some((s) => s.id === skillForm.id.trim()) ? "编辑技能" : "新增技能"} onClose={() => setSkillForm(null)}>
          <SkillFormFields
            form={skillForm}
            onChange={setSkillForm}
            idDisabled={skills.some((s) => s.id === skillForm.id.trim())}
          />
          <div className="flex justify-end gap-2 mt-6">
            <button onClick={() => setSkillForm(null)} className="comic-btn px-4 py-2 text-sm">
              取消
            </button>
            <button
              onClick={handleSaveSkill}
              disabled={saving}
              className="comic-btn px-4 py-2 text-sm font-semibold disabled:opacity-40"
            >
              {saving ? "保存中…" : "保存"}
            </button>
          </div>
        </Modal>
      )}

      {/* Prompts 编辑弹窗 */}
      {promptForm && (
        <Modal title={prompts.some((p) => p.id === promptForm.id.trim()) ? "编辑提示词" : "新增提示词"} onClose={() => setPromptForm(null)}>
          <PromptFormFields
            form={promptForm}
            onChange={setPromptForm}
            idDisabled={prompts.some((p) => p.id === promptForm.id.trim())}
          />
          <div className="flex justify-end gap-2 mt-6">
            <button onClick={() => setPromptForm(null)} className="comic-btn px-4 py-2 text-sm">
              取消
            </button>
            <button
              onClick={handleSavePrompt}
              disabled={saving}
              className="comic-btn px-4 py-2 text-sm font-semibold disabled:opacity-40"
            >
              {saving ? "保存中…" : "保存"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8"
      style={{ background: "rgba(0,0,0,0.35)" }}
      onClick={onClose}
    >
      <div
        className="comic-card w-full max-w-2xl p-6 my-8"
        style={{ background: "var(--bg-elv)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
            {title}
          </h2>
          <button onClick={onClose} className="text-xl leading-none hover:opacity-60" style={{ color: "var(--text-tertiary)" }} aria-label="关闭">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block mb-4">
      <span className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-tertiary)" }}>
        {label}
      </span>
      {children}
      {hint && (
        <span className="block text-xs mt-1" style={{ color: "var(--text-tertiary)" }}>
          {hint}
        </span>
      )}
    </label>
  );
}

const inputStyle: CSSProperties = {
  width: "100%",
  padding: "8px 12px",
  fontSize: "14px",
  color: "var(--text-primary)",
  border: "1px solid var(--divider)",
  borderRadius: "8px",
  background: "var(--bg-elv)",
  outline: "none",
};

function SkillFormFields({
  form,
  onChange,
  idDisabled,
}: {
  form: SkillForm;
  onChange: (f: SkillForm) => void;
  idDisabled: boolean;
}) {
  const set = <K extends keyof SkillForm>(key: K, value: SkillForm[K]) => onChange({ ...form, [key]: value });
  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <Field label="ID（英文短横线）">
          <input value={form.id} disabled={idDisabled} onChange={(e) => set("id", e.target.value)} placeholder="如 code-review" style={inputStyle} />
        </Field>
        <Field label="名称">
          <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="技能名称" style={inputStyle} />
        </Field>
        <Field label="分类">
          <input value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="如 软件开发" style={inputStyle} />
        </Field>
        <Field label="标签（逗号分隔）">
          <input value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="代码审查, 最佳实践" style={inputStyle} />
        </Field>
      </div>
      <Field label="描述">
        <textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={2} style={inputStyle} />
      </Field>
      <Field label="正文（Markdown）">
        <textarea value={form.content} onChange={(e) => set("content", e.target.value)} rows={12} style={{ ...inputStyle, fontFamily: "var(--font-mono)", fontSize: "13px" }} />
      </Field>
      <Field label="附件（每行：路径 Tab 类型 Tab 名称）" hint="类型为 file 或 directory，如 references/guide.md&emsp;file&emsp;指南">
        <textarea value={form.attachments} onChange={(e) => set("attachments", e.target.value)} rows={3} style={{ ...inputStyle, fontFamily: "var(--font-mono)", fontSize: "13px" }} />
      </Field>
    </>
  );
}

function PromptFormFields({
  form,
  onChange,
  idDisabled,
}: {
  form: PromptForm;
  onChange: (f: PromptForm) => void;
  idDisabled: boolean;
}) {
  const set = <K extends keyof PromptForm>(key: K, value: PromptForm[K]) => onChange({ ...form, [key]: value });
  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <Field label="ID（英文短横线）">
          <input value={form.id} disabled={idDisabled} onChange={(e) => set("id", e.target.value)} placeholder="如 security-appsec" style={inputStyle} />
        </Field>
        <Field label="名称">
          <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="提示词名称" style={inputStyle} />
        </Field>
        <Field label="分类">
          <input value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="如 安全" style={inputStyle} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Emoji">
            <input value={form.emoji} onChange={(e) => set("emoji", e.target.value)} placeholder="💬" style={inputStyle} />
          </Field>
          <Field label="颜色（hex）">
            <input value={form.color} onChange={(e) => set("color", e.target.value)} placeholder="#2563EB" style={inputStyle} />
          </Field>
        </div>
      </div>
      <Field label="描述">
        <textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={3} style={inputStyle} />
      </Field>
      <Field label="正文（Markdown）">
        <textarea value={form.content} onChange={(e) => set("content", e.target.value)} rows={12} style={{ ...inputStyle, fontFamily: "var(--font-mono)", fontSize: "13px" }} />
      </Field>
    </>
  );
}
