module.exports=(_,res)=>res.json({sha:process.env.VERCEL_GIT_COMMIT_SHA})
