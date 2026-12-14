# Sheila Mathilakath — website

Astro (static site) + Sanity (content management), to be hosted on AWS Amplify.

## Run it on your computer

    npm install
    npm run dev          # website at http://localhost:4321

Without any accounts, content comes from `src/content/content.json` and the booking form sends through WhatsApp.

## Connect the CMS (Sanity, free plan)

1. Create a project at https://www.sanity.io/manage with a **public** dataset named `production`.
2. Copy `studio/.env.example` to `studio/.env` and add the project ID.
3. Load the starting content into an **empty** project (run once only: `--replace` overwrites anything edited in the CMS):

       npm run seed
       cd studio && npm install && npx sanity login && npm run import

4. Start the editor: `npm run cms` (from the project root), then open http://localhost:3333
5. Copy `.env.example` to `.env`, add the same project ID, and restart `npm run dev`.

To publish the editor online for the client: `cd studio && npm run deploy`.

## What the client can edit

- **Menu, contact & booking:**
  - *Menu:* menu items, the Work With Me dropdown, the coloured button and legal links.
  - *Contact / Booking:* phone, email, social links, bookable services, Razorpay links, Web3Forms key.
  - *Logo & video:* logo, front-page video and its still image.
  - *Wording:* every button, form label, message and the breathing exercise.
  - *Search & analytics:* site name, description, sharing image, Google Analytics, Search Console.
- **Pages:** add, remove, reorder and edit sections, including the quiz, meditations (upload audio) and sign-up forms. Switch a page off instead of deleting it.
- **Page layouts:** each top banner can be full screen, shorter, words beside a picture, or words only; card lists can be a grid, large tiles or a numbered list.
- **Testimonials** and **Shop** (books and cards, with cover, price and payment link).

Colours, fonts and layout are part of the design and are changed in code (`src/styles/global.css`).
Fixed wording lives in `src/content/ui-text.json`; a blank field in the CMS shows that standard wording.
After changing fields, run `npm run seed && node scripts/check-schema.mjs`.

## Online booking

1. Get a free access key at https://web3forms.com using `sheila@lumiere24.com`.
2. In the CMS, paste it into **Menu, contact & booking → Booking → Web3Forms access key**.
3. In the CMS, paste a Razorpay payment link next to any bookable service or shop item.
   A **Pay** button then appears. Payments are checked in the Razorpay dashboard.

## Preview online (GitHub Pages)

    npm run build:preview -- --publish

Puts a copy at https://reddyprasadkv-sunsolv.github.io/sheilamathilakath/, hidden from search engines.
It is a snapshot: after changing content in the CMS, run the command again.

## Going live on AWS

1. The code is on GitHub (branch `main`).
2. AWS Amplify: new app from that repository (it reads `amplify.yml`). Add the `.env` values as environment variables.
3. In Amplify, **Rewrites and redirects**: paste `amplify-redirects.json` so old links keep their search ranking.
4. In Amplify, create an incoming webhook; add it in Sanity (API → Webhooks) so **Publish** rebuilds the site.
5. Point the domain to Amplify, then submit `/sitemap-index.xml` in Google Search Console.

## Before launch

- Final text and menu from the client.
- Client approval of the draft wording.
- Original photos: the portrait, two book covers and two wide photos still load from the old Graphy server and will break when that account closes.
- Legal review of the privacy policy, terms and refund policy.
- Razorpay links, shop covers and prices, meditation audio, Web3Forms key.
