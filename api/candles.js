const prices=require('../prices.cjs')
module.exports=async(req,res)=>{
  if(req.method!=='GET')return res.status(405).end()
  try{
    const bars=await prices(new URL(req.url,'https://localhost').searchParams)
    res.setHeader('Cache-Control','public, s-maxage=30, stale-while-revalidate=30')
    res.status(200).json(bars)
  }catch(e){
    res.status(400).json({error:e.message})
  }
}
