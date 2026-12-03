# 🏆 Perdido Awards 2026 — Votação Oficial

Site de votação (HTML/CSS/JS puros, sem build) + backend gratuito em Google Apps Script que grava os votos numa Planilha Google.

| Arquivo | O que é |
|---|---|
| `index.html` | O site inteiro (é ele que vai pro GitHub Pages) |
| `poster.jpg` | Arte oficial exibida no Hero (se faltar, aparece um fallback dourado) |
| `Code.gs` | Código do Google Apps Script que recebe os votos |

---

## 1) Planilha Google + Apps Script (5 min)

1. Acesse **sheets.new** e crie uma planilha (ex.: "Perdido Awards 2026 – Votos"). Deixe a primeira aba **vazia**: o cabeçalho é criado sozinho no primeiro voto.
2. Na planilha, vá em **Extensões → Apps Script**.
3. Apague o conteúdo do `Código.gs` e **cole todo o conteúdo do arquivo `Code.gs`** deste repositório. Salve (💾).
4. Clique em **Implantar → Nova implantação**.
   - Engrenagem ⚙️ → tipo **App da Web**
   - **Executar como:** Eu
   - **Quem pode acessar:** **Qualquer pessoa**
   - Clique em **Implantar** e autorize o acesso (se aparecer "O Google não verificou este app": *Avançado → Acessar projeto*).
5. Copie a **URL do App da Web** (termina em `/exec`).
6. Abra o `index.html` e troque a linha do topo do `<script>`:
   ```js
   const SCRIPT_URL = "COLE_SUA_URL_DO_APPS_SCRIPT_AQUI";
   ```
   pela sua URL, por exemplo:
   ```js
   const SCRIPT_URL = "https://script.google.com/macros/s/AKfy.../exec";
   ```

> Teste rápido: abrir a URL `/exec` no navegador deve mostrar `{"ok":true,...}`.
>
> Se você editar o `Code.gs` depois, vá em **Implantar → Gerenciar implantações → ✏️ → Versão: Nova versão** para a URL continuar a mesma.

Enquanto `SCRIPT_URL` estiver com o texto padrão, o site roda em **modo demonstração**: mostra a tela de confirmação e oferece o download do JSON dos votos, sem enviar nada.

## 2) Publicar no GitHub Pages

1. Suba `index.html` e `poster.jpg` para a raiz do repositório (branch `main`).
2. No GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
3. Em 1–2 minutos o site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`. Mande o link no WhatsApp. 🎉

## Ajustes rápidos (no topo do `<script>` do `index.html`)

- `SCRIPT_URL`: URL do App da Web.
- `COUNTDOWN_TARGET`: fim da contagem (`"2026-12-04T00:00:00-03:00"`). Para mudar a hora, troque só o `00:00:00`.
- `YT_VIDEO_ID`: música de fundo em loop (`b3m9G4gADPQ`).
- `CATEGORIAS`: as 43 categorias. **Se mudar algum nome, mude igual no `Code.gs`**, porque o script grava cada coluna pelo nome.

## Como funciona

- **Música:** a tela de convite exige um clique (os navegadores bloqueiam autoplay com som). O clique inicia o player do YouTube, que fica invisível, sem controles e em loop. Se o navegador pausar o vídeo, o site dá play de novo.
- **Rascunho:** tudo o que é digitado fica salvo no `localStorage` e volta se a página for recarregada. É apagado depois do envio.
- **Envio:** `POST` com `Content-Type: text/plain` (sem preflight CORS). Cada voto leva um ID único, e o `Code.gs` ignora reenvios repetidos e usa `LockService` para votos simultâneos.
- **Planilha:** cada voto vira uma linha `Data/Hora (São Paulo) | Votante | 43 categorias | ID do Voto`.
