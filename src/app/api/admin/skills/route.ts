import { NextRequest, NextResponse } from "next/server";
import { upsertSkill } from "@/lib/store";
import { getAllSkillData } from "@/lib/skills";
import { requireAdmin } from "@/lib/admin-auth";
import type { SkillData, SkillAttachment } from "@/types/skill";

const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

function unauthorized() {
  return NextResponse.json({ error: "未授权" }, { status: 401 });
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

/** 校验并规整提交的技能数据，返回错误信息或 SkillData */
function validateSkill(body: Record<string, unknown>): { error?: string; skill?: SkillData } {
  const id = typeof body.id === "string" ? body.id.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const content = typeof body.content === "string" ? body.content : "";

  if (!ID_PATTERN.test(id)) return { error: "id 需为小写字母/数字/连字符，且不能以连字符开头" };
  if (!name) return { error: "名称不能为空" };
  if (!description) return { error: "描述不能为空" };
  if (!category) return { error: "分类不能为空" };
  if (!content.trim()) return { error: "内容不能为空" };

  const tags = isStringArray(body.tags) ? body.tags.map((t) => t.trim()).filter(Boolean) : [];
  const rawAttachments = Array.isArray(body.attachments) ? body.attachments : [];
  const attachments: SkillAttachment[] = rawAttachments
    .map((a) => {
      if (typeof a !== "object" || a === null) return null;
      const rec = a as Record<string, unknown>;
      return {
        path: typeof rec.path === "string" ? rec.path : "",
        type: rec.type === "directory" ? ("directory" as const) : ("file" as const),
        name: typeof rec.name === "string" ? rec.name : "",
      };
    })
    .filter((a): a is SkillAttachment => a !== null && a.path !== "");

  return { skill: { id, name, description, category, tags, content, attachments } };
}

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) return unauthorized();
  return NextResponse.json({ skills: getAllSkillData() });
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin(request))) return unauthorized();
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const result = validateSkill(body);
    if (result.error) return NextResponse.json({ error: result.error }, { status: 400 });
    const skill = result.skill as SkillData;

    if (getAllSkillData().some((s) => s.id === skill.id)) {
      return NextResponse.json({ error: "id 已存在，请直接编辑" }, { status: 409 });
    }

    upsertSkill(skill);
    return NextResponse.json({ skill });
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }
}
