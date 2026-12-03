const {ok}=require("./_auth");
// PAYPAL_ACCOUNTS = [{"name":"pp1","id":"CLIENT_ID","secret":"SECRET"}, ...]
async function token(a){
  const r=await fetch("https://api-m.paypal.com/v1/oauth2/token",{method:"POST",
    headers:{Authorization:"Basic "+Buffer.from(a.id+":"+a.secret).toString("base64"),"Content-Type":"application/x-www-form-urlencoded"},
    body:"grant_type=client_credentials"});
  if(!r.ok)throw new Error("PayPal auth "+a.name+": "+r.status);
  return (await r.json()).access_token;
}
module.exports=async(req,res)=>{
  if(!ok(req))return res.status(401).json({error:"auth"});
  try{
    const accounts=JSON.parse(process.env.PAYPAL_ACCOUNTS||"[]");
    const days=Math.min(parseInt(req.query.days)||30,31);
    const end=new Date(Date.now()-60000),start=new Date(end-days*864e5);
    const out=[];
    for(const a of accounts){
      const t=await token(a);let page=1,pages=1;
      do{
        const q=new URLSearchParams({start_date:start.toISOString(),end_date:end.toISOString(),fields:"all",page_size:"500",page:String(page)});
        const r=await fetch("https://api-m.paypal.com/v1/reporting/transactions?"+q,{headers:{Authorization:"Bearer "+t}});
        if(!r.ok)throw new Error("PayPal "+a.name+": "+r.status+" "+(await r.text()).slice(0,200));
        const j=await r.json();pages=j.total_pages||1;
        for(const d of j.transaction_details||[]){
          const i=d.transaction_info,p=d.payer_info||{};
          const g=parseFloat(i.transaction_amount.value),f=parseFloat((i.fee_amount||{}).value||0);
          out.push({k:a.name+":"+i.transaction_id,date:i.transaction_initiation_date.slice(0,10),
            name:(p.payer_name&&p.payer_name.alternate_full_name)||p.email_address||"",
            type:i.transaction_event_code+" ("+a.name+")",status:i.transaction_status==="S"?"Terminé":i.transaction_status,
            g,n:g+f,cu:i.transaction_amount.currency_code});
        }
        page++;
      }while(page<=pages);
    }
    res.json(out);
  }catch(e){res.status(500).send(String(e.message||e))}
};
