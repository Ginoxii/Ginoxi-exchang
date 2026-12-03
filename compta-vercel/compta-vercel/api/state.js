const {ok}=require("./_auth");
module.exports=async(req,res)=>{
  if(!ok(req))return res.status(401).json({error:"auth"});
  const u=process.env.SUPABASE_URL+"/rest/v1/app_state",
    h={apikey:process.env.SUPABASE_SERVICE_KEY,Authorization:"Bearer "+process.env.SUPABASE_SERVICE_KEY,"Content-Type":"application/json"};
  try{
    if(req.method==="POST"){
      const r=await fetch(u,{method:"POST",headers:{...h,Prefer:"resolution=merge-duplicates"},body:JSON.stringify({id:"main",data:req.body,updated_at:new Date().toISOString()})});
      if(!r.ok)return res.status(500).send(await r.text());
      return res.json({ok:true});
    }
    const r=await fetch(u+"?id=eq.main&select=data",{headers:h});
    if(!r.ok)return res.status(500).send(await r.text());
    const j=await r.json();
    res.json(j[0]?j[0].data:{});
  }catch(e){res.status(500).send(String(e))}
};
