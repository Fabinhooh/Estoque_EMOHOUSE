Aqui está o Dossiê Técnico e Funcional Definitivo do projeto Estoque EMOHOUSE.

Guarde este documento com extremo cuidado (salve como Dossie_EMOHOUSE.txt ou .md). Quando você for continuar o desenvolvimento com qualquer outra IA, você deve colar este texto no início da conversa e dizer: "Leia atentamente esta documentação de arquitetura e regras de negócio do meu aplicativo antes de propor qualquer alteração no código."

Isso garantirá que a IA compreenda o ecossistema complexo que criamos e não quebre nada que já está funcionando perfeitamente.

───

📖 DOSSIÊ TÉCNICO E ARQUITETURAL: ESTOQUE EMOHOUSE
Versão: 2.0 (Estável - Off-Cloud / JSON Based)
Tipo de Aplicação: WebApp SPA (Single Page Application) em Arquivo Único.
Objetivo: Gerenciamento doméstico avançado de inventário, auditoria de consumo e automação de lista de compras.

───

1. REGRAS INEGOCIÁVEIS DO PROJETO (Diretrizes Estritas para a IA)
Qualquer IA que for manipular este código DEVE obedecer às seguintes regras sob pena de quebrar a aplicação:

1. Single-File Architecture: O sistema inteiro (HTML, CSS customizado e JavaScript) DEVE obrigatoriamente existir em um único arquivo index.html. Não é permitido modularizar em múltiplos arquivos.
2. Zero Backend (Serverless): O sistema não possui e não deve possuir backend (Node, PHP, Python) ou banco de dados em nuvem (Firebase, SQL). Tudo roda no lado do cliente (Client-side).
3. Framework CSS: O layout utiliza Tailwind CSS via CDN. Nenhuma outra biblioteca de estilos (Bootstrap, Materialize) é permitida.
4. Manipulação de Modais (Crucial): A exibição de modais (telas sobrepostas) é controlada pela troca das classes Tailwind hidden para flex. NUNCA utilize style.display = 'block' ou style.display = 'none', pois isso destrói o alinhamento centralizado do flexbox do Tailwind. As animações de entrada usam a classe customizada .animate-fade.
5. Integrações Externas Omitidas: A integração com a API do GitHub foi REMOVIDA E BANIDA do projeto. O método de sincronização atual é inteiramente baseado na exportação/importação manual de arquivos JSON.

───

2. GERENCIAMENTO DE ESTADO E BANCO DE DADOS (appData)
O coração da aplicação é a variável global appData. Ela é persistida no localStorage sob a chave inv_data e é a exata estrutura exportada no arquivo JSON de backup.

Schema do Objeto appData:
• items (Array de Objetos): Onde ficam os produtos. 
◦ Atributos:id, name, qty (aceita string, ex: "?", "X" ou números "5.5"), alertRed (limiar numérico crítico), alertOrange (limiar de atenção), unit (unidade de medida), cat (categoria), subcat, tags (array de strings), e campos extras opcionais: expiry, establishment, price.
• categories (Array de Objetos): Formato { name: "Nome", subcats: ["Sub1", "Sub2"] }.
• tags (Array de Strings): Filtros dinâmicos criados pelo usuário.
• compendium (Array de Strings): Dicionário que salva todos os nomes já digitados para sugerir no autocomplete (tag <datalist>).
• logs (Array de Objetos): Histórico (Auditoria). Grava data, usuário, ação e detalhes da alteração comparando o "antes" e "depois" das edições. Limitado a 100 registros.
• settings (Objeto): Guarda as preferências da interface. 
◦ Controle de UI:showExpiry, showEstablishment, showPrice, enableQuickFilters, enableCatFilters.
◦ Memória de Tabela:colOrder salva a ordem exata em que o usuário organizou as colunas via Drag & Drop.
• lastUpdated (String ISO): Carimbo de tempo exato do último salvamento.

───

3. FUNCIONALIDADES CORE E COMO ESTÃO IMPLEMENTADAS

A. Pseudo-Login e Captura de Usuário
• Lógica: A tela #loginScreen usa um <form> nativo com onsubmit="event.preventDefault(); login(); return false;". Isso garante que apertar "Enter" em computadores ou no teclado virtual de smartphones acione a entrada perfeitamente sem recarregar a página (bug comum do HTML5).
• O nome é salvo em localStorage.getItem("inv_user") e anexado a cada novo log.

B. Modo Somente Visualização (Read-Only)
• Acionado pelo botão de "Olho" no header.
• Oculta todas as opções de criação, exclusão, área administrativa e remove a coluna "Ações" da tabela adicionando a classe hidden em elementos com a classe .admin-only. Ideal para não correr risco de esbarrar e deletar dados.

C. Cores de Status e Alertas de Quantidade Inteligente (Semáforo)
• Se qty for um texto puro, vazio ou interrogação (não convertível para Float), a cor da célula fica cinza (status neutro).
• Se convertível para Float, a função getItemStatus() compara com os alertas definidos individualmente dentro de cada item (alertRed e alertOrange).
• 🔴 Crítico: Abaixo do limiar vermelho.
• 🟠 Atenção: Abaixo do limiar laranja.
• 🟢 Normal: Acima dos limiares.

D. Tabela Interativa (Drag & Drop)
• Utiliza a API nativa de Drag & Drop do HTML5 (draggable="true", ondragstart, ondrop).
• Ao soltar uma coluna, o array appData.settings.colOrder é reordenado e a tabela é re-renderizada do zero. A ordem fica salva no banco de dados.

E. Sistema de Filtros (Pílulas)
• Divididos em duas instâncias isoladas: Main UI (Tabela) e Shopping List (Lista de Compras).
• Botões permitem filtrar múltiplas Categorias, Subcategorias, Tags e até Status de Cor (Vermelho, Laranja, Verde) cumulativamente.
• A barra de filtro pode ser ocultada nas Configurações.

F. Inteligência de Edição em Cascata (Lápis de Edição)
• Funcionalidade Crítica: Nos modais de gerenciar Categoria, Subcategoria, Dicionário e Tags, há um botão de Lápis. Ao renomear (ex: "Açougue" para "Carnes"), um script varre todo o appData.items e atualiza a propriedade de cada produto correspondente, garantindo que nenhum item fique "órfão".

───

4. MODULAÇÃO DOS MENUS DE EXPORTAÇÃO E IMPORTAÇÃO
Há três fluxos completamente separados para não confundir o usuário. A IA deve manter essa separação:

1. Importar / Exportar (A Base de Dados Oficial - JSON)
• Objetivo: Sincronizar o Fábio e a Bruna.
• O fluxo exige um botão proeminente de Salvar Agora na tela inicial. Ao clicar, o sistema salva localmente, carimba o horário na tela e pergunta se quer exportar o JSON atualizado e compartilhar (acionando a Web Share API do celular navigator.share).
• Ao abrir o site, um Pop-up de Inicialização (startupModal) interroga o usuário se ele tem um arquivo JSON recente da outra pessoa para injetar. Esse pop-up usa sessionStorage para não ficar aparecendo repetidamente caso a página recarregue após a importação.

2. Relatórios (Para visualização externa)
• Gera PDFs bonitos (jsPDF-AutoTable) ou planilhas CSV ultra-simples contendo apenas: Nome, Quantidade, Categoria, Estabelecimento e Preço.
• Formato limpo, feito para leitura ou impressão.

3. Área Administrativa (Lote CSV)
• Foco: Atualização maciça de dados usando Excel.
• Possui design e avisos padrão (não coloridos/chamativos) indicando que é uma área crítica.
• Zerar Base de Dados: Botão vermelho que exige confirmação dupla por prompt (digitar "ZERAR") para apagar os itens.
• Upload CSV: Antes de abrir o seletor de arquivos, aciona um alerta perguntando se o usuário já limpou a base para não duplicar itens acidentalmente.
• Atenção à formatação estrita do CSV Administrador:Nome, Qtd, Unidade, Categoria, Subcategoria, AlertaVermelho, AlertaLaranja, Validade, Estabelecimento, Preco, Tags. Tags separadas por ponto-e-vírgula (;).

───

5. LISTA DE COMPRAS 2.0 (O Motor de Automação)
• Em vez de exigir que o usuário crie a lista manualmente, o sistema varre todos os itens. Aqueles que retornam status Crítico (Vermelho) ou Atenção (Laranja) são marcados automaticamente (checked).
• A janela possui sua própria barra de pesquisa e seus próprios botões de filtro por Categoria, Cor e Estabelecimento, operando de forma independente da tela principal.
• Uma Checkbox permite decidir se o texto copiado irá com a quantidade atual escrita na frente: [ ] Produto (Tem: X) ou apenas [ ] Produto.
• A função de copiar usa document.execCommand('copy') sobre um textarea oculto, pois o navigator.clipboard é instável no ecossistema mobile.

───

6. INSTRUÇÕES PARA CONTINUIDADE DO DESENVOLVIMENTO (Para a IA)

Ao gerar novo código ou sugerir melhorias para este projeto, você deve:

1. Reverenciar os Identificadores Atuais: Respeite rigorosamente as IDs do HTML (#itemsTableBody, #itemModal, #startupModal, etc) e as chaves do objeto appData para não corromper o banco de dados armazenado nos celulares dos usuários.
2. Manutenção do CSS Tailwind: Sempre use a sintaxe de classes em linha. Para animações customizadas e o CSS específico do Drag & Drop (a classe .over), utilize a tag <style> fixada no <head>.
3. Zelar pela Performance: Operações de busca, filtro e ordenação (Sort) ocorrem em tempo real a cada caractere digitado (oninput). O código JS dessas funções deve permanecer performático.
4. Sem Regressões (No Regressions): Não remova botões, não misture os modais de exportação, não traga o sistema de GitHub de volta, não altere o esquema de nomenclatura. Adicione novas funcionalidades ao redor do código existente com cuidado cirúrgico.
5. Output de Respostas: Quando for fornecer atualizações substanciais do código, forneça sempre a estrutura do arquivo completo (<!DOCTYPE html&gt;...&lt;/html>), pois como é um WebApp de arquivo único, pedaços de código podem causar erros de montagem humana.

(Fim do Dossiê Técnico do Projeto EMOHOUSE).
───

📖 ADENDO — VERSÃO 3.0 (2026-12-18)
Evolução completa mantendo TODAS as regras inegociáveis da v2.0 (arquivo único, zero backend, Tailwind CDN, modais hidden/flex, sem GitHub dentro do app, IDs e fluxos de exportação preservados).

NOVO SCHEMA (retrocompatível — bases antigas são migradas na leitura por migrateData()):
• receipts (Array): cupons fiscais {id, establishment, date (AAAA-MM-DD), time, total, accessKey (44 dígitos), photo (dataURL JPEG comprimida, máx. ~800px, qualidade 0.7), notes, items: [{itemId, name, qty, unit, price}], appliedToStock (bool — impede somar ao estoque duas vezes)}.
• movements (Array): movimentações {id, date (ISO), type: 'entrada'|'saida'|'ajuste', itemId, itemName, qty, source: 'manual'|'cupom'|'importacao', receiptId, user}.
• settings novos: budgetCycleDay (1–28, padrão 1 — dia em que começa o ciclo de orçamento), defaultAlertRed (padrão 1), defaultAlertOrange (padrão 3).

FUNCIONALIDADES v3.0:
1. Segurança: função esc() escapa HTML em toda injeção via innerHTML (texto e atributos); argumentos em onclick passam por encArg()/decArg() (encodeURIComponent), imunes a aspas. CSVs exportados com aspas/escape corretos (csvCell) e BOM UTF-8.
2. UX: alert/confirm/prompt nativos substituídos por toast (toast()) e modais próprios confirmDialog()/promptDialog() (hidden/flex, Promise). A confirmação dupla de zerar base continua exigindo digitar "ZERAR", agora em campo do modal.
3. PWA/offline: manifest gerado via Blob + meta tags de app. LIMITAÇÃO CONHECIDA: navegadores rejeitam service worker registrado a partir de Blob URL (exigem script same-origin http/https), o que é incompatível com a regra de arquivo único sem arquivos extras. O app tenta registrar e, ao falhar, aquece a Cache API com a própria página e os CDNs (Tailwind, FontAwesome, jsPDF) como fallback — sem quebrar nada. Offline total e instalabilidade garantida exigiriam um arquivo sw.js separado no repositório, decisão pendente do Fábio (quebraria o "arquivo único" só nesse ponto).
4. Acessibilidade: aria-labels nos botões de ícone, role="dialog"/aria-modal/aria-label nos modais, foco visível (outline), labels associados (for=) nos formulários principais, aria-pressed no modo leitura e nos filtros de validade.
5. Cadastro Rápido (botão ⚡): um item por linha, só nome + quantidade ("Arroz 5 kg", "Detergente 2", "2 pacotes de Papel higiênico"). Unidade inferida pelo nome (leite→L, arroz→kg...), categoria inferida ou padrão escolhida, alertas pelos padrões das Configurações. Item existente tem a quantidade SOMADA.
6. Cupons Fiscais: listar/criar/editar/excluir; ao salvar, opção (marcada por padrão) de somar quantidades ao estoque criando itens novos, registrando movimentações source='cupom'. Foto comprimida via canvas antes de salvar. Chave de acesso validada (avisa se ≠ 44 dígitos). Excluir cupom NÃO desfaz o estoque.
7. Movimentações: registradas ao criar item, editar quantidade (diferença vira entrada/saída; quantidade texto vira ajuste), cadastro rápido, cupom e importações (JSON/CSV). O logs[] de auditoria continua intacto. Tela com filtro por período/tipo/item.
8. Relatórios por período: cupons e movimentações filtram por Todos/Mês/Ciclo de orçamento/Dia (referência por data), com totais e gasto por estabelecimento; exportação do recorte filtrado em CSV e JSON, sem misturar com os três fluxos originais.
9. Validade: painel com contadores de vencidos / vencem em até 7 dias / em até 30 dias (clique filtra a tabela), selo na linha do item (vencido / vence em Nd). Usa o campo expiry existente.
10. Robustez: saveData() captura estouro de cota do localStorage e avisa para exportar/remover fotos antigas.

REGRAS PARA CONTINUIDADE (somam-se às da v2.0):
• Toda injeção de dado do usuário em innerHTML DEVE passar por esc(); onclick com string DEVE usar encArg/decArg.
• Não reintroduzir alert/confirm/prompt nativos; usar toast()/confirmDialog()/promptDialog().
• Novos campos do appData devem entrar em migrateData() com padrão seguro.
• Nunca somar cupom ao estoque se appliedToStock já for true.
───

📖 ADENDO — VERSÃO 3.1: OFFLINE/PWA DE VERDADE (2026-12-18)

EXCEÇÃO APROVADA PELO FÁBIO em 2026-12-18: ficam autorizados como ÚNICOS arquivos auxiliares ao lado do index.html:
• sw.js — service worker same-origin (navegadores rejeitam SW via Blob, limitação registrada na v3.0 e agora superada);
• manifest.webmanifest — nome "Estoque EMOHOUSE", short_name "EMOHOUSE", display standalone, theme #4f46e5, background #111827;
• icon-192.svg e icon-512.svg — ícones do app (SVG porque a publicação via conector do GitHub só aceita arquivos de texto UTF-8; PNG binário não é publicável por esse caminho).
O aplicativo em si CONTINUA single-file: toda a lógica, telas e dados seguem só no index.html + localStorage, sem backend e sem integração GitHub dentro do app. Nenhum outro arquivo auxiliar deve ser criado sem nova aprovação do Fábio.

COMO FUNCIONA O OFFLINE (sw.js, cache versionado emohouse-*-v3.1):
• Instalação: pré-cache de ./, ./index.html, manifest e ícones, mais os CDNs (Tailwind, FontAwesome CSS + fontes woff2, jsPDF e AutoTable) — o primeiro uso offline já abre completo.
• Navegações: network-first — online sempre pega a versão nova (e atualiza o cache); offline, abre o index.html em cache.
• CDNs: cache-first com preenchimento em runtime.
• Arquivos próprios (manifest/ícones): stale-while-revalidate.
• Activate: apaga caches emohouse-* de versões antigas; skipWaiting + clients.claim para assumir rápido. A página avisa via toast quando uma versão nova está pronta.
• Registro no index.html é silencioso em file:// ou navegador sem suporte — o app nunca quebra por causa do PWA.
• Para forçar atualização geral num deploy futuro, incrementar VERSION no sw.js.

INSTALAR NO CELULAR (Android/Chrome): abrir o endereço do GitHub Pages uma vez com internet, menu ⋮ do Chrome → "Instalar app" (ou "Adicionar à tela inicial"), confirmar. Depois disso abre em tela cheia e funciona sem internet; os dados continuam no localStorage do aparelho e a sincronização Fábio/Bruna segue manual via JSON.

───

📖 ADENDO — VERSÃO 3.2: SINCRONIZAÇÃO SUPABASE + LOGIN + PIN (2026-12-18)

Fechamento do "passo 2" do plano: a base deixa de depender de importação manual de JSON entre Fábio e Bruna. Exportação/importação JSON e CSV CONTINUAM como rede de segurança; modo local (sem conta) e offline continuam funcionando 100%.

ARQUITETURA:
• Camada separada `Sync` no topo do script do index.html, com config {url, publishableKey, houseName, pollMs, pushDebounceMs}. Para migrar um dia para o mini servidor caseiro (Supabase self-hosted), basta trocar url/publishableKey — o resto do app não sabe onde a base mora.
• Projeto Supabase do Fábio: https://edjbkmygbmwgpzegwdvl.supabase.co (chave publishable sb_publishable_…, pública por desenho; NUNCA colocar service_role/secret ou senha do banco no app).
• Schema (schema-supabase.sql, já aplicado): public.house_state (id, name, data jsonb, updated_at, updated_by) com uma linha name='EMOHOUSE' guardando o appData inteiro; public.house_members liga Fábio e Bruna à casa (display_name alimenta o nome nos logs); RLS: só membros leem/atualizam house_state; acesso sem login recusado (testado).
• Sem SDK externo: fetch direto na Auth REST (/auth/v1/token?grant_type=password e refresh_token) e na Data API (/rest/v1/house_state, /rest/v1/house_members).

LOGIN + PIN (decisão do Fábio: ambas as opções):
• Login e-mail/senha por pessoa; sessão (access+refresh token) persistida em localStorage (inv_sync_session), renovada automaticamente.
• Após o primeiro login no aparelho, o app oferece PIN da casa de 4 dígitos, pedido nas aberturas seguintes. PIN guardado só como hash SHA-256 com salt em localStorage (inv_sync_pin), nunca em texto puro. Definir/alterar/remover em Configurações → Sincronização da Casa; "Esqueci o PIN" volta para e-mail/senha.
• "Sair" limpa sessão e PIN do aparelho; a base local permanece e o modo local clássico (só nome, sem conta) continua disponível na tela de entrada.

SINCRONIZAÇÃO:
• Ao abrir logado: busca a casa; remoto vazio (casa recém-criada) recebe a base do aparelho; remoto mais novo é aplicado; local mais novo/pendente é enviado.
• Ao salvar local (saveData), envio com debounce de ~1,5s (PATCH com data, updated_at, updated_by).
• Outro aparelho: polling leve a cada 20s + ao focar/voltar à aba + quando a rede volta. (Realtime/WebSocket Phoenix foi descartado por confiabilidade num arquivo único; o polling cobre o uso da casa.)
• Conflito: last-write-wins. Se o remoto mudou enquanto havia edição local pendente, toast avisa e o envio local prevalece; se não havia edição local, a base do outro aparelho é aplicada com toast.
• Indicador visual na barra da base e em Configurações: 🏠 Modo local / ☁️ Sincronizado / 🔄 Sincronizando / 📴 Offline / ⚠️ Erro.
• Offline: app funciona local como antes; alterações ficam pendentes (inv_sync_meta.pendingPush) e sincronizam quando a rede volta.
• Importação de JSON carimba lastUpdated novo, para a base importada prevalecer na sincronização.
• Com conta conectada, o modal de importação na abertura não aparece mais (a base já vem sincronizada); importação manual segue no menu Importar/Exportar.
• sw.js v3.2: requisições *.supabase.co nunca passam por cache.

REGRAS PARA CONTINUIDADE (somam-se às anteriores):
• Toda escrita local deve passar por saveData()/manualSaveSilent() para disparar Sync.schedulePush(); aplicar base remota NUNCA deve disparar push (flag Sync.applyingRemote).
• Não guardar senha, service_role ou PIN em texto puro em lugar nenhum.
• Novos campos do appData continuam entrando em migrateData() — eles sincronizam automaticamente por irem dentro do JSON da casa.

───

📖 ADENDO — VERSÃO 3.3: PIN POR PESSOA (2026-12-18)

Pedido do Fábio: cada pessoa com o seu PIN, tela "Quem está acessando?" na abertura, opção de lembrar a última pessoa, trocar de pessoa, e tudo alterável depois em Configurações → Pessoas e PINs. O login e-mail/senha (v3.2) continua sendo o que sincroniza e protege a base; o PIN identifica QUEM está usando o aparelho.

COMO FUNCIONA:
• Cadastro local de pessoas em localStorage `inv_people` = [{name, pinHash, salt}] (hash SHA-256 com salt, nunca texto puro). Fábio e Bruna vêm sugeridos (chips "+ Fábio" / "+ Bruna"); dá para adicionar outras pessoas.
• Preferências em `inv_people_prefs` = {rememberLast, lastPerson}. Pessoa desbloqueada na sessão do navegador: sessionStorage `inv_person_unlocked`.
• Abertura com conta conectada e pessoas cadastradas: tela "Quem está acessando?" → tocar no nome pede o PIN daquela pessoa → entra com currentUser = essa pessoa (logs e movimentações registram esse nome, sobrescrevendo o nome do login durante a sessão). Com "lembrar a última pessoa" ligado, pula a escolha e pede só o PIN dela; "Trocar de pessoa" fica na tela do PIN, no menu do perfil e nas Configurações.
• Configurações → Pessoas e PINs: listar pessoas (com selo "você agora"), adicionar (nome + PIN + confirmação, com olhinho), alterar PIN, remover pessoa, ligar/desligar "lembrar a última pessoa", trocar de pessoa agora. Olhinho (toggleShowPassword) também no PIN da abertura e no modal de entrada (promptDialog) quando o campo é senha/PIN.
• Segurança: alterar/remover o PIN de outra pessoa exige o PIN atual dela; a própria pessoa já desbloqueada na sessão, ou quem acabou de entrar com e-mail e senha (sessionStorage `inv_fresh_login`, recuperação), pode redefinir sem o PIN atual. Limite de tentativas persistido em `inv_pin_attempts`: 5 erros = espera de 30s, dobrando a cada novo ciclo de 5 (60s, 120s...); acerto ou login completo reseta. Erro é genérico ("PIN incorreto"), sem revelar o que errou.
• "Esqueci o PIN" leva ao login e-mail/senha SEM apagar as pessoas cadastradas; após o login completo, redefine-se os PINs nas Configurações. Ninguém fica trancado fora.
• "Sair da conta" limpa sessão, PIN único antigo, pessoas/PINs, preferências e tentativas deste aparelho (como na v3.2, o PIN era do aparelho). Base local e modo local clássico intactos.

MIGRAÇÃO SUAVE DO PIN ÚNICO (v3.2, `inv_sync_pin`):
• Quem tinha só o PIN da casa continua abrindo com ele; após desbloquear (ou após login completo, ou pelo aviso nas Configurações), o app oferece transformar esse PIN no PIN da pessoa da conta, com caminho "Definir depois" sempre disponível. Ao migrar/cadastrar a primeira pessoa, o PIN único antigo é apagado.
• Funções legadas pinEnabled/pinSet/pinCheck/pinClear/pinSetupFlow/pinRemoveFlow/maybeOfferPin foram mantidas (reaproveitadas para o novo fluxo) — nenhum ID ou função removido na v3.3; sw.js VERSION v3.3.

REGRAS PARA CONTINUIDADE (somam-se às anteriores):
• PIN de pessoa nunca em texto puro; sempre hash com salt via pinHash(). Não sincronizar inv_people para a nuvem: PIN é do aparelho (cada celular cadastra os seus).
• Quem registra log/movimentação é currentUser; ao trocar de pessoa, atualizar via setCurrentPerson().

───

📖 ADENDO — VERSÃO 3.3.1: REDEFINIÇÃO DE SENHA (2026-12-18)

Problema: o e-mail de recuperação do Supabase apontava para localhost (Site URL padrão) e o app não sabia ler o link de redefinição. Correção aprovada pelo Fábio e publicada.

COMO FUNCIONA:
• Ao abrir, detectPasswordRecovery() procura link de recuperação na URL: fragmento (#access_token=...&type=recovery) ou query PKCE (?code=..., trocado via /auth/v1/token?grant_type=pkce com o code_verifier guardado em inv_pkce_verifier, quando existir). Erro no link (#error_description=...) mostra mensagem clara no login. Em todos os casos, token/código são removidos da barra de endereço imediatamente via history.replaceState — nunca ficam visíveis nem vão para histórico/logs.
• Tela "Definir nova senha" (resetPanel): nova senha + confirmação, olhinho (toggleShowPassword) nos dois campos, validação mínima de 6 caracteres e senhas iguais (validateNewPassword). Envio: PUT /auth/v1/user com Authorization Bearer <token de recuperação> + apikey publishable, body {password}. Sucesso: toast, sessão antiga do aparelho limpa (Sync.signOut), volta ao login com e-mail pré-preenchido. PINs das pessoas (inv_people) e base local NÃO são apagados. Token expirado/inválido: erro claro com caminho para pedir novo e-mail. "Cancelar" volta ao login descartando o token.
• Login ganha "Esqueci minha senha" (forgotPassword): usa o e-mail do campo de login e chama POST /auth/v1/recover?redirect_to=<location.origin + location.pathname> (funciona no GitHub Pages e em qualquer endereço futuro, inclusive no mini servidor caseiro). Resposta sempre genérica ("se esse e-mail tiver conta, enviamos o link") com aviso do limite do plano gratuito: 2 e-mails/hora — pedir várias vezes estoura o limite ("email rate limit exceeded").
• Link de recuperação tem prioridade na abertura (antes de sessão/PIN). sw.js VERSION v3.3.1.

CONFIGURAÇÃO NECESSÁRIA NO PAINEL DO SUPABASE (feita pelo Fábio, uma vez):
• Authentication → URL Configuration → Site URL = https://fabinhooh.github.io/Estoque_EMOHOUSE/
• Redirect URLs: adicionar https://fabinhooh.github.io/Estoque_EMOHOUSE/ e https://fabinhooh.github.io/Estoque_EMOHOUSE/index.html
• Sem isso, o Supabase ignora o redirect_to e volta para a Site URL (localhost). E-mails antigos (localhost) não servem; pedir um novo após configurar. O link pode abrir no navegador em vez do app instalado — é normal; a tela de nova senha aparece do mesmo jeito.

REGRAS PARA CONTINUIDADE (somam-se às anteriores):
• Token de recuperação nunca é persistido (só em memória, descartado após uso/cancelamento) e nunca aparece na URL depois da abertura.
• Fluxo de recuperação não apaga inv_people nem inv_data; só a sessão antiga (inv_sync_session) é limpa após trocar a senha.

───

📖 ADENDO — VERSÃO 3.3.2: FECHAMENTO PADRONIZADO DE MODAIS (2026-12-18)

Pedido do Fábio (print do modal Cupons Fiscais: "Fechar" no meio da tela, antes de CSV/JSON/Novo Cupom, e nenhum X): X no canto E botão "Fechar" escrito, em tudo que for conveniente.

PADRÃO APLICADO AOS 17 MODAIS:
• X no canto superior direito de todos os modais (classe .modal-x, alvo de toque 44×44px, aria-label "Fechar", dark mode), sempre visível sem rolar.
• Modais de conteúdo/navegação têm também botão "Fechar" escrito no rodapé (classe .btn-fechar, altura mínima 44px), como última ação: Lista de Compras, Configurações, Importar/Exportar, Relatórios, Área Administrativa, Tags, Dicionário, Categorias, Histórico (que só tinha X e ganhou o Fechar), Cupons Fiscais e Movimentações.
• Cupons Fiscais, Movimentações e Lista de Compras: o "Fechar" saiu da frente e foi para depois das ações (CSV/JSON/Novo Cupom; CSV/JSON; Copiar/Enviar) — no celular fica embaixo de tudo, no desktop à direita.
• Formulários com Salvar/Adicionar (Item, Cupom, Cadastro Rápido): X + "Cancelar" no rodapé ao lado de Salvar (sem duplicar "Fechar" e "Cancelar").
• Exceções documentadas: Confirmação e Entrada de texto (confirmModal/promptModal) mantêm Cancelar/Confirmar(OK); o X equivale a Cancelar (closeConfirm(false)/closePrompt(null)), sem ambiguidade. Startup (importação inicial) mantém a decisão Sim/Não; o X equivale a "Não, Continuar com os Dados Atuais" (fechar sem decidir é seguro: só marca skipStartupModal na sessão). Nesses três, sem botão "Fechar" duplicado.
• Clique fora (backdrop, via mousedown no fundo) e tecla Esc fecham os modais de conteúdo, respeitando a pilha de modais (modalStack em openModal/closeModal): Esc fecha só o modal de cima (ex.: Cupom sobre Cupons). Exceções ao backdrop: startup (não decide por você), confirm/prompt (não cancela por acidente durante ação crítica; Esc neles continua cancelando pelo handler próprio). Fechar nunca salva edição em andamento nem apaga dados já salvos.
• sw.js VERSION v3.3.2.

REGRAS PARA CONTINUIDADE (somam-se às anteriores):
• Modal novo nasce com X (.modal-x) + "Fechar" (.btn-fechar) no rodapé como última ação; formulário com Salvar usa X + "Cancelar". Só fugir disso com exceção documentada aqui.
• Não remover modalStack/MODALS_SEM_BACKDROP/bindModalDismiss; modal de decisão/confirmação nova entra em MODALS_SEM_BACKDROP.

───

📖 ADENDO — VERSÃO 3.4: CHAVE DE ACESSO INTELIGENTE / NFC-e (2026-12-18)

Item 2 do plano aprovado pelo Fábio. Decisão dele: a foto do cupom não deve ocupar armazenamento — a chave de acesso de 44 dígitos é o registro oficial, com link de consulta NFC-e do estado emissor. Foto continua existindo, mas opcional/temporária; fotos antigas NÃO são apagadas automaticamente.

ESTRUTURA DA CHAVE (44 dígitos, NF-e modelo 55 / NFC-e modelo 65):
• Posições 1-2: código IBGE da UF (ex.: 42=SC, 41=PR, 43=RS, 35=SP, 33=RJ, 31=MG, 29=BA, 52=GO, 53=DF). Tabela completa em UF_POR_CODIGO_IBGE.
• Posições 3-6: AAMM de emissão (ano 20AA + mês). 7-20: CNPJ do emitente (exibido formatado). 21-22: modelo (65=NFC-e, 55=NF-e). 23-25: série. 26-34: número da nota. 35: tipo de emissão. 36-43: código numérico. 44: dígito verificador (módulo 11, pesos 2-9 da direita para a esquerda; resto gera DV 0 quando >= 10).

COMO FUNCIONA NO APP:
• parseAccessKey() aceita colar com espaços/pontos (extrai só dígitos), valida tamanho, UF, mês e dígito verificador, e decodifica estado, mês/ano, CNPJ, modelo, série e número. Erro claro ao digitar/colar (onAccessKeyInput, caixa #accessKeyInfo).
• Auto-preenchimento: chave válida sugere a data pelo mês/ano da chave quando o campo está vazio ou ainda no padrão de abertura (dataset.auto; sugestão = dia 01, com aviso para conferir o dia). Se a data do formulário está em outro mês/ano, avisa sem sobrescrever.
• Duplicidade: findDuplicateAccessKey() avisa já ao colar e de novo antes de salvar (confirmDialog), ignorando o próprio cupom em edição.
• Salvar com chave inválida continua possível, mas só após confirmação explícita mostrando o motivo.
• Botão/link "Consultar NFC-e (UF)" no formulário e na lista de cupons, abrindo em nova aba (rel=noopener). Na lista, cupom com chave válida mostra resumo decodificado + chave em grupos de 4; chave inválida é sinalizada.
• Foto: rótulo deixa claro que é opcional e ocupa espaço. Botão "Remover foto (liberar espaço, mantém a chave)" na lista (removeReceiptPhoto, com confirmação e log) e o remover já existente na edição. Remover foto nunca apaga chave/itens.
• sw.js VERSION v3.4.

URLS DE CONSULTA (NFCE_CONSULT_URLS, confirmadas em 2026-12-18 nos portais oficiais/padrão ENCAT /nfce/consulta):
• SC: https://sat.sef.sc.gov.br/nfce/consulta?p=<chave> (URL oficial do QR Code SEF/SC; chave já vai preenchida)
• PR: https://sped.fazenda.pr.gov.br/NFCe/webservices/sped/nfce/completa?chave=<chave>
• RS: https://www.sefaz.rs.gov.br/nfce/consulta?p=<chave>
• SP: https://www.nfce.fazenda.sp.gov.br/consulta?p=<chave>
• RJ: https://www.fazenda.rj.gov.br/nfce/consulta?p=<chave>
• MG: https://nfce.fazenda.mg.gov.br/portalnfce?chave=<chave>
• BA: https://www.sefaz.ba.gov.br/nfce/consulta?p=<chave>
• GO: https://www.sefaz.go.gov.br/nfce/consulta?p=<chave>
• DF: https://www.fazenda.df.gov.br/nfce/consulta?p=<chave>
• Demais UFs: fallback Portal Nacional da NF-e https://www.nfe.fazenda.gov.br/portal/ (não existe portal nacional único de NFC-e; nfce.encat.org não foi confirmado como consulta pública vigente). Portais estaduais podem pedir captcha e/ou colar a chave manualmente; DF pode pedir login gov.br.

REGRAS PARA CONTINUIDADE (somam-se às anteriores):
• Nunca apagar foto de cupom automaticamente; só por ação explícita do usuário.
• Nova UF só entra em NFCE_CONSULT_URLS com URL oficial confirmada; sem confirmação, mantém fallback.
• Chave continua salva só com dígitos em receipts[].accessKey (formatação é só exibição).

───

## Versão 3.5 — Código de barras (EAN/GTIN) e associação de produtos iguais (2026-12-18)

Pedido do Fábio ao estrear o lançamento de cupom por conversa: campo de código de barras para associar produtos iguais mesmo quando o nome vem abreviado diferente no cupom.

SCHEMA (retrocompatível; migrateData normaliza para só dígitos):
• items[].barcode: string opcional, só dígitos ('' quando ausente). Viaja no appData, portanto sincroniza via Supabase e entra no JSON de backup automaticamente.
• receipts[].items[].barcode: idem, por item do cupom.

COMPORTAMENTO:
• Formulário de item: campo "Código de barras (EAN/GTIN, opcional)" (#itemBarcode) com retorno imediato (#itemBarcodeInfo/onItemBarcodeInput). Validação leve (validateBarcode): 8/12/13/14 dígitos; com 13, confere o dígito verificador EAN-13. Divergência AVISA, nunca bloqueia (cupom pode trazer código interno da loja).
• Busca principal encontra por código (trecho de dígitos casa com items[].barcode). Na tabela, o código aparece discreto ao lado do nome; se outro item tiver o mesmo código, selo "código duplicado" (aviso, sem bloquear; ao salvar também há toast).
• Associação (upsertItemByName): código de barras tem prioridade sobre o nome. Código conhecido soma no item dono do código, preservando o nome dele, sem criar duplicado. Nome igual ainda sem código associa e APRENDE o código. Nome igual com código diferente é tratado como variante e cria item novo. Código desconhecido cria item novo já com o barcode gravado.
• Cupons: cada linha de item ganhou campo "Cód. barras" (.ri-barcode); ao salvar somando ao estoque, vale a associação acima. Nome do item existente é preservado.
• Cadastro Rápido: linha só com o código (8/12/13/14 dígitos, opcional "xN") soma 1 (ou N) ao item associado; código ainda não associado avisa e não cria item sem nome — cadastra-se o item com o código uma vez e depois é só colar o código.
• Exportações: CSV de relatórios ganha coluna CodigoBarras; CSV administrativo ganha CodigoBarras como ÚLTIMA coluna (após Tags) e a importação lê parts[11] se existir — CSV antigo sem a coluna continua importando. CSV de cupons ganha coluna CodigoBarras por item.
• sw.js VERSION v3.5.

REGRAS PARA CONTINUIDADE (somam-se às anteriores):
• barcode é sempre só dígitos, em items e em receipts[].items; formatação é só exibição.
• Associação por código nunca renomeia o item existente nem cria duplicado quando o código já é conhecido.
• Validação de código nunca bloqueia salvamento (código interno de loja é legítimo).

---

## Versão 3.6 — Segundos no cupom, categoria por item e "Colar cupom inteiro" (2026-12-18)

Três pedidos do Fábio ao conferir o primeiro lançamento por conversa: campo de segundos (o cupom do Combo era 13:31:35 e só coube 13:31), poder adicionar categoria na hora da criação do cupom (saco de algodão e jarra caíram em Alimentos) e um campo para colar tudo de uma vez, separado por vírgula como CSV, gerado pelo futuro script Tampermonkey — "game change".

SEGUNDOS:
• #receiptTime virou input type=time com step=1 (rótulo "Horário (com segundos)").
• normalizeReceiptTime() aceita HH:MM e HH:MM:SS, valida faixas e normaliza (9:05:03 -> 09:05:03). receipts[].time guarda "HH:MM:SS" quando informado e "HH:MM" quando não — cupons antigos sem segundos continuam válidos (migrateData normaliza sem inventar segundos). Lista de cupons e CSV exibem como guardado.

CATEGORIA POR ITEM DO CUPOM:
• receipts[].items[].cat: string opcional ('' = automática). migrateData preenche '' em itens antigos. Viaja no appData/sync/JSON.
• Cada linha do formulário ganhou seletor .ri-cat (Automática + categorias existentes + "＋ Nova categoria…", que revela .ri-cat-new para digitar na hora; onReceiptCatChange). Categoria vinda de fora (colar/edição) que ainda não existe abre já como "nova" com o nome preenchido.
• Ao SALVAR o cupom, ensureCategory() cria em categories[] toda categoria nova citada (comparação sem caixa: "utilidades" reaproveita "Utilidades", sem duplicar) e renderCategories() atualiza os seletores. Cancelar o formulário não cria categoria.
• Ao somar ao estoque: item NOVO nasce na categoria escolhida (opts.cat do upsertItemByName); item EXISTENTE associado por código/nome MANTÉM a categoria dele — nunca sobrescreve sem aviso. Única exceção: item existente sem categoria nenhuma recebe a escolhida. Sem categoria escolhida, vale a inferência pelo nome de sempre.
• CSV de cupons ganha coluna Categoria (após CodigoBarras).

COLAR CUPOM INTEIRO (contrato com o script Tampermonkey, parte 4):
• Área no topo do modal Novo/Editar Cupom: #receiptPasteText + botões "Colar da área de transferência" (navigator.clipboard.readText quando disponível; sem permissão, orienta colar manualmente), "Preencher formulário" (applyReceiptPaste) e "Limpar". Resumo do entendido em #receiptPasteInfo, com erros por linha — linha ruim é ignorada e reportada, nunca derruba o resto nem altera o formulário se nada for entendido. Colar NÃO salva: preenche para conferência; quem salva é o botão Salvar Cupom.
• FORMATO DO BLOCO (o script deve gerar exatamente isto):
```
estabelecimento=Combo Atacadista (Giassi Cia Ltda)
data=13/12/2026
hora=13:31:35
total=81,38
chave=4226 1283 6484 7700 2906 6501 2000 0179 4010 0437 5917
observacoes=Desconto de R$ 1,80 já aplicado
Saco de algodão;00602883290181;2;6,68;Utilidades
Batata palha;07898432070707;2;11,98;Alimentos
Farinha de mandioca;07896363800042;1;3,78;Alimentos
```
• Cabeçalho opcional, uma chave=valor por linha (também aceita chave: valor). Chaves: estabelecimento (loja/mercado/emitente), data (DD/MM/AAAA ou AAAA-MM-DD), hora/horario (HH:MM:SS ou HH:MM), total/valor, chave/chave de acesso (com ou sem espaços), observacoes/obs. Sem cabeçalho, colar só os itens também funciona. Campo de cabeçalho desconhecido é avisado e ignorado.
• Item: nome;código;qtd;preço;categoria[;unidade] — código e categoria opcionais (código vazio = ";;"), unidade opcional (un/kg/g/L/ml/pct/cx). Preço e total aceitam vírgula ou ponto decimal e "R$". Categoria pode ser nova: é criada ao salvar.
• Tolerâncias do parser (parseReceiptPasteBlock/parseReceiptPasteItem): separador ponto e vírgula (principal), tabulação ou vírgula quando não há ponto e vírgula — inclusive preço com vírgula decimal sem aspas (Nome,00602883290181,2,6,68,Utilidades) e com aspas ("11,98"); campos entre aspas podem conter o separador; linha de título de CSV (nome;codigo;...) e comentários com # ou // são ignorados; JSON equivalente ({estabelecimento,data,hora,total,chave,itens:[{nome,codigo,quantidade,preco,categoria}]}) também é aceito. Quantidade/preço inválidos ou linha sem separador viram erro daquela linha; código com tamanho fora de 8/12/13/14 vira aviso e é mantido (código interno de loja).
• sw.js VERSION v3.6.

REGRAS PARA CONTINUIDADE (somam-se às anteriores):
• O formato do bloco colável é contrato com o script Tampermonkey: mudar campo/ordem exige atualizar script, dossiê e o exemplo dentro do modal juntos. Acrescentar campo opcional no fim da linha de item é compatível; reordenar não é.
• Colar nunca salva direto nem cria categoria: preenche o formulário para conferência; categoria nova só nasce no Salvar.
• Categoria do cupom nunca sobrescreve a categoria de item já existente no estoque.
• Horário sem segundos continua válido para sempre (bases antigas).

---

## Versão 3.7 — Limpeza de interface (2026-12-18)

Limpeza aprovada pelo Fábio depois de testar a v3.6 ("Funcionou"): categoria nova no cupom pouco intuitiva, botão de cupom escondido, Dicionário sem uso e redundâncias apontadas pelo Dollinho. É reorganização de INTERFACE: nenhum dado do usuário foi apagado — compendium, logs e movements continuam intactos nos dados, no sync e no JSON.

CATEGORIA CLARA NO CUPOM:
• Cada linha do formulário de cupom ganhou um bloco próprio com rótulo visível "Categoria deste item" e seletor em largura total. A opção virou "＋ Criar nova categoria…"; ao escolhê-la aparece, logo abaixo, o campo rotulado "Nome da nova categoria" (com exemplo e a explicação de que ela nasce ao salvar), já focado. Categoria vinda de fora (colar/edição) que ainda não existe abre com esse campo visível e preenchido. Comportamento da v3.6 mantido: categoria nova só é criada ao salvar; item existente mantém a categoria dele.

BOTÃO DE CUPOM E HIERARQUIA DA TELA PRINCIPAL:
• Linha de destaque com as ações do dia a dia: "Adicionar cupom fiscal" (abre direto o Novo Cupom, com a área de colar), "Cadastro Rápido" e "Lista de Compras" — os dois caminhos de entrada (cupom e rápido) permanecem.
• Linha secundária: Novo Item, Cupons Fiscais (lista), Histórico e movimentações, Salvar Agora e menu Gerenciar (Categorias, Filtros/Tags, Arquivos e backup).
• Menu do perfil enxuto: Configurações, Trocar de pessoa, Histórico e movimentações, Cupons Fiscais, Arquivos e backup, Sair.

O QUE SAIU DA INTERFACE:
• Dicionário: modal e botões removidos. appData.compendium NÃO é apagado (compatibilidade com bases antigas) e continua alimentando o autocomplete de nomes, agora junto com os nomes dos itens existentes (renderNameAutocomplete; datalist #compendiumList mantido). Funções removidas: addCompendium/editCompendium/removeCompendium/renderCompendium.
• Modo somente leitura: botão olhinho e modo removidos (login+PIN substituíram). Flags antigas de read-only são limpas na abertura para ninguém ficar preso; coluna de ações e botões de edição sempre visíveis para quem entrou. Função removida: toggleReadOnly (e a classe admin-only).

O QUE FUNDIU:
• Histórico + Movimentações = "Histórico e movimentações" (#historyModal, openHistory/showHistoryTab), com abas Movimentações | Histórico de ações. Filtros de período/tipo/item e exportações CSV/JSON do recorte de movimentações mantidos (botões de exportação só na aba Movimentações); log de ações (#logsContainer) na outra aba, com estado vazio. logs[] e movements[] intactos. openMovements() virou apelido de openHistory('movements').
• Importar/Exportar + Relatórios + Área Administrativa = "Arquivos e backup" (#filesModal), com seções Backup JSON (importar/exportar), Relatórios (PDF/CSV) e Administrativo (CSV em lote + Zerar Base, ainda exigindo digitar ZERAR). Todas as funções e proteções mantidas; só a porta de entrada fundiu — os fluxos de dados continuam separados.
• IDs removidos (só das telas eliminadas/fundidas): compendiumModal, compendiumListUI, newCompName, btnReadOnly, logsModal, movementsModal, importExportModal, reportModal, batchCsvModal. IDs novos: historyModal, tabMovements, tabLogs, historyMovementsPanel, historyLogsPanel, historyExportActions, filesModal (+ títulos das seções).
• sw.js VERSION v3.7.

REGRAS PARA CONTINUIDADE (somam-se às anteriores):
• compendium continua existindo nos dados mesmo sem tela: nunca apagar na migração nem no zerar; autocomplete nasce de itens + compendium.
• Não reintroduzir modo somente leitura nem Dicionário sem pedido explícito do Fábio.
• Arquivos e backup é uma porta só, mas os três fluxos (JSON, relatórios, CSV administrativo) não se misturam; zerar continua exigindo ZERAR.

IDENTIDADE VISUAL DOMÉSTICA (pedido do Fábio junto da limpeza: "modernizar a interface para uma cara mais de interface de aplicativo móvel e convidativo, com elegância minimalista e não parecendo um aplicativo de gestão empresarial, algo mais amigável para usar em casa"):
• Direção: app móvel de casa, não sistema de escritório. Fundo em gradiente suave indigo/creme (escuro quente no tema escuro: darkbg #14161f, darkcard #20222f), identidade EMOHOUSE/indigo mantida, tipografia arredondada do sistema (ui-rounded + pilha nativa, sem fonte externa para não pesar nem quebrar o offline).
• Cantos generosos e respiro: cartões principais rounded-3xl, modais 1.75rem, botões/campos 1rem com alvo mínimo de 44px, sombras macias tingidas de indigo. Cabeçalho translúcido com blur e casinha em quadrado macio + subtítulo "a despensa da casa"; login com casinha em selo arredondado e a mesma frase.
• Ações do dia a dia grandes e tocáveis (cupom/cadastro rápido/lista, 52px, sombra colorida suave); busca em pílula arredondada ("Buscar na despensa...").
• Lista de itens: no desktop, tabela macia (cabeçalho indigo claro sem caixa-alta de relatório, linhas respiradas, quantidade em pílula, categoria em chip indigo); no celular (≤640px), cada item vira um CARTÃO (nome em destaque, quantidade/categoria/ações empilhados) — o cabeçalho de colunas some nessa largura, busca e filtros continuam. Estado vazio amigável com casinha.
• Modais no celular viram folha inferior (bottom sheet): sobem de baixo, largura total, cantos superiores generosos, respiro para a safe-area. Toasts mais redondos e acima da safe-area.
• Micro-interações discretas: toque com leve escala (.98), abertura com fade+subida curta; tudo desligado com prefers-reduced-motion. Foco visível e contraste mantidos; tema escuro mantido.
• Implementação: camada de CSS próprio no <style> (seletores com especificidade acima das utilidades) + ajustes pontuais de classes; Tailwind via CDN continua a única biblioteca de estilo, arquivo único, nenhum ID/função novo ou removido nesta etapa visual.

REGRAS PARA CONTINUIDADE (visual):
• Manter a linguagem de casa: nada de tabelas duras/caixa-alta corporativa de volta; novos elementos nascem com cantos generosos, alvo ≥44px e sombra suave.
• No celular, item novo na lista deve funcionar dentro do cartão (td empilhado); conferir ≤640px ao mexer em colunas.
• Não importar fonte/ícone externo novo sem pensar no offline/PWA.

---

## Parte 4 — Script Tampermonkey "EMOHOUSE — Copiar cupom NFC-e" (2026-12-18)

Arquivo: `emohouse-nfce.user.js` (na raiz do repositório; NÃO faz parte do app, não entra no sw.js/cache e não altera index.html). Instalação por link raw do GitHub no Lemur Browser (Android) com a extensão Tampermonkey; @downloadURL/@updateURL apontam para o raw, então correções futuras chegam como atualização do script.

COMO FUNCIONA:
• O Fábio abre a consulta da NFC-e na SEFAZ (QR Code do cupom ou botão "Consultar NFC-e" do app), passa a verificação de segurança ele mesmo e, com a nota aberta, toca no botão flutuante "🏠 Copiar cupom EMOHOUSE".
• O script lê SOMENTE a página já aberta (innerText + tabelas do DOM): não faz requisição, não resolve captcha, não envia dado para lugar nenhum. Monta o bloco do contrato v3.6 ("Colar cupom inteiro"), copia para a área de transferência (GM_setClipboard, com fallback navigator.clipboard e textarea) e mostra painel com prévia, resumo, avisos e botão "Copiar de novo". Aí é colar no Novo Cupom, conferir e salvar — colar continua não salvando direto.
• Categoria dos itens vai VAZIA (app usa Automática): o script não chuta categoria. Unidade vai como 6º campo (nome;código;qtd;preço;;unidade). Preço/total em formato brasileiro com vírgula; quantidade fracionária com vírgula (0,75). Chave só dígitos (extraída da URL do QR Code, agrupada 11×4 ou 44 dígitos seguidos). CNPJ do emitente vai em observacoes=.
• Nunca inventa dado: campo não encontrado fica fora do bloco e o painel avisa o que faltou. Página sem nota (captcha/consulta): avisa e NÃO copia nada. Código de item só entra com cara de código de barras (8/12/13/14 dígitos); código interno curto da loja é omitido (com aviso) para não poluir a associação por código de barras da v3.5.

EXTRAÇÃO (tolerante, múltiplas estratégias):
• Itens estratégia A (padrão ENCAT/DANFE resumido): blocos de texto "NOME (Código: ...) Qtde.: X UN: Y Vl. Unit.: Z".
• Itens estratégia B (tabela, ex. consulta SC): mapeia colunas pelo cabeçalho (código/descrição/qtde/un/valor unitário), ignora linha de total.
• Cabeçalho por textos rotulados (razão social/emitente, emissão, valor total a pagar) com fallbacks (linha anterior ao CNPJ, primeira data com hora).
• @match: SC (sat.sef.sc.gov.br + homologação), PR, RS (+SVRS), SP, RJ, MG, BA, GO, DF e Portal Nacional da NF-e — os mesmos domínios confirmados na v3.4. Nenhuma página real de nota pôde ser aberta no desenvolvimento (captcha); SC e ENCAT foram validados com páginas simuladas realistas em harness Node (bloco conferido campo a campo, qtd fracionária, preço com milhar, página sem nota). Primeira nota real do Fábio é o teste de verdade: se algum campo vier faltando, o painel avisa e o ajuste é no parser, sem mudar o contrato.

INSTALAÇÃO (Lemur Browser + Tampermonkey):
1. No Lemur, instalar a extensão Tampermonkey (menu de extensões do navegador).
2. Abrir o link do script: https://raw.githubusercontent.com/Fabinhooh/Estoque_EMOHOUSE/main/emohouse-nfce.user.js
3. O Tampermonkey mostra a tela de instalação: tocar em "Instalar".
4. Abrir a consulta da NFC-e (QR Code do cupom), passar a verificação e esperar a nota aparecer.
5. Tocar em "🏠 Copiar cupom EMOHOUSE", conferir a prévia.
6. Abrir o EMOHOUSE → Adicionar cupom fiscal → colar no "Colar cupom inteiro" → conferir → Salvar.

REGRAS PARA CONTINUIDADE (somam-se às anteriores):
• O script gera EXATAMENTE o contrato v3.6; mudar o bloco exige atualizar app, script e dossiê juntos. Acrescentar campo opcional no fim da linha de item é compatível; reordenar não é.
• O script nunca resolve captcha nem faz requisição: quem abre e valida a consulta é o Fábio; o script só lê a página aberta.
• Nova SEFAZ no @match só com domínio oficial confirmado (mesma regra das URLs da v3.4).
• Ao corrigir o parser, subir a @version do script para o Tampermonkey oferecer atualização.
---

## Versão 3.8 — Visualização rápida somente leitura (2026-12-18)

Pedido do Fábio: um botão/tela de visualização rápida para ver só a lista do estoque, sem muito detalhe, com pesquisa e filtros por todas as opções — pensado para conferir no mercado/cozinha, inclusive pela Bruna.

COMO FICOU:
• Botão grande "Visualização rápida" (olho) na linha de ações do dia a dia da tela principal, ao lado de Adicionar cupom fiscal, Cadastro Rápido e Lista de Compras (grade 2 colunas no celular, 4 no desktop).
• Tela é o modal #quickViewModal (hidden/flex, X no canto + Fechar no rodapé, folha inferior no celular como os demais). SOMENTE LEITURA: nenhum botão de editar/excluir, nenhum campo editável além de pesquisa/filtros; tocar num item não faz nada de propósito — editar continua na tela principal. Não é o antigo modo somente leitura (removido na v3.7): é uma tela de conferência separada, sem esconder ações do resto do app.
• Lista enxuta: nome em destaque, quantidade + unidade em pílula grande à direita, semáforo do estoque (Crítico/Atenção/Normal/Sem quantidade, via getItemStatus) e selo de validade só quando importa (vencido, vence hoje/amanhã, em até 30 dias, com a data). Categoria, tags, preço, estabelecimento e código de barras NÃO aparecem na linha — são filtro, não detalhe.
• Pesquisa instantânea por nome (sem diferenciar acento/caixa) e por código de barras (trecho de dígitos).
• Filtros combináveis (E lógico), todos com opção "todos/todas" e, onde faz sentido, "sem ...": categoria, subcategoria (acompanha a categoria escolhida), tag, estado do estoque (crítico/atenção/normal/sem quantidade), validade (vencido, vence em até 7 dias, vence em até 30 dias, sem validade), estabelecimento, com/sem código de barras. Opções nascem dos dados reais (categorias/subcategorias/tags cadastradas + valores presentes nos itens; estabelecimentos dos itens), então opção nova aparece sozinha.
• Ordenação: nome, quantidade crescente, quantidade decrescente (quantidade não numérica sempre por último nas duas), validade mais próxima (sem validade por último), categoria (sem categoria por último; desempate por nome).
• Contador "N de M itens" ao vivo (aria-live) e botão "Limpar filtros" (limpa pesquisa, filtros e volta a ordenação para nome). Estado vazio amigável quando o recorte não tem item.
• Estado próprio e isolado (quickViewState + getQuickViewItems/renderQuickView/renderQuickViewFilters/openQuickView): não altera os filtros da tela principal nem os da lista de compras, não grava nada no appData/localStorage/sync — é só leitura da base já sincronizada, funciona offline igual ao resto.
• sw.js VERSION v3.8.

REGRAS PARA CONTINUIDADE (somam-se às anteriores):
• Visualização rápida nunca ganha edição/exclusão nem detalhe pesado sem pedido explícito do Fábio; a graça dela é ser enxuta e segura para conferir.
• Filtro novo de item deve entrar também aqui quando fizer sentido para conferência (é a tela de "filtrar por tudo que é opção").
• Não confundir com o modo somente leitura removido na v3.7: aquele escondia ações do app inteiro e continua fora.

---

## Versão 3.9 — Detalhe do produto (notas) + selecionar e compartilhar (2026-12-18)

Pedido do Fábio: clicar num produto e ver as notas em que ele aparece; e selecionar produtos para compartilhar a lista do que tem.

COMO FICOU:
• Detalhe do produto (#productModal, hidden/flex, X + Fechar, z acima da Visualização rápida): abre ao tocar no nome do produto na lista principal ou na Visualização rápida (nome e botão de cupom no cartão; botão de cupom também na coluna de ações da lista principal). Mostra quantidade em casa, categoria/subcategoria, código de barras, validade, resumo (vezes comprado, última compra, último preço, menor/maior preço) e a lista das notas: estabelecimento, data/hora, total da nota, quantidade comprada, preço unitário, subtotal e botão "Abrir cupom" (abre o cupom existente para ver/editar, empilhado sobre o detalhe). Nome diferente na nota (abreviação) aparece como "Na nota: ...". Produto que nunca apareceu em cupom ganha mensagem amigável, sem resumo.
• Associação item↔cupom (receiptItemMatchesProduct/productReceiptHistory/summarizeProductHistory): itemId gravado no lançamento do cupom, senão código de barras igual, senão nome normalizado sem caixa/acento (normalizeNameKey). Nome igual com código diferente é variante e NÃO entra — mesma lógica da associação da v3.5. Somente leitura: nada grava no appData/sync. Isto atende ao pedido explícito do Fábio e substitui o ponto da regra da v3.8 "tocar num item não faz nada": continua sem edição na Visualização rápida, só abre a consulta das notas.
• Selecionar e compartilhar: botão "Selecionar p/ compartilhar" na tela principal abre o modo seleção (checkbox em cada item + barra com contador, "Selecionar visíveis", "Limpar seleção", "Sair da seleção"); na Visualização rápida, "Selecionar produtos" faz o mesmo com os filtrados. A seleção é um conjunto único de ids compartilhado entre as duas telas (shareSelection), só em memória — não grava no appData/sync. Sem seleção, o botão compartilha o recorte visível/filtrado da tela, e o rótulo diz isso ("Compartilhar visíveis (N)" / "Compartilhar filtrados (N)"); com seleção, "Compartilhar selecionados (N)".
• Texto compartilhado (buildShareText): título "🏠 *O que tem em casa — EMOHOUSE*", data, produtos agrupados por categoria (sem categoria por último), ordenados por categoria e nome, linha "• Nome — qtd unidade" (sem quantidade, só o nome) e total de produtos no fim. Envio via Web Share API (navigator.share) quando disponível; cancelamento do usuário não copia nada; sem Web Share ou com erro, copia para a área de transferência (navigator.clipboard, com fallback textarea + execCommand, mesma técnica estável da Lista de Compras) e avisa com toast.
• sw.js VERSION v3.9.

REGRAS PARA CONTINUIDADE (somam-se às anteriores):
• Detalhe do produto é consulta: não editar item nem cupom a partir dele além de abrir o cupom existente.
• Seleção de compartilhamento nunca grava no appData; se um dia virar lista salva, é decisão nova do Fábio.
• Mudança na lógica de associação item↔cupom vale para lançamento (v3.5) e detalhe (v3.9) juntos: manter as duas coerentes.

---

## Versão 3.9.1 — Filtros compactos na Visualização rápida (2026-12-18)

Pedido do Fábio, com screenshot no celular: os campos de filtro ocupavam mais da metade da tela e empurravam os itens para baixo; ele pediu tudo muito reduzido, com foco nos itens e os campos menos exagerados.

COMO FICOU:
• Ao abrir a Visualização rápida, os filtros vêm RECOLHIDOS. No topo ficam só título curto, pesquisa compacta e uma faixa enxuta com chip "Filtros", ordenação compacta ao lado, contador "N de M itens" e "Limpar" apenas quando há pesquisa, filtro ou ordenação fora do padrão.
• O chip mostra a quantidade de filtros ativos (ex.: "Filtros • 2") e fica destacado; ao reabrir a tela, ela volta recolhida, mas o contador e o recorte filtrado permanecem. Tocar no chip expande/recolhe a grade com animação discreta (respeita prefers-reduced-motion), aria-expanded/aria-controls e painel inert quando fechado.
• Seletores expandidos mais densos: 40px de altura, fonte menor, rótulos de 10px e grade apertada (2 colunas no celular, 4 no desktop), sem perder legibilidade nem alvo de toque razoável.
• A folha da Visualização rápida usa altura de até 93dvh e a lista flexível ocupa o espaço restante, dominando a tela desde a abertura. Seleção/compartilhamento e tocar no produto para ver notas continuam como na v3.9; todos os filtros/ordenações da v3.8 foram mantidos e o estado segue isolado.
• sw.js VERSION v3.9.1.

REGRA PARA CONTINUIDADE (soma-se às anteriores):
• Na Visualização rápida, controle novo nasce recolhido/compacto ou no chip de filtros; a lista de itens é a protagonista da tela, principalmente no celular.


---

## Versão 3.9.2 — Correção do empilhamento de modais (2026-12-18)

Bug relatado pelo Fábio com screenshot: no detalhe do produto, "Abrir cupom" abria o cupom POR TRÁS do modal do detalhe, e ele só aparecia ao fechar o detalhe.

CAUSA: z-index fixo nas classes — detalhe do produto, confirmação e prompt nasceram com z-[60] e os demais modais com z-50. Quem abria depois não necessariamente ficava na frente; dependia da classe, não da ordem de abertura.

CORREÇÃO (geral, vale para qualquer par empilhável):
• Quem manda agora é a pilha (modalStack): openModal/closeModal chamam restackModals(), que dá a cada modal aberto z-index inline crescente conforme a profundidade (base 50, +10 por nível). O topo fica sempre na frente e o backdrop dele escurece o de baixo. Ao fechar, o z inline é limpo e os restantes são renumerados. Toasts (z-100) continuam acima de tudo.
• Reabrir um modal já aberto o move para o topo da pilha, sem duplicar.
• O modal de baixo nunca é desmontado: rolagem e estado ficam preservados ao revelar. Esc/X fecham só o topo (regra da v3.3.2 mantida, inclusive confirmação/prompt com handler próprio e backdrop que não cancela).
• Backdrop só responde no modal do topo; clique fora nunca fecha a pilha inteira nem modal coberto.
• Pares auditados: cupom sobre detalhe do produto, detalhe sobre Visualização rápida, cupom sobre lista de cupons, confirmação/prompt sobre formulário, tags sobre item. Todos seguem a mesma regra da pilha.
• sw.js VERSION v3.9.2.

REGRA PARA CONTINUIDADE (soma-se às anteriores):
• Modal novo não ganha z-index próprio "para ficar na frente": abrir por openModal já empilha certo. Classe z-* no HTML é só valor inicial antes do primeiro restack.

---

## Versão 4.0 — Tela principal reorganizada (2026-12-18)

Pedido do Fábio ("Tem muita informação"), aprovado com as sugestões do Dollinho: a tela principal respira, sem perder nenhuma função — muda a organização, não a capacidade. Nenhum dado apagado; sync Supabase, offline e modo local intactos.

ANTES → DEPOIS:
• Busca como centro: campo grande e proeminente no topo da lista ("Buscar na despensa...").
• Resumo da casa em uma linha (houseSummary): "N itens · X críticos · Y vencendo em 7 dias" (ou "nenhum crítico · nada vencendo"; vencidos ganham parte própria). Cada parte é tocável e aplica o filtro correspondente (total limpa status/validade; crítico filtra vermelho; vencido/vencendo aplicam o filtro de validade). Atualiza a cada renderItems via houseSummaryData/renderHouseSummary/applyHouseSummaryFilter.
• Três portas de cupom com nome próprio: "Adicionar Cupom Fiscal Manual" (formulário item por item, área de colar recolhida), "Adicionar Cupom Fiscal Automatizado" (abre direto no "Colar cupom inteiro" do script Tampermonkey/conversa, formulário para conferir) e "Adicionar Cupom Fiscal Rapidamente" (antigo Cadastro Rápido, espaço próprio para lançar sem nota; nome+quantidade, código de barras soma sozinho). openReceiptDoor('manual'|'auto') titula o modal e mostra/recolhe receiptPasteBox; abrir cupom pela lista/edição continua mostrando a área de colar.
• Botões recolhidos em grupos combináveis que expandem ao tocar: Consultar (Lista de Compras, Cupons Fiscais, Histórico e movimentações, Compartilhar visíveis), Organizar (Novo Item, Categorias, Tags) e Casa (Configurações, Pessoas e PINs, Sincronização — os dois últimos abrem Configurações já rolando até a seção, ids settingsPeople/settingsSync). Estado aberto/fechado lembrado na sessão (sessionStorage emohouse_group_*), recolhido por padrão.
• Visualização rápida virou olhinho no topo (header), ao lado do botão de tema; saiu da linha de botões grandes.
• Seleção sem botão: checkbox discreto ao lado de cada item, sempre disponível; a barra com Copiar (novo, copyFromMain), Compartilhar, Selecionar visíveis e Limpar só aparece com 1+ item marcado. Compartilhar visíveis/filtrados continua acessível (grupo Consultar na principal; recorte filtrado na Visualização rápida). Seleção segue só em memória, compartilhada entre as telas.
• Arquivos e backup só no menu do nome do usuário/perfil; o menu Gerenciar acabou (grupos absorveram Categorias/Tags).
• Fora "Salvar Agora": salvamento e sincronização são automáticos; indicador de sincronização permanece e a exportação manual continua em Arquivos e backup.
• Filtros da tela principal no espírito recolhido da Visualização rápida: chip "Filtros" com contador de ativos (categoria/subcategoria/tag/status/validade), painel expansível compacto, "Limpar filtros" só com filtro ativo e contador "N de M itens". Busca sempre visível.
• Ações no item sem coluna poluída: toque no nome abre as notas do produto (como antes); notas/editar/excluir ficam atrás de botão discreto de reticências que expande as ações (toggleItemActions, aria-expanded). Ajuste rápido de quantidade com −/+ ao lado da pílula (adjustQty: grava movimentação e log, nunca abaixo de zero, quantidade não numérica avisa e não mexe).
• Modo mercado na Visualização rápida: chip que filtra crítico + atenção (o que falta) e ordena por categoria (quickViewState.market); reversível tocando de novo ou em Limpar, e conta como filtro ativo.
• sw.js VERSION v4.0.

REMOVIDOS (só interface eliminada): ids btnManualSave, btnSelectionMode, manageMenu; função manualSaveWithPrompt. toggleSelectionMode virou compatibilidade (checkbox sempre disponível). Novos ids: houseSummary, homeGroup-consultar/organizar/casa (+botões), mainFiltersLabel, btnClearMainFilters, mainCount, btnCopyMain, receiptPasteBox, quickViewMarketMode, settingsSync, settingsPeople. Novas funções: openReceiptDoor, toggleHomeGroup, restoreHomeGroups, openSettingsSection, houseSummaryData, renderHouseSummary, applyHouseSummaryFilter, mainActiveFilterCount, updateMainFilterChrome, clearMainFilters, toggleItemActions, adjustQty, copyFromMain, toggleMarketMode.

REGRAS PARA CONTINUIDADE (somam-se às anteriores):
• Tela principal: busca, resumo, três portas e itens são protagonistas; função nova nasce recolhida num grupo ou atrás de chip, nunca como botão grande novo sem decisão do Fábio.
• Nada de botão de salvar: salvamento/sync automáticos são o contrato; exportação manual mora em Arquivos e backup, só no menu do perfil.
• Seleção é checkbox + barra contextual; não recriar modo/botão de seleção.

---

## Versão 5.0 — Casa inteligente (2026-12-18)

Escopo fechado com o Fábio (itens 2, 3, 5, 6, 8 das sugestões + WhatsApp formatado + PWA redondo; Alexa fica para versão futura). Todos os itens novos têm interruptor em Configurações → "Casa inteligente" (appData.settings, viajam no sync/JSON). Nenhum dado apagado; nenhum ID/função removido.

INTERRUPTORES E PADRÕES:
• priceWatch (padrão ligado) + priceWatchThreshold (padrão 15%): ao lançar cupom NOVO, cada item é comparado com a compra anterior do mesmo produto (associação por itemId/código/nome, como v3.5/v3.9 — previousPurchasePrice/priceWatchAlerts). Subida acima do limiar gera toast de aviso (até 3 itens + contagem), sem bloquear o lançamento. Sem compra anterior, silêncio.
• Gráfico de preço no detalhe do produto (priceChartHtml, SVG inline sem biblioteca): curva do preço unitário nas compras, pontos com data/valor, mín/máx e primeiro→último. Só aparece com 2+ compras com preço.
• expiryMode (padrão 'ask'): validade opcional de verdade. 'ask' = ao terminar de lançar cupom somando ao estoque, UMA pergunta única (expiryAskModal): "Quer informar a validade dos produtos ou continuar sem informar?" + "Não perguntar de novo" (grava 'never'). Informar abre fluxo rápido item a item, campo vazio = pular, com sugestão pela validade típica da compra anterior (dias entre compra e validade dela aplicados a esta compra; a validade informada é gravada também na linha do cupom, receipts[].items[].expiry, para a próxima sugestão). 'perishables' = pergunta só de perecíveis (tag Perecível ou categoria de perecível). 'never' = nenhuma pergunta e os alertas de validade somem (painel, resumo da casa, selo na Visualização rápida, resumo do mês); o campo continua na edição do item. Por padrão nada de validade é obrigatório.
• undoEnabled (padrão ligado): excluir item, excluir cupom, ajuste −/+ e edição de item mostram toast com "Desfazer" por 8s (snapshot JSON do appData anterior à ação, captureUndo/performUndo; restaurar sincroniza o estado restaurado). Com o interruptor ligado, excluir não pede confirmação; desligado, volta a confirmação onde existia. Atenção: desfazer restaura a base inteira do snapshot — se outra pessoa alterou a base nesses segundos, a restauração prevalece (janela curta, documentado).
• voiceSearch (padrão ligado onde suportado): microfone no campo de busca principal via Web Speech API pt-BR (startVoiceSearch/setupVoiceSearch); sem suporte ou desligado, o botão some. No iPhone/Safari a API geralmente não existe — busca digitada segue normal.
• Resumo do mês (grupo Consultar → "Resumo do mês", monthSummaryModal): mês ou ciclo de orçamento; total gasto, nº de cupons/itens, gasto por estabelecimento, maiores altas de preço do período e validade próxima (respeita expiryMode). computeMonthSummary/buildMonthSummaryText geram os dados e o texto compartilhável (Web Share/copiar) — é a matéria-prima do relatório mensal que o Dollinho conta no chat (agendamento separado).
• Lista de compras formatada pro WhatsApp (buildShoppingWhatsText): título, data, agrupada por categoria com *negrito*, ☐ por item e _(tem: X)_ opcional. Botões WhatsApp (api.whatsapp.com) e Compartilhar (Web Share com fallback copiar) na Lista de Compras.

PWA (Android + iPhone):
• manifest.webmanifest completo: name/short_name/id/start_url/scope relativos (corretos no GitHub Pages), display standalone, theme/background, lang pt-BR, categorias, ícones SVG any (192/512) + maskable (icon-maskable.svg, desenho com margem de segurança). Meta tags iOS: apple-mobile-web-app-capable, status-bar-style, apple-mobile-web-app-title=EMOHOUSE.
• ÍCONES PNG — LIMITAÇÃO HONESTA: o caminho de publicação disponível (github push-files / MCP push_files) só aceita conteúdo texto UTF-8; binário é recusado ("snapshot file is not UTF-8", testado). Por isso: (1) apple-touch-icon 180x180 PNG vai embutido como data URI no <head> do index.html (iPhone usa esse ícone na tela de início); (2) PNGs prontos (icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png) ficam gerados na pasta local do projeto para o Fábio subir manualmente pela interface web do GitHub se quiser o prompt de instalação do Chrome no Android no padrão mais estrito (PNG 192/512 no manifest) — ao subir, basta acrescentar as entradas PNG ao manifest. Com SVG, o "Adicionar à tela inicial" funciona e o app abre standalone/offline; o prompt automático de instalação do Chrome pode variar por aparelho/versão.
• Configurações → "Instalar o app": passo a passo Android (Chrome ⋮ → Instalar app) e iPhone (Safari → Compartilhar → Adicionar à Tela de Início), detectando a plataforma (detectPlatform) para destacar o caminho certo, reconhecendo já-instalado (display-mode standalone/navigator.standalone) e botão "Instalar o EMOHOUSE" quando o navegador oferece beforeinstallprompt.
• sw.js VERSION v5.0, pré-cache inclui icon-maskable.svg.

NOVOS ids: btnVoiceSearch, productModalChart, settingsHouse, setPriceWatch, setPriceWatchThreshold, setExpiryMode, setUndo, setVoiceSearch, settingsInstall, installHelp, btnInstallApp, expiryAskModal, expiryAskBody, monthSummaryModal, monthSummaryBody, monthSummaryModeMonth, monthSummaryModeCycle. Novas funções: undoEnabled, captureUndo, performUndo, toastUndo, previousPurchasePrice, priceWatchAlerts, priceChartPoints, priceChartHtml, isPerishable, expiryCandidates, suggestedExpiry, maybeAskExpiry, neverAskExpiry, showExpiryForm, saveExpiryForm, voiceSearchSupported, setupVoiceSearch, startVoiceSearch, computeMonthSummary, buildMonthSummaryText, renderMonthSummary, setMonthSummaryMode, openMonthSummary, copyTextToClipboard, copyMonthSummary, shareMonthSummary, detectPlatform, isStandaloneApp, installHelpHtml, renderInstallHelp, installApp, buildShoppingWhatsText, checkedShoppingItems, shareShoppingList. toast() ganhou opts {actionLabel, onAction, duration} retrocompatível.

REGRAS PARA CONTINUIDADE (somam-se às anteriores):
• Função nova da "casa inteligente" nasce com interruptor em Configurações → Casa inteligente e padrão documentado aqui.
• Validade nunca é obrigatória nem vira interrogatório: no máximo a pergunta única opcional pós-cupom, respeitando expiryMode.
• Alexa continua fora até decisão do Fábio (versão futura; caminho provável: ponte via lista/Dollinho primeiro, skill própria ou Home Assistant depois).

---

## Versão 5.1 — Refinamentos a partir de prints reais (2026-12-18)

Pedidos do Fábio numerados por ele (1 e 2 juntos; depois 3, 4, 5, 6, 7 e 9 — não há 8), a partir de screenshots do aparelho dele. Nenhum dado apagado; nenhum ID/função removido; sync/offline/local intactos.

COMO FICOU:
• 1/2 Cupons Fiscais legíveis e recolhidos: cartões alternam fundo branco e cinza suave (tons equivalentes no tema escuro), com borda e espaçamento claros. Cada cupom nasce recolhido mostrando só estabelecimento, data/hora, total, nº de itens e "lançado no estoque"; o botão "Detalhes" (aria-expanded/aria-controls, alvo de 44px) expande no lugar — sem re-renderizar a lista, preservando filtros e rolagem — e revela itens, chave de acesso com consulta NFC-e, observações, foto e os botões Editar/Excluir com rótulo escrito. expandedReceiptIds (só em memória) lembra o que está aberto entre renderizações; toggleReceiptDetails alterna sem perder posição.
• 3 Microfone na Visualização rápida: botão de voz dentro do campo de pesquisa (btnVoiceQuickView), mesma infraestrutura e mesmo interruptor voiceSearch da v5.0; falar preenche a busca e filtra na hora. Sem suporte ou com o interruptor desligado, o botão some.
• 4 Menu do usuário: "Arquivos e backup" voltou à cor padrão dos demais itens (texto e ícone cinza como os outros; saiu o azul de destaque).
• 5 Painel Administrativo próprio: a seção Administrativo saiu de dentro de Arquivos e backup (que ficou só com Backup JSON e Relatórios) e virou modal próprio (adminModal, X + Fechar, modalStack), com opção "Painel Administrativo" no menu do usuário logo abaixo de "Arquivos e backup". Todo o conteúdo foi junto: baixar CSV estrutural em lote, upload CSV em lote e zerar base exigindo digitar ZERAR. exportBatchCSV/handleBatchCSVUpload fecham o adminModal. O id filesAdminTitle foi mantido dentro do novo modal.
• 6 Ordem das três portas: Manual, Rapidamente, Automatizado (Automatizado foi para baixo).
• 7 Ditado no Rapidamente: botão "Ditar item" (btnVoiceQuickAdd) grava item e quantidade por voz pt-BR; cada fala vira uma linha no campo de itens para revisão antes de adicionar, e falas seguintes acumulam linhas (appendQuickAddVoiceLine). A tela e o toast de retorno deixam claro que NÃO gera cupom fiscal: estabelecimento, preço, chave e demais informações fiscais não são registrados — só os itens entram no estoque (o log também registra isso). Números por extenso simples são normalizados (normalizeQuickLineNumbers: um..vinte e dezenas redondas, "meia dúzia"=6, "dúzia"=12; "arroz cinco quilos", "cinco quilos de arroz", "detergente dois") e parseQuickLine usa a normalização também para o texto digitado, sem quebrar os formatos antigos. Mesmo interruptor voiceSearch; sem suporte, botão some e a função avisa elegantemente.
• 9 Cartões de item compactos: no celular o cartão virou grade enxuta — nome em cima (alvo de 44px), quantidade/categoria à esquerda e ações à direita na mesma faixa — com margens/paddings menores e sem o espaço vazio do print; botões −/+ cresceram para 44px, checkbox maior, tags só ocupam espaço quando existem. Desktop com padding de célula menor. Visualização rápida também compactou um pouco (altura mínima, paddings e respiros menores). Nenhuma informação foi escondida.
• Voz unificada: startVoiceInput('main'|'quickView'|'quickAdd') com wrappers startVoiceSearch/startQuickViewVoiceSearch/startQuickAddVoice; setupVoiceSearch mostra/esconde os três microfones conforme suporte + interruptor; estado "ouvindo" (classe listening) e erros de permissão tratados igual nos três.
• sw.js VERSION v5.1.

NOVOS ids: adminModal, btnVoiceQuickView, btnVoiceQuickAdd. Novas funções: toggleReceiptDetails, normalizeQuickLineNumbers, voiceEnabled, appendQuickAddVoiceLine, startVoiceInput, startQuickViewVoiceSearch, startQuickAddVoice. Nenhum removido.

REGRAS PARA CONTINUIDADE (somam-se às anteriores):
• Lista de cupons nasce recolhida e alternada; detalhe pesado mora atrás de "Detalhes", nunca empurrando os outros cupons para fora da tela ao abrir a lista.
• Administrativo não volta para dentro de Arquivos e backup sem decisão do Fábio; Arquivos é backup/relatório, Painel Administrativo é lote/manutenção.
• Rapidamente nunca finge ser cupom fiscal: o aviso de que informações fiscais não são registradas faz parte da tela e do retorno.
• Cartão de item compacto é o padrão; controle novo no cartão precisa caber sem voltar a "engordar" o item.

---

## Versão 5.2 — Acesso de verdade: login, offline rotulado, convites e primeiro vínculo sem perda (2026-12-18)

Pedido do Fábio: o login de verdade é a entrada; tirar o login local como caminho normal; offline só como opção "tô sem internet"; adicionar novo usuário via convite da casa; dados locais ao sincronizar sem perder; medidor de armazenamento; e recuperação de senha funcionando, nada para depois. Nenhum dado real alterado; `dados.json` intacto.

ENTRADA:
• Com sessão neste aparelho: PIN por pessoa, como antes ("Quem está acessando?", lembrar última pessoa, PIN único legado com migração).
• Sem sessão: tela de login e-mail/senha. O pseudo-login local por nome saiu da entrada: o nome antigo guardado (`inv_user`) não abre mais o app.
• REMOVIDOS (só os do login local): painel `localPanel`, campo `loginName` e função `login()`. Nenhum outro ID/função removido.
• O modal de importação JSON (`startupModal`) não abre mais sozinho em nenhum fluxo; importar/exportar JSON continua em Arquivos e backup. O elemento foi mantido oculto por compatibilidade de IDs, sem caminho de abertura automática.

OFFLINE:
• Já logado + sem internet: entra com PIN e usa normalmente. Faixa visível na tela principal: "📴 Você está offline — pode usar normalmente, sincroniza quando a internet voltar", indicador 📴 no estado de sincronização, edições geram pendência (`dirty`) e sobem quando a rede volta (evento `online` + polling/foco de sempre).
• Nunca logou neste aparelho: botão discreto "Estou sem internet" na tela de login abre modo local temporário com faixa permanente "Modo local neste aparelho — nada aqui sincroniza ainda" e botão "Entrar na conta" na faixa. Sem PIN fingindo conta; o nome dos registros é "Neste aparelho" ou um nome opcional digitado, que não vira identidade (não grava `inv_user`). O modo é temporário: ao fechar/reabrir, volta para a tela de login (os dados locais ficam no aparelho e o botão reabre o modo).
• Ao entrar na conta a partir do modo local, vale a regra do primeiro vínculo abaixo (escolha sem perda).

CONVITES DA CASA (Adicionar Novo Usuário sem abrir o painel):
• SQL novo no repositório: `schema-supabase-convites.sql` (cópia do desenho das Finanças): tabela `house_invites` + RPC `create_house_invite(p_display_name)` (código de 8 caracteres, validade de 7 dias, uso único) + RPC `redeem_house_invite(p_code, p_display_name)`. O Fábio ainda vai rodar esse SQL no Supabase; até lá o app falha com elegância: "Convites ainda não ativados no servidor" (detecta HTTP 404 / código `PGRST202`), sem quebrar login nem sincronização.
• Configurações → "Pessoas e acesso" (seção renomeada; `settingsPeople` mantido, "Pessoas e PINs neste aparelho" virou subtítulo): lista de membros da casa (`house_members` da casa; se a RLS só deixar ver o próprio vínculo, mostra o que vier, sem erro), botão "Convidar pessoa" (nome opcional via `promptDialog`, POST `/rest/v1/rpc/create_house_invite` com `apikey` + `Bearer`), código + validade de 7 dias na tela, botões copiar/compartilhar texto pronto.
• Login: "Criar conta com convite" abre painel nome + e-mail + senha (olhinho) + código. Fluxo: POST `/auth/v1/signup`; com sessão, POST `/rest/v1/rpc/redeem_house_invite` e segue o fluxo normal (sincronização + oferta de PIN). Se o signup exigir confirmação de e-mail (sem sessão), o app avisa para confirmar, guarda código/nome (`inv_pending_invite`) e orienta entrar depois com "Já tenho conta e código de convite" (campo de código no login; o resgate acontece logo após o login).
• Usuário logado que ainda não é membro da casa vê o painel "Você ainda não entrou na casa" com campo de código para resgatar, em vez de erro seco. Código inválido/expirado/já usado tem mensagem clara.
• Remover membro da casa NÃO foi implementado: não há caminho seguro no app hoje (exigiria RPC/RLS próprios e decisão sobre o que acontece com os dados/PINs da pessoa). Fica registrado como limitação consciente; remoção, se um dia necessária, é pelo painel do Supabase até existir desenho aprovado.

PRIMEIRO LOGIN / DESTINO DOS DADOS LOCAIS (login normal e pós-convite):
• Nuvem vazia (sem itens e sem cupons) → sobe a base local. Local vazio/irrelevante (sem itens e sem cupons) → baixa a nuvem. Ambos com dados reais → modal com 3 escolhas: "Mesclar registros", "Usar dados da nuvem", "Usar dados deste aparelho" (sem fechar no backdrop: a escolha protege os dados), com contagens dos dois lados e botão para baixar cópia JSON deste aparelho antes.
• Antes de substituir qualquer lado, cópia recuperável local em `inv_backup_pre_sync_local_<data>` e `inv_backup_pre_sync_nuvem_<data>` (ponteiro `inv_backup_pre_sync_latest`), com aviso na tela de onde ficou.
• Regras da mescla: une `items`/`receipts`/`movements`/`logs`/`categories`/`tags`/`compendium` por id ou nome normalizado (sem acento/caixa/espaços); mesmo item (id, código de barras ou nome) mantém o da nuvem, sem somar quantidades, e conta como aviso; cupom repetido por id ou chave de acesso fica o da nuvem; subcategorias unidas; `settings` da nuvem vencem; `lastUpdated` = agora. Depois da escolha, o resultado sincroniza.
• Aparelho já vinculado à casa (`inv_linked_house` ou meta de sincronização anterior da mesma casa) NÃO vê esse modal a cada login: segue o comportamento de sempre (mais novo vence, pendência sobe). O modal só aparece em divergência real de primeiro vínculo ou vindo do modo local com dados.

ARMAZENAMENTO:
• Configurações → "Armazenamento neste aparelho": tamanho aproximado da base local (bytes do JSON em `localStorage`, formatado em B/KB/MB), quanto disso é fotos de cupons (quantidade e tamanho), barra de uso e aviso amigável acima de ~3,5 MB sugerindo exportar backup e remover fotos.
• Botão "Remover fotos dos cupons (manter chaves)" em massa, com confirmação e estimativa do espaço liberado (a remoção por cupom continua existindo). Texto na tela: foto é opcional; a chave de acesso de 44 dígitos é o registro durável.

RECUPERAÇÃO DE SENHA (completa, nada para depois):
• "Esqueci minha senha" envia POST `/auth/v1/recover` com `redirect_to` para o endereço do próprio app (`location.origin + location.pathname`), ou seja, o link volta para o app e abre direto a tela "Definir nova senha" — fragmento (`#access_token=...&type=recovery`) e PKCE (`?code=...` com `code_verifier`), com token/código limpos da URL na hora.
• Mensagens claras: e-mail faltando, sem internet, erro do servidor, e limite de e-mails do plano gratuito (HTTP 429 / rate limit: cerca de 2 e-mails por hora, aguardar antes de pedir outro). A mensagem de sucesso avisa que a senha nova vale para Estoque e Finanças (mesma conta) e que os PINs do aparelho não mudam.
• Configurações → Pessoas e acesso ganhou o item de ajuda "Recuperação de senha" explicando o caminho do link e a conta única das duas áreas.
• Para o painel do Supabase (Authentication → URL Configuration), as Redirect URLs exatas dos dois apps são:
  - `https://fabinhooh.github.io/Estoque_EMOHOUSE/`
  - `https://fabinhooh.github.io/Estoque_EMOHOUSE/index.html`
  - `https://fabinhooh.github.io/Soberania-Financeira/`
  - `https://fabinhooh.github.io/Soberania-Financeira/index.html`
  Sem essas URLs cadastradas (e a Site URL apontando para um dos apps), o Supabase pode mandar o link para `localhost` ou recusar o retorno.

VERSÃO E TESTES:
• `sw.js` VERSION v5.2; versão visível na tela de login (v5.2). Zero diálogos nativos (só `confirmDialog`/`promptDialog` próprios).
• Novos IDs: invitePanel, inviteName, inviteEmail, invitePassword, inviteCode, inviteError, btnInviteSignup, joinPanel, joinName, joinCode, joinError, btnJoinHouse, redeemCodeBox, redeemCodeInput, btnBackToLocal, accessBanner, houseMembersList, btnInvitePerson, inviteResult, passwordRecoveryHelp, settingsStorage, storageMeterText, storageMeterBar, storageMeterWarning, btnRemoveAllPhotos, firstSyncModal, firstSyncTitle, firstSyncInfo, btnFirstSyncMerge, btnFirstSyncCloud, btnFirstSyncLocal, btnFirstSyncBackup.
• Novas funções: renderAccessBanner, enterLocalMode, backToLocalMode, toggleRedeemCodeField, isInviteRpcMissing, inviteErrorMessage, getPendingInvite, setPendingInvite, clearPendingInvite, redeemInviteCode, showJoinHousePanel, joinHouseSubmit, logoutFromJoin, inviteSignup, invitePersonFlow, copyInviteText, shareInviteText, loadHouseMembers, renderHouseMembers, dataHasRealRecords, isDeviceLinkedToHouse, markDeviceLinked, decideFirstSync, normalizeRecordName, cloneData, mergeHouseData, savePreSyncBackup, askFirstSyncChoice, chooseFirstSync, downloadPreSyncBackup, applyFirstSyncChoice, formatBytes, storageUsage, renderStorageMeter, removeAllReceiptPhotos, refreshSettingsAccess, proceedAfterAccountAccess, passwordRecoveryRedirectUrl; `Sync.signUp` e `Sync.rpc` novos; erros de `Sync.api`/`Sync.authRequest` agora carregam `status`/`code`.
• Testes (harness Node com stubs de DOM/rede, sem tocar dados reais): sem sessão → login (nome antigo não abre, sem painel local); sessão offline entra com PIN, faixa/indicador offline e edição gerando pendência; modo local rotulado com e sem nome; convite gerar OK e RPC ausente; resgatar OK, código inválido e RPC ausente; login de não-membro → painel da casa → resgate; signup com confirmação de e-mail guardando o código; primeiro login nos 3 cenários + vinculado sem modal + modo local perguntando; mescla sem duplicar/somar com backup pré-sync e sincronização do resultado; medidor calcula, avisa acima de 3,5 MB e remoção de fotos em massa mantém chaves; recuperação com `redirect_to` correto, mensagem de limite e tela "Definir nova senha" com token limpo da URL; lista de membros. `node --check` no script e no `sw.js`; servidor local responde 200.

REGRAS PARA CONTINUIDADE (somam-se às anteriores):
• Entrada sem sessão é sempre conta/convite; modo local é exceção offline rotulada, nunca caminho normal nem identidade.
• Primeiro vínculo nunca substitui um lado sem cópia recuperável e, havendo dados reais dos dois lados, sem escolha explícita da pessoa.
• Convite é o caminho de adicionar pessoa; enquanto o SQL de convites não rodar no Supabase, a mensagem é "Convites ainda não ativados no servidor", sem quebrar o resto.
• Recuperação de senha sempre volta para o próprio app (`origin+pathname`); as Redirect URLs dos dois apps acima são parte do contrato com o painel do Supabase.

---

## Versão 5.3 — Foto de perfil opcional + Parte 3: cupons Despensa ↔ Finanças (2026-12-18)

Lado ESTOQUE EMOHOUSE da Parte 3 (o lado Soberania Financeira segue o mesmo contrato, em paralelo). Mesma conta/casa Supabase; gavetas separadas `house_state` (despensa, `appData`) e `finance_state` (finanças, `db` do Soberania). Nenhum dado real alterado nos testes (stubs); `dados.json` intacto.

FOTO DE PERFIL (opcional):
• Padrão: círculo com a primeira letra do nome e cor consistente por pessoa (`avatarInitial`/`avatarColorFor`/`avatarHtml` — mesma cor em qualquer aparelho, derivada do nome normalizado).
• Configurações → Pessoas e acesso → **Minha foto** (`myAvatarBox`): escolher imagem, enquadrar quadrado (corte central por padrão + zoom/posição por sliders, sem biblioteca; `computeAvatarCropRect`), reduzir para **256×256 JPEG ~0,8 mirando <40KB** (`reduceAvatarImage`, baixa a qualidade se passar) e salvar em `house_members.avatar_data` da **própria** linha (PATCH filtrado por `user_id` + `house_id`). **Nunca guarda a foto original.** Remover volta à inicial (`avatar_data = null`).
• SQL no repositório: `schema-supabase-avatar.sql` (coluna `avatar_data` + policy "members can update own profile" + `grant update (display_name, avatar_data)`). **O Fábio ainda vai rodar esse SQL.** Enquanto a coluna não existir, o app falha com elegância: leitura de membros cai para o select sem `avatar_data` e salvar/remover avisa **“a foto ainda não foi ativada no servidor”**, mantendo a inicial — nada quebra.
• A foto aparece em **Quem está acessando?** (`peopleList`), no **topo/perfil** (`profileAvatar`, ao lado do nome) e na **lista de membros** da casa e de Pessoas e PINs. `loadHouseMembers` lê `avatar_data` junto dos membros e cacheia no aparelho (`inv_avatar_cache`, por nome e por `user_id`) para aparecer offline.

PARTE 3 — DESTINO E DUPLICIDADE (contrato comum dos dois apps):
• Destino do cupom: **Só Finanças / Só Despensa / Ambos**, com **Ambos pré-marcado** e última escolha lembrada no aparelho (`inv_finance_prefs.destination`). No formulário do cupom, radios `receiptDestination`. “Só Finanças” (cupom novo) não lança na despensa nem guarda cupom aqui — só envia/ enfileira a despesa; editar cupom existente com “Só Finanças” salva a edição e envia, sem apagar o cupom da despensa. “Ambos” salva na despensa e envia com o pagamento lembrado.
• **Chave de acesso de 44 dígitos** barra duplicidade nos dois lados: se a chave já existir nas Finanças, não duplica, avisa e marca o selo **“Nas finanças ✓”**. Sem chave, possível duplicidade por **estabelecimento + data + total** pede confirmação explícita antes de duplicar (confirmar envia, negar não grava nada).
• Nota criada nas Finanças (`finance_state.data.notes[]`) usa os campos existentes do Soberania — `{id, date, store, val, key, method, bank, color, photos:[], user}` (`key` é a chave, `color` é a categoria financeira por cor, `user` é o responsável) — mais o snapshot novo: `time` (com segundos), `items:[{name,barcode,qty,price,cat,unit,toPantry}]`, `destination:'finance'|'both'`, `pantryStatus:'sent'|'not-sent'`, `sourceApp:'estoque'`, `sourceReceiptId`. Responsável = pessoa atual; perfil correspondente é criado em `db.profiles` se faltar.
• Cupom no Estoque ganha `receipts[].financeStatus:'sent'|'pending'|''` e `financeNoteId` quando enviado (preservados em edição e migração).

ENVIAR DESPESA PARA FINANÇAS (botão no detalhe do cupom):
• `financeSendModal` pede só o que falta — pagamento/banco/categoria financeira (opcionais, padrão lembrado em `inv_finance_prefs`; categorias vêm de `colorLegends` das Finanças quando online) — e mostra estabelecimento/data/hora/total/itens/responsável.
• **Escrita segura**: relê `finance_state` antes de gravar e grava com trava otimista (`PATCH ...&updated_at=eq.<lido>`); se outro aparelho gravou no meio (0 linhas), relê e reaplica a nota sobre o estado mais novo, sem sobrescrever alterações simultâneas (até 4 tentativas). Atualiza `updated_at`/`updated_by` e `data.lastUpdated`. Gaveta ausente é criada via POST.
• **Offline**: envio entra em fila persistida (`inv_finance_queue`, com snapshot do cupom), selo **“Envio pendente”**, aviso claro; tenta de novo ao voltar a rede (`online`), ao focar/voltar à aba e pelo botão “Tentar enviar”. Possível duplicidade descoberta na fila só é decidida com interação (não duplica em silêncio).
• **Selo ao listar**: abrir Cupons Fiscais consulta as chaves existentes nas Finanças no máximo 1×/min (`refreshFinanceBadges`, cache `inv_finance_keys_cache`), marca `financeStatus:'sent'` dos cupons com chave conhecida e nunca bloqueia a UI offline (usa o cache local).

TAMPERMONKEY:
• `emohouse-nfce.user.js` v1.1.0: botão continua **“🏠 Copiar cupom EMOHOUSE”** e o **contrato do bloco não muda**; descrição, comentário e painel deixam claro que o bloco serve para os dois apps — colar em **Finanças ou Despensa** e escolher o destino lá.

VERSÃO E TESTES:
• `sw.js` VERSION v5.3 (Supabase nunca é cacheado, como sempre); versão visível na tela de login (v5.3). Zero diálogos nativos.
• Novos IDs: profileAvatar, myAvatarBox, myAvatarPreview, avatarFileInput, btnChooseAvatar, btnRemoveAvatar, avatarCropBox, avatarCropFrame, avatarCropImg, avatarZoom, avatarPosX, avatarPosY, btnSaveAvatar, avatarStatus, financeSendModal, financeSendSummary, financeMethod, financeBank, financeColor, btnConfirmFinanceSend. Novas funções: avatarInitial, avatarColorFor, isValidAvatarData, avatarHtml, loadAvatarCache, saveAvatarCache, cacheHouseAvatars, avatarForName, ownAvatarData, setOwnAvatarCache, isAvatarColumnMissing, renderProfileAvatar, computeAvatarCropRect, avatarDataUrlBytes, handleAvatarFile, renderAvatarCropPreview, cancelAvatarCrop, reduceAvatarImage, patchOwnAvatar, saveAvatarFlow, removeAvatarFlow, loadFinancePrefs, saveFinancePrefs, saveReceiptDestination, getReceiptDestinationUI, setReceiptDestinationUI, loadFinanceQueue, saveFinanceQueue, financeQueueHas, loadFinanceKeysCache, saveFinanceKeysCache, financeStatusOf, financeBadgeHtml, financeSendButtonHtml, buildFinanceNoteFromReceipt, findFinanceDuplicate, ensureFinanceDataShape, fetchFinanceState, sendFinanceNote, markReceiptFinance, queueFinanceSend, deliverFinanceSend, sendReceiptToFinanceDirect, processFinanceQueue, openFinanceSend, renderFinanceColorOptions, confirmFinanceSend, refreshFinanceBadges. Nenhum ID/função removido.
• Testes (harness Node com stubs de DOM/rede, sem tocar dados reais): foto inicial/cor consistente, corte central e com zoom/posição, redução 256×256 <40KB, coluna ausente com mensagem elegante e inicial mantida, salvar e remover voltando à inicial; enviar despesa OK com snapshot completo, já enviada por chave sem duplicar, sem chave com duplicidade negada (nada grava) e confirmada (envia), offline enfileira com selo pendente e envia ao voltar, releitura com mudança simultânea simulada preservando a nota do outro aparelho, destino Ambos padrão e última escolha lembrada, selo por cache de chaves. `node --check` no script do app, no `sw.js` e no Tampermonkey; servidor local responde 200 em index/sw/script.

ROTEIRO RESTANTE:
• **Parte 4 — Refinamentos**: polimento dos dois apps a partir do uso real (prints do Fábio/Bruna), acessibilidade, desempenho e ajustes finos de interface nas duas áreas, mantendo o contrato de cupons/foto desta versão.
• **Parte 5 — Unificação**: sistema único **EMOHOUSE** (novo repositório) com login único e áreas Casa, Finanças, Despensa, Automações e Mais. **O hub sempre mostra a escolha de área ao entrar — nunca volta direto para a última área usada.** Cupons/Vouchers dentro de Mais; Automações com cômodos/dispositivos/favoritos (webhooks SEQUEmatic sem abrir página); recuperação de senha com redirects de todas as áreas. Tudo por partes, sem deixar pendências.

REGRAS PARA CONTINUIDADE (somam-se às anteriores):
• Foto de perfil é opcional e reduzida; original nunca é guardado, e sem a coluna no servidor a inicial é o comportamento correto (não é erro do usuário).
• Cupom tem destino explícito (Só Finanças/Só Despensa/Ambos, Ambos padrão, última escolha lembrada); chave de 44 dígitos é a trava de duplicidade entre áreas e, sem chave, estabelecimento+data+total sempre confirma antes de duplicar.
• Escrever na gaveta da outra área exige reler + trava otimista/reaplicar; nunca sobrescrever `finance_state` (nem `house_state`) com cópia velha. Offline enfileira com selo visível, nunca finge que enviou.
• Na unificação (Parte 5), o hub sempre mostra a escolha de área ao entrar, nunca a última área.

---

## Versão 1.0 — Renumeração de lançamento (2026-12-18)

A pedido do Fábio, o Estoque EMOHOUSE (área Mantimentos/Despensa) foi renumerado para **1.0**, na mesma numeração do **Finanças 1.0**, preparando a unificação futura dos dois num projeto só (EMOHOUSE único).

• As versões **v3.0–v5.3** ficam registradas neste dossiê como **pré-lançamento**; o histórico acima não foi reescrito.
• Mudança somente de versão/identidade de lançamento: versão exibida na tela de login **1.0** e `sw.js` VERSION **"1.0"** (nome de cache novo, garantindo a atualização do PWA instalado).
• **Nenhum comportamento, dado, ID ou função foi alterado** nesta renumeração; `dados.json` intacto.
• Próximas versões seguem a numeração 1.x nos dois apps até a unificação.
