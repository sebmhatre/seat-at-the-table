# Art review: style tiles (session 3, B2)

Screenshots of `/dev/style-tiles/` at phone (360 px) and desktop (1280 px) width, light and dark. Retake them with:

```
ART_REVIEW=1 npx playwright test tests/e2e/art-review.spec.ts
```

## What I fixed after the first review

- **All three:** the start of 2027 and the Crisis profile looked almost the same (today is already gloomy). The world now spreads out the low end of the mood, adds fires and smoke when the world is in danger, and tilts the bridge halves when trade and calm fail. A third tile, the Steered profile, shows the full range.
- **Paper cut:** the silos read as gnomes in party hats. They are now missiles rising out of open silo hatches. Chairs were thin posts; they are now chairs.
- **Ink line:** the sun and a cloud overlapped into a smudge; they are apart now. The water hatching was too dense and swamped the bottom third; it is lighter.
- **Isometric blocks:** the sea filled the whole frame and the colours were muddy; the sea is smaller, the light palette brighter, and the flood overlay lighter. The two silos were stacked on top of each other; they now stand either side of the table.
- **Page:** uneven caption heights stretched one frame and left a pale band under a failure tile; grids now align to the top.

## Honest assessment

| | Paper cut (A) | Ink line (B) | Isometric blocks (C) |
|---|---|---|---|
| Reads at 360 px | Best: big flat shapes, strong silhouettes | Good for topics; the world gets busy (many thin lines) | Topics fine; small details (table, windows, bridge) get lost |
| Shows a changing world | Strong: colour, fire, water, turbines and towers all read | Medium: mostly the accent colour and fires | Strong in colour; the city's shape changes less |
| Light and dark | Both good | Both good; dark mode is striking | Light good; dark is murky in the Crisis profile |
| Cost to draw 54 pictures | Low to medium | Low (line art is quick to draw in code) | High (isometric geometry for every picture) |
| Character | Warm and friendly | Thoughtful, editorial, serious | Playful, game-like |

**Recommendation: A, paper cut.** It is the most legible at phone size, carries the most visible change in the world, and is affordable to draw for all 54 briefs. B is a good second if you want a more serious, editorial tone.

**Weakest pieces still on the sheet:** the isometric nuclear table (too small to read at 360 px), ink line's world at phone size (busy), and the success seal in A and B (a small dot that is easy to miss; Part C would make the outcome motif larger).

## Session 3, Part C and session 4: the picture set

Screenshots now cover the game at 360 pixels (`game-*.png`), the world profiles (`scenes-profiles-*.png`) and the full gallery at phone and desktop width, in light and dark (`gallery-*.jpg`). Retake them all with `ART_REVIEW=1` and the spec above.

What session 4 changed, after a review at phone size in both themes:

- **Dark mode:** the "ink" colour (tables, outlines, silo hatches, server racks) was nearly the same as the dark background, so objects vanished. Dark mode now uses a lighter slate ink. This touched every picture.
- **Redrawn:** N2S (a stepped mine pit under hills, a ship at the shore, a large phone and battery whose charge follows the outcome), N3S (a moonlit village; lit windows follow the outcome, and failure drops the power line), C3 (a port crane lifting the chimney-marked container over the stacks), N5O (a data centre with a stream of coins into one stack, or several on success), I4 (a speaker's stand, a large ballot box and banknotes; success locks the money away, failure sends it towards the box), C1 (a road into the distance through two trench lines with wire and a barrier).
- **Era cards:** each era now has its own season over the live world (snowy dawn, spring blossom, golden midday field, autumn trees, dusk lights), and stronger light from cool dawn to warm dusk.
- **Earlier in Part C:** the leak, AI-law-delay and flare-up pictures were enlarged, the returning chair in "rejoin" became amber, and a certain option c gained a fence.

**Weakest pictures now, honestly:** the flare-up ships are still small at 360 px; the story T6 and T7 panels are clear but plain; and the ending scenes reuse the world scene, so Steered and Hollow endings differ mainly in the tower and sparkle. These are the best candidates for commissioned art (one line each in `content/images.yaml`).
