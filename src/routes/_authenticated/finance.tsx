import { createFileRoute, redirect } from "@tanstack/react-router";

// Retired destination: old bookmarks must not expose the removed service.
export const Route = createFileRoute("/_authenticated/finance")({
  beforeLoad: () => { throw redirect({ to: "/dashboard", statusCode: 301, replace: true }); },
});
