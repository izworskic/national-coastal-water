"use strict";
// Explicit manual research probe only; no cron, route, credentials or production writes.
const {LINKS,researchReport,pacificDate}=require("./olympic-evidence.cjs");
async function bounded(url){
 try{
  const r=await fetch(url,{headers:{"User-Agent":"OlympicCoastalResearch/0.1 (+https://github.com/izworskic/national-coastal-water)",Accept:url.includes("weather.gov")?"application/geo+json, application/json":"*/*"},redirect:"error",signal:AbortSignal.timeout(10000)});
  if(!r.ok||!r.body)throw Error("HTTP "+r.status);
  const parts=[];let count=0;
  for await(const chunk of r.body){count+=chunk.length;if(count>8*1024*1024)throw Error("response exceeds limit");parts.push(Buffer.from(chunk));}
  const body=Buffer.concat(parts).toString("utf8");
  return {value:url.includes("nps.gov")?body:JSON.parse(body),error:null};
 }catch(e){return {value:null,error:String(e.message).slice(0,160)};}
}
(async()=>{
 if(process.argv.length!==3||process.argv[2]!=="--fetch"){console.error("Explicit opt-in: node docs/research/olympic-evidence-probe.cjs --fetch");process.exitCode=2;return;}
 const input={retrievedAt:{}},errors={};
 const start=new Date();input.localDate=pacificDate(start.getTime());
 const day=Date.parse(input.localDate+"T00:00:00Z"),ymd=n=>new Date(n).toISOString().slice(0,10).replaceAll("-","");
 const tide=id=>"https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?"+new URLSearchParams({product:"predictions",application:"OlympicResearch",begin_date:ymd(day-86400000),end_date:ymd(day+2*86400000),datum:"MLLW",station:id,time_zone:"gmt",units:"english",interval:"hilo",format:"json"});
 // One bounded retrieval per fixed URL; sequential to avoid bursts. No retry loop.
 for(const [key,url] of Object.entries({...LINKS,tideLaPush:tide("9442396"),tideDestruction:tide("TWC0965")})){const r=await bounded(url);input[key]=r.value;input.retrievedAt[key]=new Date().toISOString();if(r.error)errors[key]=r.error;}
 const now=new Date();input.checkedAt=now.toISOString();input.visitEnd=new Date(now.getTime()+4*3600000).toISOString();
 // Per-source receipt times are preserved separately from probe completion and observation time.
 console.log(JSON.stringify({report:researchReport(input,input.checkedAt),retrievalErrors:errors},null,2));
})().catch(e=>{console.error(e.message);process.exitCode=1});
