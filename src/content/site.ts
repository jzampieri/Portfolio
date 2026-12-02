import {
  siApachekafka,
  siDjango,
  siDocker,
  siDotnet,
  siFlask,
  siGit,
  siGithubactions,
  siLaravel,
  siMysql,
  siN8n,
  siNestjs,
  siNodedotjs,
  siOpenjdk,
  siPostgresql,
  siPython,
  siReact,
  siRedhatopenshift,
  siTypescript,
  siVuedotjs,
  type SimpleIcon,
} from 'simple-icons'

export type Lang = 'pt' | 'en'

/* ------------------------------------------------------------------ */
/* Language-independent facts                                          */
/* ------------------------------------------------------------------ */

export const profile = {
  name: 'Julio Zampieri',
  firstName: 'Julio',
  lastName: 'Zampieri',
  email: 'contact.zampieri@gmail.com',
  phone: '+55 (11) 99129-2785',
  phoneHref: 'tel:+5511991292785',
  github: 'https://github.com/jzampieri',
  githubUser: 'jzampieri',
  linkedin: 'https://www.linkedin.com/in/julio-cesar-zampieri-3257b6267/',
  resume: '/curriculum.zampieri.pdf',
  careerStart: 2024,
} as const

export type CompanySlug = 'amdocs' | 'keeta' | 'rede-decisao' | 'cg-contadores'

export interface Company {
  slug: CompanySlug
  name: string
  logo: string
  /** YYYY-MM */
  start: string
  /** YYYY-MM, or null while current */
  end: string | null
  stack: string[]
}

/** Newest first. */
export const companies: Company[] = [
  {
    slug: 'amdocs',
    name: 'Amdocs',
    logo: '/logos/amdocs.webp',
    start: '2026-05',
    end: null,
    stack: ['Java', 'Data Vault', 'OpenShift', 'Scrum'],
  },
  {
    slug: 'keeta',
    name: 'Keeta',
    logo: '/logos/keeta.webp',
    start: '2025-12',
    end: '2026-05',
    stack: ['C# / .NET', 'AWS', 'REST', 'SOAP', 'OpenDelivery'],
  },
  {
    slug: 'rede-decisao',
    name: 'Rede Decisão',
    logo: '/logos/rede-decisao.webp',
    start: '2025-04',
    end: '2025-12',
    stack: ['Laravel', 'Vue.js', 'Docker', 'AWS', 'Python', 'MySQL'],
  },
  {
    slug: 'cg-contadores',
    name: 'CG Contadores',
    logo: '/logos/cg-contadores.webp',
    start: '2024-04',
    end: '2025-04',
    stack: ['Python', 'Django', 'React', 'PostgreSQL', 'CI/CD', 'C# / .NET'],
  },
]

export const companyName = (slug: CompanySlug) => companies.find((c) => c.slug === slug)?.name ?? slug

export const yearOf = (ym: string) => ym.slice(0, 4)

/* ------------------------------------------------------------------ */
/* Tools: where each one actually ran, so the stack can prove itself.  */
/* ------------------------------------------------------------------ */

export interface Tool {
  label: string | Record<Lang, string>
  icon?: SimpleIcon
  /** Companies where it ran in production; empty means side projects and study. 'all' for every job. */
  usedAt: CompanySlug[] | 'all'
}

export const toolRows: Tool[][] = [
  [
    { label: 'C# / .NET', icon: siDotnet, usedAt: ['keeta', 'cg-contadores'] },
    { label: 'Java', icon: siOpenjdk, usedAt: ['amdocs'] },
    { label: 'Python', icon: siPython, usedAt: ['rede-decisao', 'cg-contadores'] },
    { label: 'Laravel', icon: siLaravel, usedAt: ['rede-decisao'] },
    { label: 'Django', icon: siDjango, usedAt: ['cg-contadores'] },
    { label: 'Node.js', icon: siNodedotjs, usedAt: [] },
    { label: 'NestJS', icon: siNestjs, usedAt: [] },
  ],
  [
    { label: { pt: 'Microsserviços', en: 'Microservices' }, usedAt: ['keeta'] },
    { label: 'Kafka', icon: siApachekafka, usedAt: [] },
    { label: 'REST', usedAt: ['keeta'] },
    { label: 'SOAP', usedAt: ['keeta'] },
    { label: 'OpenDelivery', usedAt: ['keeta'] },
    { label: 'AWS', usedAt: ['keeta', 'rede-decisao'] },
    { label: 'Docker', icon: siDocker, usedAt: ['rede-decisao'] },
    { label: 'OpenShift', icon: siRedhatopenshift, usedAt: ['amdocs'] },
    { label: 'CI/CD', icon: siGithubactions, usedAt: ['cg-contadores'] },
    { label: 'Git', icon: siGit, usedAt: 'all' },
  ],
  [
    { label: 'PostgreSQL', icon: siPostgresql, usedAt: ['cg-contadores'] },
    { label: 'MySQL', icon: siMysql, usedAt: ['rede-decisao'] },
    { label: 'SQL Server', usedAt: [] },
    { label: 'Data Vault', usedAt: ['amdocs'] },
    { label: 'React', icon: siReact, usedAt: ['cg-contadores'] },
    { label: 'Vue.js', icon: siVuedotjs, usedAt: ['rede-decisao'] },
    { label: 'TypeScript', icon: siTypescript, usedAt: [] },
    { label: 'n8n', icon: siN8n, usedAt: [] },
    { label: 'Flask', icon: siFlask, usedAt: [] },
    { label: { pt: 'Agentes de IA', en: 'AI agents' }, usedAt: ['rede-decisao'] },
  ],
]

export const toolLabel = (tool: Tool, lang: Lang) =>
  typeof tool.label === 'string' ? tool.label : tool.label[lang]

/** Places on the reach globe; coordinates live in lib/globe.ts. */
export type PlaceId = 'saoPaulo' | 'beijing' | 'santiago' | 'santoDomingo'

/* ------------------------------------------------------------------ */
/* Dictionaries                                                         */
/* ------------------------------------------------------------------ */

export interface Metric {
  id: string
  prefix?: string
  value: number
  decimals: number
  suffix: string
  label: string
  note: string
  company: string
}

export interface Role {
  title: string
  summary: string
  bullets: string[]
}

export interface Dictionary {
  locale: string
  meta: { title: string; description: string }
  skip: string
  nav: {
    home: string
    links: { id: string; label: string }[]
    resume: string
    langSwitch: string
    langSwitchAria: string
    menu: string
    close: string
    socials: string
    contact: string
    language: string
  }
  hero: {
    lead: string
    objects: string[]
    sub: string
    role: string
    now: string
    based: string
    cta: string
  }
  about: {
    statement: string
    body: string
    resume: string
  }
  reach: {
    title: string
    places: Record<PlaceId, { name: string; tag: string }>
    steps: { title: string; text: string }[]
    /** label of the live distance readout beside the globe */
    distance: string
    /** N, S, E, W */
    compass: [string, string, string, string]
    globe: string
  }
  results: {
    title: string
    was: string
    items: Metric[]
    companies: { label: string }
    current: { label: string; value: string; note: string }
    github: { label: string; loading: string; error: string }
  }
  work: {
    title: string
    cols: { company: string; role: string; period: string }
    now: string
    expand: string
    collapse: string
    /** Short label for the contextual cursor over a closed row. */
    open: string
    roles: Record<CompanySlug, Role>
  }
  stack: {
    title: string
    intro: string
    usedAt: string
    study: string
    everywhere: string
  }
  education: {
    title: string
    degree: { course: string; school: string; from: string; to: string; status: string }
    languages: { name: string; level: string; note?: string }[]
    certsTitle: string
    certifications: { name: string; issuer: string }[]
  }
  contact: {
    titleStart: string
    titleEnd: string
    body: string
    cta: string
    copy: string
    copied: string
    phone: string
  }
  footer: { rights: string; top: string; nav: string; socials: string; files: string; local: string }
}

const pt: Dictionary = {
  locale: 'pt-BR',
  meta: {
    title: 'Julio Zampieri | Engenheiro de Software Back-end',
    description:
      'Engenheiro de software back-end em São Paulo. C#/.NET, Java e integrações para delivery, dívidas, telecom e folha de pagamento.',
  },
  skip: 'Pular para o conteúdo',
  nav: {
    home: 'Início',
    links: [
      { id: 'sobre', label: 'Sobre' },
      { id: 'resultados', label: 'Resultados' },
      { id: 'trabalho', label: 'Trabalho' },
      { id: 'contato', label: 'Contato' },
    ],
    resume: 'Currículo',
    langSwitch: 'EN',
    langSwitchAria: 'Ver em inglês',
    menu: 'Menu',
    close: 'Fechar',
    socials: 'Redes',
    contact: 'Contato',
    language: 'Idioma',
  },
  hero: {
    lead: 'Escrevo o back-end por trás de',
    objects: ['pedidos de delivery.', 'renegociação de dívidas.', 'operadoras de telecom.', 'folhas de pagamento.'],
    sub: 'C#/.NET e Java, microsserviços e AWS. Hoje na Amdocs, nos sistemas de operadoras do Chile e da República Dominicana.',
    role: 'Engenheiro de Software Back-end',
    now: 'Hoje na Amdocs',
    based: 'São Paulo, BR',
    cta: 'Fale comigo',
  },
  about: {
    statement:
      'Comecei no back-end de uma folha de pagamento, onde um centavo errado já é problema. Depois vieram dívidas, delivery e telecom. Mudou o domínio, não a regra: o dado chega inteiro do outro lado.',
    body: 'Gosto de problema de integração: dois sistemas que não nasceram para conversar e precisam conversar amanhã. Na Keeta, isso foi ligar parceiros brasileiros ao time da Meituan na China, em inglês.',
    resume: 'Currículo',
  },
  reach: {
    title: 'Até onde o dado viaja',
    places: {
      saoPaulo: { name: 'São Paulo', tag: 'base' },
      beijing: { name: 'Pequim', tag: 'Keeta e Meituan' },
      santiago: { name: 'Santiago', tag: 'Amdocs' },
      santoDomingo: { name: 'Santo Domingo', tag: 'Amdocs' },
    },
    steps: [
      {
        title: 'São Paulo',
        text: 'A base. Folha de pagamento na CG Contadores, renegociação de dívidas na Rede Decisão, delivery na Keeta.',
      },
      {
        title: 'China',
        text: 'Na Keeta, ligando parceiros brasileiros ao time da Meituan do outro lado do mundo, em inglês.',
      },
      {
        title: 'Chile e República Dominicana',
        text: 'Na Amdocs, sistemas críticos de operadoras de telecom da região CALA.',
      },
      {
        title: '3 continentes, 2 idiomas',
        text: 'Quase 18 mil km de uma ponta à outra, e a mesma regra em todas: o dado chega inteiro.',
      },
    ],
    distance: 'Distância de São Paulo',
    compass: ['N', 'S', 'L', 'O'],
    globe: 'Globo com as rotas que saem de São Paulo',
  },
  results: {
    title: 'O que deu para medir',
    was: 'era 8%',
    items: [
      {
        id: 'default',
        value: 3.6,
        decimals: 1,
        suffix: '%',
        label: 'de inadimplência',
        note: 'Parametrização flexível de pagamento numa plataforma de negociação de dívidas.',
        company: 'Rede Decisão',
      },
      {
        id: 'stability',
        value: 100,
        decimals: 0,
        suffix: '%',
        label: 'de estabilidade das conexões',
        note: 'Integrações REST/SOAP do OpenDelivery depois da migração para microsserviços.',
        company: 'Keeta',
      },
      {
        id: 'onboarding',
        prefix: '−',
        value: 27,
        decimals: 0,
        suffix: '%',
        label: 'no tempo de onboarding técnico',
        note: 'Fluxos de dados e documentação de API padronizados para os parceiros.',
        company: 'Keeta',
      },
    ],
    companies: { label: 'empresas desde 2024' },
    current: {
      label: 'Agora',
      value: 'Amdocs',
      note: 'Engenharia core para a região CALA, com sistemas de operadoras na República Dominicana e no Chile.',
    },
    github: {
      label: 'repositórios públicos no GitHub',
      loading: 'Consultando o GitHub',
      error: 'Ver repositórios no GitHub',
    },
  },
  work: {
    title: 'Quatro empresas, quatro domínios',
    cols: { company: 'Empresa', role: 'Cargo', period: 'Período' },
    now: 'hoje',
    expand: 'Ver detalhes',
    collapse: 'Fechar',
    open: 'Abrir',
    roles: {
      amdocs: {
        title: 'Engenheiro de Software Pleno',
        summary: 'Telecom. Engenharia core para a região CALA, em sistemas críticos de operadoras na República Dominicana e no Chile.',
        bullets: [
          'Serviços de back-end e integrações em Java, com design patterns de nível enterprise.',
          'Modelagem de dados com Data Vault, para rastrear cada mudança sem perder histórico.',
          'Deploy e orquestração de aplicações cloud-native em Red Hat OpenShift.',
        ],
      },
      keeta: {
        title: 'Analista Sênior de Integração de APIs',
        summary: 'Delivery. Technical Integration Manager do OpenDelivery Brasil no lançamento da Keeta (Meituan) no país.',
        bullets: [
          'Liguei os parceiros locais ao time global, negociando em inglês com stakeholders na China.',
          'Padronizei fluxos de dados e documentação de API: 27% a menos de tempo de onboarding.',
          'Debugging de integrações REST/SOAP em C#/.NET sobre AWS, com 100% de estabilidade das conexões.',
        ],
      },
      'rede-decisao': {
        title: 'Engenheiro de Software Pleno',
        summary: 'Educação e cobrança. A plataforma de negociação de dívidas e o sistema que centralizou todas as unidades da rede.',
        bullets: [
          'Parametrização flexível de pagamento derrubou a inadimplência de 8% para 3,6%.',
          'Ciclo completo em Laravel e Vue.js, com cuidado extra na segurança das transações.',
          'Automações em Python e agentes de IA por disciplina para as ferramentas pedagógicas.',
        ],
      },
      'cg-contadores': {
        title: 'Engenheiro de Software Júnior',
        summary: 'Contabilidade. ERP de gestão de colaboradores, com dados sensíveis de RH e folha de pagamento.',
        bullets: [
          'Ciclo completo em Python (Django) e React, com padrão estrito de segurança.',
          'Otimização de queries em PostgreSQL para destravar os relatórios financeiros.',
          'CI/CD automatizado no lugar do deploy manual, e interfaces mobile em React Native.',
        ],
      },
    },
  },
  stack: {
    title: 'Caixa de ferramentas',
    intro: 'Passe o mouse numa ferramenta para ver onde ela já rodou em produção.',
    usedAt: 'Em produção na',
    study: 'Projetos e estudo',
    everywhere: 'Em todas as empresas',
  },
  education: {
    title: 'Formação e idiomas',
    degree: {
      course: 'Bacharel em Engenharia de Software',
      school: 'FIAP',
      from: '2023',
      to: '2026',
      status: 'Formado',
    },
    languages: [
      { name: 'Português', level: 'Nativo' },
      { name: 'English', level: 'C1', note: 'Negociei integrações em inglês com o time da Meituan, na China.' },
    ],
    certsTitle: 'Certificações',
    certifications: [
      { name: 'Desenvolvimento .NET', issuer: 'FIAP' },
      { name: 'C#: criando sua primeira aplicação', issuer: 'FIAP' },
      { name: 'Big Data', issuer: 'FIAP' },
      { name: 'Data Driven Decision', issuer: 'FIAP' },
      { name: 'Data Visualization', issuer: 'FIAP' },
      { name: 'Python', issuer: 'FIAP' },
      { name: 'Fundamentos de IA Generativa', issuer: 'Universia' },
      { name: 'Python para Data Science', issuer: 'Alura' },
      { name: 'Django: templates e boas práticas', issuer: 'Alura' },
      { name: 'Linguagem C', issuer: 'Alura' },
    ],
  },
  contact: {
    titleStart: 'Tem uma integração',
    titleEnd: 'difícil?',
    body: 'Conta o problema. Respondo em português ou em inglês.',
    cta: 'Fale comigo',
    copy: 'Copiar',
    copied: 'Copiado',
    phone: 'Telefone',
  },
  footer: {
    rights: 'Julio Zampieri',
    top: 'Topo',
    nav: 'Navegação',
    socials: 'Redes',
    files: 'Arquivos',
    local: 'Agora em São Paulo',
  },
}

const en: Dictionary = {
  locale: 'en',
  meta: {
    title: 'Julio Zampieri | Back-end Software Engineer',
    description:
      'Back-end software engineer in São Paulo. C#/.NET, Java and integrations for delivery, debt, telecom and payroll.',
  },
  skip: 'Skip to content',
  nav: {
    home: 'Home',
    links: [
      { id: 'sobre', label: 'About' },
      { id: 'resultados', label: 'Results' },
      { id: 'trabalho', label: 'Work' },
      { id: 'contato', label: 'Contact' },
    ],
    resume: 'Resume',
    langSwitch: 'PT',
    langSwitchAria: 'Ver em português',
    menu: 'Menu',
    close: 'Close',
    socials: 'Socials',
    contact: 'Contact',
    language: 'Language',
  },
  hero: {
    lead: 'I write the back-end behind',
    objects: ['delivery orders.', 'debt renegotiation.', 'telecom carriers.', 'payroll.'],
    sub: 'C#/.NET and Java, microservices and AWS. Now at Amdocs, on carrier systems in Chile and the Dominican Republic.',
    role: 'Back-end Software Engineer',
    now: 'Now at Amdocs',
    based: 'São Paulo, BR',
    cta: 'Get in touch',
  },
  about: {
    statement:
      'I started on the back-end of a payroll system, where one wrong cent is already a problem. Then came debt, delivery and telecom. The domain changed, the rule did not: the data arrives whole on the other side.',
    body: 'I like integration problems: two systems that were never meant to talk and need to talk by tomorrow. At Keeta, that meant connecting Brazilian partners to Meituan’s team in China, in English.',
    resume: 'Resume',
  },
  reach: {
    title: 'How far the data travels',
    places: {
      saoPaulo: { name: 'São Paulo', tag: 'home base' },
      beijing: { name: 'Beijing', tag: 'Keeta and Meituan' },
      santiago: { name: 'Santiago', tag: 'Amdocs' },
      santoDomingo: { name: 'Santo Domingo', tag: 'Amdocs' },
    },
    steps: [
      {
        title: 'São Paulo',
        text: 'Home base. Payroll at CG Contadores, debt renegotiation at Rede Decisão, delivery at Keeta.',
      },
      {
        title: 'China',
        text: 'At Keeta, connecting Brazilian partners to Meituan’s team on the other side of the world, in English.',
      },
      {
        title: 'Chile and the Dominican Republic',
        text: 'At Amdocs, critical telecom carrier systems across the CALA region.',
      },
      {
        title: '3 continents, 2 languages',
        text: 'Almost 18,000 km from end to end, and the same rule at every one: the data arrives whole.',
      },
    ],
    distance: 'Distance from São Paulo',
    compass: ['N', 'S', 'E', 'W'],
    globe: 'Globe with the routes leaving São Paulo',
  },
  results: {
    title: 'What could be measured',
    was: 'was 8%',
    items: [
      {
        id: 'default',
        value: 3.6,
        decimals: 1,
        suffix: '%',
        label: 'default rate',
        note: 'Flexible payment parameterisation on a debt negotiation platform.',
        company: 'Rede Decisão',
      },
      {
        id: 'stability',
        value: 100,
        decimals: 0,
        suffix: '%',
        label: 'connection stability',
        note: 'OpenDelivery REST/SOAP integrations after the move to microservices.',
        company: 'Keeta',
      },
      {
        id: 'onboarding',
        prefix: '−',
        value: 27,
        decimals: 0,
        suffix: '%',
        label: 'technical onboarding time',
        note: 'Standardised data flows and API documentation for partners.',
        company: 'Keeta',
      },
    ],
    companies: { label: 'companies since 2024' },
    current: {
      label: 'Now',
      value: 'Amdocs',
      note: 'Core engineering for the CALA region, on carrier systems in the Dominican Republic and Chile.',
    },
    github: {
      label: 'public repositories on GitHub',
      loading: 'Asking GitHub',
      error: 'See repositories on GitHub',
    },
  },
  work: {
    title: 'Four companies, four domains',
    cols: { company: 'Company', role: 'Role', period: 'Period' },
    now: 'now',
    expand: 'Show details',
    collapse: 'Close',
    open: 'Open',
    roles: {
      amdocs: {
        title: 'Software Engineer',
        summary: 'Telecom. Core engineering for the CALA region, on critical carrier systems in the Dominican Republic and Chile.',
        bullets: [
          'Back-end services and integrations in Java with enterprise-grade design patterns.',
          'Data modelling with Data Vault, so every change is traceable without losing history.',
          'Deployment and orchestration of cloud-native apps on Red Hat OpenShift.',
        ],
      },
      keeta: {
        title: 'Senior API Integration Analyst',
        summary: 'Delivery. Technical Integration Manager for OpenDelivery Brazil during the Keeta (Meituan) launch in the country.',
        bullets: [
          'Connected local partners to the global team, negotiating in English with stakeholders in China.',
          'Standardised data flows and API docs: 27% less technical onboarding time.',
          'Debugged REST/SOAP integrations in C#/.NET on AWS, reaching 100% connection stability.',
        ],
      },
      'rede-decisao': {
        title: 'Software Engineer',
        summary: 'Education and collections. The debt negotiation platform and the system that centralised every unit in the network.',
        bullets: [
          'Flexible payment parameterisation cut the default rate from 8% to 3.6%.',
          'Full cycle in Laravel and Vue.js, with extra care on transaction security.',
          'Python automation and per-subject AI agents for the teaching tools.',
        ],
      },
      'cg-contadores': {
        title: 'Junior Software Engineer',
        summary: 'Accounting. A workforce ERP handling sensitive HR and payroll data.',
        bullets: [
          'Full cycle in Python (Django) and React under strict security standards.',
          'PostgreSQL query tuning to unblock the financial reports.',
          'Automated CI/CD instead of manual deploys, plus mobile interfaces in React Native.',
        ],
      },
    },
  },
  stack: {
    title: 'Toolbox',
    intro: 'Hover a tool to see where it has run in production.',
    usedAt: 'In production at',
    study: 'Side projects and study',
    everywhere: 'At every company',
  },
  education: {
    title: 'Education and languages',
    degree: {
      course: 'Bachelor of Software Engineering',
      school: 'FIAP',
      from: '2023',
      to: '2026',
      status: 'Graduated',
    },
    languages: [
      { name: 'Português', level: 'Native' },
      { name: 'English', level: 'C1', note: 'Negotiated integrations in English with Meituan’s team in China.' },
    ],
    certsTitle: 'Certifications',
    certifications: [
      { name: '.NET Development', issuer: 'FIAP' },
      { name: 'C#: building your first application', issuer: 'FIAP' },
      { name: 'Big Data', issuer: 'FIAP' },
      { name: 'Data Driven Decision', issuer: 'FIAP' },
      { name: 'Data Visualization', issuer: 'FIAP' },
      { name: 'Python', issuer: 'FIAP' },
      { name: 'Generative AI Fundamentals', issuer: 'Universia' },
      { name: 'Python for Data Science', issuer: 'Alura' },
      { name: 'Django: templates and best practices', issuer: 'Alura' },
      { name: 'C Language', issuer: 'Alura' },
    ],
  },
  contact: {
    titleStart: 'Got a',
    titleEnd: 'hard integration?',
    body: 'Tell me about it. I reply in Portuguese or English.',
    cta: 'Get in touch',
    copy: 'Copy',
    copied: 'Copied',
    phone: 'Phone',
  },
  footer: {
    rights: 'Julio Zampieri',
    top: 'Top',
    nav: 'Navigation',
    socials: 'Socials',
    files: 'Files',
    local: 'Now in São Paulo',
  },
}

export const dictionaries: Record<Lang, Dictionary> = { pt, en }
