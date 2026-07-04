import type { Metadata } from "next";
import AdminPanelClient from "./AdminPanelClient";
import "./admin-panel.css";

export const metadata: Metadata = {
  title: "Panel Admin | Refugio Primitivo",
  description: "Panel admin RCON para Refugio Primitivo.",
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  return <AdminPanelClient />;
}
