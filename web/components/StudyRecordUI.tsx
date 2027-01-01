import Link from "next/link";
import { HomeIcon, NotebookBuddy } from "./HomeIcons";
import styles from "./study-record.module.css";

export function RecordHeader({title,subtitle,eyebrow,action,children}:{title:string;subtitle?:string;eyebrow:string;action?:{label:string;href:string};children?:React.ReactNode}) {
  return <header className={styles.header}>
    <div className={styles.copy}>
      <p>{eyebrow}</p><h1>{title}</h1>{subtitle&&<div className={styles.subtitle}>{subtitle}</div>}
      {(action||children)&&<div className={styles.headerActions}>{action&&<Link href={action.href} className={styles.primary}><HomeIcon name="grid"/>{action.label}</Link>}{children}</div>}
    </div>
    <div className={styles.buddy}><NotebookBuddy compact/></div>
  </header>;
}
export function RecordMetrics({items}:{items:{label:string;value:string|number;tone?:"correct"|"wrong"}[]}) {
  return <div className={styles.metrics}>{items.map(item=><article key={item.label} className={styles.metric} data-tone={item.tone}><span>{item.label}</span><strong>{item.value}</strong></article>)}</div>;
}
export function RecordEmpty({title,description,href,label}:{title:string;description?:string;href?:string;label?:string}) {
  return <div className={styles.empty}><div className={styles.emptyIcon}><HomeIcon name="book"/></div><h2>{title}</h2>{description&&<p>{description}</p>}{href&&<Link className={styles.primary} href={href}>{label??"기출 풀기"} ›</Link>}</div>;
}
export {styles as recordStyles};
