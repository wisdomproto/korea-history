"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAccount } from "@/components/AuthProvider";
import styles from "./account.module.css";

export default function InviteCard() {
  const { invite } = useAccount();
  const [origin, setOrigin] = useState("");
  const [message, setMessage] = useState("");
  const [canShare, setCanShare] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const link = invite && origin ? origin + "/invite/" + invite.code : "";

  useEffect(() => {
    setOrigin(window.location.origin);
    setCanShare(typeof navigator.share === "function");
    setUnavailable(new URLSearchParams(location.search).get("invite") === "unavailable");
    if (location.hash === "#invite") document.getElementById("invite")?.scrollIntoView();
    window.dispatchEvent(new Event("gcnote:refresh-account"));
  }, []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setMessage("초대 링크를 복사했어요. 친구에게 보내 주세요.");
    } catch {
      input.current?.select();
      setMessage("선택한 초대 링크를 직접 복사해 주세요.");
    }
  }
  async function share() {
    try {
      await navigator.share({ title: "기출노트 친구 초대", text: "기출노트에서 같이 공부해요! 처음 가입하면 통합 이용권 7일이 무료예요.", url: link });
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) await copy();
    }
  }
  return <section id="invite" className={`${styles.card} scroll-mt-24 p-5 sm:p-7`}>
    <div className="flex items-center gap-2">
      <h2 className="text-xl font-extrabold">친구 초대</h2>
      <span className="rounded-full bg-[#eaf1ff] px-2.5 py-1 text-xs font-extrabold text-[#245ae5]">한 명당 +7일</span>
    </div>
    {unavailable && <p role="status" className="mt-3 text-sm text-amber-800">로그인했어요. 기존 회원이거나 초대 요청이 만료되어 초대를 연결하지 못했어요.</p>}
    {invite ? <>
      {invite.solved !== null && <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
        <strong>{invite.solved === 10 ? "초대 미션 완료! 초대한 친구에게 7일을 지급했어요." : `받은 초대 · ${invite.solved}/10문제 완료`}</strong>
        {invite.solved < 10 && <>
          <progress className="mt-2 block h-2 w-full accent-emerald-600" aria-label="초대 미션 진행률" value={invite.solved} max="10" />
          <p className="mt-2">서로 다른 기출문제 {10-invite.solved}개를 더 채점하면 초대한 친구가 7일을 받아요.</p>
          <Link href="/exam" className="mt-2 inline-block font-bold underline">기출문제 풀러 가기 →</Link>
        </>}
      </div>}
      <p className="mt-3 text-sm leading-relaxed text-[var(--gc-subtle)]">친구가 내 링크로 처음 가입하고 서로 다른 기출문제 10개를 채점하면 내 통합 이용권이 7일 연장돼요. 친구는 가입 즉시 7일을 받아요.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <input readOnly ref={input} aria-label="내 초대 링크" value={link} onFocus={e => e.target.select()}
          className="min-w-0 basis-full rounded-xl border border-[#dee6f4] bg-[#f7f9fd] px-3 py-3 text-sm text-[#415673] sm:flex-1" />
        <button type="button" disabled={!link} onClick={copy} className="flex-1 rounded-xl bg-[#245ae5] px-4 py-3 text-sm font-bold text-white sm:flex-none">초대 링크 복사</button>
        {canShare && <button type="button" onClick={share} className="flex-1 rounded-xl bg-[#ebf2ff] px-4 py-3 text-sm font-bold text-[#245ae5] sm:flex-none">공유하기</button>}
      </div>
      {message && <p role="status" className="mt-2 text-sm text-[#245ae5]">{message}</p>}
      {origin.startsWith("http://localhost") && <p className="mt-2 text-xs text-[#526585]">로컬 테스트용 링크예요. 배포 후 운영 사이트에서 링크를 복사해 주세요.</p>}
      <dl className="mt-5 grid grid-cols-3 divide-x divide-[#dee6f4] border-t border-[#e1e8f4] pt-4 text-center text-xs text-[#526585]">
        <div><dt>풀이 진행 중</dt><dd className="mt-1 text-lg font-bold text-[#132647]">{invite.pending}명</dd></div>
        <div><dt>초대 성공</dt><dd className="mt-1 text-lg font-bold text-[#132647]">{invite.successes}명</dd></div>
        <div><dt>받은 기간</dt><dd className="mt-1 text-lg font-bold text-[#245ae5]">+{invite.successes * 7}일</dd></div>
      </dl>
    </> : <p role="alert" className="mt-3 text-sm">초대 정보를 불러오지 못했어요. <button className="underline" onClick={() => window.dispatchEvent(new Event("gcnote:refresh-account"))}>다시 시도</button></p>}
  </section>;
}
