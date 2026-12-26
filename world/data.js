// All portfolio content for the 3D world lives here, so text can be edited
// without touching the scene code.

import { mtechDates, resumeFile } from '../dates.js';

export const profile = {
  name: 'Nikhil Kumar',
  role: 'Associate Software Engineer @ KloudGin',
  tagline: 'Backend performance · AI · Security',
  location: 'Hyderabad, India',
  email: 'nikhilnkup@gmail.com',
  phone: '+91 7327883029',
  resume: resumeFile('resumes/Nikhil_Kumar_Resume_Software.pdf'),
  links: [
    { label: 'GitHub', href: 'https://github.com/Nikhil-K-u', icon: 'github' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/nkupa/', icon: 'linkedin' },
  ],
};

// Stops along the main road, before the fork. `at` is the position along
// the road from 0 (start) to 1 (the fork).
export const mainStops = [
  {
    id: 'about',
    at: 0.3,
    kind: 'billboard',
    title: 'About me',
    summary: '2+ years at KloudGin building backend and integration systems. I like hard performance problems with numbers at the end.',
    body: `
      <p>I'm an Associate Software Engineer at <strong>KloudGin Inc.</strong> in Hyderabad, working on enterprise asset and field service software for US clients.</p>
      <p>My strongest work is backend performance: multithreaded Java, caching and query tuning that turns hours into minutes. I'm now steering toward <strong>AI engineering</strong> and <strong>AI security</strong>.</p>
      <p>I can own a hard problem alone or coordinate a small team, and I do best with clear goals and trust.</p>
      <ul class="facts">
        <li><b>2+</b> years experience</li>
        <li><b>8.5</b> CGPA, B.Tech CSE</li>
        <li><b>3</b> Microsoft / Google certs</li>
      </ul>`,
  },
  {
    id: 'experience',
    at: 0.62,
    kind: 'tower',
    title: 'Experience · KloudGin',
    summary: 'Intern → Trainee → Associate Software Engineer, Aug 2024 to now.',
    body: `
      <div class="role">
        <h4>Associate Software Engineer <span>Mar 2026 – present</span></h4>
        <ul>
          <li>Multithreaded Java ingestion engine pulling Esri ArcGIS asset data into KloudGin (4 API calls per record, lakhs of records).</li>
          <li>Custom LRU cache removed 300,000+ redundant API calls per cycle: <b>10+ hours → 10–20 minutes</b>.</li>
          <li>Primary developer of the proof-of-concept builds submitted with RFP/RFI responses.</li>
        </ul>
      </div>
      <div class="role">
        <h4>Trainee Software Engineer <span>Aug 2025 – Feb 2026</span></h4>
        <ul>
          <li>Owned, built and deployed a citizen-facing 311 Service Portal proof of concept on AWS in 3–4 months.</li>
          <li>Next.js Backend-for-Frontend, S3 presigned image pipeline, SNS + SES real-time alerts.</li>
        </ul>
      </div>
      <div class="role">
        <h4>Software Engineer Intern <span>Aug 2024 – Jul 2025</span></h4>
        <ul><li>Year-long backend and integration internship that converted to full time.</li></ul>
      </div>`,
  },
  {
    id: 'education',
    at: 0.86,
    kind: 'arch',
    title: 'Education',
    summary: 'B.Tech CSE, ITER (SOA University), CGPA 8.5.',
    body: `
      <div class="role"><h4>M.Tech, Artificial Intelligence &amp; Data Science Engineering <span>${mtechDates}</span></h4>
        <p>IIT Patna · Hybrid</p></div>
      <div class="role"><h4>B.Tech, Computer Science Engineering <span>2021 – 2025</span></h4>
        <p>Siksha 'O' Anusandhan University (ITER), Bhubaneswar · CGPA 8.5</p></div>
      <div class="role"><h4>Class 12, CBSE <span>2021</span></h4><p>Sunbeam Academy, Varanasi · 90.8%</p></div>
      <div class="role"><h4>Class 10, CBSE <span>2019</span></h4><p>Sunbeam Academy, Varanasi · 93%</p></div>`,
  },
];

// The three paths after the fork.
export const paths = {
  ai: {
    label: 'AI',
    color: 0xb06cff,
    css: '#b06cff',
    intro: 'Models, agents and LLM-powered tools.',
    resume: resumeFile('resumes/Nikhil_Kumar_Resume_AI.pdf'),
    story: 'stories/ai-story.html',
    stops: [
      {
        id: 'polyp',
        title: 'Colorectal Polyp Segmentation',
        summary: 'Hybrid CNN + SegFormer model. Dice 0.895 / IoU 0.810, beating U-Net and TransUNet.',
        tags: ['PyTorch', 'SegFormer', 'Computer vision'],
        body: `
          <p>Final-year project (Feb–Jun 2025), co-developed in a team of four under Dr. Aditi Panda.</p>
          <p>A hybrid CNN + SegFormer (MiT-b0) model trained on Kvasir-SEG with Dice + BCE loss on a Colab T4.</p>
          <ul class="facts"><li><b>0.895</b> Dice</li><li><b>0.810</b> IoU</li><li>Beat U-Net &amp; TransUNet</li></ul>`,
      },
      {
        id: 'jaldristi',
        title: 'JalDristi · Smart India Hackathon',
        summary: 'Crowdsourced water-issue platform for the Ministry of Jal Shakti. My idea; I built the AI module.',
        tags: ['Python', 'Selenium', 'Azure CV', 'OpenAI', 'Pandas'],
        link: { label: 'GitHub', href: 'https://github.com/Nikhil-K-u/jaldristi' },
        body: `
          <p>SIH problem #1291, team of four. The idea was mine, and I built the AI module:</p>
          <ul>
            <li>Selenium scraping of social-media posts about water issues</li>
            <li>Azure Computer Vision captions, summarised with OpenAI</li>
            <li>A Pandas criticality score to rank issues</li>
          </ul>
          <p class="muted">The Flutter app, React dashboard and AWS backend were built by teammates.</p>`,
      },
      {
        id: 'agent',
        title: 'LLM Agent Toolkit',
        summary: 'Agent toolkit built with Claude Code. Its Gemini page-digest service shrinks live pages 18–55× for the agent.',
        tags: ['Agents', 'Gemini', 'Python', 'Claude Code'],
        link: { label: 'GitHub', href: 'https://github.com/Nikhil-K-u/claude-job-copilot' },
        body: `
          <p>My largest personal project (Sep 2026 – now): an agent toolkit that automates my job search, built with <b>Claude Code</b>. It extends the open-source <a href="https://github.com/MadsLorentzen/ai-job-search" target="_blank" rel="noopener">ai-job-search</a> project: scrape portals, rank fit, tailor LaTeX CVs and cover letters, and autofill applications.</p>
          <p>Its <b>Gemini-powered page-digest service</b> is a Python HTTP server plus an injected JavaScript collector that turns a live web page into the few JSON fields an agent needs: <b>18–55× smaller</b> than the raw page.</p>
          <ul>
            <li>Multi-model fallback chain with per-key quota tracking and a Claude fallback</li>
            <li>Per-host result caching and JSON-only outputs</li>
            <li>Page text treated as untrusted input, with instruction-like text flagged as possible prompt injection</li>
          </ul>
          <ul class="facts"><li><b>18–55×</b> smaller payloads</li><li><b>JSON</b>-only outputs</li></ul>`,
      },
      {
        id: 'ai-skills',
        title: 'AI toolkit',
        summary: 'LangChain, OpenAI and Gemini APIs, RAG, Qdrant, PyTorch. Microsoft Certified: AI Fundamentals.',
        tags: ['LangChain', 'RAG', 'OpenAI', 'PyTorch'],
        link: { label: 'Credential', href: 'https://www.credly.com/badges/f715bdc3-af16-4e83-b84f-68dc9bbf9025/public_url' },
        body: `
          <p><b>Agent framework:</b> LangChain · <b>LLMs:</b> OpenAI and Gemini APIs, prompt engineering · <b>Retrieval:</b> RAG, Qdrant · <b>Deep learning:</b> PyTorch, Hugging Face Transformers · <b>Vision:</b> Azure Computer Vision · <b>Serving:</b> FastAPI, Flask</p>
          <p><b>Certified:</b> Microsoft Certified: AI Fundamentals</p>
          <p class="muted">Learning from fast.ai and MIT lectures.</p>`,
      },
    ],
  },

  security: {
    label: 'Security',
    color: 0x3dffa8,
    css: '#3dffa8',
    intro: 'A backend engineer who designs systems securely, moving into AppSec and AI security.',
    resume: resumeFile('resumes/Nikhil_Kumar_Resume_Security.pdf'),
    story: 'stories/security-story.html',
    stops: [
      {
        id: 'foundations',
        title: 'Foundations · Certified',
        summary: 'Google Cybersecurity Professional Certificate and Microsoft SC-900, on top of a CSE degree.',
        tags: ['NIST CSF', 'Incident response', 'SC-900'],
        link: { label: 'Google credential', href: 'https://www.credly.com/badges/0abbe0db-40a7-4a04-bc3a-c2db873c16d0/public_url' },
        body: `
          <ul>
            <li><b>Google Cybersecurity Professional Certificate:</b> NIST CSF, incident response, SIEM concepts, and hands-on Linux CLI and SQL labs</li>
            <li><b>Microsoft SC-900</b> (Security, Compliance &amp; Identity) and <b>AI-900</b></li>
            <li><b>B.Tech CSE</b>, CGPA 8.5</li>
          </ul>
          <p class="muted">Certifications taught me the vocabulary. My day job taught me why it matters.</p>
          <p><a href="https://learn.microsoft.com/api/credentials/share/en-us/Nkupa/4A04ABBB658E66C2?sharingId=7B5F822BEF56BFF8" target="_blank" rel="noopener">SC-900 credential ↗</a></p>`,
      },
      {
        id: 'bff',
        title: 'Security in production',
        summary: 'A Backend-for-Frontend that fixed CORS and kept every token, key and ERP endpoint off the browser.',
        tags: ['BFF', 'OAuth', 'S3 presigned URLs'],
        body: `
          <p>For KloudGin's citizen-facing 311 portal, the browser couldn't call the legacy ERP directly. Instead of opening those APIs up, I built a <b>Backend-for-Frontend</b>:</p>
          <ul>
            <li>The browser calls only the portal's own routes, so there is <b>no cross-origin exposure</b></li>
            <li>Internal ERP endpoints, parameters and architecture <b>never reach the client</b></li>
            <li>The server obtains and refreshes <b>OAuth/bearer tokens</b>, API keys stay in server-side config, and the browser holds only a session cookie</li>
            <li>Uploads use <b>short-lived S3 presigned URLs</b> with server-side processing</li>
          </ul>
          <p>Also: the multithreaded ingestion engine removed race conditions and duplicate processing. Integrity and reliability are security concerns too.</p>
          <p class="muted">One design choice fixed a functional bug and shrank the attack surface at the same time.</p>`,
      },
      {
        id: 'ai-guardrails',
        title: 'AI security · Agent guardrails',
        summary: 'URL risk vetting and prompt-injection defence for my LLM browsing agent. Maps to OWASP LLM01.',
        tags: ['OWASP LLM Top 10', 'Prompt injection', 'Phishing'],
        body: `
          <p>An agent that browses the web can be tricked, so I gave mine two guardrails:</p>
          <ul>
            <li><b>URL risk vetting:</b> before the agent opens a page, a checker fetches it without executing it, extracts signals (look-alike domains, redirect chains, credential forms) and an LLM returns a <span class="verdict ok">safe</span> <span class="verdict warn">caution</span> <span class="verdict bad">block</span> verdict, cached per host.</li>
            <li><b>Prompt-injection defence:</b> page text reaches the model only as quoted, untrusted data with JSON-only output. Instruction-like text gets flagged and stops the agent.</li>
          </ul>
          <p>This maps directly to the <b>OWASP Top 10 for LLM Applications</b>, starting with LLM01 Prompt Injection.</p>`,
      },
      {
        id: 'triage',
        title: 'Detection & triage mindset',
        summary: 'JalDristi monitors social media, adds AI context and ranks alerts by criticality. Same shape as SOC triage.',
        tags: ['Monitoring', 'Alert scoring', 'Azure CV + OpenAI'],
        body: `
          <p>At the Smart India Hackathon I proposed JalDristi and built its AI module: it watches social media for water-crisis signals, captions images with Azure Computer Vision, summarises them with OpenAI and scores each alert by criticality.</p>
          <p>Collect signals, add context, rank what matters first: the same shape as security alert triage.</p>
          <p class="muted">Honest note: my security work is design- and project-level, not a SOC job title. I've built the controls security teams ask developers for. Now I want to own them.</p>`,
      },
    ],
  },

  software: {
    label: 'Software',
    color: 0x4cc3ff,
    css: '#4cc3ff',
    intro: 'Backend systems that are fast and measurable.',
    resume: resumeFile('resumes/Nikhil_Kumar_Resume_Software.pdf'),
    story: 'stories/software-story.html',
    stops: [
      {
        id: 'ingest',
        title: 'ArcGIS Ingestion Engine',
        summary: 'Multithreaded Java + custom LRU cache: 10+ hours down to 10–20 minutes (~90% faster).',
        tags: ['Java', 'Multithreading', 'Caching'],
        body: `
          <p>Pulls Esri ArcGIS asset data into KloudGin through its API, at 4 calls per record across lakhs of records.</p>
          <ol>
            <li><b>Naive threads:</b> ~40% faster, but processed duplicates</li>
            <li><b>Thread per category:</b> ~55% faster, but CPU sat idle</li>
            <li><b>Balanced workload, no duplicates:</b> ~70% throughput gain at ~90% CPU</li>
          </ol>
          <p>A custom <b>LRU cache</b> removed 300,000+ redundant API calls per cycle. Query and index tuning kept API responses under a second.</p>
          <ul class="facts"><li><b>10h → 15m</b></li><li><b>300k+</b> calls saved</li><li><b>~90%</b> faster</li></ul>`,
      },
      {
        id: 'portal',
        title: '311 Service Portal',
        summary: 'Owned, built and deployed a citizen-facing portal on AWS in 3–4 months.',
        tags: ['Next.js', 'AWS S3/SNS/SES/EC2', 'ERP integration'],
        body: `
          <p>Issue reporting, case tracking, map view, photo upload, and SMS/email alerts, integrated with a legacy ERP.</p>
          <ul>
            <li>S3 image pipeline with presigned URLs</li>
            <li>SNS + SES pipeline sending real-time SMS and email with tracking links</li>
            <li>Running live on AWS EC2</li>
          </ul>`,
      },
      {
        id: 'outage',
        title: 'Outage Map Portal',
        summary: 'Live streetlight outage map; create cases from map assets, synced for every user.',
        tags: ['ArcGIS', 'Next.js', 'Java', 'Python'],
        body: `<p>Streetlight outages appear on a live ArcGIS map. Cases can be created straight from map assets, and map state stays in sync for all users.</p>`,
      },
      {
        id: 'sw-skills',
        title: 'Backend toolkit',
        summary: 'Java, Python, SQL, Spring Boot, microservices, AWS, REST APIs.',
        tags: ['Java', 'Spring Boot', 'SQL', 'AWS'],
        body: `
          <p><b>Primary:</b> Java (multithreading, concurrency, caching), Python, SQL, REST APIs</p>
          <p><b>Also:</b> Spring Boot, microservices, TypeScript, Shell, CI/CD, FastAPI/Flask, Oracle SQL, Agile/Scrum</p>
          <p><b>Cloud &amp; tools:</b> AWS (S3, SNS, SES, EC2), Azure, MySQL, MongoDB, Linux, Git, Postman, Esri ArcGIS</p>`,
      },
    ],
  },
};
