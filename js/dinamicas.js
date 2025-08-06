// scripts/dinamicas.js - Configuração de dinâmicas do reality show

console.log("=== CARREGANDO DINÂMICAS ===");

// Alternância de tema escuro/claro
const btnTema = document.getElementById("btn-tema-escuro");
const body = document.body;

if (btnTema) {
  btnTema.addEventListener("click", () => {
    body.classList.toggle("tema-escuro");
    localStorage.setItem(
      "tema",
      body.classList.contains("tema-escuro") ? "escuro" : "claro"
    );
    console.log(
      "Tema alterado:",
      body.classList.contains("tema-escuro") ? "escuro" : "claro"
    );
  });
}

if (localStorage.getItem("tema") === "escuro") {
  body.classList.add("tema-escuro");
}

// Botão voltar para participantes.html
const btnVoltar = document.getElementById("btn-voltar");
if (btnVoltar) {
  btnVoltar.addEventListener("click", () => {
    console.log("Voltando para participantes.html");
    window.location.href = "participantes.html";
  });
}

// Elementos do formulário
const form = document.getElementById("form-dinamicas");
const estiloSelect = document.getElementById("estilo-reality");
const provasInput = document.getElementById("provas-rodada");
const eliminacaoCheck = document.getElementById("eliminacao-votacao");
const aliancasCheck = document.getElementById("permitir-aliancas");

// Debug dos elementos
console.log("=== ELEMENTOS ENCONTRADOS ===");
console.log("Formulário:", !!form);
console.log("Estilo Reality:", !!estiloSelect);
console.log("Provas por Rodada:", !!provasInput);
console.log("Eliminação por Votação:", !!eliminacaoCheck);
console.log("Permitir Alianças:", !!aliancasCheck);

// Carregar configurações salvas (se houver)
function carregarConfiguracoes() {
  const configSalva = localStorage.getItem("configuracoes");
  if (configSalva) {
    try {
      const config = JSON.parse(configSalva);
      console.log("Configurações carregadas:", config);

      if (estiloSelect && config.estiloReality) {
        estiloSelect.value = config.estiloReality;
      }
      if (provasInput && config.provasRodada) {
        provasInput.value = config.provasRodada;
      }
      if (eliminacaoCheck && typeof config.eliminacaoVotacao === "boolean") {
        eliminacaoCheck.checked = config.eliminacaoVotacao;
      }
      if (aliancasCheck && typeof config.permitirAliancas === "boolean") {
        aliancasCheck.checked = config.permitirAliancas;
      }

      mostrarFeedback("Configurações anteriores carregadas!", "info");
    } catch (error) {
      console.error("Erro ao carregar configurações:", error);
    }
  }
}

// Mostrar feedback visual
function mostrarFeedback(mensagem, tipo = "success") {
  // Remover feedback anterior
  const feedbackAnterior = document.querySelector(".feedback-dinamicas");
  if (feedbackAnterior) {
    feedbackAnterior.remove();
  }

  // Criar novo feedback
  const feedback = document.createElement("div");
  feedback.className = `feedback-dinamicas feedback-${tipo}`;
  feedback.style.cssText = `
    padding: 12px;
    margin: 10px 0;
    border-radius: 6px;
    font-weight: 500;
    text-align: center;
  `;

  switch (tipo) {
    case "success":
      feedback.style.background = "#d4edda";
      feedback.style.color = "#155724";
      feedback.style.border = "1px solid #c3e6cb";
      break;
    case "error":
      feedback.style.background = "#f8d7da";
      feedback.style.color = "#721c24";
      feedback.style.border = "1px solid #f5c6cb";
      break;
    case "info":
      feedback.style.background = "#d1ecf1";
      feedback.style.color = "#0c5460";
      feedback.style.border = "1px solid #bee5eb";
      break;
    default:
      feedback.style.background = "#fff3cd";
      feedback.style.color = "#856404";
      feedback.style.border = "1px solid #ffeaa7";
  }

  feedback.textContent = mensagem;

  // Inserir após o título
  const titulo = document.querySelector(".dinamicas-title");
  if (titulo) {
    titulo.insertAdjacentElement("afterend", feedback);
  }

  // Remover após 4 segundos
  setTimeout(() => {
    if (feedback.parentNode) {
      feedback.remove();
    }
  }, 4000);
}

// Event listeners para feedback em tempo real
if (estiloSelect) {
  estiloSelect.addEventListener("change", () => {
    const estilos = {
      bbb: "Big Brother Brasil - Formato clássico com paredão",
      "a-fazenda": "A Fazenda - Ambiente rural com atividades específicas",
      survivor: "Survivor - Provas de resistência e estratégia",
      personalizado: "Formato personalizado - Configure como quiser",
    };
    mostrarFeedback(
      `Estilo selecionado: ${estilos[estiloSelect.value] || "Desconhecido"}`,
      "info"
    );
  });
}

if (provasInput) {
  provasInput.addEventListener("change", () => {
    const valor = parseInt(provasInput.value);
    let mensagem = "";
    if (valor === 0) mensagem = "Sem provas - Apenas dinâmicas sociais";
    else if (valor === 1)
      mensagem = "Uma prova por rodada - Formato equilibrado";
    else if (valor >= 2)
      mensagem = `${valor} provas por rodada - Formato intenso`;

    mostrarFeedback(mensagem, "info");
  });
}

if (eliminacaoCheck) {
  eliminacaoCheck.addEventListener("change", () => {
    const mensagem = eliminacaoCheck.checked
      ? "Eliminação por votação ativada"
      : "Eliminação automática (por performance)";
    mostrarFeedback(mensagem, "info");
  });
}

if (aliancasCheck) {
  aliancasCheck.addEventListener("change", () => {
    const mensagem = aliancasCheck.checked
      ? "Alianças permitidas - Jogo mais estratégico"
      : "Alianças proibidas - Jogo individual";
    mostrarFeedback(mensagem, "info");
  });
}

// Formulário de dinâmicas
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    console.log("=== SALVANDO CONFIGURAÇÕES ===");

    // Coleta dos dados
    const configuracoes = {
      estiloReality: estiloSelect ? estiloSelect.value : "bbb",
      provasRodada: provasInput ? parseInt(provasInput.value) : 1,
      eliminacaoVotacao: eliminacaoCheck ? eliminacaoCheck.checked : true,
      permitirAliancas: aliancasCheck ? aliancasCheck.checked : true,
      dataConfiguracao: new Date().toISOString(),
    };

    console.log("Configurações coletadas:", configuracoes);

    // Validações
    if (!configuracoes.estiloReality) {
      mostrarFeedback("Por favor, selecione um estilo de reality", "error");
      return;
    }

    if (configuracoes.provasRodada < 0 || configuracoes.provasRodada > 5) {
      mostrarFeedback("Número de provas deve estar entre 0 e 5", "error");
      return;
    }

    // Salvar no localStorage
    try {
      // Verificar se existem participantes cadastrados
      const participantes = JSON.parse(localStorage.getItem("participantes") || "[]");
      console.log("Participantes encontrados:", participantes.length);
      
      if (participantes.length < 3) {
        mostrarFeedback("❌ É necessário ter pelo menos 3 participantes cadastrados! Volte à página de participantes.", "error");
        setTimeout(() => {
          window.location.href = "participantes.html";
        }, 2000);
        return;
      }

      localStorage.setItem("configuracoes", JSON.stringify(configuracoes));
      console.log("✅ Configurações salvas no localStorage");

      mostrarFeedback("✅ Configurações salvas com sucesso!", "success");

      // Aguardar um pouco antes de redirecionar
      setTimeout(() => {
        console.log("Redirecionando para rodadas.html");
        window.location.href = "rodadas.html";
      }, 1500);
    } catch (error) {
      console.error("❌ Erro ao salvar configurações:", error);
      mostrarFeedback(
        "Erro ao salvar configurações. Tente novamente.",
        "error"
      );
    }
  });
} else {
  console.error("❌ Formulário de dinâmicas não encontrado!");
}

// Carregar configurações ao inicializar
document.addEventListener("DOMContentLoaded", () => {
  console.log("=== PÁGINA DE DINÂMICAS CARREGADA ===");
  carregarConfiguracoes();
});

console.log("=== DINÂMICAS.JS CARREGADO COM SUCESSO ===");
