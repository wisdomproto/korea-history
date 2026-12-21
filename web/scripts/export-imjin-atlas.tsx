// node --import tsx scripts/export-imjin-atlas.tsx
import {writeFileSync} from "node:fs";
import {renderToStaticMarkup} from "react-dom/server";
import {AtlasBase} from "../app/notes/atlas/AtlasBase";
import {StrategyCity,StrategyToken} from "../app/notes/atlas/StrategyMapSymbols";
import {studyRegions} from "../lib/study-regions";
import {MAP_HEIGHT,MAP_WIDTH} from "../lib/history-map";

const snapshot=studyRegions(1592)!;
const base=renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={MAP_WIDTH*2} height={MAP_HEIGHT*2} viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}>
  <AtlasBase flat scale={0.26} coast="COAST_PATH" snapshot={snapshot} showBorders/>
</svg>);
const icons={
 city:<StrategyCity x={0} y={0} size={1} capital={false}/>,
 capital:<StrategyCity x={0} y={0} size={1} capital/>,
 battle:<StrategyToken x={0} y={0} size={1} color="#f5cb71" kind="전쟁·외교" active/>,
 sea:<StrategyToken x={0} y={0} size={1} color="#f5cb71" kind="해전" active/>,
 militia:<StrategyToken x={0} y={0} size={1} color="#8bd69b" kind="의병" active/>
};
const symbols=Object.fromEntries(Object.entries(icons).map(([name,node])=>[name,renderToStaticMarkup(
  <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="-25 -29 50 50">{node}</svg>
)]));
const labels=snapshot.features.map(b=>[b.name,...b.label]);
writeFileSync("public/imjin/atlas-base.json",JSON.stringify({base,symbols,labels}));
