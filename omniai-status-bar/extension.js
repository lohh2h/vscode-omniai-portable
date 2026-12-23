const vscode = require("vscode");
const http = require("http");

function dotFor(percent, connected) {
  if (!connected) return "⚪";
  if (percent >= 65) return "🟢";
  if (percent >= 30) return "🟡";
  return "🔴";
}

function fetchStatus() {
  return new Promise((resolve) => {
    const req = http.get("http://127.0.0.1:20127/api/public-status", { timeout: 2500 }, (res) => {
      let raw = "";
      res.on("data", (c) => (raw += c));
      res.on("end", () => {
        try {
          resolve(JSON.parse(raw));
        } catch {
          resolve({ online: false });
        }
      });
    });
    req.on("error", () => resolve({ online: false }));
    req.on("timeout", () => {
      req.destroy();
      resolve({ online: false });
    });
  });
}

function activate(context) {
  // Abre limpo (barra lateral recolhida) quando não houver pasta aberta
  if (!vscode.workspace.workspaceFolders || vscode.workspace.workspaceFolders.length === 0) {
    setTimeout(() => {
      vscode.commands.executeCommand("workbench.action.closeSidebar");
    }, 300);
  }

  const item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 1000);
  item.command = "omniai.openDashboard";
  item.text = "🟡 OmniAI ...";
  item.show();

  const cmd = vscode.commands.registerCommand("omniai.openDashboard", () => {
    refresh();
  });

  async function refresh() {
    const data = await fetchStatus();
    if (!data || !data.online) {
      item.text = "🔴 OmniAI Offline";
      const md = new vscode.MarkdownString(
        "**OmniAI — Servidor Offline**\n\nClique para abrir o painel ou reinicie pelo `Iniciar-VSCode-9Router.exe`."
      );
      item.tooltip = md;
      return;
    }

    const mainDot = data.overallPercent >= 65 ? "🟢" : data.overallPercent >= 30 ? "🟡" : "🔴";
    const activeParts = (data.providers || [])
      .filter((p) => p.connected)
      .slice(0, 2)
      .map((p) => `${dotFor(p.percent, true)} ${p.label} ${p.percent}%`);

    if (activeParts.length > 0) {
      item.text = `${activeParts.join(" | ")} | ⚡ ${data.modelsCount} IAs`;
    } else {
      item.text = `${mainDot} OmniAI ${data.overallPercent}% | ⚡ ${data.modelsCount} IAs`;
    }

    const lines = [
      `### ⚡ OmniAI — Rodízio Automático (\`gratis\`)`,
      ``,
      `| Provedor | Status | Disponível |`,
      `|:---|:---:|---:|`,
    ];

    for (const p of data.providers || []) {
      const statusText = !p.connected
        ? "⚪ Sem API Key"
        : p.rateLimited
          ? "🟡 Em pausa (limite)"
          : "🟢 Ativo";
      lines.push(`| **${p.label}** | ${statusText} | **${p.percent}%** |`);
    }

    lines.push(
      ``,
      `---`,
      `🔄 **Modelos no rodízio:** \`${data.modelsCount}\` IAs grátis`,
      `🔑 **Provedores ativos:** \`${data.connectedProviders}/${data.totalProviders || 7}\``,
      `🕒 **Atualizado:** ${new Date().toLocaleTimeString("pt-BR")}`
    );

    const md = new vscode.MarkdownString(lines.join("\n"));
    md.isTrusted = true;
    item.tooltip = md;
  }

  refresh();
  const timer = setInterval(refresh, 5000);

  context.subscriptions.push(item, cmd, { dispose: () => clearInterval(timer) });
}

function deactivate() {}

module.exports = { activate, deactivate };
