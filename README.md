# Critical AI Literacy for Educators

A responsive, self-paced professional development micro-course for K–12 and higher-education educators. Built with plain HTML, CSS, and JavaScript; there is no build step or runtime dependency.

## Run locally

Open `index.html` in a modern browser. Alternatively, run a local server from this folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy with GitHub Pages

This repository includes a GitHub Actions workflow at `.github/workflows/deploy-pages.yml`. It deploys the site on pushes to `main` and supports manual runs.

In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. The workflow will publish the course at:

https://neo12phyte.github.io/critical-ai-literacy-for-educators/

The URL is intentionally shared without tracking query parameters.

## Course flow

1. **Module 1 — Understanding & spotting AI hallucinations**: concept briefing, temperature/RAG teaching simulator, and a three-question check.
2. **Module 2 — Unpacking & auditing AI bias**: concept briefing, feedback comparison, veneer-of-objectivity reveal, and a sorting check.
3. **Module 3 — Breaking overreliance & human-in-the-loop pedagogy**: concept briefing, detailed-versus-highlighted explanation simulator, and two decision scenarios.
4. **Final assessment**: five randomly selected scenarios from a ten-item bank; 80% (4/5) required to pass.
5. **Completion**: personalised certificate PDF and shareable badge PNG.

Progress and certificate details are stored in local storage in the learner's browser. Learner information is not transmitted to a server. Clearing browser storage resets progress.

## Design and teaching notes

- The Hallucination Inspector is an illustrative simulation, not a live model or measured accuracy benchmark. Temperature is not a truth setting, and retrieval-augmented generation does not guarantee correctness.
- The bias exercise contrasts identity-based or deficit-framed feedback from observable, criterion-linked feedback. Human review remains essential.
- The cognitive-load simulator records the learner's task completion time and detection accuracy. It does not promise that one explanation style will be faster for every person.
- The certificate is generated client-side as a PDF. The print option opens the browser print dialog for the certificate preview; the download option creates a standalone PDF.

## Research references

- MIT Sloan Teaching & Learning Technologies, [When AI Gets It Wrong: Addressing AI Hallucinations and Bias](https://mitsloanedtech.mit.edu/ai/basics/addressing-ai-hallucinations-and-bias/)
- OpenAI, [Why language models hallucinate](https://openai.com/index/why-language-models-hallucinate/)
- Stanford HAI, [What is Bias (in AI)?](https://hai.stanford.edu/ai-definitions/what-is-bias-in-ai)
- Stanford HAI, [AI Overreliance Is a Problem. Are Explanations a Solution?](https://hai.stanford.edu/news/ai-overreliance-problem-are-explanations-solution)
