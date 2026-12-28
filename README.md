# TuitionTrack – Smart Tuition Management System

A complete, responsive, zero-dependency web application built with **HTML5, CSS3, Vanilla JavaScript, and `localStorage`** to help a private tuition teacher manage **150–200+ students across Class 6 to Class 10**.

> **Prototype Disclaimer:** TuitionTrack is a **browser-local prototype**. All data is stored strictly inside your browser's `localStorage`. No backend server, database, paid SMS gateway API, or external JavaScript library is required. Automated reminder messages are *generated automatically* inside the app; clicking **Send Message** logs them locally as **Message Sent** (no external SMS gateway is connected). Fictional demo students use synthetic phone numbers (`90000xxxxx`) so no real phone number is ever contacted.

---

## Project Files

- `index.html` — Semantic application shell, desktop sidebar, mobile bottom navigation, and modal/toast roots.
- `style.css` — Responsive blue, white, and light-grey design system with semantic green/red indicators and print styles.
- `script.js` — Complete state management, `localStorage` persistence (starts clean/empty for manual entry), validation, fee engine, reminder stage generator, attendance tracker, fine calculator, JSON backup/restore, and an optional sample demo dataset loader in **Settings**.
- `README.md` — Setup, usage, and static deployment instructions.

---

## Key Features

1. **Home Dashboard**
   - Total enrolled students, paid vs. pending fee counts, collected & pending amounts (`₹`), today's attendance summary (Morning & Evening), and monthly attendance fines.
   - Five independent class cards (`Class 6` to `Class 10`) showing enrolled, paid, pending counts, collected amount, and progress bar.
   - Updates automatically whenever records change.

2. **Class-wise Student Management**
   - Clicking any class opens its dedicated student page with Add, Search, Filter (All / Paid / Pending), Sort, View Details, Edit, and Delete (with confirmation).
   - Smooth performance with 200+ students.

3. **Student Registration & Strict Validation**
   - Mandatory Student Name, Father's Name, Father's Mobile Number, Monthly Tuition Fee, Joining Date, and Class; optional Mother's Name and Mother's Mobile Number (records are indexed internally without cluttering the UI with a Student ID field).
   - Name validation: letters, spaces, periods, hyphens, and apostrophes only.
   - Mobile validation: numeric digits only (blocked on keydown/paste/input), max 10 digits, Indian prefix (`6`, `7`, `8`, or `9`).
   - Fee must be greater than `₹0`, joining date cannot be in the future.
   - Duplicate registration warning before saving.

4. **Monthly Fee Management**
   - Filter by Class (`All` or `Class 6–10`), Month (`YYYY-MM`), and Search.
   - Separate **Pending Fees** and **Paid Fees** sections.
   - Marking a student Paid locks the historical fee amount for that month and prevents duplicate payments.
   - Status correction (Paid → Pending) requires explicit confirmation.

5. **Automated Fee Reminder System**
   - Automatically detects the number of days in each month (28/29/30/31).
   - Day 1–5: Regular payment period (no reminder).
   - Day 6–10: **First Reminder**.
   - Day 11–20: **Second Reminder**.
   - Day 21–Month End: **Final Warning** (requires explicit teacher confirmation checkbox).
   - Enforces at most 1 reminder per student per stage (max 3/month), stops immediately once paid, logs monthly reminder history, and includes Preview, Copy Message, and **Send Message** (logs **Message Sent**).
   - Built-in **Demo Date Selector** with quick preset buttons to test every stage.

6. **Daily Attendance Management**
   - Independent **Morning** and **Evening** sessions per class and date.
   - Includes **Mark All Present**, **Mark All Absent**, editing previously saved sessions without duplication, and a quick-jump history of saved sessions.
   - Blocks future dates and disables students before their joining date.
   - Sundays, holidays, and unrecorded sessions are **never** counted as absences.

7. **Automatic Attendance Fine Calculation & Reports**
   - Formula: `Total Fine = Max(0, Absent Sessions − Allowed Absences) × Fine Per Session`
   - Default: **4 allowed absent sessions**, **₹20 per extra absent session** (configurable in **Settings**).
   - Monthly Fine Reports page with recorded/present/absent counts, attendance %, allowed & chargeable absences, total fine, Print support, and parent notification message modal.

8. **Settings, Security & Backup**
   - Configurable Centre Profile & Fine Rules with live formula preview.
   - **Export JSON Backup** and **Import JSON Backup** with strict schema & field validation before restore.
   - **Clear Demo Data** (removes only `isDemo` records while preserving real students), **Reload Fictional Demo Data**, and **Reset All Data**.
   - All dynamic output is HTML-escaped to prevent unsafe HTML/script injection.

---

## How to Run Locally (VS Code Live Server)

1. Open the `Tuitiontrack` folder in **Visual Studio Code**.
2. Install the **Live Server** extension (by Ritwick Dey) from the VS Code Extensions marketplace if not already installed.
3. Right-click `index.html` in the Explorer panel and select **Open with Live Server**.
4. Your browser will open the app at `http://127.0.0.1:5500/` (or similar local port).
5. You can also simply double-click `index.html` to open it directly in any modern browser — no build step or server is required!

---

## How to Deploy as a Static Website

Because TuitionTrack uses only static files (`index.html`, `style.css`, `script.js`), you can deploy it for free in under 2 minutes:

### Option 1: GitHub Pages
1. Create a new GitHub repository and upload `index.html`, `style.css`, `script.js`, and `README.md` to the root.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch** → select `main` and `/ (root)` → click **Save**.
4. Your live URL will appear in a minute (`https://<username>.github.io/<repo-name>/`).

### Option 2: Netlify Drop
1. Visit [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag and drop the `Tuitiontrack` folder onto the upload zone.
3. Netlify publishes the site immediately with a free HTTPS URL.

### Option 3: Vercel
1. Push the folder to a Git repository (GitHub/GitLab/Bitbucket).
2. Import the repository on [vercel.com](https://vercel.com), leave the framework preset as **Other**, and click **Deploy**.

---

## Demo Walkthrough Tips

- **Test Validation:** Click **Add Student**, try typing letters in the mobile field, starting a number with `5`, entering `0` as fee, or selecting a future joining date.
- **Test Reminder Stages:** Open **Reminders** and click `Day 3`, `Day 8`, `Day 15`, and `Day 25` to preview all stages and the Final Warning confirmation check.
- **Test Fine Calculation:** Open **Fine Reports** to see students above the 4-absence threshold automatically billed at `₹20` per extra absence, then adjust the rules in **Settings** and watch totals update immediately.
- **Test Backup/Restore:** Use **Settings → Export JSON Backup**, clear demo data or reset, then re-import the downloaded `.json` file.

