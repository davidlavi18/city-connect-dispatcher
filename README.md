# City Connect — Municipal Dispatcher

Independent Hebrew RTL prototype for municipal dispatcher usability testing. Built with React, TypeScript, Vite, Heebo and Lucide.

## Run

Run `npm install` and `npm run dev` from this directory. For static hosting, run `npm run build` and publish `dist`.

## Demonstration scenarios

- Open #10489 from the dashboard, begin review, assign sanitation, start treatment and confirm completion.
- Inspect urgent and overdue #10488. Compare the description with the current routing. Edit category, department and urgency, then progress treatment.
- Under הדמיית מערכת select בקשה לטיפול נוסף and #10476. Review the additional description, repeat treatment and inspect both cycles in the original history.
- Simulation controls also deliver a new report, department progress, department completion and resident confirmation. Eligible targets depend on stage. Dispatcher transitions record simulated resident updates in the history.

Dashboard counts and attention rows derive from report state. Reading a notification only changes its read flag. Delays start after 24 hours of inactivity or four hours for urgent reports. The local demonstration clock starts at 10:30 on 14 December 2026 and advances with elapsed time. Internal notes do not reset inactivity.

State is stored in this browser under `city-connect-dispatcher-v1`. Open הדמיית מערכת and confirm איפוס נתוני הדגמה to restore the initial shift. All records are fictional. The application runs independently of the resident prototype.
