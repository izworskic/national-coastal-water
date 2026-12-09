"use strict";
// Research-only normalizers. No runtime production integration; no safety or open-access verdict.
const DAY=86400000,HOUR=3600000;
const LINKS=Object.freeze({
 road:"https://home.nps.gov/olym/planyourvisit/current-road-conditions.htm",
 trail:"https://www.nps.gov/olym/planyourvisit/wilderness-trail-conditions.htm",
 conditions:"https://www.nps.gov/olym/planyourvisit/conditions.htm",
 conditionsMetric:"https://www.nps.gov/olym/planyourvisit/conditions.htm?unit=m",
 pointRialto:"https://api.weather.gov/points/47.9211,-124.6382",
 pointSecond:"https://api.weather.gov/points/47.8982,-124.6238",
 pointKalaloch:"https://api.weather.gov/points/47.6516,-124.3879",
 north:"https://api.weather.gov/alerts/active?zone=PZZ150",
 south:"https://api.weather.gov/alerts/active?zone=PZZ153",
 shore:"https://api.weather.gov/alerts/active?zone=WAZ330",
 northForecast:"https://api.weather.gov/zones/forecast/PZZ150/forecast",
 southForecast:"https://api.weather.gov/zones/forecast/PZZ153/forecast",
 stationLaPush:"https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations/9442396.json",
 stationDestruction:"https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations/TWC0965.json"
});
const SITES=Object.freeze({
 rialto:{road:"Mora Road",trail:null,parking:null,station:"9442396",marine:["PZZ150"],shore:[],fit:false},
 second:{road:null,trail:"Second Beach",parking:null,station:"9442396",marine:["PZZ150","PZZ153"],shore:[],fit:false},
 kalaloch:{road:null,trail:null,parking:null,station:"TWC0965",marine:["PZZ153"],shore:["WAZ330"],fit:false}
});
function calendar(s){if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;const n=Date.parse(s+"T00:00:00Z");return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===s?n:null;}
function instant(s){if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(s)||calendar(s.slice(0,10))===null)return null;const n=Date.parse(s);return Number.isFinite(n)?n:null;}
function pacificDate(n){return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).format(n);}
function usDate(s){const m=String(s).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);if(!m)return null;const y=m[3].length===2?"20"+m[3]:m[3],d=y+"-"+m[1].padStart(2,"0")+"-"+m[2].padStart(2,"0");return calendar(d)===null?null:d;}
const months="January February March April May June July August September October November December".split(" ");
function plain(s){return String(s).replace(/<[^>]+>/g," ").replace(/&(?:nbsp|#160|#xa0);/gi," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();}
function publishedDate(html){const dates=[...plain(html).matchAll(/Last updated:\s*([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})/gi)].map(m=>{const month=months.findIndex(x=>x.toLowerCase()===m[1].toLowerCase())+1;const s=m[3]+"-"+String(month).padStart(2,"0")+"-"+m[2].padStart(2,"0");return calendar(s)===null?null:s;});return dates.length===1?dates[0]:null;}
function rows(html){return [...String(html).matchAll(/<tr\b[^>]*>(?:(?!<tr\b)[\s\S])*?<\/tr>/gi)].map(m=>[...m[0].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(x=>plain(x[1])));}
function npsTable(html,kind,name,checkedAt){
 const unknown=reason=>({state:"unknown",reason,checkedAt,source:LINKS[kind],name});
 if(!["road","trail"].includes(kind)||instant(checkedAt)===null||typeof html!=="string")return unknown("invalid input");
 const table=rows(html),header=kind==="road"?["Road","Status","Last Update"]:["Trail Name","Description","Mileage","Conditions","Last Updated"];
 const expected=kind==="road"?5:5;
 if(!table.some(r=>header.every((v,i)=>r[i]===v)))return unknown("required table header missing or changed");
 const matches=table.filter(r=>r[0]===name);
 if(matches.length!==1||matches[0].length!==expected)return unknown("missing, duplicate or changed exact row");
 const r=matches[0],reportDate=usDate(r[kind==="road"?2:4]),pageDate=publishedDate(html),raw=r[kind==="road"?1:3];
 if(!reportDate)return unknown("malformed row date");
 let state="unknown";
 if(kind==="road"&&/^closed(?: to vehicles| to all traffic)?$/i.test(raw))state="closed";
 if(kind==="road"&&/^open$/i.test(raw))state="open_reported";
 if(kind==="trail"&&/^trail (?:is )?closed\.?$/i.test(raw))state="closed";
 // Generic trail descriptions, no recent reports, and conditional modes are never positive proof.
 return {state,name,raw,notes:kind==="road"?r[3]:r[1],reportDate,pageDate,checkedAt,source:LINKS[kind]};
}
function accessEvidence(records,now,{knownConflict=false}={}){
 const n=instant(now);if(n===null)return {state:"unknown",reason:"invalid evaluation time"};
 if(!Array.isArray(records)||!records.length)return {state:"unknown",reason:"missing records"};
 const current=records.filter(r=>{const c=instant(r.checkedAt),p=calendar(r.pageDate),d=calendar(r.reportDate),today=calendar(pacificDate(n));return c!==null&&p!==null&&d!==null&&c<=n&&n-c<=6*HOUR&&p<=today&&today-p<=DAY&&d<=p;});
 if(knownConflict||new Set(current.map(r=>r.state).filter(s=>s==="closed"||s==="open_reported")).size>1)return {state:"conflict",reason:"official source disagreement; no access claim"};
 if(current.some(r=>r.state==="closed"))return {state:"reported_closed",reason:"recently checked explicit closure; not a passage assessment"};
 // Road table evidence is not parking/trail permission; do not convert open row into an itinerary.
 if(current.length&&current.every(r=>r.state==="open_reported"))return {state:"reported_open_road_only",reason:"road report only; independent access checks required"};
 return {state:"unknown",reason:"missing, stale or inconclusive source"};
}
function alertEvidence(payload,zone,checkedAt,now,start,end){
 const times=[checkedAt,now,start,end].map(instant),[c,n,a,b]=times;
 const unknown=reason=>({state:"unknown",reason,zone,checkedAt,events:[]});
 if(!["PZZ150","PZZ153","WAZ330"].includes(zone)||times.includes(null)||c>n||n-c>15*60000||a<n||b<=a||payload?.type!=="FeatureCollection"||!Array.isArray(payload.features))return unknown("invalid, stale or missing response");
 const events=[];const ids=new Set();
 for(const f of payload.features){const p=f?.properties;const id=f?.id||p?.id;
  if(typeof id!=="string"||ids.has(id)||!p||typeof p.event!=="string"||!Array.isArray(p.affectedZones)||!p.affectedZones.some(u=>typeof u==="string"&&u.split("/").pop()===zone))return unknown("malformed, duplicate or mismatched zone alert");
  ids.add(id);const effective=instant(p.onset||p.effective),ends=instant(p.ends||p.expires),expires=instant(p.expires);
  if([effective,ends,expires].includes(null)||ends<=effective||expires<=n)return unknown("alert expired or validity unknown; refresh");
  if(effective<b&&ends>a)events.push({event:p.event,onset:p.onset||p.effective,ends:p.ends||p.expires,expires:p.expires,shoreVeto:/^(Tsunami (Warning|Advisory|Watch)|High Surf (Warning|Advisory)|Coastal Flood (Warning|Advisory))$/i.test(p.event)});
 }
 return {state:events.some(e=>e.shoreVeto)?"potential_hazard_veto":events.length?"advisory_context":"no_active_alerts_returned",zone,checkedAt,events,reason:"zone result only; not evidence of beach safety or complete future coverage"};
}
function forecastContext(payload,zone,checkedAt,now){
 const c=instant(checkedAt),n=instant(now),p=payload?.properties,updated=instant(p?.updated);
 if(!["PZZ150","PZZ153"].includes(zone)||[c,n,updated].includes(null)||c>n||updated>c||n-c>HOUR||n-updated>24*HOUR||!Array.isArray(p.periods)||!p.periods.length||p.periods.some(x=>typeof x.name!=="string"||typeof x.detailedForecast!=="string"||!x.detailedForecast.trim()))return {state:"unknown",zone,reason:"missing, stale or malformed forecast"};
 // Zone-text periods have no independently verified full time/geometry coverage.
 return {state:"context_only",zone,updated:p.updated,checkedAt,periods:p.periods.map(x=>({name:x.name,forecast:x.detailedForecast})),reason:"text forecast; no verified interval or shoreline mapping"};
}
function stationEvidence(payload,id){
 const stations=payload?.stations;if(!Array.isArray(stations)||stations.length!==1)return {state:"unknown",id};
 const s=stations[0];if(s.id!==id||!Number.isFinite(s.lat)||!Number.isFinite(s.lng)||s.lat<47||s.lat>49||s.lng<-126||s.lng>-123)return {state:"unknown",id};
 if(id==="TWC0965"&&(s.type!=="S"||s.reference_id!=="9440910"))return {state:"unknown",id};
 if(!["9442396","TWC0965"].includes(id))return {state:"unknown",id};
 return {state:"regional_reference_only",id,name:s.name,lat:s.lat,lon:s.lng,datum:"MLLW",interval:"hilo",fitVerified:false,reason:id==="TWC0965"?"NPS regional tide reference; subordinate station, no beach-specific threshold":"NOAA river station; exact shore representativeness unverified"};
}
function predictionEvidence(payload,id,localDate,checkedAt){
 if(!["9442396","TWC0965"].includes(id)||calendar(localDate)===null||instant(checkedAt)===null||!Array.isArray(payload?.predictions)||!payload.predictions.length)return {state:"unknown",id};
 const events=[];let prev=-Infinity;
 for(const r of payload.predictions){if(typeof r?.t!=="string"||!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(r.t)||typeof r.v!=="string"||!/^[-+]?\d+(?:\.\d+)?$/.test(r.v)||!["H","L"].includes(r.type))return {state:"unknown",id};const n=instant(r.t.replace(" ","T")+":00Z");if(n===null||n<=prev||!Number.isFinite(Number(r.v)))return {state:"unknown",id};prev=n;events.push({time:new Date(n).toISOString(),date:pacificDate(n),feet:Number(r.v),type:r.type});}
 if(!events.some(x=>x.date<localDate)||!events.some(x=>x.date>localDate))return {state:"unknown",id,reason:"missing preceding or following local-date coverage"};
 const selected=events.filter(x=>x.date===localDate);if(!selected.some(x=>x.type==="L")||!selected.some(x=>x.type==="H"))return {state:"unknown",id,reason:"incomplete local day"};
 return {state:"regional_predictions_only",id,date:localDate,checkedAt,events:selected,fitVerified:false};
}

const POINTS=Object.freeze({
 rialto:{key:"pointRialto",lat:47.9211,lon:-124.6382,county:"WAC009",source:"https://www.wta.org/go-hiking/hikes/rialto-beach-hole-in-the-wall"},
 second:{key:"pointSecond",lat:47.8982,lon:-124.6238,county:"WAC009",source:"https://hikingwashington.com/hikes/second-beach/"},
 kalaloch:{key:"pointKalaloch",lat:47.6516,lon:-124.3879,county:"WAC031",source:"https://www.nps.gov/planyourvisit/event-details.htm?id=8FB12243-AEA2-6812-ECC02DE97C42EFC9"}
});
function pointEvidence(payload,id,checkedAt,now){
 const site=POINTS[id],c=instant(checkedAt),n=instant(now),p=payload?.properties,g=payload?.geometry;
 const fail=reason=>({state:"unknown",site:id,reason});
 if(!site||c===null||n===null||c>n||n-c>6*HOUR)return fail("missing or stale point response");
 if(g?.type!=="Point"||!Array.isArray(g.coordinates)||g.coordinates.length!==2||!g.coordinates.every(Number.isFinite)||Math.abs(g.coordinates[0]-site.lon)>.0002||Math.abs(g.coordinates[1]-site.lat)>.0002)return fail("point response does not match requested trailhead");
 if(p?.gridId!=="SEW"||p?.timeZone!=="America/Los_Angeles"||p?.forecastZone!=="https://api.weather.gov/zones/forecast/WAZ330"||p?.county!=="https://api.weather.gov/zones/county/"+site.county)return fail("zone or county changed; review required");
 return {state:"trailhead_zone_verified",site:id,zone:"WAZ330",county:site.county,coordinates:[site.lon,site.lat],coordinateSource:site.source,checkedAt,scope:"trailhead point only, not entire shoreline, surf or tsunami coverage"};
}
function conditionsRoad(html,key,checkedAt){
 const unknown=reason=>({state:"unknown",reason,checkedAt,source:LINKS[key]});
 if(typeof html!=="string"||instant(checkedAt)===null)return unknown("missing response");
 const matches=[...html.matchAll(/<strong\b[^>]*>\s*Mora Road\s*<\/strong>([\s\S]*?)(?=<\/p>|<br\s*\/?>)/gi)];
 if(matches.length!==1)return unknown("missing or ambiguous named road paragraph");
 const raw=plain(matches[0][1]),m=raw.match(/^is (?:currently )?(open|closed)\b/i);
 if(!m)return unknown("unrecognized road language");
 // Conditional or restricted open wording cannot establish access.
 const state=m[1].toLowerCase()==="closed"?"closed":/^is (?:currently )?open\.?$/i.test(raw)?"open_reported":"unknown";
 return {state,raw,pageDate:publishedDate(html),checkedAt,source:LINKS[key]};
}
function reconcileRoad(road,statements,now){
 const n=instant(now),today=n===null?null:calendar(pacificDate(n));
 const recent=v=>{const c=instant(v?.checkedAt);return n!==null&&c!==null&&c<=n&&n-c<=6*HOUR;};
 const all=[road,...statements],known=all.filter(v=>recent(v)&&["closed","open_reported"].includes(v.state));
 if(new Set(known.map(v=>v.state)).size>1)return {state:"conflict",reason:"retrieved official road statements disagree, including undated statements; withhold"};
 const dated=all.length===3&&all.every(v=>recent(v)&&calendar(v.pageDate)!==null&&today!==null&&calendar(v.pageDate)<=today&&today-calendar(v.pageDate)<=DAY);
 if(!dated||known.length!==3)return {state:"unknown",reason:"previous disagreement cannot be retired without all three fresh dated explicit reports"};
 return accessEvidence([road],now);
}

function researchReport(input,now){
 const checkedAt=input.checkedAt,at=k=>input.retrievedAt?.[k]??(input.retrievedAt?null:checkedAt),road=npsTable(input.road,"road","Mora Road",at("road")),trail=npsTable(input.trail,"trail","Second Beach",at("trail"));
 const statements=["conditions","conditionsMetric"].map(k=>conditionsRoad(input[k],k,at(k)));const geography=Object.fromEntries(Object.entries(POINTS).map(([id,p])=>[id,pointEvidence(input[p.key],id,at(p.key),now)]));
 return {mode:"research_only",checkedAt,now,geography,regionalTidePolicy:{station:"TWC0965",scope:"NPS regional planning reference only; no beach-level heights or safe passage",source:"https://www.nps.gov/olym/planyourvisit/tidepool-activities.htm"},retrievedAt:input.retrievedAt??null,access:{road,trail,statements,roadGate:reconcileRoad(road,statements,now),trailGate:accessEvidence([trail],now)},marine:{north:forecastContext(input.northForecast,"PZZ150",at("northForecast"),now),south:forecastContext(input.southForecast,"PZZ153",at("southForecast"),now)},alerts:Object.fromEntries([["north","PZZ150"],["south","PZZ153"],["shore","WAZ330"]].map(([k,z])=>[k,alertEvidence(input[k],z,at(k),now,now,input.visitEnd)])),stations:{laPush:stationEvidence(input.stationLaPush,"9442396"),destruction:stationEvidence(input.stationDestruction,"TWC0965")},predictions:{laPush:predictionEvidence(input.tideLaPush,"9442396",input.localDate,at("tideLaPush")),destruction:predictionEvidence(input.tideDestruction,"TWC0965",input.localDate,at("tideDestruction"))},sites:Object.fromEntries(Object.entries(SITES).map(([k,v])=>[k,{...v,decision:"withheld",reason:"current parking, trail, shoreline hazard coverage and site tide fit are not fully verified"}])),recommendation:null};
}
module.exports={LINKS,SITES,POINTS,pointEvidence,conditionsRoad,reconcileRoad,calendar,instant,pacificDate,npsTable,accessEvidence,alertEvidence,forecastContext,stationEvidence,predictionEvidence,researchReport};
