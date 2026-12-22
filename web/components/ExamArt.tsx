// Matching, scalable illustrations for the exam covers.
export default function ExamArt({history=false}:{history?:boolean}) {
  const dark = history ? "#23549a" : "#5740ad";
  return <svg viewBox="0 0 240 216" aria-hidden="true" fill="none">
    <circle cx="149" cy="89" r="76" fill="white" opacity=".42" />
    <circle cx={history ? 159 : 79} cy="47" r="19" fill={history ? "#ffad65" : "#ffbd64"}/>
    <path d="M30 73q5-10 17-7 6-22 28-12 7 3 8 12 13-4 19 7zM174 95q3-8 15-6 10-26 30-5 16-3 20 11z" fill="white"/>
    <path d="M13 170Q39 123 65 119T122 143Q180 89 202 112T252 135V208H13Z" fill={history?"#a4daf4":"#c7bcfc"}/>
    <path d="M0 193Q25 141 62 147T139 162Q213 108 252 158V210H0Z" fill={history?"#74bbdf":"#a396ec"}/>
    {history ? <g>
      <path fill="#fff7de" d="M63 139h133l16 56H48z"/>
      <path fill="#dbad87" d="M63 139h133l2 10H60z"/>
      <path d="M49 194h160M53 181h154M56 169h148M59 157h140M74 181v13m-6-37v12m20 0v12m71-24v12m22 0v12m-10 0v13" stroke="#e5caa8" strokeWidth="2"/>
      <path d="M109 196v-19a20 20 0 0 1 40 0v19" fill={dark}/>
      <path d="M117 196v-17a12 12 0 0 1 24 0v17" fill="#88c4ef"/>
      <g>
        <path fill="#d04c3d" d="M66 107h126v34H66z"/>
        <path fill="#198b89" d="M57 108h144v13H57z"/>
        {[69,94,119,144,169].map(x=><g key={x}>
          <path fill="#ffbc6c" d={`M${x} 115h19v3h-19z`}/>
          <rect x={x+2} y="124" width="16" height="14" fill="#882f45"/>
          <path stroke="#ff9e6c" strokeWidth="2" d={`M${x+7} 124v14m6 0v-14`}/>
        </g>)}
        <path d="M57 141h144" stroke={dark} strokeWidth="5"/>
        <path d="M41 97Q87 99 97 75H161Q171 99 217 97L201 111H57Z" fill="#366ab3"/>
        <path d="M40 96Q73 108 129 105T218 96L201 111H57Z" fill="#173b77"/>
        <path d="M95 75h68" stroke="#173b77" strokeWidth="6" strokeLinecap="round"/>
        <path d="M48 98Q129 114 210 98" stroke="#78b3ec" strokeWidth="2"/>
      </g>
      <path fill="#c64539" d="M82 71h94v19H82z"/>
      <path fill="#198b89" d="M76 67h106v10H76z"/>
      <path d="M91 80h76M84 74h90" stroke="#ffcc80" strokeWidth="2" strokeDasharray="10 5"/>
      <path d="M56 56Q92 62 103 37h52q11 25 47 19l-18 15H74Z" fill="#376ab5"/>
      <path d="M55 55q74 17 148 0l-19 16H74Z" fill="#193d79"/>
      <path d="M100 37h58" stroke="#193d79" strokeWidth="5" strokeLinecap="round"/>
      <path d="M67 58q62 14 124 0" stroke="#8bc4fd" strokeWidth="2"/>
      <rect x="113" y="108" width="32" height="13" rx="2" fill="#192e5a" stroke="#ffd175" strokeWidth="2"/>
      <path d="M120 114h18" stroke="#ffd175" strokeWidth="4" strokeDasharray="4 3"/>
    </g> : <g>
      <path fill="#7261c5" d="M45 114h163v75H45z"/>
      <path stroke="#fff" strokeWidth="4" d="M42 114h169"/>
      <path fill="#6554bf" d="M83 94a43 43 0 0 1 86 0"/>
      <path fill="#9084ee" d="M83 94a43 43 0 0 1 43-43v43"/>
      <path d="M98 91q0-28 28-40 27 12 27 40M126 51v40" stroke="#c6c4ff" strokeWidth="3"/>
      <path d="M126 52V25" stroke={dark} strokeWidth="3"/>
      <path d="M127 24q12-8 24 0v15q-14-7-24 0z" fill="#ff716e"/>
      <rect x="76" y="87" width="100" height="13" rx="2" fill="#fff"/>
      <path fill="#fdfaff" d="M35 113l91-38 91 38v7H35z"/>
      <path fill="#a398f0" d="M58 110l68-26 68 26z"/>
      <circle cx="126" cy="100" r="7" fill="#ffe39a"/>
      {[47,76,105,134,163,192].map(x=><g key={x}>
        <path fill="#fff" d={`M${x} 120h12v65h-12z`}/>
        <path stroke="#dfdafa" strokeWidth="4" d={`M${x+10} 120v65`}/>
        <path stroke="#eeeaff" strokeWidth="6" d={`M${x-3} 125h18m-18 57h18`}/>
      </g>)}
      <path stroke="#fff" strokeWidth="7" d="M39 188h174M32 196h188"/>
    </g>}
    {[31,213,53,194].map((x,i)=><g key={x} transform={`translate(${x} 198) scale(${i<2?1:.7})`}>
      <ellipse cy="-32" rx="15" ry="31" fill={i<2?"#22aa9e":"#54d7ae"}/>
      <path d="M0 0v-43M0-20l8-9M0-28l-7-8" stroke="#166e80" strokeWidth="2.5" strokeLinecap="round"/>
    </g>)}
    <path d="M7 200h227" stroke={dark} strokeWidth="4" strokeLinecap="round"/>
    <path d="M27 207h49m99 0h35" stroke={dark} opacity=".35" strokeWidth="3" strokeLinecap="round"/>
    <path d="M52 25v14m-7-7h14m138 6v10m-5-5h10" stroke="white" strokeWidth="4" strokeLinecap="round"/>
  </svg>;
}
