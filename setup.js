// Each example ends at the first three-candle imbalance after a reclaimed extreme.
// The scanner never inspects a later candle to decide whether a setup qualifies.
function chartSetups(rows,interval){
  const found=[]
  for(let end=17;end<rows.length;end++){
    const b=rows.slice(end-17,end+1)
    if(b.some((r,i)=>i&&r[0]-b[i-1][0]!==interval))continue
    const dir=b[17][3]>b[15][2]?1:b[17][2]<b[15][3]?-1:0
    if(!dir||(b[16][4]-b[16][1])*dir<=0)continue
    const low=dir===1?3:2,high=5-low
    const a=b[15][high],z=b[17][low]
    if((z-a)*dir<0.02 || (b[17][4]-z)*dir<=0)continue
    if(b.slice(13,16).some(row=>(row[high]-b[16][4])*dir>=0))continue
    let block=15
    while(block>=0&&(b[block][4]-b[block][1])*dir>=0)block--
    if(block<10)continue
    for(let sweep=15;sweep>=12;sweep--){
      let pivot=sweep-10
      for(let i=pivot+1;i<sweep;i++)if((b[i][low]-b[pivot][low])*dir<=0)pivot=i
      const level=b[pivot][low],wick=b[sweep][low]
      if(pivot===sweep-1||block<sweep-2||(wick-level)*dir>=0||(b[sweep][4]-level)*dir<=0)continue
      if(b.slice(sweep+1).some(row=>(row[low]-wick)*dir<=0)||(a-wick)*dir<=0)continue
      found.push({end,b,dir,sweep,pivot,level,wick,block,a,z})
      break
    }
  }
  return found
}
if(typeof module!=='undefined')module.exports=chartSetups
