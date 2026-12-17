// Termos de uso e privacidade: aparecem na primeira abertura e a pessoa toca em "Concordo".
// COMO MUDAR: edite o texto em TERMOS_HTML (lá embaixo) direto no GitHub e troque TERMOS_VERSAO
// pela data do dia (aaaa-mm-dd). Com a versão nova, todo mundo vê os termos de novo e aceita.
// O aceite fica no aparelho (nutri:termos) e no estado (state.termos), que vai junto na sincronização.
export const TERMOS_VERSAO = '2026-12-17';
const KEY = 'nutri:termos';

export function termosAceitos() {
  try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; }
}
export const termosOk = () => termosAceitos()?.versao === TERMOS_VERSAO;
export function aceitarTermos() {
  const r = { versao: TERMOS_VERSAO, aceitoEm: new Date().toISOString() };
  localStorage.setItem(KEY, JSON.stringify(r));
  return r;
}

export const TERMOS_HTML = `
<h3>1. Para que serve</h3>
<p>O Nutri de Bolso é um app de uso pessoal para organizar alimentação, água, treinos e evolução do corpo.</p>
<h3>2. Não substitui médico nem nutricionista</h3>
<p>O Nutri de Bolso é uma <b>ferramenta educativa e de organização</b>. Ele não é nutricionista nem médico, não faz consulta, não avalia seu estado de saúde e não prescreve dieta, remédio ou suplemento.</p>
<p>Metas, cardápios, receitas e as conversas com o nutri na IA são estimativas educativas. Eles <b>não substituem consulta com médico ou nutricionista</b>. Se você está grávida ou amamentando, tem alguma doença, usa remédios (inclusive canetas para emagrecer), já teve transtorno alimentar ou tem menos de 18 anos, procure acompanhamento profissional antes de seguir o plano. Diante de mal-estar ou sintomas, procure atendimento.</p>
<h3>3. Exames de sangue</h3>
<p>Se você mandar ou digitar um exame, o app só compara cada resultado com a faixa de referência e escolhe mais vezes, no cardápio, alimentos ligados ao nutriente que está baixo ou alto. <b>Ele não dá diagnóstico e não indica remédio, suplemento nem dose.</b> Todo resultado fora da faixa deve ser levado ao seu médico ou nutricionista. O exame fica <b>só neste aparelho</b>: não vai para o servidor nem para a sincronização. Se você mandar o exame para o nutri numa IA, ele fica na conversa dessa IA, e o app recebe só o nutriente a priorizar (por exemplo, "ferro"), sem os valores.</p>
<h3>4. Seus dados ficam no seu celular</h3>
<p>Tudo o que você registra fica guardado <b>neste aparelho</b>. Se você apagar o app ou os dados do navegador sem ter uma cópia, eles somem.</p>
<p><b>Login (opcional):</b> se você criar um login com e-mail e senha, o app tranca uma cópia dos seus dados <b>aqui no celular</b>, com uma chave que só abre com a sua senha ou com o seu código de recuperação, e manda essa cópia trancada para o servidor do app. O servidor guarda só o seu e-mail e o arquivo embaralhado: <b>ninguém</b>, nem quem cuida do servidor, consegue ler. O e-mail serve só para entrar e para o link de "esqueci a senha" (enviado pelo serviço Brevo). Se você esquecer a senha e perder o código de recuperação e o celular ao mesmo tempo, a cópia não tem como ser aberta. Contas sem uso por 1 ano são apagadas, e você pode apagar a sua quando quiser em 👤 → Backup e app.</p>
<p>Também dá para baixar um arquivo de backup em 👤 → Backup e app, sem login.</p>
<h3>5. Se você conectar a uma IA</h3>
<p>Só se você quiser, o app pode ser conectado a um servidor para o nutri conversar com você no Claude, ChatGPT ou Le Chat. Ao tocar em "Conectar meu nutri à IA", vai para o servidor do Nutri de Bolso <b>só um resumo</b>: o necessário para a IA conversar com o app e mudar o seu plano (perfil básico, peso e % de gordura, pesos das últimas 4 semanas, cardápio e o que comeu e treinou nos últimos 7 dias). Esse resumo fica <b>trancado</b>: só abre com a senha do seu app ou com o endereço do seu conector, e quem cuida do servidor vê apenas o seu nome. Fotos, medidas, exames, ciclo menstrual e remédios ficam no celular. A conversa acontece na IA que você escolher, sob as regras de privacidade dela.</p>
<h3>6. Seus direitos (LGPD)</h3>
<p>O app segue os princípios da Lei Geral de Proteção de Dados (Lei 13.709/2018): usar os dados só para essa finalidade, guardar o mínimo necessário, ser transparente e deixar você no controle. Você pode ver, corrigir, exportar ou apagar seus dados a qualquer momento no app. Os dados no servidor do Nutri de Bolso podem ser apagados por você em 👤 → Conexões e somem sozinhos depois de 90 dias sem uso.</p>
<h3>7. Mudanças</h3>
<p>Se estes termos mudarem, o app mostra de novo para você ler e concordar.</p>`;
