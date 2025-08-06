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
let paredaoAtual = [];
let eventosDetalhados = []; // Novo: capturar eventos específicos da semana

// Função auxiliar para obter o paredão atual
function obterParedaoAtual() {
  return participantesAtivos.filter(p => p.paredao && p.ativo) || [];
}

// Função para registrar eventos específicos da semana
function registrarEvento(tipo, dados) {
  const evento = {
    tipo: tipo,
    timestamp: new Date(),
    semana: rodadaAtual,
    dados: dados
  };
  eventosDetalhados.push(evento);
  console.log('📝 Evento registrado:', evento);
  
  // NÃO adicionar ao log aqui - isso será feito pela função que chama registrarEvento
  // para evitar logs duplicados
}

// Função para formatar evento para o log
function formatarEventoParaLog(tipo, dados) {
  switch(tipo) {
    case 'prova_lider':
      return `Evento: ${dados.vencedor} venceu Prova do Líder (${dados.tipoProva})`;
    case 'prova_anjo':
      return `Evento: ${dados.vencedor} venceu Prova do Anjo (${dados.tipoProva})`;
    case 'imunizacao':
      return `Evento: ${dados.anjo} imunizou ${dados.imunizado}`;
    case 'indicacao_lider':
      return `Evento: ${dados.lider} indicou ${dados.indicado}`;
    case 'votacao_casa':
      return `Evento: Casa votou em ${dados.indicado}`;
    case 'eliminacao':
      return `Evento: ${dados.eliminado} eliminado com ${dados.porcentagem}%`;
    default:
      return `Evento: ${tipo}`;
  }
}

// Sistema de IA para BBB
class BBBEngine {
  constructor() {
    // ========== SISTEMA EXPANDIDO DE NARRATIVAS ==========
    // Narrativas baseadas no estilo de jogo
    this.narrativasEstilo = {
      'estrategico': [
        "planejou secretamente uma aliança de longo prazo",
        "observou atentamente os comportamentos dos outros",
        "plantou informações falsas para confundir rivais",
        "fez acordos secretos durante a madrugada",
        "analisou quem seria a próxima ameaça do jogo"
      ],
      'social': [
        "animou a casa com brincadeiras e risadas",
        "consolou alguém que estava triste",
        "organizou uma festa improvisada na área externa",
        "mediou um conflito entre colegas",
        "criou um momento especial para todos se divertirem"
      ],
      'competitivo': [
        "treinou intensamente para as próximas provas",
        "desafiou outros participantes em jogos",
        "mostrou determinação feroz durante os treinos",
        "analisou estratégias de provas anteriores",
        "demonstrou espírito competitivo nas atividades"
      ],
      'emocional': [
        "teve uma crise emocional e precisou de apoio",
        "surpreendeu todos com uma revelação pessoal",
        "ficou extremamente feliz com uma surpresa",
        "demonstrou seus sentimentos mais profundos",
        "teve mudanças bruscas de humor durante o dia"
      ],
      'equilibrado': [
        "manteve a harmonia durante um conflito",
        "ofereceu perspectivas equilibradas sobre a situação",
        "ajudou a organizar as tarefas da semana",
        "deu conselhos sábios para quem precisava",
        "mostrou maturidade em momentos difíceis"
      ]
    };

    // Narrativas baseadas no perfil emocional
    this.narrativasPerfil = {
      'dramatico': [
        "protagonizou um momento de grande drama",
        "fez declarações impactantes durante o jantar",
        "criou uma situação tensa que movimentou a casa",
        "teve reações exageradas a situações simples",
        "chamou atenção com atitudes teatrais"
      ],
      'sensivel': [
        "se emocionou profundamente com uma música",
        "demonstrou empatia genuína por um colega",
        "ficou tocado(a) com uma mensagem da família",
        "chorou assistindo a um filme com o grupo",
        "mostrou sua vulnerabilidade de forma tocante"
      ],
      'volatil': [
        "mudou de opinião várias vezes durante o dia",
        "teve altos e baixos emocionais constantes",
        "surpreendeu com mudanças repentinas de comportamento",
        "alternava entre alegria e irritação rapidamente",
        "confundiu os colegas com suas mudanças de humor"
      ],
      'equilibrado': [
        "manteve a calma em momentos de tensão",
        "demonstrou estabilidade emocional exemplar",
        "foi o ponto de equilíbrio em discussões acaloradas",
        "mostrou consistência em suas atitudes",
        "tranquilizou a casa com sua presença serena"
      ],
      'resiliente': [
        "superou rapidamente uma decepção",
        "mostrou força diante de uma situação difícil",
        "inspirou outros com sua determinação",
        "se recuperou impressionantemente de um momento baixo",
        "demonstrou coragem em momentos desafiadores"
      ]
    };

    // Narrativas baseadas em tendências comportamentais
    this.narrativasTendencias = {
      'carismatico': [
        "conquistou a todos com seu charme natural",
        "foi o centro das atenções durante toda a tarde",
        "encantou com sua personalidade magnética"
      ],
      'manipulador': [
        "influenciou sutilmente as opiniões do grupo",
        "plantou ideias estratégicas na mente dos outros",
        "conseguiu que outros fizessem o que queria sem perceber"
      ],
      'fofoqueiro': [
        "revelou informações sigilosas de outros participantes",
        "espalhou rumores pela casa toda",
        "foi visto cochichando com diferentes pessoas"
      ],
      'lider-nato': [
        "assumiu naturalmente a liderança das tarefas",
        "organizou o grupo de forma eficiente",
        "inspirou outros com sua capacidade de liderança"
      ],
      'provocador': [
        "cutucou pontos sensíveis de alguns colegas",
        "fez comentários que geraram desconforto",
        "testou os limites de outros participantes"
      ],
      'pacificador': [
        "acalmou os ânimos durante uma discussão",
        "ajudou a resolver um mal-entendido",
        "promoveu a paz e harmonia na casa"
      ],
      'busca-holofotes': [
        "fez de tudo para ser o centro das atenções",
        "criou situações para aparecer mais",
        "competiu por protagonismo com outros"
      ],
      'joga-sujo': [
        "usou informações pessoais contra alguém",
        "quebrou acordos feitos anteriormente",
        "utilizou táticas questionáveis no jogo"
      ],
      'propenso-brigas': [
        "se envolveu em uma discussão acalorada",
        "escalou um pequeno desentendimento",
        "mostrou temperamento explosivo"
      ]
    };

    // Narrativas gerais clássicas (MASSIVAMENTE EXPANDIDAS)
    this.narrativasGerais = [
      // === ESTRATÉGIAS E ALIANÇAS (30+ novas) ===
      "formou uma aliança estratégica secreta no banheiro",
      "teve um conflito sobre organização da casa que escalou",
      "revelou segredos sobre outros participantes no confessionário",
      "quebrou uma aliança estabelecida de forma brutal",
      "descobriu uma conspiração contra si através de bilhetes",
      "plantou informações falsas estrategicamente no jardim",
      "criou um grupo de proteção mútua com 3 pessoas",
      "fez uma aliança final com o menor esperado",
      "traiu uma aliança no último momento decisivo",
      "descobriu que estava sendo manipulado(a) há semanas",
      "formou uma mega aliança que controla a casa",
      "virou espião(ã) de uma aliança rival",
      "criou dupla aliança jogando em dois times",
      "fez pacto de lealdade até a final",
      "descobriu plano para eliminá-lo(a) na próxima",
      "articulou votação em bloco contra um líder",
      "quebrou acordo feito no início do programa",
      "fez aliança temporária para sobreviver ao paredão",
      "revelou estratégia secreta em momento de desespero",
      "criou aliança baseada em afinidade familiar",
      
      // === LIDERANÇA E PODER (25+ novas) ===
      "mostrou liderança nas tarefas domésticas como um(a) chefe",
      "organizou uma rebelião contra as regras da produção",
      "assumiu controle de uma situação caótica na madrugada",
      "delegou tarefas de forma autoritária causando revolta",
      "liderou boicote coletivo contra decisão da casa",
      "se autoproclamou(u) porta-voz do grupo",
      "organizou mutirão de limpeza impressionante",
      "liderou protesto contra comida estragada",
      "assumiu papel de mediador(a) em conflitos",
      "criou sistema de turnos que todos seguem",
      "liderou campanha para salvar alguém do paredão",
      "organizou festa surpresa que uniu a casa",
      "se tornou(u) conselheiro(a) emocional do grupo",
      "liderou boicote contra participante problemático(a)",
      "criou regras não oficiais que todos respeitam",
      "organizou time para ganhar prova em grupo",
      "liderou movimento para mudar dinâmica da casa",
      "se tornou(u) responsável pela harmonia geral",
      "organizou intervenção para ajudar alguém em crise",
      "liderou negociação com a produção do programa",
      
      // === EMOÇÕES E FAMÍLIA (35+ novas) ===
      "ficou emocionado(a) lembrando da família durante café",
      "teve um surto emocional durante a madrugada no quarto",
      "recebeu uma mensagem inesperada da família via carta",
      "compartilhou uma história tocante do passado chorando",
      "mostrou vulnerabilidade emocional que comoveu todos",
      "teve crise de saudade e chorou por horas",
      "recebeu notícia da família que mudou seu jogo",
      "compartilhou trauma pessoal que explicou seu comportamento",
      "teve sonho com ente querido que o(a) tranquilizou",
      "ligou para família no confessionário e se emocionou",
      "recebeu vídeo da família que o(a) motivou a continuar",
      "contou história de superação que inspirou a casa",
      "teve ataque de pânico lembrando de situação familiar",
      "compartilhou segredo de família que chocou a todos",
      "recebeu apoio emocional inesperado de rival",
      "teve conversa profunda sobre perdas familiares",
      "compartilhou sonhos e ambições por causa da família",
      "teve crise existencial sobre estar longe de casa",
      "recebeu carta de apoio que mudou sua perspectiva",
      "contou sobre infância difícil que explicou sua força",
      "teve momento de conexão espiritual pensando na família",
      "recebeu energia positiva através de ritual familiar",
      "compartilhou tradição familiar que emocionou todos",
      "teve premonição sobre familiar que o(a) preocupou",
      "contou sobre sacrifício familiar para estar no programa",
      "recebeu sinal do universo através de coincidência familiar",
      "teve conversa transformadora sobre valores familiares",
      "compartilhou receita de família que virou tradição na casa",
      "teve momento de cura emocional pensando na família",
      "recebeu força ancestral em momento de dificuldade",
      
      // === CONFLITOS E DRAMA (40+ novas) ===
      "causou polêmica durante o almoço com comentário explosivo",
      "teve discussão sobre estratégias de jogo que dividiu a casa",
      "criou tensão no grupo com provocação calculada",
      "explodiu em uma discussão acalorada no jardim",
      "fez acusações graves contra alguém na frente de todos",
      "virou o jogo contra um aliado de forma dramática",
      "provocou uma briga generalizada na casa por ciúme",
      "espalhou um boato devastador que destruiu reputações",
      "teve briga épica por causa de comida escondida",
      "criou drama desnecessário por paranoia excessiva",
      "explodiu contra alguém por algo insignificante",
      "fez escândalo por não conseguir dormir direito",
      "brigou feio por causa de uso do banheiro",
      "teve surto por alguém mexer em suas coisas",
      "criou confusão por mal-entendido sobre aliança",
      "explodiu contra produção por regra injusta",
      "teve briga histórica por causa de jogo de cartas",
      "criou polêmica com comentário sobre aparência alheia",
      "fez escândalo por ter que dividir cama",
      "brigou violentamente por causa de música alta",
      "teve discussão filosófica que virou briga pessoal",
      "criou drama por causa de piada mal interpretada",
      "explodiu por alguém comer sua comida especial",
      "teve briga por causa de ronco excessivo",
      "criou confusão por causa de fofoca mal contada",
      "fez escândalo por não poder usar telefone",
      "brigou por causa de divisão injusta de tarefas",
      "teve surto por alguém cantar demais",
      "criou drama por causa de jogo injusto",
      "explodiu contra alguém que não limpa direito",
      "teve briga por causa de temperatura do ar condicionado",
      "criou polêmica por comentário sobre política",
      "fez escândalo por ter que acordar cedo",
      "brigou por causa de uso excessivo do espelho",
      "teve discussão por causa de ritual religioso",
      "criou confusão por causa de brincadeira pesada",
      "explodiu por alguém usar sua escova de dente",
      "teve briga por causa de festa muito barulhenta",
      "criou drama por não conseguir falar com psicólogo",
      "fez escândalo por alguém estragar sua roupa",
      
      // === COMPORTAMENTOS SOCIAIS (30+ novas) ===
      "se isolou dos outros participantes no quarto escuro",
      "surpreendeu com atitude inesperada de generosidade extrema",
      "ganhou destaque durante uma festa com dança incrível",
      "demonstrou habilidades culinárias fazendo jantar de 5 estrelas",
      "protagonizou uma cena hilária imitando outros participantes",
      "demonstrou talento artístico pintando mural na parede",
      "teve insights profundos sobre o jogo que mudaram tudo",
      "criou um momento mágico com outros participantes cantando",
      "mostrou lado competitivo em jogos casuais até de madrugada",
      "se tornou o centro das atenções com história maluca",
      "fez todos rirem com suas piadas durante horas",
      "virou o palhaço da casa com imitações perfeitas",
      "se tornou(u) o(a) filósofo(a) da casa com reflexões profundas",
      "criou novo jogo que todos adoraram jogar",
      "se tornou(u) o(a) cozinheiro(a) oficial da casa",
      "virou terapeuta não oficial de todos os participantes",
      "se tornou(u) o(a) animador(a) das festas",
      "criou tradição de contar histórias antes de dormir",
      "virou o(a) organizador(a) de eventos especiais",
      "se tornou(u) o(a) mediador(a) de conflitos da casa",
      "criou grupo de exercícios que todos seguem",
      "virou o(a) professor(a) de dança da casa",
      "se tornou(u) o(a) conselheiro(a) amoroso de todos",
      "criou ritual matinal que energiza a casa",
      "virou o(a) comediante oficial com stand-up diário",
      "se tornou(u) o(a) massagista da casa aliviando tensões",
      "criou competição amigável que uniu todo mundo",
      "virou o(a) DJ da casa escolhendo músicas perfeitas",
      "se tornou(u) o(a) estilista ajudando nos looks",
      "criou momento de meditação coletiva que relaxou todos"
    ];
      
      // Comportamentos na Cozinha
      "queimou o jantar e causou confusão",
      "preparou uma refeição especial para todos",
      "se recusou a cozinhar por birra",
      "ensinou uma receita da família",
      "comeu escondido durante a madrugada",
      "organizou um concurso culinário improvisado",
      
      // Situações de Limpeza e Casa
      "se recusou a limpar alegando estar doente",
      "limpou obsessivamente por horas",
      "escondeu objetos de outros participantes",
      "reorganizou completamente um cômodo",
      "flagrou alguém mexendo em suas coisas",
      "criou um sistema eficiente de organização",
      
      // Interações Matinais
      "acordou de mau humor e brigou com todos",
      "animou a casa cantando de manhã",
      "dormiu até muito tarde e perdeu tarefas",
      "teve pesadelos e acordou gritando",
      "fez exercícios e motivou outros",
      "tomou banho por tempo excessivo",
      
      // Situações de Festa e Diversão
      "bebeu demais e fez coisas constrangedoras",
      "animou a festa com danças malucas",
      "se isolou durante a celebração",
      "organizou jogos e brincadeiras",
      "dormiu no meio da festa",
      "flertou com várias pessoas",
      
      // Comportamentos Noturnos
      "fez roncha e incomodou o quarto",
      "conversou sozinho(a) durante a madrugada",
      "flagrou segredos sendo contados",
      "teve insônia e perturbou outros",
      "sonambulou pela casa",
      "fez lanche secreto na cozinha",
      
      // Situações com Objetos Pessoais
      "emprestou roupas sem pedir",
      "perdeu algo muito importante",
      "achou um objeto que não era seu",
      "quebrou algo valioso de outro participante",
      "fez uma customização criativa",
      "organizou um 'brechó' na casa",
      
      // Conflitos de Convivência
      "brigou por causa do banheiro",
      "discutiu sobre o volume da música",
      "se incomodou com hábitos de higiene alheios",
      "reclamou do cheiro de comida",
      "protestou contra regras da casa",
      "criou tensão no quarto",
      
      // Momentos de Reflexão
      "questionou suas escolhas de vida",
      "teve insights sobre relacionamentos",
      "refletiu sobre o que mais valoriza",
      "pensou em desistir do programa",
      "meditou no jardim sozinho(a)",
      "escreveu poesias/pensamentos",
      
      // === SITUAÇÕES INUSITADAS E EXTRAS (50+ novas) ===
      "tentou fazer uma pegadinha que deu errado",
      "imitou outros participantes hilariantemente",
      "criou um personagem/alter ego",
      "fingiu estar doente para chamar atenção",
      "teve uma superstição maluca",
      "acreditou em teorias conspiratórias sobre o jogo",
      
      // Romance e Relacionamentos EXTRAS
      "teve primeiro beijo apaixonado que virou lenda",
      "criou triângulo amoroso que dividiu a casa",
      "fez declaração de amor épica no jardim",
      "teve briga de casal que todos comentaram",
      "criou momento romântico inesquecível na piscina",
      
      // Confissões e Revelações EXTRAS  
      "revelou segredo chocante sobre seu passado",
      "confessou manipulação que vinha fazendo há semanas",
      "admitiu preconceito que tinha contra alguém",
      "expôs estratégia secreta de outro participante",
      "confessou crush que ninguém imaginava",
      
      // Atitudes Extremas EXTRAS
      "teve crise de ansiedade que preocupou todos",
      "fez gesto heroico que salvou situação",
      "mostrou lado cruel que chocou a casa",
      "traiu confiança de aliado de forma brutal",
      "teve surto que requereu intervenção",
      
      // Momentos Únicos EXTRAS
      "criou tradição que toda casa adotou",
      "resolveu mistério que intrigava há dias",
      "teve premonição que se realizou",
      "criou algo artístico que impressionou todos",
      "fez descoberta importante sobre a casa",
      
      // Bizarrices e Peculiaridades EXTRAS
      "comeu quantidade absurda de comida de uma vez",
      "dormiu tempo recorde preocupando outros",
      "falou sozinho(a) criando teorias malucas",
      "teve obsessão temporária com objeto específico",
      "criou superstição que outros adotaram",
      "fez ritual estranho com materiais da casa",
      "teve conversa profunda com plantas",
      "criou idioma próprio que viralizou",
      "fez imitação perfeita que confundiu todos",
      "teve comportamento animal hilário",
      
      // Interações Sociais EXTRAS
      "virou terapeuta não oficial da casa",
      "se tornou palhaço oficial com piadas diárias",
      "criou grupo de exercícios que todos seguem",
      "organizou festa que uniu toda casa",
      "se tornou mediador de todos os conflitos",
      "criou competição que viciou geral",
      "virou DJ escolhendo músicas perfeitas",
      "se tornou estilista ajudando nos looks",
      "criou ritual matinal energizante",
      "organizou intervenção para ajudar alguém"
    ;

    // === NARRATIVAS DE EVENTOS ESPECIAIS ===
    this.narrativasEventosEspeciais = {
      'inicio_semana': [
        "está ansioso(a) para os desafios da nova semana",
        "fez promessas de mudança de comportamento",
        "estabeleceu novos objetivos estratégicos",
        "conversou sobre saudades de casa",
        "planejou alianças para a semana"
      ],
      'pos_eliminacao': [
        "ficou aliviado(a) por não ter saído",
        "sentiu culpa pela eliminação de alguém",
        "comemorou secretamente a saída de rival",
        "ficou pensativo(a) sobre a própria situação",
        "fortaleceu laços com quem ficou"
      ],
      'pre_prova': [
        "treinou secretamente para a prova",
        "tentou descobrir detalhes da competição",
        "fez acordos estratégicos antes da disputa",
        "demonstrou nervosismo visível",
        "motivou outros participantes"
      ]
    };

    // === NARRATIVAS DE PERSONALIDADE INTENSA ===
    this.narrativasPersonalidadeIntensa = {
      'narcisista_extremo': [
        "passou horas se arrumando e se admirando",
        "interrompeu conversas para falar de si",
        "minimizou os problemas dos outros",
        "exigiu atenção especial dos colegas",
        "criticou a aparência de outros participantes"
      ],
      'manipulador_expert': [
        "plantou dúvidas sobre alguém estrategicamente",
        "fingiu ser vítima para ganhar apoio",
        "usou informações pessoais contra alguém",
        "criou conflitos entre outras pessoas",
        "mudou de discurso dependendo da audiência"
      ],
      'competitivo_obsessivo': [
        "transformou tudo em competição",
        "não conseguiu aceitar uma derrota simples",
        "treinou obsessivamente para próximas provas",
        "estudou estratégias de outros reality shows",
        "ficou irritado(a) com sucesso alheio"
      ]
    };
  }

  // Sistema atualizado - usar novo sistema de personalidade avançado
  calcularChanceProva(participante, tipoProva) {
    let base = 50;
    let modificador = 1.0;

    switch (tipoProva) {
      case "resistencia":
      case "fisica":
        // Usar resiliência ao estresse como base para provas físicas/resistência
        base = ((participante.traits?.resilienciaEstresse || 3) * 20); // Escala 1-5 para 20-100
        // Competitividade aumenta performance em provas físicas
        modificador *= 1 + ((participante.traits?.competitividade || 3) - 3) * 0.1;
        break;
        
      case "estrategia":
      case "mental":
        // Usar sociabilidade e manipulação para provas mentais/estratégicas
        const traits = participante.traits || {};
        base = (((traits.sociabilidade || 3) + (traits.manipulacao || 3)) / 2) * 20;
        // Competitividade ajuda em estratégia
        modificador *= 1 + ((traits.competitividade || 3) - 3) * 0.05;
        break;
        
      case "anjo":
        // Prova do anjo - mistura de sorte e carisma
        const traitsAnjo = participante.traits || {};
        base = (((traitsAnjo.sociabilidade || 3) + (traitsAnjo.lealdade || 3)) / 2) * 20;
        // Adicionar fator de sorte
        base = (base + 50) / 2; // 50% habilidade, 50% sorte
        break;
        
      case "sorte":
        base = 50; // Prova de sorte é igual para todos
        break;
        
      case "geral":
        // Média de todas as características para provas gerais
        const allTraits = participante.traits || {};
        base = ((
          (allTraits.sociabilidade || 3) +
          (allTraits.competitividade || 3) +
          (allTraits.resilienciaEstresse || 3) +
          (allTraits.narcisismo || 3) +
          (allTraits.manipulacao || 3) +
          (allTraits.lealdade || 3)
        ) / 6) * 20;
        break;
    }

    // Modificadores baseados no estilo de jogo
    const bonusEstilo = this.getBonusEstiloJogo(participante.estiloJogo, tipoProva);
    
    // Modificadores baseados no perfil emocional
    const bonusPerfil = this.getBonusPerfilEmocional(participante.perfilEmocional, tipoProva);
    
    // Modificadores baseados em tendências comportamentais
    const bonusTendencias = this.getBonusTendencias(participante.tendencias || [], tipoProva);

    // Aplicar todos os modificadores
    base = base * modificador * bonusEstilo * bonusPerfil * bonusTendencias;
    
    // Garantir que fique entre 5 e 95
    return Math.min(Math.max(base, 5), 95);
  }

  // Sistema baseado no estilo de jogo
  getBonusEstiloJogo(estiloJogo, tipoProva) {
    const modificadores = {
      'estrategista': {
        mental: 1.4,
        estrategia: 1.4,
        fisica: 0.9,
        resistencia: 0.9,
        geral: 1.2
      },
      'social': {
        mental: 1.2,
        estrategia: 1.1,
        fisica: 1.0,
        resistencia: 1.0,
        geral: 1.1
      },
      'competitivo': {
        fisica: 1.4,
        resistencia: 1.4,
        mental: 1.1,
        estrategia: 1.1,
        geral: 1.3
      },
      'observador': {
        mental: 1.3,
        estrategia: 1.2,
        fisica: 0.8,
        resistencia: 0.9,
        geral: 1.0
      },
      'protagonista': {
        fisica: 1.2,
        mental: 1.1,
        resistencia: 1.2,
        estrategia: 0.9,
        geral: 1.1
      }
    };

    return modificadores[estiloJogo]?.[tipoProva] || 1.0;
  }

  // Sistema baseado no perfil emocional
  getBonusPerfilEmocional(perfilEmocional, tipoProva) {
    const modificadores = {
      'equilibrado': {
        fisica: 1.1,
        mental: 1.2,
        resistencia: 1.2,
        estrategia: 1.1,
        geral: 1.2
      },
      'volatil': {
        fisica: 1.3,
        mental: 0.8,
        resistencia: 0.7,
        estrategia: 0.8,
        geral: 0.9
      },
      'sensivel': {
        fisica: 0.8,
        mental: 1.1,
        resistencia: 0.6,
        estrategia: 1.0,
        geral: 0.8
      },
      'resiliente': {
        fisica: 1.3,
        mental: 1.1,
        resistencia: 1.5,
        estrategia: 1.0,
        geral: 1.3
      },
      'dramatico': {
        fisica: 1.1,
        mental: 0.9,
        resistencia: 1.0,
        estrategia: 0.9,
        geral: 1.0
      }
    };

    return modificadores[perfilEmocional]?.[tipoProva] || 1.0;
  }

  // Sistema baseado em tendências comportamentais
  getBonusTendencias(tendencias, tipoProva) {
    let bonusTotal = 1.0;
    
    const modificadoresTendencias = {
      'propenso-brigas': {
        fisica: 1.2,
        resistencia: 1.1,
        mental: 0.9,
        estrategia: 0.8
      },
      'chora-facilmente': {
        fisica: 0.8,
        resistencia: 0.7,
        mental: 0.9,
        estrategia: 0.9
      },
      'busca-holofotes': {
        fisica: 1.1,
        mental: 1.0,
        resistencia: 1.0,
        estrategia: 0.9
      },
      'joga-sujo': {
        mental: 1.3,
        estrategia: 1.4,
        fisica: 1.0,
        resistencia: 1.0
      },
      'vitimista': {
        mental: 1.1,
        estrategia: 1.2,
        fisica: 0.9,
        resistencia: 0.8
      },
      'fofoqueiro': {
        mental: 1.2,
        estrategia: 1.3,
        fisica: 0.9,
        resistencia: 0.9
      },
      'inseguro': {
        fisica: 0.9,
        mental: 0.8,
        resistencia: 0.8,
        estrategia: 0.9
      },
      'carismatico': {
        fisica: 1.1,
        mental: 1.2,
        resistencia: 1.1,
        estrategia: 1.1
      },
      'observador-silencioso': {
        mental: 1.3,
        estrategia: 1.4,
        fisica: 0.9,
        resistencia: 1.0
      },
      'reage-mal-critica': {
        fisica: 0.9,
        mental: 0.8,
        resistencia: 0.7,
        estrategia: 0.8
      },
      'se-isola': {
        fisica: 0.8,
        mental: 0.9,
        resistencia: 0.9,
        estrategia: 1.1
      },
      'provocador': {
        fisica: 1.2,
        mental: 1.0,
        resistencia: 1.1,
        estrategia: 0.9
      },
      'desobediente': {
        fisica: 1.1,
        mental: 0.8,
        resistencia: 1.0,
        estrategia: 0.7
      },
      'comportamento-inadequado': {
        fisica: 1.0,
        mental: 0.7,
        resistencia: 0.9,
        estrategia: 0.6
      }
    };

    // Aplicar modificadores de cada tendência (máximo 3 para não dar vantagem excessiva)
    tendencias.slice(0, 3).forEach(tendencia => {
      const modificador = modificadoresTendencias[tendencia];
      if (modificador && modificador[tipoProva]) {
        bonusTotal *= modificador[tipoProva];
      }
    });

    return bonusTotal;
  }

  // Calcular carisma geral baseado no novo sistema
  calcularCarismaGeral(participante) {
    const traits = participante.traits || {};
    let carismaBase = (traits.sociabilidade || 3) * 20; // Base da sociabilidade
    
    // Modificadores baseados no estilo de jogo
    const modificadoresEstilo = {
      'social': 1.3,
      'protagonista': 1.4,
      'estrategista': 1.1,
      'competitivo': 1.0,
      'observador': 0.8
    };
    
    carismaBase *= modificadoresEstilo[participante.estiloJogo] || 1.0;
    
    // Modificadores baseados no perfil emocional
    const modificadoresPerfil = {
      'equilibrado': 1.2,
      'dramatico': 1.3,
      'resiliente': 1.1,
      'volatil': 0.9,
      'sensivel': 0.8
    };
    
    carismaBase *= modificadoresPerfil[participante.perfilEmocional] || 1.0;
    
    // Bônus/penalidades por tendências
    const tendencias = participante.tendencias || [];
    if (tendencias.includes('carismatico')) carismaBase *= 1.4;
    if (tendencias.includes('busca-holofotes')) carismaBase *= 1.2;
    if (tendencias.includes('fofoqueiro')) carismaBase *= 1.1;
    if (tendencias.includes('inseguro')) carismaBase *= 0.8;
    if (tendencias.includes('se-isola')) carismaBase *= 0.7;
    if (tendencias.includes('provocador')) carismaBase *= 1.1;
    
    // Narcisismo aumenta carisma percebido
    const bonusNarcisismo = 1 + ((traits.narcisismo || 3) - 3) * 0.1;
    carismaBase *= bonusNarcisismo;
    
    return Math.max(20, Math.min(100, carismaBase));
  }

  // Gerar narrativas da semana
  gerarNarrativas(participantes) {
    const eventos = [];
    const ativos = participantes.filter((p) => p.ativo);

    // 5-8 eventos por semana para MAIS dinamismo e variedade
    const numEventos = Math.floor(Math.random() * 4) + 5;
    const participantesUsados = new Set();

    for (let i = 0; i < numEventos && eventos.length < ativos.length * 2; i++) {
      const participante = ativos[Math.floor(Math.random() * ativos.length)];
      
      // Permitir que um participante tenha no máximo 2 narrativas por semana
      const vezesUsado = Array.from(participantesUsados).filter(nome => nome === participante.nome).length;
      if (vezesUsado >= 2) continue;
      
      let narrativa;
      let tipoNarrativa = Math.random();
      
      if (tipoNarrativa < 0.25) {
        // 25% chance: Narrativa de personalidade intensa
        narrativa = this.escolherNarrativaPersonalidadeIntensa(participante);
      } else if (tipoNarrativa < 0.45) {
        // 20% chance: Narrativa de eventos especiais baseada no contexto
        narrativa = this.escolherNarrativaEvento(participante);
      } else if (tipoNarrativa < 0.65) {
        // 20% chance: Interação entre participantes
        const outroParticipante = ativos.find(p => p.nome !== participante.nome && !participantesUsados.has(p.nome));
        if (outroParticipante) {
          narrativa = this.gerarNarrativaInteracao(participante, outroParticipante);
          participantesUsados.add(outroParticipante.nome);
        } else {
          narrativa = this.escolherNarrativaPersonalizada(participante);
        }
      } else {
        // 35% chance: Narrativa personalizada baseada em traits
        narrativa = this.escolherNarrativaPersonalizada(participante);
      }
      
      participantesUsados.add(participante.nome);
      
      // Adicionar emojis contextuais mais variados
      const emoji = this.obterEmojiContextualExpandido(participante, narrativa);
      eventos.push(`${emoji} ${participante.nome} ${narrativa}`);
    }

    // Adicionar 1-2 eventos gerais da casa
    const eventosGerais = [
      "🏠 A casa ganhou uma festa como recompensa pelas tarefas",
      "📺 Os participantes assistiram a um filme juntos na sala",
      "🍕 Foi dia de pizza especial para todos",
      "🎵 Rolou uma sessão de karaokê animada",
      "🧹 Dia de faxina geral mobilizou toda a casa",
      "📱 Chegou um comunicado importante da produção",
      "🎁 Os participantes ganharam uma surpresa especial",
      "⚡ Houve instabilidade na energia que gerou burburinho"
    ];
    
    const numEventosGerais = Math.floor(Math.random() * 2) + 1;
    for (let i = 0; i < numEventosGerais; i++) {
      const eventoGeral = eventosGerais[Math.floor(Math.random() * eventosGerais.length)];
      if (!eventos.some(e => e.includes(eventoGeral))) {
        eventos.push(eventoGeral);
      }
    }

    return eventos;
  }

  // Escolher narrativa personalizada baseada na personalidade
  escolherNarrativaPersonalizada(participante) {
    const estiloJogo = participante.estiloJogo || 'equilibrado';
    const perfilEmocional = participante.perfilEmocional || 'equilibrado';
    const tendencias = participante.tendencias || [];
    
    // 40% chance de usar narrativa do estilo de jogo
    if (Math.random() < 0.4 && this.narrativasEstilo[estiloJogo]) {
      const narrativasEstilo = this.narrativasEstilo[estiloJogo];
      return narrativasEstilo[Math.floor(Math.random() * narrativasEstilo.length)];
    }
    
    // 30% chance de usar narrativa do perfil emocional
    if (Math.random() < 0.3 && this.narrativasPerfil[perfilEmocional]) {
      const narrativasPerfil = this.narrativasPerfil[perfilEmocional];
      return narrativasPerfil[Math.floor(Math.random() * narrativasPerfil.length)];
    }
    
    // 20% chance de usar narrativa baseada em tendências
    if (Math.random() < 0.2 && tendencias.length > 0) {
      const tendenciaAleatoria = tendencias[Math.floor(Math.random() * tendencias.length)];
      if (this.narrativasTendencias[tendenciaAleatoria]) {
        const narrativasTendencia = this.narrativasTendencias[tendenciaAleatoria];
        return narrativasTendencia[Math.floor(Math.random() * narrativasTendencia.length)];
      }
    }
    
    // 10% restante usa narrativas gerais
    return this.narrativasGerais[Math.floor(Math.random() * this.narrativasGerais.length)];
  }

  // Gerar narrativa de interação entre dois participantes
  gerarNarrativaInteracao(participante1, participante2) {
    const interacoes = [
      // Alianças e Estratégias
      `teve uma conversa profunda com ${participante2.nome} sobre estratégias`,
      `criou uma aliança secreta com ${participante2.nome}`,
      `planejou com ${participante2.nome} como eliminar um rival`,
      `fez um pacto de proteção mútua com ${participante2.nome}`,
      `traiu a confiança de ${participante2.nome} revelando seus segredos`,
      `descobriu que ${participante2.nome} estava conspirando contra si`,
      `ofereceu proteção a ${participante2.nome} em troca de lealdade`,
      
      // Conflitos e Brigas
      `entrou em conflito com ${participante2.nome} durante o almoço`,
      `teve uma discussão acalorada com ${participante2.nome}`,
      `explodiu de raiva com ${participante2.nome} na frente de todos`,
      `fez acusações graves contra ${participante2.nome}`,
      `se envolveu em uma briga feia com ${participante2.nome}`,
      `provocou ${participante2.nome} até ele(a) perder a paciência`,
      `humilhou ${participante2.nome} publicamente`,
      `ameaçou ${participante2.nome} durante uma discussão`,
      `pegou ${participante2.nome} mentindo descaradamente`,
      
      // Reconciliações e Apoio
      `fez as pazes com ${participante2.nome} após um desentendimento`,
      `ajudou ${participante2.nome} em um momento difícil`,
      `consolou ${participante2.nome} durante uma crise emocional`,
      `defendeu ${participante2.nome} de ataques de outros`,
      `se desculpou sinceramente com ${participante2.nome}`,
      `estendeu a mão para ${participante2.nome} após uma briga`,
      
      // Fofocas e Manipulação
      `fofocou sobre outros participantes com ${participante2.nome}`,
      `espalhou rumores maldosos sobre ${participante2.nome}`,
      `tentou manipular ${participante2.nome} contra outros`,
      `revelou segredos íntimos de ${participante2.nome} para todos`,
      `usou informações pessoais contra ${participante2.nome}`,
      `plantou dúvidas na mente de ${participante2.nome}`,
      
      // Romance e Ciúmes
      `demonstrou interesse romântico por ${participante2.nome}`,
      `ficou com ciúmes da proximidade de ${participante2.nome} com outros`,
      `teve um momento íntimo com ${participante2.nome} no jardim`,
      `rejeitou as investidas de ${participante2.nome}`,
      `competiu com ${participante2.nome} pela atenção de alguém`,
      `flagrou ${participante2.nome} em situação comprometedora`,
      
      // Competição e Jogos
      `competiu amigavelmente com ${participante2.nome} em jogos`,
      `desafiou ${participante2.nome} para uma disputa acirrada`,
      `sabotou as chances de ${participante2.nome} em uma competição`,
      `se aliou temporariamente a ${participante2.nome} contra um inimigo comum`,
      
      // Colaboração e Atividades
      `planejou uma surpresa para a casa junto com ${participante2.nome}`,
      `formou uma dupla inseparável com ${participante2.nome}`,
      `trabalhou em harmonia com ${participante2.nome} nas tarefas`,
      `criou uma tradição especial com ${participante2.nome}`,
      `organizou uma rebelião junto com ${participante2.nome}`,
      
      // Dramas Intensos
      `teve uma crise de ciúmes por causa de ${participante2.nome}`,
      `se vingou de ${participante2.nome} de forma cruel`,
      `chantageou ${participante2.nome} com informações comprometedoras`,
      `rompeu definitivamente com ${participante2.nome}`,
      `perdoou ${participante2.nome} por uma traição terrível`,
      `descobriu que ${participante2.nome} falava mal pelas costas`,
      `confrontou ${participante2.nome} sobre suas mentiras`,
      `se aliou a ${participante2.nome} por conveniência`,
      
      // Momentos Únicos
      `teve uma revelação pessoal importante com ${participante2.nome}`,
      `compartilhou um segredo íntimo apenas com ${participante2.nome}`,
      `fez uma confissão chocante para ${participante2.nome}`,
      `salvou ${participante2.nome} de uma situação embaraçosa`,
      `expôs ${participante2.nome} na frente de toda a casa`,
      `teve uma conversa que mudou tudo com ${participante2.nome}`
    ];
    
    return interacoes[Math.floor(Math.random() * interacoes.length)];
  }

  // Obter emoji contextual baseado na personalidade e narrativa
  obterEmojiContextual(participante, narrativa) {
    // Conflitos e Brigas
    if (narrativa.includes('conflito') || narrativa.includes('discussão') || narrativa.includes('tensão') || 
        narrativa.includes('briga') || narrativa.includes('explodiu') || narrativa.includes('acusações') ||
        narrativa.includes('humilhou') || narrativa.includes('ameaçou') || narrativa.includes('provocou')) {
      return '⚡';
    }
    
    // Alianças e Estratégias
    if (narrativa.includes('aliança') || narrativa.includes('estratégia') || narrativa.includes('acordo') ||
        narrativa.includes('pacto') || narrativa.includes('planejou') || narrativa.includes('proteção')) {
      return '🤝';
    }
    
    // Traições e Manipulação
    if (narrativa.includes('traiu') || narrativa.includes('manipulou') || narrativa.includes('chantageou') ||
        narrativa.includes('sabotou') || narrativa.includes('conspiração') || narrativa.includes('vingou') ||
        narrativa.includes('joga-sujo') || narrativa.includes('quebrou acordo')) {
      return '🗡️';
    }
    
    // Fofocas e Segredos
    if (narrativa.includes('segredo') || narrativa.includes('informação') || narrativa.includes('revelou') ||
        narrativa.includes('fofocou') || narrativa.includes('rumores') || narrativa.includes('espalhou') ||
        narrativa.includes('cochichando') || narrativa.includes('confissão')) {
      return '🤫';
    }
    
    // Emoções e Vulnerabilidade
    if (narrativa.includes('emocionado') || narrativa.includes('chorou') || narrativa.includes('tocado') ||
        narrativa.includes('crise') || narrativa.includes('ansiedade') || narrativa.includes('vulnerabilidade') ||
        narrativa.includes('consolou') || narrativa.includes('apoio')) {
      return '😢';
    }
    
    // Romance e Relacionamentos
    if (narrativa.includes('romântico') || narrativa.includes('charme') || narrativa.includes('conquista') ||
        narrativa.includes('interesse romântico') || narrativa.includes('íntimo') || narrativa.includes('ciúmes') ||
        narrativa.includes('investidas') || narrativa.includes('flagrou')) {
      return '💕';
    }
    
    // Festas e Diversão
    if (narrativa.includes('festa') || narrativa.includes('diversão') || narrativa.includes('risadas') ||
        narrativa.includes('brincadeiras') || narrativa.includes('animou') || narrativa.includes('karaokê') ||
        narrativa.includes('hilária') || narrativa.includes('piadas')) {
      return '🎉';
    }
    
    // Liderança e Organização
    if (narrativa.includes('liderança') || narrativa.includes('organizou') || narrativa.includes('liderou') ||
        narrativa.includes('assumiu controle') || narrativa.includes('delegou') || narrativa.includes('rebelião')) {
      return '👑';
    }
    
    // Competição e Treino
    if (narrativa.includes('treinou') || narrativa.includes('competitivo') || narrativa.includes('prova') ||
        narrativa.includes('desafiou') || narrativa.includes('competiu') || narrativa.includes('disputa')) {
      return '💪';
    }
    
    // Isolamento e Reflexão
    if (narrativa.includes('isolou') || narrativa.includes('sozinho') || narrativa.includes('reflexão') ||
        narrativa.includes('se isolou') || narrativa.includes('sozinho')) {
      return '🤔';
    }
    
    // Drama e Teatralidade
    if (narrativa.includes('drama') || narrativa.includes('teatrais') || narrativa.includes('declarações impactantes') ||
        narrativa.includes('protagonizou') || narrativa.includes('centro das atenções') || narrativa.includes('holofotes')) {
      return '🎭';
    }
    
    // Culinária e Tarefas
    if (narrativa.includes('culinária') || narrativa.includes('cozinhou') || narrativa.includes('tarefas') ||
        narrativa.includes('faxina') || narrativa.includes('organização da casa')) {
      return '�‍🍳';
    }
    
    // Surpresas e Eventos Especiais
    if (narrativa.includes('surpresa') || narrativa.includes('presente') || narrativa.includes('especial') ||
        narrativa.includes('mágico') || narrativa.includes('tradição') || narrativa.includes('mistério')) {
      return '🎁';
    }
    
    // Heroísmo e Bondade
    if (narrativa.includes('heroico') || narrativa.includes('salvou') || narrativa.includes('generosidade') ||
        narrativa.includes('ajudou') || narrativa.includes('defendeu') || narrativa.includes('perdoou')) {
      return '�';
    }
    
    // Emoji padrão baseado no perfil emocional
    const perfis = {
      'dramatico': '🎭',
      'sensivel': '🌸',
      'volatil': '🌪️',
      'equilibrado': '⚖️',
      'resiliente': '🛡️'
    };
    
    return perfis[participante.perfilEmocional] || '📖';
  }

  // IA para indicação única do Líder (1 pessoa apenas)
  indicacaoLider(lider, candidatos) {
    if (candidatos.length === 0) return null;

    let escolhido;
    const liderTraits = lider.traits || {};
    const estiloJogo = lider.estiloJogo || 'equilibrado';

    // Lógica baseada no estilo de jogo do líder
    switch (estiloJogo) {
      case 'estrategico':
        // Indica maior ameaça com base em competitividade e manipulação
        escolhido = candidatos.reduce((a, b) => {
          const ameacaA = (a.traits?.competitividade || 3) + (a.traits?.manipulacao || 3);
          const ameacaB = (b.traits?.competitividade || 3) + (b.traits?.manipulacao || 3);
          return ameacaA > ameacaB ? a : b;
        });
        break;
      case 'competitivo':
        // Indica o mais competitivo (ameaça em provas)
        escolhido = candidatos.reduce((a, b) =>
          (a.traits?.competitividade || 3) > (b.traits?.competitividade || 3) ? a : b
        );
        break;
      case 'social':
        // Indica o menos sociável (que pode criar aliança)
        escolhido = candidatos.reduce((a, b) => 
          (a.traits?.sociabilidade || 3) < (b.traits?.sociabilidade || 3) ? a : b
        );
        break;
      case 'emocional':
        // Indica baseado na tendência do líder (se narcisista, indica outro narcisista)
        if (liderTraits.narcisismo >= 4) {
          escolhido = candidatos.reduce((a, b) =>
            (a.traits?.narcisismo || 3) > (b.traits?.narcisismo || 3) ? a : b
          );
        } else {
          // Indica alguém com baixa lealdade
          escolhido = candidatos.reduce((a, b) => 
            (a.traits?.lealdade || 3) < (b.traits?.lealdade || 3) ? a : b
          );
        }
        break;
      case 'equilibrado':
      default:
        // Indicação baseada em uma combinação de fatores
        escolhido = candidatos.reduce((a, b) => {
          const pontuacaoA = (a.traits?.competitividade || 3) + 
                           (a.traits?.manipulacao || 3) - 
                           (a.traits?.lealdade || 3);
          const pontuacaoB = (b.traits?.competitividade || 3) + 
                           (b.traits?.manipulacao || 3) - 
                           (b.traits?.lealdade || 3);
          return pontuacaoA > pontuacaoB ? a : b;
        });
    }

    return escolhido;
  }

  // IA para decisão do Anjo (IMUNIZAR alguém ANTES das indicações)
  decisaoAnjo(anjo, candidatos) {
    if (candidatos.length === 0) return null;
    
    // O anjo NÃO pode imunizar a si mesmo
    const candidatos_validos = candidatos.filter(p => p.nome !== anjo.nome && !p.imune && !p.lider);
    if (candidatos_validos.length === 0) return null;

    // ADICIONAR ALEATORIEDADE DE 30% para variar as decisões do Anjo
    if (Math.random() < 0.3) {
      // 30% chance de escolha aleatória (impulso ou decisão emocional)
      return candidatos_validos[Math.floor(Math.random() * candidatos_validos.length)];
    }

    let imunizado;
    const anjoTraits = anjo.traits || {};
    const estiloJogo = anjo.estiloJogo || 'equilibrado';

    // Criar um array de candidatos com pontuação para adicionar variabilidade
    let candidatosComPontuacao = candidatos_validos.map(candidato => {
      let pontuacao = 0;
      const traits = candidato.traits || {};

      // Lógica baseada no estilo de jogo do anjo
      switch (estiloJogo) {
        case 'estrategico':
          // Imuniza aliado estratégico (alta lealdade, boa competitividade)
          pontuacao = (traits.lealdade || 3) + (traits.competitividade || 3);
          break;
        case 'social':
          // Imuniza o mais sociável (proteção social)
          pontuacao = (traits.sociabilidade || 3) * 2;
          break;
        case 'emocional':
          // Se anjo é leal, protege quem é leal; se manipulador, protege aliado útil
          if (anjoTraits.lealdade >= 4) {
            pontuacao = (traits.lealdade || 3) * 2;
          } else if (anjoTraits.manipulacao >= 4) {
            pontuacao = (traits.competitividade || 3) + (traits.sociabilidade || 3);
          } else {
            // Decisão baseada em quem tem baixa resistência ao estresse (proteção)
            pontuacao = 6 - (traits.resilienciaEstresse || 3); // Inverter para proteger os mais frágeis
          }
          break;
        case 'competitivo':
          // Imuniza quem tem boa competitividade mas baixa manipulação (aliado confiável)
          pontuacao = (traits.competitividade || 3) - (traits.manipulacao || 3) + 3; // +3 para evitar valores negativos
          break;
        case 'equilibrado':
        default:
          // Imuniza baseado no menor risco (baixa ameaça, alta lealdade)
          pontuacao = (traits.lealdade || 3) - (traits.competitividade || 3) - (traits.manipulacao || 3) + 6; // +6 para evitar valores negativos
      }

      // Adicionar fator aleatório de ±20% para variabilidade
      const fatorAleatorio = 0.8 + (Math.random() * 0.4); // Entre 0.8 e 1.2
      pontuacao *= fatorAleatorio;

      return { candidato, pontuacao };
    });

    // Ordenar por pontuação e escolher um dos 3 melhores (se disponível)
    candidatosComPontuacao.sort((a, b) => b.pontuacao - a.pontuacao);
    
    // Escolher entre os top 3 para adicionar imprevisibilidade
    const topCandidatos = candidatosComPontuacao.slice(0, Math.min(3, candidatosComPontuacao.length));
    const escolhido = topCandidatos[Math.floor(Math.random() * topCandidatos.length)];
    
    return escolhido.candidato;
  }

  // IA para votação da casa
  votacaoDaCasa(todos, candidatos) {
    if (candidatos.length === 0) return null;
    
    // A casa tende a votar em quem é mais ameaçador, menos sociável, mais manipulador
    let pontuacoes = candidatos.map(p => {
      const traits = p.traits || {};
      
      // Fatores que aumentam chance de receber votos da casa
      const ameacaEstrategica = (traits.competitividade || 3) + (traits.manipulacao || 3);
      const antipatia = 5 - (traits.sociabilidade || 3); // Quanto menor sociabilidade, mais antipatia
      const narcisismo = traits.narcisismo || 3;
      const deslealdade = 5 - (traits.lealdade || 3);
      
      // Pontuação ponderada (quanto maior, mais chance de ser votado)
      const pontuacao = (ameacaEstrategica * 0.4) + 
                       (antipatia * 0.3) + 
                       (narcisismo * 0.2) + 
                       (deslealdade * 0.1) + 
                       (Math.random() * 2); // Fator aleatório
      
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

    // Chance de eliminação baseada na rejeição do público (novo sistema)
    let totalPeso = 0;
    const resultados = paredao.map((p) => {
      // Calcular fatores de rejeição usando novo sistema (50% determinístico + 50% aleatoriedade)
      let fatorRejeicao = this.calcularRejeicaoPublico(p);
      
      // ADICIONAR 50% DE ALEATORIEDADE para maior variação
      const fatorAleatorio = (Math.random() * 50) + 25; // Entre 25-75
      fatorRejeicao = (fatorRejeicao * 0.5) + (fatorAleatorio * 0.5);
      
      totalPeso += fatorRejeicao;
      return { ...p, pesoEliminacao: fatorRejeicao };
    });

    // Calcular porcentagens iniciais
    let votacao = resultados.map((p) => {
      let porcentagem = (p.pesoEliminacao / totalPeso) * 100;
      
      return {
        ...p,
        porcentagem: porcentagem,
      };
    });

    // Normalizar para somar exatamente 100%
    const total = votacao.reduce((sum, v) => sum + v.porcentagem, 0);
    votacao = votacao.map(v => ({
      ...v,
      porcentagem: (v.porcentagem / total) * 100
    }));

    // Arredondar porcentagens mantendo a soma em 100%
    let porcentagensArredondadas = votacao.map(v => ({
      ...v,
      porcentagemVoto: Math.floor(v.porcentagem)
    }));

    // Calcular diferença para distribuir os pontos restantes
    const somaArredondada = porcentagensArredondadas.reduce((sum, v) => sum + v.porcentagemVoto, 0);
    const diferenca = 100 - somaArredondada;

    // Distribuir os pontos restantes para os que têm maior parte decimal
    if (diferenca > 0) {
      const comDecimais = votacao.map((v, index) => ({
        index: index,
        decimal: v.porcentagem - Math.floor(v.porcentagem)
      })).sort((a, b) => b.decimal - a.decimal);

      for (let i = 0; i < diferenca; i++) {
        porcentagensArredondadas[comDecimais[i].index].porcentagemVoto++;
      }
    }

    return porcentagensArredondadas;
  }

  // Nova função para calcular rejeição do público
  calcularRejeicaoPublico(participante) {
    let rejeicao = 50; // Base
    const traits = participante.traits || {};
    
    // Fatores que aumentam rejeição
    const narcisismo = (traits.narcisismo || 3);
    if (narcisismo >= 4) rejeicao += (narcisismo - 3) * 15;
    
    const manipulacao = (traits.manipulacao || 3);
    if (manipulacao >= 4) rejeicao += (manipulacao - 3) * 12;
    
    // Sociabilidade baixa aumenta rejeição
    const sociabilidade = (traits.sociabilidade || 3);
    if (sociabilidade <= 2) rejeicao += (3 - sociabilidade) * 10;
    
    // Estilo de jogo afeta rejeição
    const modificadoresEstilo = {
      'estrategista': 1.2, // Mais rejeitado por jogar
      'protagonista': 1.3, // Mais rejeitado por drama
      'social': 0.7,       // Menos rejeitado por ser querido
      'competitivo': 1.1,  // Pouco mais rejeitado
      'observador': 0.9    // Menos rejeitado por não incomodar
    };
    
    rejeicao *= modificadoresEstilo[participante.estiloJogo] || 1.0;
    
    // Perfil emocional afeta rejeição
    const modificadoresPerfil = {
      'dramatico': 1.4,     // Muito rejeitado
      'volatil': 1.2,       // Rejeitado por instabilidade
      'sensivel': 0.8,      // Menos rejeitado por despertar pena
      'equilibrado': 0.9,   // Menos rejeitado
      'resiliente': 1.0     // Neutro
    };
    
    rejeicao *= modificadoresPerfil[participante.perfilEmocional] || 1.0;
    
    // Tendências que aumentam rejeição
    const tendencias = participante.tendencias || [];
    if (tendencias.includes('joga-sujo')) rejeicao *= 1.5;
    if (tendencias.includes('propenso-brigas')) rejeicao *= 1.3;
    if (tendencias.includes('vitimista')) rejeicao *= 1.2;
    if (tendencias.includes('fofoqueiro')) rejeicao *= 1.2;
    if (tendencias.includes('provocador')) rejeicao *= 1.3;
    if (tendencias.includes('desobediente')) rejeicao *= 1.4;
    if (tendencias.includes('comportamento-inadequado')) rejeicao *= 1.6;
    if (tendencias.includes('reage-mal-critica')) rejeicao *= 1.2;
    
    // Tendências que diminuem rejeição
    if (tendencias.includes('carismatico')) rejeicao *= 0.7;
    if (tendencias.includes('chora-facilmente')) rejeicao *= 0.8; // Desperta pena
    if (tendencias.includes('inseguro')) rejeicao *= 0.9;
    
    // Lealdade alta diminui rejeição
    const lealdade = (participante.lealdade || 3);
    if (lealdade >= 4) rejeicao *= 0.9;
    
    return Math.max(20, Math.min(100, rejeicao));
  }

  // === NOVAS FUNÇÕES PARA NARRATIVAS EXPANDIDAS ===
  
  // Escolher narrativa de personalidade intensa
  escolherNarrativaPersonalidadeIntensa(participante) {
    const traits = participante.traits || {};
    
    // Verificar se tem personalidade extrema
    if ((traits.narcisismo || 3) >= 4 && this.narrativasPersonalidadeIntensa.narcisista_extremo) {
      const opcoes = this.narrativasPersonalidadeIntensa.narcisista_extremo;
      return opcoes[Math.floor(Math.random() * opcoes.length)];
    }
    
    if ((traits.manipulacao || 3) >= 4 && this.narrativasPersonalidadeIntensa.manipulador_expert) {
      const opcoes = this.narrativasPersonalidadeIntensa.manipulador_expert;
      return opcoes[Math.floor(Math.random() * opcoes.length)];
    }
    
    if ((traits.competitividade || 3) >= 4 && this.narrativasPersonalidadeIntensa.competitivo_obsessivo) {
      const opcoes = this.narrativasPersonalidadeIntensa.competitivo_obsessivo;
      return opcoes[Math.floor(Math.random() * opcoes.length)];
    }
    
    // Se não tem personalidade extrema, usar narrativa normal
    return this.escolherNarrativaPersonalizada(participante);
  }

  // Escolher narrativa baseada em eventos especiais
  escolherNarrativaEvento(participante) {
    // Determinar contexto baseado na fase do jogo
    let contexto = 'inicio_semana';
    
    if (faseAtual === 'eliminacao' || Math.random() < 0.3) {
      contexto = 'pos_eliminacao';
    } else if (faseAtual === 'prova-lider' || Math.random() < 0.2) {
      contexto = 'pre_prova';
    }
    
    const opcoes = this.narrativasEventosEspeciais[contexto];
    if (opcoes && opcoes.length > 0) {
      return opcoes[Math.floor(Math.random() * opcoes.length)];
    }
    
    // Fallback para narrativa personalizada
    return this.escolherNarrativaPersonalizada(participante);
  }

  // Função de emojis expandida
  obterEmojiContextualExpandido(participante, narrativa) {
    // Emojis específicos para novas categorias
    const emojisPorPalavraChave = {
      'cozinha': ['👨‍🍳', '🍳', '🔥', '😋'],
      'limpeza': ['🧹', '🧽', '✨', '💪'],
      'dormir': ['😴', '🛏️', '💤', '🌙'],
      'festa': ['🎉', '💃', '🕺', '🥳'],
      'banheiro': ['🚿', '🧴', '⏰', '😤'],
      'reflexão': ['🤔', '💭', '📖', '🧘'],
      'pegadinha': ['😏', '🤡', '😂', '🎭'],
      'exercício': ['💪', '🏃‍♀️', '🏋️‍♂️', '⚡'],
      'romance': ['💕', '😍', '💋', '💐'],
      'conflito': ['😡', '💥', '🗯️', '⚡'],
      'comida': ['🍕', '🍔', '🍰', '🥘'],
      'música': ['🎵', '🎤', '🎸', '💿']
    };
    
    // Verificar palavras-chave na narrativa
    for (const [palavra, emojis] of Object.entries(emojisPorPalavraChave)) {
      if (narrativa.toLowerCase().includes(palavra)) {
        return emojis[Math.floor(Math.random() * emojis.length)];
      }
    }
    
    // Fallback para função original
    return this.obterEmojiContextual(participante, narrativa);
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
  
  if (finalistas.length < 2) {
    adicionarLog("❌ Erro: Deve haver pelo menos 2 finalistas!", "erro");
    return;
  }
  
  if (finalistas.length > 3) {
    adicionarLog("❌ Erro: Deve haver no máximo 3 finalistas!", "erro");
    return;
  }
  
  adicionarLog("🗳️ VOTAÇÃO FINAL EM ANDAMENTO!", "final");
  adicionarLog("👑 O público está votando para ESCOLHER o campeão!", "final");
  
  // Simular votação MUITO MAIS VARIADA para a final
  let votacao = finalistas.map(p => {
    const traits = p.traits || {};
    
    // Fatores que influenciam popularidade na final
    const carisma = bbbIA.calcularCarismaGeral(p);
    const sociabilidade = (traits.sociabilidade || 3) * 15; // 15-75
    const estrategia = (traits.manipulacao || 3) * 10; // 10-50
    const competitividade = (traits.competitividade || 3) * 12; // 12-60
    const lealdade = (traits.lealdade || 3) * 8; // 8-40
    
    // Personalidade influencia muito a final
    let bonusPersonalidade = 0;
    switch(p.personalidade) {
      case 'carismático': bonusPersonalidade = 25; break;
      case 'estratégico': bonusPersonalidade = 15; break;
      case 'competitivo': bonusPersonalidade = 20; break;
      case 'social': bonusPersonalidade = 22; break;
      case 'rebelde': bonusPersonalidade = 10; break;
      case 'líder': bonusPersonalidade = 18; break;
      default: bonusPersonalidade = 12;
    }
    
    // Estilo de jogo também influencia
    let bonusEstilo = 0;
    switch(p.estiloJogo) {
      case 'social': bonusEstilo = 20; break;
      case 'estrategista': bonusEstilo = 12; break;
      case 'competitivo': bonusEstilo = 15; break;
      case 'protagonista': bonusEstilo = 18; break;
      case 'observador': bonusEstilo = 8; break;
      default: bonusEstilo = 10;
    }
    
    // ALEATORIEDADE MUITO ALTA (50%) para finais imprevisíveis
    const fatorAleatorio = 20 + (Math.random() * 60); // Entre 20-80
    
    // Cálculo final com pesos diferentes
    let popularidadeBase = (carisma * 0.3) + (sociabilidade * 0.25) + (estrategia * 0.15) + 
                           (competitividade * 0.2) + (lealdade * 0.1) + bonusPersonalidade + bonusEstilo;
    
    // Aplicar aleatoriedade de 50%
    const popularidadeFinal = (popularidadeBase * 0.5) + (fatorAleatorio * 0.5);
    
    // Variação adicional para evitar empates
    const variacao = (Math.random() - 0.5) * 30; // ±15 pontos
    
    return {
      participante: p,
      pontuacao: Math.max(25, Math.min(85, popularidadeFinal + variacao))
    };
  });
  
  // Converter pontuações em porcentagens com distribuição mais realista
  const totalPontuacao = votacao.reduce((sum, v) => sum + v.pontuacao, 0);
  
  // Aplicar curva de distribuição para evitar empates
  votacao = votacao.map((v, index) => {
    let porcentagem = (v.pontuacao / totalPontuacao) * 100;
    
    // Amplificar diferenças (quem está na frente ganha mais)
    if (index === 0) porcentagem *= 1.3; // Líder ganha 30% a mais
    else if (index === 1) porcentagem *= 1.1; // 2º lugar ganha 10% a mais
    
    return {
      ...v,
      porcentagem: Math.max(20, Math.min(60, porcentagem))
    };
  });
  
  // Normalizar com algoritmo melhorado para evitar empates
  const total = votacao.reduce((sum, v) => sum + v.porcentagem, 0);
  votacao = votacao.map(v => ({
    ...v,
    porcentagem: (v.porcentagem / total) * 100
  }));

  // Arredondamento inteligente para evitar 33%-33%-33%
  let porcentagensFinais = votacao.map(v => ({
    ...v,
    porcentagem: Math.floor(v.porcentagem)
  }));

  // Distribuir pontos restantes priorizando diferenciação
  const somaArredondada = porcentagensFinais.reduce((sum, v) => sum + v.porcentagem, 0);
  const diferenca = 100 - somaArredondada;

  // Ordenar por maior parte decimal para distribuir pontos
  const comDecimais = votacao.map((v, index) => ({
    index: index,
    decimal: v.porcentagem - Math.floor(v.porcentagem),
    valor: Math.floor(v.porcentagem)
  })).sort((a, b) => b.decimal - a.decimal);

  // Distribuir pontos de forma a maximizar diferenças
  for (let i = 0; i < diferenca; i++) {
    porcentagensFinais[comDecimais[i].index].porcentagem++;
  }

  // Garantir que não há empates exatos - ajustar se necessário
  porcentagensFinais.sort((a, b) => b.porcentagem - a.porcentagem);
  
  // Se houver empate, quebrar aleatoriamente
  for (let i = 0; i < porcentagensFinais.length - 1; i++) {
    if (porcentagensFinais[i].porcentagem === porcentagensFinais[i + 1].porcentagem) {
      // Transferir 1-2% aleatoriamente
      const transferencia = 1 + Math.floor(Math.random() * 2);
      if (porcentagensFinais[i + 1].porcentagem > transferencia) {
        porcentagensFinais[i].porcentagem += transferencia;
        porcentagensFinais[i + 1].porcentagem -= transferencia;
      }
    }
  }
  
  votacao = porcentagensFinais;
  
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
  eventosDetalhados = []; // Limpar eventos da semana anterior
  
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
    case "evento":
      cor = "#8e24aa"; // Roxo para eventos específicos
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
  btnIniciarProva.addEventListener("click", async () => {
    if (faseAtual === "inicio") {
      // Verificar se IA está ativada para narrativas
      if (window.aiEngine && window.aiEngine.isEnabled) {
        adicionarLog("🤖 Gerando narrativas da semana with IA...", "info");
        
        try {
          console.log('🔍 Debug - Dados do jogo:', {
            semana: rodadaAtual,
            participantes: participantesAtivos?.length,
            url: window.aiEngine.apiUrl,
            keyExists: !!window.aiEngine.apiKey
          });
          
          const dadosJogo = {
            semana: rodadaAtual,
            participantes: participantesAtivos || [],
            lider: liderAtual || null,
            anjo: anjoAtual || null,
            paredao: paredaoAtual.length > 0 ? paredaoAtual : obterParedaoAtual(),
            eventosRecentes: eventosSemanais || [],
            eventosDetalhados: eventosDetalhados || [], // Novos eventos específicos
            provasRealizadas: []
          };
          
          const resumoIA = await window.aiEngine.gerarResumoSemanal(dadosJogo);
          
          // Exibir narrativa da IA
          exibirResumoSemanal(resumoIA);
          adicionarLog("📺 Narrativas da semana geradas pela IA!", "sucesso");
          
        } catch (error) {
          console.error('🔍 Debug IA - Erro completo:', error);
          adicionarLog(`⚠️ Erro na IA: ${error.message}`, "erro");
          adicionarLog("⚠️ IA indisponível, usando narrativas padrão", "info");
          // Fallback para narrativas normais
          eventosSemanais = bbbIA.gerarNarrativas(participantesAtivos);
          eventosSemanais.forEach((evento, index) => {
            setTimeout(() => adicionarLog(evento, "narrativa"), 500 * (index + 1));
          });
        }
      } else {
        // Gerar e mostrar narrativas padrão
        eventosSemanais = bbbIA.gerarNarrativas(participantesAtivos);

        adicionarLog(`📺 RESUMO DA SEMANA ${rodadaAtual}:`, "narrativa");
        eventosSemanais.forEach((evento, index) => {
          setTimeout(() => adicionarLog(evento, "narrativa"), 500 * (index + 1));
        });
      }

      setTimeout(() => {
        adicionarLog(`🎬 Agora é hora da Prova do Líder!`, "lider");
        faseAtual = "narrativa";
        atualizarInterface();
      }, 3000);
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

      // Registrar evento da Prova do Líder
      registrarEvento('prova_lider', {
        vencedor: vencedor.nome,
        personalidade: vencedor.personalidade,
        tipoProva: tipoProva,
        chance: resultados.find(r => r.participante === vencedor)?.chance || 0,
        participantes: ativos.length
      });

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
        
        // Registrar indicação do líder
        registrarEvento('indicacao_lider', {
          lider: liderAtual.nome,
          indicado: indicadoLider.nome,
          personalidadeLider: liderAtual.personalidade,
          personalidadeIndicado: indicadoLider.personalidade,
          candidatos: candidatosLider.length
        });
        
        adicionarLog(`🎯 ${liderAtual.nome} (Líder) indica: ${indicadoLider.nome}`, "paredao");
      }

      // 2. VOTAÇÃO DA CASA
      const candidatosCasa = participantesAtivos.filter((p) => 
        p.ativo && !p.lider && !p.imune && !p.paredao
      );

      if (candidatosCasa.length > 0) {
        const indicadoCasa = bbbIA.votacaoDaCasa(participantesAtivos, candidatosCasa);
        indicadoCasa.paredao = true;
        
        // Registrar votação da casa
        registrarEvento('votacao_casa', {
          indicado: indicadoCasa.nome,
          personalidade: indicadoCasa.personalidade,
          traits: indicadoCasa.traits || {},
          estiloJogo: indicadoCasa.estiloJogo || 'equilibrado',
          candidatos: candidatosCasa.length
        });
        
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
      // Atualizar variável global
      paredaoAtual = paredaoFinal;
      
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
      
      // Registrar evento da Prova do Anjo
      registrarEvento('prova_anjo', {
        vencedor: vencedorAnjo.nome,
        personalidade: vencedorAnjo.personalidade,
        tipoProva: tipoProvaAnjo,
        lider: liderAtual?.nome
      });
      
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
          
          // Registrar evento da imunização
          registrarEvento('imunizacao', {
            anjo: anjoAtual.nome,
            imunizado: imunizado.nome,
            candidatos: candidatosImunizacao.length,
            estrategia: anjoAtual.personalidade
          });
          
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

// FASE 4: VOTAÇÃO E ELIMINAÇÃO - MOVIDO PARA corrigirEventListeners()
// O event listener foi movido para a função corrigirEventListeners para evitar duplicatas

// Verificar fim do jogo
function verificarFimJogo(restantes) {
  // Se chegamos a 3 ou menos participantes, iniciar a final
  if (restantes <= 3 && restantes > 1 && faseAtual !== "final") {
    setTimeout(() => {
      if (restantes === 3) {
        adicionarLog("🎯 3 FINALISTAS DEFINIDOS!", "importante");
      } else if (restantes === 2) {
        adicionarLog("🎯 2 FINALISTAS DEFINIDOS!", "importante");
      }
      adicionarLog("🏆 Chegou a hora da GRANDE FINAL!", "final");
      iniciarFinalBBB();
    }, 2000);
    return;
  }

  if (restantes <= 1) {
    const vencedor = participantesAtivos.find((p) => p.ativo);
    const carismaGeral = this.calcularCarismaGeral(vencedor);
    
    adicionarLog(
      `🏆 ${vencedor.nome} é o GRANDE CAMPEÃO do BIG BROTHER BRASIL!`,
      "sucesso"
    );
    
    const traits = vencedor.traits || {};
    adicionarLog(
      `👑 Perfil do Campeão: ${vencedor.estiloJogo || 'equilibrado'} | ${vencedor.perfilEmocional || 'estavel'} | Carisma Geral: ${carismaGeral.toFixed(1)}`,
      "sucesso"
    );

    setTimeout(() => {
      alert(
        `🏆 PARABÉNS!\n\n${
          vencedor.nome
        } venceu o Big Brother Brasil!\n\nPerfil do Campeão:\n• Estilo: ${vencedor.estiloJogo || 'equilibrado'}\n• Perfil Emocional: ${vencedor.perfilEmocional || 'estavel'}\n• Sociabilidade: ${traits.sociabilidade || 3}\n• Competitividade: ${traits.competitividade || 3}\n• Resiliência: ${traits.resilienciaEstresse || 3}\n• Carisma Geral: ${carismaGeral.toFixed(1)}`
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

// 🤖 Funções de controle da IA
function toggleAI() {
  const button = document.getElementById('ai-toggle');
  const status = document.getElementById('ai-status');
  
  if (window.aiEngine && window.aiEngine.isEnabled) {
    window.aiEngine.disableAI();
    button.textContent = '🤖 IA: Desativada';
    button.className = 'ai-toggle disabled';
    status.textContent = '⚡ IA Offline';
    status.className = 'ai-status offline';
    adicionarLog("🤖 Sistema de IA desativado", "info");
  } else {
    const useAPI = confirm('Deseja usar uma API real de IA? (Clique "Cancelar" para usar narrativas simuladas)');
    
    if (useAPI) {
      const apiConfig = promptForAPIConfig();
      if (apiConfig && window.aiEngine) {
        window.aiEngine.enableAI(apiConfig);
        button.textContent = '🤖 IA: API Ativa';
        button.className = 'ai-toggle enabled';
        status.textContent = '🚀 IA API Online';
        status.className = 'ai-status online';
        adicionarLog("🤖 Sistema de IA com API ativado!", "sucesso");
      }
    } else {
      if (window.aiEngine) {
        window.aiEngine.isEnabled = true; // Habilitar com mocks
        button.textContent = '🤖 IA: Simulada';
        button.className = 'ai-toggle enabled';
        status.textContent = '🎭 IA Simulada Online';
        status.className = 'ai-status online';
        adicionarLog("🤖 Sistema de IA simulado ativado!", "sucesso");
      }
    }
  }
}

function promptForAPIConfig() {
  const providers = {
    '1': { name: 'Google AI Studio (Gemini)', url: 'https://generativelanguage.googleapis.com/v1beta', example: 'AIzaSy...', free: true },
    '2': { name: 'OpenAI (ChatGPT)', url: 'https://api.openai.com/v1', example: 'sk-proj-xxxxxxxx', free: false },
    '3': { name: 'Anthropic (Claude)', url: 'https://api.anthropic.com', example: 'sk-ant-xxxxxxxx', free: false },
    '4': { name: 'Groq (Ultra Rápido)', url: 'https://api.groq.com/openai/v1', example: 'gsk_...', free: true },
    '5': { name: 'API Customizada', url: null, example: 'sua-chave-api', free: 'depende' }
  };
  
  const choice = prompt(`🤖 Escolha o provedor de IA:

🆓 OPÇÕES GRATUITAS:
1️⃣ Google AI Studio (Gemini) - RECOMENDADO ⭐
   • 100% GRATUITO até 15 req/min
   • Excelente para português brasileiro
   • Site: https://aistudio.google.com

4️⃣ Groq (Ultra Rápido)
   • Gratuito com limites generosos
   • Velocidade insana
   • Site: https://console.groq.com

💰 OPÇÕES PAGAS (Melhores):
2️⃣ OpenAI (ChatGPT)
   • Custo: ~$0.03 por narrativa
   • Site: https://platform.openai.com

3️⃣ Anthropic (Claude)
   • Custo: ~$0.0125 por narrativa
   • Site: https://console.anthropic.com

5️⃣ API Customizada

Digite o número (1-5):`);
  
  const provider = providers[choice];
  if (!provider) {
    alert('❌ Opção inválida!');
    return null;
  }
  
  let url = provider.url;
  if (choice === '5') {
    url = prompt('🔗 URL da API customizada:', 'https://sua-api.com/v1');
  }
  
  const freeText = provider.free === true ? '\n🆓 Esta opção é GRATUITA!' : 
                  provider.free === false ? '\n💰 Esta opção é paga.' : '';
  
  const key = prompt(`🔑 Chave da API ${provider.name}:${freeText}
  
Formato esperado: ${provider.example}
(será armazenada localmente no seu navegador)

💡 ${getProviderTip(choice)}`);
  
  if (url && key) {
    // Validar formato da chave
    const isValidKey = validateApiKey(choice, key);
    
    if (!isValidKey) {
      alert('⚠️ Formato de chave inválido! Verifique se copiou corretamente.');
      return null;
    }
    
    // Salvar configuração localmente
    const config = { url, key, provider: provider.name, choice };
    localStorage.setItem('ai_config', JSON.stringify(config));
    
    alert(`✅ Configuração salva com sucesso!
Provedor: ${provider.name}
Chave: ${key.substring(0, 10)}...
${provider.free === true ? '🆓 Aproveitando a opção gratuita!' : '💰 Monitore seus gastos na plataforma!'}`);
    
    return { url, key, enabled: true, provider: choice };
  }
  return null;
}

function getProviderTip(choice) {
  const tips = {
    '1': 'Acesse aistudio.google.com, faça login e clique "Get API Key"',
    '2': 'Configure limites de gasto na plataforma OpenAI!',
    '3': 'Use Claude 3 Haiku para melhor custo-benefício!',
    '4': 'Acesse console.groq.com para obter sua chave gratuita',
    '5': 'Certifique-se que sua API está funcionando corretamente'
  };
  return tips[choice] || 'Verifique a documentação do provedor';
}

function validateApiKey(choice, key) {
  const validators = {
    '1': () => key.startsWith('AIza'), // Google AI Studio
    '2': () => key.startsWith('sk-'), // OpenAI
    '3': () => key.startsWith('sk-ant-'), // Anthropic
    '4': () => key.startsWith('gsk_'), // Groq
    '5': () => key.length > 10 // Custom
  };
  return validators[choice] ? validators[choice]() : key.length > 10;
}

// Integração com eventos do BBB
function integrarEventosIA() {
  if (!window.aiEngine || !window.aiEngine.isEnabled) return;
  
  // Gerar interações quando algo importante acontece
  const participantesAtivos = participantesAtivos?.filter(p => p.ativo) || [];
  if (participantesAtivos.length > 0) {
    setTimeout(async () => {
      try {
        const interacoes = await window.aiEngine.gerarInteracoes(
          { tipo: 'evento_geral', momento: new Date() },
          participantesAtivos.slice(0, 3),
          { fase: faseAtual, semana: semanaAtual || 1 }
        );
        exibirInteracoes(interacoes);
      } catch (error) {
        console.warn('Erro ao gerar interações IA:', error);
      }
    }, 2000);
  }
}

// Função para gerar resumo semanal
async function gerarResumoSemanalIA() {
  if (!window.aiEngine || !window.aiEngine.isEnabled) {
    adicionarLog("🤖 IA não está ativada para gerar resumos", "info");
    return;
  }
  
  const dadosJogo = {
    semana: rodadaAtual || 1,
    participantes: participantesAtivos || [],
    lider: liderAtual || null,
    anjo: anjoAtual || null,
    paredao: paredaoAtual.length > 0 ? paredaoAtual : obterParedaoAtual(),
    eventosRecentes: eventosSemanais || [],
    eventosDetalhados: eventosDetalhados || [], // Novos eventos específicos
    provasRealizadas: []
  };
  
  try {
    adicionarLog("🤖 Gerando resumo semanal com IA...", "info");
    const resumo = await window.aiEngine.gerarResumoSemanal(dadosJogo);
    exibirResumoSemanal(resumo);
    adicionarLog("📊 Resumo semanal gerado!", "sucesso");
  } catch (error) {
    console.error('Erro ao gerar resumo:', error);
    adicionarLog("❌ Erro ao gerar resumo semanal", "erro");
  }
}

// 🔧 Função de teste para debug da IA
function testarIA() {
  console.log('=== TESTE DA IA ===');
  console.log('aiEngine existe:', !!window.aiEngine);
  console.log('IA ativada:', window.aiEngine?.isEnabled);
  console.log('URL da API:', window.aiEngine?.apiUrl);
  console.log('Chave (primeiros 10 char):', window.aiEngine?.apiKey?.substring(0, 10));
  console.log('Chave completa length:', window.aiEngine?.apiKey?.length);
  
  if (window.aiEngine?.isEnabled) {
    // Teste simples da API
    testarConexaoAPI();
  } else {
    alert('🤖 Ative a IA primeiro!\n\nClique no botão "🤖 IA: Desativada" e configure uma chave API.');
  }
}

// Função para testar conexão direta com a API
async function testarConexaoAPI() {
  console.log('🔍 Testando conexão com API...');
  
  const testPayload = {
    endpoint: 'resumo-semanal',
    dados: {
      semana: 1,
      participantes: [
        { nome: 'João', ativo: true },
        { nome: 'Maria', ativo: true }
      ]
    }
  };
  
  try {
    const result = await window.aiEngine.callAPI(testPayload);
    console.log('✅ API funcionando! Resultado:', result);
    alert('✅ API funcionando perfeitamente!\n\nVocê pode usar a IA no simulador.');
  } catch (error) {
    console.error('❌ Erro na API:', error);
    alert(`❌ Erro na API:\n\n${error.message}\n\nVerifique sua chave API e conexão com internet.`);
  }
}

// Adicionar função global para debug no console
window.testarIA = testarIA;
window.debugEventos = function() {
  console.log('=== EVENTOS DETALHADOS DA SEMANA ===');
  console.log(`Semana atual: ${rodadaAtual}`);
  console.log(`Total de eventos: ${eventosDetalhados.length}`);
  
  eventosDetalhados.forEach((evento, index) => {
    console.log(`\n📝 Evento ${index + 1}:`);
    console.log(`Tipo: ${evento.tipo}`);
    console.log(`Timestamp: ${evento.timestamp}`);
    console.log(`Dados:`, evento.dados);
  });
  
  if (eventosDetalhados.length === 0) {
    console.log('⚠️ Nenhum evento específico foi registrado ainda.');
    console.log('💡 Execute algumas ações no jogo (Prova do Líder, Anjo, etc.) para ver os eventos sendo capturados.');
  }
};

// ============ CORREÇÃO DOS EVENT LISTENERS MÚLTIPLOS ============
function corrigirEventListeners() {
  console.log("🔧 Corrigindo event listeners múltiplos...");
  
  // CORRIGIR BOTÃO ELIMINAÇÃO
  const btnEliminacao = document.getElementById("btn-eliminacao");
  if (btnEliminacao) {
    // Clonar o elemento para remover todos os listeners
    const novoBtnEliminacao = btnEliminacao.cloneNode(true);
    btnEliminacao.parentNode.replaceChild(novoBtnEliminacao, btnEliminacao);
    
    // Adicionar apenas UM listener
    novoBtnEliminacao.addEventListener("click", function() {
      console.log("🔥 Botão eliminação clicado! Fase atual:", faseAtual);
      
      // Evitar múltiplas execuções
      if (novoBtnEliminacao.disabled) return;
      novoBtnEliminacao.disabled = true;
      
      setTimeout(() => {
        novoBtnEliminacao.disabled = false;
      }, 2000); // Re-habilitar após 2 segundos
      
      if (faseAtual === "prova-lider") {
        // PROVA DO ANJO (logo após prova do líder)
        const ativos = participantesAtivos.filter((p) => p.ativo && !p.lider);

        if (ativos.length === 0) {
          adicionarLog("⚠️ Não há participantes elegíveis para o Anjo!", "anjo");
          return;
        }

        // Simular Prova do Anjo
        adicionarLog(`😇 Prova do Anjo iniciada!`, "anjo");
        
        // Calcular chance para cada participante
        const resultadosAnjo = ativos.map((p) => ({
          participante: p,
          chance: bbbIA.calcularChanceProva(p, "anjo"),
        }));

        // Simular sorteio baseado nas chances
        const totalChancesAnjo = resultadosAnjo.reduce((sum, r) => sum + r.chance, 0);
        const sorteioAnjo = Math.random() * totalChancesAnjo;

        let acumuladoAnjo = 0;
        let vencedorAnjo = null;
        for (const resultado of resultadosAnjo) {
          acumuladoAnjo += resultado.chance;
          if (sorteioAnjo <= acumuladoAnjo) {
            vencedorAnjo = resultado.participante;
            break;
          }
        }

        // Fallback se algo der errado
        if (!vencedorAnjo) {
          vencedorAnjo = ativos[Math.floor(Math.random() * ativos.length)];
        }
        anjoAtual = vencedorAnjo;
        vencedorAnjo.anjo = true;

        adicionarLog(`😇 ${vencedorAnjo.nome} venceu a Prova do Anjo!`, "anjo");

        // Registrar evento da prova do anjo
        registrarEvento('prova_anjo', {
          vencedor: vencedorAnjo.nome,
          tipoProva: 'anjo',
          participantes: ativos.length
        });

        // Decisão do Anjo (IMUNIZAR)
        const candidatosImunizacao = participantesAtivos.filter(
          (p) => p.ativo && !p.lider && p.nome !== vencedorAnjo.nome
        );

        if (candidatosImunizacao.length > 0) {
          const imunizado = bbbIA.decisaoAnjo(vencedorAnjo, candidatosImunizacao);
          if (imunizado) {
            imunizado.imune = true;
            salvoAnjo = imunizado;
            
            // Registrar evento de imunização
            registrarEvento('imunizacao', {
              anjo: vencedorAnjo.nome,
              imunizado: imunizado.nome,
              personalidadeAnjo: vencedorAnjo.personalidade,
              personalidadeImunizado: imunizado.personalidade
            });

            adicionarLog(`🛡️ ${imunizado.nome} foi salvo(a) pelo Anjo!`, "anjo");
          }
        }

        faseAtual = "prova-anjo";
        atualizarInterface();
        renderParticipantesAtivos();
      } else if (faseAtual === "votacao") {
        // ELIMINAÇÃO (APENAS UMA VEZ!)
        const paredao = participantesAtivos.filter((p) => p.paredao && p.ativo);
        
        if (paredao.length === 0) {
          adicionarLog("⚠️ Erro: Nenhum participante no paredão!", "erro");
          return;
        }
        
        const eliminado = paredao.reduce((a, b) =>
          a.porcentagemVoto > b.porcentagemVoto ? a : b
        );

        // ELIMINAR APENAS UMA PESSOA
        eliminado.ativo = false;
        
        // Registrar eliminação (apenas uma vez)
        registrarEvento('eliminacao', {
          eliminado: eliminado.nome,
          porcentagem: eliminado.porcentagemVoto,
          personalidade: eliminado.personalidade,
          traits: eliminado.traits || {},
          estiloJogo: eliminado.estiloJogo || 'equilibrado',
          perfilEmocional: eliminado.perfilEmocional || 'estavel',
          paredao: paredao.map(p => ({ nome: p.nome, porcentagem: p.porcentagemVoto })),
          semanaEliminacao: rodadaAtual
        });
        
        adicionarLog(
          `❌ ${eliminado.nome} foi eliminado(a) com ${eliminado.porcentagemVoto}% dos votos!`,
          "eliminacao"
        );
        
        const carismaGeral = bbbIA.calcularCarismaGeral(eliminado);
        adicionarLog(
          `👋 ${eliminado.nome} deixa a casa do BBB com carisma geral de ${carismaGeral.toFixed(1)}`,
          "eliminacao"
        );

        // Limpar status de paredão dos outros participantes
        participantesAtivos.forEach(p => {
          if (p.nome !== eliminado.nome) {
            p.paredao = false;
            p.porcentagemVoto = 0;
          }
        });

        // Limpar paredão atual
        paredaoAtual = [];

        const restantes = participantesAtivos.filter((p) => p.ativo).length;
        
        faseAtual = "eliminacao";
        atualizarInterface();
        renderParticipantesAtivos();
        
        // Verificar fim do jogo após um delay
        setTimeout(() => {
          verificarFimJogo(restantes);
        }, 1000);
      }
    });
    
    console.log("✅ Event listener do botão eliminação corrigido!");
  }
  
  // CORRIGIR BOTÃO PRÓXIMA RODADA
  const btnProximaRodada = document.getElementById("btn-proxima-rodada");
  if (btnProximaRodada) {
    console.log("🔧 Corrigindo btn-proxima-rodada...");
    
    // Clonar o elemento para remover todos os listeners
    const novoBtnProximaRodada = btnProximaRodada.cloneNode(true);
    btnProximaRodada.parentNode.replaceChild(novoBtnProximaRodada, btnProximaRodada);
    
    // Adicionar APENAS UM listener com a lógica completa
    novoBtnProximaRodada.addEventListener("click", () => {
      console.log("🎯 Botão próxima rodada clicado! Fase atual:", faseAtual);
      
      // Evitar múltiplas execuções
      if (novoBtnProximaRodada.disabled) return;
      novoBtnProximaRodada.disabled = true;
      
      setTimeout(() => {
        novoBtnProximaRodada.disabled = false;
      }, 2000);
      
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

        // Aplicar porcentagens aos participantes originais
        resultadoVotacao.forEach((resultado) => {
          const participante = participantesAtivos.find(p => p.nome === resultado.nome);
          if (participante) {
            participante.porcentagemVoto = resultado.porcentagemVoto;
          }
        });

        // Mostrar porcentagens
        resultadoVotacao.forEach((p) => {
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
        
        // Registrar eliminação
        registrarEvento('eliminacao', {
          eliminado: eliminado.nome,
          porcentagem: eliminado.porcentagemVoto,
          personalidade: eliminado.personalidade,
          traits: eliminado.traits || {},
          estiloJogo: eliminado.estiloJogo || 'equilibrado',
          perfilEmocional: eliminado.perfilEmocional || 'estavel',
          paredao: paredao.map(p => ({ nome: p.nome, porcentagem: p.porcentagemVoto })),
          semanaEliminacao: rodadaAtual
        });
        
        adicionarLog(
          `❌ ${eliminado.nome} foi eliminado(a) com ${eliminado.porcentagemVoto}% dos votos!`,
          "eliminacao"
        );
        
        const carismaGeral = bbbIA.calcularCarismaGeral(eliminado);
        adicionarLog(
          `👋 ${eliminado.nome} deixa a casa do BBB com carisma geral de ${carismaGeral.toFixed(1)}`,
          "eliminacao"
        );

        // Limpar status de paredão dos outros participantes
        participantesAtivos.forEach(p => {
          if (p.nome !== eliminado.nome) {
            p.paredao = false;
            p.porcentagemVoto = 0;
          }
        });

        // Limpar paredão atual
        paredaoAtual = [];

        const restantes = participantesAtivos.filter((p) => p.ativo).length;
        
        // Verificar fim do jogo primeiro
        if (restantes <= 3) {
          faseAtual = "eliminacao";
          atualizarInterface();
          renderParticipantesAtivos();
          
          setTimeout(() => {
            verificarFimJogo(restantes);
          }, 1000);
          return;
        }
        
        // Se ainda há participantes suficientes, avançar para próxima semana
        adicionarLog(`📅 Eliminação concluída! Preparando Semana ${rodadaAtual + 1}...`, "sucesso");
        
        setTimeout(() => {
          // Avançar rodada e resetar estado
          rodadaAtual++;
          resetarRodada();
          faseAtual = "inicio";
          
          adicionarLog(`🎬 Iniciando Semana ${rodadaAtual} - Novas narrativas!`, "inicio");
          atualizarInterface();
          renderParticipantesAtivos();
        }, 2000);
      }
    });
    
    console.log("✅ Event listeners do btn-proxima-rodada corrigidos!");
  }
}

// Executar correção quando a página carrega
setTimeout(corrigirEventListeners, 1000);

// Aguardar o DOM estar pronto antes de carregar os dados
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", carregarDados);
} else {
  carregarDados();
}
