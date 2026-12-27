# houvast<div align="center">
  <img src="./public/houvast-icon.svg" alt="Houvast icon" width="82" height="82" />

  <h1>Houvast.</h1>
  <p><strong>A little space to find your footing.</strong></p>
  <p>A personal, bilingual signalling plan and toolbox — at your own pace.</p>
  <p>
    <a href="https://kencakes.github.io/houvast/"><strong>Explore Houvast ↗</strong></a>
    &nbsp;·&nbsp;
    <a href="#features">Features</a>
    &nbsp;·&nbsp;
    <a href="#screenshots">Screenshots</a>
    &nbsp;·&nbsp;
    <a href="#getting-started">Getting started</a>
  </p>
  <p>
    <img alt="React" src="https://img.shields.io/badge/React-153f43?style=flat-square&logo=react&logoColor=white" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-527d69?style=flat-square&logo=typescript&logoColor=white" />
    <img alt="Vite" src="https://img.shields.io/badge/Vite-153f43?style=flat-square&logo=vite&logoColor=white" />
    <img alt="Progressive Web App" src="https://img.shields.io/badge/PWA-installable-b38d58?style=flat-square" />
    <img alt="Dutch and English" src="https://img.shields.io/badge/Languages-NL%20%2F%20EN-527d69?style=flat-square" />
  </p>
</div>

![Houvast dashboard: a calm lakeside illustration, personal compass and three signalling phases](./docs/screenshots/dashboard.jpg)

## About

**Houvast** is a digital alternative to a paper signalling plan (Dutch: *signaleringsplan*). It brings personal signals, supportive actions, communication tools and everyday sources of comfort together in one place.

The goal is simple: make it easier to recognise changing needs, communicate them to others and find appropriate support. The interface uses a calm, nature-inspired palette and avoids making personal wellbeing into a competition or a score.

Houvast is designed for both desktop and mobile, with an English and Dutch interface and a local-first approach to personal data.

## Features

| Feature | Description |
| :--- | :--- |
| **My compass** | A home screen with the three phases, quick links, and a selection of personal little joys. |
| **Signalling plan** | Create a plan with personalised warning signs, helpful and unhelpful actions, and ways others can provide support. |
| **Personal boundaries and needs** | Record boundaries, triggers and preferred ways of receiving support. |
| **Check-ins** | Keep a private history of self-reported phases, signals, helpful actions and notes. |
| **Personal toolbox** | Create your own cards with photos, categories, favourites and custom ordering. |
| **Communication cards** | Show a message when speaking is difficult; use the built-in examples or create your own cards. |
| **Quick access to help** | Quickly open a help card, personal support information and emergency contacts. |
| **Printable versions** | Print the full plan or a care-team overview, or save either as a PDF through the browser. |
| **Dutch and English** | Switch the interface language and edit separate language versions of plan content, boundaries and toolbox cards. |
| **Backup and restore** | Export personal data to a JSON file and preview an imported backup before restoring it. |

### My three phases

The three phases are navigational aids, not a diagnosis or automatic assessment. Each is editable to reflect the individual's own experiences.

| Phase | Meaning |
| :--- | :--- |
| 🟢 **Stable** | Recognising balance and the things that help maintain it. |
| 🟠 **Struggling** | Noticing increasing tension and identifying helpful adjustments or support. |
| 🔴 **In distress** | Recognising when additional support is needed and making it easier to ask for help. |

## Screenshots

The following screenshots were taken from the deployed site using default content and illustrative, unsaved example entries. They do not contain a private check-in history, personal plan or emergency contact details.

### Bilingual signalling plan

Edit Dutch and English drafts separately without switching the entire website's language.

![Three phases and the bilingual plan editor](./docs/screenshots/plan-overview.jpg)

### Communication and personal data

| Communication cards | Backup and restore |
| :---: | :---: |
| <img src="./docs/screenshots/communication.jpg" alt="Communication card collection" width="100%" /> | <img src="./docs/screenshots/settings.jpg" alt="Settings with backup creation and restoration" width="100%" /> |
| Present a message directly when speaking is difficult. | Keep a separate copy of personal data and restore it from a file. |

## Getting started

### Use the deployed app

Visit **[kencakes.github.io/houvast](https://kencakes.github.io/houvast/)**.

Houvast works in the browser. On compatible browsers and devices, it can also be installed from the browser's install or add-to-home-screen option.

### Run locally

Requirements: Node.js and npm compatible with the project's Vite version.

```bash
git clone https://github.com/kencakes/houvast.git
cd houvast
npm ci
npm run dev
```

Open the development URL shown in the terminal. The project is configured with the GitHub Pages base path `/houvast/`.

To create and preview a production build:

```bash
npm run build
npm run preview
```

Run the lint checks with:

```bash
npm run lint
```

## Technology

| Technology | Purpose |
| :--- | :--- |
| **React + TypeScript** | Component-based interface and typed application logic |
| **Vite** | Development server and production builds |
| **React Router** | Hash-based navigation compatible with GitHub Pages |
| **i18next + react-i18next** | Dutch and English translations |
| **CSS Modules** | Scoped, responsive styling |
| **Lucide React** | Consistent interface icons |
| **Inter & Fraunces** | A readable, approachable typography system |
| **vite-plugin-pwa** | Progressive Web App manifest, service-worker caching and updates |
| **localStorage** | Local persistence of personal data |
| **GitHub Actions / Pages** | Automated static-site deployment and hosting |

## Project structure

```text
houvast/
├── .github/workflows/    # GitHub Pages deployment
├── docs/screenshots/     # README screenshots
├── public/              # PWA icons and static assets
├── src/
│   ├── assets/           # Images and visual assets
│   ├── components/       # Reusable UI and feature components
│   ├── data/             # Example content and translations of defaults
│   ├── hooks/            # State and local persistence
│   ├── i18n/             # Language configuration and resources
│   ├── pages/            # Routed application screens
│   ├── styles/           # Shared styles and design tokens
│   ├── types/            # TypeScript types
│   └── utils/            # Signal grouping and backup utilities
├── index.html
├── package.json
└── vite.config.ts
```

## Privacy and offline access

Houvast stores personal entries in the current browser using `localStorage`. No Houvast account or application database is required for those entries. Data is not automatically synchronized across browsers or devices.

- Export a backup before clearing site data, changing devices or making substantial edits.
- Backups are plain JSON and may contain sensitive personal information and images. Store them securely; **do not commit them to GitHub**.
- Importing a backup can replace existing personal information. Save a current backup and review the imported file first.
- Personal content is translated manually. Untranslated content may remain in Dutch when the interface is set to English.
- The PWA is designed to work offline after its initial successful load and caching. Offline access depends on the browser and its retained cache; verify it on the device you intend to use.

## A note on support

Houvast is an organisational and communication tool, not a medical device, diagnostic tool, emergency response system or substitute for professional care. It does not automatically monitor your safety, send alerts or contact anyone. For situations that need immediate support, contact an available trusted person, care professional or emergency services directly. Keep an accessible independent copy of important emergency information.

---

<div align="center">
  <strong>At my own pace.</strong><br />
  <sub>My plan can grow with me.</sub>
</div>
