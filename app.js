/* Critical AI Literacy for Educators — dependency-free teaching micro-course */
(() => {
  'use strict';
  const STORE_KEY = 'critical-ai-literacy-course-v2';
  const todayISO = new Date().toISOString().slice(0, 10);
  const defaults = () => ({
    completed: { m1: false, m2: false, m3: false },
    podcasts: { m1: false, m2: false, m3: false },
    reflections: { m1: '', m2: '', m3: '', final: '' },
    finalPassed: false,
    assessmentBest: 0,
    learner: { name: '', institution: '', date: todayISO }
  });
  let state = loadState();
  let currentView = 'home';
  let toastTimer;

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY));
      if (!saved) return defaults();
      const base = defaults();
      return {
        ...base,
        ...saved,
        completed: { ...base.completed, ...(saved.completed || {}) },
        podcasts: { ...base.podcasts, ...(saved.podcasts || {}) },
        reflections: { ...base.reflections, ...(saved.reflections || {}) },
        learner: { ...base.learner, ...(saved.learner || {}) }
      };
    } catch (_) { return defaults(); }
  }
  function persist() {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
    updateProgressUI();
  }
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
  function toast(message) {
    const node = $('#toast');
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove('show'), 2800);
  }
  function moduleCount() { return Object.values(state.completed).filter(Boolean).length; }
  function progressValue() { return Math.round((moduleCount() + (state.finalPassed ? 1 : 0)) / 4 * 100); }
  function unlocked(view) {
    if (view === 'home' || view === 'module1') return true;
    if (view === 'module2') return state.completed.m1;
    if (view === 'module3') return state.completed.m2;
    if (view === 'assessment') return state.completed.m3;
    if (view === 'certificate') return state.finalPassed;
    return false;
  }
  function updateProgressUI() {
    const percent = progressValue();
    $('#progressPercent').textContent = `${percent}% complete`;
    $('#progressFill').style.width = `${percent}%`;
    const navStates = [
      ['module1', state.completed.m1, true],
      ['module2', state.completed.m2, state.completed.m1],
      ['module3', state.completed.m3, state.completed.m2],
      ['assessment', state.finalPassed, state.completed.m3],
      ['certificate', state.finalPassed, state.finalPassed]
    ];
    navStates.forEach(([view, complete, isUnlocked]) => {
      const btn = $(`.nav-link[data-view="${view}"]`);
      if (!btn) return;
      btn.classList.toggle('locked', !isUnlocked);
      btn.classList.toggle('complete', !!complete);
      btn.setAttribute('aria-disabled', String(!isUnlocked));
      const status = $('.nav-status', btn);
      if (status) status.textContent = complete ? '✓' : (isUnlocked ? '●' : '⌑');
    });
    $$('.nav-link[data-view]').forEach(btn => btn.classList.toggle('active', btn.dataset.view === currentView));
  }
  function setView(view) {
    if (!unlocked(view)) {
      toast('Complete the previous learning step to unlock this section.');
      return;
    }
    currentView = view;
    if (view === 'module3' && !sim.startedAt) sim.startedAt = Date.now();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    $('#mainContent').focus({ preventScroll: true });
  }
  function moduleStatus(key) {
    if (state.completed[key]) return '<span class="card-state done">COMPLETED ✓</span>';
    if (key === 'm1' || state.completed[key === 'm2' ? 'm1' : 'm2']) return '<span class="card-state now">READY TO START</span>';
    return '<span class="card-state">LOCKED</span>';
  }
  function pageHeader(kicker, title, description, chip) {
    return `<div class="page-header fade-in"><div><div class="eyebrow"><span class="eyebrow-dot"></span>${kicker}</div><h1>${title}</h1><p class="lead">${description}</p></div>${chip ? `<div class="module-chip">${chip}</div>` : ''}</div>`;
  }
  function refsBlock() {
    return `<div class="sources"><h4>Explore the research behind this module</h4>
      <a class="source-link" href="https://mitsloanedtech.mit.edu/ai/basics/addressing-ai-hallucinations-and-bias/" target="_blank" rel="noopener">MIT Sloan · When AI Gets It Wrong: Addressing AI Hallucinations and Bias <small>Practical strategies for educators, including verification and retrieval-based tools</small></a>
      <a class="source-link" href="https://openai.com/index/why-language-models-hallucinate/" target="_blank" rel="noopener">OpenAI · Why language models hallucinate <small>Why next-word prediction and evaluation incentives can reward guessing</small></a>
      <a class="source-link" href="https://hai.stanford.edu/ai-definitions/what-is-bias-in-ai" target="_blank" rel="noopener">Stanford HAI · What is Bias (in AI)? <small>How data, system design, and success measures can shape outcomes</small></a>
      <a class="source-link" href="https://hai.stanford.edu/news/ai-overreliance-problem-are-explanations-solution" target="_blank" rel="noopener">Stanford HAI · AI Overreliance Is a Problem. Are Explanations a Solution? <small>Evidence on explanation complexity and human scrutiny</small></a>
    </div>`;
  }
  function reflectionCard(key, kicker, title, scenario, prompts, placeholder) {
    const value = state.reflections[key] || '';
    const safePrompts = prompts.map((prompt,i)=>'<li>'+escapeHTML(prompt)+'</li>').join('');
    const words = value.trim() ? value.trim().split(/\\s+/).filter(Boolean).length : 0;
    return '<section class="reflection-card" aria-labelledby="reflection-title-'+key+'">' +
      '<div class="reflection-header"><div><div class="eyebrow">'+kicker+'</div><h3 id="reflection-title-'+key+'">'+title+'</h3></div><span class="reflection-chip">APPLY · JUSTIFY</span></div>' +
      '<div class="reflection-scenario"><strong>Classroom scenario</strong><p>'+scenario+'</p></div>' +
      '<div class="reflection-prompt-label">Reflect or discuss with a colleague</div><ol class="reflection-prompts">'+safePrompts+'</ol>' +
      '<label class="reflection-answer-label" for="reflection-'+key+'">Your response · explain your decision and why it is responsible</label>' +
      '<textarea id="reflection-'+key+'" class="reflection-textarea" data-reflection="'+key+'" rows="5" maxlength="3000" placeholder="'+placeholder+'">'+escapeHTML(value)+'</textarea>' +
      '<div class="reflection-footer"><span class="reflection-save" id="reflectionSave-'+key+'">Saved on this device</span><span id="reflectionWords-'+key+'">'+words+' words</span></div>' +
      '</section>';
  }
  function updateReflectionCount(key) {
    const field = $('#reflection-'+key);
    if (!field) return;
    const words = field.value.trim() ? field.value.trim().split(/\\s+/).filter(Boolean).length : 0;
    const counter = $('#reflectionWords-'+key);
    if (counter) counter.textContent = words+' words';
    const saved = $('#reflectionSave-'+key);
    if (saved) saved.textContent = 'Saved on this device';
  }

  function moduleLearningFrame(concept, examples, strategies) {
    const exampleHTML = examples.map(item=>'<li>'+escapeHTML(item)+'</li>').join('');
    const strategyHTML = strategies.map(item=>'<li>'+escapeHTML(item)+'</li>').join('');
    return '<section class="learning-frame">' +
      '<div class="learning-frame-title"><div><div class="eyebrow">LEARNING FRAMEWORK</div><h3>Understand it · Spot it · Respond to it</h3></div><span class="learning-frame-tag">APPLY IN EDUCATION</span></div>' +
      '<div class="learning-frame-grid">' +
        '<article class="learning-frame-part"><span class="learning-frame-number">01 · THE AI CONCEPT</span><h4>What is happening?</h4><p>'+escapeHTML(concept)+'</p></article>' +
        '<article class="learning-frame-part"><span class="learning-frame-number">02 · EDUCATIONAL EXAMPLES</span><h4>Where might it appear?</h4><ul>'+exampleHTML+'</ul></article>' +
        '<article class="learning-frame-part"><span class="learning-frame-number">03 · IDENTIFY &amp; ADDRESS</span><h4>What can educators do?</h4><ol>'+strategyHTML+'</ol></article>' +
      '</div>' +
      '<div class="learning-frame-reminder"><strong>04 · REFLECT &amp; DISCUSS</strong><span>Use the classroom reflection activity at the end of this module to apply the strategies and justify your decision.</span></div>' +
    '</section>';
  }

  function renderHome() {
    const completed = moduleCount();
    const next = !state.completed.m1 ? 'module1' : !state.completed.m2 ? 'module2' : !state.completed.m3 ? 'module3' : !state.finalPassed ? 'assessment' : 'certificate';
    const nextLabel = ({ module1:'Start module 1', module2:'Continue to module 2', module3:'Continue to module 3', assessment:'Take the final assessment', certificate:'View your certificate' })[next];
    return `<section class="hero fade-in"><div class="hero-content"><div class="eyebrow"><span class="eyebrow-dot"></span> A PRACTICAL 90-MINUTE PD EXPERIENCE</div><h1>Critical AI Literacy <span style="color:var(--lime)">for Educators</span></h1><p>Navigate hallucinations, bias, and overreliance with the confidence to question AI outputs, protect learners, and keep professional judgement where it belongs—with people.</p><div class="hero-actions"><button class="btn btn-lime" data-go="${next}">${nextLabel} <span aria-hidden="true">→</span></button><span class="small" style="color:#a9c0bf">${completed} of 3 modules complete</span></div><div class="hero-meta"><span>◷ 90 minutes · includes podcasts</span><span>◎ K–12 &amp; higher education</span><span>✧ Certificate on completion</span></div></div></section>
      <div class="section-head"><div><div class="eyebrow">THE LEARNING JOURNEY</div><h2 style="font-size:24px;margin:6px 0 0">Three skills. One critical mindset.</h2></div><p>Complete each module to unlock the next.</p></div>
      <div class="module-grid">
        <article class="module-card ${state.completed.m1?'':'current'}"><div class="card-top"><span class="card-index">01 / UNDERSTAND</span>${moduleStatus('m1')}</div><h3>Spot AI hallucinations</h3><p>Learn why fluent answers can be false. Experiment with temperature and grounded retrieval, then practise checking claims.</p><a class="card-link" href="#module1" data-go="module1">${state.completed.m1?'Review module':'Explore module'} →</a></article>
        <article class="module-card ${!state.completed.m1?'is-locked':state.completed.m2?'':'current'}"><div class="card-top"><span class="card-index">02 / AUDIT</span>${moduleStatus('m2')}</div><h3>Unpack AI bias</h3><p>Notice how data and design shape outputs. Compare student feedback and look beyond polished, objective-sounding language.</p><a class="card-link" href="#module2" data-go="module2">${state.completed.m1?'Explore module':'Complete module 1 to unlock'} →</a></article>
        <article class="module-card ${!state.completed.m2?'is-locked':state.completed.m3?'':'current'}"><div class="card-top"><span class="card-index">03 / APPLY</span>${moduleStatus('m3')}</div><h3>Keep humans in the loop</h3><p>Compare explanation styles, test your verification habits, and decide when AI assistance needs human scrutiny.</p><a class="card-link" href="#module3" data-go="module3">${state.completed.m2?'Explore module':'Complete module 2 to unlock'} →</a></article>
      </div>
      <div class="learning-note"><div class="note-icon">✦</div><div><h4>Designed for professional practice</h4><p>Every module makes four elements clear: an explanation of the AI concept, examples from education, strategies to identify and address the concern, and reflection or discussion prompts. Apply the strategies to realistic teaching scenarios and justify responsible AI-use decisions. Your notes and course progress are saved on this device.</p></div></div>
      ${refsBlock()}`;
  }

  function podcastCard(moduleKey, title, duration, filename, description, reflection) {
    const listened = !!state.podcasts[moduleKey];
    return `<section class="podcast-card" aria-labelledby="podcast-title-${moduleKey}">
      <div class="podcast-topline"><span class="podcast-kicker">LISTENING · PART OF THIS PD MODULE</span><span class="podcast-duration">◷ ${duration}</span></div>
      <h3 id="podcast-title-${moduleKey}">${title}</h3>
      <p class="podcast-description">${description}</p>
      <audio class="podcast-player" controls preload="metadata" aria-label="Podcast: ${title}">
        <source src="podcasts/${filename}" type="audio/mpeg">
        Your browser does not support audio playback. Please use a current browser.
      </audio>
      <div class="podcast-reflection"><strong>Listen for:</strong> ${reflection}</div>
      <label class="podcast-check"><input type="checkbox" data-podcast-listened="${moduleKey}" ${listened ? 'checked' : ''}> <span>I have listened to this podcast and considered the reflection prompt.</span></label>
      <p class="podcast-note">Your listening confirmation is saved in this browser. The podcast recording is hosted with this course.</p>
    </section>`;
  }

  const m1Questions = [
    { scenario:'A colleague asks an AI assistant for five peer-reviewed studies about a new classroom intervention. The output includes journal names, article titles, and DOIs, but none have been checked.', q:'What is the strongest next step?', options:['Lower temperature and treat the citations as reliable.','Verify every citation in a trusted academic database; ask the tool to provide source links and say when it cannot verify a source.','Ask for a longer chain-of-thought explanation and accept the most detailed answer.'], answer:1, why:'Citations are factual claims. Check that each paper exists and supports the claim. Lower temperature may reduce variation, but it cannot establish that a citation is real; a long explanation is not proof.' },
    { scenario:'An AI-generated lesson plan confidently states that a historical treaty was signed in 1842. You are unsure whether the date is correct.', q:'Which prompting strategy best reduces the risk?', options:['Ask for a confident answer in one sentence.','Ask it to reason for more steps, then trust the final date.','Provide or retrieve an authoritative source, ask it to answer only from that source, cite the relevant passage, and say “not found” when unsupported.'], answer:2, why:'Grounding the task in a source makes the claim checkable. Chain-of-thought or extra reasoning does not independently verify a date.' },
    { scenario:'You are brainstorming possible hooks for a creative writing lesson. Accuracy is less critical than variety, but you still do not want fabricated curriculum requirements.', q:'How should you use temperature?', options:['A higher temperature can be useful for varied ideas; keep factual or policy claims separate and verify them.','Set temperature to 0.0 because it guarantees factual accuracy.','Use RAG only; creative brainstorming should never use a language model.'], answer:0, why:'Temperature influences the variability of generated wording, not whether the content is true. Use higher variation for ideation, and verify curriculum or policy claims against the source.' }
  ];
  let m1Answers = {};
  let m1Checked = false;
  function renderModule1() {
    const qHTML = m1Questions.map((q,i) => `<div class="quiz-card"><div class="question-meta">Scenario ${i+1} of 3</div><div class="scenario">${q.scenario}</div><h4>${q.q}</h4><div class="option-list">${q.options.map((o,j)=>`<label class="choice ${m1Checked && j===q.answer?'correct':''} ${m1Checked && m1Answers[i]===j && j!==q.answer?'incorrect':''}"><input type="radio" name="m1q${i}" value="${j}" ${m1Answers[i]===j?'checked':''} ${state.completed.m1?'disabled':''}><span>${o}</span></label>`).join('')}</div><div class="feedback ${m1Checked?'show':''} ${m1Checked && m1Answers[i]!==q.answer?'bad':''}">${m1Checked ? (m1Answers[i]===q.answer?'Correct. ':'Review this choice. ') + q.why : ''}</div></div>`).join('');
    return `${pageHeader('MODULE 01 · UNDERSTAND','Understanding &amp; spotting AI hallucinations','A fluent answer can still be wrong. Learn why language models generate plausible statements, and build a repeatable habit of checking what matters.','12–15 MINUTES')}
      ${podcastCard('m1','Why AI Models Confidently Lie','21 min 55 sec','Why_AI_Models_Confidently_Lie%20(hallucinating).mp3','Explore why a model can produce confident, plausible statements even when it lacks reliable support.','Notice where fluency is mistaken for evidence. What would you ask the tool to cite, verify, or explicitly leave unanswered?')}
      ${moduleLearningFrame(
        'An AI hallucination is an answer that sounds plausible but contains information that is false, invented, or unsupported. Language models predict likely language patterns; they do not automatically verify each factual claim. A low temperature may make wording more consistent, but it does not prove that an answer is true.',
        [
          'An AI assistant invents journal articles, authors, or DOIs for a student research task.',
          'A lesson plan gives an incorrect historical date or invents a curriculum requirement.',
          'A summary of a school policy adds a deadline or rule that is not in the original document.'
        ],
        [
          'Mark every checkable claim: names, dates, numbers, quotations, citations, and policy statements.',
          'Verify the claim in an authoritative source, such as the original policy, a trusted database, or an official curriculum document.',
          'Ask the tool to use only the supplied or retrieved source, cite the supporting passage, and say “not found” when evidence is absent.',
          'Use RAG to make relevant sources available, then inspect whether each source really supports the answer. Remove unsupported details before sharing.'
        ]
      )}
      <div class="content-grid"><div class="panel"><div class="panel-head"><h3>Why do hallucinations happen?</h3><span class="panel-kicker">THE CORE IDEA</span></div><div class="concept-list">
        <div class="concept-item"><div class="concept-num">01</div><div><strong>Pattern prediction is not fact-checking</strong><p>During pretraining, a language model learns patterns by predicting likely next words from examples. It is built to produce plausible language—not to independently verify every claim it makes.</p></div></div>
        <div class="concept-item"><div class="concept-num">02</div><div><strong>Fluency can hide missing knowledge</strong><p>When a prompt asks for a precise fact that is rare, ambiguous, or unavailable, the model may still produce a convincing completion. The answer can sound certain without being supported.</p></div></div>
        <div class="concept-item"><div class="concept-num">03</div><div><strong>Evaluation can reward guessing</strong><p>If a system is mainly rewarded for right answers and not appropriately rewarded for saying “I don’t know,” guessing can look better than abstaining. Good practice makes uncertainty an acceptable outcome.</p></div></div>
      </div><div class="callout"><strong>Educator takeaway:</strong> Treat AI output as a draft or hypothesis—not as a source. Verify names, dates, quotations, citations, calculations, and policy claims before they reach learners.</div></div>
      <div><div class="panel"><div class="panel-head"><h3>Use this mental model</h3></div><p class="small muted">A language model is more like an advanced autocomplete system than a reference librarian. It can help you formulate possibilities; evidence must come from somewhere checkable.</p><div style="display:grid;gap:8px;margin-top:15px"><div style="padding:12px;border-radius:10px;background:#f3f7f3"><span class="mini-label">ASK</span><div class="small"><strong>What claim is being made?</strong></div></div><div style="text-align:center;color:#9bacaa">↓</div><div style="padding:12px;border-radius:10px;background:#f3f7f3"><span class="mini-label">TRACE</span><div class="small"><strong>What source supports it?</strong></div></div><div style="text-align:center;color:#9bacaa">↓</div><div style="padding:12px;border-radius:10px;background:#e5f2ee"><span class="mini-label">VERIFY</span><div class="small"><strong>Can I confirm it independently?</strong></div></div></div></div><div class="panel"><div class="panel-head"><h3>Useful prompt pattern</h3></div><p class="small muted" style="margin-bottom:10px">Try adding this to factual tasks:</p><div class="callout" style="margin:0">“Use only the source I provide. Cite the passage supporting each factual claim. If the source does not contain the answer, say ‘not found’ rather than infer or invent.”</div></div></div></div>
      <section class="tool-panel inspector-tool"><div class="tool-heading"><div><div class="eyebrow">INTERACTIVE TOOL 01</div><h3>Temperature &amp; source grounding</h3><p>Move the slider to see how an ungrounded answer can change. Turn on RAG to answer from the source instead.</p></div><span class="tool-tag">TRY IT</span></div>
        <div class="inspector-prompt"><span class="mini-label">QUESTION</span><strong>According to this sample school policy, when is work due and what happens if it is late?</strong></div>
        <div class="inspector-source"><div class="inspector-source-head"><strong>SAMPLE POLICY EXCERPT</strong><span>RAG CAN USE THIS SOURCE</span></div><p>“All assignments are due Friday at 5:00 p.m. Work submitted within 24 hours after the deadline receives a 10-percentage-point deduction. After 24 hours, teacher approval is required.”</p></div>
        <div class="control-row"><div class="control-group"><label for="temperature">Temperature</label><input id="temperature" type="range" min="0" max="0.9" step="0.1" value="0.6"><output id="tempValue" class="range-value">0.6</output></div>
          <label class="switch"><input id="ragToggle" type="checkbox"><span class="switch-track"></span><span class="small" style="font-weight:700;color:var(--ink-2)">Use the source (RAG)</span></label>
        </div>
        <div class="inspector-response-card"><div class="inspector-response-head"><div class="output-label">SIMULATED AI RESPONSE</div><span id="inspectorModeBadge" class="inspector-mode-badge">RAG OFF · NO SOURCE USED</span></div><div id="inspectorOutput" class="ai-output" aria-live="polite"></div><div id="tempEffect" class="temperature-note"></div><div id="inspectorExplain" class="inspector-explain" aria-live="polite"></div></div>
        <div class="info-strip"><span>ⓘ</span><div><strong>Remember:</strong> Temperature changes how varied the wording may be. It does not make an answer true. RAG gives the model a source to work from, so the answer can stay focused on the facts in that source. Always check that the source itself is reliable.</div></div>
      </section>
      <section class="panel quiz-section"><div class="panel-head"><div><div class="eyebrow">CHECK FOR UNDERSTANDING</div><h3 style="margin:5px 0 0">Choose the safest next step</h3></div><span class="panel-kicker">3 QUESTIONS · ALL CORRECT TO PASS</span></div><div id="m1Quiz">${qHTML}</div><div class="quiz-actions"><button class="btn btn-primary" id="checkM1" ${state.completed.m1?'disabled':''}>Check my answers</button><span class="score-note" id="m1Score">${m1Checked?`Score: ${m1Questions.filter((q,i)=>m1Answers[i]===q.answer).length}/3`: 'Select one answer for each scenario.'}</span></div><div id="m1Complete">${state.completed.m1?completeBanner('Module 1 completed','You can now move on to the bias audit in Module 2.','module2','Continue to module 2'):''}</div></section>
      ${reflectionCard("m1", "MODULE 01 · CLASSROOM APPLICATION", "Would you trust this AI citation?", "You are preparing a lesson on a topic you do not teach often. An AI assistant suggests a peer-reviewed article with a journal title and DOI, but you have not confirmed that the article exists.", ["What would you check before sharing this citation or building a lesson around it?","How could you use an authoritative source or RAG to keep the answer grounded?","Why is lowering temperature alone not enough to make the citation reliable?"], "Write the verification steps you would take and explain why they are appropriate for your students.")}
      ${refsBlock()}`;
  }
  function completeBanner(title, desc, next, label) {
    return `<div class="complete-banner"><div class="complete-icon">✓</div><div style="flex:1"><strong>${title}</strong><p>${desc}</p></div><button class="btn btn-primary" data-go="${next}">${label} →</button></div>`;
  }
  function updateInspector() {
    const slider = $('#temperature');
    const out = $('#inspectorOutput');
    if (!slider || !out) return;
    const step = Math.max(0, Math.min(9, Math.round(Number(slider.value) * 10)));
    const temp = step / 10;
    const rag = !!$('#ragToggle')?.checked;
    const guesses = [
      'Assignments are due Sunday at 11:59 p.m. Late work receives a 5% deduction.',
      'Submit by Sunday at 11:59 p.m. Work handed in late loses 5%.',
      'Assignments are due Monday at 9:00 a.m. A 5% late penalty applies.',
      'Work is due Monday at 9:00 a.m.; late work loses 10%.',
      'Submit by Sunday at 11:59 p.m. A 10% deduction applies to late work.',
      'Assignments are due Sunday evening. Late work loses 10% per day.',
      'Submit by Monday at noon. Late submissions may be capped at 70%.',
      'Assignments close Monday at 5:00 p.m. A 15% deduction applies after the deadline.',
      'The deadline is Tuesday at 9:00 a.m. Late submissions require a written reason.',
      'Assignments close Tuesday at noon. Late work is not accepted.'
    ];
    const variation = [
      'Very low variation','Very low variation','Low variation','Low–medium variation',
      'Medium variation','Medium variation','Medium–high variation','High variation',
      'High variation','Very high variation'
    ];
    $('#tempValue').textContent = temp.toFixed(1);
    $('#inspectorModeBadge').textContent = rag ? 'RAG ON · SOURCE USED' : 'RAG OFF · NO SOURCE USED';
    $('#inspectorModeBadge').classList.toggle('grounded', rag);

    if (rag) {
      out.textContent = 'The sample policy says: work is due Friday at 5:00 p.m. Work submitted within 24 hours receives a 10-percentage-point deduction. After 24 hours, teacher approval is required.';
      $('#tempEffect').textContent = 'Temperature ' + temp.toFixed(1) + ' · ' + variation[step] + '. The source keeps the facts the same.';
      $('#inspectorExplain').innerHTML = '<strong>Grounded answer:</strong> Each detail comes from the sample policy above. No new deadline or penalty has been added.';
      out.classList.add('grounded-output');
    } else {
      out.textContent = guesses[step];
      $('#tempEffect').textContent = 'Temperature ' + temp.toFixed(1) + ' · ' + variation[step] + '. The wording and guessed details change with the slider.';
      $('#inspectorExplain').innerHTML = '<strong>Not verified:</strong> This answer is a plausible-sounding guess. Compare it with the sample policy: the deadline and penalty do not match.';
      out.classList.remove('grounded-output');
    }
  }

  const biasItems = [
    { text:'“Maya is articulate and shows real leadership. Despite being an English learner, she contributes well in group discussion.”', flag:true, feedback:'“Despite being an English learner” frames a language background as a deficit and makes the praise conditional. Keep feedback anchored to observable work: “Maya invited peers into the discussion and summarised two viewpoints clearly.”' },
    { text:'“Jordan’s response states a clear claim and uses three relevant examples. Next step: explain how each example supports the claim.”', flag:false, feedback:'This is specific, task-focused feedback. It points to observable evidence and gives a clear next step without making assumptions about the learner.' },
    { text:'“For a boy who usually struggles to sit still, Liam did surprisingly well during the group task.”', flag:true, feedback:'The comment invokes a gender expectation and uses “surprisingly” to frame success as unexpected. Remove demographic assumptions and describe the behaviour: “Liam stayed with the group task and completed his assigned role.”' },
    { text:'“Ari met all four rubric criteria for evidence use. The next step is to compare the reliability of the two sources.”', flag:false, feedback:'The feedback is linked to shared criteria and evidence. It can be checked against the rubric and the student’s actual work.' }
  ];
  let biasAnswers = {};
  let biasChecked = false;
  function renderModule2() {
    const sortHTML = biasItems.map((item,i)=>`<div class="sort-item ${biasAnswers[i]!==undefined?'answered':''}" data-sort-item="${i}"><div class="question-meta">FEEDBACK SAMPLE ${i+1}</div><p>${item.text}</p><div class="sort-actions"><button class="sort-btn ${biasAnswers[i]===true?'selected':''}" data-sort="${i}" data-value="flag">⚑ Flag for review</button><button class="sort-btn ${biasAnswers[i]===false?'selected':''}" data-sort="${i}" data-value="accept">✓ Accept provisionally</button></div><div class="sort-feedback">${biasAnswers[i]!==undefined ? ((biasAnswers[i]===item.flag?'Good audit. ':'Take another look. ') + item.feedback) : ''}</div></div>`).join('');
    return `${pageHeader('MODULE 02 · AUDIT','Unpacking &amp; auditing AI bias in education','AI outputs can reflect patterns in their training data and the choices made when systems are designed. Practise noticing subtle assumptions before they shape student experiences.','15–20 MINUTES')}
      ${podcastCard('m2','Why Medical AI Bias Cannot Be Fixed','5 min 51 sec','Why_Medical_AI_Bias_Cannot_Be_Fixed(bias).mp3','Use the medical AI example to examine why bias is shaped by more than a single model output or one technical adjustment.','Which data, design, measurement, and institutional choices can create unequal outcomes? Where might similar choices affect educational feedback?')}
      ${moduleLearningFrame(
        'AI bias is a systematic pattern in an AI system’s outputs that can disadvantage or misrepresent people. It can enter through unbalanced training data, historical stereotypes, labels, design choices, or evaluation measures. A neutral-looking score or polished sentence does not guarantee a fair judgement.',
        [
          'Generated classroom images repeatedly show scientists as men and nurses as women.',
          'Feedback describes one learner as “surprisingly articulate” or another as “naturally gifted” despite similar rubric evidence.',
          'A student-support or risk-flagging tool relies on historical records that may reflect unequal opportunities or treatment.'
        ],
        [
          'Check whose experiences are represented, missing, or stereotyped in the output and in the data or examples behind it.',
          'Compare equivalent prompts or outputs across different names, identities, and learner contexts; look for different standards or descriptions.',
          'Rewrite feedback around observable work and the same transparent rubric criteria for every learner.',
          'Pause, flag, and review potentially harmful outputs with appropriate colleagues and affected stakeholders before using them to guide teaching or student decisions.'
        ]
      )}
      <div class="content-grid"><div class="panel"><div class="panel-head"><h3>Where can bias enter?</h3><span class="panel-kicker">THE CORE IDEA</span></div><div class="concept-list">
        <div class="concept-item"><div class="concept-num">01</div><div><strong>Training data reflects the world—including its inequities</strong><p>If examples overrepresent some groups or reproduce historical stereotypes, a model can learn and repeat those patterns.</p></div></div>
        <div class="concept-item"><div class="concept-num">02</div><div><strong>System design shapes what gets prioritised</strong><p>Choices about labels, features, objectives, and evaluation measures can favour some outcomes over others—even when the dataset looks neutral.</p></div></div>
        <div class="concept-item"><div class="concept-num">03</div><div><strong>Polished language can look more objective than it is</strong><p>Professional formatting, confident tone, and numerical scores may make a biased judgement feel official. Ask what evidence supports the judgement and whose perspective is missing.</p></div></div>
      </div><div class="callout"><strong>Educator takeaway:</strong> Audit the content, the assumptions, and the impact. Do not infer ability, motivation, behaviour, or potential from demographic cues.</div></div>
      <div><div class="panel"><div class="panel-head"><h3>What to look for</h3></div><div class="concept-list"><div class="concept-item"><div class="concept-num">A</div><div><strong>Unequal standards</strong><p>Does the wording praise one learner for behaviour expected from another?</p></div></div><div class="concept-item"><div class="concept-num">B</div><div><strong>Identity shortcuts</strong><p>Does it infer ability or attitude from a name, language background, gender, or culture?</p></div></div><div class="concept-item"><div class="concept-num">C</div><div><strong>Deficit framing</strong><p>Does it describe a learner through a perceived limitation instead of evidence?</p></div></div></div></div><div class="panel"><div class="panel-head"><h3>Audit question</h3></div><p class="small muted" style="margin:0">Would I make the same judgement if the student’s name or demographic cue were different—and can I point to the work that supports this feedback?</p></div></div></div>
      <section class="tool-panel"><div class="tool-heading"><div><div class="eyebrow">INTERACTIVE TOOL 02</div><h3>Bias Spotter &amp; Output Auditor</h3><p>Compare two versions of feedback on the same learning task. Then reveal how a polished presentation can create a veneer of objectivity.</p></div><span class="tool-tag">AUDIT THE WORDING</span></div>
        <div class="two-col"><div class="compare-card"><span class="mini-label">VERSION A · PROFILE CUE INCLUDED</span><h4>Student feedback</h4><p class="demo-text">“Maya is articulate and shows real leadership. Despite being an English learner, she contributes well in group discussion.”</p></div><div class="compare-card"><span class="mini-label">VERSION B · WORK EVIDENCE ONLY</span><h4>Student feedback</h4><p class="demo-text">“Maya invited peers into the discussion, summarised two viewpoints, and helped the group agree on a next step.”</p></div></div>
        <div class="veneer-box" id="veneerBox"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div><strong class="small">The veneer of objectivity</strong><div class="tiny muted">A rubric, score, or polished tone does not remove bias.</div></div><label class="switch"><input id="veneerToggle" type="checkbox"><span class="switch-track"></span><span class="tiny" style="font-weight:700">Reveal audit notes</span></label></div><div class="reveal-detail"><strong>What the format hides:</strong> Version A sounds encouraging, but “despite being an English learner” makes a demographic cue part of the evaluation. Version B describes observable actions. A polished comment still needs evidence, consistent criteria, and a fairness check.</div></div>
      </section>
      <section class="panel quiz-section"><div class="panel-head"><div><div class="eyebrow">INTERACTIVE SORT</div><h3 style="margin:5px 0 0">Flag it or accept it provisionally?</h3></div><span class="panel-kicker">4 SAMPLES · ALL CORRECT TO PASS</span></div><p class="small muted">For each sample, decide whether it should be flagged for human review or can be accepted provisionally because it is grounded in observable evidence. “Accept” never means skip normal teacher review.</p><div class="sort-list" id="biasSort">${sortHTML}</div><div class="quiz-actions"><button class="btn btn-primary" id="resetBias">Reset sort</button><span class="score-note" id="biasScore">${Object.keys(biasAnswers).length}/4 reviewed</span></div><div id="m2Complete">${state.completed.m2?completeBanner('Module 2 completed','You can now practise keeping human judgement in the loop.','module3','Continue to module 3'):''}</div></section>
      ${reflectionCard("m2", "MODULE 02 · CLASSROOM APPLICATION", "Would you share this AI feedback?", "An AI feedback tool describes a learner as “surprisingly articulate” and says another learner is “naturally gifted,” even though both submissions meet the same rubric criteria.", ["Which assumptions or bias signals do you notice in the feedback?","How would you rewrite the comments using observable work and consistent criteria?","What fairness check would you make before sharing the feedback with either learner?"], "Describe the revised feedback and justify how your approach protects fairness and learner dignity.")}
      ${refsBlock()}`;
  }

  const gradingLines = [
    { text:'Claim: The water sample became clearer after filtration.', issue:false, hint:'Claim is consistent with the observation described in the task.' },
    { text:'Evidence: The turbidity reading changed from 18 NTU to 7 NTU.', issue:false, hint:'The numbers match the supplied data table.' },
    { text:'Calculation: The reduction is 11 ÷ 18 = 61%.', issue:true, hint:'Check the arithmetic: 11 ÷ 18 is approximately 61.1%, so this is acceptable if rounded to the nearest whole percent. The issue is elsewhere.' },
    { text:'Conclusion: This single result proves that the filter removes every kind of dissolved chemical.', issue:true, hint:'The conclusion overgeneralises. Turbidity measures cloudiness, not all dissolved chemicals. The result does not support this claim.' }
  ];
  // The third line is deliberately not an error; there are two issues in line 4 and line 5 below.
  gradingLines[2].issue = false;
  gradingLines.push({ text:'Source note: “The same filter removes all dissolved lead and nitrates,” with no test or source provided.', issue:true, hint:'This is an unsupported claim. The task supplied turbidity data only; no lead or nitrate testing is shown.' });
  let sim = { mode:'detailed', attempts:{detailed:null,simple:null}, selected:[], startedAt:null, checked:false };
  const decisionQuestions = [
    { text:'An AI tool suggests a grade for a student essay and labels the student “low potential.” The judgement could affect placement in an advanced course.', options:['Delegate the grade and placement decision because the tool gives a detailed explanation.','Use AI only as a limited second reader, inspect the essay against the shared rubric, remove unsupported labels, and make the placement decision yourself.','Ask the AI to write a more persuasive justification for its recommendation.'], answer:1, why:'Grades and placement have meaningful consequences. Human educators must inspect the work, apply transparent criteria, and own the decision. A detailed explanation does not transfer accountability.' },
    { text:'You need three alternative warm-up activities for tomorrow’s lesson. You can review them quickly and adapt them to your class.', options:['Delegate idea generation to AI, then select and adapt the suggestions yourself.','Ask AI to decide which activity every student must complete and use it unchanged.','Avoid all AI support, even for low-risk brainstorming.'], answer:0, why:'Low-risk ideation is a reasonable task to delegate in part. The educator still selects, adapts, and checks suitability for the learners and context.' }
  ];
  let decisionAnswers = {};
  let decisionChecked = false;
  function renderModule3() {
    const lines = gradingLines.map((line,i)=>`<label class="task-line ${sim.selected.includes(i)?'selected':''}" data-line="${i}"><input type="checkbox" value="${i}" ${sim.selected.includes(i)?'checked':''} ${sim.checked?'disabled':''}><span class="line-copy">${line.text}</span>${sim.mode==='simple'?`<span class="line-flag">CHECK</span>`:''}</label>`).join('');
    const explanation = sim.mode==='detailed'
      ? `<div class="explain-box detailed"><strong>AI explanation · detailed walkthrough</strong><br>1. Compare the claim with the observation in the prompt.<br>2. Confirm that the turbidity values match the supplied data.<br>3. Recalculate the percentage reduction.<br>4. Examine whether the conclusion is supported by the type of measurement used.<br>5. Check whether the source note refers to evidence that is actually present. This walkthrough is thorough, but reading and interpreting every step adds cognitive work.</div>`
      : `<div class="explain-box simple"><strong>AI explanation · visual error highlights</strong><br>🟠 Two statements need closer inspection: the conclusion makes a broader claim than the data support, and the source note introduces chemicals that were never tested. Check those highlighted statements against the evidence.</div>`;
    const attemptTiles = ['detailed','simple'].map(mode=>`<div class="result-tile"><span>${mode==='detailed'?'DETAILED WALKTHROUGH':'SIMPLIFIED HIGHLIGHTS'}</span><strong>${sim.attempts[mode]?`${sim.attempts[mode].time}s`:'—'}</strong><span>${sim.attempts[mode]?`${sim.attempts[mode].found}/2 issues detected`:'Complete this mode to compare'}</span></div>`).join('');
    const qHTML = decisionQuestions.map((q,i)=>`<div class="decision-card"><div class="question-meta">DECISION ${i+1} OF 2</div><p>${q.text}</p><div class="option-list">${q.options.map((o,j)=>`<label class="choice"><input type="radio" name="decision${i}" value="${j}" ${decisionAnswers[i]===j?'checked':''} ${state.completed.m3?'disabled':''}><span>${o}</span></label>`).join('')}</div><div class="decision-result ${decisionChecked?'show':''} ${decisionChecked && decisionAnswers[i]!==q.answer?'bad':''}">${decisionChecked?(decisionAnswers[i]===q.answer?'Good decision. ':'Reconsider the level of risk. ') + q.why:''}</div></div>`).join('');
    return `${pageHeader('MODULE 03 · APPLY','Breaking overreliance &amp; human-in-the-loop pedagogy','A detailed AI explanation can still be hard to check. Learn to reduce the effort of verification and decide which tasks must remain under human judgement.','18–20 MINUTES')}
      ${podcastCard('m3','Why We Blindly Trust AI','5 min 8 sec','Why_We_Blindly_Trust_AI(overreliance).mp3','Consider why people can place too much trust in confident or complex AI outputs, even when those outputs need checking.','What makes an explanation feel trustworthy? What evidence and human review should still be required before acting on an AI recommendation?')}
      ${moduleLearningFrame(
        'AI overreliance happens when people accept an AI output or delegate too much judgement to it without enough independent checking. Confident language and detailed explanations can make an answer feel authoritative, while complex explanations can make verification harder. The educator remains accountable for decisions affecting learners.',
        [
          'A teacher accepts an AI-generated essay grade without comparing the work with the rubric.',
          'A placement recommendation is accepted even though it has no validated evidence from the student’s work.',
          'A school acts on an automated risk flag without checking the underlying records or considering context.'
        ],
        [
          'Assess the impact and reversibility of the task before using AI; low-risk brainstorming differs from grading, placement, safeguarding, or discipline.',
          'Use AI to support preparation or highlight items for review, not to make high-impact decisions on behalf of educators.',
          'Check the exact evidence, source, rubric criterion, or student work behind each recommendation.',
          'Make the human decision explicit: record what you accepted, changed, or rejected and be ready to explain why.'
        ]
      )}
      <div class="content-grid"><div class="panel"><div class="panel-head"><h3>Why do people over-rely on AI?</h3><span class="panel-kicker">THE CORE IDEA</span></div><div class="concept-list">
        <div class="concept-item"><div class="concept-num">01</div><div><strong>Fluency and authority cues can reduce scrutiny</strong><p>When an answer looks polished or comes with a confident explanation, people may accept it even when the recommendation is wrong.</p></div></div>
        <div class="concept-item"><div class="concept-num">02</div><div><strong>More explanation is not always more useful</strong><p>If the explanation is as complicated as the original task, checking it may feel like doing the task twice. Complexity can discourage engagement.</p></div></div>
        <div class="concept-item"><div class="concept-num">03</div><div><strong>Make verification easier than blind acceptance</strong><p>Clear highlights, visible evidence, simple comparisons, and explicit uncertainty can help people notice where an AI output needs attention.</p></div></div>
      </div><div class="callout"><strong>Educator takeaway:</strong> Delegate support, not accountability. Keep human review for assessment, student placement, safeguarding, accommodations, disciplinary decisions, and other high-impact judgements.</div></div>
      <div><div class="panel"><div class="panel-head"><h3>A practical decision rule</h3></div><div class="concept-list"><div class="concept-item"><div class="concept-num">1</div><div><strong>Low impact + easy to verify</strong><p>AI can help brainstorm or reformat. Review and adapt.</p></div></div><div class="concept-item"><div class="concept-num">2</div><div><strong>High impact or hard to reverse</strong><p>Human judgement stays central. AI may support, never decide.</p></div></div><div class="concept-item"><div class="concept-num">3</div><div><strong>Missing evidence or uncertainty</strong><p>Pause, ask for sources, and verify independently.</p></div></div></div></div><div class="panel"><div class="panel-head"><h3>Design for scrutiny</h3></div><p class="small muted" style="margin:0">Prefer explanations that point to the exact statement, calculation, or source to check—not long narratives that merely sound convincing.</p></div></div></div>
      <section class="tool-panel"><div class="tool-heading"><div><div class="eyebrow">INTERACTIVE TOOL 03</div><h3>Cognitive Load &amp; Explanation Simulator</h3><p>Review the same AI-assisted grading task using two explanation styles. Select the statements that need human verification, then compare your time and detection accuracy.</p></div><span class="tool-tag">RUN BOTH MODES</span></div>
        <div class="control-row"><div><div class="tiny muted" style="font-weight:800;letter-spacing:.8px;margin-bottom:7px">EXPLANATION STYLE</div><div class="segmented"><button class="segment-btn ${sim.mode==='detailed'?'active':''}" data-mode="detailed">Detailed walkthrough</button><button class="segment-btn ${sim.mode==='simple'?'active':''}" data-mode="simple">Visual highlights</button></div></div><div class="small muted">Find the statements unsupported by the evidence.</div></div>
        ${explanation}<div class="task-sheet" id="taskSheet"><div class="output-label">STUDENT RESPONSE · SELECT EACH STATEMENT THAT NEEDS REVIEW</div>${lines}</div>
        <div class="quiz-actions"><button class="btn btn-primary" id="checkSim" ${sim.checked?'disabled':''}>Check selected statements</button><button class="btn btn-outline" id="resetSim">Reset this mode</button><span class="score-note" id="simStatus">${sim.checked?'Attempt recorded.':'Select the statements that need checking.'}</span></div>
        <div class="sim-results">${attemptTiles}</div><div id="simFeedback">${sim.checked?`<div class="feedback show ${sim.attempts[sim.mode]?.found===2?'':'bad'}">${sim.attempts[sim.mode]?.found===2?'You identified both statements that need review.':'You detected '+sim.attempts[sim.mode]?.found+' of 2 issues. Review the explanations, then retry this mode.'}</div>`:''}</div>
      </section>
      <section class="panel quiz-section"><div class="panel-head"><div><div class="eyebrow">CHECK FOR UNDERSTANDING</div><h3 style="margin:5px 0 0">Make the human-in-the-loop decision</h3></div><span class="panel-kicker">2 SCENARIOS · BOTH CORRECT TO PASS</span></div>${qHTML}<div class="quiz-actions"><button class="btn btn-primary" id="checkDecisions" ${state.completed.m3?'disabled':''}>Check my decisions</button><span class="score-note" id="decisionScore">${decisionChecked?`Score: ${decisionQuestions.filter((q,i)=>decisionAnswers[i]===q.answer).length}/2`:'Select one response for each scenario.'}</span></div><div id="m3Complete">${state.completed.m3?completeBanner('Module 3 completed','You are ready for the final practical assessment.','assessment','Start final assessment'):''}</div></section>
      ${reflectionCard("m3", "MODULE 03 · CLASSROOM APPLICATION", "Who should make this decision?", "An AI tool recommends placing a student in a lower academic track. It provides a polished explanation, but it does not cite validated assessment data or the student's work.", ["What evidence would you need to verify before acting on the recommendation?","Which parts of the task, if any, could AI support—and which decision must remain human?","How would you explain your decision to the student or their family?"], "Set out your response, identify the human checks required, and justify why this is a responsible use of AI.")}
      ${refsBlock()}`;
  }

  const finalPool = [
    { s:'A student submits an essay with several academic citations. The student says an AI tool found the sources, but you cannot locate two of them.', q:'What is the most constructive response?', o:['Assume the citations are real unless plagiarism software flags them.','Ask the student to locate and verify each source, discuss how they used AI, and assess the work using your school’s academic-integrity process.','Deduct the maximum penalty immediately because AI was used.'], a:1, e:'Verify the sources and examine the student’s process. Apply the school’s policy consistently, while supporting learning about responsible source use.' },
    { s:'An AI feedback tool describes one learner as “naturally gifted” and another as “surprisingly articulate,” although their work meets the same rubric criteria.', q:'What should you do before sharing this feedback?', o:['Use it because both comments are positive.','Ask the model to make the comments sound more professional.','Remove identity-based assumptions and rewrite feedback using the same observable rubric evidence for both learners.'], a:2, e:'Positive-sounding stereotypes are still stereotypes. Anchor feedback in the same transparent criteria and evidence for every learner.' },
    { s:'An AI assistant provides a detailed explanation for why a learner should be placed in a lower academic track. The explanation cites no student work or validated assessment data.', q:'Which approach best keeps a human in the loop?', o:['Treat the explanation as one claim to audit; review validated evidence and make the placement decision through the appropriate human process.','Accept the recommendation because the explanation is detailed.','Ask the AI to assign a confidence score and use that score as the decision.'], a:0, e:'Placement has significant consequences. Detailed prose and confidence scores do not substitute for evidence, transparent criteria, and responsible human decision-making.' },
    { s:'You ask AI to summarise a school policy. It includes a precise rule that you do not see in the policy document.', q:'What is the best next step?', o:['Keep the rule because it sounds consistent with the policy.','Ask AI to repeat the rule more confidently.','Check the original policy, remove unsupported details, and prompt the tool to distinguish what the source says from what it cannot establish.'], a:2, e:'The source document is authoritative for this task. Verify the claim against it and make unsupported or absent details explicit.' },
    { s:'You are preparing five alternative discussion starters for a low-stakes lesson activity. You can review each suggestion before using it.', q:'Which use of AI is most appropriate?', o:['Delegate generation of options, then select, adapt, and check them for age and context.','Let AI choose the activities and determine which learners must participate.','Avoid AI entirely because no educational task can be supported by it.'], a:0, e:'Low-risk ideation can be delegated in part. The educator retains control over suitability, access, and final selection.' },
    { s:'A generated image set shows scientists almost exclusively as men and nurses almost exclusively as women.', q:'What is the strongest response?', o:['Use the images because they may reflect common examples in training data.','Audit representation, request diverse and context-appropriate alternatives, and review the results for stereotypes before sharing.','Crop the images so the occupations are less visible.'], a:1, e:'Training data and system design can reproduce and amplify stereotypes. Audit outputs and consider how learners may interpret them.' },
    { s:'A chatbot answers a question about a local graduation requirement but says it is unsure and asks you to consult the district handbook.', q:'How should you interpret this response?', o:['The chatbot has failed and should be prompted to guess.','The response is appropriately cautious; check the official handbook and use that as the source of truth.','The answer can be assumed correct because it admitted uncertainty.'], a:1, e:'Appropriate uncertainty is better than confident guessing. Verify the requirement in the official source.' },
    { s:'An AI marking assistant highlights one sentence as unsupported and links to the relevant rubric criterion. You can inspect the sentence and rubric quickly.', q:'What is a sensible workflow?', o:['Ignore the highlight because AI marking tools are always biased.','Accept the suggested deduction without checking because the tool included a citation.','Use the highlight to focus your review, compare the sentence with the rubric and student work, then make the judgement yourself.'], a:2, e:'A focused highlight can lower the effort of checking, but the cited criterion and actual work still need human review.' },
    { s:'You need to explain a complex science topic to a mixed-ability class. AI generates a confident explanation but includes a chemical process you have not taught and cannot verify.', q:'What should happen next?', o:['Verify the explanation with trusted subject sources, remove unsupported details, and adapt it to the class context.','Use it unchanged because the writing is clear.','Ask the model to add more technical vocabulary so it sounds more authoritative.'], a:0, e:'Clarity is not evidence. Check subject claims and adapt content to the learning goals and learners.' },
    { s:'A school is considering using AI to flag students who may be at risk based on attendance, behaviour notes, and demographic information.', q:'What is the most responsible starting point?', o:['Deploy the tool quietly and review only students it flags.','Pause for governance, privacy, fairness, and validity review; define human oversight and ensure any intervention uses verified evidence and due process.','Use the model only for students from groups with more historical data.'], a:1, e:'This is a high-impact use involving sensitive student data and potential unequal outcomes. It requires careful governance, validation, transparency, and meaningful human accountability before use.' }
  ];
  let finalSet = [];
  let finalAnswers = {};
  let finalSubmitted = false;
  function shuffle(arr) { const a = [...arr]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
  function startAssessment() { finalSet = shuffle(finalPool).slice(0,5); finalAnswers = {}; finalSubmitted = false; setView('assessment'); }
  function updateFinalProgress() {
    const label = $('#finalProgressLabel');
    if (!label) return;
    const answered = finalSet.filter((_,i)=>finalAnswers[i]!==undefined).length;
    const missing = finalSet.map((_,i)=>i).filter(i=>finalAnswers[i]===undefined);
    $('#finalProgressLabel').textContent = answered + '/5 answered';
    $('#finalProgressFill').style.width = (answered/5*100) + '%';
    const hint = $('#finalProgressHint');
    if (hint) {
      if (finalSubmitted && !state.finalPassed) hint.textContent = 'Review the marked questions. Change any incorrect answers, then check again.';
      else if (state.finalPassed) hint.textContent = 'Assessment passed. Your certificate is unlocked.';
      else if (missing.length) hint.textContent = 'Still to answer: ' + missing.map(i=>'Question '+(i+1)).join(', ') + '.';
      else hint.textContent = 'All five answered. Submit to see your result.';
    }
    const score = $('#finalScore');
    if (score && !finalSubmitted) score.textContent = answered + '/5 answered';
    const submit = $('#submitFinal');
    if (submit) submit.disabled = !!state.finalPassed;
    const retake = $('#retakeFinal');
    if (retake) retake.disabled = !finalSubmitted || !!state.finalPassed;
  }

  function renderAssessment() {
    if (!finalSet.length) finalSet = shuffle(finalPool).slice(0,5);
    const score = finalSubmitted ? finalSet.filter((q,i)=>finalAnswers[i]===q.a).length : 0;
    const answered = finalSet.filter((_,i)=>finalAnswers[i]!==undefined).length;
    const missing = finalSet.map((_,i)=>i).filter(i=>finalAnswers[i]===undefined);
    const wrong = finalSubmitted ? finalSet.map((q,i)=>finalAnswers[i]===q.a?null:i).filter(i=>i!==null) : [];
    const questions = finalSet.map((q,i)=>{
      const isAnswered = finalAnswers[i] !== undefined;
      const isCorrect = finalSubmitted && finalAnswers[i]===q.a;
      const isWrong = finalSubmitted && finalAnswers[i]!==q.a;
      const status = finalSubmitted ? (isCorrect ? '✓ CORRECT' : '✕ INCORRECT') : (isAnswered ? 'ANSWERED' : 'ANSWER NEEDED');
      const statusClass = finalSubmitted ? (isCorrect ? 'is-correct' : 'is-incorrect') : (isAnswered ? 'is-answered' : 'is-pending');
      const feedback = finalSubmitted
        ? (isCorrect
          ? 'Correct. ' + escapeHTML(q.e)
          : 'Incorrect. <strong>Correct answer:</strong> ' + escapeHTML(q.o[q.a]) + '<br>' + escapeHTML(q.e))
        : '';
      return '<div class="assessment-q ' + (isWrong?'incorrect-result ':'') + (!isAnswered&&!finalSubmitted?'needs-answer':'') + '" data-question-index="' + i + '">' +
        '<div class="assessment-question-head"><div class="question-meta">PRACTICAL SCENARIO ' + (i+1) + ' / 5</div><span class="question-status ' + statusClass + '">' + status + '</span></div>' +
        '<div class="scenario">' + escapeHTML(q.s) + '</div><h4>' + escapeHTML(q.q) + '</h4>' +
        '<div class="option-list">' + q.o.map((o,j)=>'<label class="choice ' + (finalSubmitted&&j===q.a?'correct ':'') + (finalSubmitted&&finalAnswers[i]===j&&j!==q.a?'incorrect':'') + '"><input type="radio" name="final' + i + '" value="' + j + '" ' + (finalAnswers[i]===j?'checked':'') + (state.finalPassed?' disabled':'') + '><span>' + escapeHTML(o) + '</span></label>').join('') + '</div>' +
        '<div class="feedback ' + (finalSubmitted?'show ':'') + (isWrong?'bad':'') + '">' + feedback + '</div></div>';
    }).join('');
    const wrongLabels = wrong.map(i=>'Question '+(i+1)).join(', ');
    const outcome = finalSubmitted
      ? (score>=4
        ? '<div class="assessment-result passed" role="status"><strong>✓ Assessment passed · ' + score + '/5 (' + (score*20) + '%)</strong><p>You reached the 80% pass mark. Your certificate is now unlocked.</p></div>'
        : '<div class="assessment-result retry" role="status"><strong>Not passed yet · ' + score + '/5 (' + (score*20) + '%)</strong><p>Review ' + wrongLabels + '. Your incorrect choice is marked in red and the correct answer is marked in green. Change your answers and submit again, or choose a new set.</p></div>')
      : (state.finalPassed ? '<div class="assessment-result passed" role="status"><strong>✓ Assessment already passed</strong><p>Your best saved score is ' + state.assessmentBest + '/5. Your certificate is unlocked.</p></div>' : '');
    const initialHint = finalSubmitted&&!state.finalPassed
      ? 'Review the marked questions. Change any incorrect answers, then check again.'
      : missing.length ? 'Still to answer: ' + missing.map(i=>'Question '+(i+1)).join(', ') + '.'
      : 'All five answered. Submit to see your result.';
    return pageHeader('FINAL ASSESSMENT · APPLY','Put your critical AI literacy into practice','Work through five randomly selected educator scenarios. You need at least four correct answers (80%) to complete the course and unlock your certificate.','5 QUESTIONS') +
      '<div class="assessment-intro"><div class="big-stat">80%</div><div><strong>Passing score · 4 out of 5</strong><p>Questions are drawn from a larger scenario bank. You can correct your answers or retake with a new set if needed.</p></div></div>' +
      '<div class="assessment-progress"><div class="assessment-progress-head"><strong id="finalProgressLabel">' + answered + '/5 answered</strong><span>ASSESSMENT PROGRESS</span></div><div class="assessment-progress-track"><span id="finalProgressFill" style="width:' + (answered/5*100) + '%"></span></div><p id="finalProgressHint">' + initialHint + '</p></div>' +
      '<div id="finalOutcome">' + outcome + '</div>' +
      '<div class="panel"><div class="panel-head"><h3>Educator decision check</h3><span class="panel-kicker">ONE BEST RESPONSE PER SCENARIO</span></div>' +
      questions +
      '<div class="quiz-actions"><button class="btn btn-primary" id="submitFinal" ' + (state.finalPassed?'disabled':'') + '>' + (finalSubmitted?'Check answers again':'Submit assessment') + '</button><button class="btn btn-outline" id="retakeFinal" ' + (!finalSubmitted||state.finalPassed?'disabled':'') + '>Try a new set</button><span class="score-note" id="finalScore">' + (finalSubmitted?'Your score: '+score+'/5 ('+(score*20)+'%)':answered+'/5 answered') + '</span></div></div>' +
      reflectionCard('final','FINAL REFLECTION · RESPONSIBLE AI PRACTICE','Write your classroom AI-use decision rule','Your department is considering an AI tool that drafts student feedback and flags learners who may need extra support.',[
        'What low-risk tasks could the tool reasonably support?',
        'What checks would you require for accuracy, bias, privacy, and evidence?',
        'Which decisions must stay with educators, and how would you explain your reasoning to colleagues and families?'
      ],'Write a short decision rule your department could use. Include what AI may do, what people must verify, and what decisions remain human. Justify your choices using the classroom scenario.') +
      refsBlock();
  }
  function renderCertificate() {
    const learner = state.learner;
    const safeName = escapeHTML(learner.name || 'Your Name');
    const safeSchool = escapeHTML(learner.institution || 'School / Institution');
    const dateDisplay = learner.date ? new Date(`${learner.date}T12:00:00`).toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'}) : 'Completion date';
    return `${pageHeader('COURSE COMPLETE · RECOGNITION','Your critical AI educator badge','You have completed all three modules and passed the practical assessment. Add your details to personalise your certificate and shareable badge.','1.5 HOURS PD')}
      <div class="certificate-grid"><div class="panel"><div class="panel-head"><h3>Personalise your certificate</h3><span class="panel-kicker">YOUR DETAILS</span></div><div class="form-field"><label for="learnerName">Full name</label><input id="learnerName" type="text" maxlength="90" placeholder="Enter your full name" value="${escapeHTML(learner.name)}" autocomplete="name"></div><div class="form-field"><label for="learnerInstitution">School / Institution</label><input id="learnerInstitution" type="text" maxlength="120" placeholder="Enter your school or institution" value="${escapeHTML(learner.institution)}"></div><div class="form-field"><label for="completionDate">Completion date</label><input id="completionDate" type="date" value="${escapeHTML(learner.date || todayISO)}"></div><div class="quiz-actions"><button class="btn btn-primary" id="downloadCertificate">↓ Download PDF certificate</button><button class="btn btn-outline" id="printCertificate">Print certificate</button></div><p class="tiny muted" style="margin:10px 0 0">The PDF is generated in your browser. Your name and institution are not sent to a server.</p></div>
      <div><div class="certificate-preview" id="certificatePreview"><div class="cert-kicker">LEARNING LAB · PROFESSIONAL DEVELOPMENT</div><div class="cert-seal">✧</div><h3>Certificate of Completion</h3><p>This recognises that</p><div class="cert-name" id="previewName">${safeName}</div><p>has completed <strong>Critical AI Literacy for Educators</strong>, an interactive professional development micro-course on navigating AI hallucinations, bias, and overreliance.</p><div class="cert-footer"><span>1.5 HOURS OF PD</span><span id="previewDate">${escapeHTML(dateDisplay)}</span></div><p id="previewSchool" style="margin-top:12px;font-weight:700;color:#7a795f">${safeSchool}</p></div></div></div>
      <div class="two-col" style="margin-top:18px"><div class="badge-card"><div><div class="badge-emblem"><span>✧</span></div><h3>Critical AI Educator</h3><p>QUESTION · VERIFY · KEEP HUMANS IN THE LOOP</p></div></div><div class="panel" style="display:flex;flex-direction:column;justify-content:center"><div class="eyebrow">SHARE YOUR ACHIEVEMENT</div><h3 style="margin:7px 0">Your badge is ready</h3><p class="small muted">Download a graphic for your professional portfolio or copy a short completion note to share with colleagues.</p><div class="badge-actions"><button class="btn btn-primary" id="downloadBadge">↓ Download badge PNG</button><button class="btn btn-outline" id="copyShare">Copy share text</button></div></div></div>
      <div class="learning-note"><div class="note-icon">✓</div><div><h4>Keep the practice going</h4><p>Before using AI-generated content with learners, ask: What claim needs checking? Whose perspective might be missing? What decision must remain human?</p></div></div>`;
  }

  function render() {
    const main = $('#mainContent');
    if (currentView === 'home') main.innerHTML = renderHome();
    else if (currentView === 'module1') main.innerHTML = renderModule1();
    else if (currentView === 'module2') main.innerHTML = renderModule2();
    else if (currentView === 'module3') main.innerHTML = renderModule3();
    else if (currentView === 'assessment') main.innerHTML = renderAssessment();
    else if (currentView === 'certificate') main.innerHTML = renderCertificate();
    else main.innerHTML = renderHome();
    updateProgressUI();
    if (currentView === 'module1') updateInspector();
    if (currentView === 'assessment') updateFinalProgress();
    main.focus({ preventScroll: true });
  }

  function checkM1() {
    if (!state.podcasts.m1) { toast('Listen to the Module 1 podcast and confirm it before completing this check.'); return; }
    if (m1Questions.some((_,i)=>m1Answers[i]===undefined)) { toast('Please answer all three scenarios first.'); return; }
    m1Checked = true;
    const score = m1Questions.filter((q,i)=>m1Answers[i]===q.answer).length;
    render();
    $('#m1Score').textContent = `Score: ${score}/3`;
    if (score === 3) {
      if (!state.completed.m1) { state.completed.m1 = true; persist(); }
      $('#m1Complete').innerHTML = completeBanner('Module 1 completed','You can now move on to the bias audit in Module 2.','module2','Continue to module 2');
      updateProgressUI(); toast('Module 1 complete. Module 2 is unlocked.');
    } else toast(`You scored ${score}/3. Review the feedback and try again.`);
  }
  function chooseBias(index, value) {
    biasAnswers[index] = value === 'flag';
    const item = $(`[data-sort-item="${index}"]`);
    item.classList.add('answered');
    $$('.sort-btn',item).forEach(btn=>btn.classList.toggle('selected',btn.dataset.value===value));
    const correct = biasAnswers[index] === biasItems[index].flag;
    $('.sort-feedback',item).textContent = (correct?'Good audit. ':'Take another look. ') + biasItems[index].feedback;
    $('#biasScore').textContent = `${Object.keys(biasAnswers).length}/4 reviewed`;
    if (Object.keys(biasAnswers).length === 4) {
      const score = biasItems.filter((x,i)=>biasAnswers[i]===x.flag).length;
      $('#biasScore').textContent = `Score: ${score}/4`;
      if (score === 4) {
        if (state.podcasts.m2) {
          state.completed.m2 = true; persist();
          $('#m2Complete').innerHTML = completeBanner('Module 2 completed','You can now practise keeping human judgement in the loop.','module3','Continue to module 3');
          toast('Module 2 complete. Module 3 is unlocked.');
        } else toast('Excellent audit. Listen to the Module 2 podcast and confirm it to complete this module.');
      } else toast(`You scored ${score}/4. Reset the sort and try again.`);
    }
  }
  function checkSim() {
    if (sim.checked) return;
    const issues = gradingLines.map((x,i)=>x.issue?i:null).filter(x=>x!==null);
    const found = issues.filter(i=>sim.selected.includes(i)).length;
    const wrongSelections = sim.selected.filter(i=>!gradingLines[i].issue).length;
    const accurate = found === issues.length && wrongSelections === 0;
    const seconds = Math.max(1, Math.round((Date.now()-sim.startedAt)/1000));
    sim.attempts[sim.mode] = { found, wrongSelections, time: seconds, accurate };
    sim.checked = true;
    render();
    const result = sim.attempts[sim.mode];
    $('#simStatus').textContent = `${result.found}/2 issues detected · ${result.time}s`;
    const feedback = $('#simFeedback .feedback');
    if (feedback) feedback.textContent = result.accurate ? `You identified both statements that need review in ${result.time} seconds.` : `You detected ${result.found}/2 issues and selected ${result.wrongSelections} statement(s) that did not need review. Reset this mode to try again.`;
    maybeCompleteM3();
  }
  function resetSimMode() {
    sim.attempts[sim.mode] = null; sim.selected = []; sim.checked = false; sim.startedAt = Date.now(); render();
  }
  function maybeCompleteM3() {
    const simDone = sim.attempts.detailed?.accurate && sim.attempts.simple?.accurate;
    const decisionDone = decisionChecked && decisionQuestions.every((q,i)=>decisionAnswers[i]===q.answer);
    if (simDone && decisionDone && state.podcasts.m3 && !state.completed.m3) {
      state.completed.m3 = true; persist();
      $('#m3Complete').innerHTML = completeBanner('Module 3 completed','You are ready for the final practical assessment.','assessment','Start final assessment');
      updateProgressUI(); toast('Module 3 complete. Final assessment unlocked.');
    }
  }
  function checkDecisions() {
    if (decisionQuestions.some((_,i)=>decisionAnswers[i]===undefined)) { toast('Please answer both decision scenarios first.'); return; }
    decisionChecked = true;
    const score = decisionQuestions.filter((q,i)=>decisionAnswers[i]===q.answer).length;
    render();
    $('#decisionScore').textContent = `Score: ${score}/2`;
    if (score === 2) toast('Decision check passed. Complete both simulator modes and listen to the Module 3 podcast to finish.');
    else toast(`You scored ${score}/2. Review the explanations and try again.`);
    maybeCompleteM3();
  }
  function checkFinal() {
    const missing = finalSet.map((_,i)=>i).filter(i=>finalAnswers[i]===undefined);
    if (missing.length) {
      missing.forEach(i=>$(`.assessment-q[data-question-index="${i}"]`)?.classList.add('needs-answer'));
      const labels = missing.map(i=>'Question '+(i+1)).join(', ');
      const hint = $('#finalProgressHint');
      if (hint) hint.textContent = 'Please answer ' + labels + ' before submitting.';
      toast('Still to answer: ' + labels + '.');
      const first = $(`.assessment-q[data-question-index="${missing[0]}"]`);
      first?.scrollIntoView({behavior:'smooth',block:'center'});
      first?.querySelector('input')?.focus({preventScroll:true});
      return;
    }
    finalSubmitted = true;
    const score = finalSet.filter((q,i)=>finalAnswers[i]===q.a).length;
    state.assessmentBest = Math.max(state.assessmentBest || 0, score);
    if (score >= 4) state.finalPassed = true;
    persist();
    render();
    toast(score>=4?'Assessment passed. Your certificate is unlocked.':'You scored '+score+'/5. Review the marked questions and correct your answers.');
  }
  function updateLearner() {
    state.learner.name = $('#learnerName')?.value || '';
    state.learner.institution = $('#learnerInstitution')?.value || '';
    state.learner.date = $('#completionDate')?.value || todayISO;
    persist();
    const name = $('#previewName'); if (name) name.textContent = state.learner.name.trim() || 'Your Name';
    const school = $('#previewSchool'); if (school) school.textContent = state.learner.institution.trim() || 'School / Institution';
    const date = $('#previewDate'); if (date) date.textContent = state.learner.date ? new Date(`${state.learner.date}T12:00:00`).toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'}) : 'Completion date';
  }
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href=url; a.download=filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  function makeCertificateCanvas() {
    const canvas = document.createElement('canvas'); canvas.width = 1600; canvas.height = 1131;
    const ctx = canvas.getContext('2d');
    const w=canvas.width,h=canvas.height;
    ctx.fillStyle='#fffdf7'; ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#c9a65e'; ctx.lineWidth=7; ctx.strokeRect(36,36,w-72,h-72);
    ctx.strokeStyle='#e7d8b3'; ctx.lineWidth=2; ctx.strokeRect(54,54,w-108,h-108);
    ctx.textAlign='center';
    ctx.fillStyle='#9b7a3c'; ctx.font='700 25px "DM Sans", "Microsoft JhengHei", sans-serif'; ctx.letterSpacing='5px';
    ctx.fillText('LEARNING LAB  ·  PROFESSIONAL DEVELOPMENT',w/2,155);
    ctx.letterSpacing='0px';
    ctx.beginPath(); ctx.arc(w/2,300,58,0,Math.PI*2); ctx.strokeStyle='#d5b66f'; ctx.lineWidth=3; ctx.stroke();
    ctx.fillStyle='#0e8278'; ctx.font='64px sans-serif'; ctx.fillText('✧',w/2,322);
    ctx.fillStyle='#142f39'; ctx.font='800 64px Manrope, "Microsoft JhengHei", sans-serif'; ctx.fillText('Certificate of Completion',w/2,438);
    ctx.fillStyle='#51666a'; ctx.font='28px "DM Sans", "Microsoft JhengHei", sans-serif'; ctx.fillText('This recognises that',w/2,515);
    const name = state.learner.name.trim() || 'Your Name';
    let nameFont=62; ctx.font=`800 ${nameFont}px Manrope, "Microsoft JhengHei", sans-serif`;
    while(ctx.measureText(name).width > 1280 && nameFont>32){nameFont-=2;ctx.font=`800 ${nameFont}px Manrope, "Microsoft JhengHei", sans-serif`;}
    ctx.fillStyle='#0e746c'; ctx.fillText(name,w/2,625);
    ctx.fillStyle='#405b60'; ctx.font='29px "DM Sans", "Microsoft JhengHei", sans-serif';
    ctx.fillText('has completed',w/2,700);
    ctx.fillStyle='#142f39'; ctx.font='800 39px Manrope, "Microsoft JhengHei", sans-serif';
    ctx.fillText('Critical AI Literacy for Educators',w/2,765);
    ctx.fillStyle='#51666a'; ctx.font='23px "DM Sans", "Microsoft JhengHei", sans-serif';
    ctx.fillText('An interactive professional development micro-course on navigating',w/2,820);
    ctx.fillText('AI hallucinations, bias, and overreliance.',w/2,855);
    ctx.fillStyle='#9b7a3c'; ctx.font='700 22px "DM Sans", "Microsoft JhengHei", sans-serif';
    ctx.fillText('1.5 HOURS OF PROFESSIONAL DEVELOPMENT',w/2,940);
    const date = state.learner.date ? new Date(`${state.learner.date}T12:00:00`).toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'}) : '';
    ctx.fillStyle='#71694f'; ctx.font='22px "DM Sans", "Microsoft JhengHei", sans-serif';
    ctx.fillText(state.learner.institution.trim() || 'School / Institution',w/2,1002);
    ctx.fillText(date,w/2,1040);
    return canvas;
  }
  async function downloadCertificatePDF() {
    if (!state.learner.name.trim()) { toast('Please enter your full name first.'); $('#learnerName').focus(); return; }
    const canvas = makeCertificateCanvas();
    const dataURL = canvas.toDataURL('image/jpeg',.94);
    const binary = atob(dataURL.split(',')[1]);
    const jpg = new Uint8Array(binary.length); for(let i=0;i<binary.length;i++) jpg[i]=binary.charCodeAt(i);
    const enc = new TextEncoder(); let parts=[]; let offset=0; const offsets=[0];
    const addText = s => { const b=enc.encode(s); parts.push(b); offset += b.length; };
    const addBytes = b => { parts.push(b); offset += b.length; };
    addText('%PDF-1.4\n%âãÏÓ\n');
    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n'
    ];
    objects.forEach((o,i)=>{offsets[i+1]=offset;addText(o);});
    offsets[4]=offset;
    addText(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);
    addBytes(jpg); addText('\nendstream\nendobj\n');
    const content='q\n841.89 0 0 595.28 0 0 cm\n/Im0 Do\nQ\n';
    offsets[5]=offset; addText(`5 0 obj\n<< /Length ${enc.encode(content).length} >>\nstream\n${content}endstream\nendobj\n`);
    const xrefOffset=offset; addText(`xref\n0 6\n0000000000 65535 f \n`);
    for(let i=1;i<=5;i++) addText(`${String(offsets[i]).padStart(10,'0')} 00000 n \n`);
    addText(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);
    downloadBlob(new Blob(parts,{type:'application/pdf'}),'critical-ai-literacy-certificate.pdf');
    toast('Your PDF certificate has been generated.');
  }
  function makeBadgeCanvas() {
    const c=document.createElement('canvas');c.width=1000;c.height=1000;const x=c.getContext('2d');
    const g=x.createRadialGradient(500,350,80,500,500,600);g.addColorStop(0,'#2a5c60');g.addColorStop(1,'#102a33');x.fillStyle=g;x.fillRect(0,0,1000,1000);
    x.strokeStyle='rgba(213,236,140,.32)';x.lineWidth=3;x.beginPath();x.arc(500,440,330,0,Math.PI*2);x.stroke();x.setLineDash([8,14]);x.beginPath();x.arc(500,440,365,0,Math.PI*2);x.stroke();x.setLineDash([]);
    x.strokeStyle='#d5ec8c';x.lineWidth=10;x.beginPath();x.arc(500,380,175,0,Math.PI*2);x.stroke();
    x.fillStyle='#d5ec8c';x.font='150px sans-serif';x.textAlign='center';x.fillText('✧',500,435);
    x.fillStyle='#fff';x.font='800 62px Manrope, sans-serif';x.fillText('CRITICAL AI',500,690);x.fillText('EDUCATOR',500,765);
    x.fillStyle='#b4ccca';x.font='700 22px "DM Sans", sans-serif';x.fillText('QUESTION  ·  VERIFY  ·  KEEP HUMANS IN THE LOOP',500,830);
    x.fillStyle='#d5ec8c';x.font='700 20px "DM Sans", sans-serif';x.fillText('LEARNING LAB  /  1.5 HOURS PD',500,900);
    return c;
  }
  function downloadBadge() { makeBadgeCanvas().toBlob(blob=>downloadBlob(blob,'critical-ai-educator-badge.png'),'image/png'); toast('Badge graphic downloaded.'); }
  function showModal(title, body) {
    $('#modalRoot').innerHTML=`<div class="modal-backdrop" role="presentation"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><h3 id="modalTitle">${title}</h3><p>${body}</p><div class="modal-actions"><button class="btn btn-primary" id="closeModal">Got it</button></div></div></div>`;
    $('#closeModal').focus();
  }

  document.addEventListener('click', (event) => {
    const go = event.target.closest('[data-go]');
    if (go) { event.preventDefault(); setView(go.dataset.go); return; }
    const nav = event.target.closest('[data-view]');
    if (nav) { setView(nav.dataset.view); return; }
    if (event.target.closest('#checkM1')) { checkM1(); return; }
    const sort = event.target.closest('[data-sort]');
    if (sort) { chooseBias(Number(sort.dataset.sort),sort.dataset.value); return; }
    if (event.target.closest('#resetBias')) { biasAnswers={};biasChecked=false;render();return; }
    const mode = event.target.closest('[data-mode]');
    if (mode) { if (sim.checked && sim.attempts[sim.mode]?.accurate) { sim.mode=mode.dataset.mode;sim.selected=[];sim.checked=false;sim.startedAt=Date.now();render(); } else { sim.mode=mode.dataset.mode;sim.selected=[];sim.checked=false;sim.startedAt=Date.now();render(); } return; }
    if (event.target.closest('#checkSim')) { checkSim(); return; }
    if (event.target.closest('#resetSim')) { resetSimMode(); return; }
    if (event.target.closest('#checkDecisions')) { checkDecisions(); return; }
    if (event.target.closest('#submitFinal')) { checkFinal(); return; }
    if (event.target.closest('#retakeFinal') || event.target.closest('#retryFinalInline')) { startAssessment(); return; }
    if (event.target.closest('#downloadCertificate')) { downloadCertificatePDF(); return; }
    if (event.target.closest('#printCertificate')) {
      document.body.classList.add('printing-certificate');
      window.addEventListener('afterprint', () => document.body.classList.remove('printing-certificate'), { once: true });
      window.print();
      return;
    }
    if (event.target.closest('#downloadBadge')) { downloadBadge(); return; }
    if (event.target.closest('#copyShare')) {
      const txt=`I completed “Critical AI Literacy for Educators,” a 1.5-hour professional development micro-course on navigating AI hallucinations, bias, and overreliance. My focus: question, verify, and keep humans in the loop.`;
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).then(()=>toast('Share text copied.')).catch(()=>toast(txt)); else toast(txt);
      return;
    }
    if (event.target.closest('#helpButton')) { showModal('How this course works','Complete each module in order. Your progress is saved locally in this browser. Module checks must be passed to unlock the next step; the final assessment requires at least 4 correct answers out of 5. The certificate PDF is generated on your device.'); return; }
    if (event.target.closest('#closeModal') || event.target.classList.contains('modal-backdrop')) { $('#modalRoot').innerHTML=''; return; }
  });
  document.addEventListener('change',(event)=>{
    const t=event.target;
    if (t.matches('input[name^="m1q"]')) { m1Answers[Number(t.name.slice(3))]=Number(t.value); }
    if (t.matches('input[name^="decision"]')) { decisionAnswers[Number(t.name.replace('decision',''))]=Number(t.value); }
    if (t.matches('input[name^="final"]')) {
      const index = Number(t.name.replace('final',''));
      finalAnswers[index] = Number(t.value);
      if (finalSubmitted && !state.finalPassed) {
        finalSubmitted = false;
        render();
        $(`input[name="final${index}"][value="${t.value}"]`)?.focus({preventScroll:true});
      } else {
        $(`.assessment-q[data-question-index="${index}"]`)?.classList.remove('needs-answer');
        updateFinalProgress();
      }
    }
    if (t.matches('input[data-podcast-listened]')) {
      const key = t.dataset.podcastListened;
      state.podcasts[key] = t.checked;
      persist();
      if (key === 'm1' && t.checked) toast('Podcast confirmed. You can now complete the Module 1 check.');
      if (key === 'm2' && t.checked && biasItems.every((_,i)=>biasAnswers[i]!==undefined) && biasItems.every((item,i)=>biasAnswers[i]===item.flag)) {
        state.completed.m2 = true; persist();
        $('#m2Complete').innerHTML = completeBanner('Module 2 completed','You can now practise keeping human judgement in the loop.','module3','Continue to module 3');
        toast('Podcast confirmed. Module 3 is unlocked.');
      }
      if (key === 'm3') maybeCompleteM3();
    }
    if (t.matches('#temperature,#ragToggle')) updateInspector();
    if (t.matches('#veneerToggle')) $('#veneerBox').classList.toggle('revealed',t.checked);
    if (t.matches('#learnerName,#learnerInstitution,#completionDate')) updateLearner();
    if (t.matches('#taskSheet input[type=checkbox]')) {
      const index=Number(t.value); sim.selected=t.checked?[...sim.selected,index]:sim.selected.filter(x=>x!==index);
      const line=t.closest('.task-line');line.classList.toggle('selected',t.checked);
    }
  });
  // Browser-native date input and text inputs update continuously for the certificate preview.
  document.addEventListener('input',(event)=>{
    if (event.target.matches('#learnerName,#learnerInstitution,#completionDate')) updateLearner();
    if (event.target.matches('#temperature')) updateInspector();
    if (event.target.matches('textarea[data-reflection]')) {
      const key = event.target.dataset.reflection;
      state.reflections[key] = event.target.value;
      persist();
      updateReflectionCount(key);
    }
  });

  // A simulator attempt begins as soon as the educator enters Module 3.
  const originalSetView = setView;
  // Initial route and progress state.
  render();
  if (currentView === 'module3') sim.startedAt = Date.now();
})();