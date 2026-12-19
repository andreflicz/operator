# Round 95.1 — 4.27.1

Code: `src/js/32z9m-r95b.js` (ntfy), `src/js/32z9n-r95c.js` (Content), `mac/main.js` (phone IPv6, `ntfy:send`),
`mac/preload.js` (`ntfySend`), `mac/phone.html` (403 + ntfy reason). Test `r95b-test.js` (6). r90 test guarded.

1. **ntfy ("couldn't reach ntfy")**: alarms now go out from the Mac app's main process (Node https, 12 s timeout) instead
   of the page. Failures say why: daily limit (429), can't find ntfy.sh (DNS / blocker / VPN), alarms off. Capped at 120
   pushes a day so the free limit isn't hit. Test buttons (Mac + phone) show the reason.
2. **Phone on Wi-Fi "barely works"**: the phone server refused IPv6 addresses other than fe80 (private fd../fc.. and the
   Mac's own network prefix). iPhones on the same Wi-Fi often use those, so some calls got 403. Now allowed; refused
   addresses are logged (`phone server: refused …`). The phone says "The Mac didn't let this phone in" on a 403.
3. **Content (Mac)**: new sidebar section after Social: Shoot (was Business → Shoots) · Studio (Make · Queue · Review on
   the right of the tab row, R87 sub-tab slot) · Post (was Social → Posting) · Algorithm. Social = Overview · Posts ·
   Messages · Ads. Old links (socTab editor/schedule, businessTab shoots, "AI edit" on a shoot) land in Content.
   Bottom-right: Post (Studio/Post/Algorithm), Shoot (Shoot tab). Quick menu places + Op's open_page know Content.

Not verifiable here: real ntfy from the user's network, iPhone IPv6 on his Wi-Fi.

## 4.27.2
- Phone More → Routine: once "It buzzed", the ntfy setup card hides. Breakfast, Lunch and Dinner alarms show and toggle there (`r72PhoneAlarms().meals`, `alarm` with which `meal:<id>`).
