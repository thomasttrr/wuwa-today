import type { Metadata } from "next";
import LostPage from "@/components/LostPage";
import "./lost.css";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return <LostPage title="Page not found" sub="That link is gone or never existed. Pick a page below." />;
}
