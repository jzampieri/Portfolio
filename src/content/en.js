import { profile } from './profile'

const en = {
  locale: 'en-US',
  meta: {
    title: 'Julio Zampieri — Software Engineer',
    description:
      'Back-end software engineer: C#/.NET, Java, Kafka, microservices and integrations that move money, orders and calls.',
  },
  skip: 'Skip to content',
  nav: {
    sections: [
      { id: 'sobre', label: 'About' },
      { id: 'trabalho', label: 'Work' },
      { id: 'sistema', label: 'System' },
      { id: 'stack', label: 'Stack' },
      { id: 'contato', label: 'Contact' },
    ],
    resume: 'Resume',
    menu: 'Menu',
    close: 'Close',
    langLabel: 'PT',
    langAria: 'Ver em português',
    home: 'Home',
    reach: 'Get in touch',
  },
  desktop: {
    label: 'Desktop icons',
    julio: 'julio.app',
    work: 'Work',
    system: 'System',
    contact: 'Contact',
    resume: 'Resume.pdf',
  },
  windows: {
    hero: 'julio.app',
    about: 'About this engineer',
    results: 'Results',
    work: 'Work',
    system: 'System — an order’s journey',
    stack: 'Control panel — Stack',
    education: 'Education',
    certs: 'Certifications',
  },
  boot: { welcome: 'Welcome', loading: 'Starting the portfolio…' },
  menu: { invert: 'Invert colours', clock: 'São Paulo time' },
  preloader: { label: 'Loading' },
  hero: {
    eyebrow: 'Software Engineer · São Paulo',
    role: 'Back-end · C#/.NET · Distributed systems',
    current: 'Currently at Amdocs, core engineering for the CALA region.',
    ctaWork: 'See the work',
    ctaResume: 'Resume ↓',
    scroll: 'Scroll',
    location: 'São Paulo, BR',
  },
  about: {
    label: 'About',
    title: 'Julio Zampieri',
    sub: 'Back-end · integrations · distributed systems',
    trajectory: 'Career',
    years: 'years',
    months: 'months',
    lead: 'I started fixing payroll in an accounting ERP. Today I write integrations that cross time zones, languages and telecom carriers.',
    body: 'I work on back-end C#/.NET and Java with microservices, Kafka and AWS. The systems I build move money, orders and calls. Things nobody can afford to lose on the way.',
    quote: 'Nobody remembers the elegant code. Everybody remembers the day the system went down.',
    quoteNote: 'What four years taught me',
    facts: [
      { icon: '◆', key: 'Role', value: 'Software Engineer · Amdocs' },
      { icon: '◎', key: 'Based in', value: 'São Paulo, Brazil · flexible on-site' },
      { icon: '¶', key: 'Languages', value: 'Portuguese native · English C1' },
      { icon: '▲', key: 'Studying', value: 'Software Eng. · FIAP, Dec 2026' },
    ],
  },
  numbers: {
    label: 'Results',
    title: 'What could be measured',
    unit: 'metrics',
    source: 'measured in production',
    items: [
      {
        from: 8,
        value: 3.6,
        decimals: 1,
        suffix: '%',
        label: 'Default rate',
        note: 'From 8% to 3.6% · Debt negotiation platform · Rede Decisão',
        max: 8,
        bars: [
          { label: 'Before', value: 8 },
          { label: 'After', value: 3.6 },
        ],
      },
      {
        from: 90,
        value: 99.98,
        decimals: 2,
        suffix: '%',
        label: 'Connection stability',
        note: 'OpenDelivery REST/SOAP integrations · Keeta',
        max: 100,
        bars: [{ label: 'Uptime', value: 99.98 }],
      },
      {
        from: 0,
        prefix: '−',
        value: 27,
        decimals: 0,
        suffix: '%',
        label: 'Technical onboarding time',
        note: 'API and documentation standardisation · Keeta',
        max: 100,
        bars: [
          { label: 'Before', value: 100 },
          { label: 'After', value: 73 },
        ],
      },
    ],
  },
  work: {
    label: 'Work',
    title: 'Where I have been',
    intro: 'From an accounting ERP to a telecom carrier. Open a folder to see the case.',
    view: 'Open case',
    items: 'items',
    columns: { name: 'Name', role: 'Role', period: 'Period' },
    roles: {
      amdocs: {
        title: 'Software Engineer',
        period: '05/2026 — now',
        summary:
          'Core engineering for the CALA region, sustaining critical carrier systems in the Dominican Republic and Chile.',
      },
      keeta: {
        title: 'Senior API Integration Analyst',
        period: '12/2025 — 05/2026',
        summary:
          'Technical Integration Manager for OpenDelivery Brazil during the Keeta (Meituan) launch in the country.',
      },
      'rede-decisao': {
        title: 'Software Engineer (Mid-level)',
        period: '04/2025 — 12/2025',
        summary:
          'Debt negotiation platform, plus the system that centralised the operation of every unit in the network.',
      },
      'cg-contadores': {
        title: 'Junior Software Engineer',
        period: '04/2024 — 04/2025',
        summary: 'Financial ERP for workforce management, handling sensitive HR and payroll data.',
      },
    },
  },
  system: {
    label: 'How I think',
    title: 'An order crossing the system',
    intro: 'A typical flow from the integrations I build. Scroll and follow each decision.',
    caption: 'Illustrative flow, inspired by delivery integrations (OpenDelivery).',
    nodes: {
      partner: 'Partner',
      gateway: 'API Gateway',
      order: 'order-svc',
      postgres: 'PostgreSQL',
      kafka: 'Kafka',
      billing: 'billing-svc',
      notify: 'notify-svc',
    },
    steps: [
      {
        title: 'Contract before code',
        text: 'The partner talks to a gateway through a standardised REST contract. Versioned docs are what make onboarding shorter.',
      },
      {
        title: 'Transactional write',
        text: 'order-svc stores the order in PostgreSQL inside a transaction. If it is not in the database, it did not happen.',
      },
      {
        title: 'Decouple with events',
        text: 'The order becomes a Kafka event. Producers do not need to know consumers, and one slow service does not take the others down.',
      },
      {
        title: 'Idempotent consumers',
        text: 'Billing and notifications consume at their own pace. A repeated message never charges twice.',
      },
    ],
  },
  stack: {
    label: 'Stack',
    title: 'What I use every day',
    groups: [
      {
        title: 'Back-end',
        note: 'Clean Architecture, SOLID and design patterns across REST/SOAP APIs for B2B integration.',
        items: ['C# / .NET Core', 'Java', 'Node.js', 'NestJS', 'Laravel', 'Django'],
      },
      {
        title: 'Distributed systems',
        note: 'Decoupled services and high-availability asynchronous integration across domains.',
        items: ['Apache Kafka', 'Microservices', 'REST', 'SOAP', 'OpenDelivery'],
      },
      {
        title: 'Cloud and DevOps',
        note: 'Scalable environments, container orchestration and continuous delivery.',
        items: ['AWS', 'Docker', 'Red Hat OpenShift', 'CI/CD', 'Git'],
      },
      {
        title: 'Data',
        note: 'Modelling and query tuning in high-volume transactional environments.',
        items: ['PostgreSQL', 'SQL Server', 'MySQL', 'Data Vault'],
      },
      {
        title: 'Front-end',
        note: 'Reactive interfaces wired to the back-ends I write myself.',
        items: ['React', 'Vue.js', 'TypeScript', 'React Native', 'Tailwind'],
      },
      {
        title: 'Automation and AI',
        note: 'Automation flows and agents for repetitive business rules.',
        items: ['Python', 'n8n', 'Flask', 'AI agents'],
      },
    ],
  },
  education: {
    label: 'Education',
    title: 'Still studying',
    degree: {
      course: 'Bachelor of Software Engineering',
      school: 'FIAP',
      start: '2023-02-01',
      end: '2026-12-15',
      period: '2023 — 2026',
      note: 'Graduating December 2026',
      progress: 'complete',
    },
    certificationsTitle: 'Certifications',
    certifications: [
      { name: '.NET Development', issuer: 'FIAP' },
      { name: 'C#: building your first application', issuer: 'FIAP' },
      { name: 'Big Data', issuer: 'FIAP' },
      { name: 'Data Driven Decision', issuer: 'FIAP' },
      { name: 'Data Visualization', issuer: 'FIAP' },
      { name: 'Python', issuer: 'FIAP' },
      { name: 'Generative AI Fundamentals', issuer: 'Bootcamp Universia' },
      { name: 'Python for Data Science', issuer: 'Alura' },
      { name: 'Django: templates and best practices', issuer: 'Alura' },
      { name: 'C Language', issuer: 'Alura' },
    ],
  },
  contact: {
    label: 'Contact',
    title: "Let's talk?",
    body: 'Open to conversations about back-end, integration and distributed systems.',
    emailLabel: 'Write to',
    copy: 'Copy e-mail',
    copied: 'Copied!',
    clock: 'São Paulo',
    links: [
      { label: 'GitHub', href: profile.github, external: true },
      { label: 'LinkedIn', href: profile.linkedin, external: true },
      { label: 'Resume (PDF)', href: profile.resume, download: true },
    ],
  },
  footer: {
    rights: 'All rights reserved.',
    built: 'Made pixel by pixel in São Paulo',
    backToTop: 'Back to top',
  },
  case: {
    label: 'case',
    back: 'All cases',
    role: 'Role',
    period: 'Period',
    stack: 'Stack',
    context: 'Context',
    did: 'What I did',
    result: 'Result',
    learned: 'What stuck',
    next: 'Next case',
  },
  cases: {
    amdocs: {
      context:
        'Amdocs builds billing and operations software for telecom carriers worldwide. I joined the core engineering team for the CALA region, which sustains critical carrier systems in the Dominican Republic and Chile. Here, downtime is not a bug: it is a customer without a line.',
      contributions: [
        {
          title: 'Java services and integrations',
          text: 'I build back-end services and integrations in Java with enterprise-grade design patterns, designed to live alongside years of legacy without breaking contracts.',
        },
        {
          title: 'Traceability with Data Vault',
          text: 'Data modelling with Data Vault for historical traceability and consistency: every change stays auditable.',
        },
        {
          title: 'Cloud-native on OpenShift',
          text: 'Deployment and orchestration of applications on Red Hat OpenShift, within the team’s Scrum cycle.',
        },
      ],
      results: [
        {
          value: 2,
          decimals: 0,
          suffix: '',
          label: 'Countries with sustained operations',
          note: 'Dominican Republic and Chile',
        },
      ],
      learned:
        'In carrier systems, the most important code is the one that guarantees nothing gets lost between releases. Traceability is not bureaucracy, it is what lets everyone sleep.',
    },
    keeta: {
      context:
        'Keeta, Meituan’s international brand, launched in Brazil and needed to connect the local delivery ecosystem through the OpenDelivery standard. I worked as Technical Integration Manager: the bridge between Brazilian partners and the global engineering team.',
      contributions: [
        {
          title: 'Bridging Brazil and China',
          text: 'Connected local partners to the global team, negotiating technical requirements in English with stakeholders in China.',
        },
        {
          title: 'Standardised APIs',
          text: 'Standardised data flows and integration API docs. Technical onboarding for new partners dropped 27%.',
        },
        {
          title: 'Stability in production',
          text: 'Debugged REST/SOAP integrations in C#/.NET on AWS, bringing connections to 99.98% stability.',
        },
      ],
      results: [
        { from: 90, value: 99.98, decimals: 2, suffix: '%', label: 'Connection stability', note: 'REST/SOAP integrations' },
        { from: 0, prefix: '−', value: 27, decimals: 0, suffix: '%', label: 'Technical onboarding time', note: 'API standardisation' },
      ],
      learned:
        'Integration is a little code and a lot of agreement. A well-documented API contract saves more time than any optimisation.',
    },
    'rede-decisao': {
      context:
        'A school network with many units needed two things: recover revenue with a debt negotiation platform, and centralise the operation of every unit in a single system.',
      contributions: [
        {
          title: 'Debt negotiation',
          text: 'Built the platform’s flexible payment parameterisation, which cut the default rate from 8% to 3.6%.',
        },
        {
          title: 'Full cycle, secure',
          text: 'Laravel and Vue.js end to end, with extra care on transaction security.',
        },
        {
          title: 'Automation and AI',
          text: 'Python automation and per-subject AI agents for the teaching tools.',
        },
      ],
      results: [{ from: 8, value: 3.6, decimals: 1, suffix: '%', label: 'Default rate', note: 'Before: 8%' }],
      learned:
        'Flexible business rules are worth more than a pretty screen. When the system adapts to how people actually negotiate, the number moves.',
    },
    'cg-contadores': {
      context:
        'A financial ERP for workforce management, with HR, payroll and sensitive client data. It is where I started, and where I learned that sensitive data changes how you write code.',
      contributions: [
        {
          title: 'Python and React',
          text: 'Full cycle in Django and React under strict security standards, because payroll does not tolerate leaks.',
        },
        {
          title: 'Queries that unblock',
          text: 'PostgreSQL query tuning to unblock the financial reports.',
        },
        {
          title: 'No more manual deploys',
          text: 'Automated CI/CD replacing manual deploys, plus mobile interfaces in React Native.',
        },
      ],
      results: [],
      learned: 'Security is not the last step, it is the premise. I learned that early, with real data.',
    },
  },
  notFound: {
    title: 'Sorry, a system error occurred.',
    body: 'This route does not exist, or the event got lost on the way. It happens in the best queues.',
    code: 'ID = 404',
    cta: 'Restart',
  },
}

export default en
