import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { FaithCenter } from "@/components/faith/faith-center";

export const Route = createFileRoute("/_authenticated/faith")({
  ssr: false,
  head: () => ({ meta: [{ title: "الصلاة ومصحفي — السيف" }, { name: "description", content: "مواقيت الصلاة ومصحفي من مشروع المصحف الإلكتروني بجامعة الملك سعود." },
      {"property":"og:title","content":"الصلاة ومصحفي — السيف"},
      {"property":"og:description","content":"مواقيت الصلاة ومصحفي من مشروع المصحف الإلكتروني بجامعة الملك سعود."},
      {"property":"og:type","content":"website"},
      {"name":"twitter:card","content":"summary"}
    ] }),
  validateSearch: (search: Record<string, unknown>): { view: "prayer" | "mushaf" } => ({ view: search.view === "prayer" ? "prayer" : "mushaf" }),
  component: FaithPage,
});
function FaithPage() {
  const { view } = Route.useSearch();
  const navigate = Route.useNavigate();
  return <AppShell title="الصلاة ومصحفي" user={{ name: "", role: "", initial: "س" }}><FaithCenter view={view} onViewChange={(value) => { void navigate({ search: { view: value }, replace: true }); }} /></AppShell>;
}
