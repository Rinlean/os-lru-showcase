# Memory Workshop

A CSP108 simulator for least recently used (LRU) page replacement. The page replacement table records physical frame contents after each request. When memory is full, LRU evicts the resident page whose last request was furthest in the past.

## User manual

1. Open the simulator. The preset uses four empty frames and ten page requests. Read the **Request** row from left to right.
2. Choose **Step**. Read down the highlighted column to see which page occupies each frame after this request. Empty frames are left blank. The underlined page marks the frame accessed. Blank future columns fill as you advance. On narrow screens, scroll the table sideways to review earlier steps.
3. Read **Result** and the explanation below the controls. **H** marks a hit and **F** marks a fault. A **hit** means the requested page was already resident. A **fault** loads a missing page. A fault counts as a **replacement** only if another page had to leave.
4. Set **Speed** to 0.25× or 0.5× for slower cartridge movement, 1× for normal speed, or 2× for faster playback. Each new animation and automatic delay uses the selected speed. Choose **Play** for automatic stepping, **Pause** to stop advancing, or **Reset** to return the applied sequence to its starting state.
5. To try your own example, open **Configure run**. Enter up to 50 nonnegative safe integer page numbers separated by commas or spaces, choose 1–6 frames and select **Apply**. Repeated page numbers are valid.
6. The **Memory bench** displays the same step beside the table on desktop and above it on smaller screens. Drag the board to rotate it or choose **Reset view**. Select a socket or tray to open its inspection details. **Inspect frames and trays** also provides buttons and the recency list.

## Worked example

| Request | 0 | 1 | 7 | 2 | 3 | 2 | 7 | 1 | 0 | 3 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Frame 1 | 0 | 0 | 0 | 0 | 3 | 3 | 3 | 3 | 0 | 0 |
| Frame 2 | | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| Frame 3 | | | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 |
| Frame 4 | | | | 2 | 2 | 2 | 2 | 2 | 2 | 3 |
| Result | F | F | F | F | F | H | H | H | F | F |

At the fifth request, page 3 replaces page 0. The next three requests are hits. At the ninth request, page 0 replaces page 3. At the last request, page 3 replaces page 2. The run ends with **3 hits, 7 faults and 3 replacements**.

## Run locally

Use Node 22 or 24 and npm. From the repository directory run:

~~~sh
npm ci
npm run dev
~~~

Open the local URL printed by Vite. Run `npm test` for the behavior tests. Use `npm run build` followed by `npm run preview` to serve the production build locally.

## GitHub Pages

[The public site](https://rinlean.github.io/os-lru-showcase/) serves the committed `docs/` folder on `main`. For a release, run `npm run build -- --outDir docs` and include the generated files with the source changes.
