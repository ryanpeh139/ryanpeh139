## Ryan Pehrson

Rebuild Manager at SERVPRO in northern Minnesota. I write Xactimate scopes and run reconstruction on fire, water and storm losses, and I build the software my crews and office use.

Most of these projects are still in development, and most of the repositories are private. Below is what is in them, with screenshots of each app running. Customer details in the screenshots are placeholders or blurred.

**Stack:** Kotlin/Android · C#/ASP.NET Core · TypeScript/React · Python · Rust · SQLite · Supabase/Postgres<br>
**Daily tools:** Claude Code · Cursor · Codex · OpenCode

---

### Built for the job site

**ScopeVoice** · Kotlin, Android, AI API integration<br>
An estimator walks the loss and talks. Speech becomes estimate line items, filed by room, with rules that keep mitigation and rebuild scopes apart.

<a href="https://ryanpeh139.github.io/ryanpeh139/scopevoice-demo.html"><img src="assets/scopevoice-demo.gif" width="720" alt="ScopeVoice walkthrough: dictating a kitchen, checking photo suggestions, filling in a size from the sketch, AI review and dark mode"></a>

▶ [Watch the 76-second walkthrough](https://ryanpeh139.github.io/ryanpeh139/scopevoice-demo.html) (the app’s own screens, sample job, scripted AI answers)

<img src="assets/scopevoice.jpg" width="720" alt="ScopeVoice: dictated line items, suggestions from a photo grouped by place in the room, and the job in dark mode">

**Job Tracker** · C#, ASP.NET Core, SQLite<br>
Self-hosted office system for a restoration contractor: 11-stage job pipeline, sub bids, purchase orders, cost schedules and a rebuild burn sheet that fills itself. AI drafts need a person's approval before anything is saved.

<a href="https://ryanpeh139.github.io/ryanpeh139/job-tracker-demo.html"><img src="assets/job-tracker-demo.gif" width="720" alt="Job Tracker walkthrough: jobs list, analytics, job overview, subcontractors, burn sheet, project map and dark mode"></a>

▶ [Watch the 2-minute demo](https://ryanpeh139.github.io/ryanpeh139/job-tracker-demo.html) (placeholder data)

**GutterFlow** · React, Supabase, Stripe · in field testing<br>
Started as a tool I used while managing installs for a gutter company; now in field testing with two of them. Photograph a handwritten quote and it becomes a job, then dispatch, invoicing and payment links. A Trash, version history and a data check help keep jobs from getting lost.

<img src="assets/gutterflow.jpg" width="720" alt="GutterFlow office dashboard">

---

### Other projects

**Wideband Motorsport Studio** · Rust, egui<br>
Desktop tool that reads, edits and flashes engine computers over J2534, with its own ISO-TP/UDS stack and a virtual ECU for testing without a truck.

<img src="assets/wideband.jpg" width="720" alt="Wideband volumetric efficiency table editor">

**DriveShift** · Rust, GPUI · open source (MIT)<br>
Windows app that moves installed programs, Steam/Epic games and user data to another drive without reinstalling. It copies, verifies, then leaves a junction at the old path so shortcuts, updates and uninstallers keep working, with automatic undo if anything fails.

<img src="assets/driveshift.jpg" width="720" alt="DriveShift Games tab moving a Steam game to D: with the six-step progress shown">

<sub>Drawing of the Games tab mid-move, made from the app's own layout, wording and colors. Not a screenshot.</sub>

**GatLab3D** · Rust, Tauri<br>
A 3D-printing slicer for functional parts like mounts, brackets and rail adapters, tuned for the Bambu Lab X2D. It generates a part from a few parameters, checks it will print, slices it and sends it to the printer over the network. Optional AI suggests print settings, watches the printer's camera for failed prints, and lets Claude Code review a print job before it starts.

<img src="assets/gatlab3d.jpg" width="720" alt="GatLab3D desktop app generating a 5-slot rail section with design checks">

**R50 → Infinite Tees** · PowerShell, Python, MediaPipe<br>
Connects a Garmin Approach R50 launch monitor to the Infinite Tees golf sim from one desktop icon, then adds a spoken AI coach. It knows the club, each player's usual numbers and, through a face-on webcam with pose tracking, what their swing did differently on a bad shot.

<a href="https://ryanpeh139.github.io/ryanpeh139/r50-demo.html"><img src="assets/r50-demo.gif" width="720" alt="R50 to Infinite Tees: live shots with the swing camera, the connection chain, the coach calling a miss, and commentary styles"></a>

▶ [Watch the 4-minute demo](https://ryanpeh139.github.io/ryanpeh139/r50-demo.html) (sound on)

<table>
<tr>
<td width="50%"><b>Adsight</b> (formerly EZAdvert) · TypeScript<br>Plain-English SEO audits, read-only Google Ads reviews and AI-written ads for small businesses.<br><img src="assets/adsight.jpg" alt="Adsight sample Google Ads review"></td>
<td width="50%"><b>ResaleRadar</b> · Python<br>Finds underpriced local listings, estimates resale profit and sends alerts.<br><img src="assets/resaleradar.jpg" alt="ResaleRadar deals dashboard in demo mode"></td>
</tr>
<tr>
<td><b>Atlas</b> · Kotlin, ESP32-S3<br>A round desk voice assistant you tap and talk to, with an Android companion app.<br><img src="assets/atlas.jpg" alt="Atlas puck display style lab"></td>
<td><b>PCC Course Map</b> · TypeScript<br>Interactive 3D map of 197 golf courses. <a href="https://pccweb-flax.vercel.app">Live</a><br><img src="assets/pcc-map.jpg" alt="PCC Course Map"></td>
</tr>
</table>

Also: **Country Trail**, a browser game in the spirit of The Oregon Trail ([play it](https://country-trail.vercel.app)) · **Quarry**, an Android price tracker · **Quartermaster Elite**, an encrypted offline Android inventory app with interactive 3D models · **ATAK-CX**, one-script setup for private team-mapping servers.

---

Open to roles that put technical work alongside field and project teams in construction technology. Reach me at ryanpeh139@gmail.com.
