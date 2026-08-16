import { NextRequest, NextResponse } from "next/server";
import { upsertSkill, deleteSkill } from "@/lib/store";
import { requireAdmin } from "@/lib/admin-auth";
import type { SkillData, SkillAttachment } from "@/types/skill";

function unauthorized() {
  return NextResponse.json({ error: "未授权" }, { status: 401 });
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

function validateSkill(body: Record<string, unknown>): { error?: string; skill?: SkillData } {
  const id = typeof body.id === "string" ? body.id.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const content = typeof body.content === "string" ? body.content : "";

  if (!id || !name || !description || !category || !content.trim()) {
    return { error: "id、名称、描述、分类、内容均不能为空" };
  }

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

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin(request))) return unauthorized();
  const { id } = await params;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const result = validateSkill({ ...body, id });
    if (result.error) return NextResponse.json({ error: result.error }, { status: 400 });

    upsertSkill(result.skill as SkillData);
    return NextResponse.json({ skill: result.skill });
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin(request))) return unauthorized();
  const { id } = await params;
  deleteSkill(id);
  return NextResponse.json({ ok: true });
}
