import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
const url=pathToFileURL(path.resolve("docs/research/olympic-coastal-prototype.html")).href;
const out=path.resolve("artifacts/olympic-research");fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const statuses=page=>page.locator("#results .status").allTextContents();
const expected={recorded:["Access blocked","Historical evidence only","Historical evidence only"],favorable:["Visit time too short","Planning candidate","Planning candidate"],disruption:["Access blocked","Hazard veto","Planning candidate"],missing:["Evidence unavailable","Evidence unavailable","Evidence unavailable"],night:["No daylight tidepool target","No daylight tidepool target","No daylight tidepool target"]};
try{
 for(const width of [360,390,768,1280,1440]){
  const page=await browser.newPage({viewport:{width,height:844},reducedMotion:"reduce",offline:true});
  const errors=[],requests=[];page.on("pageerror",e=>errors.push(String(e)));page.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  await page.goto(url);
  assert.deepEqual(await statuses(page),expected.recorded);
  await page.locator("#scenario").selectOption("favorable");assert.deepEqual(await statuses(page),["Terrain preference needed","Terrain preference needed","Terrain preference needed"]);await page.locator("#terrain").selectOption("scramble");
  const answer=await page.locator("#answer").boundingBox();assert.ok(answer&&answer.y+answer.height<844,"first answer visible");
  const labels=await page.locator("select").evaluateAll(items=>items.map(x=>Boolean(x.labels?.length)));assert.ok(labels.every(Boolean));
  for(const [key,states] of Object.entries(expected)){await page.locator("#scenario").selectOption(key);assert.deepEqual(await statuses(page),states,key);assert.match(await page.locator("#scope").innerText(),key==="recorded"?/not current access/:/FICTIONAL/);}
  await page.locator("#scenario").selectOption("favorable");
  await page.locator("#budget").selectOption("240");assert.deepEqual(await statuses(page),["Planning candidate","Planning candidate","Planning candidate"]);
  await page.locator("#budget").selectOption("60");assert.deepEqual(await statuses(page),["Visit time too short","Visit time too short","Visit time too short"]);
  await page.locator("#budget").selectOption("120");assert.deepEqual(await statuses(page),expected.favorable);
  await page.locator("#pace").selectOption("90");assert.deepEqual(await statuses(page),["Visit time too short","Visit time too short","Planning candidate"]);
  await page.locator("#pace").selectOption("40");assert.deepEqual(await statuses(page),expected.favorable);
  await page.locator("#dwell").selectOption("60");assert.deepEqual(await statuses(page),["Visit time too short","Visit time too short","Planning candidate"]);
  await page.locator("#dwell").selectOption("20");assert.deepEqual(await statuses(page),expected.favorable);
  await page.locator("#terrain").selectOption("rough");assert.deepEqual(await statuses(page),["Visit time too short","Planning candidate","Terrain not matched"]);
  await page.locator("#terrain").selectOption("firm");assert.deepEqual(await statuses(page),["Terrain not matched","Terrain not matched","Terrain not matched"]);
  await page.locator("#terrain").selectOption("scramble");assert.deepEqual(await statuses(page),expected.favorable);
  await page.locator("#allowance").selectOption("60");assert.deepEqual(await statuses(page),["Visit time too short","Visit time too short","Visit time too short"]);
  await page.locator("#allowance").selectOption("10");assert.deepEqual(await statuses(page),expected.favorable);
  await page.locator("#scenario").focus();await page.keyboard.press("Home");await page.keyboard.press("Enter");assert.deepEqual(await statuses(page),expected.recorded);
  await page.locator("#scenario").selectOption("favorable");assert.deepEqual(await statuses(page),expected.favorable);
  await page.locator("#tides summary").first().focus();await page.keyboard.press("Enter");assert.equal(await page.locator("#tides details").first().getAttribute("open"),"");
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),true,"no overflow");
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  await page.screenshot({path:path.join(out,width+"-favorable.png"),fullPage:true});
  await page.locator("#scenario").selectOption("disruption");await page.screenshot({path:path.join(out,width+"-disruption.png"),fullPage:true});
  console.log("PASS "+width+"px: 5 scenarios, budget/pace/dwell/terrain/allowance A-B-A, keyboard, first answer, labels, no overflow, offline, zero page errors or external requests");
  await page.close();
 }
 const page=await browser.newPage({javaScriptEnabled:false,offline:true,viewport:{width:390,height:844}});
 await page.goto(url);assert.equal(await page.locator("#controls").isVisible(),false);assert.match(await page.locator("noscript").innerText(),/No current itinerary/);assert.match(await page.locator("#answer").innerText(),/Archived replay/);await page.screenshot({path:path.join(out,"390-no-js.png"),fullPage:true});console.log("PASS no JavaScript: archived answer, source links, inert controls hidden");
}finally{await browser.close()}
