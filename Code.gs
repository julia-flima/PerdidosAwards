/**
 * PERDIDO AWARDS 2026 — Backend de votação (Google Apps Script)
 *
 * Cole este arquivo em Extensões > Apps Script da sua Planilha Google
 * e publique como App da Web (Executar como: Eu / Acesso: Qualquer pessoa).
 *
 * Cada voto vira uma linha na aba ativa:
 *   Data/Hora | Votante | 43 categorias (na ordem) | ID do Voto
 */

// As 43 categorias — nomes e ordem IDÊNTICOS aos do index.html
const CATEGORIAS = [
  "Melhor farmador de aura",
  "Melhor figurino",
  "Melhor cabulador de aula",
  "Melhor trancador de matéria",
  "Melhor larper",
  "Melhor ragebait",
  "Melhor treta do ano",
  "Melhor crime cometido durante o ano",
  "Melhor frase marcante",
  "Melhor piada/bordão",
  "Melhor meme",
  "Melhor música",
  "Melhor assobiador",
  "Melhor nerd",
  "Melhor autista",
  "Melhor doido",
  "Melhor entrosa (who is he)",
  "Melhor casal",
  "Melhor gestão",
  "Melhor cagão (no sentido de sorte)",
  "Melhor cagão (no sentido literal)",
  "Melhor motorista",
  "Melhor ocupante do porta-malas",
  "Melhor furador de filas",
  "Melhor almoço",
  "Melhor matéria",
  "Melhor massacre (prova mais difícil)",
  "Melhor professor",
  "Melhor professor de PEA3100",
  "Melhor fã da Anna Reali",
  "Melhor futura vítima do Tausk",
  "Melhor optativa",
  "Melhor foto",
  "Melhor nordestino",
  "Melhor programador",
  "Melhor Vibecoder",
  "Melhor segurador de fila de Bandeco",
  "Melhor desastre na usp",
  "Pessoa que mora mais longe da usp",
  "Melhor António Fêlix",
  "Melhor mulher \"maluca\"",
  "Prêmio Edson Vargas",
  "Troféu Gengis Khan de Maior Mongol"
];

const CABECALHO = ["Data/Hora", "Votante"].concat(CATEGORIAS, ["ID do Voto"]);
const FUSO = "America/Sao_Paulo";
const MAX_LEN = 500;

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000); // espera até 30 s se várias pessoas votarem juntas

    if (!e || !e.postData || !e.postData.contents) {
      return json_({ ok: false, error: "Nenhum dado recebido" });
    }

    const data = JSON.parse(e.postData.contents);
    const votos = data.votos || {};
    const id = limpar_(data.id || "");

    // Evita voto duplicado se o site reenviar o mesmo envio (retry de rede)
    const cache = CacheService.getScriptCache();
    if (id && cache.get("voto_" + id)) {
      return json_({ ok: true, duplicate: true });
    }

    const valores = CATEGORIAS.map(function (cat) { return limpar_(votos[cat]); });
    if (valores.every(function (v) { return v === ""; })) {
      return json_({ ok: false, error: "Preencha pelo menos 1 categoria" });
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // Cria o cabeçalho automaticamente se a aba estiver vazia
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(CABECALHO);
      sheet.getRange(1, 1, 1, CABECALHO.length)
        .setFontWeight("bold")
        .setBackground("#7a0b15")
        .setFontColor("#f7e27c");
      sheet.setFrozenRows(1);
    }

    const agora = Utilities.formatDate(new Date(), FUSO, "dd/MM/yyyy HH:mm:ss");
    const votante = limpar_(data.votante) || "Anônimo";

    sheet.appendRow([agora, votante].concat(valores, [id]));
    SpreadsheetApp.flush();

    if (id) cache.put("voto_" + id, "1", 21600); // lembra o ID por 6 h

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    lock.releaseLock();
  }
}

// Abrir a URL no navegador mostra que o App da Web está no ar
function doGet() {
  return json_({ ok: true, msg: "Perdido Awards 2026 — a Academia está recebendo votos 🏆🖨️" });
}

// Texto limpo, curto e sem risco de virar fórmula na planilha
function limpar_(v) {
  if (v === null || v === undefined) return "";
  let s = String(v).replace(/[\r\n\t]+/g, " ").trim().slice(0, MAX_LEN);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
