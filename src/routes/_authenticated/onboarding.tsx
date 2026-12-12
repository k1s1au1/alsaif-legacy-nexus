import { createFileRoute, redirect } from "@tanstack/react-router";

// Keep old bookmarks valid without showing the retired mandatory profile form.
// The authenticated parent still verifies sign-in before this redirect runs.
export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({ meta: [
      {"title":"استكمال الحساب — السيف"},
      {"name":"description","content":"استكمال بيانات عضويتك في ديوان السيف."},
      {"property":"og:title","content":"استكمال الحساب — السيف"},
      {"property":"og:description","content":"استكمال بيانات عضويتك في ديوان السيف."},
      {"property":"og:type","content":"website"},
      {"name":"twitter:card","content":"summary"}
    ] }),
  ssr: false,
  beforeLoad: () => {
    throw redirect({ to: "/dashboard", replace: true });
  },
  component: () => null,
});
