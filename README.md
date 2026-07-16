# Victoria Hospital EC — Account Setup & Access Management

A static web app to help Emergency Centre staff apply for system accounts and access. Runs entirely in-browser — no backend, no data storage.

**Live app:** [vic-ec.github.io/VHWApps](https://vic-ec.github.io/VHWApps/)

---

## What it does

Staff work through three steps:

1. **Account Checklist** — indicate which systems they already have access to
2. **Capture Details** — fill in personal and employment details once
3. **Generate & Submit** — download pre-filled PDF application forms and open pre-drafted emails ready to send

Only the systems the user doesn't have access to are actioned — no unnecessary steps.

---

## Supported systems

| System | Action |
|---|---|
| WCG IT Network Access | Redirect to WCG IT Service Portal |
| X-Ray / PACS | Redirect to online form |
| HECTIS | Redirect to WCG portal |
| Single Patient Viewer | Redirect to JotForm |
| NHLS Web Results | Pre-filled PDF + supervisor email |
| EMS Inter-Facility Transfer | Pre-filled PDF + supervisor email |
| eCCR Access | Pre-filled PDF + supervisor email |
| Hospital Parking | Pre-drafted email to parking administrator |
| Blood Gas Machine | Pre-drafted email to blood gas coordinators |

---

## Privacy & data

- All processing happens in the browser
- No data is sent to any server
- No analytics or tracking
- Closing or refreshing the page clears all entered data

---

## License

Licensed under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) — free to use and adapt for non-commercial purposes with attribution.
