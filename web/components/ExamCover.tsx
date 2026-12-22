import Link from "next/link";
import { NotebookBuddy, HomeIcon, type BuddyTheme } from "./HomeIcons";
import ExamArt from "./ExamArt";

function CertificateArt() {
  return <svg aria-hidden="true" viewBox="0 0 240 216" fill="none" strokeLinejoin="round">
    <circle cx="126" cy="109" r="95" fill="#fff" opacity=".48"/>
    <path fill="#ffc343" d="m26 76 5 13 14 5-14 4-5 14-4-14-14-4 14-5zm169-59 4 10 11 4-11 4-4 11-4-11-11-4 11-4z"/>
    <g transform="rotate(9 126 104)">
      <rect x="59" y="32" width="133" height="164" rx="13" fill="#228d91"/>
      <rect x="57" y="25" width="133" height="164" rx="13" fill="white" stroke="#46beb2" strokeWidth="6"/>
      <rect x="69" y="37" width="109" height="140" rx="6" stroke="#a2e8db" strokeWidth="3"/>
      <path d="M98 60h52" stroke="#14867d" strokeWidth="9" strokeLinecap="round"/>
      <path d="M86 86h74m-74 17h74m-74 17h41m-41 34h20" stroke="#b9d7dc" strokeWidth="6" strokeLinecap="round"/>
      <path d="m142 158-5 44 20-11 17 12-4-46" fill="#fa8172"/>
      <circle cx="156" cy="146" r="31" fill="#ffa928"/>
      <circle cx="156" cy="146" r="24" fill="#ffdb5f" stroke="#fff2ba" strokeWidth="3"/>
      <path d="m156 129 5 11 12 1-9 9 2 12-10-6-11 6 2-12-9-9 13-1Z" fill="#fff"/>
    </g>
  </svg>;
}

type CoverProps = {
  theme: BuddyTheme;
  title: string;
  tag: string;
  description?: string;
  actions?: {label:string;href:string;icon:Parameters<typeof HomeIcon>[0]["name"]}[];
  compact?: boolean;
  children?: React.ReactNode;
};

export default function ExamCover({theme,title,tag,description,actions,compact,children}:CoverProps) {
  return <header className={compact ? "exam-cover compact" : "exam-cover"}>
    <div className="exam-copy">
      <div className="exam-tag">{tag}</div>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
      {children}
      {!!actions?.length && <div className="exam-actions">
        {actions.map(({label,href,icon})=><Link key={href} href={href}><HomeIcon name={icon}/>{label}</Link>)}
      </div>}
    </div>
    <div className="exam-picture">
      {!compact && (theme === "cert" ? <CertificateArt/> : <ExamArt history={theme === "history"}/>)}
      <NotebookBuddy theme={theme}/>
    </div>
  </header>;
}
