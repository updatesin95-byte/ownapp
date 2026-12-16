# AKHIL OS
Discipline. Progress. Performance.

## GitHub Pages

The site is configured for https://updatesin95-byte.github.io/ownapp/. Choose GitHub Actions in Settings → Pages. A push to main builds the site, verifies the Qwen2.5-0.5B-Instruct model checksum and deploys it. The model comes from bartowski/Qwen2.5-0.5B-Instruct-GGUF on Hugging Face. Live chat runs on the visitor's device and requires a 398 MB download and enough memory. Daily facts works independently. The public site includes the dashboard photo. Guest entries are saved in browser storage on this origin. They do not transfer automatically from localhost or Android.

For local testing run `npm ci`, `npm run build:pages`, copy the verified mobile.gguf into dist, then run `npm run preview -- --base=/ownapp/`. The desktop server and signing credentials are excluded from the deployed site.

## Android

Place the model from the Pages workflow in models/mobile.gguf. Run android/build.ps1 on Windows with JDK 21 and Android SDK 36 installed. The signing key is created outside the repository. Keep it safe for future updates. The APK and model binaries are excluded from Git.

## Start
Use Node 24 and npm. Run `npm ci` then `npm run dev`. Open the URL printed by Vite. On Windows where script execution is restricted, use npm.cmd. Use `npm run build` to type-check and bundle the site, then `npm run preview` to inspect dist. Deploy dist at the root of an HTTPS static host. Set environment variables before building.

Guest mode saves on this origin in browser local storage. Avoid shared devices. Changing the hostname or port, using a private window, or clearing site data changes what is available. Export JSON from Settings for a readable backup. It includes photos and private measurements. Store it securely. There is no automatic transfer between guest and cloud accounts or import UI.

## Supabase
1. Create a Supabase project. Run supabase.sql in its SQL editor. This enables row-level security and limits authenticated users to their own record.
2. Copy .env.example to .env.local and fill in the project URL and **publishable** key from the project dashboard. Never put service role, secret keys or database passwords in VITE variables. Restart Vite or rebuild the deployment.
3. Enable email/password in Auth. Set the deployed site URL and allow the exact app origins with trailing slash for password recovery, including http://localhost:5173/ for development. Configure SMTP and confirmation/recovery email templates for production.
4. In Settings choose Register and confirm your email. Use Recover to request a password link, then open the link and choose a new password. Sign out in Settings. Guest and cloud records remain separate.
5. Before launch test two separate accounts. Confirm that neither can read or update the other user's journal, that recovery links lead back to your site and that saved entries persist across sign-out. When updating an existing project, inspect any pre-existing table permissions and policies first.

Each account uses a private JSONB snapshot, with a revision check to prevent silent overwrites. Use one editing tab/device at a time. Wait for Saving to disappear before closing or signing out. If a conflict or failed save appears, export the unsaved state before reloading. No offline cloud write queue. Photos are compressed to JPEG up to 900 pixels long and stored in the journal. Browser storage and server request limits constrain the number of photos. For large libraries migrate attachments to private object storage with owner policies.

## Install and integrations
Build and serve on HTTPS or localhost. Use the browser's install option on Android or Safari Share → Add to Home Screen on iPhone. The production service worker caches the app shell on use. Load online first. Auth and database requests are excluded. Notifications require permission and an active page. Suspended tabs can miss alerts. No background push service is configured.

Steps are manual. Read the daily total from your phone and enter it under Step Count. This web app cannot directly access HealthKit or Health Connect. A native bridge would need the corresponding platform SDK, permission to read steps, date and timezone handling, and daily total replacement to avoid duplicates.

## Navigation and dates
Use the collapsible desktop sidebar or the bottom bar on smaller screens. The dashboard always shows the current IST date, live time, discipline score and daily motto. Daily Tasks → Quick add opens the entry shortcuts. Select Exercises → Steps to view the counter and +500, +1,000 and +2,000 increments. Enter steps edits the total. Daily Tasks shows personal tasks only. Find habits under Progress → Habits. Older preset routines are excluded from current and future lists. Previously saved historical days remain available. Exercises has Overview, Workout, Running and Steps tabs. Nutrition supports saving named meals and copying the previous day's plan. Both actions replace the indicated portions after confirmation and leave them unchecked. New foods entered through Quick add count immediately and affect that date only.

The clock, journal date and daily rollover use Asia/Kolkata even when the device uses another timezone. Viewing an older day keeps that date selected. Changes on past dates do not propagate to the current routine. Progress → Measurements stores photos and measurements. Progress → Transformation compares photos and weekly performance. Range filters in Overview cover recorded dates only. Weeks start Monday. Previous-month comparisons show the full preceding calendar month. Strength charts show the day's highest logged load and pace is minutes per kilometre. Settings → Goals edits the daily targets. Defaults are 12,000 steps, 2,140 kcal, 130 g protein, 270 g carbohydrates, 60 g fat, 30 g fibre, 3 litres and 8 hours. Saved days and explicit recurring targets take precedence.

## Tracking
- Use the date arrows or date picker on the tracking pages. Days are saved on changes. Recurring template changes affect the selected date and new days from then on, until superseded. Previously logged days retain snapshots. A task marked Once belongs only to the selected date. Editing meal portions updates the recurring plan. Tick foods or meals to count them. Matching goal habits and routine items update from logs. Tapping a habit sets a manual override for that day.
- Charts use rolling 1, 7, 30 or 365 days ending on the selected date. Hover or tap to inspect. Averages include saved days with unlogged activity counted as zero, excluding missing weight values. Weekly running starts Monday. Workout records use the heaviest completed load per exercise name. Mark a rest plan complete to record adherence. Rest days with no exercises are excluded from gym attendance.
- Discipline averages workout completion (0 or 100%), protein goal progress and step goal progress. Goals are capped individually. Only protein and steps count on rest and recovery days. A score of 100 requires all applicable goals. Scores are calculated from stored entries for every date. Personal tasks default to Once and never affect discipline.
- Walking estimates use 0.414 × height for stride length and 0.5 kcal/kg/km. Running estimates use 1 kcal/kg/km. These are rough estimates.
- Food values are a small offline reference library, not a live verified product database. Generic references include [USDA FoodData Central](https://fdc.nal.usda.gov/). The chocolate oats entry uses [Healthify](https://www.healthifyme.com/web/nutrifacts/alpino-super-oats-chocolate-9e9fff5863) and [label data](https://www.unboxhealth.in/explore/product/alpino-protein-super-oats-chocolate/ca37d7b1-d997-4651-aa9e-41d987353428). Check current packaging. Enter custom values per 100 g, 100 ml, or single item. Assumed unspecified servings include 150 g raw sweet potato, 100 g raw beans, 200 ml coffee, 9 g rice cakes and 1 g fish oil. Edit chicken to choose paneer. Creatine appears once to avoid double counting.
- Photography from Unsplash [mountains](https://images.unsplash.com/photo-1519681393784-d120267933ba) and [gym](https://images.unsplash.com/photo-1517836357463-d25dfeac3438).

## Browser tests
Start Vite on port 5173 and run `npm test` with Microsoft Edge installed. Set TEST_URL to test a different origin. Playwright uses a fresh disposable browser context. The tests write desktop.png and mobile.png locally.

## Hybrid Athlete
Open Exercises. The journal, profile, exercise plans, meals, photos and runs are shared with the original pages. No new database tables are needed. The default training block is eight weeks from the profile start date. Settings → Profile edits duration and weekly gym/run targets. Settings → Goals edits daily nutrition, supplements, distance and other goals. The detailed workout defaults apply to unlogged days without a custom template. Existing records and explicitly saved goals remain intact. To replace one weekday, open Exercises → Workout, select the weekday, then Restore hybrid plan. It explicitly replaces the selected day's workout entries and, for today or future dates, the recurring weekday template.

The ring counts checked exercise rows. Completing every row marks the workout complete and stops the timer. Workout complete can also be marked independently. Recovery activities count toward plan completion and do not count as gym days. Actual sets, reps or seconds are stored separately from prescriptions. For bodyweight exercises log 0 kg unless adding weight. A rest timer can be started from a lift or from the workout controls.

Reports run from Monday through the selected date. Use the date picker or Previous week to review older periods. Consistency counts completed plans divided by elapsed days. Nutrition adherence averages the five capped percentages for calories, protein, carbs, fat and fibre on days with logged foods. This measures progress toward targets, not diet quality. Weekly measurements show the last recorded value in each block week. Volume is the sum of logged kg × sets × reps excluding timed holds. Weekly comparisons use each exercise's last load against its most recent earlier load. Photo comparison uses the first and last photos up to the selected date by default.

The athlete checklist uses logged data with manual overrides. Use logged values removes overrides. Unscheduled gym and running items are skipped. The original customizable daily habit list and overall discipline score remain independent. Running recommendations compare the last two completed weeks, recent run frequency, sleep and the selected recovery check-in. Suggestions are conservative app heuristics, not individualized medical guidance. They never change mileage, calorie targets or weights automatically.

Run npm test with the app running. This runs the dashboard, hybrid training, date navigation, rollover, editing and navigation tests with disposable local data only. Run npm run lint for Biome diagnostics. Real Supabase credentials, native health access, browser notification delivery and physical device installation are outside the automated suite.



## Dashboard appearance
Settings switches between graphite and pearl finishes. The dashboard portrait uses the original aspect ratio and fades into the page. The score dial tilts with a mouse. Enable reduced motion in the operating system to skip the entrance and tilt effects.

The background portrait in public/athlete.jpg is a static asset in both ZIP files. Anyone who can access a deployed site can view that image. Replace it before publishing if you prefer to keep it private. Journal progress photos remain in their separate account or local journal.


## Mountain wallpaper
The default dashboard features the personal portrait. The optional mountain scene uses the original ridge.jpg with a WebGL 2 depth profile, animated sky, atmospheric layers and mouse parallax. Settings → Dashboard background lets you switch between the two. Settings → Background animation switches movement off. The mountain photograph remains visible when animation is disabled, the device requests reduced motion, or WebGL 2 is unavailable. The static fallback adjusts brightness and tint with time.

Lighting uses fixed IST windows with smooth blends, independent of device timezone and location. It does not require GPS or a weather feed. The renderer targets about 60 frames per second on capable displays, lowers its pixel budget and refresh rate on slower devices, and pauses while hidden. Run node wallpaper.test.mjs against the running app for the wallpaper checks. The mountain source is the project's archived Unsplash landscape, https://images.unsplash.com/photo-1519681393784-d120267933ba .


Nutrition opens with editable daily totals. Each valid number saves to the selected date. Manual totals override the corresponding food totals. Use meals restores the calculated value for that nutrient. Expand Meals & food library for meal logging, favourites and food search.

## Progress AI
Open Progress → Daily log. Live chat runs Qwen2.5-1.5B-Instruct Q4_K_M locally on the CPU. It streams responses and uses the selected day's fitness totals and up to four recent exchanges. Direct log lookups can use the tracker calculations. Generated answers may be inaccurate. Use Daily facts to verify numbers. Neither mode can edit records. Switching modes, leaving the daily log, changing dates or reloading clears the conversation.

On a fresh Windows installation run `npm ci`, then `./setup-ai.ps1` in PowerShell to download and verify the 986 MB model from bartowski on Hugging Face. Run `npm run build` and `npm run preview` and open http://localhost:4173. Development also supports chat via `npm run dev`. The server accepts local connections only. No internet search or API key is used. Run `node live.test.mjs` against preview. Static hosts and the site ZIP support Daily facts only. The model is excluded from both ZIPs.

### Daily facts

The first question loads about 34 MB of bundled model and runtime files from the same site. Serve .mjs as JavaScript and .wasm as application/wasm. The production service worker caches these files on use. Allow WebAssembly and same-origin workers. Classification runs in a local worker, using MiniLM sentence similarity plus explicit metric matching, and the application composes responses using the selected day's saved data. No API key or third-party chat service is required. Unsupported browsers fall back to basic local keyword answers. Existing authenticated journal saves continue to use Supabase.

Model and vocabulary from Xenova/all-MiniLM-L6-v2 (https://huggingface.co/Xenova/all-MiniLM-L6-v2), Apache 2.0. See public/coach/LICENSE.txt. ONNX Runtime Web 1.20.1 uses the MIT license in public/coach/ORT-LICENSE.txt. Run node index-coach.mjs after editing the example questions to regenerate examples.json. Increment the service worker cache version when changing bundled model files. Run node coach.test.mjs with the app running to test the chat.

