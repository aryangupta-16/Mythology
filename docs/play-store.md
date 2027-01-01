# Before releasing on Google Play

## Needed from the owner

- [x] Review the religious content: stories, meanings, rituals, festival dates and temple details.
- [ ] Check that the name Punyakatha is free to use in India (trademark search, classes 9 and 41).
- [x] Choose a contact email: aryanguptaa.1604@gmail.com. Use the same one in the store listing.
- [ ] Create an OpenAI key just for this service, set a monthly spending limit, and host the backend on Render (see `backend/README.md`).
- [ ] Put the backend's address in `frontend/eas.json`, in both places that say `https://YOUR-SERVER`.
- [ ] Publish the privacy policy at a public web address.
- [ ] Create an Expo account and a Play Console account.

The Android package name is `com.punyakatha.app`. It cannot be changed after the first upload.

## Build

```sh
cd frontend
npx eas-cli login
npx eas-cli init
npx eas-cli build --platform android --profile preview      # an APK to install and test
npx eas-cli build --platform android --profile production   # the file for the Play Store
```

## Test on real Android phones

Use a small, low-cost phone and a newer one. Check:

- [ ] Hindi text is not cut off anywhere, also with the phone's largest font size
- [ ] Listen, in Hindi and English. It uses the phone's own voice, which may need a Hindi voice pack
- [ ] Reminders arrive, open the right page, and survive a restart
- [ ] Sharing a verse to WhatsApp sends a picture
- [ ] Ask, with a normal question, in aeroplane mode, and with a report
- [ ] The back button on every screen

## Play Console answers

- **Data safety:** questions sent in Ask are "Other user-generated content", collected, processed by OpenAI, optional, encrypted in transit.
  Nothing else leaves the phone. No ads, no accounts, no tracking.
- **AI-generated content:** yes. Readers can report an answer inside the app, as Play requires.
- **Ads:** none.
- **Target audience:** choose 13 and over. Including children brings the Families policy, and Ask would need more work for it.
- **New personal developer accounts** must run a closed test with at least 12 testers for 14 days before production.
