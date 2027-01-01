import Link from "next/link";

interface BreadCrumbItem {
  label: string;
  href?: string;
}

export default function BreadCrumb({ items }: { items: BreadCrumbItem[] }) {
  return (
    <nav aria-label="현재 위치" className="mb-4 text-xs text-[var(--gc-subtle)]">
      <ol className="flex flex-wrap items-center gap-1">
        <li>
          <Link href="/" className="hover:text-[var(--gc-amber)] transition-colors">
            홈
          </Link>
        </li>
        {items.filter((item, i)=>i!==0 || item.href!=="/").map((item, i) => (
          <li key={i} className="flex items-center gap-1">
            <svg className="h-3 w-3 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
            {item.href ? (
              <Link href={item.href} className="hover:text-[var(--gc-amber)] transition-colors">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-[var(--gc-ink)] font-medium">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
