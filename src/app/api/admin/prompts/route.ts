import { NextRequest, NextResponse } from "next/server";
import { upsertPrompt } from "@/lib/store";
import { getAllPromptData } from "@/lib/prompts";
import { requireAdmin } from "@/lib/admin-auth";
import type { PromptData } from "@/types/prompt";

const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

function unauthorized() {
  return NextResponse.json({ error: "未授权" }, { status: 401 });
}

/** 校验并规整提交的提示词数据 */
function validatePrompt(body: Record<string, unknown>): { error?: string; prompt?: PromptData } {
  const id = typeof body.id === "string" ? body.id.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const emoji = typeof body.emoji === "string" ? body.emoji.trim() || "💬" : "💬";
  const color = typeof body.color === "string" ? body.color.trim() : "";
  const content = typeof body.content === "string" ? body.content : "";

  if (!ID_PATTERN.test(id)) return { error: "id 需为小写字母/数字/连字符，且不能以连字符开头" };
  if (!name) return { error: "名称不能为空" };
  if (!description) return { error: "描述不能为空" };
  if (!category) return { error: "分类不能为空" };
  if (!content.trim()) return { error: "内容不能为空" };

  return { prompt: { id, name, description, emoji, color, category, content } };
}

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) return unauthorized();
  return NextResponse.json({ prompts: getAllPromptData() });
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin(request))) return unauthorized();
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const result = validatePrompt(body);
    if (result.error) return NextResponse.json({ error: result.error }, { status: 400 });
    const prompt = result.prompt as PromptData;

    if (getAllPromptData().some((p) => p.id === prompt.id)) {
      return NextResponse.json({ error: "id 已存在，请直接编辑" }, { status: 409 });
    }

    upsertPrompt(prompt);
    return NextResponse.json({ prompt });
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }
}
