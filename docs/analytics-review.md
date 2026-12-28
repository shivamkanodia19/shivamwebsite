# Weekly analytics review

What to ask PostHog each week, and how to turn the answers into site changes. Read-only: no change to
PostHog, no merge and no push to `main` without the owner's word.

## What is recorded

| Event | Says |
| --- | --- |
| `$pageview` | a page was opened (home, projects, the case pages, pitch) |
| `page_time` | `page_id`, active `active_milliseconds`, deepest `scroll_percent`; several per visit, so sum the time and take the max scroll per session |
| `section_time` | active time with a section at reading height, by `page_id` and `section_id` |
| `demo_used` | first use of a demo on that page visit |
| `project_opened`, `element_clicked`, `resume_viewed`, `contact_clicked` | clicks |

Time counts only while the tab is visible and the visitor has moved, scrolled or typed in the last 45 seconds.
`section_engaged` is the older home page signal and misses visits under 10 seconds; prefer `page_time`.
`page_time`, `section_time`, `demo_used` and `/projects` page views start with the release that added this file.
Visits from a browser that opened the site once with `?me` are not recorded.

## Queries (HogQL, last 7 days against the 7 before)

```sql
-- Visits and where they came from
SELECT coalesce(nullIf(properties.$referring_domain, ''), 'direct') AS source, uniq(properties.$session_id) AS visits
FROM events WHERE event = '$pageview' AND timestamp > now() - INTERVAL 7 DAY GROUP BY source ORDER BY visits DESC
```

```sql
-- Time and depth per page
SELECT page, count() AS visits, round(median(seconds)) AS median_seconds, round(median(depth)) AS median_depth
FROM (
  SELECT properties.page_id AS page, properties.$session_id AS session,
    sum(toFloat(properties.active_milliseconds)) / 1000 AS seconds, max(toFloat(properties.scroll_percent)) AS depth
  FROM events WHERE event = 'page_time' AND timestamp > now() - INTERVAL 7 DAY GROUP BY page, session
) GROUP BY page ORDER BY visits DESC
```

```sql
-- Time per section
SELECT properties.page_id AS page, properties.section_id AS section, uniq(properties.$session_id) AS readers,
  round(sum(toFloat(properties.active_milliseconds)) / 1000 / uniq(properties.$session_id)) AS seconds_each
FROM events WHERE event = 'section_time' AND timestamp > now() - INTERVAL 7 DAY GROUP BY page, section ORDER BY readers DESC
```

```sql
-- What gets clicked
SELECT event, coalesce(properties.project_name, properties.element_id, properties.placement, properties.channel, properties.page_id) AS what,
  uniq(properties.$session_id) AS visits
FROM events WHERE event IN ('project_opened', 'element_clicked', 'resume_viewed', 'contact_clicked', 'demo_used')
  AND timestamp > now() - INTERVAL 7 DAY GROUP BY event, what ORDER BY visits DESC
```

## Reading it

- Say how many visits the numbers rest on. Under about 30 in the period, report what happened and call it a hint, not a finding.
- Compare with the week before, and with the same page before and after the last release.
- Suggest at most three changes. Each names the number behind it and what should move if it works.
- Do not try to work out who a visitor is.
