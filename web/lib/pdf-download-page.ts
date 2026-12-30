// Standalone response: never expose order fragments to site analytics, ads or the router.
import { randomBytes } from "node:crypto";

const delivery = "https://gcnote-delivery-production.up.railway.app";
const books = [
  ["summary", "한국사 요약노트", 284, "summary"],
  ["review", "초압축 암기노트", 33, "cram"],
] as const;

const privacyHeaders = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
};

// A fragment never reaches the GET handler. No catalog or controls in this response.
export function linkRequired() {
  const nonce = randomBytes(18).toString("base64");
  const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>기출노트 · 개인 링크 확인</title>
<script nonce="${nonce}">
  (() => {
    const key = location.hash.slice(1);
    const path = location.pathname;
    if (location.hash || location.search) history.replaceState(null, "", path);
    if (!/^[A-Za-z0-9_-]{43}$/.test(key)) return;
    document.addEventListener("DOMContentLoaded", async () => {
      const content = document.getElementById("content");
      const status = document.getElementById("status");
      status.textContent = "개인 링크를 확인하고 있어요.";
      try {
        const res = await fetch(path, {
          method: "POST", body: key, cache: "no-store", credentials: "omit", redirect: "error",
        });
        if (res.status === 403) {
          status.textContent = "사용할 수 없는 링크예요. 메일의 링크와 다운로드 기한을 확인해 주세요.";
          return;
        }
        if (!res.ok || res.headers.get("X-Download-Access") !== "verified") throw new Error();
        const view = await res.text();
        document.title = "내 PDF 내려받기 · 기출노트";
        content.innerHTML = view;
        for (const form of document.forms) {
          form.addEventListener("formdata", e => e.formData.set("token", key));
          form.querySelector("button").disabled = false;
        }
        window.addEventListener("pagehide", () => content.replaceChildren(), {once:true});
        window.addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
      } catch {
        status.textContent = "지금은 확인할 수 없어요. 잠시 후 메일의 링크를 다시 열어 주세요.";
      }
    }, {once:true});
  })();
</script>
<link rel="icon" href="/favicon-32.png">
<style>
*{box-sizing:border-box}body{margin:0;background:#f4f7fc;color:#101e40;font:16px/1.55 system-ui,"Malgun Gothic",sans-serif;word-break:keep-all}
main{width:min(100% - 36px,660px);margin:clamp(26px,7vh,76px) auto 32px}
.logo{display:block;width:126px;height:auto;margin:0 0 42px -4px}
.label{color:#164ada;font-size:14px;font-weight:750}h1,h2{letter-spacing:-.05em;line-height:1.3}
h1{font-size:clamp(28px,5vw,38px);margin:7px 0 12px}p,small,footer{color:#53647d}
p{margin:0 0 26px}h2{font-size:20px;margin:0 0 5px}small,footer{font-size:14px}
.warning{padding:18px 20px;margin-bottom:20px;border:1px solid #f6c5c1;border-radius:16px;background:#fff5f4}
.warning h2{display:flex;align-items:center;gap:8px;color:#ae211e;font-size:18px;margin-bottom:8px;text-wrap:balance}
.warning svg{flex:none}.warning p{font-size:15px;color:#573837;margin:0;line-height:1.65;letter-spacing:-.02em}
.warning strong{color:#991d1b}
form{display:flex;align-items:center;gap:20px;padding:22px 24px;background:white;border:1px solid #dce5f5;border-radius:18px;margin:14px 0;box-shadow:0 4px 16px #10337306}
.cover{display:block;width:76px;height:auto;border-radius:3px;box-shadow:0 4px 11px #152a5924}
button{display:inline-flex;align-items:center;justify-content:center;gap:6px;font:inherit;font-weight:700;cursor:pointer;border:none;background:#194fe4;color:white;padding:12px 18px;margin-left:auto;border-radius:12px}
button:hover:enabled{background:#1238af}button:disabled{background:#e7edf6;color:#596a83;cursor:default}
footer{margin-top:26px;border-top:1px solid #d8e2ef;padding-top:18px}
@media(max-width:535px){form{display:grid;grid-template-columns:72px 1fr;gap:12px 16px;padding:18px}.cover{grid-row:span 2;width:72px}button{margin:0;width:100%;padding:10px 6px;font-size:15px}h2{font-size:18px}.logo{margin-bottom:32px}}
@media(max-width:535px){.warning{padding:15px;margin-bottom:16px}.warning h2{font-size:16px}.warning p{font-size:14px}}
</style>
</head>
<body><main>
<img class="logo" src="/brand/wordmark.svg" alt="기출노트" width="126" height="35">
<div id="content" aria-live="polite">
<h1 id="status">메일의 개인 링크로 열어 주세요</h1>
<p>주소만 입력하면 이용할 수 없어요. 기출노트에서 받은 메일의 버튼을 눌러 주세요.</p>
<noscript>자바스크립트를 켜고 메일의 링크를 다시 열어 주세요.</noscript>
</div>
</main></body></html>`;
  return new Response(html, {
    status: 403,
    headers: {
      ...privacyHeaders,
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": `default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; connect-src 'self'; form-action ${delivery}; frame-ancestors 'none'; base-uri 'none'`,
    },
  });
}

export async function verifiedDownload(request: Request, kind: "download" | "trial") {
  const deny = (status: number) => new Response(null, { status, headers: privacyHeaders });
  if ((request.headers.has("content-length") && request.headers.get("content-length") !== "43") ||
      request.headers.get("content-type")?.split(";")[0] !== "text/plain") return deny(403);
  const token = await request.text();
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return deny(403);
  try {
    const access = await fetch(`${delivery}/${kind}`, {
      method: "POST", body: new URLSearchParams({ token }), redirect: "error",
      cache: "no-store", signal: AbortSignal.timeout(24000),
    });
    if (access.status !== 204) return deny(access.status === 403 ? 403 : 503);
  } catch {
    return deny(503);
  }
  const prefix = kind === "trial" ? "/trial" : "";
  // Native form downloads stream from the issuing service without a Vercel file-size limit.
  const forms = books.map(([slug, title, pages, cover]) => `
    <form method="post" action="${delivery}${prefix}/files/${slug}" autocomplete="off">
      <img class="cover" src="/brand/history-${cover}.png" alt="" width="76" height="108">
      <div><h2>${title}</h2><small>PDF · ${pages}쪽</small></div>
      <button disabled aria-label="${title} 다운로드"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>다운로드</button>
    </form>`).join("");
  const view = `<div class="label">한능검 심화 · PDF 2권 세트${kind === "trial" ? " · 운영자 테스트" : ""}</div>
<h1>내 PDF 내려받기</h1>
<p id="notice">두 권을 각각 내려받아 기기에 저장해 주세요.</p>
<section class="warning" aria-labelledby="usage-title">
  <h2 id="usage-title">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 2 3.5 5.5V11c0 5 3.5 8.5 8.5 11 5-2.5 8.5-6 8.5-11V5.5Z M12 7v5m0 4h.01"/>
    </svg>PDF·링크 무단 공유 및 재판매 금지
  </h2>
  <p>모든 페이지에 <strong>주문별 고유 워터마크</strong>가 숨겨져 있습니다.
  PDF가 유출되면 이 표시로 원래 주문을 확인할 수 있습니다.</p>
</section>
${forms}
<footer>본인 학습을 위한 인쇄와 필기는 가능합니다.<br>
${kind === "trial" ? "테스트 링크는 발급 후 24시간 동안 유효합니다." : "다운로드 기한은 발송 메일에서 확인해 주세요."}</footer>
`;
  return new Response(view, {
    headers: { ...privacyHeaders, "Content-Type": "text/html; charset=utf-8", "X-Download-Access": "verified" },
  });
}
