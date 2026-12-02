export const profile = {
  firstName: 'Julio',
  lastName: 'Zampieri',
  fullName: 'Julio Zampieri',
  email: 'contact.zampieri@gmail.com',
  phone: '+55 (11) 99129-2785',
  phoneHref: 'tel:+5511991292785',
  github: 'https://github.com/jzampieri',
  linkedin: 'https://www.linkedin.com/in/julio-cesar-zampieri',
  resume: '/curriculum.zampieri.pdf',
  timeZone: 'America/Sao_Paulo',
}

/** Language-independent data per company. `pattern` is the 1-bit fill used for the company in charts. */
export const companies = [
  {
    slug: 'amdocs',
    name: 'Amdocs',
    logo: '/logos/amdocs.webp',
    start: '2026-05',
    end: null,
    pattern: 'ink',
    stack: ['Java', 'Data Vault', 'OpenShift', 'Scrum'],
  },
  {
    slug: 'keeta',
    name: 'Keeta Delivery Brasil',
    logo: '/logos/keeta.webp',
    start: '2025-12',
    end: '2026-05',
    pattern: 'd50',
    stack: ['C# / .NET', 'AWS', 'REST', 'SOAP', 'OpenDelivery'],
  },
  {
    slug: 'rede-decisao',
    name: 'Rede Decisão',
    logo: '/logos/rede-decisao.webp',
    start: '2025-04',
    end: '2025-12',
    pattern: 'd25',
    stack: ['Laravel', 'Vue.js', 'Docker', 'AWS', 'Python', 'MySQL'],
  },
  {
    slug: 'cg-contadores',
    name: 'CG Contadores',
    logo: '/logos/cg-contadores.webp',
    start: '2024-04',
    end: '2025-04',
    pattern: 'd6',
    stack: ['Python', 'Django', 'React', 'PostgreSQL', 'CI/CD', 'C# / .NET'],
  },
]

export const getCompany = (slug) => companies.find((c) => c.slug === slug)

/** Months between start and end (or now). */
export function monthsAt(company, now = new Date()) {
  const [sy, sm] = company.start.split('-').map(Number)
  const [ey, em] = company.end ? company.end.split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1]
  return Math.max(1, (ey - sy) * 12 + (em - sm))
}

/** System scene diagram layout (viewBox 0 0 880 520). Labels live in the dictionaries. */
export const systemDiagram = {
  nodes: [
    { id: 'partner', sub: 'B2B', x: 80, y: 250, step: 0 },
    { id: 'gateway', sub: 'REST · v1', x: 250, y: 250, step: 0 },
    { id: 'order', sub: 'C# / .NET', x: 420, y: 250, step: 0 },
    { id: 'postgres', sub: 'tx', x: 420, y: 430, step: 1 },
    { id: 'kafka', sub: 'order.created', x: 590, y: 250, step: 2 },
    { id: 'billing', sub: 'idempotent', x: 790, y: 140, step: 3 },
    { id: 'notify', sub: 'push · e-mail', x: 790, y: 360, step: 3 },
  ],
  edges: [
    { id: 'e1', d: 'M142 250 L188 250', step: 0, label: 'REST', lx: 165, ly: 238 },
    { id: 'e2', d: 'M312 250 L358 250', step: 0, label: 'JSON', lx: 335, ly: 238 },
    { id: 'e3', d: 'M420 276 L420 404', step: 1, label: 'INSERT', lx: 432, ly: 344, anchor: 'start' },
    { id: 'e4', d: 'M482 250 L528 250', step: 2, label: 'publish', lx: 505, ly: 238 },
    { id: 'e5', d: 'M652 250 C 700 250, 690 140, 728 140', step: 3, label: 'consume', lx: 676, ly: 192, anchor: 'end' },
    { id: 'e6', d: 'M652 250 C 700 250, 690 360, 728 360', step: 3, label: 'consume', lx: 676, ly: 318, anchor: 'end' },
  ],
}
