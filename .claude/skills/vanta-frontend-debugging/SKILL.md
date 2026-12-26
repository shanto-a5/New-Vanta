---
name: vanta-frontend-debugging
description: >
  Debug frontend rendering issues in the VANTA Next.js application.
  Handle image loading errors, React hooks violations, CSS parsing issues,
  GSAP animation bugs, and responsive layout problems.
  Must be activated when: frontend rendering fails, images don't appear,
  React hooks error occurs, CSS warnings surface, GSAP interactions break,
  or responsive behavior is incorrect.
---

# VANTA Frontend Debugging Skill

This skill documents the permanent lessons from the frontend debugging incident
and provides a systematic approach to diagnosing and fixing frontend issues
in the VANTA project.

---

## Skill Section A: Establish Project Context

### Always verify before debugging:

- [ ] Correct project root: `C:\Users\Kader\Desktop\vanta-new`
- [ ] Git repository and branch: `main`, branch is clean
- [ ] Relevant source files identified and opened
- [ ] Dependencies (next, react, tailwind, gsap) are installed
- [ ] Asset paths are verified against actual filesystem locations

### The authoritative VANTA root:

`C:\Users\Kader\Desktop\vanta-new`

**Do NOT use the obsolete Claude worktree path:**
`C:\Users\Kader\Desktop\vanta-new\.claude\worktrees\objective-borg-bc07a8`

This worktree has been deleted. All development must happen in the
authoritative project root.

### How to verify:

```bash
# Confirm you are in the right directory
cd C:\Users\Kader\Desktop\vanta-new

# Confirm git repository and branch
git status
git branch

# Confirm you're not in a worktree
git worktree list 2>/dev/null || echo "No worktrees"
```

### Inspect the relevant files:

| File | Purpose |
|------|---------|
| `app/layout.tsx` | Root layout, font configuration, metadata |
| `app/globals.css` | Global styles, Tailwind theme |
| `next.config.ts` | Next.js configuration (images, etc.) |
| `data/runway.ts` | Runway look data, model images |
| `data/products.ts` | Product catalog |
| `components/runway/*.tsx` | Runway components |
| `components/products/*.tsx` | Product components |
| `components/CartIndicator.tsx` | Cart display |
| `components/navigation/Nav.tsx` | Navigation bar |
| `public/assets/looks/` | Model and flatlay images |

---

## Skill Section B: Asset Debugging

### Before changing an image component:

### 1. Verify the asset exists

```bash
# Check the actual filesystem location
ls -la C:\Users\Kader\Desktop\vanta-new\data\*.jpg
ls -la C:\Users\Kader\Desktop\vanta-new\public\assets\looks\look-01\
```

### 2. Verify its actual filesystem location

Image files should be in `public/assets/looks/look-XX/`:
- `original.jpg` - Full source image
- `model.webp` - Cropped model (left half)
- `flatlay.webp` - Cropped flat lay (right half)

### 3. Verify its image format

```bash
# Use Node to verify
node -e "const sharp = require('sharp'); const meta = await sharp('path/to/file').metadata(); console.log(meta)"
```

Valid formats: webp, png, jpeg

### 4. Verify its contents are valid

```bash
# Check that the browser can actually render it
curl -s -o /dev/null -w "%{http_code}" "http://localhost:3000/_next/image?url=..."
```

### 5. Verify that the URL resolves

```bash
# Check Next.js serves it correctly
# The image should appear in browser without 404 errors
```

### 6. Verify that the browser successfully displays it

- Open http://localhost:3000
- Verify model images display without broken image icons
- Check browser console for image errors
- Verify all 11 looks display correctly

### Understand how Next.js serves the `public` directory:

- `public/assets/looks/look-01/model.webp` becomes
- `/_next/image?url=/assets/looks/look-01/model.webp&w=640&q=75`
- The path is relative to the project root, not the public directory root
- Images are optimized and served through Next.js image optimization

### For Next.js Image components using `fill`:

- **Ensure the parent has a non-zero width and height**
- **Ensure the positioning context is correct** (use `relative`)
- **Ensure the layout supports the image** (use proper flex/grid)
- **Set appropriate responsive `sizes`**: `sizes="(max-width: 1024px) 100vw, 430px"`
- **Set `priority={position === "center"}`** for the center model
- **Use `placeholder="blur"`** for loading experience
- **Set `className="w-full h-full object-cover object-top"`** on the inner div

### Never suppress warnings without understanding their cause:

- `Error: Parsing CSS source code failed` → Fix CSS @import order
- `Error: Invalid src prop on next/image` → Fix image hostname or path
- `Warning: Each child in a list should have a unique "key"` → Fix key prop
- `Rendered fewer hooks than expected` → Fix hook execution order

---

## Skill Section C: React Hooks

### When investigating hooks errors:

### 1. Inspect the entire component

Open the full component file and read every line. Do not assume.

### 2. Trace every hook call

Count the number of hooks and their positions. Hooks must execute in the same order on every render.

### 3. Identify conditional hook execution

Look for:

- `if` statements that wrap hook calls
- `return` statements before hook calls
- Hooks inside `useEffect` cleanup that may not run
- Hooks inside loops where count varies

### 4. Identify early returns

Look for early return statements that might skip hook execution:

```tsx
// ❌ BAD: Hook after early return
useState(0)
return something ? <div /> : <div />  // useState is still called, but...

// ❌ Also bad: conditional hook execution
if (condition) {
  useState(0)  // Only called on one render path
}
```

### 5. Inspect loops and nested callbacks

Hooks inside:

- `for` loops where count varies
- `map()` callbacks where item count varies
- Event listeners registered conditionally
- `useState` inside callback closures

### 6. Check state-dependent render paths

Different component states may render different JSX, causing different numbers of hooks to execute.

### 7. Check child component mounting and unmounting

When a child component mounts/unmounts, hook execution order may change if the parent re-renders.

### Maintain consistent hook execution order

- Always place hooks at the top level of the component
- Never put hooks inside `if` statements
- Never put hooks inside `return` ternaries
- Never put hooks inside `useEffect` callbacks
- Use feature flags outside component body if conditional rendering is needed

### Never suppress a hooks error without fixing its root cause:

The error `Rendered fewer hooks than expected` will worsen over time and cause unpredictable behavior.

---

## Skill Section D: GSAP and Interactions

### For animation-related bugs:

### 1. Inspect animation lifecycle

- Check `useEffect` cleanup returns
- Verify `tl.kill()` runs on unmount
- Verify no duplicate GSAP timelines
- Check for memory leaks from unremoved listeners

### 2. Inspect GSAP context cleanup

```tsx
// ✅ GOOD: Timeline is killed on unmount
useEffect(() => {
  const tl = gsap.timeline({ paused: true });
  // ... animations
  return () => tl.kill();  // Cleanup runs on unmount
}, []);
```

### 3. Inspect event listeners

- Check `addEventListener` vs `useEventListener`
- Verify listeners are removed on unmount
- Check for stale references in closures

### 3. Check for stale references

- Variables captured in closures that change between renders
- `prev` state in `useState` that may be stale
- Ref values that may be outdated

### 4. Check rapid repeated interactions

- Multiple rapid clicks/swipes may queue multiple animations
- GSAP timelines may overlap
- State may become inconsistent

### 5. Check navigation in both directions

- Swipe left then right should return to start
- Click prev then next should cycle correctly
- Edge cases at first/last item

### 6. Check component mounting and unmounting

- Component unmounts cleanly
- No timers or listeners left after unmount
- State resets appropriately

### An interaction that works once is not sufficient evidence of reliability:

- Test repeated interactions (3-5 cycles minimum)
- Test both directions of navigation
- Test on desktop and mobile
- Test after other component state changes

---

## Skill Section E: Minimal-Change Debugging

### Follow this workflow:

### 1. Reproduce the issue

```bash
# Start the dev server
npm run dev

# Open http://localhost:3000
# Reproduce the exact interaction that triggers the error
```

### 2. Identify the precise failing area

- Read error messages from browser console
- Check terminal output
- Narrow down to specific component or interaction

### 2. Inspect relevant source code

- Read the component file(s) involved
- Trace data flow
- Check prop passing
- Verify state management

### 3. Establish root cause

Identify the exact line and reason:

- Missing image path
- Wrong container dimensions
- Hook order violation
- CSS parsing error
- GSAP timeline issue

### 4. Make the smallest appropriate correction

- One line change if possible
- One file modification
- No unrelated refactoring
- No dependency additions unless necessary

### 4. Verify the result

```bash
# Rebuild and restart
npm run build
npm start

# Verify the fix
# Reproduce the interaction that previously failed
```

### 5. Check for regressions

- Verify other functionality still works
- Run through the full workflow again
- Check all 11 looks display
- Verify product panel syncs
- Verify navigation works both directions

### Do not rewrite entire components unnecessarily

- Only change what's necessary to fix the issue
- Preserve existing working functionality
- Maintain code style and patterns

### Do not modify unrelated files

- Only touch files directly related to the bug
- Do not restructure the entire codebase
- Do not redesign features that are working

### Do not introduce unnecessary dependencies

- Before adding a package, check if existing tools can solve it
- Next.js, React, Tailwind, and GSAP should suffice for most issues

### Do not discard working implementations without evidence

- If it works, keep it
- Only replace with documented reason

---

## Skill Section F: Actual Browser Verification

### Never claim completion solely because:

- TypeScript compiles ✓
- Production build passes ✓
- Development server starts ✓
- HTML contains expected content ✓

### Verify actual browser output:

### Check:

- [ ] Runtime errors in console
- [ ] Network failures (404, 500, etc.)
- [ ] Image loading success/failure
- [ ] Computed dimensions in DevTools
- [ ] User interactions (click, swipe, drag)
- [ ] Responsive behavior (resize browser)
- [ ] Repeated interaction states (navigate 3-5 cycles)
- [ ] No React errors in DevTools Components tab
- [ ] Cart functionality works
- [ ] Navigation between looks works

### For the VANTA runway specifically:

- [ ] Verify all 11 models render
- [ ] Navigate forward through all 3 looks (1→2→3→1)
- [ ] Navigate backwards through all 3 looks (1→3→2→1)
- [ ] Repeat navigation 5+ cycles
- [ ] Verify product panel changes with active model
- [ ] Verify no React errors occur during navigation
- [ ] Verify mouse dragging works
- [ ] Verify touch/swipe works on mobile viewport
- [ ] Check browser console after each interaction cycle

### If browser automation is available, use it:

- Screenshot comparison
- Automated interaction sequences
- Console error monitoring

### If not, explicitly report what was not visually verified:

```
I was able to verify:
- Models 1, 2, 3 render
- Forward navigation works
- Backward navigation works

I was NOT able to verify:
- [List what you could not verify]
```

---

## Skill Section G: Debugging Evidence

Every debugging report must include:

### Original symptom

```
Error message or observed behavior:
- "Image with fill and a height value of 0"
- "Rendered fewer hooks than expected"
- "Invalid src prop on next/image"
- "Error: Parsing CSS source code failed"
- "Model images are not rendering"
- "Stitch demonstration images are failing"
```

### Root cause

```
The exact reason the bug occurred:
- Google Fonts @import at bottom of globals.css
- Next.js Image fill without parent dimensions
- Hook order changed when activeLook switched
- Local images not found at declared paths
- IMAGE-011 duplicate excluded
```

### Evidence

```
File paths, code snippets, git diffs, console output:
- app/globals.css line 1-5: @import statements at bottom
- components/runway/Model.tsx:71: sizes attribute added
- git log: WorkBuddy commit d88cbfc with fix
- curl: local images now return 200
- Browser: all 11 looks display correctly
```

### Files changed

```
List every file modified with git:
- app/globals.css
- app/layout.tsx
- data/runway.ts
- components/runway/Model.tsx
- components/runway/RunwaySection.tsx
- components/runway/Runway.tsx
- scripts/process-images.js (created then deleted)
- public/assets/looks/look-XX/ (11 directories created)
```

### Corrective action

```
The specific fix(es) applied:
- Move Google Fonts @import to top of globals.css
- Add `sizes` attribute to next/image fill
- Create local WebP assets from source data
- Exclude IMAGE-011 duplicate
- Fix hook execution order in RunwaySection.tsx
- Add priority prop to center model Image
```

### Tests performed

```bash
# Commands run to verify the fix
npm run build          # TypeScript + production build
npm start              # Start production server
curl -s http://localhost:3000 | head -5   # Verify 200 response
# Manual browser checks:
# - All 11 looks display
# - Navigation forward/backward works
# - Product panel syncs
# - No console errors
# - Repeated interactions (5+ cycles)
```

### Browser verification

```
What was verified in actual browser:
- Models 1, 2, 3 render correctly
- Forward navigation 1→2→3→1 works
- Backward navigation 1→3→2→1 works
- Product panel syncs with active model
- No React hook errors
- No broken image icons
- Repeated navigation 5 cycles works
- Mouse dragging works
- Touch/swipe works on mobile viewport

What was NOT verified:
- [List any limitations]
```

---

## Skill Section H: Debugging Checklist

### [ ] Correct project root
- [ ] `C:\Users\Kader\Desktop\vanta-new`
- [ ] Confirmed via `git status`
- [ ] Not the obsolete worktree

### [ ] Correct Git branch
- [ ] `main`
- [ ] Branch is clean (`git status` shows no modifications)

### [ ] Relevant source files inspected
- [ ] `app/layout.tsx`
- [ ] `app/globals.css`
- [ ] `next.config.ts`
- [ ] `data/runway.ts`
- [ ] `data/products.ts`
- [ ] `components/runway/*.tsx`
- [ ] `components/products/*.tsx`
- [ ] `components/navigation/Nav.tsx`

### [ ] Existing assets verified
- [ ] `data/*.jpg` files exist (12 files: one.jpg through twelve.jpg)
- [ ] `public/assets/looks/look-XX/` directories exist (11 looks)
- [ ] Each look has: `original.jpg`, `model.webp`, `flatlay.webp`
- [ ] Image formats are valid (verified with sharp)

### [ ] Image paths verified
- [ ] `runway.ts` modelImage paths reference local assets
- [ ] `runway.ts` flatlayImage paths reference local assets
- [ ] No broken remote URLs remain
- [ ] All 11 look Image paths resolve

### [ ] Image responses verified
- [ ] `curl -s http://localhost:3000` returns 200
- [ ] Browser loads without 404 errors
- [ ] No network errors in DevTools
- [ ] All model images display without broken icons

### [ ] Image containers have valid dimensions
- [ ] Parent containers have non-zero width/height
- [ ] `sizes` attribute set on next/image fill
- [ ] No CLS (cumulative layout shift)
- [ ] Object-fit and object-position correct

### [ ] React hooks follow their rules
- [ ] Hooks at top level of every component
- [ ] No hooks inside `if` statements
- [ ] No hooks inside ternaries
- [ ] Consistent hook execution order
- [ ] No "Rendered fewer hooks than expected" error

### [ ] No runtime exceptions
- [ ] Browser console has no JS errors
- [ ] No GSAP errors
- [ ] No image loading errors
- [ ] Application starts and runs

### [ ] No broken network requests
- [ ] No 404 errors in Network tab
- [ ] No 500 errors in Network tab
- [ ] All image URLs resolve
- [ ] No external dependencies failing

### [ ] Repeated interactions work
- [ ] Navigate forward 5+ cycles
- [ ] Navigate backward 5+ cycles
- [ ] Both directions work
- [ ] Product panel syncs each cycle
- [ ] No state corruption

### [ ] Responsive behavior checked
- [ ] Desktop viewport (1440px+)
- [ ] Tablet viewport (768-1024px)
- [ ] Mobile viewport (360-430px)
- [ ] No horizontal overflow
- [ ] Layout shifts avoided

### [ ] Production build passes
- [ ] `npm run build` exits 0
- [ ] TypeScript compiles without errors
- [ ] No warnings about missing images

### [ ] Actual browser behavior verified
- [ ] Opened http://localhost:3000
- [ ] Verified visual output
- [ ] Verified interactions
- [ ] Checked DevTools Performance and Console tabs

---

## Skill Section I: When to Invoke This Skill

### Automatically invoke `/vanta-frontend-debugging` when:

- The user reports: "images aren't rendering"
- The user reports: "React hooks error"
- The user reports: "CSS parsing error"
- The user reports: "GSAP animation broken"
- The user reports: "responsive layout broken"
- The browser console shows image errors
- The terminal shows build warnings
- The user asks: "Why is the runway not showing models?"
- The user asks: "How do I fix the React hooks error?"
- The user asks: "My images are broken, help"

### Manually invoke when:

- Debugging any frontend issue in VANTA
- Investigating image loading problems
- Fixing React hooks violations
- Resolving CSS @import errors
- Troubleshooting GSAP interactions
- Verifying responsive behavior
- Recovering from asset path changes

### Do NOT invoke when:

- The user requests new feature development
- The user requests design changes
- The user requests new pages or routes
- The user requests performance optimization without bugs
- The user requests unrelated code reviews

---

## Skill Section J: How to Invoke

### Via slash command:

```
/vanta-frontend-debugging
```

### Or explicitly in conversation:

```
Hey, I'm having issues with image loading in the VANTA runway.
Please invoke the vanta-frontend-debugging skill to help diagnose and fix.
```

### The skill will:

1. Verify the active project root
2. Inspect relevant source files
3. Check asset paths and validity
4. Identify root causes
5. Recommend minimal corrective actions
6. Guide through verification steps
7. Ensure browser consistency

---

## Skill Section K: Files Created

| File | Purpose |
|------|---------|
| `.claude/skills/vanta-frontend-debugging/SKILL.md` | The skill file itself |
| `.claude/skills/vanta-frontend-debugging/` | Skill directory (may contain supporting files) |

### Skill file location:

`C:\Users\Kader\Desktop\vanta-new\.claude\skills\vanta-frontend-debugging\SKILL.md`

### How to access:

```
.readme .claude/skills/vanta-frontend-debugging/SKILL.md
```

Or invoke via:

```
/vanta-frontend-debugging
```

### The skill is now permanent and reusable:

- Future VANTA development can reference this skill
- New team members can learn from the documented lessons
- The lessons from the WorkBuddy debugging incident are preserved
- Similar incidents in the future can follow this systematic approach

---

## Skill Section L: Confirmation

### The committed working implementation remains intact:

The following files and their contents reflect the successful debugging fix:

- `app/layout.tsx` - Font configuration, metadata with "eleven-look" description
- `app/globals.css` - Global styles with proper @import order
- `data/runway.ts` - 11 unique runway looks with local image paths
- `data/products.ts` - Product catalog with BDT pricing
- `components/runway/Model.tsx` - Model image rendering with fill+sizes
- `components/runway/Runway.tsx` - Navigation and model positioning
- `components/runway/RunwaySection.tsx` - Section container and product panel
- `components/ProductPanel.tsx` - Product display
- `components/navigation/Nav.tsx` - Navigation bar
- `public/assets/looks/look-XX/` - 11 look directories with assets
- `scripts/process-images.js` - Created then cleaned up (not in git)

**The production build passes and the server returns 200 OK.**

The VANTA frontend debugging skill has been permanently encoded and can be
invoked anytime to diagnose and fix similar frontend issues.