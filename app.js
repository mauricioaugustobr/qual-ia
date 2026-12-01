// QUALIA — quiz que recomenda uma IA e um plano. Roda 100% no navegador.

const AIS = {
  chatgpt: {
    name: 'ChatGPT',
    why: 'É o mais versátil: conversa, escreve, gera imagens, fala por voz e se vira bem em quase tudo. Ótimo pra quem quer uma IA só pra muita coisa.',
    plans: ['Gratuito', 'Plus', 'Pro'],
    link: 'https://chatgpt.com/pricing',
  },
  claude: {
    name: 'Claude',
    why: 'Brilha em textos longos, escrita com tom natural, análise de documentos e programação. Ótimo pra quem escreve, estuda ou desenvolve.',
    plans: ['Gratuito', 'Pro', 'Max'],
    link: 'https://claude.com/pricing',
  },
  gemini: {
    name: 'Gemini',
    why: 'Integra com Gmail, Docs, Drive e Android. Se seu dia já gira em torno do Google, ele trabalha onde você já está.',
    plans: ['Gratuito', 'Google AI Pro', 'Google AI Ultra'],
    link: 'https://gemini.google/subscriptions/',
  },
  copilot: {
    name: 'Microsoft Copilot',
    why: 'Funciona dentro do Word, Excel, PowerPoint e Outlook. Ideal pra quem vive no pacote Office e no Windows.',
    plans: ['Gratuito', 'Microsoft 365 Personal ou Família', 'Microsoft 365 Premium'],
    link: 'https://www.microsoft.com/microsoft-365/copilot',
  },
  perplexity: {
    name: 'Perplexity',
    why: 'Busca na internet e responde com as fontes. Perfeito pra pesquisar, checar informação e acompanhar notícias.',
    plans: ['Gratuito', 'Pro', 'Max'],
    link: 'https://www.perplexity.ai/pro',
  },
};

// Cada opção soma pontos às IAs e, quando faz sentido, à intensidade de uso (int).
const QUESTIONS = [
  {
    q: 'Com que frequência você usaria uma IA?',
    options: [
      { t: 'De vez em quando, pra tirar uma dúvida', s: { int: 0 } },
      { t: 'Algumas vezes por semana', s: { int: 1 } },
      { t: 'Todo dia, várias vezes', s: { int: 2 } },
      { t: 'O dia inteiro, é ferramenta de trabalho', s: { int: 3 } },
    ],
  },
  {
    q: 'O que você mais faria com ela?',
    options: [
      { t: 'Escrever textos, legendas, e-mails', s: { claude: 3, chatgpt: 2 } },
      { t: 'Pesquisar e me informar', s: { perplexity: 3, gemini: 1 } },
      { t: 'Programar ou automatizar coisas', s: { claude: 3, chatgpt: 1 } },
      { t: 'Um pouco de tudo', s: { chatgpt: 3, gemini: 1 } },
    ],
  },
  {
    q: 'Onde ficam seus arquivos e e-mails?',
    options: [
      { t: 'Google (Gmail, Drive, Docs)', s: { gemini: 3 } },
      { t: 'Microsoft (Outlook, OneDrive, Office)', s: { copilot: 3 } },
      { t: 'Um pouco em cada', s: { chatgpt: 1, claude: 1 } },
      { t: 'Não uso muito nada disso', s: { chatgpt: 1, perplexity: 1 } },
    ],
  },
  {
    q: 'Você precisa de respostas com fontes e links?',
    options: [
      { t: 'Sempre, preciso checar tudo', s: { perplexity: 3 } },
      { t: 'Às vezes ajuda', s: { perplexity: 1, gemini: 1, chatgpt: 1 } },
      { t: 'Não, quero só a resposta', s: { chatgpt: 1, claude: 1 } },
    ],
  },
  {
    q: 'Vai trabalhar com documentos grandes (PDFs, contratos, apostilas)?',
    options: [
      { t: 'Sim, com frequência', s: { claude: 3, gemini: 2, int: 1 } },
      { t: 'De vez em quando', s: { claude: 1, gemini: 1, chatgpt: 1 } },
      { t: 'Quase nunca', s: { perplexity: 1, chatgpt: 1 } },
    ],
  },
  {
    q: 'E imagens: criar, editar ou analisar fotos?',
    options: [
      { t: 'Criar imagens é essencial pra mim', s: { chatgpt: 3, gemini: 2, int: 1 } },
      { t: 'Só analisar prints e fotos', s: { chatgpt: 1, claude: 1, gemini: 1 } },
      { t: 'Não preciso', s: { claude: 1, perplexity: 1 } },
    ],
  },
  {
    q: 'Quer conversar com a IA por voz, tipo assistente?',
    options: [
      { t: 'Sim, uso muito o celular', s: { chatgpt: 2, gemini: 2 } },
      { t: 'Talvez, mas não é prioridade', s: { chatgpt: 1, gemini: 1 } },
      { t: 'Prefiro digitar', s: { claude: 1, perplexity: 1 } },
    ],
  },
  {
    q: 'Planilhas e apresentações fazem parte da sua rotina?',
    options: [
      { t: 'Muito, Excel e PowerPoint', s: { copilot: 3 } },
      { t: 'Sim, no Google Planilhas e Apresentações', s: { gemini: 3 } },
      { t: 'Pouco', s: { chatgpt: 1, claude: 1 } },
    ],
  },
  {
    q: 'O que importa mais na escrita da IA?',
    options: [
      { t: 'Soar natural, com o meu tom', s: { claude: 3 } },
      { t: 'Ser rápida e direta', s: { chatgpt: 2, perplexity: 1 } },
      { t: 'Estar atualizada com o que rola hoje', s: { perplexity: 2, gemini: 1 } },
    ],
  },
  {
    q: 'Quanto você topa pagar por mês?',
    options: [
      { t: 'Nada, quero o gratuito', s: { budget: 0 } },
      { t: 'O preço de uma assinatura de streaming', s: { budget: 1 } },
      { t: 'O que for preciso, se der retorno', s: { budget: 2 } },
    ],
  },
];

const $ = (id) => document.getElementById(id);
let current = 0;
let answers = [];

function show(id) {
  for (const s of ['intro', 'quiz', 'result']) $(s).hidden = s !== id;
}

function renderQuestion() {
  const item = QUESTIONS[current];
  $('step').textContent = `Pergunta ${current + 1} de ${QUESTIONS.length}`;
  $('bar').style.width = `${(current / QUESTIONS.length) * 100}%`;
  $('question').textContent = item.q;
  $('back').hidden = current === 0;
  const box = $('options');
  box.innerHTML = '';
  item.options.forEach((opt, i) => {
    const b = document.createElement('button');
    b.className = 'option' + (answers[current] === i ? ' selected' : '');
    b.setAttribute('role', 'listitem');
    b.textContent = opt.t;
    b.addEventListener('click', () => choose(i));
    box.appendChild(b);
  });
  box.firstChild.focus();
}

function choose(i) {
  answers[current] = i;
  if (current < QUESTIONS.length - 1) {
    current++;
    renderQuestion();
  } else {
    renderResult();
  }
}

function score() {
  const totals = Object.fromEntries(Object.keys(AIS).map((k) => [k, 0]));
  let int = 0;
  let budget = 0;
  answers.forEach((a, qi) => {
    const s = QUESTIONS[qi].options[a].s;
    for (const [k, v] of Object.entries(s)) {
      if (k === 'int') int += v;
      else if (k === 'budget') budget = v;
      else totals[k] += v;
    }
  });
  const ranking = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  // Intensidade 0–5 vira nível de uso; o orçamento limita o plano sugerido.
  // Quem usa "o dia inteiro" (3) já entra no nível mais alto.
  const usage = int <= 1 ? 0 : int === 2 ? 1 : 2;
  const tier = Math.min(usage, budget);
  return { ranking, tier, usage, budget };
}

function planReason(tier, usage, budget) {
  if (tier === 0 && usage === 0) return 'Pelo seu uso, o gratuito dá conta. Assine só se começar a bater no limite de mensagens.';
  if (tier === 0) return 'Você usaria bastante, mas quer gastar zero: comece no gratuito e, se o limite atrapalhar, o plano intermediário é o próximo passo.';
  if (tier === 1 && usage === 2 && budget === 1) return 'Seu uso pede o plano mais alto, mas o intermediário cabe no orçamento e já tira a maior parte dos limites.';
  if (tier === 1) return 'O plano intermediário libera mais mensagens, modelos melhores e recursos extras pelo preço de um streaming.';
  return 'Você usa a IA como ferramenta de trabalho o dia todo: o plano mais alto evita travar no limite na hora errada.';
}

function renderResult() {
  const { ranking, tier, usage, budget } = score();
  const top = AIS[ranking[0][0]];
  $('bar').style.width = '100%';
  $('r-name').textContent = top.name;
  $('r-why').textContent = top.why;
  $('r-plan').textContent = top.plans[tier];
  $('r-plan-why').textContent = planReason(tier, usage, budget);
  $('r-link').href = top.link;
  const others = $('r-others');
  others.innerHTML = '';
  ranking.slice(1, 3).forEach(([k]) => {
    const li = document.createElement('li');
    const strong = document.createElement('strong');
    strong.textContent = AIS[k].name;
    li.append(strong, ` — ${AIS[k].why}`);
    others.appendChild(li);
  });
  show('result');
  $('r-name').focus?.();
}

$('start').addEventListener('click', () => {
  current = 0;
  answers = [];
  show('quiz');
  renderQuestion();
});
$('back').addEventListener('click', () => {
  if (current > 0) {
    current--;
    renderQuestion();
  }
});
$('restart').addEventListener('click', () => show('intro'));
