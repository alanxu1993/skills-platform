import { NextRequest, NextResponse } from "next/server";
import { searchSkills, getAllCategories } from "@/lib/skills";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || undefined;
  const category = searchParams.get("category") || undefined;

  const skills = searchSkills(query, category);
  const categories = getAllCategories();

  return NextResponse.json({ skills, categories });
}