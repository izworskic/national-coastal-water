"use strict";
// Explicit manual research probe only; no cron, route, credentials or production writes.
const {LINKS,researchReport}=require("./olympic-evidence.cjs");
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
 const input={},errors={};
 // One bounded retrieval per fixed URL; sequential to avoid bursts. No retry loop.
 for(const [key,url] of Object.entries(LINKS)){const r=await bounded(url);input[key]=r.value;if(r.error)errors[key]=r.error;}
 const now=new Date();input.checkedAt=now.toISOString();input.visitEnd=new Date(now.getTime()+4*3600000).toISOString();
 // checkedAt is completion of this short manual probe, not observation time; never grants positive eligibility.
 console.log(JSON.stringify({report:researchReport(input,input.checkedAt),retrievalErrors:errors},null,2));
})().catch(e=>{console.error(e.message);process.exitCode=1});
