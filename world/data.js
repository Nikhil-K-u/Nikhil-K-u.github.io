// All portfolio content for the 3D world lives here, so text can be edited
// without touching the scene code.
//
// Items marked `// GUESS` are first-pass choices waiting for Nikhil's review.

export const profile = {
  name: 'Nikhil Kumar',
  role: 'Associate Software Engineer @ KloudGin',
  tagline: 'Backend performance · AI · Security',
  location: 'Hyderabad, India',
  email: 'nikhilnkup@gmail.com',
  phone: '+91 7327883029',
  resume: 'nikhil_resume.pdf',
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
        // GUESS: waiting for Nikhil to confirm this can be shown publicly
        id: 'agent',
        title: 'AI Job-Search Agent',
        summary: 'An agentic pipeline built with Claude Code, with a Gemini page-digest service that shrinks pages 18–55×.',
        tags: ['Agents', 'Gemini', 'Automation'],
        body: `
          <p>An agentic workspace that automates the job search end to end (Sep 2026 – now).</p>
          <p>Includes a Gemini page-digest service that reduces a web page to just the fields an agent needs: <b>18–55× smaller</b> in tests.</p>`,
      },
      {
        id: 'ai-skills',
        title: 'AI toolkit',
        summary: 'LangChain, OpenAI API, RAG, prompt engineering, Qdrant, Azure CV. Microsoft Certified: AI Fundamentals.',
        tags: ['LangChain', 'RAG', 'OpenAI', 'Qdrant'],
        link: { label: 'Credential', href: 'https://www.credly.com/badges/f715bdc3-af16-4e83-b84f-68dc9bbf9025/public_url' },
        body: `
          <p><b>Agent framework:</b> LangChain · <b>LLMs:</b> OpenAI API, prompt engineering · <b>Retrieval:</b> RAG, Qdrant · <b>Vision:</b> Azure Computer Vision</p>
          <p><b>Certified:</b> Microsoft Certified: AI Fundamentals</p>
          <p class="muted">Learning from fast.ai and MIT lectures.</p>`,
      },
    ],
  },

  security: {
    label: 'Security',
    color: 0x3dffa8,
    css: '#3dffa8',
    intro: 'Where I’m heading: AI security and AI SecOps.',
    stops: [
      {
        id: 'google-cyber',
        title: 'Google Cybersecurity Certificate',
        summary: '8-course professional certificate with hands-on Linux CLI and SQL labs.',
        tags: ['Linux', 'SQL', 'Incident response'],
        link: { label: 'Credential', href: 'https://www.credly.com/badges/0abbe0db-40a7-4a04-bc3a-c2db873c16d0/public_url' },
        body: `
          <p>Google Cybersecurity Professional Certificate covering threat detection, incident response, network security and risk management.</p>
          <p>Labs used the Linux command line and SQL for investigation.</p>`,
      },
      {
        id: 'sc900',
        title: 'Microsoft Security, Compliance & Identity',
        summary: 'Microsoft Certified: SC-900 fundamentals of identity, compliance and Zero Trust.',
        tags: ['Identity', 'Zero Trust', 'Azure'],
        link: { label: 'Credential', href: 'https://learn.microsoft.com/api/credentials/share/en-us/Nkupa/4A04ABBB658E66C2?sharingId=7B5F822BEF56BFF8' },
        body: `<p>Microsoft Certified: Security, Compliance, and Identity Fundamentals: identity protection, compliance and Zero Trust on Microsoft 365 and Azure.</p>`,
      },
      {
        // GUESS: framing the 311 portal's architecture as security work
        id: 'bff',
        title: 'Secure-by-design 311 Portal',
        summary: 'A Backend-for-Frontend that keeps every token, API key and ERP endpoint off the browser.',
        tags: ['OAuth', 'BFF', 'AWS'],
        body: `
          <p>For a citizen-facing service portal I chose a Next.js Backend-for-Frontend design so the browser never sees an ERP endpoint or credential.</p>
          <ul>
            <li>OAuth / bearer tokens handled server-side only</li>
            <li>API keys in server-side environment config</li>
            <li>The browser holds just a session cookie, which also removes CORS issues</li>
            <li>Uploads go through S3 presigned URLs with server-side processing</li>
          </ul>`,
      },
      {
        id: 'ai-sec',
        title: 'Next: AI Security',
        summary: 'Combining LLM engineering with security: prompt injection, agent safety, AI SecOps.',
        tags: ['AI SecOps', 'AppSec', 'Cloud security'],
        body: `
          <p>The work that excites me most sits where AI and security meet: securing LLM apps and agents, and using AI in security operations.</p>
          <p class="muted">Open to SOC, cloud security and AppSec roles as well.</p>`,
      },
    ],
  },

  software: {
    label: 'Software',
    color: 0x4cc3ff,
    css: '#4cc3ff',
    intro: 'Backend systems that are fast and measurable.',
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
