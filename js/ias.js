// Outras IAs: onde abrir a conversa (copiar e colar) e quais aceitam o conector do Nutri (MCP).
// conector: passo a passo para colar o endereço do conector; null = essa IA ainda não aceita conector.
export const IAS = [
  { id: 'claude', nome: 'Claude', url: 'https://claude.ai/new', gratis: true,
    conector: [
      'No Claude (site ou app), abra Configurações → Conectores.',
      'Toque em "+ Adicionar" → "Adicionar conector personalizado".',
      'Nome: Nutri. Cole o endereço do conector e escolha "Sem login" (No sign-in).',
      'Numa conversa, ligue o conector Nutri no botão de ferramentas e diga "oi, nutri".',
    ],
    nota: 'Funciona no plano grátis (1 conector personalizado) e no celular depois de adicionado.' },
  { id: 'chatgpt', nome: 'ChatGPT', url: 'https://chatgpt.com/', gratis: true,
    conector: [
      'Pelo computador, no site chatgpt.com: Configurações → Apps e conectores → Configurações avançadas → ligue o Modo desenvolvedor.',
      'Volte em Apps e conectores e toque em "Criar".',
      'Nome: Nutri. Cole o endereço do conector e escolha "Sem autenticação".',
      'Numa conversa, toque em + → Modo desenvolvedor → ligue o Nutri.',
    ],
    nota: 'O conector só aparece nos planos pagos (Plus ou Pro). No grátis, use o copiar e colar.' },
  { id: 'lechat', nome: 'Le Chat (Mistral)', url: 'https://chat.mistral.ai/chat', gratis: true,
    conector: [
      'No Le Chat, abra o menu lateral → Inteligência → Conectores.',
      'Toque em "+ Adicionar conector" → aba "Conector MCP personalizado".',
      'Nome: Nutri. Cole o endereço do conector e toque em Conectar.',
      'Numa conversa, ligue o Nutri nas ferramentas.',
    ],
    nota: 'Funciona no plano grátis.' },
  { id: 'gemini', nome: 'Gemini', url: 'https://gemini.google.com/app', gratis: true, conector: null },
  { id: 'copilot', nome: 'Copilot', url: 'https://copilot.microsoft.com/', gratis: true, conector: null },
  { id: 'deepseek', nome: 'DeepSeek', url: 'https://chat.deepseek.com/', gratis: true, conector: null },
  { id: 'perplexity', nome: 'Perplexity', url: 'https://www.perplexity.ai/', gratis: true, conector: null },
  { id: 'grok', nome: 'Grok', url: 'https://grok.com/', gratis: true, conector: null },
];

export const ia = (id) => IAS.find((x) => x.id === id) || IAS[0];
export const comConector = () => IAS.filter((x) => x.conector);
