import { profile } from './profile'

const pt = {
  locale: 'pt-BR',
  meta: {
    title: 'Julio Zampieri — Engenheiro de Software',
    description:
      'Engenheiro de software back-end: C#/.NET, Java, Kafka, microsserviços e integrações que movem dinheiro, pedido e chamada.',
  },
  skip: 'Pular para o conteúdo',
  nav: {
    sections: [
      { id: 'sobre', label: 'Sobre' },
      { id: 'trabalho', label: 'Trabalho' },
      { id: 'sistema', label: 'Sistema' },
      { id: 'stack', label: 'Stack' },
      { id: 'contato', label: 'Contato' },
    ],
    resume: 'Currículo',
    menu: 'Menu',
    close: 'Fechar',
    langLabel: 'EN',
    langAria: 'Ver em inglês',
    home: 'Início',
    reach: 'Fale comigo',
  },
  desktop: {
    label: 'Ícones da área de trabalho',
    julio: 'julio.app',
    work: 'Trabalho',
    system: 'Sistema',
    contact: 'Contato',
    resume: 'Currículo.pdf',
  },
  windows: {
    hero: 'julio.app',
    about: 'Sobre este engenheiro',
    results: 'Resultados',
    work: 'Trabalho',
    system: 'Sistema — fluxo de um pedido',
    stack: 'Painel de controle — Stack',
    education: 'Formação',
    certs: 'Certificações',
  },
  boot: { welcome: 'Bem-vindo', loading: 'Iniciando o portfolio…' },
  menu: { invert: 'Inverter cores', clock: 'Horário de São Paulo' },
  preloader: { label: 'Carregando' },
  hero: {
    eyebrow: 'Engenheiro de Software · São Paulo',
    role: 'Back-end · C#/.NET · Sistemas distribuídos',
    current: 'Hoje na Amdocs, engenharia core para a região CALA.',
    ctaWork: 'Ver trabalho',
    ctaResume: 'Currículo ↓',
    scroll: 'Role',
    location: 'São Paulo, BR',
  },
  about: {
    label: 'Sobre',
    title: 'Julio Zampieri',
    sub: 'Back-end · integrações · sistemas distribuídos',
    trajectory: 'Trajetória',
    years: 'anos',
    months: 'meses',
    lead: 'Comecei arrumando folha de pagamento num ERP contábil. Hoje escrevo integração que atravessa fuso horário, idioma e operadora de telecom.',
    body: 'Trabalho em back-end C#/.NET e Java com microsserviços, Kafka e AWS. Os sistemas que construo movem dinheiro, pedido e chamada. Coisa que ninguém pode perder no meio do caminho.',
    quote: 'Ninguém lembra do código bonito. Todo mundo lembra do dia em que o sistema caiu.',
    quoteNote: 'O que quatro anos me ensinaram',
    facts: [
      { icon: '◆', key: 'Cargo', value: 'Engenheiro de Software · Amdocs' },
      { icon: '◎', key: 'Base', value: 'São Paulo, SP · presencial flexível' },
      { icon: '¶', key: 'Idiomas', value: 'Português nativo · Inglês C1' },
      { icon: '▲', key: 'Formação', value: 'Eng. de Software · FIAP, dez/2026' },
    ],
  },
  numbers: {
    label: 'Resultados',
    title: 'O que deu para medir',
    unit: 'métricas',
    source: 'medido em produção',
    items: [
      {
        from: 8,
        value: 3.6,
        decimals: 1,
        suffix: '%',
        label: 'Inadimplência',
        note: 'De 8% para 3,6% · Plataforma de negociação de dívidas · Rede Decisão',
        max: 8,
        bars: [
          { label: 'Antes', value: 8 },
          { label: 'Depois', value: 3.6 },
        ],
      },
      {
        from: 90,
        value: 99.98,
        decimals: 2,
        suffix: '%',
        label: 'Estabilidade das conexões',
        note: 'Integrações REST/SOAP do OpenDelivery · Keeta',
        max: 100,
        bars: [{ label: 'Uptime', value: 99.98 }],
      },
      {
        from: 0,
        prefix: '−',
        value: 27,
        decimals: 0,
        suffix: '%',
        label: 'Tempo de onboarding técnico',
        note: 'Padronização de APIs e documentação · Keeta',
        max: 100,
        bars: [
          { label: 'Antes', value: 100 },
          { label: 'Depois', value: 73 },
        ],
      },
    ],
  },
  work: {
    label: 'Trabalho',
    title: 'Por onde passei',
    intro: 'De ERP contábil a operadora de telecom. Abra uma pasta para ver o case.',
    view: 'Abrir case',
    items: 'itens',
    columns: { name: 'Nome', role: 'Cargo', period: 'Período' },
    roles: {
      amdocs: {
        title: 'Engenheiro de Software Pleno',
        period: '05/2026 — hoje',
        summary:
          'Engenharia core para a região CALA, sustentando sistemas críticos de operadoras na República Dominicana e no Chile.',
      },
      keeta: {
        title: 'Analista Sênior de Integração de APIs',
        period: '12/2025 — 05/2026',
        summary:
          'Technical Integration Manager do OpenDelivery Brasil durante o lançamento da Keeta (Meituan) no país.',
      },
      'rede-decisao': {
        title: 'Engenheiro de Software Pleno',
        period: '04/2025 — 12/2025',
        summary:
          'Plataforma de negociação de dívidas e o sistema que centralizou a operação de todas as unidades da rede.',
      },
      'cg-contadores': {
        title: 'Engenheiro de Software Júnior',
        period: '04/2024 — 04/2025',
        summary:
          'ERP financeiro de gestão de colaboradores, lidando com dados sensíveis de RH e folha de pagamento.',
      },
    },
  },
  system: {
    label: 'Como eu penso',
    title: 'Um pedido atravessando o sistema',
    intro: 'Um fluxo típico das integrações que construo. Role e acompanhe cada decisão.',
    caption: 'Fluxo ilustrativo, inspirado em integrações de delivery (OpenDelivery).',
    nodes: {
      partner: 'Parceiro',
      gateway: 'API Gateway',
      order: 'order-svc',
      postgres: 'PostgreSQL',
      kafka: 'Kafka',
      billing: 'billing-svc',
      notify: 'notify-svc',
    },
    steps: [
      {
        title: 'Contrato antes do código',
        text: 'O parceiro fala com um gateway por um contrato REST padronizado. Documentação versionada é o que faz o onboarding encurtar.',
      },
      {
        title: 'Escrita transacional',
        text: 'O order-svc grava o pedido no PostgreSQL dentro de uma transação. Se não está no banco, não aconteceu.',
      },
      {
        title: 'Desacoplar com eventos',
        text: 'O pedido vira um evento no Kafka. Quem produz não precisa saber quem consome, e um serviço lento não derruba os outros.',
      },
      {
        title: 'Consumidores idempotentes',
        text: 'Billing e notificações consomem no próprio ritmo. Mensagem repetida não cobra duas vezes.',
      },
    ],
  },
  stack: {
    label: 'Stack',
    title: 'O que eu uso todo dia',
    groups: [
      {
        title: 'Back-end',
        note: 'Clean Architecture, SOLID e design patterns em APIs REST/SOAP para integração B2B.',
        items: ['C# / .NET Core', 'Java', 'Node.js', 'NestJS', 'Laravel', 'Django'],
      },
      {
        title: 'Sistemas distribuídos',
        note: 'Serviços desacoplados e integração assíncrona de alta disponibilidade entre domínios.',
        items: ['Apache Kafka', 'Microsserviços', 'REST', 'SOAP', 'OpenDelivery'],
      },
      {
        title: 'Cloud e DevOps',
        note: 'Ambientes escaláveis, orquestração de containers e entrega contínua.',
        items: ['AWS', 'Docker', 'Red Hat OpenShift', 'CI/CD', 'Git'],
      },
      {
        title: 'Dados',
        note: 'Modelagem e otimização de query em ambiente transacional de alto volume.',
        items: ['PostgreSQL', 'SQL Server', 'MySQL', 'Data Vault'],
      },
      {
        title: 'Front-end',
        note: 'Interface reativa ligada aos back-ends que eu mesmo escrevo.',
        items: ['React', 'Vue.js', 'TypeScript', 'React Native', 'Tailwind'],
      },
      {
        title: 'Automação e IA',
        note: 'Fluxo de automação e agentes para regra de negócio repetitiva.',
        items: ['Python', 'n8n', 'Flask', 'Agentes de IA'],
      },
    ],
  },
  education: {
    label: 'Formação',
    title: 'Ainda estudando',
    degree: {
      course: 'Bacharelado em Engenharia de Software',
      school: 'FIAP',
      start: '2023-02-01',
      end: '2026-12-15',
      period: '2023 — 2026',
      note: 'Formo em dezembro de 2026',
      progress: 'concluído',
    },
    certificationsTitle: 'Certificações',
    certifications: [
      { name: 'Desenvolvimento .NET', issuer: 'FIAP' },
      { name: 'C#: criando sua primeira aplicação', issuer: 'FIAP' },
      { name: 'Big Data', issuer: 'FIAP' },
      { name: 'Data Driven Decision', issuer: 'FIAP' },
      { name: 'Data Visualization', issuer: 'FIAP' },
      { name: 'Python', issuer: 'FIAP' },
      { name: 'Fundamentos de IA Generativa', issuer: 'Bootcamp Universia' },
      { name: 'Python para Data Science', issuer: 'Alura' },
      { name: 'Django: templates e boas práticas', issuer: 'Alura' },
      { name: 'Linguagem C', issuer: 'Alura' },
    ],
  },
  contact: {
    label: 'Contato',
    title: 'Vamos conversar?',
    body: 'Aberto a conversa sobre back-end, integração e sistemas distribuídos.',
    emailLabel: 'Escreva para',
    copy: 'Copiar e-mail',
    copied: 'Copiado!',
    clock: 'São Paulo',
    links: [
      { label: 'GitHub', href: profile.github, external: true },
      { label: 'LinkedIn', href: profile.linkedin, external: true },
      { label: 'Currículo em PDF', href: profile.resume, download: true },
    ],
  },
  footer: {
    rights: 'Todos os direitos reservados.',
    built: 'Feito pixel por pixel em São Paulo',
    backToTop: 'Voltar ao topo',
  },
  case: {
    label: 'case',
    back: 'Todos os cases',
    role: 'Cargo',
    period: 'Período',
    stack: 'Stack',
    context: 'Contexto',
    did: 'O que eu fiz',
    result: 'Resultado',
    learned: 'O que ficou',
    next: 'Próximo case',
  },
  cases: {
    amdocs: {
      context:
        'A Amdocs desenvolve software de billing e operação para operadoras de telecom no mundo todo. Entrei no time de engenharia core da região CALA, que sustenta sistemas críticos de operadoras na República Dominicana e no Chile. Aqui, indisponibilidade não é bug: é cliente sem linha.',
      contributions: [
        {
          title: 'Serviços e integrações em Java',
          text: 'Desenvolvo serviços de back-end e integrações em Java com design patterns de nível enterprise, pensados para conviver com anos de legado sem quebrar contrato.',
        },
        {
          title: 'Rastreabilidade com Data Vault',
          text: 'Modelagem de dados com Data Vault para garantir rastreabilidade e consistência histórica: cada mudança fica auditável.',
        },
        {
          title: 'Cloud-native no OpenShift',
          text: 'Deploy e orquestração de aplicações em Red Hat OpenShift, dentro do ciclo Scrum do time.',
        },
      ],
      results: [
        {
          value: 2,
          decimals: 0,
          suffix: '',
          label: 'Países com operação sustentada',
          note: 'República Dominicana e Chile',
        },
      ],
      learned:
        'Em sistema de operadora, o código mais importante é o que garante que nada se perde entre uma versão e outra. Rastreabilidade não é burocracia, é o que deixa todo mundo dormir.',
    },
    keeta: {
      context:
        'A Keeta, marca internacional da Meituan, lançou operação no Brasil e precisava conectar o ecossistema local de delivery pelo padrão OpenDelivery. Atuei como Technical Integration Manager: a ponte entre parceiros brasileiros e o time global de engenharia.',
      contributions: [
        {
          title: 'Ponte entre Brasil e China',
          text: 'Liguei parceiros locais ao time global, negociando requisitos técnicos em inglês com stakeholders na China.',
        },
        {
          title: 'APIs padronizadas',
          text: 'Padronizei fluxos de dados e a documentação das APIs de integração. O onboarding técnico de novos parceiros caiu 27%.',
        },
        {
          title: 'Estabilidade em produção',
          text: 'Debugging de integrações REST/SOAP em C#/.NET sobre AWS, levando as conexões a 99,98% de estabilidade.',
        },
      ],
      results: [
        { from: 90, value: 99.98, decimals: 2, suffix: '%', label: 'Estabilidade das conexões', note: 'Integrações REST/SOAP' },
        { from: 0, prefix: '−', value: 27, decimals: 0, suffix: '%', label: 'Tempo de onboarding técnico', note: 'Padronização de APIs' },
      ],
      learned:
        'Integração é pouco código e muito acordo. Um contrato de API bem documentado economiza mais tempo do que qualquer otimização.',
    },
    'rede-decisao': {
      context:
        'Uma rede de ensino com várias unidades precisava de duas coisas: recuperar receita com uma plataforma de negociação de dívidas e centralizar a operação de todas as unidades num sistema só.',
      contributions: [
        {
          title: 'Negociação de dívidas',
          text: 'Construí a parametrização flexível de pagamento da plataforma, que derrubou a inadimplência de 8% para 3,6%.',
        },
        {
          title: 'Ciclo completo com segurança',
          text: 'Laravel e Vue.js de ponta a ponta, com cuidado extra na segurança das transações.',
        },
        {
          title: 'Automação e IA',
          text: 'Automações em Python e agentes de IA por disciplina para as ferramentas pedagógicas.',
        },
      ],
      results: [
        { from: 8, value: 3.6, decimals: 1, suffix: '%', label: 'Inadimplência', note: 'Antes: 8%' },
      ],
      learned:
        'Regra de negócio flexível vale mais que tela bonita. Quando o sistema se adapta à realidade de quem negocia, o número muda.',
    },
    'cg-contadores': {
      context:
        'Um ERP financeiro de gestão de colaboradores, com RH, folha de pagamento e dados sensíveis de clientes. Foi onde comecei, e onde aprendi que dado sensível muda a forma de escrever código.',
      contributions: [
        {
          title: 'Python e React',
          text: 'Ciclo completo em Django e React sob padrão estrito de segurança, porque folha de pagamento não admite vazamento.',
        },
        {
          title: 'Queries que destravam',
          text: 'Otimização de queries em PostgreSQL para destravar os relatórios financeiros.',
        },
        {
          title: 'Fim do deploy manual',
          text: 'CI/CD automatizado no lugar do deploy manual, além de interfaces mobile em React Native.',
        },
      ],
      results: [],
      learned: 'Segurança não é etapa final, é premissa. Aprendi isso cedo, e com dado de verdade.',
    },
  },
  notFound: {
    title: 'Desculpe, ocorreu um erro de sistema.',
    body: 'Essa rota não existe, ou o evento se perdeu no caminho. Acontece nas melhores filas.',
    code: 'ID = 404',
    cta: 'Reiniciar',
  },
}

export default pt
