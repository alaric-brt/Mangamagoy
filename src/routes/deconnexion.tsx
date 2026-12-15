import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthShell } from "@/components/AuthShell";

// Single sign-out path, shared by the static casino pages and the account page.
export const Route = createFileRoute("/deconnexion")({
  ssr: false,
  head: () => ({ meta: [{ title: "Déconnexion — La dernière mise" }, { name: "robots", content: "noindex" }] }),
  component: SignOut,
});

function SignOut() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  useEffect(() => {
    (async () => {
      await queryClient.cancelQueries();
      queryClient.clear();
      await supabase.auth.signOut();
      navigate({ to: "/auth", replace: true });
    })();
  }, [navigate, queryClient]);
  return <AuthShell title="Déconnexion"><p className="text-muted-foreground">Déconnexion en cours…</p></AuthShell>;
}
