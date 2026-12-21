import {useId} from "react";
import d from "./diagram.module.css";

// Schematic formations, not ship counts or geographic coordinates.
export default function HansanSketch(){
  const code=useId().replace(/:/g,"");
  const sea="#12638b",enemy="#b03947";
  function ship(x:number,y:number,angle:number,red=false){
    return <g key={x+"-"+y} transform={`translate(${x} ${y}) rotate(${angle})`} stroke={red?enemy:sea} strokeWidth="1.9">
      <path d="M-8 -10 Q0 -25 8 -10 L8 11 Q0 15 -8 11Z" fill={red?"#fbd3be":"#badeea"}/>
      <path d="M-6 -6H6V5H-6Z" fill={red?enemy:sea}/>
      <path d="M0 -11V9M-11 -4H11M-11 4H11"/>
    </g>;
  }
  return <svg viewBox="0 0 680 252" className={d.hansan} role="img" aria-label="견내량에서 일본 함대를 유인해 넓은 바다에서 조선 수군이 양 날개를 펼쳐 포위하는 개념도">
    <defs>{[enemy,sea].map((c,i)=><marker id={code+i} key={i} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
      <path d="M1 1L6 4L1 7" stroke={c} strokeWidth="1.6" fill="none"/></marker>)}</defs>
    <g fill="#e5edd8" stroke="#759074" strokeWidth="2">
      <path d="M6 6H246Q168 34 153 66T61 82L6 99"/>
      <path d="M6 163L73 155Q144 145 152 182T226 246H6"/>
    </g>
    {ship(48,122,85,true)}{ship(86,115,83,true)}{ship(109,134,94,true)}
    {ship(183,110,90)}{ship(211,134,96)}
    <path d="M144 123 Q211 124 282 119" stroke={enemy} strokeWidth="3" fill="none" strokeDasharray="8 5" markerEnd={"url(#"+code+"0)"}/>
    <path d="M322 10V245" stroke="#9aa193" strokeDasharray="5 5"/>
    {[[387,108],[419,132],[443,97],[464,147],[479,118]].map(([x,y])=>ship(x,y,90,true))}
    {[-80,-60,-40,-20,0,20,40,60,80].map(a=>ship(431+179*Math.cos(a*Math.PI/180),125+96*Math.sin(a*Math.PI/180),-90+a))}
    <g stroke={sea} fill="none" strokeWidth="3" markerEnd={"url(#"+code+"1)"}>
      <path d="M535 75Q445 32 372 71"/><path d="M535 171Q445 217 372 176"/>
    </g>
    <g textAnchor="middle" fontSize="22">
      <text x="89" y="48" fill="#254f42">견내량</text>
      <text x="236" y="90" fill={sea}>유인</text>
      <text x="87" y="192" fill={enemy}>일본 수군</text>
      <text x="524" y="132" fill={sea}>협공</text>
      <text x="605" y="39" fill={sea}>조선 수군</text>
      <text x="350" y="241" fill="#254f42">한산도 앞바다</text>
    </g>
  </svg>;
}
