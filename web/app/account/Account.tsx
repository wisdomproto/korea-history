"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccount } from "@/components/AuthProvider";
import { accountProvider, expiryReminder, membershipDate, membershipKind } from "@/lib/membership";
import { HomeIcon, NotebookBuddy } from "@/components/HomeIcons";
import { supabase } from "@/lib/supabase";
import styles from "./account.module.css";
import InviteCard from "./InviteCard";
import StorePassCard from "./StorePassCard";
import Inbox from "./Inbox";
import { RecordHeader, recordStyles } from "@/components/StudyRecordUI";
import { syncServerSession } from "@/lib/session-sync";

const sourceLabels = { trial: "최초 가입 무료체험", referral: "친구 초대", purchase: "스마트스토어 구매", adjustment: "이용권 조정" };
const membershipLabels = { inactive: "이용권이 없어요", trial: "무료체험", referral: "친구 초대 이용권", paid: "유료 프리미엄 이용권", adjusted: "관리자 지급 이용권" };

export default function Account({continueHref}:{continueHref?:string}) {
  const { user, membership, transactions, loading, error, preview } = useAccount();
  const [signOutError, setSignOutError] = useState(false);
  const [registration, setRegistration] = useState(false);
  const [destination,setDestination]=useState("/account");
  useEffect(() => {
    const update=()=>{setRegistration(location.hash === "#redeem");setDestination(location.pathname+location.search+location.hash);};
    update();window.addEventListener("hashchange",update);window.addEventListener("popstate",update);
    return ()=>{window.removeEventListener("hashchange",update);window.removeEventListener("popstate",update)};
  }, []);
  async function signOut() {
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) setSignOutError(true);
    else {
      await syncServerSession(null);
      window.location.replace("/");
    }
  }
  if (loading) return <div className={`${styles.surface} ${styles.dashboard}`}><RecordHeader eyebrow="기출노트" title="내 계정"/><section className={`${styles.card} ${styles.loading}`} role="status">이용권 확인 중…</section></div>;
  if (!user) return <div className={`${styles.surface} ${styles.dashboard} ${styles.guest}`}><RecordHeader eyebrow="기출노트 계정" title={registration ? "이용권 등록" : "내 계정"} subtitle={registration ? "구매한 이용권은 로그인한 계정에 등록됩니다." : "로그인하면 이용권과 계정 정보를 확인할 수 있어요."}/>
    <section className={`${styles.card} ${styles.guestCard}`}><span className={styles.profileIcon}><HomeIcon name="person"/></span><h2>로그인이 필요해요</h2><p>카카오, Google 또는 이메일로 시작할 수 있어요.</p><Link href={"/login?next="+encodeURIComponent(destination)} className={styles.action}>로그인 · 회원가입</Link></section>
  </div>;
  const provider = accountProvider(user.app_metadata.provider);
  const name = [user.user_metadata.full_name, user.user_metadata.name, user.user_metadata.nickname]
    .find((value): value is string => typeof value === "string" && Boolean(value.trim()));
  const kind = membershipKind(membership, transactions);
  const reminder = expiryReminder(membership);
  const active = !!membership?.is_premium;
  return <div className={`${styles.surface} ${styles.dashboard}`}>
    <RecordHeader eyebrow="기출노트 계정" title="내 계정" subtitle="이용권 상태와 학습 기능을 한곳에서 관리하세요.">
      <button onClick={() => void signOut()} className={recordStyles.secondary}>로그아웃</button>
    </RecordHeader>
    {signOutError && <p role="alert" className={styles.error}>로그아웃에 실패했어요. 다시 시도해 주세요.</p>}
    <div className={styles.accountTop}>
      <section className={`${styles.card} ${styles.membership}`} aria-label="통합 이용권 상태">
        <div className={styles.membershipCopy}>
          <div className={styles.membershipLabel}><span>통합 이용권</span>{!error&&<span className={active?styles.activeBadge:styles.inactiveBadge}>{active?"이용 중":"일반 회원"}</span>}</div>
          {error ? <p role="alert" className={styles.error}>이용권 정보를 불러오지 못했어요. 잠시 후 새로고침해 주세요.</p> : <>
            <h2>{preview && kind === "trial" ? "1월 1일부터 무료체험" : membershipLabels[kind]}</h2>
            {active && <div className={`${styles.days} ${reminder?styles.expiring:""}`}>{membership?.remaining_days}<small>일 남음</small></div>}
            <p>{membership?.premium_until ? `${membershipDate(membership.premium_until)}${active ? "까지" : " 만료"}` : "요약노트 · 빈칸 도전 · 오답노트를 이용해 보세요."}</p>
            <p className={styles.coverage}>한능검 · 공무원 · 자격증 전 과목</p>
          </>}
          <div className={styles.membershipActions}>{active&&<Link href={continueHref??"/"} className={styles.action}>{continueHref?"이어서 공부하기":"시험 선택"} →</Link>}<a href="#redeem" className={active?styles.secondary:styles.action}>{active?"이용권 연장":"이용권 등록"}</a></div>
        </div>
        <div className={styles.memberArt}><NotebookBuddy compact/></div>
      </section>
      <section className={`${styles.card} ${styles.profileCard}`} aria-label="로그인 계정">
        <div className={styles.profileIcon}><HomeIcon name="person"/></div>
        <div className={styles.profileText}><h2>{name || `${provider} 계정`}</h2><span className={styles.activeBadge}>로그인 중</span><p>{name ? `${provider} 로그인` : provider}{user.email && <> · {user.email}</>}</p><p>{membershipDate(user.created_at,false)} 가입</p></div>
      </section>
    </div>
    <nav className={styles.accountNav} aria-label="계정 메뉴">
      {[['#redeem','이용권 등록'],['#history','이용권 내역'],['#invite','친구 초대'],['#inbox',`받은 메시지`]].map(([href,label])=><a key={href} href={href}>{label}</a>)}
    </nav>
    <div className={styles.accountColumns}>
      <div className={styles.accountMain}>
        <StorePassCard key={user.id} continueHref={continueHref}/>
        <section id="history" className={`${styles.card} ${styles.section} scroll-mt-36`}>
          <h2>이용권 내역</h2>
          {transactions.length ? <ul className={styles.transactions}>{transactions.map(item =>
            <li key={item.id}><div><p>{item.source === "adjustment" && item.purchase_months ? "스마트스토어 구매 취소" : sourceLabels[item.source]}</p><small>{membershipDate(item.created_at)}</small></div><strong>{item.purchase_months ? `${item.source === "adjustment" ? "−" : "+"}${item.purchase_months}개월` : item.source === "trial" || item.source === "referral" ? "+7일" : `${membershipDate(item.premium_until)}까지`}</strong></li>)}</ul> : <p className={styles.muted}>{error ? "이용권 내역을 확인할 수 없어요." : "아직 지급된 이용권 내역이 없어요."}</p>}
        </section>
        <section className={`${styles.card} ${styles.section}`}><h2>학습 바로가기</h2><div className={styles.learningLinks}>
          {[{title:"한능검",href:"/한능검",icon:"map"},{title:"9급 공무원",href:"/9급-공무원",icon:"book"},{title:"자격증",href:"/certificates",icon:"quiz"}].map(item=><Link key={item.href} href={item.href}><HomeIcon name={item.icon as "map"|"book"|"quiz"}/><strong>{item.title}</strong><span aria-hidden>›</span></Link>)}
        </div></section>
      </div>
      <aside className={styles.accountSide}><InviteCard/><Inbox key={user.id} userId={user.id}/></aside>
    </div>
  </div>;
}
