# Olympic point-zone and road conflict acceptance, 2026-11-30

Non-production research. Sentinel #74 merged at cf25d81ca47f4b46347c7a6e48a0495b16b6d8f0; its first scheduled research run is not yet verified. It still pins prior owner commit f644d7261803d5eec4ebf55d0f4999dcfeafdb28. Do not re-pin until this follow-up passes live and independent review.

## Geographic source evidence
Direct NWS /points lookups on November 30 returned SEW, WAZ330 and America/Los_Angeles for all three reference trailheads:
- Rialto 47.9211,-124.6382, WAC009, WTA https://www.wta.org/go-hiking/hikes/rialto-beach-hole-in-the-wall.
- Second Beach 47.8982,-124.6238, WAC009, https://hikingwashington.com/hikes/second-beach/. Secondary coordinate source, not verified exact shoreline route.
- Beach 4 47.6516,-124.3879, WAC031, NPS ranger event https://www.nps.gov/planyourvisit/event-details.htm?id=8FB12243-AEA2-6812-ECC02DE97C42EFC9 (rounded reference coordinates).
These establish point-specific land forecast zone, not marine/surf/tsunami coverage for the entire walking route. Offshore PZZ150/153 remain context; no alert absence interpreted as safety. NWS public zones https://www.weather.gov/gis/publiczones. NPS regional tide guidance https://www.nps.gov/olym/planyourvisit/tidepool-activities.htm recommends Destruction Island across the coast. Use only regional tidepool opportunity, not exact beach heights or passage. Local water level, wave runup, and field validation remain necessary for any passage-specific claim. No safe return calculator.

## Conflicting road sources
Recheck in this turn: https://www.nps.gov/olym/planyourvisit/conditions.htm contains explicitly named Mora Road closed due to incoming storm, page November 29. Same page with ?unit=m returns Mora Road open, page date not confirmed. Previously both showed closed; the contradiction recurred. Preserve dated road table and both independently retrieved variants. Unknown/undated/stale agreement never retires known conflict. A fresh contradiction, even undated, vetoes current access claims. Reconciliation only to a scoped road report after all three agree with fresh dates; no site open claim. No tribal or parking eligibility inference.

## Implementation
Add five bounded research requests to existing manual probe, no new schedule or public runtime. Exact point response verification, named road paragraph parsing, conflict and stale evidence tests. Existing safe-null recommendation preserved. Update Sentinel pin only following owner CI/live/review and separate Sentinel review. First daily monitoring verification remains outstanding. No paid service or new route.