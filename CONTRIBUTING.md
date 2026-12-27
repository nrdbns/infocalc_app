# Contributing to InfoCalc

Contributions are welcome, especially new Algerian university curricula, curriculum corrections, and Arabic/English translation improvements.

## Setup

```bash
git clone https://github.com/nrdbns/infocalc_app.git
cd infocalc_app
npm ci
npm run dev
```

## Adding or Updating a Curriculum

1. Follow the schema in [src/data/COLLECTION_TEMPLATE.md](src/data/COLLECTION_TEMPLATE.md).
2. Add the program file under `src/data/<department>/<cycle>/<id>.js`.
3. Register or activate the entry in [src/data/registry.js](src/data/registry.js).
4. Run `npm test` — `src/data/data.test.js` automatically verifies semester coefficients, credits, unique module IDs, and weight sums.

## Before Opening a Pull Request

```bash
npm run lint
npm run format:check
npm test
npm run build
```

Keep pull requests focused and include a short description of the change and source syllabus when modifying curriculum data.
