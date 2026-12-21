import type { Metadata } from "next";
import HansandoReader from "./HansandoReader";

export const metadata: Metadata = {
  title: "한산도 대첩 | 한국사 학습 만화",
  description: "만화와 전장 지도로 견내량에서 한산도 앞바다까지 따라가며 한산도 대첩을 배워 보세요.",
};

export default function HansandoPage() {
  return <HansandoReader />;
}
