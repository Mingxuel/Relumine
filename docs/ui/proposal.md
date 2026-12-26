# Relumine UI Proposal

> v0.1 · For review

English | [简体中文](proposal.zh-CN.md)

## 0. What to review first

1. **Overall information architecture**: Home → five-step workspace → output. Does this match what you expect?
2. **Main workspace layout**: top step bar + left panel + center 3D viewport + right inspector + bottom timeline.
3. **Whether Step 3 "Stage" is the main workspace**: shot overview (god view) + 3D director stage.
4. **The simple mode / pro mode split**, and what the first batch of UI work (P0) should include.
5. **Terminology**: each cut segment on the timeline is a "Shot"; a reusable spatial asset is a "Set". This avoids mixing them up with the word "scene".

## 1. Design goals

**In one sentence: CapCut's shell, a director's desk inside.**

- **Familiarity**: four-zone layout, bottom timeline, drag and drop, context menus, undo/redo, keyboard shortcuts — close to the CapCut feel so users do not have to learn another tool.
- **Simple by default**: each screen shows only what matters right now; advanced parameters fold under "More" or Pro mode.
- **See results early**: cleaning runs automatically after import with a before/after comparison; analysis results stream in; 3D previs is immediately viewable with low-poly proxies.
- **User stays in control**: character card confirmation, global vs. per-shot scope, a preview of the final prompt and card bundle; every edit can be undone and is auto-saved.
- **Same UI on web and desktop**: Electron and the web version share one interface; differences are only in local capabilities (local modules, local files, Blender).
- **Low-end friendly**: 3D uses only proxy models and simplified materials; heavy computation goes to background jobs, remote modules, or the cloud.

**Not in v1**: mobile layouts, a full NLE (transitions, curve grading, multicam), DCC-level modeling, a public component storefront (after P2).

## 2. Information architecture

```text
Home
├─ New project ── select target AI video model → import video → Workspace
├─ Open project ── Workspace
├─ Module center
└─ Settings / language
Workspace
├─ ① Ingest    Import and cleaning
├─ ② Analyze   Analysis, confirm character and set cards, auto-build 3D assets
├─ ③ Stage     Shot overview + 3D director stage (god-view editing)
├─ ④ Prompt    Pick a prompt-scheme component, compile the final prompt + cards
└─ ⑤ Deliver   Final plan list, export, optional API generation / 3D rendering
```

The top step bar is not a strict one-way wizard: completed steps can be revisited at any time.

**Gate rules (as already agreed)**

- ② → ③ is a hard gate: the user must confirm character cards. If other character cards are still unconfirmed, "Next" opens a prompt that guides the user to confirm them.
- Other steps are soft gates: low confidence is highlighted in yellow with a note, but does not block progress.
- Before ④ → ⑤, if some shots have no prompt scheme selected, show a hint and allow applying the film-wide default in one click.
- The target AI video model (including version) must be chosen **when creating the project**. It can later be changed in project settings, but the app warns first and recompiles downstream results.

**Terminology (UI copy)**

| Term | Meaning |
|---|---|
| Shot | One continuous segment on the timeline, matching one cut in the source video |
| Set | A reusable physical-space asset; one set can be referenced by many shots |
| Character / Object / Set card | Reusable cards in the asset library |
| Prompt scheme | A prompt-writing and look template for one target model, chosen in Step 4 |
| Renderer | An optional 3D output backend (Three.js / Blender / cloud / neural rendering) |

## 3. Main workspace shell

![Main workspace wireframe](wireframe-main.svg)

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│ ← Projects   Relumine / Zhang's Wedding   已保存  ①导入 ②解析 ③场景 ④方案 ⑤输出  ↶ ↷  Tasks●2  Export │
├──────────────────┬──────────────────────────────────────┬───────────────────┤
│ Left panel 240–360│ Center viewport (flexible)          │ Inspector 280–400 │
│                   │  [Director view] [Camera view]  Original ○                │
│ Asset library /   │                                      │ Mother · Character instance │
│ shot list         │      3D previs / source / plan preview│ [This shot] [Global] │
│                   │      (Previs only — not final look)  │ Identity 🔒  Body  │
│                   │  ▶ 00:12.5 / 02:31                   │ Appearance  Wardrobe  Performance │
├──────────────────┴──────────────────────────────────────┴───────────────────┤
│ ▶ 00:12.5  Zoom [− ─────●──── +]  [Fit]              [Simple mode ▾]       │
│ Shots   [01][02][03][04][05]…[30]   same color = same set                    │
│ Audio   ~~~~~~~~ original / restored track ~~~~~~~~                         │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Sizes and collapse (initial values, adjustable)**

| Area | Size | Behavior |
|---|---|---|
| Top bar | 48 px | Fixed |
| Left panel | Default 280, range 240–360 | Drag to resize, collapsible; width remembered per project |
| Center viewport | Flexible, recommended min 640 | Always present |
| Right inspector | Default 320, range 280–400 | Drag to resize, collapsible |
| Bottom timeline | Default 200, range 140–360 | Drag to resize, collapsible |
| Global minimum viewport | 1280 × 720 (desktop browser) | Below that, collapse the left panel first; below 1100, ask to enlarge the window |

No mobile portrait layout. Web and desktop share the same layout; individual buttons are shown or hidden by platform capability (for example, local Blender).

**Top bar, left to right**

1. Back to projects, project name (double-click to rename), auto-save status.
2. Five-step bar with short labels `Ingest / Analyze / Stage / Prompt / Deliver`. The current step is highlighted; small status icons distinguish not started, running, needs review, done, and error.
3. Undo / redo.
4. Task center: a chip with the number of running jobs; opens a popover with progress, elapsed time, cancel, retry.
5. Target model badge: shows the chosen model and version; click to open its model profile (input capabilities, duration limit, etc.).
6. Export / go to output.

## 4. Home and new project

### 4.1 Home

- Top: Relumine logo, primary "New project" button, module center link, settings (including language) link.
- Recent projects: a grid of cards. Each shows a thumbnail, project name, target model badge, current step, last modified time.
- Empty state: a large drop zone + "Drop an old video here to start", with three short lines explaining "decompose into cards and shots, then generate an AI video plan".
- Card context menu: open, rename, duplicate project, delete.
- Dropping a video anywhere on Home opens the New Project dialog with the file prefilled.

### 4.2 New Project dialog

| Field | Notes |
|---|---|
| Project name | Optional; defaults to the video filename |
| Target AI video model* | Required. Searchable list: model name + version + capability chips (reference image / first-last frame / camera control / max duration). A "Model guide" link at the bottom |
| Import video | Drop or choose a file; shows size, duration, resolution, frame rate |
| Create button | Disabled until a model is chosen; after creation, go to Step 1 and start default cleaning automatically |

> Helper copy: "The model is a project-level setting. Every card and prompt later is compiled to its input specification. You can change it later, but downstream results will be recompiled."

## 5. Shared workspace rules

- **Undo / redo**: covers parameter changes, card edits, timeline operations, text edits. Top bar buttons show availability. Auto-save; no manual save required.
- **Tasks run in the background**: any long task goes into the Task Center and never blocks preview; results appear as they are generated; failed tasks can be retried individually.
- **Every long task has a state**: queued / running (progress) / done / failed (reason + retry) / cancelled.
- **Two editing scopes**: with an object selected in a shot, edits default to "This shot". The top of the inspector has a "This shot | Global" switch. Global edits warn "Will affect N shots" and ask for confirmation; a separate "Sync to global character card" action is provided.
- **Previs badge**: a permanent "Previs — not final look" tag at the top right of the 3D viewport; hover explains these are proxy models.
- **Errors and empty states**: per-object error badges with "Retry / Change module" actions inside the panel; no global modal interruptions.
- **Accessibility**: every action is keyboard reachable, with hover/focus styles and tooltips; respects reduced motion.

## 6. The five steps

### Step 1 · Ingest & Clean

| Area | Contents |
|---|---|
| Left | Source info card: file name, duration, resolution, frame rate, audio channels. Processing queue: visual cleaning and audio restoration status |
| Center | Original / cleaned toggle + wipe comparison; playback; timecode |
| Right | Cleaning settings: preset "Conservative (default) / Balanced / Strong"; checks: deinterlace, denoise, deflicker, stabilize, scratch and dust repair (each toggleable, with strength); "Run cleaning again" |
| Under top bar | "Detected issues" chips: interlacing, flicker, scratches, dust, color cast… click to jump to a sample frame |
| Bottom | Link to the repair log; primary button at bottom right: "Next: Analyze" |

- Default cleaning runs automatically after import; the user can change presets or tune individual items and re-run.
- Audio restoration starts as a parallel branch; its status shows in the left queue; the original audio track is always preserved.
- "Next" is disabled while cleaning is running; once done, the user can continue and ignore any findings.
- Repair log: who changed what and when, expandable.

### Step 2 · Analyze

**Left category tabs** (with counts and number waiting for review): Shots / Characters / Objects / Sets / Lighting / Color / Story / Audio.

**Center review area** changes with the active tab:

- **Shots**: play the selected shot, overlay shot-language fields (shot size, camera position, estimated focal length, movement); each field is editable text.
- **Character wall**: a grid of cards. Each card shows the best reference face, a temporary name, number of shots, a confidence dot, confirmation state, and 3D asset build state. Tools: merge selected, split, rename, add manually, filter by "Needs review".
- **Set wall**: one collage card per set with appearance count and related shots; can merge or split.
- **Story**: per-shot event descriptions, directly editable; the right side shows the corresponding keyframe and characters.
- **Lighting / Color / Audio**: per-shot or per-set attributes with evidence images; the Audio tab shows transcript and speakers, and speakers can be dragged onto character cards to link them.

**Right inspector**:

- Character details: reference frames (multiple views, selectable), appearance attributes, wardrobe per scene, body build, confidence; button "Confirm this character card".
- Set details: included shots, layout clues, state differences between appearances; confirmation button.
- Object details: category, story weight, whether attached to a character, trajectory and interaction anchors; "Replace with placeholder object".

**Hard gate**: when clicking "Next: Stage", if any character card is unconfirmed, show a list: "3 character cards still need confirmation" → "Go confirm" / "Cancel". After confirmation, 3D asset building starts automatically and progress is shown on each card.

**Streaming results**: whatever analyzer finishes first appears first and can be reviewed early; unfinished analyzers show progress placeholders.

### Step 3 · Stage — the main workspace

At the top of the center area is a view switch:

**A. Shot overview (god view)**

- All shots laid out in time order as a storyboard wall. Each card has: index, timecode, thumbnail or previs frame, set color bar and set name, character avatars, a one-line action description, and a status badge.
- Shots of the same set share one color; top filters: "All / Set A ×6 / Needs edits / Generation failed…".
- Summary above the wall: number of shots, total duration, target model, current plan progress.
- Click any card → open that shot in the 3D stage; hover shows quick actions (preview, delete).
- Dragging cards to reorder in the overview (P2; warns that the original timeline will change). v1 is read-only for order.

**B. 3D director stage**

- The center is a Three.js viewport: default "Director view" (free orbit); one click to "Camera view" (final framing); aspect-ratio mask and safe-frame overlay; an original-footage reference thumbnail in a corner or at the bottom, switchable to a semi-transparent overlay.
- Toolbar: fit view, pan/rotate/zoom, transform gizmo, snapping, screenshot, fullscreen. The "Previs" badge is always visible.
- Clicking a character / object / set in the viewport selects it (amber outline); the right inspector switches automatically.
- Drag characters and objects to reposition, drag gizmo handles to rotate or scale; undo is supported. Dropping assets from the library (P1) adds objects to this shot.
- Playback: Space toggles play; the playhead stays in sync with the bottom timeline; performances, camera, and audio play on the original timeline.

**Left panel**: tabs "Asset library" and "Shot list".

- Asset library categories: Characters / Objects / Sets / Wardrobe / Motion clips / Proxy models; search; click to locate, drag into the viewport (P1).
- Shot list: index + set color bar + time; the current shot is highlighted; click to switch.

**Right inspector** (changes with the selected object):

| Selection | Default view | Basic editable items |
|---|---|---|
| Character | Overview + scope switch | Identity (locked), body, appearance, wardrobe, performance |
| Object | Overview | Category / replace asset, position, interaction, story weight |
| Set | Overview | Layout, this appearance's state (time of day, moved props), defaults |
| Light | Lighting panel | Key/fill direction, intensity, color temperature, softness, shadows |
| Camera | Camera panel | Position, focal length, motion curve (keyframes) |
| Nothing selected | Shot overview | Story description, timing, color/look, prompt scheme |

- Every parameter form is generated from the module manifest; basic items are visible immediately, advanced items fold under "More parameters".
- Top "This shot | Global" switch: this shot is the default. Switching to Global and editing asks for confirmation: "Will change 6 shots". Items overridden for this shot show a small blue dot and a "Restore global" action.
- The character identity layer is locked by default: changing core facial features requires unlocking and confirming "Will affect all shots featuring this character".
- Bottom inspector action: "Sync to global character card (affects 6 shots)".

**Bottom timeline**

- Playback controls: play/pause, current/total timecode, zoom slider, Fit.
- Shot track: shot blocks (thumbnail + index + set color bar + small character avatars + status corner badge); selected outline; drag edges to trim; toolbar or context menu: "Split at playhead", "Delete", "Rename".
- Audio track: waveforms for original and restored audio (toggleable); mute button; audio restoration status.
- Multi-select: Shift / Ctrl click; marquee selection P2.
- Mode switch: top right "Simple mode / Pro mode". Simple mode shows only the shot track + audio track; Pro mode expands camera, performance, lighting lanes (P2).
- Trim / delete rule (to confirm): by default, trim the matching audio as well, and ripple-close the timeline; undoable.

**Timeline visual rules**

- Set colors: 8 palette colors assigned deterministically by set ID and kept consistent across shots.
- The same set uses a color bar + a `×6` count marker; the same color holds in the overview and the 3D stage.
- Status badges: grey = untouched, yellow = needs review, blue = generating, green = generated, red = failed.

### Step 4 · Prompt

| Area | Contents |
|---|---|
| Top strip | Target model badge (with version); number of shots with an applied scheme; film-wide default scheme name |
| Left | Prompt-scheme component library: cards (cover, scheme name, author, rating, tags, example video link, supported capabilities); filters "All / Photoreal / Black-and-white / Animation / Film / …" |
| Center | Tabs "Scheme example" (play the component's own sample video) / "Preview for this film" (preview after applying the template; otherwise "This component does not provide a preview for this film") |
| Right | Final input for the current shot: positive prompt (editable; manual edits marked "Edited manually" with Reset), negative prompt, card list (thumbnails + order), keyframes / control signals, recommended parameters; buttons "Apply to this shot / Apply to selected / Apply to all" |
| Bottom | The timeline remains visible; shot blocks show a small scheme marker |

- Flow: multi-select shots on the timeline → choose a scheme on the left → view example / preview in the center → confirm "final prompt + card bundle" on the right → apply.
- The film-wide default scheme is chosen once; individual shots can override it. Top-left text: "Default: XXX; 22 shots use default, 8 customized".
- The "compile preview" on the right always shows **exactly what will be sent**, not an abstract description: full prompt text, card list, parameters. What you see is what you send.
- Bottom primary button "Generate final plan" moves to Step 5.

### Step 5 · Deliver

| Area | Contents |
|---|---|
| Left | Plan summary: target model, task count, total duration, default scheme, generation method (manual export / API / 3D render) |
| Center | Numbered task list. Each row: `#01`, timecode, duration, thumbnail, prompt summary, card thumbnails, status, copy button; click a row to open details on the right |
| Right | Full prompt for the selected task (copyable), card and keyframe downloads, parameters, per-task "Regenerate with API" / "Switch to 3D render" |
| Bottom | Timeline colored by generation status (grey / blue / green / red) |
| Top actions | "Export plan package", "Generate with API" (when an adapter exists), "Render with 3D" (when a renderer module exists) |

**Export plan package** is a zip containing: numbered prompt files (one `.txt` per segment plus an overview `.md`), reference images under `cards/`, `plan.json`, and a model-specific README. A dialog previews contents and size before export.

**API generation**: show cost and time estimate first; after confirmation, submit in order; statuses update; returned videos can be previewed, replaced, and retried per segment; when all finish, "Assemble final film" → stitch on the original timeline + mux restored audio + export MP4. If a model returns a different duration, warn and allow trimming to the timeline.

**Direct 3D render** (optional): opens a renderer picker (for example Three.js quick render / local Blender offline / cloud render / neural render) with estimated time, hardware requirements, and a note on "previs vs. final quality". Results go through the same assembly and export. On the web, if there is no local rendering capability, only remote / cloud renderers are listed.

## 7. Shared components and interaction conventions

**Component list (starting in P0)**: top bar, step bar, task center, left panel container, asset card, character wall card, inspector field, scope switch, timeline, shot block, waveform lane, viewport toolbar, scheme card, task row, export dialog, confirm dialog, Toast, EmptyState, StatusChip, ConfidenceBadge, Tooltip, Skeleton.

**Interaction rules**

- Single click selects; Shift / Ctrl adds to selection; clicking empty space clears. Double-click a name to rename.
- Every destructive action is undoable or asks for confirmation; deleting a whole shot asks for confirmation.
- Shortcuts: `Space` play/pause; `S` split shot at playhead; `Delete` delete selected shot; `Ctrl/Cmd+Z` undo; `Ctrl/Cmd+Shift+Z` redo; `← / →` step frame, `Shift+←/→` one second; `Home / End` start/end; `F` fit 3D view; `?` shortcut overview.
- Buttons that appear on hover must also be reachable from the context menu; never require hover for a critical action.

## 8. Visual style (draft)

Dark workspace first; warm amber as the "light" brand accent. Panel layers are separated by subtle depth differences and neutral thin borders, not heavy shadows or large gradients.

| Token | Suggested value | Usage |
|---|---|---|
| `--bg-0` | `#0E1116` | App background |
| `--bg-1` | `#151A21` | Panel background |
| `--bg-2` | `#1C232C` | Cards / inputs |
| `--border` | `#2A3340` | Dividers, borders |
| `--text-1` | `#E8ECF2` | Primary text |
| `--text-2` | `#98A3B3` | Secondary text |
| `--accent` | `#F0B35A` | Primary buttons, current step, selection outline |
| `--info` | `#6FA8FF` | Links, info, override markers |
| `--success` | `#4FC08D` | Done |
| `--warning` | `#E7B450` | Low confidence, needs review |
| `--danger` | `#E56464` | Errors, destructive actions |

- Fonts: Inter for Latin / numbers; Chinese falls back to `Noto Sans SC` or the system sans-serif. JetBrains Mono for prompts and timecodes.
- Sizes: body 13–14 px, panel title 15–16 px, section title 18–20 px, page title 24–28 px.
- Spacing on a 4 px grid; radii 6–10 px; motion 120–180 ms, respecting reduced-motion settings.
- Button hierarchy: primary (amber fill) / secondary (outline) / text; destructive actions red.

## 9. Front-end technical approach

- **Framework**: React 18 + TypeScript + Vite; the desktop Electron app loads the same web build.
- **Styling and components**: Tailwind CSS + shadcn/ui (Radix accessibility primitives) + lucide-react icons.
- **State**: Zustand for UI state (current step, selection, playhead, panel widths); TanStack Query for server project data.
- **Layout**: CSS Grid + `react-resizable-panels`.
- **3D**: Three.js + `@react-three/fiber` + `@react-three/drei`; assets are glTF/GLB proxy models; simplified shadows and materials in P0.
- **Timeline**: custom React component; DOM for shot blocks; thumbnails / waveforms generated and cached on demand; virtualize when there are many shots.
- **i18n**: i18next; English default + Simplified Chinese; all copy lives in resource files.
- **Backend contract**: the UI depends only on a unified typed client. P0 uses a mock service implementing the same interface, later swapped for the real core service. Parameter forms are generated from the parameter schema in each module's manifest.
- **Code organization**: shared UI package, viewport package, timeline package; `apps/web` and `apps/desktop` only provide the shell and platform capability adapters.

## 10. Phased delivery (UI scope)

### P0 · Clickable UI skeleton (mock data)

Goal: **all five steps are clickable and it looks like a finished product**, with no real backend or AI modules connected.

- Dark theme tokens, EN/ZH i18n foundation, shared dialogs / toasts / empty states
- Home (sample project cards + empty state), New Project dialog (select target model)
- Workspace shell, five-step bar, Task Center, undo / redo buttons
- Step 1 cleaning UI basics (comparison preview, checks, presets)
- Step 2 category tabs, character wall, character confirmation dialog (mock data)
- Step 3 shot overview + 3D stage (sample GLB proxy scene, 30 mock shots, timeline select / play)
- Inspector form skeleton (sample fields generated from schema, scope switch clickable)
- Step 4 scheme library + compile preview skeleton
- Step 5 task list + export plan package dialog skeleton
- Acceptance: no horizontal scroll at 1280×720; switching among the five steps keeps selection state; `Space` starts playback; language switch works

### P1 · Real data and editing

- Real project / task / progress states; import and cleaning results displayed
- Character card confirm, merge, split, rename; scope and overrides really take effect
- Timeline trim / split / delete / undo-redo
- Scheme component list and compiled results wired up; plan package can really be exported
- Real Task Center jobs; error retry; API generation queue (when an adapter exists)
- Inspector generated automatically from module parameter manifests

### P2 · Polish and advanced capabilities

- Pro mode multi-track view, batch editing, version branches / history comparison
- Drag assets from the library into the viewport, more viewport tools
- Component storefront / module center UI, onboarding tour and shortcut overview
- Responsive details, animation and accessibility polish

## 11. Questions for your review

1. Is the terminology "shot" (timeline cut) and "set" (reusable space) okay?
2. Should Step 3 open on the **shot overview** first, then click a card to enter the 3D stage? Or would you rather enter the 3D stage directly?
3. Simple mode shows only the shot track + audio track by default; Pro mode expands more tracks. Agreed?
4. Dark theme + amber accent; v1 only targets desktop browsers / desktop (≥1280×720), no mobile. Okay?
5. Should P0 be a **clickable UI skeleton with mock data** first, or should some modules connect to real implementations right away?
6. When trimming / deleting a shot, the matching audio is cut by default and the timeline ripples forward. Okay?

---

Once reviewed, my suggested next step is to turn this proposal into an actionable P0 feature list, then start the React + Electron + Three.js repository skeleton and interface.
