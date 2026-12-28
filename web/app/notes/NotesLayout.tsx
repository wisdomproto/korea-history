"use client";

import { createContext, Suspense, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { eventById } from "@/lib/atlas-navigation";
import { useAccount } from "@/components/AuthProvider";
import NotesSidebar, { type NoteItem } from "./NotesSidebar";
import styles from "./reader.module.css";

interface Props {
  notes: NoteItem[];
  grouped: Record<string, NoteItem[]>;
  children: React.ReactNode;
}

export const Contents = createContext({notes:[] as NoteItem[], open:false, toggle:()=>{}, noteHref:undefined as ((id:string,view:string)=>string)|undefined});
export const useContents = () => useContext(Contents);
const pinnedKey = "gcnote.reader.pinned";
const recentKey = "gcnote.reader.recent";
const wide = "(min-width: 1200px)";
type Visit = { id: string; search: string };

// Keep a per-tab reading history. Modal parameters and other temporary layers
// should never reopen a quiz when switching notes.
function TrackVisit({id, onChange}:{id:string; onChange:(v:Visit[])=>void}) {
  const params = useSearchParams();
  useEffect(()=>{
    const clean = new URLSearchParams();
    for (const key of ["view","event","topic","king","card","filter","atlasSource","atlasTab","atlasYear"]) {
      const value = params.get(key);
      if (value) clean.set(key,value);
    }
    try {
      const history:Visit[] = JSON.parse(sessionStorage.getItem(recentKey) || "[]");
      const list = [{id, search:clean.size ? "?" + clean : ""}, ...history.filter(v=>v.id!==id)].slice(0,12);
      sessionStorage.setItem(recentKey,JSON.stringify(list));
      onChange(list);
    } catch { /* Reading works with storage disabled. */ }
  },[id,params,onChange]);
  return null;
}

export default function NotesLayout(props: Props) {
  const pathname = usePathname();
  const { preview, user, membership } = useAccount();
  // Next can keep this layout mounted through logout or trial expiry.
  if (!preview && !(user && membership?.is_premium)) return props.children;
  if (pathname === "/notes/atlas") {
    return (
      <Suspense fallback={<p role="status">역사 지도를 불러오는 중입니다…</p>}>
        <AtlasReader {...props}/>
      </Suspense>
    );
  }
  const active = props.notes.find(n=>pathname==="/notes/"+n.id);
  return active ? <Reader {...props} active={active}/> : props.children;
}

function AtlasReader(props: Props) {
  const params = useSearchParams();
  const id = params.get("note") ?? eventById(params.get("event"))?.notes[0];
  const active = props.notes.find(n=>n.id===id) ?? props.notes[0];
  return <Reader {...props} active={active} atlas/>;
}

function Reader({ notes, grouped, children, active, atlas }: Props & { active:NoteItem; atlas?:boolean }) {
  const pathname = usePathname();
  const [pinned,setPinned] = useState(false);
  const [overlay,setOverlay] = useState(false);
  const [recent,setRecent] = useState<Visit[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const positions = useRef(new Map<string, { search:string; y:number }>());
  const goingTo = useRef<string | null>(null);
  const [desktop,setDesktop] = useState(false);
  useEffect(()=>{
    const query = window.matchMedia(wide);
    const sync = ()=>{ setDesktop(query.matches); setOverlay(false); };
    sync();
    query.addEventListener("change",sync);
    try { setPinned(localStorage.getItem(pinnedKey)==="1"); } catch {}
    return ()=>query.removeEventListener("change",sync);
  },[]);
  useEffect(()=>{
    setOverlay(false);
    const id=goingTo.current;
    if(!id || pathname!=="/notes/"+id) return;
    goingTo.current=null;
    const saved=positions.current.get(id);
    const y=saved?.search===window.location.search ? saved.y : 0;
    const frame=window.requestAnimationFrame(()=>window.scrollTo({top:y,behavior:"instant"}));
    return ()=>window.cancelAnimationFrame(frame);
  },[pathname,active.id]);
  useEffect(()=>{
    const el = dialog.current;
    if (!el || !overlay || desktop) return;
    el.showModal();
    return ()=>el.close();
  },[overlay,desktop]);
  const open = desktop ? pinned : overlay;
  function toggle() {
    if (!desktop) return setOverlay(!overlay);
    setPinned(!pinned);
    try { localStorage.setItem(pinnedKey,pinned?"0":"1"); } catch {}
  }
  const destinations = new Map(recent.map(v=>[v.id, v.search]));
  const panel = open && <NotesSidebar notes={notes} grouped={grouped} active={active} recent={destinations} atlas={atlas}
    close={toggle} navigate={id=>{
      setOverlay(false);
      if(atlas || !id || id===active.id) return;
      positions.current.set(active.id,{search:recent.find(v=>v.id===active.id)?.search??"",y:window.scrollY});
      goingTo.current=id;
    }} pinned={desktop}/>;
  return <Contents.Provider value={{notes,open,toggle,noteHref:undefined}}>
    <Suspense fallback={null}><TrackVisit id={active.id} onChange={setRecent}/></Suspense>
    <div className={[desktop && pinned ? styles.spread : "",atlas ? styles.atlasReader : ""].join(" ")}>
      {desktop ? pinned && <aside className={styles.aside}>{panel}</aside> :
        <dialog aria-label="노트 목록" ref={dialog} className={styles.dialog} onCancel={()=>setOverlay(false)}
          onClick={e=>{if (e.target===e.currentTarget) setOverlay(false);}}>{panel}</dialog>}
      <div className={styles.page}>{children}</div>
    </div>
  </Contents.Provider>;
}
