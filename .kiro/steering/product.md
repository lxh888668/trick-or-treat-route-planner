# Product steering — BooRoute

## One-liner

BooRoute plans a safer, higher-yield trick-or-treat loop: AI-ordered doors, a
0–100 safety score, a candy forecast and a crowd radar, shareable in one link.

## Who it is for

- Parents of 4–11 year olds planning a 45–120 minute loop.
- A second adult joining late ("where are you, we'll meet you").
- Neighborhood groups comparing which streets are worth it tonight.

## The three promises

1. **Safe over sweet.** Safety never silently loses to candy. If the chosen
   priority would push the route under a B grade, say so.
2. **Numbers you can interrogate.** Every score opens into factors with plain
   language. No black boxes, no "AI says so".
3. **Ready in 20 seconds.** Defaults produce a good route on first load. No
   signup, no geocoding, no API key required.

## Product rules

- Never claim a street is safe. Scores are a planning aid; copy must say so.
- Never present simulated crowd data as live. The badge says "simulated" in the
  UI, in the README and in the Devpost copy.
- Candy is an estimate with a range, never a single guaranteed number.
- Children's data is not collected. Share links contain route intent only.
- Accessibility is a filter, not a footnote: stairs can be excluded, and
  non-sidewalk streets are flagged in the safety report.

## Voice

Warm, dry, specific. Halloween flavour in the chrome ("brewing your route"), plain
language in the substance ("no sidewalk, walk single file"). Never spooky about
risk.

## What BooRoute is not

- Not turn-by-turn navigation. Legs are straight-line estimates and labelled.
- Not a live city feed. Crowd is a documented simulation.
- Not medical or allergy advice.
- Not a social network. No accounts, no comments, no follower graph.

## Success signals (hackathon scope)

- A judge can generate, inspect and share a route without reading docs.
- The safety card makes someone say "I didn't think about the sidewalk".
- The demo video's 15-second highlight (route + score + share) lands without
  narration.
- Every number on screen traces to a formula in `.kiro/specs/.../design.md`.

> AI生成
