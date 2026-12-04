# Memory Workshop

A CSP108 simulator for least recently used (LRU) page replacement. The page replacement table records physical frame contents after each request. When memory is full, LRU evicts the resident page whose last request was furthest in the past.

## User manual

1. Open the simulator. The preset uses three empty frames and seven page requests. Read the **Request** row from left to right.
2. Choose **Step**. Read down the highlighted column to see which page occupies each frame after this request. A dash means the frame is empty. Blank future columns fill as you advance. On narrow screens, scroll the table sideways to review earlier steps.
3. Read **Result** and the explanation below the controls. A **hit** means the requested page was already resident. A **fault** loads a missing page. A fault counts as a **replacement** only if another page had to leave.
4. Choose **Play** for automatic stepping, **Pause** to stop advancing, or **Reset** to return the applied sequence to its starting state.
5. To try your own example, open **Configure run**. Enter up to 50 nonnegative safe integer page numbers separated by commas or spaces, choose 1–6 frames and select **Apply**. Repeated page numbers are valid.
6. For a physical view of the same step, open **Explore the memory bench**. Drag the board to rotate it or choose **Reset view**. Select a socket or tray, or its matching button, to inspect it. The recency list shows the newest access first. You can complete the exercise using only the table.

## Worked example

| Step | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Request | 1 | 2 | 3 | 1 | 4 | 3 | 2 |
| Frame 1 | 1 | 1 | 1 | 1 | 1 | 1 | 2 |
| Frame 2 | — | 2 | 2 | 2 | 4 | 4 | 4 |
| Frame 3 | — | — | 3 | 3 | 3 | 3 | 3 |
| Result | Fault | Fault | Fault | Hit | Fault | Hit | Fault |

At step 4, requesting page 1 again refreshes its last use. At step 5, page 4 replaces page 2 in frame 2 because page 2 was last requested at step 2. At step 7, page 2 returns and replaces page 1. The run ends with **2 hits, 5 faults and 2 replacements**.

## Run locally

Use Node 22 or 24 and npm. From the repository directory run:

~~~sh
npm ci
npm run dev
~~~

Open the local URL printed by Vite. Run `npm test` for the behavior tests. Use `npm run build` followed by `npm run preview` to serve the production build locally.

## GitHub Pages

[The public site](https://rinlean.github.io/os-lru-showcase/) serves the committed `docs/` folder on `main`. For a release, run `npm run build -- --outDir docs` and include the generated files with the source changes.
