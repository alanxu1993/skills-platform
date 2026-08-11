import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { content } = body as { content?: string };

    if (!content || typeof content !== "string") {
      return NextResponse.json(
        { error: "请提供 SKILL.md 内容" },
        { status: 400 }
      );
    }

    // 模拟提交成功，实际项目中可存储到数据库或发送通知
    return NextResponse.json({
      message: "提交成功，等待审核",
      receivedLength: content.length,
    });
  } catch {
    return NextResponse.json(
      { error: "请求格式错误" },
      { status: 400 }
    );
  }
}