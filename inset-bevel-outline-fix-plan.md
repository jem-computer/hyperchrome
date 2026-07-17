# Inset Bevel Outline Fix Plan

Verification tier: Tier 3
Reason: This changes the topology assembled by the WebGL text renderer and must preserve the original glyph outline across deep one-point-perspective extrusions.
Run: `npm run ai:check`, focused geometry tests, `npm run verify:quick`, app and library production builds, then a real-browser comparison at the reported Inset, Depth, Vanishing Pull, and Vanishing Point settings with a bounded camera orbit.
Skip: The full performance checkpoint is not required because this is a post-first-working geometry-correctness repair with no new animation loop, export path, or performance complaint.

1. Replace the stock inset shell with three explicit surfaces: the untouched original-outline extrusion wall, a front chamfer that slopes inward, and a contracted cap recessed behind the outer rim.
2. Keep one-point perspective on the extrusion body only so the original front outline remains fixed while the tail converges toward the vanishing point.
3. Add geometry-level regression coverage proving the outer rim retains the source glyph bounds, the recessed cap is smaller, the recess has the authored depth, and all face pieces retain the face material group.
4. Verify the annotated failure case in the live Toolcraft playground and record the implementation and evidence in the project worklog.
