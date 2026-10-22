# Plan (summary)
Six sessions: 1 gate and foundation, 2 playable without art, 3 look and feel (style tiles, illustration system, text transitions, upgraded world scene), 4 illustration set, 5 polish and hardening, 6 content review and release.
Changes from the prototype: all text in YAML under content/ (one file per topic, one per debate/event); mechanics in model/; no "how a game works" screen (three one-time hints instead: first answer, first roll, first capital change); illustrated story intro of about ten panels with line-by-line text transitions; no futures named or described until the ending, and no mid-game futures gauge (setting showFuturesGauge: false).
Where text lives: content/ui.yaml, story.yaml, trends.yaml, eras.yaml, clusters.yaml, dials.yaml, capital.yaml, futures.yaml, ending.yaml, images.yaml, debates/<id>.yaml, events/<id>.yaml. Picture slots in images.yaml map to files in assets/ with alt text.
Hosting: local first (dev and preview with --host), then a free static host. Build output is a static folder with a relative base path.

## Where every piece of text lives
content/
  ui.yaml          buttons, labels, hints, error messages
  story.yaml       illustrated intro: one entry per panel (text, image, transition)
  trends.yaml      the eight trends, with the debates each feeds
  eras.yaml        era names, years, two mood versions of each briefing
  clusters.yaml    five status bars and the words Fragile, Mixed, Solid
  dials.yaml       16 dials: name, meaning, low, mid, high wording
  capital.yaml     political capital messages
  futures.yaml     the four futures (shown only at the end)
  ending.yaml      ending templates, luck lines, share text
  images.yaml      every picture slot: file, alt text, caption
  debates/N1.yaml  one file per debate (21)
  events/pandemic.yaml  one file per event (16)
model/
  dials.json, cards.json, events.json, params.json   odds and effects only
Rules: ids never change; every picture is a slot in images.yaml; npm run check:content reports problems in plain English; saved text changes appear in npm run dev within a second.
