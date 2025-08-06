/**
 * 🤖 AI Engine para Simulador BBB
 * Sistema de integração com APIs de IA para narrativas dinâmicas
 */

class AIEngine {
  constructor(apiConfig = {}) {
    this.apiUrl = apiConfig.url || 'https://api.exemplo.com';
    this.apiKey = apiConfig.key || '';
    this.isEnabled = apiConfig.enabled || false;
    this.cache = new Map(); // Cache para evitar chamadas repetidas
  }

  // 📊 Gerar resumo semanal automático
  async gerarResumoSemanal(dadosJogo) {
    if (!this.isEnabled) return this.getMockResumo(dadosJogo.semana);
    
    const payload = {
      endpoint: 'resumo-semanal',
      dados: {
        semana: dadosJogo.semana,
        participantesAtivos: dadosJogo.participantes.filter(p => p.ativo),
        eliminados: dadosJogo.participantes.filter(p => !p.ativo),
        eventos: dadosJogo.eventosRecentes,
        lider: dadosJogo.lider,
        anjo: dadosJogo.anjo,
        paredao: dadosJogo.paredao,
        provas: dadosJogo.provasRealizadas
      }
    };

    try {
      const response = await this.callAPI(payload);
      return {
        titulo: `📺 Resumo da Semana ${dadosJogo.semana}`,
        conteudo: response.narrativa,
        highlights: response.highlights,
        previsoes: response.previsoes
      };
    } catch (error) {
      console.warn('IA indisponível, usando narrativa padrão:', error);
      return this.getMockResumo(dadosJogo.semana);
    }
  }

  // 💬 Simular interações entre participantes
  async gerarInteracoes(evento, participantesEnvolvidos, contexto) {
    if (!this.isEnabled) return this.getMockInteracao(evento, participantesEnvolvidos);

    const payload = {
      endpoint: 'interacao-participantes',
      dados: {
        tipoEvento: evento.tipo,
        participantes: participantesEnvolvidos.map(p => ({
          nome: p.nome,
          personalidade: p.personalidade,
          estadoEmocional: p.estadoEmocional,
          relacionamentos: p.relacionamentos
        })),
        contexto: contexto,
        momento: evento.momento
      }
    };

    try {
      const response = await this.callAPI(payload);
      return response.interacoes.map(interacao => ({
        participante: interacao.nome,
        fala: interacao.dialogo,
        emocao: interacao.emocao,
        gestual: interacao.gestual
      }));
    } catch (error) {
      console.warn('IA indisponível, usando interações padrão:', error);
      return this.getMockInteracao(evento, participantesEnvolvidos);
    }
  }

  // 👤 Evoluir perfil de participante
  async evoluirPerfil(participante, eventosVividos) {
    if (!this.isEnabled) return this.getMockEvolucao(participante);

    const payload = {
      endpoint: 'perfil-dinamico',
      dados: {
        participante: {
          nome: participante.nome,
          biografiaInicial: participante.biografia,
          personalidadeBase: participante.personalidade,
          atributos: {
            carisma: participante.carisma,
            estrategia: participante.estrategia,
            resistencia: participante.resistencia
          }
        },
        historico: eventosVividos,
        semanaAtual: participante.semanasNoJogo
      }
    };

    try {
      const response = await this.callAPI(payload);
      return {
        biografiaAtualizada: response.biografia,
        personalidadeEvoluida: response.personalidade,
        tracosDominantes: response.tracos,
        relacionamentos: response.relacionamentos,
        mudancasComportamentais: response.mudancas
      };
    } catch (error) {
      console.warn('IA indisponível, usando evolução padrão:', error);
      return this.getMockEvolucao(participante);
    }
  }

  // 🎮 Criar dinâmica surpresa
  async criarDinamicaSurpresa(participantesDisponiveis, contextoJogo) {
    if (!this.isEnabled) return this.getMockDinamica();

    const payload = {
      endpoint: 'dinamica-surpresa',
      dados: {
        participantes: participantesDisponiveis.map(p => ({
          nome: p.nome,
          habilidades: p.habilidades,
          estadoFisico: p.estadoFisico,
          popularidade: p.popularidade
        })),
        semana: contextoJogo.semana,
        faseDaTemporada: contextoJogo.fase,
        eventosRecentes: contextoJogo.eventosRecentes,
        necessidadeNarrativa: contextoJogo.tensao
      }
    };

    try {
      const response = await this.callAPI(payload);
      return {
        nome: response.dinamica.nome,
        descricao: response.dinamica.descricao,
        regras: response.dinamica.regras,
        duracao: response.dinamica.duracao,
        narrativa: response.dinamica.narrativa,
        recompensas: response.dinamica.recompensas,
        criteriosVitoria: response.dinamica.criterios
      };
    } catch (error) {
      console.warn('IA indisponível, usando dinâmica padrão:', error);
      return this.getMockDinamica();
    }
  }

  // 🔧 Chamada genérica para API
  async callAPI(payload) {
    const cacheKey = JSON.stringify(payload);
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    // Detectar tipo de API e ajustar formato
    const isAnthropic = this.apiUrl.includes('anthropic.com');
    const isOpenAI = this.apiUrl.includes('openai.com');
    const isGoogle = this.apiUrl.includes('googleapis.com');
    const isGroq = this.apiUrl.includes('groq.com');
    
    let requestBody, headers;
    
    if (isGoogle) {
      // Formato para Google AI Studio (Gemini)
      headers = {
        'Content-Type': 'application/json',
        'X-BBB-Simulator': 'v1.0'
      };
      
      requestBody = {
        contents: [{
          parts: [{
            text: this.formatPromptForGoogle(payload)
          }]
        }],
        generationConfig: {
          temperature: 0.8,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1000,
        }
      };
      
    } else if (isGroq) {
      // Formato para Groq (compatível com OpenAI)
      headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
        'X-BBB-Simulator': 'v1.0'
      };
      
      requestBody = {
        model: 'llama-3.1-70b-versatile', // Modelo gratuito rápido
        max_tokens: 1000,
        temperature: 0.8,
        messages: [{
          role: 'user',
          content: this.formatPromptForGroq(payload)
        }]
      };
      
    } else if (isAnthropic) {
      // Formato para Claude/Anthropic
      headers = {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'X-BBB-Simulator': 'v1.0'
      };
      
      requestBody = {
        model: 'claude-3-haiku-20240307', // Modelo mais barato
        max_tokens: 1000,
        messages: [{
          role: 'user',
          content: this.formatPromptForClaude(payload)
        }]
      };
      
    } else if (isOpenAI) {
      // Formato para OpenAI
      headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
        'X-BBB-Simulator': 'v1.0'
      };
      
      requestBody = {
        model: 'gpt-3.5-turbo', // Modelo mais barato
        max_tokens: 1000,
        messages: [{
          role: 'user',
          content: this.formatPromptForOpenAI(payload)
        }]
      };
      
    } else {
      // API customizada - formato genérico
      headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
        'X-BBB-Simulator': 'v1.0'
      };
      requestBody = payload;
    }

    const endpoint = isGoogle ? `/models/gemini-1.5-flash:generateContent?key=${this.apiKey}` :
                    isGroq ? '/chat/completions' :
                    isAnthropic ? '/v1/messages' : 
                    isOpenAI ? '/v1/chat/completions' : '/ai';

    const response = await fetch(`${this.apiUrl}${endpoint}`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(requestBody)
    });

    console.log('🔍 Debug IA - Response status:', response.status);
    console.log('🔍 Debug IA - Response headers:', response.headers);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('🔍 Debug IA - Error response:', errorText);
      throw new Error(`API Error: ${response.status} - ${response.statusText}\nDetalhes: ${errorText}`);
    }

    const result = await response.json();
    
    // Extrair conteúdo baseado no tipo de API
    let content;
    if (isGoogle) {
      content = result.candidates[0].content.parts[0].text;
    } else if (isGroq) {
      content = result.choices[0].message.content;
    } else if (isAnthropic) {
      content = result.content[0].text;
    } else if (isOpenAI) {
      content = result.choices[0].message.content;
    } else {
      content = result;
    }
    
    const formattedResult = this.parseAIResponse(content, payload.endpoint);
    this.cache.set(cacheKey, formattedResult);
    
    // Limpar cache após 5 minutos
    setTimeout(() => this.cache.delete(cacheKey), 300000);
    
    return formattedResult;
  }

  // 📝 Formatação de prompts específica para Claude
  formatPromptForClaude(payload) {
    const prompts = {
      'resumo-semanal': `Você é o narrador oficial do Big Brother Brasil 2025. Crie um resumo dramático e envolvente da semana com tom brasileiro autêntico.

📊 DADOS GERAIS DA SEMANA:
${JSON.stringify(payload.dados, null, 2)}

🎯 EVENTOS ESPECÍFICOS QUE ACONTECERAM:
${payload.dados.eventosDetalhados ? payload.dados.eventosDetalhados.map(evento => {
  switch(evento.tipo) {
    case 'prova_lider':
      return `👑 PROVA DO LÍDER: ${evento.dados.vencedor} (${evento.dados.personalidade}) venceu uma prova de ${evento.dados.tipoProva} contra ${evento.dados.participantes} competidores`;
    case 'prova_anjo':
      return `😇 PROVA DO ANJO: ${evento.dados.vencedor} (${evento.dados.personalidade}) venceu a prova de ${evento.dados.tipoProva}`;
    case 'imunizacao':
      return `🛡️ IMUNIZAÇÃO: ${evento.dados.anjo} (${evento.dados.estrategia}) escolheu imunizar ${evento.dados.imunizado} entre ${evento.dados.candidatos} opções`;
    case 'indicacao_lider':
      return `🎯 INDICAÇÃO DO LÍDER: ${evento.dados.lider} (${evento.dados.personalidadeLider}) indicou ${evento.dados.indicado} (${evento.dados.personalidadeIndicado}) ao paredão`;
    case 'votacao_casa':
      return `🏠 VOTAÇÃO DA CASA: ${evento.dados.indicado} (${evento.dados.personalidade}) foi votado pela casa - Carisma: ${evento.dados.carisma}, Estratégia: ${evento.dados.estrategia}`;
    case 'eliminacao':
      return `❌ ELIMINAÇÃO: ${evento.dados.eliminado} (${evento.dados.personalidade}) foi eliminado com ${evento.dados.porcentagem}% dos votos na semana ${evento.dados.semanaEliminacao}`;
    default:
      return `📝 ${evento.tipo}: ${JSON.stringify(evento.dados)}`;
  }
}).join('\n') : 'Nenhum evento específico registrado esta semana'}

🎬 INSTRUÇÕES PARA A NARRATIVA:
1. USE OS EVENTOS ESPECÍFICOS ACIMA para criar uma narrativa detalhada e personalizada
2. MENCIONE NOMES REAIS dos participantes e suas personalidades
3. EXPLIQUE as estratégias e motivações por trás das decisões
4. Crie conexões entre os eventos (ex: "Por ter personalidade estratégica, João imunizou Maria pensando em...")
5. Use tom dramático brasileiro típico do BBB
6. Inclua análise das personalidades e como influenciaram as decisões

Crie uma narrativa em HTML que inclua:
1. Abertura impactante sobre a semana
2. Relato DETALHADO dos eventos que realmente aconteceram
3. Análise das personalidades e estratégias
4. Consequências dos eventos para o jogo
5. 3 highlights específicos dos eventos reais
6. 3 previsões baseadas no que aconteceu

Use emojis, gírias brasileiras e linguagem envolvente. Responda APENAS com um JSON no formato:
{
  "narrativa": "<div>conteúdo HTML detalhado baseado nos eventos reais</div>",
  "highlights": ["highlight específico 1", "highlight específico 2", "highlight específico 3"],
  "previsoes": ["previsao baseada no real 1", "previsao baseada no real 2", "previsao baseada no real 3"]
}`,

      'interacao-participantes': `Simule reações autênticas dos participantes do BBB baseado em suas personalidades e no evento.

DADOS: ${JSON.stringify(payload.dados, null, 2)}

Crie diálogos naturais em português brasileiro com reações emocionais realistas. Responda APENAS com um JSON no formato:
{
  "interacoes": [
    {
      "nome": "Nome do participante",
      "dialogo": "Fala do participante com emojis",
      "emocao": "tipo de emoção",
      "gestual": "descrição do gestual"
    }
  ]
}`,

      'perfil-dinamico': `Analise a evolução psicológica do participante baseado em sua jornada no BBB.

DADOS: ${JSON.stringify(payload.dados, null, 2)}

Crie uma análise profunda da evolução da personalidade. Responda APENAS com um JSON no formato:
{
  "biografia": "biografia atualizada",
  "personalidade": {"principal": "traço", "secundaria": "traço", "desenvolvimento": "evolução"},
  "tracos": ["traço1", "traço2", "traço3"],
  "relacionamentos": {"aliados": "descrição", "rivais": "descrição"},
  "mudancas": ["mudança1", "mudança2", "mudança3"]
}`,

      'dinamica-surpresa': `Crie uma dinâmica inovadora e divertida para o BBB que seja simultaneamente estratégica e televisivamente interessante.

DADOS: ${JSON.stringify(payload.dados, null, 2)}

Invente uma dinâmica completamente original. Responda APENAS com um JSON no formato:
{
  "dinamica": {
    "nome": "Nome criativo da dinâmica",
    "descricao": "descrição detalhada",
    "regras": ["regra1", "regra2", "regra3"],
    "duracao": "tempo em minutos",
    "narrativa": "narração dramática para apresentar",
    "recompensas": ["recompensa1", "recompensa2"],
    "criterios": ["critério1", "critério2"]
  }
}`
    };

    return prompts[payload.endpoint] || `Analise estes dados do BBB e forneça insights relevantes: ${JSON.stringify(payload.dados)}`;
  }

  // 📝 Formatação de prompts específica para OpenAI
  formatPromptForOpenAI(payload) {
    // Usar os mesmos prompts, OpenAI é menos específico sobre formato
    return this.formatPromptForClaude(payload);
  }

  // 📝 Formatação de prompts específica para Google Gemini
  formatPromptForGoogle(payload) {
    return this.formatPromptForClaude(payload); // Gemini funciona bem com prompts similares
  }

  // 📝 Formatação de prompts específica para Groq
  formatPromptForGroq(payload) {
    return this.formatPromptForClaude(payload); // Groq usa formato OpenAI
  }

  // 🔍 Parser para respostas da IA
  parseAIResponse(content, endpoint) {
    try {
      // Tentar extrair JSON da resposta
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return parsed;
      }
      
      // Fallback: criar estrutura baseada no conteúdo
      switch(endpoint) {
        case 'resumo-semanal':
          return {
            narrativa: `<div class="resumo-ai">${content}</div>`,
            highlights: ["Conteúdo gerado pela IA", "Análise dos acontecimentos", "Momentos marcantes"],
            previsoes: ["Previsões baseadas na IA", "Próximos acontecimentos", "Tendências do jogo"]
          };
        case 'interacao-participantes':
          return {
            interacoes: [{
              nome: "Participante",
              dialogo: content,
              emocao: "reflexiva",
              gestual: "expressivo"
            }]
          };
        default:
          return { conteudo: content };
      }
    } catch (error) {
      console.warn('Erro ao parsear resposta da IA:', error);
      return { conteudo: content };
    }
  }

  // 🎭 Mocks para desenvolvimento/fallback
  getMockResumo(semana) {
    return {
      titulo: `📺 Resumo da Semana ${semana}`,
      conteudo: `
        <div class="resumo-semanal">
          <h3>🔥 Principais Acontecimentos</h3>
          <p>Esta foi uma semana de <strong>muitas reviravoltas</strong> na casa mais vigiada do Brasil! 
          Alianças foram testadas, estratégias reveladas e o jogo ficou ainda mais acirrado.</p>
          
          <h3>💪 Prova do Líder</h3>
          <p>A prova desta semana testou não apenas a força física, mas também a inteligência dos brothers.</p>
          
          <h3>😇 Prova do Anjo</h3>
          <p>O poder do anjo trouxe mais uma reviravolta para a dinâmica da casa.</p>
          
          <h3>🗳️ Formação do Paredão</h3>
          <p>O paredão desta semana promete ser um dos mais disputados da temporada!</p>
        </div>
      `,
      highlights: [
        "🎯 Momento mais tenso da semana",
        "💔 Relacionamento que balançou",
        "🎪 Estratégia que surpreendeu"
      ],
      previsoes: [
        "🔮 Próxima semana promete mais surpresas",
        "⚡ Alianças podem se desfazer",
        "🏆 A reta final está chegando"
      ]
    };
  }

  getMockInteracao(evento, participantes) {
    const reacoes = [
      { emocao: "surpresa", gestual: "arregalou os olhos" },
      { emocao: "tensão", gestual: "cruzou os braços" },
      { emocao: "alegria", gestual: "sorriu aliviado" },
      { emocao: "nervosismo", gestual: "mexeu no cabelo" }
    ];

    return participantes.slice(0, 2).map((p, i) => ({
      participante: p.nome,
      fala: i === 0 ? 
        `Cara, eu não esperava por isso! 😮` : 
        `Gente, que loucura! Agora o jogo mudou completamente! 🤯`,
      emocao: reacoes[i].emocao,
      gestual: reacoes[i].gestual
    }));
  }

  getMockEvolucao(participante) {
    return {
      biografiaAtualizada: `${participante.nome} demonstrou grande evolução durante sua jornada no BBB. Inicialmente mais reservado(a), agora mostra mais confiança nas suas estratégias.`,
      personalidadeEvoluida: {
        principal: "Estrategista cauteloso",
        secundaria: "Observador atento",
        desenvolvimento: "Mais assertivo nas decisões"
      },
      tracosDominantes: ["Adaptabilidade", "Intuição", "Liderança"],
      relacionamentos: {
        aliados: ["Melhor conexão com o grupo"],
        rivais: ["Tensions estratégicas naturais"],
        neutros: ["Mantém boa convivência geral"]
      },
      mudancasComportamentais: [
        "Mais participativo nas discussões",
        "Demonstra maior confiança",
        "Desenvolveu senso estratégico apurado"
      ]
    };
  }

  getMockDinamica() {
    const dinamicas = [
      {
        nome: "🎭 Teatro dos Segredos",
        descricao: "Os participantes devem interpretar situações baseadas em segredos dos outros brothers",
        regras: ["Cada um recebe um papel para interpretar", "Não podem revelar de quem é o segredo", "Votação do público define o vencedor"],
        duracao: "45 minutos",
        narrativa: "Uma dinâmica que vai testar não apenas a criatividade, mas também o conhecimento que os brothers têm uns dos outros! 🎪",
        recompensas: ["Imunidade na próxima votação", "Jantar especial"],
        criteriosVitoria: ["Melhor interpretação", "Mais fiel ao segredo", "Mais criativo"]
      },
      {
        nome: "🧩 Quebra-Cabeça da Memória",
        descricao: "Teste de memória sobre momentos marcantes da temporada",
        regras: ["Perguntas sobre eventos da casa", "Tempo limite para responder", "Eliminação progressiva"],
        duracao: "30 minutos",
        narrativa: "Quem tem prestado mais atenção nos acontecimentos da casa? Hora de descobrir! 🧠",
        recompensas: ["Poder de veto", "Conversa com família"],
        criteriosVitoria: ["Maior número de acertos", "Menor tempo de resposta"]
      }
    ];

    return dinamicas[Math.floor(Math.random() * dinamicas.length)];
  }

  // 🎚️ Configurações e utilitários
  enableAI(apiConfig) {
    this.apiUrl = apiConfig.url;
    this.apiKey = apiConfig.key;
    this.isEnabled = true;
    console.log('🤖 AI Engine ativado!');
  }

  disableAI() {
    this.isEnabled = false;
    console.log('🤖 AI Engine desativado - usando mocks');
  }

  clearCache() {
    this.cache.clear();
    console.log('🧹 Cache da AI limpo');
  }
}

// 🌟 Instância global
window.aiEngine = new AIEngine({
  enabled: false, // Começar desabilitado
  url: 'https://sua-api-de-ia.com',
  key: 'sua-chave-api'
});

// 🔄 Integração com o BBB Engine existente
function integrarAINoBBB() {
  // Adicionar hook para resumos semanais
  const originalFinalizarSemana = window.finalizarSemana || function() {};
  window.finalizarSemana = async function() {
    originalFinalizarSemana();
    
    if (window.aiEngine.isEnabled) {
      const dadosJogo = coletarDadosJogo();
      const resumo = await window.aiEngine.gerarResumoSemanal(dadosJogo);
      exibirResumoSemanal(resumo);
    }
  };

  // Adicionar hook para interações após eventos
  const originalAdicionarLog = window.adicionarLog;
  window.adicionarLog = async function(mensagem, tipo) {
    originalAdicionarLog(mensagem, tipo);
    
    // Se for um evento importante, gerar interações
    if (['eliminacao', 'lideranca', 'anjo', 'paredao'].includes(tipo) && window.aiEngine.isEnabled) {
      const participantesAtivos = participantesAtivos.filter(p => p.ativo);
      const interacoes = await window.aiEngine.gerarInteracoes(
        { tipo: tipo, momento: new Date() },
        participantesAtivos.slice(0, 3), // Top 3 para não sobrecarregar
        { fase: faseAtual, semana: semanaAtual }
      );
      exibirInteracoes(interacoes);
    }
  };
}

// 🎨 Funções de exibição
function exibirResumoSemanal(resumo) {
  const container = document.getElementById('resumo-container') || criarContainerResumo();
  
  // Verificar se é um resumo da IA ou um mock
  let titulo, conteudo, highlights, previsoes;
  
  if (resumo.narrativa) {
    // Resposta da IA
    titulo = `📺 Resumo Semanal IA - Semana ${semanaAtual || 1}`;
    conteudo = resumo.narrativa;
    highlights = resumo.highlights || [];
    previsoes = resumo.previsoes || [];
  } else {
    // Mock/fallback
    titulo = resumo.titulo || `📺 Resumo da Semana ${semanaAtual || 1}`;
    conteudo = resumo.conteudo || resumo.narrativa || '<p>Resumo da semana...</p>';
    highlights = resumo.highlights || [];
    previsoes = resumo.previsoes || [];
  }
  
  container.innerHTML = `
    <div class="resumo-semanal">
      <h2>${titulo}</h2>
      <div class="close-btn" onclick="this.parentElement.parentElement.style.display='none'">❌</div>
      ${conteudo}
      
      ${highlights.length > 0 ? `
      <div class="highlights">
        <h3>✨ Destaques da Semana</h3>
        <ul>
          ${highlights.map(h => `<li>${h}</li>`).join('')}
        </ul>
      </div>` : ''}
      
      ${previsoes.length > 0 ? `
      <div class="previsoes">
        <h3>🔮 O que esperar na próxima semana</h3>
        <ul>
          ${previsoes.map(p => `<li>${p}</li>`).join('')}
        </ul>
      </div>` : ''}
    </div>
  `;
  container.style.display = 'block';
  
  // Auto-hide após 15 segundos
  setTimeout(() => {
    if (container.style.display !== 'none') {
      container.style.display = 'none';
    }
  }, 15000);
}

function exibirInteracoes(interacoes) {
  const container = document.getElementById('interacoes-container') || criarContainerInteracoes();
  const html = interacoes.map(i => `
    <div class="interacao">
      <strong>${i.participante}</strong> <em>(${i.emocao})</em>
      <p>"${i.fala}"</p>
      <small>*${i.gestual}*</small>
    </div>
  `).join('');
  
  container.innerHTML = html;
  container.style.display = 'block';
  
  // Auto-hide após 10 segundos
  setTimeout(() => container.style.display = 'none', 10000);
}

function criarContainerResumo() {
  const container = document.createElement('div');
  container.id = 'resumo-container';
  container.className = 'ai-content resumo';
  document.body.appendChild(container);
  return container;
}

function criarContainerInteracoes() {
  const container = document.createElement('div');
  container.id = 'interacoes-container';
  container.className = 'ai-content interacoes';
  document.body.appendChild(container);
  return container;
}

function coletarDadosJogo() {
  return {
    semana: semanaAtual || 1,
    participantes: participantesAtivos || [],
    lider: liderAtual || null,
    anjo: anjoAtual || null,
    paredao: paredaoAtual || [],
    eventosRecentes: eventosRecentes || [],
    provasRealizadas: provasRealizadas || []
  };
}

// 🚀 Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
  integrarAINoBBB();
  console.log('🤖 AI Engine integrado ao BBB Simulator!');
});
