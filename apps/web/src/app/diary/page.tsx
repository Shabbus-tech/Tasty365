import type { Metadata } from "next";
import { DiaryClient } from "@/components/diary/diary-client";

export const metadata: Metadata = { title: "Food diary", robots: { index: false } };

export default function DiaryPage() {
  return <DiaryClient />;
}
