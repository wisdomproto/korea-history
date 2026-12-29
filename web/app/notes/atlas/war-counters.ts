// Playback keyframes, not historical headcounts. Strength includes reinforcements,
// rotation and withdrawals. Losses are cumulative dead and wounded in each bloc.
type Frame=[blue:number,red:number,blueLoss:number,redLoss:number];
export const finalLosses=[179221+554202,522000+135600+208400] as const;
const frames:Frame[]=[
  [100000,200000,0,0],
  [89000,199000,2400,1800],
  [75000,196000,5300,4400],
  [64000,191000,9100,6700],
  [99000,175000,33000,26500],
  [151000,155000,61000,54000],
  [183000,126000,86000,84000],
  [218000,119000,92000,98000],
  [235000,97000,100000,117000],
  [259000,75000,111000,135000],
  [290000,68000,116000,146000],
  [327000,58000,125000,165000],
  [354000,51000,133000,178000],
  [360000,231000,148000,191000],
  [332000,365000,181000,224000],
  [314000,402000,201000,246000],
  [318000,420000,209000,251000],
  [305000,414000,216000,255000],
  [299000,405000,221000,259000],
  [345000,434000,254000,311000],
  [389000,488000,286000,372000],
  [458000,560000,357000,486000],
  [612000,815000,460000,604000],
  [790000,1040000,590000,725000],
  [960000,1260000,...finalLosses],
];

export function warCounters(index:number,progress:number){
  // The final scene stops fighting when the armistice phase begins.
  const t=Math.min(1,Math.max(0,progress)/(index===7?.68:1));
  const step=Math.min(2,Math.floor(t*3));
  const start=index*3+step;
  const fraction=t*3-step;
  const a=frames[start],b=frames[start+1];
  const value=(i:number)=>Math.round(a[i]+(b[i]-a[i])*fraction);
  return [0,1].map(i=>({
    strength:value(i),loss:value(i+2),
    direction:index===7&&progress>=.68?0:Math.sign(b[i]-a[i]),
    fraction:value(i)/(value(0)+value(1)),
  }));
}
