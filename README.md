# Mian Shehryar Hassan — Portfolio

Personal portfolio for a Computer Science student at the University of Trento, presenting software-development foundations, software-quality contributions, networking interests, academic projects, and international collaboration.

**Live site:** https://shehryar08.github.io
**Source:** https://github.com/Shehryar08/Shehryar08.github.io

## Focus

- Software development and computer science foundations
- Software quality and workflow validation through the Ordanis contribution
- Java and JavaFX academic practice projects
- Networking and systems fundamentals
- International teamwork through the ECIU Venture Challenge

## Technology

- Next.js with React and TypeScript
- Vite / vinext build tooling
- Tailwind CSS 4
- GitHub Actions and GitHub Pages static deployment

## Run locally

Requires Node.js 22.13 or newer.

```bash
npm ci
npm run dev
```

## Checks and production build

```bash
npm run lint
npm test
```

`npm test` runs the verified production build followed by the repository's Node-based test suite.

## Deployment

The GitHub Actions workflow in `.github/workflows/deploy.yml` builds the static site and deploys `dist/client` to GitHub Pages when changes are pushed to `main`. The live site should be updated through a reviewed change to the default branch.

## Portfolio content

The portfolio includes selected contribution work, ECIU challenge experience, education, technical foundations, and Java practice projects. The Java exercises are presented as academic practice, not production systems. Heap Sort is listed as in progress until implementation and testing are complete.
