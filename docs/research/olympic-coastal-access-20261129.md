# Olympic coastal day-visit intelligence: opportunity gate

Research date: 2026-11-29 (Pacific and Detroit local date). Operation 1 Million. Mode: PROPOSE / research experiment. Lead: Opportunity Scout; Search Demand and Public Data Scout support. Central OS active v1.0; owning repository AGENTS.md governs implementation. No production route, source fetch, cron, new dependency, paid service or automatic merge.

## Comparison with reservoir access

The reservoir candidate in central draft #2071 has multiple competitors already integrating elevations, ramp class and restrictions. Olympic has a comparable challenge: [Roam Trail Planner](https://trails.roamapps.com/) already has two-way routes, tide-zone crossing times, pacing, maps and campsites for both [North Coast](https://trails.roamapps.com/trails/olympic-north-coast-route/overview) and [South Coast](https://trails.roamapps.com/trails/olympic-south-coast-route/overview). [TidesPro](https://www.tidespro.com/thingstodo/hole-in-the-wall) already combines Rialto tide timing and daylight. [Olympic National Park Guide](https://apps.apple.com/us/app/olympic-national-park-guide/id6792335597) advertises tide-aware park recommendations and daily itineraries; its complete app behavior has not been independently tested.

Other existing answers: [NPS tide safety](https://www.nps.gov/olym/planyourvisit/tides-and-your-safety.htm), [NPS tidepooling](https://www.nps.gov/olym/planyourvisit/tidepool-activities.htm), [NPS road status](https://www.nps.gov/olym/planyourvisit/current-road-conditions.htm), [NPS wilderness trail conditions](https://www.nps.gov/olym/planyourvisit/wilderness-trail-conditions.htm), [Washington Trails Association](https://www.wta.org/go-hiking/hikes/rialto-beach-hole-in-the-wall), [Olympic Hiking Co.](https://www.hikeolympic.com/rialto-beach), [Hiking Washington](https://hikingwashington.com/hikes/rialto-beach/), and [NOAA station predictions](https://tidesandcurrents.noaa.gov/noaatidepredictions.html?id=9442396). These are reviewed public search results, not an exhaustive personalized Google ranking. No claim that no other competitor exists.

Reject generic tide calendars, multi-day wilderness routing, and a numeric arch-passage calculator. Neither reservoir nor Olympic is a validated priority build yet. Olympic has better immediate architecture fit because the existing Oregon desk already separates official guidance, tide opportunity, conservative access and conditions-only claims. Do not copy Oregon site-specific thresholds or assume its existing adapter satisfies Olympic's source contracts.

## Selected experiment: a short coastal visit

Visitor question: I have a morning or afternoon; which of these park coastal experiences is worth considering given access, daylight, tidepool opportunity, and walking requirements? The visitor may be a family, photographer or day hiker, not a technical wilderness backpacker.

Three pilot sites: Rialto/Hole-in-the-Wall, Second Beach and Kalaloch Beach 4. Keep Ruby Beach as a later candidate. No beyond-arch, headland-crossing or ford itineraries. [NPS day hiking](https://www.nps.gov/olym/planyourvisit/day-hiking-at-olympic.htm) describes approximate one-way distances 1.5, 0.7 and 0.2 miles respectively; only the viewpoint at Beach 4 is described as accessible. NPS tidepool guidance gives a below-1-ft preferred tidepooling reference, not an access threshold. For Rialto it identifies approximately one hour of approach walking and arrival before the low tide. No numerical arch-passage threshold is established by this source. NPS [North Coast restrictions](https://www.nps.gov/olym/planyourvisit/north-coast-route.htm) publish a 5-ft restriction at 2.4 miles north of the trailhead, NOT at the arch 1.5 miles away. Do not transfer that rule. NPS says not to cross the arch once the floor is being covered; on-site observation and agency advice control.

### Two materially different concepts

A. Compare sites by available visit time, walk length, official approach status, and daylight low tide. Return a conditional planning opportunity or a withheld result. Show why another site's evidence differs, not a safety score. This is the lead concept because it extends the Oregon experience desk and avoids wilderness navigation promises.

B. Detailed route-specific out-and-back departure and turnaround calculator. Reject for first release. Existing Roam routing and TidesPro windows overlap substantially. Full tidal segment geometry, approved datum/threshold mapping, surf allowance, alternate route viability and field validation are not established. A tide prediction alone cannot certify egress.

## Source ledger

| Source | Research sample / contract | Disposition |
| --- | --- | --- |
| [NPS road status](https://www.nps.gov/olym/planyourvisit/current-road-conditions.htm) | Page updated Nov 29; Mora Road closed since Nov 24. [Alerts](https://www.nps.gov/olym/planyourvisit/conditions.htm) Nov 27 confirms closure. Distinguish retrieval date from reported effective date; do not infer a bypass. | EXPERIMENT; machine delivery and rights/rate limits not verified. |
| [NPS trail conditions](https://www.nps.gov/olym/planyourvisit/wilderness-trail-conditions.htm) and site guides | Per-route dated condition and scope; older notes cannot establish today open. Second Beach trailhead on Quileute Reservation, so separately verify applicable tribal/access rules. | EXPERIMENT. |
| [NOAA CO-OPS API](https://api.tidesandcurrents.noaa.gov/api/prod/) | Successful bounded research JSON samples for La Push 9442396 (harmonic) and Destruction Island TWC0965 (subordinate). Predicted heights feet MLLW; request GMT and convert to America/Los_Angeles. Station-to-site fit requires independent review; subordinate station must use MLLW and high/low predictions. | EXPERIMENT, sample passed, sustained ingestion and geographic applicability not verified. |
| [NWS marine forecast links](https://www.nps.gov/olym/planyourvisit/tides-and-your-safety.htm) and [NWS sneaker waves](https://www.weather.gov/safety/sneaker-waves) | Region-specific marine forecast plus coastal hazard alert geography, onset and end. No active alert is not proof of safe conditions. | NOT VERIFIED for complete site/time coverage; no positive safety claims. |
| Astronomical daylight | Site coordinates and timezone; reuse only reviewed calculations from existing owner. UTC rollover, DST, high latitude and date edges tested separately. | NOT VERIFIED for this pilot. |
| [NPS tidepool guidance](https://www.nps.gov/olym/planyourvisit/tidepool-activities.htm) | Preferred low tide less than 1 ft for experience quality. Distances and access separate. No automatic safety classification. | ACCEPT as cited human-readable planning reference, not an automated access rule. |

Research query to NOAA: product=predictions, datum=MLLW, units=english, interval=hilo, time_zone=gmt, format=json, begin_date=20261129, end_date=20261130 (La Push) or 20261201 (Destruction Island). This is a single successful retrieval per station; no claim of persistent feed health. NOAA predictions, not measured water level. Local-date day boundaries require previous and following UTC days. No claim that nearby station predicts exact beach water height.

## Dated source replay

Pacific standard time (UTC-8) on Nov 29 and 30. The actual returned low events:

| Pacific local date/time | Station | Predicted ft MLLW |
| --- | --- | ---: |
| Nov 29 09:43 | La Push | 4.015 |
| Nov 29 22:27 | La Push | -0.144 |
| Nov 30 10:59 | La Push | 3.871 |
| Nov 29 09:32 | Destruction Island | 3.965 |
| Nov 29 22:14 | Destruction Island | -0.128 |
| Nov 30 10:46 | Destruction Island | 3.834 |
| Nov 30 23:10 | Destruction Island | 0.717 |

The very low nighttime tides do not meet a daylight tidepooling experience. The observed daytime prediction events are higher than the NPS preferred 1-ft reference. Actual result for Rialto is access blocked by NPS road report regardless of tide. For the other sites, this replay does not establish current access, hazards or station fit; withhold positive itinerary recommendation. No automated exact-return time computed.

Failure fixtures for the next prototype (synthetic, not current conditions):
- Favorable tide, closed access: no route recommendation.
- Favorable tide, missing access or hazards: unavailable, never safe.
- Night-only low: no daylight tidepool target.
- Daytime low, short visit budget: show insufficient time based on explicitly entered walking/dwell assumptions; no assertion of safe return.
- Conflicting official sources: show source dates and withhold.
- Unverified station/threshold: conditions-only.
- Forecast outside validity: historical or astronomical planning context only; do not present a live forecast.
- Missing or invalid NOAA values, missing local-date coverage, duplicate or unsorted events, timezone rollover: fail closed; no inferred low tide.
- Site geometry and current closure source required for alternatives; do not declare alternative accessible by omission.

## Demand, ownership and decision

[NPS 2025 visitation](https://www.nps.gov/orgs/1207/03-13-26-2025-visitation-statsitics.htm): Olympic recorded 3,584,187 recreation visits. Market evidence, not keyword volume or unique visitors. Spring/summer tidepool and fall/winter closure-monitoring demand is a hypothesis. Semrush API units exhausted in preceding research. Current comparable Google query evidence for this decision NOT MEASURED. No private figures recorded here.

Existing coastal owner: national-coastal-water, existing Oregon experience engine and national coastal hub. No registered Olympic tool in prior central audit; refresh owner registry before any route. Measure search discovery via existing owner Search Console process. Do not introduce additional URLs until distinct demand and scope are justified.

Central rubric: distinct intent 25, network fit 20, unique utility 20, authority/season fit 15, measurement 10, cannibalization safety 10. Threshold 70, priority 85. Architecture fit favors Olympic over reservoir, but current competitor app functionality, actual comparative visitor task benefit, durable source ingestion and national demand remain unresolved. Numerical total not defensible. Decision: EXPERIMENT; do not publish. Next: compare concept A with NPS plus existing tide site/app in a small controlled task study, validate site authorities and bounded source coverage, then seek independent review of source contract and experience evidence. Stop if no material advantage. No production spend.
