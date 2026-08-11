import { describe, it, expect } from "vitest";
import {
  getAllPrompts,
  getPromptById,
  getAllPromptCategories,
  searchPrompts,
  getPromptsByPage,
} from "./prompts";

describe("prompts 数据层", () => {
  it("返回全部提示词且字段完整", () => {
    const all = getAllPrompts();
    expect(all.length).toBeGreaterThan(200);
    for (const p of all.slice(0, 20)) {
      expect(p.id).toBeTruthy();
      expect(p.name).toBeTruthy();
      expect(p.description).toBeTruthy();
      expect(p.emoji).toBeTruthy();
      expect(p.category).toBeTruthy();
    }
  });

  it("未知 id 返回 null", () => {
    expect(getPromptById("does-not-exist")).toBeNull();
  });

  it("已知 id 返回完整正文", () => {
    const known = getAllPrompts()[0];
    const detail = getPromptById(known.id);
    expect(detail).not.toBeNull();
    expect(detail!.content.length).toBeGreaterThan(10);
  });

  it("分类列表非空且排序", () => {
    const cats = getAllPromptCategories();
    expect(cats.length).toBeGreaterThan(10);
    expect([...cats].sort()).toEqual(cats);
  });

  it("按分类筛选", () => {
    const cats = getAllPromptCategories();
    const found = searchPrompts(undefined, cats[0]);
    expect(found.length).toBeGreaterThan(0);
    for (const p of found) expect(p.category).toBe(cats[0]);
  });

  it("按关键词搜索命中", () => {
    const found = searchPrompts("工程");
    expect(found.length).toBeGreaterThan(0);
  });

  it("无意义关键词返回空", () => {
    expect(searchPrompts("zzzzqqqqwvwvwxyz")).toEqual([]);
  });

  it("分页正确", () => {
    const all = getAllPrompts();
    const page1 = getPromptsByPage(all, 1);
    expect(page1.items.length).toBe(12);
    expect(page1.total).toBe(all.length);
    expect(page1.totalPages).toBe(Math.ceil(all.length / 12));
    const page2 = getPromptsByPage(all, 2);
    expect(page2.items.length).toBeGreaterThanOrEqual(0);
    expect(page2.items[0]?.id).not.toBe(page1.items[0]?.id);
  });
});
