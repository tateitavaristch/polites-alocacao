// Seção da aba "prioridades" — regras dinâmicas de aportes e migrações
// (plano de transição, usuário 20/12/2026). O conteúdo é calculado em
// assets/app-07.js a partir da mesma fonte de verdade do Painel/Cockpit.
document.write("<div id=\"tab-content-prioridades\" class=\"space-y-5 hidden\">\n"
  + "<section class=\"card-glass rounded-xl p-4 shadow-lg border border-amber-500/30 space-y-3\">\n"
  + "<div class=\"flex flex-wrap justify-between items-center gap-2\">\n"
  + "<h2 class=\"text-sm font-bold text-white uppercase tracking-wider\">🎯 Prioridades — Aportes &amp; Migrações (regras dinâmicas)</h2>\n"
  + "<span class=\"text-[10px] font-mono text-gray-400\">recalcula a cada realocação, aporte registrado ou alternância da subcarteira</span>\n"
  + "</div>\n"
  + "<div class=\"flex flex-wrap items-end gap-3 text-[11px]\">\n"
  + "<label class=\"text-gray-300\">Valor de aporte novo a distribuir (R$)\n"
  + "<input type=\"number\" min=\"0\" step=\"500\" id=\"prioridades-aporte-valor\" placeholder=\"ex.: 10000\" oninput=\"politesPrioridadesAlterarAporte(this.value)\" class=\"block mt-0.5 w-40 bg-gray-950 border border-emerald-500/40 focus:border-emerald-300 rounded px-2 py-1.5 text-right text-white font-mono outline-none\">\n"
  + "</label>\n"
  + "<span class=\"text-gray-500 pb-1.5\">Simulação pela régua do estágio vigente, em tranches: se o aporte cruzar um portão, a distribuição muda no meio do caminho. Não registra aporte nem move saldos.</span>\n"
  + "</div>\n"
  + "<div id=\"prioridades-dinamico\" class=\"space-y-4 text-xs\">Carregando prioridades…</div>\n"
  + "</section>\n"
  + "</div>\n");
