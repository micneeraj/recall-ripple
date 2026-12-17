# Design: Recall Ripple

The locked system. Hallmark reads this first; the issue panel and the setup page share it. Change it on purpose.
Scope: app screen (a panel inside Jira, not a website). No hero, no stock photos, no marketing sections, no load animation.

## System
- Genre: modern-minimal. Shape: app screen. Theme: Atlassian (design tokens win over any Hallmark theme, palette or font).
- Signature: the Then / Now pair. Two evidence cards on one row, the same lot named between them.
- Hero line (AVID only, in the verdict area): "Same kit. Same lot. The old decision no longer holds."
- Light and dark mode come from Atlassian tokens. The app calls `view.theme.enable()` so tokens follow Jira's mode. No second palette.

## Tokens
Every colour is an Atlassian token (`--ds-*`) mapped once at `:root` to a role name. Literal fallbacks live only in that block.
```css
:root {
  --rr-surface: var(--ds-surface, #fff);            --rr-surface-raised: var(--ds-surface-raised, #fff);
  --rr-surface-sunken: var(--ds-surface-sunken, #f7f8f9);
  --rr-text: var(--ds-text, #292a2e);               --rr-text-subtle: var(--ds-text-subtle, #505258);
  --rr-border: var(--ds-border, #0b120e24);         --rr-link: var(--ds-link, #1868db);
  --rr-focus: var(--ds-border-focused, #4688ec);
  --rr-danger-bg: var(--ds-background-danger, #ffeceb);   --rr-danger-text: var(--ds-text-danger, #ae2e24);
  --rr-warn-bg: var(--ds-background-warning, #fff7d6);    --rr-warn-text: var(--ds-text-warning, #7f5f01);
  --rr-ok-bg: var(--ds-background-success, #dcfff1);      --rr-ok-text: var(--ds-text-success, #216e4e);
  --rr-info-bg: var(--ds-background-neutral, #091e420f);
  --rr-primary: var(--ds-background-brand-bold, #1868db); --rr-on-primary: var(--ds-text-inverse, #fff);
}
```
- Fonts: Jira's own. `--rr-font: var(--ds-font-family-body, "Atlassian Sans", ui-sans-serif, system-ui, sans-serif)`. One family. Numbers (lots, catalogue numbers) use tabular numerals, not a mono face.
- Type scale ratio 1.125: 12 / 14 (body) / 16 (verdict line is 20, semibold). Labels are body face, sentence case, one step smaller, untracked.
- Space: 4px base (4, 8, 12, 16, 24). Radius: 3px controls, 8px cards (`var(--ds-radius-medium)` when present). Control height 32px, hit target 44px on touch.
- Motion: state only, 120ms opacity/transform on the audit disclosure. `prefers-reduced-motion` removes it. Never `transition: all`.

## Issue panel layout (top to bottom)
1. Verdict line, one sentence, with a text label and an icon shape (never colour alone).
2. Then and Now cards, side by side (stack under 520px): date, exact quote, source link. Quote text is only ever the verified quote.
3. What broke: the failed assumption, one plain sentence.
4. Affected: kit, catalogue number, lot, in a small table.
5. Action needed, then Approve and Reject. Both open a short form with a required reason.
6. Who and when: "Saved verdict made <time> by <Recall Ripple agent | code | person>".
7. Audit timeline, collapsed by default (disclosure button, keyboard operable).
- Demonstration label on every decision issue: "Reconstructed from public FDA notices for demonstration. Not a real company's internal record."

## Controls
- Primary: `--rr-primary` fill, `--rr-on-primary` text, 3px radius, 32px. Secondary: bordered, same size. One destructive-looking style is not used: Reject is secondary, never red.
- Focus: 2px `--rr-focus` outline with 2px offset, `:focus-visible`, instant.

## States (each region that loads data)
Loading (skeleton in the shape of the cards) · Empty (what belongs here and the one action) · Error (what broke and what to do) · Full. Plus verdict states: Checked, no change needed (STILL_HOLDS) · Not enough evidence · Pending review · Approved / Rejected with the person's reason.

## Tone
Calm, factual. No alarm colours for the stent graft case (three patients died): same neutral treatment, no animation, no dramatic copy.

## Exports
Tokens live at the top of `static/panel/src/panel.css`.
