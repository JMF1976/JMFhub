# Site JMFhub — v1

Site estático (HTML + CSS + JS puro), sem build, sem banco de dados, sem dependências. Pronto para GitHub Pages.

## Páginas
| Arquivo | Conteúdo |
|---|---|
| `index.html` | Início: hero slider, letreiro, portfólio, números, como trabalhamos, pagamento, contato |
| `solucoes.html` | Uma seção por solução (âncoras `#frota`, `#escolar`, `#contabil`, `#sites`, `#landing`, `#admin`) |
| `sobre.html` | A empresa, dados cadastrais, processo |
| `contato.html` | Canais + formulário que monta a mensagem para WhatsApp ou e-mail |
| `privacidade.html` | Política de privacidade (LGPD) |
| `404.html` | Página de erro do GitHub Pages |

## Publicar no GitHub Pages (passo a passo)
1. Crie o repositório (ex.: `jmfhub-site`) e envie todos os arquivos desta pasta para a raiz.
2. GitHub → Settings → Pages → Source: `Deploy from a branch`, branch `main`, pasta `/ (root)`.
3. O arquivo `CNAME` já aponta para `jmfhub.com.br`. Em Settings → Pages confirme o domínio e **verifique o domínio** (Settings da conta → Pages → Add a domain) para evitar sequestro de subdomínio.
4. No Registro.br, aponte o DNS:
   - `A` para `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` de `www` para `SEU-USUARIO.github.io`
5. Depois que o certificado sair, marque **Enforce HTTPS**.

## Segurança e proteção de dados
O que já está no código:
- **Content-Security-Policy** em todas as páginas: só carrega scripts, estilos e fontes do próprio domínio. Nenhum script de terceiros, nenhum estilo inline.
- **Fonte Inter (da ID) hospedada no próprio site** (`fonts/`): o visitante não tem o IP enviado ao Google.
- **Sem cookies, sem rastreadores, sem analytics**: por isso não há banner de cookies. Se adicionar Google Analytics/Meta Pixel, será obrigatório pedir consentimento antes (LGPD) e ajustar a CSP.
- **Formulário sem servidor**: não guarda nada. Valida campos, limita tamanho, remove `<>` e tem campo-isca (honeypot) contra robôs. O texto só segue para o WhatsApp/e-mail que o próprio visitante confirmar.
- Todo link externo com `target="_blank"` usa `rel="noopener noreferrer"`.
- `referrer` restrito e `upgrade-insecure-requests`.
- Nenhuma chave, senha ou token no código. Mantenha assim: o repositório do GitHub Pages é público.

Limites do GitHub Pages (não dá para resolver só com código):
- Não permite configurar cabeçalhos HTTP (HSTS, X-Frame-Options, Permissions-Policy). Se quiser esses cabeçalhos, coloque o **Cloudflare (plano grátis)** na frente do domínio e ative HSTS + regras de cabeçalho.
- Contas: ative **2FA** no GitHub e no Registro.br. No Registro.br ative **DNSSEC** e o **bloqueio de transferência**.
- No repositório: proteja a branch `main` e ative o Dependabot/secret scanning (Settings → Code security).

## Confirmado pelo J (15/12/2026)
- Formas de pagamento: Pix, cartão, boleto e transferência. Frota: licença por contrato e por quantidade de equipamentos (texto do site anterior).
- Status: Frota "Sistema em operação", Ônibus Escolar "Em desenvolvimento".
- Horário de atendimento: segunda a sexta, horário comercial.

## Editar
Cabeçalho e rodapé estão repetidos em cada página. Para mudar texto de uma solução, procure o nome dela nos `.html`. Cores ficam no topo do `style.css`, com os códigos oficiais da ID (Azul Profundo `#2D518D`, Azul Céu `#7BA2CA`, Noite `#050A14`, Névoa `#EEF1F5`). Logo e ícones em `img/`.

## Quando sair o CNPJ
O CNPJ está oculto por enquanto. Para exibir, acrescente `<br>CNPJ 00.000.000/0001-00` depois da razão social no rodapé de cada página e uma linha `<div><dt>CNPJ</dt><dd>...</dd></div>` em "Dados da empresa" no `sobre.html`.
