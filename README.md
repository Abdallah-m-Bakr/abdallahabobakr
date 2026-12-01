# Abdallah Abo Bakr · Full-Stack Web Developer

I’m a web developer from Mansoura, Egypt. This portfolio brings together my frontend and backend work, the story of how I got into development, and seven project walkthroughs. [View the portfolio](https://abdallahabobakr.vercel.app/en) · [View in Arabic](https://abdallahabobakr.vercel.app/ar)

## Selected work

| Project | Inside the walkthrough |
| --- | --- |
| Exam Gateway | AI-assisted question drafting, monitored exam sessions and teacher-reviewed grading |
| Al-Atyb | How an order moves from reception through preparation to dispatch |
| Laboratory Management | Lab visits, test selection, payments, outstanding balances and financial reporting |
| MsgFlow | Tracking messages and conversions across communication channels |
| CareerPilot | My frontend contribution, backend integration and deployment on AWS |
| Dunkin’ Donut | A shopping and ordering experience built with my internship team |
| Basket | A grocery storefront built with a team |

The three client systems are presented through annotated screenshots with sample records. Public projects include links to their live sites and repositories.

## Run locally

Use Node.js 22 and npm.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. The first visit uses English, the dark theme and enabled sound. The site requests Web Audio playback on load and plays cues with the story and project animations whenever the browser permits autoplay. The navigation controls remember the visitor’s language, theme, motion and sound preferences.

## Check a production build

```sh
npm run lint
npm run build
npm test
npm audit --audit-level=low
npm start
```

The production tests start a temporary local server. To run them against a deployment, set `PORTFOLIO_TEST_URL` to its origin first.

### Browser checks

After building, run `npx playwright install firefox webkit` and `npm run test:browser`. The matrix uses installed Chrome and Edge, Playwright Firefox, and WebKit, each with desktop and touch layouts. To run one project, use for example `npm run test:browser -- --project=Chrome-touch`. Set `PORTFOLIO_TEST_URL` to repeat the same checks against the published site.

Audio assertions sample the master output before the speakers. Some WebKit builds (including Windows) lack Web Audio. Use a Linux or macOS WebKit build for the audio cases. Keep physical iOS Safari and Android checks separate from the emulated results, especially for interruptions, hardware output and power saving.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/app` | Next.js App Router pages, localized metadata, social cards, sitemap and robots rules |
| `src/components/dunes` | Portfolio sections, interactive galleries, scroll animation and keyboard controls |
| `src/lib/dunes-data.ts` | Project descriptions, work history, education and contact links |
| `src/lib/dunes-sound.ts` | Web Audio cues and playback preferences |
| `public/projects` | Optimized project screenshots |
| `public/profile/cv.pdf` | Downloadable English résumé |

## Deployment

Vercel builds the app from the repository root. `NEXT_PUBLIC_SITE_URL` sets the canonical origin for both languages and their social metadata. It defaults to `https://abdallahabobakr.vercel.app`. After the custom domain serves both languages over HTTPS, set this variable to `https://abdallahabobakr.is-a.dev` and rebuild.

## Credits

The portfolio includes code from Mohamed Gamal’s MIT-licensed template. The original notice is included in the repository. Cairo and Space Grotesk ship with their licenses in `public/fonts`. The website’s photo credits identify the photographer and license for the Nile image. [Code license](LICENSE)
