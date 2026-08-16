import { NextRequest, NextResponse } from "next/server";
import { upsertPrompt, deletePrompt } from "@/lib/store";
import { requireAdmin } from "@/lib/admin-auth";
import type { PromptData } from "@/types/prompt";

function unauthorized() {
  return NextResponse.json({ error: "未授权" }, { status: 401 });
}

function validatePrompt(body: Record<string, unknown>): { error?: string; prompt?: PromptData } {
  const id = typeof body.id === "string" ? body.id.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const emoji = typeof body.emoji === "string" ? body.emoji.trim() || "💬" : "💬";
  const color = typeof body.color === "string" ? body.color.trim() : "";
  const content = typeof body.content === "string" ? body.content : "";

  if (!id || !name || !description || !category || !content.trim()) {
    return { error: "id、名称、描述、分类、内容均不能为空" };
  }

  return { prompt: { id, name, description, emoji, color, category, content } };
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin(request))) return unauthorized();
  const { id } = await params;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const result = validatePrompt({ ...body, id });
    if (result.error) return NextResponse.json({ error: result.error }, { status: 400 });

    upsertPrompt(result.prompt as PromptData);
    return NextResponse.json({ prompt: result.prompt });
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
  deletePrompt(id);
  return NextResponse.json({ ok: true });
}
