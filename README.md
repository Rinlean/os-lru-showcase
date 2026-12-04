# Memory Workshop
An interactive CSP108 demonstration of least recently used page replacement. Fixed numbered sockets hold resident pages. The recency strip lists them from most recently to least recently accessed.

## Run locally
Use Node 22 or 24 and npm. Run `npm ci`, then `npm run dev` and open the printed URL. Run `npm test` for behavior tests. Run `npm run build` and `npm run preview` to serve the static production build. The deployable files are in dist/.

## Controls
Enter up to 50 nonnegative safe integer page IDs separated by commas or spaces, select 1–6 frames, and choose Apply. Step processes one request. Play advances automatically and Pause stops further requests. Reset starts the applied run over. Select a 3D socket or tray to inspect it, or use its matching button below the scene. Drag the lifted memory bench to inspect it from different angles. The electronics desk stays fixed. Select Reset view to restore the starting angle. Reduced motion skips cartridge travel. The text controls and readout work independently of WebGL.

## Demo walkthrough
1. Introduce the three-frame preset and read the requests aloud: 1, 2, 3, 1, 4, 3, 2.
2. Step three times. Each missing page faults and fills an empty socket. No page needs to leave.
3. Step to request 1 again. This hit keeps page 1 in frame 1 and moves it to the front of the recency strip.
4. Step to page 4. Page 2 was last used at step 2, earlier than page 3 at step 3 or page 1 at step 4. Watch it leave frame 2 before page 4 arrives.
5. Step to hit page 3, then request page 2. Page 1 now has the oldest last use (step 4) and leaves frame 1.
6. Show the final physical frames [2, 4, 3], recency [2, 3, 4], two hits, five faults and two replacements. Replacements count among faults. Divide setup, stepping, eviction explanation and final tally among group members.

All scene geometry and cartridge labels are authored in code.

## GitHub Pages
Pages publishes the docs folder on workshop-ui-polish. After editing the app, run `npm run build -- --outDir docs` and commit the generated files with the source changes.
