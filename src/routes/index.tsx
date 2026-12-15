import { createFileRoute, redirect } from "@tanstack/react-router";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "La dernière mise — Casino et ville à revenus passifs" },
    { name: "description", content: "Joue au casino, collectionne les voitures et construis ta ville avec des revenus passifs en crédits virtuels." },
    { property: "og:title", content: "La dernière mise — Casino et ville à revenus passifs" },
    { property: "og:description", content: "Jeux de casino, collection de voitures et ta propre ville qui produit des crédits même hors ligne." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  beforeLoad: () => { throw redirect({ href: "/casino/index.html" }); },
});
