// RodyReality - Sistema BBB com IA e Narrativas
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
  });
}

if (localStorage.getItem("tema") === "escuro") {
  body.classList.add("tema-escuro");
}

// Botão voltar para dinamicas.html
const btnVoltar = document.getElementById("btn-voltar");
if (btnVoltar) {
  btnVoltar.addEventListener("click", () => {
    window.location.href = "dinamicas.html";
  });
}

// Estado do jogo - Formato BBB
let rodadaAtual = 1;
let participantesAtivos = [];
let configuracoes = {};
let faseAtual = "inicio"; // inicio, narrativa, prova-lider, indicacao, prova-anjo, paredao, votacao, eliminacao
let liderAtual = null;
let anjoAtual = null;
let indicadosLider = [];
let salvoAnjo = null;
let eventosSemanais = [];

// Sistema de IA para BBB
class BBBEngine {
  constructor() {
    this.narrativas = [
      "formou uma aliança estratégica",
      "teve um conflito sobre organização da casa",
      "revelou segredos sobre outros participantes",
      "mostrou liderança nas tarefas domésticas",
      "ficou emocionado(a) lembrando da família",
      "causou polêmica durante o almoço",
      "demonstrou habilidades culinárias",
      "teve discussão sobre estratégias de jogo",
      "se isolou dos outros participantes",
      "criou tensão no grupo",
      "mostrou vulnerabilidade emocional",
      "surpreendeu com atitude inesperada",
    ];
  }

  // Usar características definidas pelo usuário
  calcularChanceProva(participante, tipoProva) {
    let base = 50;

    switch (tipoProva) {
      case "resistencia":
      case "fisica":
        base = participante.resistencia || 50;
        break;
      case "estrategia":
      case "mental":
        base = participante.estrategia || 50;
        break;
      case "sorte":
        base = 50; // Prova de sorte é igual para todos
        break;
      case "geral":
        base =
          ((participante.carisma || 50) +
            (participante.estrategia || 50) +
            (participante.resistencia || 50)) /
          3;
        break;
    }

    // Modificadores por personalidade
    const bonus = this.getBonusPersonalidade(
      participante.personalidade,
      tipoProva
    );
    base = Math.min(Math.max(base * bonus, 5), 95);

    return base;
  }

  getBonusPersonalidade(personalidade, tipoProva) {
    const modificadores = {
      competitivo: {
        fisica: 1.3,
        resistencia: 1.3,
        mental: 1.1,
        estrategia: 1.1,
      },
      estrategico: {
        mental: 1.4,
        estrategia: 1.4,
        fisica: 0.9,
        resistencia: 0.9,
      },
      carismático: {
        mental: 1.1,
        estrategia: 1.1,
        fisica: 1.0,
        resistencia: 1.0,
      },
      rebelde: { fisica: 0.8, mental: 0.8, resistencia: 0.8, estrategia: 0.8 },
      cauteloso: {
        fisica: 0.9,
        mental: 1.2,
        resistencia: 0.9,
        estrategia: 1.2,
      },
      impulsivo: {
        fisica: 1.2,
        resistencia: 1.2,
        mental: 0.8,
        estrategia: 0.7,
      },
    };

    return modificadores[personalidade]?.[tipoProva] || 1.0;
  }

  // Gerar narrativas da semana
  gerarNarrativas(participantes) {
    const eventos = [];
    const ativos = participantes.filter((p) => p.ativo);

    // 3-5 eventos por semana
    const numEventos = Math.floor(Math.random() * 3) + 3;

    for (let i = 0; i < numEventos && i < ativos.length; i++) {
      const participante = ativos[Math.floor(Math.random() * ativos.length)];
      const narrativa =
        this.narrativas[Math.floor(Math.random() * this.narrativas.length)];

      // Evitar repetir participante na mesma semana
      if (!eventos.some((e) => e.includes(participante.nome))) {
        eventos.push(`📖 ${participante.nome} ${narrativa}`);
      }
    }

    return eventos;
  }

  // IA para indicação única do Líder (1 pessoa apenas)
  indicacaoLider(lider, candidatos) {
    if (candidatos.length === 0) return null;

    let escolhido;

    switch (lider.personalidade) {
      case "estrategico":
        // Indica maior ameaça estratégica
        escolhido = candidatos.reduce((a, b) =>
          (a.estrategia || 50) > (b.estrategia || 50) ? a : b
        );
        break;
      case "competitivo":
        // Indica o mais forte fisicamente
        escolhido = candidatos.reduce((a, b) =>
          (a.resistencia || 50) > (b.resistencia || 50) ? a : b
        );
        break;
      case "carismático":
        // Indica o menos carismático
        escolhido = candidatos.reduce((a, b) => 
          (a.carisma || 50) < (b.carisma || 50) ? a : b
        );
        break;
      case "rebelde":
      case "impulsivo":
        // Indicação mais aleatória
        escolhido = candidatos[Math.floor(Math.random() * candidatos.length)];
        break;
      default:
        escolhido = candidatos[Math.floor(Math.random() * candidatos.length)];
    }

    return escolhido;
  }

  // IA para decisão do Anjo (IMUNIZAR alguém ANTES das indicações)
  decisaoAnjo(anjo, candidatos) {
    if (candidatos.length === 0) return null;
    
    // O anjo NÃO pode imunizar a si mesmo
    const candidatos_validos = candidatos.filter(p => p.nome !== anjo.nome && !p.imune && !p.lider);
    if (candidatos_validos.length === 0) return null;

    let imunizado;

    switch (anjo.personalidade) {
      case "estrategico":
        // Imuniza quem pode ser aliado útil
        imunizado = candidatos_validos.reduce((a, b) =>
          (a.estrategia || 50) > (b.estrategia || 50) ? a : b
        );
        break;
      case "carismático":
        // Imuniza o mais carismático (proteção)
        imunizado = candidatos_validos.reduce((a, b) =>
          (a.carisma || 50) > (b.carisma || 50) ? a : b
        );
        break;
      case "cauteloso":
        // Imuniza o menos ameaçador (estratégia defensiva)
        imunizado = candidatos_validos.reduce((a, b) => {
          const ameacaA = (a.estrategia || 50) + (a.resistencia || 50);
          const ameacaB = (b.estrategia || 50) + (b.resistencia || 50);
          return ameacaA < ameacaB ? a : b;
        });
        break;
      case "impulsivo":
      case "rebelde":
        // Decisão emocional/aleatória
        imunizado = candidatos_validos[Math.floor(Math.random() * candidatos_validos.length)];
        break;
      default:
        imunizado = candidatos_validos[Math.floor(Math.random() * candidatos_validos.length)];
    }

    return imunizado;
  }

  // IA para votação da casa
  votacaoDaCasa(todos, candidatos) {
    if (candidatos.length === 0) return null;
    
    // A casa tende a votar em quem é menos carismático ou mais ameaçador
    let pontuacoes = candidatos.map(p => {
      const carisma = p.carisma || 50;
      const estrategia = p.estrategia || 50;
      const ameaca = estrategia;
      const antipatia = 100 - carisma;
      
      // Quanto maior a pontuação, mais chance de ser votado pela casa
      const pontuacao = (ameaca * 0.6) + (antipatia * 0.4) + (Math.random() * 20);
      
      return {
        participante: p,
        pontuacao: pontuacao
      };
    });
    
    // Ordenar por pontuação (maior pontuação = mais votado)
    pontuacoes.sort((a, b) => b.pontuacao - a.pontuacao);
    
    return pontuacoes[0].participante;
  }

  // Simular votação do público (para ELIMINAR)
  simularVotacao(paredao) {
    if (paredao.length === 0) return [];

    // Chance de eliminação baseada no INVERSO do carisma
    let totalPeso = 0;
    const resultados = paredao.map((p) => {
      // Quanto menor o carisma, maior a chance de eliminação
      const pesoEliminacao = 110 - (p.carisma || 50);
      totalPeso += pesoEliminacao;
      return { ...p, pesoEliminacao };
    });

    // Calcular porcentagens
    return resultados.map((p) => ({
      ...p,
      porcentagemVoto: Math.round((p.pesoEliminacao / totalPeso) * 100),
    }));
  }
}

// Instância da IA
const bbbIA = new BBBEngine();

// Função para iniciar a final do BBB
function iniciarFinalBBB() {
  const finalistas = participantesAtivos.filter(p => p.ativo);
  
  adicionarLog("🏆 GRANDE FINAL DO BIG BROTHER BRASIL!", "final");
  adicionarLog(`🎉 Os 3 finalistas são: ${finalistas.map(p => p.nome).join(", ")}`, "final");
  adicionarLog("🗳️ O público vai votar para ESCOLHER o campeão!", "final");
  
  // Definir fase como final
  faseAtual = "final";
  
  // Limpar status especiais
  finalistas.forEach(p => {
    p.lider = false;
    p.anjo = false;
    p.paredao = false;
    p.imune = false;
  });
  
  // Configurar interface para final
  const btnEliminacao = document.getElementById("btn-eliminacao");
  const btnVotacao = document.getElementById("btn-votacao");
  const btnProva = document.getElementById("btn-iniciar-prova");
  const btnProxima = document.getElementById("btn-proxima-rodada");
  
  // Desabilitar botões não utilizados na final
  if (btnProva) {
    btnProva.disabled = true;
    btnProva.style.opacity = "0.5";
  }
  if (btnProxima) {
    btnProxima.disabled = true;
    btnProxima.style.opacity = "0.5";
  }
  if (btnEliminacao) {
    btnEliminacao.disabled = true;
    btnEliminacao.style.opacity = "0.5";
  }
  
  // Configurar botão da votação final
  if (btnVotacao) {
    btnVotacao.textContent = "🗳️ Votação Final";
    btnVotacao.disabled = false;
    btnVotacao.style.background = "#FFD700"; // Dourado para final
    btnVotacao.style.color = "#000";
    btnVotacao.style.opacity = "1";
  }
  
  renderParticipantesAtivos();
  atualizarInterface();
  
  setTimeout(() => {
    adicionarLog("🎯 Clique em '🗳️ Votação Final' para o público escolher o campeão!", "final");
    adicionarLog("🏆 O mais votado será o grande vencedor do BBB!", "final");
  }, 2000);
}

// Função para executar a votação final
function executarVotacaoFinal() {
  const finalistas = participantesAtivos.filter(p => p.ativo);
  
  if (finalistas.length !== 3) {
    adicionarLog("❌ Erro: Deve haver exatamente 3 finalistas!", "erro");
    return;
  }
  
  adicionarLog("🗳️ VOTAÇÃO FINAL EM ANDAMENTO!", "final");
  adicionarLog("👑 O público está votando para ESCOLHER o campeão!", "final");
  
  // Simular votação baseada no carisma e estratégia para ESCOLHER o vencedor
  let votacao = finalistas.map(p => {
    const carisma = p.carisma || 50;
    const estrategia = p.estrategia || 50;
    
    // Para ESCOLHER o campeão: maior carisma + estratégia = mais votos
    const popularidade = (carisma * 0.7) + (estrategia * 0.3) + (Math.random() * 20);
    
    return {
      participante: p,
      porcentagem: Math.max(15, Math.min(60, popularidade)) // Entre 15% e 60%
    };
  });
  
  // Normalizar porcentagens para somar 100%
  const total = votacao.reduce((sum, v) => sum + v.porcentagem, 0);
  votacao = votacao.map(v => ({
    ...v,
    porcentagem: Math.round((v.porcentagem / total) * 100)
  }));
  
  // Ajustar para somar exatamente 100%
  const soma = votacao.reduce((sum, v) => sum + v.porcentagem, 0);
  if (soma !== 100) {
    votacao[0].porcentagem += (100 - soma);
  }
  
  // Encontrar campeão (maior porcentagem)
  const campeao = votacao.reduce((max, v) => 
    v.porcentagem > max.porcentagem ? v : max
  );
  
  // Ordenar por posição
  votacao.sort((a, b) => b.porcentagem - a.porcentagem);
  
  setTimeout(() => {
    adicionarLog("📊 RESULTADO DA VOTAÇÃO FINAL:", "final");
    votacao.forEach((v, index) => {
      const posicao = index === 0 ? "🏆" : index === 1 ? "🥈" : "🥉";
      const lugar = index === 0 ? "CAMPEÃO" : index === 1 ? "2º lugar" : "3º lugar";
      adicionarLog(
        `${posicao} ${v.participante.nome}: ${v.porcentagem}% - ${lugar}`,
        index === 0 ? "vencedor" : "final"
      );
    });
    
    // Marcar apenas o campeão como ativo, outros como eliminados
    participantesAtivos.forEach(p => {
      if (p.nome === campeao.participante.nome) {
        p.ativo = true;
        p.campeao = true;
      } else {
        p.ativo = false;
      }
    });
    
    setTimeout(() => {
      adicionarLog("🏆🏆🏆 TEMOS UM CAMPEÃO! 🏆🏆🏆", "vencedor");
      adicionarLog(`👑 ${campeao.participante.nome.toUpperCase()} É O GRANDE CAMPEÃO DO BIG BROTHER BRASIL!`, "vencedor");
      adicionarLog(`🎉 Com ${campeao.porcentagem}% dos votos do público!`, "vencedor");
      adicionarLog(`🥈 ${votacao[1].participante.nome} ficou em 2º lugar com ${votacao[1].porcentagem}%`, "final");
      adicionarLog(`🥉 ${votacao[2].participante.nome} ficou em 3º lugar com ${votacao[2].porcentagem}%`, "final");
      
      renderParticipantesAtivos();
      
      // Desabilitar todos os botões
      const botoes = document.querySelectorAll(".btn-acao");
      botoes.forEach(btn => btn.disabled = true);
      
      adicionarLog("🎉 REALITY SHOW ENCERRADO! Obrigado por assistir!", "final");
      
    }, 2000);
    
  }, 3000);
}

// Função para resetar estado da rodada
function resetarRodada() {
  // Limpar status especiais
  participantesAtivos.forEach((p) => {
    if (p.ativo) {
      p.lider = false;
      p.anjo = false;
      p.paredao = false;
      p.imune = false;
      p.porcentagemVoto = 0;
    }
  });
  
  // Resetar variáveis globais
  liderAtual = null;
  anjoAtual = null;
  indicadosLider = [];
  salvoAnjo = null;
  faseAtual = "inicio";
  
  atualizarInterface();
  renderParticipantesAtivos();
}

// Função para obter ícone da personalidade
function getPersonalidadeIcon(personalidade) {
  const icons = {
    'estratégico': '🧠',
    'carismático': '✨',
    'resistente': '💪',
    'provocador': '🔥',
    'impulsivo': '⚡',
    'cauteloso': '🛡️',
    'rebelde': '😈',
    'diplomático': '🤝',
    'competitivo': '🏆',
    'social': '👥'
  };
  
  return icons[personalidade] || '🧠';
}

// Função de debug para verificar localStorage
function debugLocalStorage() {
  console.log("=== DEBUG LOCALSTORAGE ===");
  console.log("Todas as keys:", Object.keys(localStorage));
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    const value = localStorage.getItem(key);
    console.log(`${key}:`, value);
  }
  
  // Teste específico para participantes
  const participantesData = localStorage.getItem("participantes");
  console.log("Dados de participantes (raw):", participantesData);
  
  if (participantesData) {
    try {
      const parsed = JSON.parse(participantesData);
      console.log("Dados de participantes (parsed):", parsed);
      console.log("Tipo:", typeof parsed);
      console.log("É array:", Array.isArray(parsed));
      console.log("Comprimento:", parsed.length);
    } catch (e) {
      console.error("Erro ao fazer parse dos participantes:", e);
    }
  }
}

function carregarDados() {
  console.log("=== CARREGANDO DADOS ===");
  console.log("DOM ready:", document.readyState);
  
  // Fazer debug primeiro
  debugLocalStorage();
  
  try {
    // Carregar dados diretamente
    const participantesData = localStorage.getItem("participantes");
    const configuracoesData = localStorage.getItem("configuracoes");
    
    console.log("=== DADOS BRUTOS ===");
    console.log("participantesData:", participantesData);
    console.log("configuracoesData:", configuracoesData);

    // Parse com verificação
    if (!participantesData || participantesData === "[]" || participantesData === "") {
      console.log("❌ ERRO: Nenhum dado de participantes encontrado");
      alert("Nenhum participante encontrado. Redirecionando para a página de participantes.");
      setTimeout(() => {
        window.location.href = "participantes.html";
      }, 2000);
      return;
    }

    participantesAtivos = JSON.parse(participantesData);
    configuracoes = JSON.parse(configuracoesData || "{}");

    console.log("=== DADOS PROCESSADOS ===");
    console.log("participantesAtivos:", participantesAtivos);
    console.log("Tipo dos participantes:", typeof participantesAtivos);
    console.log("É array:", Array.isArray(participantesAtivos));
    console.log("Número de participantes:", participantesAtivos ? participantesAtivos.length : "undefined");

    // Verificação mais específica
    if (!Array.isArray(participantesAtivos)) {
      console.log("❌ ERRO: participantesAtivos não é um array");
      throw new Error("Dados de participantes inválidos - não é um array");
    }

    if (participantesAtivos.length === 0) {
      console.log("❌ ERRO: Array de participantes está vazio");
      throw new Error("Array de participantes está vazio");
    }

    if (participantesAtivos.length < 3) {
      console.log(`❌ ERRO: Apenas ${participantesAtivos.length} participantes encontrados`);
      alert(`Erro: É necessário ter pelo menos 3 participantes para iniciar as rodadas. Encontrados: ${participantesAtivos.length}`);
      setTimeout(() => {
        window.location.href = "participantes.html";
      }, 2000);
      return;
    }

    // Inicializar propriedades do jogo
    participantesAtivos = participantesAtivos.map((p) => ({
      ...p,
      ativo: true,
      lider: false,
      anjo: false,
      paredao: false,
      imune: false,
      porcentagemVoto: 0,
    }));

    console.log("✅ SUCESSO: Participantes inicializados:", participantesAtivos);
    console.log(`✅ SUCESSO: ${participantesAtivos.length} participantes prontos para o jogo`);

    // Verificar se os elementos DOM existem antes de renderizar
    const listaElement = document.getElementById("lista-ativos");
    if (!listaElement) {
      console.error("❌ ERRO: Elemento lista-ativos não encontrado no DOM");
      throw new Error("Elemento lista-ativos não encontrado");
    }

    renderParticipantesAtivos();
    atualizarInterface();
    adicionarLog(
      `🏠 BIG BROTHER BRASIL INICIADO! ${participantesAtivos.length} participantes na casa!`,
      "inicio"
    );
    
    console.log("✅ SUCESSO: Página carregada com sucesso!");

  } catch (error) {
    console.error("❌ ERRO FATAL ao carregar dados:", error);
    console.error("Stack trace:", error.stack);
    console.log("Dados que causaram erro:", localStorage.getItem("participantes"));
    
    alert(
      `Erro ao carregar participantes: ${error.message}\nRedirecionando para a página de participantes.`
    );
    setTimeout(() => {
      window.location.href = "participantes.html";
    }, 3000);
  }
}

// Renderizar participantes com informações detalhadas
function renderParticipantesAtivos() {
  console.log("=== RENDERIZANDO PARTICIPANTES ===");
  const lista = document.getElementById("lista-ativos");
  if (!lista) {
    console.error("Elemento lista-ativos não encontrado");
    return;
  }

  console.log("Elemento lista-ativos encontrado:", lista);
  console.log("Participantes a renderizar:", participantesAtivos);

  lista.innerHTML = "";

  const ativosCount = participantesAtivos.filter((p) => p.ativo).length;
  const participantesRestantes = document.getElementById(
    "participantes-restantes"
  );
  if (participantesRestantes) {
    participantesRestantes.textContent = `${ativosCount} participantes na casa`;
  }

  participantesAtivos.forEach((p) => {
    const div = document.createElement("div");
    div.className = `participante-rodada ${!p.ativo ? "eliminado" : ""}`;

    let statusIcons = "";
    let statusClass = "";
    if (p.lider) {
      statusIcons += "👑 ";
      statusClass += " status-lider";
    }
    if (p.anjo) {
      statusIcons += "😇 ";
      statusClass += " status-anjo";
    }
    if (p.imune) statusIcons += "🛡️ ";
    if (p.paredao) {
      statusIcons += "🔥 ";
      statusClass += " status-paredao";
    }

    div.className += statusClass;

    div.innerHTML = `
      <img src="${p.avatar || "assets/imagens/avatar-default.png"}" 
           alt="Avatar de ${p.nome}" 
           class="participante-avatar-rodada" 
           onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iNDAiIGN5PSI0MCIgcj0iNDAiIGZpbGw9IiNlZWJiYzMiLz4KPHN2ZyB4PSIyNSIgeT0iMjAiIHdpZHRoPSIzMCIgaGVpZ2h0PSI0MCIgZmlsbD0iIzMzMzMzMyI+CjxjaXJjbGUgY3g9IjEwIiBjeT0iMTAiIHI9IjUiLz4KPGNpcmNsZSBjeD0iMjAiIGN5PSIxMCIgcj0iNSIvPgo8cGF0aCBkPSJNIDUgMjUgUSAxNSAzNSAyNSAyNSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjIiIGZpbGw9Im5vbmUiLz4KPC9zdmc+Cjwvc3ZnPg=='"
           >
      <div class="participante-nome-rodada">${p.nome}</div>
      <div class="participante-personalidade-rodada">${getPersonalidadeIcon(p.personalidade)} ${p.personalidade || 'estratégico'}</div>
      <div class="participante-status-rodada">${statusIcons}</div>
      ${p.porcentagemVoto > 0 ? `<div class="participante-votos">🗳️ ${p.porcentagemVoto}%</div>` : ''}
    `;
    lista.appendChild(div);
  });
}

// Atualizar interface baseada na fase atual
function atualizarInterface() {
  const rodadaAtualEl = document.getElementById("rodada-atual");
  if (rodadaAtualEl) {
    rodadaAtualEl.textContent = `Semana ${rodadaAtual}`;
  }

  const btnProva = document.getElementById("btn-iniciar-prova");
  const btnVotacao = document.getElementById("btn-votacao");
  const btnEliminacao = document.getElementById("btn-eliminacao");
  const btnProxima = document.getElementById("btn-proxima-rodada");

  // Resetar botões
  [btnProva, btnVotacao, btnEliminacao, btnProxima].forEach((btn) => {
    if (btn) btn.disabled = true;
  });

  // Definir textos e ações baseados na fase
  switch (faseAtual) {
    case "inicio":
      if (btnProva) {
        btnProva.textContent = "📖 Narrativas da Semana";
        btnProva.disabled = false;
      }
      break;
    case "narrativa":
      if (btnProva) {
        btnProva.textContent = "👑 Prova do Líder";
        btnProva.disabled = false;
      }
      break;
    case "prova-lider":
      if (btnEliminacao) {
        btnEliminacao.textContent = "😇 Prova do Anjo";
        btnEliminacao.disabled = false;
      }
      break;
    case "prova-anjo":
      if (btnVotacao) {
        btnVotacao.textContent = "🔥 Formar Paredão";
        btnVotacao.disabled = false;
      }
      break;
    case "paredao-formado":
      if (btnProxima) {
        btnProxima.textContent = "🗳️ Votação do Público";
        btnProxima.disabled = false;
      }
      break;
    case "votacao":
      if (btnProxima) {
        btnProxima.textContent = "❌ Eliminação";
        btnProxima.disabled = false;
      }
      break;
    case "eliminacao":
      if (btnProxima) {
        btnProxima.textContent = "➡️ Próxima Semana";
        btnProxima.disabled = false;
      }
      break;
    case "final":
      if (btnVotacao) {
        btnVotacao.textContent = "🗳️ Votação Final";
        btnVotacao.disabled = false;
        btnVotacao.style.background = "#FFD700";
        btnVotacao.style.color = "#000";
      }
      break;
  }
}

// Adicionar log com cores e tipos
function adicionarLog(mensagem, tipo = "info") {
  const log = document.getElementById("log-eventos");
  if (!log) return;

  const p = document.createElement("p");

  let cor = "#333";
  switch (tipo) {
    case "inicio":
      cor = "#17a2b8";
      break;
    case "narrativa":
      cor = "#6f42c1";
      break;
    case "lider":
      cor = "#ffc107";
      break;
    case "anjo":
      cor = "#007bff";
      break;
    case "paredao":
      cor = "#dc3545";
      break;
    case "votacao":
      cor = "#fd7e14";
      break;
    case "eliminacao":
      cor = "#6c757d";
      break;
    case "sucesso":
      cor = "#28a745";
      break;
    case "vencedor":
      cor = "#FFD700";
      break;
    case "final":
      cor = "#e83e8c";
      break;
  }

  p.style.color = cor;
  p.innerHTML = `<strong>[${new Date().toLocaleTimeString()}]</strong> ${mensagem}`;
  log.appendChild(p);
  log.scrollTop = log.scrollHeight;
}

// FASE 1: NARRATIVAS DA SEMANA
const btnIniciarProva = document.getElementById("btn-iniciar-prova");
if (btnIniciarProva) {
  btnIniciarProva.addEventListener("click", () => {
    if (faseAtual === "inicio") {
      // Gerar e mostrar narrativas
      eventosSemanais = bbbIA.gerarNarrativas(participantesAtivos);

      adicionarLog(`📺 RESUMO DA SEMANA ${rodadaAtual}:`, "narrativa");
      eventosSemanais.forEach((evento, index) => {
        setTimeout(() => adicionarLog(evento, "narrativa"), 500 * (index + 1));
      });

      setTimeout(() => {
        adicionarLog(`🎬 Agora é hora da Prova do Líder!`, "lider");
        faseAtual = "narrativa";
        atualizarInterface();
      }, 2000);
    } else if (faseAtual === "narrativa") {
      // PROVA DO LÍDER
      const ativos = participantesAtivos.filter((p) => p.ativo);
      const tiposProva = ["resistencia", "mental", "sorte"];
      const tipoProva =
        tiposProva[Math.floor(Math.random() * tiposProva.length)];

      // Resetar status
      participantesAtivos.forEach((p) => {
        p.lider = false;
        p.anjo = false;
        p.paredao = false;
        p.imune = false;
        p.porcentagemVoto = 0;
      });

      adicionarLog(
        `👑 Prova do Líder iniciada - Tipo: ${tipoProva.toUpperCase()}`,
        "lider"
      );

      // Calcular chance para cada participante baseado no tipo de prova
      const resultados = ativos.map((p) => ({
        participante: p,
        chance: bbbIA.calcularChanceProva(p, tipoProva),
      }));

      // Simular sorteio baseado nas chances
      const totalChances = resultados.reduce((sum, r) => sum + r.chance, 0);
      const sorteio = Math.random() * totalChances;
      let acumulado = 0;
      let vencedor = resultados[0].participante;

      for (const resultado of resultados) {
        acumulado += resultado.chance;
        if (sorteio <= acumulado) {
          vencedor = resultado.participante;
          break;
        }
      }

      vencedor.lider = true;
      liderAtual = vencedor;

      adicionarLog(
        `👑 ${vencedor.nome} venceu a Prova do Líder e está imune!`,
        "lider"
      );
      adicionarLog(
        `🧠 Estratégia utilizada: ${vencedor.personalidade} | ${tipoProva}`,
        "lider"
      );

      faseAtual = "prova-lider";
      atualizarInterface();
      renderParticipantesAtivos();
    }
  });
}

// FASE 2: INDICAÇÕES E FORMAÇÃO DO PAREDÃO
const btnVotacao = document.getElementById("btn-votacao");
if (btnVotacao) {
  btnVotacao.addEventListener("click", () => {
    // Se estamos na final, executar votação final direta
    if (faseAtual === "final") {
      executarVotacaoFinal();
      return;
    }
    
    if (faseAtual === "prova-anjo") {
      // FORMAÇÃO DO PAREDÃO - TODAS AS INDICAÇÕES
      adicionarLog("🎯 FORMAÇÃO DO PAREDÃO:", "paredao");
      
      // Mudar fase primeiro para evitar loop
      faseAtual = "paredao-formado";
      
      // 1. INDICAÇÃO DO LÍDER
      const candidatosLider = participantesAtivos.filter((p) => 
        p.ativo && !p.lider && !p.imune
      );

      if (candidatosLider.length === 0) {
        adicionarLog("⚠️ Não há candidatos para indicação do líder!", "paredao");
      } else {
        const indicadoLider = bbbIA.indicacaoLider(liderAtual, candidatosLider);
        indicadoLider.paredao = true;
        adicionarLog(`🎯 ${liderAtual.nome} (Líder) indica: ${indicadoLider.nome}`, "paredao");
      }

      // 2. VOTAÇÃO DA CASA
      const candidatosCasa = participantesAtivos.filter((p) => 
        p.ativo && !p.lider && !p.imune && !p.paredao
      );

      if (candidatosCasa.length > 0) {
        const indicadoCasa = bbbIA.votacaoDaCasa(participantesAtivos, candidatosCasa);
        indicadoCasa.paredao = true;
        adicionarLog(`🏠 A casa vota: ${indicadoCasa.nome} vai ao paredão`, "paredao");
      }

      // 3. TERCEIRA INDICAÇÃO (Bate-e-volta simulado)
      const candidatosTerceiro = participantesAtivos.filter((p) => 
        p.ativo && !p.lider && !p.imune && !p.paredao
      );

      if (candidatosTerceiro.length > 0 && Math.random() > 0.3) { // 70% chance de ter terceiro
        const terceiroIndicado = candidatosTerceiro[Math.floor(Math.random() * candidatosTerceiro.length)];
        terceiroIndicado.paredao = true;
        adicionarLog(`⚡ Bate-e-volta: ${terceiroIndicado.nome} completa o paredão`, "paredao");
      }

      const paredaoFinal = participantesAtivos.filter(p => p.paredao && p.ativo);
      adicionarLog(`🔥 PAREDÃO FORMADO com ${paredaoFinal.length} pessoas!`, "paredao");
      
      if (paredaoFinal.length > 0) {
        paredaoFinal.forEach(p => {
          adicionarLog(`📍 ${p.nome} está no paredão`, "paredao");
        });
      }

      atualizarInterface();
      renderParticipantesAtivos();
    }
  });
}

// FASE 3: PROVA DO ANJO (Logo após Prova do Líder)
const btnEliminacao = document.getElementById("btn-eliminacao");
if (btnEliminacao) {
  btnEliminacao.addEventListener("click", () => {
    console.log("🔥 Botão eliminação clicado! Fase atual:", faseAtual);
    
    if (faseAtual === "prova-lider") {
      // PROVA DO ANJO (logo após prova do líder)
      const ativos = participantesAtivos.filter((p) => p.ativo && !p.lider);

      if (ativos.length === 0) {
        adicionarLog("⚠️ Não há participantes elegíveis para o Anjo!", "anjo");
        return;
      }

      // Verificar se já tem anjo nesta rodada
      if (anjoAtual) {
        adicionarLog("⚠️ A Prova do Anjo já foi realizada nesta rodada!", "anjo");
        return;
      }

      // Prova do Anjo (mais focada em sorte/resistência)
      const tipoProvaAnjo = Math.random() > 0.5 ? "resistencia" : "sorte";

      adicionarLog(`😇 Prova do Anjo iniciada - Tipo: ${tipoProvaAnjo.toUpperCase()}`, "anjo");

      // Calcular vencedor baseado no tipo de prova
      const resultados = ativos.map((p) => ({
        participante: p,
        chance: bbbIA.calcularChanceProva(p, tipoProvaAnjo),
      }));

      const totalChances = resultados.reduce((sum, r) => sum + r.chance, 0);
      const sorteio = Math.random() * totalChances;
      let acumulado = 0;
      let vencedorAnjo = resultados[0].participante;

      for (const resultado of resultados) {
        acumulado += resultado.chance;
        if (sorteio <= acumulado) {
          vencedorAnjo = resultado.participante;
          break;
        }
      }

      vencedorAnjo.anjo = true;
      anjoAtual = vencedorAnjo;
      
      // O Anjo NÃO fica imune automaticamente - ele imuniza outros
      adicionarLog(`😇 ${vencedorAnjo.nome} venceu a Prova do Anjo!`, "anjo");

      // O Anjo imuniza alguém IMEDIATAMENTE
      const candidatosImunizacao = participantesAtivos.filter(p => 
        p.ativo && !p.lider && !p.imune && p.nome !== anjoAtual.nome
      );

      if (candidatosImunizacao.length > 0) {
        const imunizado = bbbIA.decisaoAnjo(anjoAtual, candidatosImunizacao);
        if (imunizado) {
          imunizado.imune = true;
          adicionarLog(`🛡️ ${anjoAtual.nome} (Anjo) imuniza: ${imunizado.nome}`, "anjo");
          adicionarLog(`✨ ${imunizado.nome} está protegido das indicações!`, "anjo");
        }
      } else {
        adicionarLog(`⚠️ Não há candidatos disponíveis para imunizar!`, "anjo");
      }

      faseAtual = "prova-anjo";
      atualizarInterface();
      renderParticipantesAtivos();
    }
  });
}

// FASE 4: VOTAÇÃO E ELIMINAÇÃO
const btnProximaRodada = document.getElementById("btn-proxima-rodada");
if (btnProximaRodada) {
  btnProximaRodada.addEventListener("click", () => {
    if (faseAtual === "paredao-formado") {
      // VOTAÇÃO DO PÚBLICO
      const paredao = participantesAtivos.filter((p) => p.paredao && p.ativo);

      if (paredao.length === 0) {
        adicionarLog("⚠️ Nenhum participante no paredão! Pulando para próxima rodada.", "votacao");
        
        // Ir direto para próxima rodada
        rodadaAtual++;
        resetarRodada();
        
        adicionarLog(`🎬 Iniciando Semana ${rodadaAtual}`, "inicio");
        return;
      }

      if (paredao.length === 1) {
        adicionarLog(
          `ℹ️ ${paredao[0].nome} está sozinho(a) no paredão e está automaticamente eliminado(a)`,
          "eliminacao"
        );
        paredao[0].ativo = false;
        
        const restantes = participantesAtivos.filter((p) => p.ativo).length;
        verificarFimJogo(restantes);
        return;
      }

      adicionarLog(
        `🗳️ Votação do público iniciada - ${paredao.length} no paredão`,
        "votacao"
      );

      const resultadoVotacao = bbbIA.simularVotacao(paredao);

      // Mostrar porcentagens
      resultadoVotacao.forEach((p) => {
        p.porcentagemVoto = p.porcentagemVoto;
        adicionarLog(
          `📊 ${p.nome}: ${p.porcentagemVoto}% dos votos`,
          "votacao"
        );
      });

      faseAtual = "votacao";
      atualizarInterface();
      renderParticipantesAtivos();
    } else if (faseAtual === "votacao") {
      // ELIMINAÇÃO
      const paredao = participantesAtivos.filter((p) => p.paredao && p.ativo);
      const eliminado = paredao.reduce((a, b) =>
        a.porcentagemVoto > b.porcentagemVoto ? a : b
      );

      eliminado.ativo = false;
      adicionarLog(
        `❌ ${eliminado.nome} foi eliminado(a) com ${eliminado.porcentagemVoto}% dos votos!`,
        "eliminacao"
      );
      adicionarLog(
        `👋 ${eliminado.nome} deixa a casa do BBB com ${
          eliminado.carisma || 50
        } de carisma`,
        "eliminacao"
      );

      const restantes = participantesAtivos.filter((p) => p.ativo).length;
      verificarFimJogo(restantes);
    } else if (faseAtual === "eliminacao") {
      // PRÓXIMA SEMANA
      rodadaAtual++;
      resetarRodada();
      
      adicionarLog(`🔄 SEMANA ${rodadaAtual} INICIADA`, "inicio");
    }
  });
}

// Verificar fim do jogo
function verificarFimJogo(restantes) {
  // Se chegamos a 3 participantes, iniciar a final
  if (restantes === 3 && faseAtual !== "final") {
    setTimeout(() => {
      iniciarFinalBBB();
    }, 2000);
    return;
  }

  if (restantes <= 1) {
    const vencedor = participantesAtivos.find((p) => p.ativo);
    adicionarLog(
      `🏆 ${vencedor.nome} é o GRANDE CAMPEÃO do BIG BROTHER BRASIL!`,
      "sucesso"
    );
    adicionarLog(
      `👑 Características finais: Carisma ${vencedor.carisma}, Estratégia ${vencedor.estrategia}, Resistência ${vencedor.resistencia}`,
      "sucesso"
    );

    setTimeout(() => {
      alert(
        `🏆 PARABÉNS!\n\n${
          vencedor.nome
        } venceu o Big Brother Brasil!\n\nCaracterísticas do Campeão:\n• Carisma: ${
          vencedor.carisma || 50
        }\n• Estratégia: ${vencedor.estrategia || 50}\n• Resistência: ${
          vencedor.resistencia || 50
        }`
      );
      window.location.href = "index.html";
    }, 3000);
    return;
  }

  faseAtual = "eliminacao";
  atualizarInterface();
  renderParticipantesAtivos();
}

// Inicializar o jogo quando a página carregar
console.log("=== INICIANDO BBB ===");

// Aguardar o DOM estar pronto antes de carregar os dados
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", carregarDados);
} else {
  carregarDados();
}
