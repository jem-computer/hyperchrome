# Remove Legacy Environments

Verification tier: Tier 3
Reason: This removes public environment data, image-picker options, obsolete renderer branches, static preview assets, and the persisted-value fallback path.
Run: `npm run ai:check`, focused preset/schema/adapter/environment tests, `npm run typecheck`, `npm run build`, `npm run verify:quick`, and focused browser verification of the eight-chip picker plus legacy-value recovery.
Skip: The full performance checkpoint is not required because this pass deletes options and renderer branches without increasing texture resolution, shader work, or interaction workload.

## Product decision

- The Environment picker contains only Desert Chrome 01, Desert Chrome 02, Blue Sea, Pink Cloud, Blue / Red, 80s, Gold, and Hot Sunset.
- Desert Chrome 01 is the default reflected world for the reusable library, fresh playground state, section reset, and invalid legacy environment ids.
- Existing persisted settings that already select one of the eight ChromeTone environments remain intact. Removed ids recover to Desert Chrome 01 without requiring a full persistence reset.
- The five legacy WebP thumbnails and their renderer-specific tint/fallback branches are deleted; historical plans and worklog entries remain historical evidence rather than current product options.

## Implementation

1. Reduce `infiniteChromeEnvironmentPresets` to the eight ChromeTone worlds and derive the reusable default preset from Desert Chrome 01.
2. Reduce the Toolcraft image picker to the eight generated color chips and align every Environment/Mountain default with the same Desert Chrome 01 settings.
3. Normalize unknown or removed environment ids at the Toolcraft-to-library boundary and repair persisted state on mount.
4. Remove legacy-only mountain coloring, atmosphere tints, and static thumbnail assets.
5. Update focused tests and `docs/toolcraft/agent-worklog.md`, then verify the real picker and fallback behavior in the running browser.
