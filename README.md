# Payload Bug Reproduction: `useListDrawer` remount on custom view tabs

## Bug

Using `useListDrawer` with an Upload collection (e.g. `media`) on a **custom view tab** causes the entire custom view component to unmount and remount when the drawer opens. This destroys all React state, including the open drawer.

- **Works fine** on the default edit tab (e.g. inside a custom block/field component)
- **Works fine** with non-Upload collections (e.g. a standard `pages` collection)
- **Breaks sporadically** with Upload collections on custom view tabs

## Setup

```bash
npm install
npm run dev
```

Then go to `http://localhost:3000/admin`, create a user, and:

1. Upload at least one image to the **Media** collection
2. Create a **Page** and save it
3. Click the **"Media Picker"** custom view tab
4. Click **"Select Image"**
5. Observe: the drawer briefly opens, then the component remounts (render count resets to 1, console logs `[MediaPickerView] UNMOUNTED`)

> The bug is sporadic — it depends on Next.js's RSC client-side cache state. If it works the first time, try a hard refresh (Cmd+Shift+R) and click again.

## Root Cause

When `ListDrawerContent` mounts, it calls `serverFunction({ name: 'render-list' })` — a Next.js `'use server'` action. Server actions trigger a full RSC page refresh. For Upload collections, the RSC payload diff is large enough that React loses component identity for the custom view tab component, causing a full remount.

## Key Files

- `src/collections/Pages.ts` — Collection with custom view tab registration
- `src/components/MediaPickerView.tsx` — The custom view component demonstrating the bug
- `src/collections/Media.ts` — Upload collection (triggers the bug)
