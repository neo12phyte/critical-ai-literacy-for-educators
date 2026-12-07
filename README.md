# Critical AI Literacy for Educators

A responsive, self-paced professional development micro-course for K–12 and higher-education educators. Built with plain HTML, CSS, and JavaScript; there is no build step or runtime dependency.

## Run locally

Open `index.html` in a modern browser. Alternatively, run a local server from this folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy with GitHub Pages

This repository includes a GitHub Actions workflow at `.github/workflows/deploy-pages.yml`. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. The workflow deploys on pushes to `main` and supports manual runs.

The intended clean course URL is:

https://neo12phyte.github.io/critical-ai-literacy-for-educators/

## Course flow

1. **Module 1 — Understanding and spotting made-up AI information**: 30–35 minutes, including the 21:55 podcast *Why AI Models Confidently Lie*, temperature and source-use teaching activity, listening reflection, classroom reflection, and three-question check.
2. **Module 2 — Understanding and checking AI bias**: concept briefing, the 5:51 podcast *Why Medical AI Bias Cannot Be Fixed*, feedback comparison, an activity showing how professional-looking feedback can still be unfair, listening reflection, and sorting check.
3. **Module 3 — Using AI without relying on it too much**: concept briefing, the 5:08 podcast *Why We Blindly Trust AI*, an evidence-first activity that shows the marking guide and student work before learners check each AI statement, listening reflection, and two decision scenarios.
4. **Final assessment**: five randomly selected scenarios from a ten-item bank; 80% (4/5) required to pass.
5. **Completion**: personalised 1.5-hour PD certificate PDF and shareable badge PNG.

Total podcast listening time is approximately 32 minutes 54 seconds. Module 1 is listed as 30–35 minutes because it includes the 21:55 podcast plus reading, practice, and reflection. The course is designed as a 90-minute PD experience.

## Add the podcast audio files

The player cards are ready, but the MP3 binaries must also be uploaded to this repository. The connected GitHub integration used for the code updates does not expose a binary-file upload action.

In GitHub, open the `podcasts/` folder and choose **Add file → Upload files**. Upload the three supplied MP3 recordings using these exact filenames:

| Module | Required filename | Duration |
|---|---|---:|
| 1 — Hallucinations | `Why_AI_Models_Confidently_Lie (hallucinating).mp3` | 21:55 |
| 2 — Bias | `Why_Medical_AI_Bias_Cannot_Be_Fixed(bias).mp3` | 5:51 |
| 3 — Overreliance | `Why_We_Blindly_Trust_AI(overreliance).mp3` | 5:08 |

Do not change the filenames. The site references these paths:

- `podcasts/Why_AI_Models_Confidently_Lie (hallucinating).mp3`
- `podcasts/Why_Medical_AI_Bias_Cannot_Be_Fixed(bias).mp3`
- `podcasts/Why_We_Blindly_Trust_AI(overreliance).mp3`

After the MP3s are committed, the existing Pages workflow will deploy the players and audio.

## Design and teaching notes

- The Hallucination Inspector is an illustrative simulation, not a live model or measured accuracy benchmark. Temperature is not a truth setting, and retrieval-augmented generation does not guarantee correctness.
- The bias exercise contrasts identity-based or deficit-framed feedback with observable, criterion-linked feedback. Human review remains essential.
- The Module 3 activity shows the marking guide and student work, then asks learners to compare each AI statement with the evidence provided. Feedback explains why each statement is or is not supported.
- The certificate is generated client-side as a PDF. Learner details and module progress are stored locally in the browser.
- Listening checkboxes are self-attestations and are not a technical verification that the full audio was played.

## Research references

- MIT Sloan Teaching & Learning Technologies, [When AI Gets It Wrong: Addressing AI Hallucinations and Bias](https://mitsloanedtech.mit.edu/ai/basics/addressing-ai-hallucinations-and-bias/)
- OpenAI, [Why language models hallucinate](https://openai.com/index/why-language-models-hallucinate/)
- Stanford HAI, [What is Bias (in AI)?](https://hai.stanford.edu/ai-definitions/what-is-bias-in-ai)
- Stanford HAI, [AI Overreliance Is a Problem. Are Explanations a Solution?](https://hai.stanford.edu/news/ai-overreliance-problem-are-explanations-solution)

## Classroom reflection and discussion

Each learning module includes a classroom-based reflection prompt. Educators apply the module strategies to a realistic teaching scenario, identify the checks or safeguards they would use, and justify their decisions about responsible AI use. A final synthesis prompt invites educators to draft a practical AI-use decision rule for their department.

Reflection responses are saved locally in the learner's browser and are not required to unlock the next module or pass the assessment.

## Required learning components

Each of the three modules explicitly includes all four components:

1. **AI concept explanation** — a plain-language explanation of the concept and why the issue occurs.
2. **Educational examples** — classroom or school scenarios showing how the issue may affect teaching, learning, feedback, or student decisions.
3. **Identification and response strategies** — practical steps educators can use to recognise the concern, verify or audit an output, and respond appropriately.
4. **Reflection and discussion** — a classroom-application scenario with prompts asking participants to apply the strategies and justify their responsible AI-use decisions.

The three module reflection responses and final synthesis reflection are saved locally in the learner's browser.
