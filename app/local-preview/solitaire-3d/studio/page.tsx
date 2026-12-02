// DEV-ONLY PREVIEW — returns 404 in production builds.
// http://localhost:3000/local-preview/solitaire-3d/studio
// Recording: ?record=1&shot=<id|reel>[&tod=day|golden|night][&q=low]
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Studio from "./Studio";

export const metadata: Metadata = {
  title: "Solitaire Pallazzo · Ad Studio (local preview)",
  robots: { index: false, follow: false },
};

export default function StudioPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Studio />;
}
