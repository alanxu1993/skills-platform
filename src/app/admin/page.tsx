import type { Metadata } from "next";
import { AdminDashboard } from "./admin-dashboard";

export const metadata: Metadata = {
  title: "后台管理 - Skills Platform",
  description: "管理技能库与提示词库内容",
};

export default function AdminPage() {
  return <AdminDashboard />;
}
