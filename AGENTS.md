<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

# VANTA — PROJECT-SPECIFIC DEVELOPMENT INSTRUCTIONS

## 1. Project Identity

This repository is the standalone VANTA fashion e-commerce application.

Brand: VANTA  
Website: vanta.shopping

This is a premium fashion and streetwear shopping experience built around interactive visual storytelling and modern e-commerce functionality.

The project is built using Next.js, React, TypeScript and Tailwind CSS.

The existing package configuration is the source of truth for installed versions and dependencies.

### Authoritative Project Directory

The authoritative project root is:

`C:\Users\Kader\Desktop\vanta-new`

All development must happen inside this directory.

The previous Claude worktree has been deleted. Do not reference, recreate, use or depend on the old worktree.

Before performing development work:
- Verify the current working directory.
- Verify that package.json belongs to this project.
- Verify the current Git branch when relevant.
- Make sure the development server is running from the authoritative directory.

Never modify a different checkout of VANTA accidentally.

Do not create another project or worktree unless explicitly requested.

---

## 2. Product Vision and Design Direction

VANTA is not intended to look like a conventional e-commerce template.

Its primary experience is inspired by the interactive fashion presentation demonstrated by MANTO / Samana Studio.

The intended experience includes:

- Cinematic fashion runway with walking models.
- Interactive model navigation.
- Dynamic IN THIS LOOK product presentation.
- Individual garment purchasing.
- Animated fly-to-bag interactions.
- Interactive horizontal clothing rail.
- Individual garment presentation.
- Empty hanger interactions.
- Editorial brand storytelling.
- Interactive fabric presentation.

The reference inspires the interaction concepts, not the branding.

Never copy MANTO's logo, product names, branding or proprietary visual assets.

### Visual Philosophy

VANTA should feel:
- Premium.
- Minimalist.
- Editorial.
- Contemporary.
- Cinematic.
- Fashion-focused.
- Visually distinctive.

Prioritize:
- Strong typography.
- Generous whitespace.
- High-quality garment presentation.
- Consistent spacing.
- Refined animations.
- Smooth transitions.
- Clear product information.

Avoid:
- Generic e-commerce templates.
- Generic SaaS dashboard aesthetics.
- Excessive gradients.
- Unnecessary shadows.
- Excessive rounded cards.
- Cluttered layouts.
- Unnecessary decorative elements.

The products and fashion presentation must remain the primary visual focus.

Do not make major design-direction changes without a clear technical or visual reason.

---

## 3. Technical Standards

- Follow the existing project architecture.
- Use TypeScript consistently.
- Use reusable React components.
- Maintain separation between presentation, business logic and data.
- Prefer server components where client-side interaction is not required.
- Use client components only where interaction or browser functionality requires them.
- Avoid unnecessary dependencies.
- Avoid duplicated functionality.
- Maintain readable and maintainable code.
- Reuse existing utilities and components where appropriate.

Before implementing unfamiliar Next.js APIs, consult the installed version-matched documentation.

For styling, respect the installed Tailwind CSS version and its actual configuration.

Never introduce incompatible CSS syntax or configuration.

Important CSS rule:

All CSS @import statements must appear before ordinary CSS rules. Do not append Google Fonts imports or other stylesheet imports at the bottom of globals.css.

Prefer a maintainable font-loading strategy compatible with the installed Next.js version.

Do not replace existing global styles unnecessarily.

---

## 4. E-Commerce Architecture

The runway, clothing rail, product presentation and shopping cart must operate as one cohesive application.

### Product Data

Maintain a single canonical product record.

Different sections must reference the same product instead of creating duplicate product definitions.

A product may appear:
- In a runway look.
- In the clothing rail.
- In a product detail presentation.
- In the shopping bag.

Its information must remain consistent across all sections.

### Cart

Maintain one shared cart system.

Cart operations must support:
- Product variants.
- Selected sizes.
- Quantity changes.
- Product removal.
- Subtotal calculations.
- Cart persistence.
- Correct product identification.

### Mock Data

Use structured mock data while production backend integration is unavailable.

Keep mock data clearly separated from actual business data.

Never present invented product availability, pricing or inventory as verified real business information.

Do not create fake payment processing.

---

## 5. Assets and Human Intervention

Some visual elements require assets that cannot be created simply through application code.

Examples:
- Transparent-background walking model videos.
- Actual VANTA product photography.
- Garment cutout images.
- Fabric photographs.
- Brand logos and typography assets.

Use documented placeholders until actual assets are provided.

Do not let missing assets prevent development of independent functionality.

Maintain a HUMAN ACTION REQUIRED document containing:
- Required asset.
- Purpose.
- Recommended format.
- Recommended dimensions.
- Current placeholder.
- Required human action.

Never silently replace an intended feature with an unrelated generic image.

Do not claim that placeholder footage or photography is final production content.

---

## 6. Development Workflow

For every development task:

### Before coding

1. Inspect the relevant existing implementation.
2. Understand related components and dependencies.
3. Read the applicable installed Next.js documentation.
4. Identify possible side effects.
5. Implement the smallest appropriate architectural change.

### During coding

1. Preserve existing working functionality.
2. Follow established design conventions.
3. Avoid unrelated refactoring.
4. Keep components modular.
5. Handle loading, error and empty states.
6. Consider desktop and mobile behavior.

### After coding

Run the relevant available checks:

- TypeScript validation.
- Production build.
- Linting, if configured.
- Browser console inspection.
- Actual interaction testing.

Verify the application in a real browser whenever UI changes are involved.

Do not consider a successful build sufficient proof of visual correctness.

Verify that the browser is displaying the application from the correct project directory and development server.

Do not rely exclusively on curl responses or the presence of expected text in generated HTML to claim that a visual feature works.

---

## 7. Visual Quality and Interaction Standards

Visual quality matters as much as technical correctness.

For significant UI changes, verify:

- Desktop layout.
- Mobile layout.
- Typography.
- Spacing.
- Alignment.
- Image proportions.
- Animation timing.
- Hover states.
- Touch interactions.
- Loading states.
- Empty states.

For animation:
- Keep transitions smooth.
- Avoid unnecessary motion.
- Prevent layout shifts.
- Handle interrupted animations.
- Respect reduced-motion preferences.

The website must remain functional when video or animation assets fail to load.

Do not sacrifice usability or performance for visual effects.

---

## 8. Development Priorities

Prioritize the following core experience:

1. Interactive runway.
2. Dynamic product presentation.
3. Size selection.
4. Shopping bag and fly-to-bag animation.
5. Interactive clothing rail.
6. Garment selection and empty hanger interaction.
7. Editorial brand story.
8. Fabric interaction.
9. Responsive refinement.
10. Production e-commerce integration.

Avoid spending time polishing secondary sections while important core interactions remain unfinished.

---

## 9. Honesty and Reporting

Never report a feature as complete merely because its component has been created.

Distinguish between:

- Implemented in code.
- Successfully compiled.
- Verified in a browser.
- Interaction tested.
- Production-ready.

After significant development work, provide:

1. What changed.
2. Files created or modified.
3. Dependencies added.
4. Tests performed.
5. Features actually verified.
6. Remaining problems.
7. Human actions required.

Never claim visual verification if you only inspected source code or terminal output.

If something fails, investigate the root cause instead of hiding the error with a workaround.

---

## 10. General Working Rules

- Do not rebuild the application unnecessarily.
- Do not replace the existing stack without justification.
- Do not introduce unrelated features.
- Do not remove working functionality.
- Do not use unverified production claims.
- Do not leave known build errors unresolved.
- Do not stop at planning when implementation is requested.
- Do not repeatedly ask for permission for ordinary engineering decisions.
- Clearly identify genuine human blockers.
- Preserve project stability throughout development.

The objective is to build and maintain VANTA as a premium, visually distinctive, reliable fashion-commerce application.
