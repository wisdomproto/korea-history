import Link from "next/link";
import { HomeIcon } from "./HomeIcons";

export default function OtherExamsSection() {
  const categories = [
    {label:"한능검",href:"/한능검",icon:"map"},
    {label:"9급 공무원",href:"/9급-공무원",icon:"book"},
    {label:"자격증",href:"/certificates",icon:"quiz"},
  ] as const;
  return <section id="other-exams" className="exam-landing mt-8">
    <h2>다른 시험 둘러보기</h2>
    <div className="mt-4 grid gap-3 sm:grid-cols-3">{categories.map(item=><Link key={item.href} href={item.href} className="exam-sheet">
      <span className="exam-sticker"><HomeIcon name={item.icon}/></span><strong>{item.label}</strong><span className="ml-auto" aria-hidden>›</span>
    </Link>)}</div>
  </section>;
}
