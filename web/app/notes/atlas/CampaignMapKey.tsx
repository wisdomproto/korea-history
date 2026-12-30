import styles from "./campaign-key.module.css";

export function KoreanWarMapKey({south,north}:{south:string;north:string}){
  return <div className={styles.key} aria-label="전황 지도 범례">
    <span><i className={styles.north}/>{north}</span>
    <span><i className={styles.recovered}/>누적 침입 지역</span>
    <span><i className={styles.south}/>{south}</span>
  </div>;
}

export default function CampaignMapKey({enemy,divided=false}:{
  enemy:"거란"|"몽골"|"삼별초"|"일본"|"청";divided?:boolean;
}){
  const resistance=enemy==="삼별초";
  const joseon=enemy==="일본"||enemy==="청";
  return <div className={styles.key} aria-label="전황 지도 범례">
    <span><i className={resistance?styles.rebels:styles.front}/>{resistance?"삼별초 거점":enemy+"군 전선"}</span>
    <span><i className={styles.visited}/>누적 침입 지역</span>
    {divided?<span><i className={styles.controlled}/>{resistance?"몽골·원 직할지":"몽골 직할지"}</span>:
      <span><i className={joseon?styles.joseon:styles.home}/>{joseon?"조선":"고려"}</span>}
  </div>;
}
