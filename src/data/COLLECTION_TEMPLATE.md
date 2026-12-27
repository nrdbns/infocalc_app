# InfoCalc — Collection Structure Template

Fill out one block like this for each **year** (or **Master specialty**) in any department, and send it to add it to InfoCalc.

## Program File Template

Save under `src/data/<department>/<cycle>/<id>.js` (for example `src/data/mathematiques/licence/L1.js` or `src/data/informatique/master/M1-ia.js`):

```js
export default {
  id: 'mathematiques-licence-L1', // unique: <department>-<cycle>-<year>[-<track>]
  semesters: [
    {
      id: 'S1',
      ues: [
        {
          id: 'UEF11',
          type: 'UEF', // UEF | UEM | UED | UET
          name: {
            fr: 'Mathématiques 1', // optional: omit if you only have the UE code
            en: 'Mathematics 1',
            ar: 'الرياضيات 1',
          },
          modules: [
            {
              id: 'analyse-1', // unique within this file
              name: {
                fr: 'Analyse 1',
                en: 'Analysis 1',
                ar: 'التحليل 1',
              },
              coef: 4,
              credits: 6,
              // Allowed weight keys: ex, td, tp, cc, jury (must sum to 1)
              weights: { ex: 0.6, td: 0.4 },
              // Optional: add `tp` only if TP can be toggled on/off
              // tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
          ],
        },
      ],
    },
    {
      id: 'S2',
      ues: [
        // Same structure as S1 (must total 18 coefs and 30 credits per semester)
      ],
    },
  ],
};
```

## Quick Checklist Before Sending Data
- Each semester totals **18 coefficients** (or specify `expectedCoef: 17` on the program export if the track totals 17 coefs, like Master ISI) and **30 credits**.
- Every module `weights` object sums to **1.0** (e.g. `{ ex: 0.6, td: 0.4 }`, `{ ex: 1 }`, `{ cc: 1 }`, `{ jury: 1 }`).
- If you don't have English/Arabic names yet, just fill `fr` and we can translate the rest.
