import { redirect } from "next/navigation";

export default function AdminLoginRedirectPage() {
  redirect("/login?next=%2Fadmin%2Fdashboard");
}
