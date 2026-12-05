/* ------------------------------------------------------------------
   data.js - single source of truth.
   Every fact here comes from one of the two resumes (V53 = current,
   V36 = earlier). `src` marks the origin so the content stays
   auditable. Nothing is inferred, rounded, or invented.
------------------------------------------------------------------- */
window.CV = (function () {
  'use strict';

  const person = {
    first: 'Ahmed',
    last: 'Elkhodary',
    full: 'Ahmed Ayman Elkhodary',
    role: 'Computer Engineer',
    location: 'Cairo, Egypt',
    email: 'aae121@aucegypt.edu',
    phone: '+20 110 2072 750',
    phoneHref: '+201102072750',
    github: 'github.com/aae121',
    githubUrl: 'https://github.com/aae121',
    linkedin: 'linkedin.com/in/ahmed-ayman-elkhodary',
    linkedinUrl: 'https://www.linkedin.com/in/ahmed-ayman-elkhodary-b691ab289/',
    graduation: 'June 2026',
    graduated: true,
    positioning: 'Backend infrastructure and the tooling around it.',
    summary:
      'Computer Engineer (AUC, June 2026) who builds backend infrastructure and the tooling around it: ' +
      'distributed Python services behind 50+ REST endpoints, C++17 systems work on Linux, and containerized ' +
      'deployments with Docker and Kubernetes. Two internships shipping automation that other engineers now ' +
      'depend on daily, plus production-style work with LLM agents and retrieval systems.'
  };

  /* ---------------------------------------------------------------
     EXPERIENCE - merged across both resumes, newest first.
     `flow` drives the generated process diagram for each role.
  ---------------------------------------------------------------- */
  const experience = [
    {
      id: 'siemens',
      viz: 'vpAutomation',
      img: 'assets/experience/siemens.jpg',
      // Shown side by side in the experience card; each opens full-size on click.
      gallery: [
        {
          src: 'assets/experience/Siemens-banner.jpg',
          label: 'AUC #CareerReadyAUC banner',
          alt: 'Ahmed standing beside the AUC #CareerReadyAUC banner featuring his Siemens EDA internship',
          pos: '50% 50%',
          shape: 'square'
        },
        {
          src: 'assets/experience/siemens.jpg',
          label: 'Certificate of completion',
          alt: 'Siemens Digital Industries Software certificate of completion, Strategic Student Program, Summer 2025',
          pos: '50% 50%',
          shape: 'landscape'
        }
      ],
      company: 'Siemens Digital Industries Software',
      short: 'Siemens',
      role: 'Software Engineering Intern — Solido™ QA',
      period: 'Jul 2025 — Aug 2025',
      year: '2025',
      location: 'New Cairo, Egypt',
      mode: 'On-site',
      weight: 'primary',
      kicker: 'EDA · QA automation',
      lede: 'Took the manual maintenance out of a UI regression suite for a production EDA product, then shipped the desktop tool the QA team now runs every day.',
      bullets: [
        { t: 'Replaced every manual Squish verification-point update in the UI regression suite with a Python/XML tool, removing a recurring maintenance cost from the team’s release cycle.', src: 'v53' },
        { t: 'Shipped a PyQt5 desktop application for the Solido Design Environment that batch reviews, validates, and updates verification points, cutting a multi-hour task to under five minutes. Adopted into daily validation work.', src: 'v53' },
        { t: 'Ran GUI regression suites, triaged automation failures against test logs, and fixed the tooling behind repeat false positives — working with QA engineers across three international sites.', src: 'v53' }
      ],
      metrics: [
        { v: 'hours → <5 min', l: 'verification-point review' },
        { v: '3 sites', l: 'QA engineers worked with' },
        { v: 'daily', l: 'tool now in validation use' }
      ],
      tech: ['Python', 'XML', 'PyQt5', 'Squish', 'UI regression suites', 'Test log triage'],
      flow: {
        label: 'Verification-point maintenance, automated',
        nodes: ['Squish UI suite', 'Verification points (XML)', 'Python/XML tool', 'PyQt5 batch review', 'Regression run', 'Failure triage'],
        note: 'The stages in the middle are the ones that used to be done by hand.'
      }
    },
    {
      id: 'auc-ai',
      viz: 'ragPipeline',
      img: 'assets/experience/auc-ai.jpg',
      company: 'The American University in Cairo',
      short: 'AUC',
      role: 'Applied AI Engineering Intern',
      altRole: 'Machine Learning Engineering Intern',
      period: 'Jun 2025 — Aug 2025',
      year: '2025',
      location: 'Cairo, Egypt',
      mode: 'Hybrid',
      weight: 'primary',
      kicker: 'Retrieval · LLM systems',
      lede: 'Built a retrieval-augmented service over the AUC Library’s own documentation, then spent the back half of it making the answers stay grounded in the source text.',
      bullets: [
        { t: 'Built a retrieval-augmented (RAG) service that answers natural-language questions about AUC Library policy, service, and academic documents, grounded in the source text.', src: 'v53' },
        { t: 'Wrote the indexing pipeline end to end: BeautifulSoup extraction, Sentence Transformers embeddings, ChromaDB vector search, a locally hosted Llama 3.2 through Ollama, and a Streamlit front end.', src: 'v53' },
        { t: 'Reduced ungrounded answers by reworking retrieval strategy and prompt design, then validating outputs against the institutional documentation they cited.', src: 'v53' },
        { t: 'Ran accuracy testing, response benchmarking, and user validation with students and staff.', src: 'v36' }
      ],
      metrics: [
        { v: 'end to end', l: 'indexing pipeline ownership' },
        { v: 'local', l: 'Llama 3.2 through Ollama' },
        { v: 'students + staff', l: 'validation cohort' }
      ],
      tech: ['Python', 'RAG', 'BeautifulSoup', 'Sentence Transformers', 'ChromaDB', 'Llama 3.2', 'Ollama', 'Streamlit'],
      flow: {
        label: 'Retrieval pipeline',
        nodes: ['Library documents', 'BeautifulSoup extraction', 'Sentence Transformers', 'ChromaDB', 'Retrieval', 'Llama 3.2 · Ollama', 'Grounded answer'],
        note: 'Streamlit sits on the front end. Grounding was validated against the documents the answers cited.'
      }
    },
    {
      id: 'samsung',
      viz: 'funnel',
      img: 'assets/experience/samsung.jpg',
      company: 'Samsung Electronics',
      short: 'Samsung',
      role: 'Python Intern — Samsung Innovation Campus Scholar',
      period: 'Jul 2024 — Oct 2024',
      year: '2024',
      location: 'Cairo, Egypt',
      mode: 'Hybrid',
      weight: 'secondary',
      kicker: 'Scholarship program',
      lede: 'A selective Python and algorithms program run by Samsung Electronics, worked alongside their senior engineers.',
      bullets: [
        { t: 'Chosen from 3,200 applicants as one of 70 accepted into the Samsung Innovation Campus (SIC) program, awarded by Samsung Electronics.', src: 'v36' },
        { t: 'Built foundational Python depth with a focus on data structures and algorithms, and implemented them in project work.', src: 'v36' },
        { t: 'Used NumPy and Pandas for data manipulation and analysis, working with senior software engineers on real-world Python solutions.', src: 'v36' }
      ],
      metrics: [
        { v: '70 / 3,200', l: 'applicants accepted' }
      ],
      tech: ['Python', 'NumPy', 'Pandas', 'Data structures & algorithms'],
      flow: {
        label: 'Selection',
        nodes: ['3,200 applicants', '70 scholars', 'Python · DS & algorithms', 'NumPy / Pandas', 'Work with senior engineers'],
        note: 'Scholarship awarded by Samsung Electronics.'
      }
    },
    {
      id: 'orange',
      viz: 'workflow',
      img: 'assets/experience/orange.jpg',
      company: 'Orange',
      short: 'Orange',
      role: 'Software Engineering Intern — Business Automation',
      altRole: 'Information Technology Intern',
      period: 'Jun 2024 — Aug 2024',
      year: '2024',
      location: 'Smart Village, Egypt',
      mode: 'On-site',
      weight: 'standard',
      kicker: 'Workflow automation',
      lede: 'Replaced a paper-shaped internal process with a workflow platform that HR kept using after the internship ended.',
      bullets: [
        { t: 'Built an internal workflow platform (Microsoft Power Platform) for onboarding, approvals, and progress tracking that cut processing time by 90%.', src: 'v53' },
        { t: 'The internship management system was permanently adopted by Orange HR for enrolling new interns.', src: 'v36' },
        { t: 'Automated the data flow behind it with Power Automate, SharePoint, and Excel, removing the manual steps that had been the main source of reporting errors.', src: 'v53' },
        { t: 'Automated key HR processes, increasing operational efficiency by 70%.', src: 'v36' }
      ],
      metrics: [
        { v: '90%', l: 'processing time cut' },
        { v: '70%', l: 'operational efficiency gain' },
        { v: 'adopted', l: 'kept by Orange HR' }
      ],
      tech: ['Microsoft Power Platform', 'Power Automate', 'SharePoint', 'Excel'],
      flow: {
        label: 'Onboarding workflow',
        nodes: ['Onboarding request', 'Power Platform form', 'Approval chain', 'Power Automate · SharePoint · Excel', 'Progress tracking'],
        note: 'Manual re-keying between stages was where the reporting errors came from.'
      }
    },
    {
      id: 'nokia',
      viz: 'traces',
      img: 'assets/experience/nokia.jpg',
      company: 'Nokia',
      short: 'Nokia',
      role: 'Software Engineering Intern — Telecommunications',
      altRole: 'Computer & Telecommunications Engineering Intern',
      period: 'Aug 2023 — Sep 2023',
      year: '2023',
      location: 'Cairo, Egypt',
      mode: 'Hybrid',
      weight: 'standard',
      kicker: 'Protocol tooling',
      lede: 'Wrote the parsers a validation team used to find where LTE and 5G sessions were actually failing.',
      bullets: [
        { t: 'Wrote Python tooling to parse LTE/5G signaling traces, speeding up network fault isolation for the validation team.', src: 'v53' },
        { t: 'Debugged XML/JSON protocol messages to reproduce connectivity failures, and packaged the parsers as a reusable library used in design reviews.', src: 'v53' },
        { t: 'Developed an AI chatbot for Nokia’s website and presented the project to Nokia engineers.', src: 'v36' },
        { t: 'Picked up practical 5G and LTE grounding through Nokia’s demonstrations.', src: 'v36' }
      ],
      metrics: [
        { v: 'reusable', l: 'parser library in design reviews' }
      ],
      tech: ['Python', 'LTE', '5G', 'XML', 'JSON'],
      flow: {
        label: 'Trace to root cause',
        nodes: ['LTE / 5G signaling traces', 'Python parsers', 'XML / JSON messages', 'Reproduced failure', 'Fault isolation'],
        note: 'Packaged as a library so the validation team could reuse it.'
      }
    }
  ];

  /* ---------------------------------------------------------------
     PROJECTS - hierarchy is explicit: `feature` projects get a full
     generated visual, `compact` ones get a motif and a line.
  ---------------------------------------------------------------- */
  const projects = [
    {
      id: 'cve',
      rank: 'feature',
      title: 'AI Agentic PoC Generator',
      org: 'Graduation Project — AUC, sponsored by CyShield',
      visual: 'cve',
      tagline: 'Give it a CVE identifier and it reproduces the vulnerability end to end — intel, a matching vulnerable environment, a working exploit, validation, and a report — with no human in the loop.',
      problem: 'Reproducing a CVE is slow, manual work: find or build a vulnerable environment, reverse-engineer the attack surface from sparse advisories, write the exploit, and iterate when it fails. The part you least want running on your own machine — the exploit — is the part you have to run.',
      approach: 'An autonomous CVE-to-report pipeline runs six stages — scrape, analyze, provision, generate, validate, report — driven by a hub-and-spoke orchestrator (a workflow state machine) over five specialized reasoning agents and an environment provisioner, exposed through both a CLI and a FastAPI web GUI. It exists to study how LLMs reason about exploitation and where they fall short.',
      detail: 'Exploit generation is a two-tier agentic loop: an inner multi-turn conversation with tool use that probes the target and drafts scripts, and an outer loop that resets it when it plateaus, carrying forward a failure classification and a record of techniques already tried. The environment provisioner is a closed-loop repair engine that escalates through six strategies — Vulhub, PoC import, pinned registry image, source build at the vulnerable commit, and LLM-synthesized compose — with a probe that rejects environments that only look vulnerable. Analysis adds VFFinder function-level localization, AST-based taint tracking, and patch-diff analysis.',
      result: 'Every exploit runs inside an isolated Docker container — CPU and memory capped, no external network, automatic cleanup — and an LLM validator scores success with evidence and a failure class. Backed by PostgreSQL + pgvector and Redis Streams.',
      tech: ['Python', 'Multi-agent orchestration', 'Anthropic / OpenAI', 'Docker', 'PostgreSQL + pgvector', 'Redis Streams', 'FastAPI'],
      stats: [{ v: '6-stage', l: 'autonomous pipeline' }, { v: '5 agents', l: '+ environment provisioner' }, { v: '7', l: 'exploit classes' }, { v: 'isolated', l: 'Docker validation' }],
      src: 'tex'
    },
    {
      id: 'reticle',
      rank: 'feature',
      title: 'Reticle',
      org: 'Personal — JavaScript, WebGL2, Web Workers, DEF/LEF',
      visual: 'reticle',
      tagline: 'A physical-design viewer and legality checker that opens real DEF/LEF layout data in a browser tab — no EDA suite, no install.',
      problem: 'Inspecting and validating real layout data normally means a full EDA suite. There was no lightweight way to open a DEF/LEF pair, look at the die, and ask whether the placement is actually legal.',
      approach: 'Built the DEF/LEF parser, a uniform-grid spatial index, a RUDY congestion estimate, and a placement legality checker on top of the same grid.',
      detail: 'The checker re-verifies cell overlap, row seating, site-grid alignment, and row orientation across 156K+ placed cells in milliseconds, reusing the hit-testing grid so overlap detection costs no extra index. The full die renders in WebGL2 and stays smooth to pan and zoom.',
      result: 'Ships as one HTML file. No server, no install.',
      tech: ['JavaScript', 'WebGL2', 'Web Workers', 'DEF/LEF', 'Spatial indexing', 'RUDY'],
      stats: [{ v: '156K+', l: 'placed cells checked' }, { v: 'ms', l: 'legality pass' }, { v: '1 file', l: 'no server, no install' }],
      src: 'tex'
    },
    {
      id: 'riscv',
      rank: 'feature',
      title: 'RISC-V Pipelined Processor',
      org: 'AUC — Verilog, Vivado, RV32I',
      visual: 'riscv',
      tagline: 'A 5-stage 32-bit RISC-V core, written in Verilog and verified instruction by instruction on waveforms.',
      problem: 'A pipelined core is only correct once hazards are handled — the interesting engineering is everything happening between fetch and write-back.',
      approach: 'Designed a 5-stage pipelined 32-bit RISC-V processor in Verilog with modules for the ALU, control unit, hazard detection, forwarding, and register file.',
      detail: 'Simulated and verified full RV32I and M-extension support in Vivado 2024.2, using custom test programs and waveform analysis to confirm correct execution of branching, memory, and arithmetic instructions.',
      result: 'Correct execution confirmed across branching, memory, and arithmetic paths.',
      tech: ['Verilog', 'Vivado', 'RV32I', 'M extension'],
      stats: [{ v: '5', l: 'pipeline stages' }, { v: '32-bit', l: 'datapath' }, { v: 'RV32I + M', l: 'ISA support' }],
      src: 'v36'
    },
    {
      id: 'linuxpm',
      rank: 'feature',
      title: 'Linux Process Manager',
      org: 'Personal — C++17, POSIX, ncurses',
      visual: 'linuxpm',
      tagline: 'A terminal process monitor that stays responsive because the reading and the drawing never block each other.',
      problem: 'A monitor that reads /proc on the same thread it draws with will stutter exactly when you need it: under load.',
      approach: 'Reads CPU and memory state directly from /proc and runs monitoring on background threads, while the interactive ncurses interface stays responsive.',
      detail: 'Supports process control, scheduling changes, and filtering — real-time process visibility and control on Linux.',
      result: 'A systems tool that behaves like one: no frozen interface while it collects.',
      tech: ['C++17', 'POSIX', 'ncurses', 'Threads', '/proc'],
      stats: [{ v: '/proc', l: 'read directly' }, { v: 'threaded', l: 'collection off the UI' }, { v: 'C++17', l: 'standard' }],
      src: 'v53'
    },
    {
      id: 'network',
      rank: 'feature',
      title: 'Secure Campus Network',
      org: 'AUC — Cisco Packet Tracer',
      visual: 'network',
      tagline: 'A multi-campus enterprise network for 1,000+ devices, designed so the segments that should not reach each other cannot.',
      problem: 'Full connectivity and strict segmentation pull in opposite directions once a network spans several sites.',
      approach: 'Designed and simulated a multi-campus enterprise network for 1,000+ devices: VLANs with inter-VLAN routing, DHCP relay, ACLs, and wireless coverage.',
      detail: 'Sites are joined by site-to-site IPsec VPNs, with ACLs deciding which segments can reach which.',
      result: 'Full connectivity achieved while unauthorized cross-segment traffic stayed blocked.',
      tech: ['Cisco Packet Tracer', 'VLANs', 'Inter-VLAN routing', 'DHCP relay', 'ACLs', 'IPsec VPN'],
      stats: [{ v: '1,000+', l: 'devices' }, { v: 'site-to-site', l: 'IPsec VPNs' }, { v: 'blocked', l: 'cross-segment traffic' }],
      src: 'v53'
    },
    {
      id: 'eeg',
      rank: 'feature',
      title: 'EEG-Based Attention Classifier',
      org: 'AUC — Python, DSP, KNN',
      visual: 'eeg',
      tagline: 'Attention state read out of raw EEG, one band-power feature vector at a time.',
      problem: 'Raw EEG is mostly noise and shared reference drift; whatever separates attention states has to survive both.',
      approach: 'Applied CAR filtering to EEG from 5 subjects, then extracted band powers via FFT across the Delta–Gamma ranges.',
      detail: 'Constructed 35-dimensional feature vectors and trained a KNN model, reaching up to 100% accuracy. Analyzed the best-performing channels and bands per subject, and evaluated overfitting on full versus targeted feature sets.',
      result: 'Up to 100% accuracy, with the overfitting question examined rather than ignored.',
      tech: ['Python', 'DSP', 'FFT', 'KNN', 'CAR filtering'],
      stats: [{ v: '5', l: 'subjects' }, { v: '35-D', l: 'feature vectors' }, { v: 'Delta–Gamma', l: 'bands analysed' }],
      src: 'v36'
    },
    {
      id: 'digitaltwin',
      rank: 'feature',
      title: 'Digital Twin Line-Following Robot',
      org: 'AUC — Python, Siemens Digital Twin',
      visual: 'twin',
      tagline: 'A physical robot and its virtual counterpart kept in step, so PID tuning stopped costing hardware runs.',
      problem: 'Every PID iteration on real hardware costs a test run, and sensor noise makes the result hard to read.',
      approach: 'Synchronized the physical and virtual systems in real time so control parameters could be tuned against the twin.',
      detail: 'Tuned PID control under sensor noise and changing conditions, improving trajectory tracking without re-testing on hardware each iteration.',
      result: 'Better trajectory tracking, with the hardware loop taken out of the iteration cycle.',
      tech: ['Python', 'Siemens Digital Twin', 'PID control'],
      stats: [{ v: 'real time', l: 'physical ↔ virtual sync' }, { v: 'PID', l: 'tuned against the twin' }],
      src: 'v53'
    },
    {
      id: 'codeforces',
      rank: 'compact',
      title: 'Codeforces Contest Database',
      org: 'AUC — MySQL, Python, Scrapy',
      visual: 'db',
      tagline: 'A crawler and a schema for competitive-programming data, queryable by contest, tag, and rank.',
      detail: 'Built a MySQL database to gather and analyse Codeforces contest data, with a Python web crawler to extract and populate it. Features user login, contest queries, problem sets by tag, and user ranking by metrics such as problems solved and contest participation.',
      tech: ['MySQL', 'Python', 'Scrapy'],
      src: 'v36'
    },
    {
      id: 'aucourier',
      rank: 'compact',
      title: 'AUCourier',
      org: 'AUC — C++, Blockchain, TypeScript, Figma',
      visual: 'courier',
      tagline: 'A campus delivery app with blockchain-backed tracking and route optimization.',
      detail: 'Campus delivery application with blockchain tracking, AI route optimization that reduced delivery times by 40%, and a support chatbot that cut resolution times by 50%.',
      tech: ['C++', 'Blockchain', 'TypeScript', 'Figma'],
      src: 'v36'
    },
    {
      id: 'bank',
      rank: 'compact',
      title: 'Bank Management System',
      org: 'Personal — Python, JSON',
      visual: 'ledger',
      tagline: 'Accounts, transfers, and live currency conversion behind a menu-driven client.',
      detail: 'Banking system with login, account creation, and a menu for deposit, withdrawal, balance checking, and money transfer. Implements live currency conversion with data validation and error handling throughout.',
      tech: ['Python', 'JSON'],
      src: 'v36'
    },
    {
      id: 'auth',
      rank: 'compact',
      title: 'User Authentication System',
      org: 'Personal — Python, Tkinter, JSON',
      visual: 'auth',
      tagline: 'Login and registration with the input-validation edge cases actually handled.',
      detail: 'Authentication application with login and registration, user data stored in JSON, a Tkinter GUI built for straightforward navigation, and error handling for both input validation and file operations.',
      tech: ['Python', 'Tkinter', 'JSON'],
      src: 'v36'
    },
    {
      id: 'alarm',
      rank: 'compact',
      title: 'Digital Alarm Clock',
      org: 'AUC — BASYS3 board, VHDL',
      visual: 'clock',
      tagline: 'Time-keeping on an FPGA, wired to the board’s own peripherals.',
      detail: 'Digital alarm clock implemented on a BASYS3 board in VHDL, using a 7-segment display, blinking LED indicators, and push-button controls for setting the time and the alarm.',
      tech: ['VHDL', 'BASYS3'],
      src: 'v36'
    }
  ];

  /* ---------------------------------------------------------------
     DOMAINS - the six areas the work falls into. They double as
     targets in the technology map, so a tool that belongs to the
     stack without sitting in one documented job still traces
     somewhere honest.
  ---------------------------------------------------------------- */
  const domains = [
    { id: 'd-systems', k: 'Systems', d: 'C++17 and POSIX on Linux: threads, /proc, process control.', ev: ['linuxpm'] },
    { id: 'd-backend', k: 'Backend', d: 'Distributed Python services, REST surfaces, queued long-running jobs.', ev: ['cve'] },
    { id: 'd-ai', k: 'AI Engineering', d: 'Retrieval pipelines, embeddings, local LLMs, agent orchestration.', ev: ['auc-ai', 'cve'] },
    { id: 'd-automation', k: 'Automation', d: 'QA tooling and workflow platforms that remove recurring manual work.', ev: ['siemens', 'orange'] },
    { id: 'd-hardware', k: 'Hardware', d: 'Verilog and VHDL, pipelined datapaths, FPGA peripherals.', ev: ['riscv', 'alarm'] },
    { id: 'd-networking', k: 'Networking', d: 'Signaling traces, segmented topologies, secure site links.', ev: ['nokia', 'network'] }
  ];

  /* ---------------------------------------------------------------
     SKILLS - every technology traces to something. A solid edge
     means the résumé names it inside that role or project; a domain
     edge means it belongs to that part of the stack without being
     tied to one documented job. Nothing is left dangling, and
     nothing is upgraded to a claim the résumés do not make.
  ---------------------------------------------------------------- */
  const skills = [
    {
      domain: 'Languages',
      note: 'Written in production, coursework, and personal work.',
      items: [
        { n: 'Python', links: ['siemens', 'auc-ai', 'samsung', 'nokia', 'cve', 'eeg', 'codeforces', 'bank', 'auth', 'digitaltwin'] },
        { n: 'C++17', links: ['linuxpm'] },
        { n: 'C++', links: ['aucourier', 'linuxpm'] },
        { n: 'C', links: ['d-systems'] },
        { n: 'TypeScript', links: ['aucourier'] },
        { n: 'JavaScript', links: ['d-backend'] },
        { n: 'SQL', links: ['codeforces'] },
        { n: 'NoSQL', links: ['d-backend'] },
        { n: 'Shell', links: ['d-systems'] },
        { n: 'Tcl', links: ['d-automation'] },
        { n: 'Verilog', links: ['riscv'] },
        { n: 'VHDL', links: ['alarm'] },
        { n: 'XML / JSON', links: ['siemens', 'nokia', 'bank', 'auth'] }
      ]
    },
    {
      domain: 'Infrastructure',
      note: 'How the services run.',
      items: [
        { n: 'Linux', links: ['linuxpm'] },
        { n: 'POSIX systems programming', links: ['linuxpm'] },
        { n: 'Threads', links: ['linuxpm'] },
        { n: 'Docker', links: ['d-backend'] },
        { n: 'Kubernetes', links: ['d-backend'] },
        { n: 'REST APIs', links: ['cve'] },
        { n: 'Distributed systems', links: ['cve'] },
        { n: 'Sandboxing', links: ['cve'] }
      ]
    },
    {
      domain: 'Backend & Frontend',
      note: 'Interfaces at both ends of the service.',
      items: [
        { n: 'FastAPI', links: ['d-backend'] },
        { n: 'React', links: ['d-backend'] },
        { n: 'PyQt5', links: ['siemens'] },
        { n: 'Qt', links: ['siemens'] },
        { n: 'Streamlit', links: ['auc-ai'] },
        { n: 'Tkinter', links: ['auth'] },
        { n: 'Figma', links: ['aucourier'] }
      ]
    },
    {
      domain: 'AI Engineering',
      note: 'Retrieval systems, agent orchestration, and the signal work underneath.',
      items: [
        { n: 'RAG', links: ['auc-ai'] },
        { n: 'Multi-agent orchestration', links: ['cve'] },
        { n: 'Prompt & context engineering', links: ['auc-ai'] },
        { n: 'Sentence Transformers', links: ['auc-ai'] },
        { n: 'ChromaDB', links: ['auc-ai'] },
        { n: 'Llama 3.2 / Ollama', links: ['auc-ai'] },
        { n: 'BeautifulSoup', links: ['auc-ai'] },
        { n: 'Grounding & validation', links: ['auc-ai'] },
        { n: 'NumPy / Pandas', links: ['samsung'] },
        { n: 'KNN', links: ['eeg'] },
        { n: 'DSP / FFT', links: ['eeg'] },
        { n: 'PID control', links: ['digitaltwin'] }
      ]
    },
    {
      domain: 'Testing & Tooling',
      note: 'Where the automation work lives.',
      items: [
        { n: 'Squish GUI automation', links: ['siemens'] },
        { n: 'UI regression suites', links: ['siemens'] },
        { n: 'Test log triage', links: ['siemens'] },
        { n: 'Git', links: ['d-automation'] },
        { n: 'Code review', links: ['d-automation'] },
        { n: 'PyCharm', links: ['d-backend'] },
        { n: 'Vivado', links: ['riscv'] },
        { n: 'OpenROAD', links: ['d-hardware'] },
        { n: 'Scrapy', links: ['codeforces'] },
        { n: 'MySQL', links: ['codeforces'] },
        { n: 'Power Platform', links: ['orange'] },
        { n: 'Power Automate', links: ['orange'] },
        { n: 'SharePoint', links: ['orange'] },
        { n: 'Microsoft 365', links: ['orange'] },
        { n: 'Siemens Digital Twin', links: ['digitaltwin'] },
        { n: 'Cisco Packet Tracer', links: ['network'] },
        { n: 'BASYS3', links: ['alarm'] },
        { n: 'Blockchain', links: ['aucourier'] }
      ]
    },
    {
      domain: 'Networking',
      note: 'From the trace layer up to the topology.',
      items: [
        { n: 'TCP/IP', links: ['d-networking'] },
        { n: 'VLANs', links: ['network'] },
        { n: 'Inter-VLAN routing', links: ['network'] },
        { n: 'DHCP', links: ['network'] },
        { n: 'ACLs', links: ['network'] },
        { n: 'IPsec VPN', links: ['network'] },
        { n: 'Routing & switching', links: ['network'] },
        { n: 'BGP', links: ['d-networking'] },
        { n: 'OSPF', links: ['d-networking'] },
        { n: 'LTE / 5G', links: ['nokia'] }
      ]
    }
  ];

  const education = {
    school: 'The American University in Cairo',
    degree: 'BSc in Computer Engineering',
    minor: 'Minor: Mathematics',
    period: 'Feb 2022 — Jun 2026',
    status: 'Graduated June 2026',
    cert: 'assets/certificates/bsc-computer-engineering.jpg',
    location: 'New Cairo, Egypt',
    coursework: [
      'Data Structures & Algorithms', 'Computer Architecture', 'Microelectronics',
      'Operating Systems', 'Database Systems', 'Artificial Intelligence',
      'Digital Logic Design', 'Software Engineering', 'Computer Networks'
    ]
  };

  /* ---------------------------------------------------------------
     AWARDS, RESEARCH, CERTIFICATIONS - everything listed across
     both résumés, in full.
  ---------------------------------------------------------------- */
  const achievements = [
    {
      id: 'rcc-eureca',
      cert: 'assets/certificates/rcc-eureca.jpg',
      t: 'Research and Creativity Convention (RCC 2025)',
      w: 'The American University in Cairo — 19th Annual EURECA Conference',
      place: 'Cairo, Egypt',
      d: 'Feb 2025',
      k: 'Research',
      n: 'Presented undergraduate research at the 19th Annual EURECA Conference.',
      detail: 'Topic: “Bias in Artificial Intelligence: A Controversial Issue Through an ESI Lens.” Recognized for contribution to undergraduate research in ethics and technology.',
      tags: ['AI ethics', 'Undergraduate research', 'Conference talk'],
      src: 'v36'
    },
    {
      id: 'png-standout',
      cert: 'assets/certificates/png-standout.jpg',
      t: 'P&G Standout Commercial Challenge',
      w: 'Procter & Gamble — participant',
      place: 'Cairo, Egypt',
      d: 'May 2025',
      k: 'Competition',
      n: 'Competitive case challenge involving branding, market research, and strategic thinking.',
      detail: 'Selected among the top 20 teams out of 50 competing teams.',
      tags: ['Top 20 of 50 teams', 'Case competition', 'Market research'],
      src: 'v36'
    },
    {
      id: 'samsung-sic',
      cert: 'assets/certificates/samsung-sic.jpg',
      t: 'Samsung Innovation Campus Scholarship',
      w: 'Samsung Electronics — SIC program',
      place: 'Cairo, Egypt',
      d: 'Jul — Oct 2024',
      k: 'Scholarship',
      n: 'Chosen from 3,200 applicants as one of 70 accepted into the Samsung Innovation Campus program.',
      detail: 'The scholarship funded the Python and algorithms track completed alongside Samsung’s senior software engineers.',
      tags: ['70 of 3,200 applicants', 'Python', 'Data structures & algorithms'],
      link: 'samsung',
      src: 'v36'
    },
    {
      id: 'dell-ai',
      cert: 'assets/certificates/dell-ai.jpg',
      t: 'Dell AI Workshop',
      w: 'ECEA — The American University in Cairo',
      place: 'Cairo, Egypt',
      d: 'Apr 2025',
      k: 'Workshop',
      n: 'Workshop sessions exploring applications of artificial intelligence and machine learning.',
      detail: 'Organized by Dell Technologies and hosted by the ECEA student association at AUC.',
      tags: ['Applied AI', 'Machine learning'],
      src: 'v36'
    },
    {
      id: 'schneider-gse',
      cert: 'assets/certificates/schneider-gse.jpg',
      t: 'Schneider Global Student Experience 2024',
      w: 'Schneider Electric — Sustainability as a Business',
      place: 'Global program',
      d: 'Jun — Sep 2024',
      k: 'Certification',
      n: 'Global student certification program on sustainability as a business discipline.',
      detail: 'Completed over four months alongside the Orange internship.',
      tags: ['Sustainability', 'Business strategy'],
      src: 'v36'
    },
    {
      id: 'google-ux',
      cert: 'assets/certificates/google-ux.jpg',
      t: 'Google UX Design Professional Certificate',
      w: 'Google — Professional Certificate',
      place: 'Online',
      d: 'Mar 2022',
      k: 'Certification',
      n: 'Professional certificate covering the user experience design process end to end.',
      detail: 'Completed in the first semester of the Computer Engineering degree.',
      tags: ['UX process', 'Design research', 'Prototyping'],
      src: 'v36'
    }
  ];

  const nav = [
    { id: 'about', n: '01', label: 'About' },
    { id: 'education', n: '02', label: 'Education' },
    { id: 'stack', n: '03', label: 'Stack' },
    { id: 'experience', n: '04', label: 'Experience' },
    { id: 'projects', n: '05', label: 'Projects' },
    { id: 'awards-sec', n: '06', label: 'Awards' },
    { id: 'contact', n: '07', label: 'Contact' }
  ];

  /* lookup used by the technology map */
  const byId = {};
  experience.forEach(function (e) { byId[e.id] = { kind: 'role', label: e.short, sub: e.role }; });
  projects.forEach(function (p) { byId[p.id] = { kind: 'project', label: p.title, sub: p.org }; });
  domains.forEach(function (d) { byId[d.id] = { kind: 'domain', label: d.k, sub: d.d }; });

  return { person: person, experience: experience, projects: projects, skills: skills, domains: domains, education: education, achievements: achievements, nav: nav, byId: byId };
})();
