# 🏠 RodyReality - BBB Simulator

Um simulador avançado de reality show estilo Big Brother Brasil, com inteligência artificial integrada e sistema de personalidade complexo.

## ✨ Funcionalidades

### 🎯 **Sistema de Personalidade Avançado**
- **6 Traits de Personalidade**: Sociabilidade, Competitividade, Resiliência ao Estresse, Narcisismo, Manipulação, Lealdade
- **5 Estilos de Jogo**: Social, Estratégico, Competitivo, Protagonista, Observador
- **5 Perfis Emocionais**: Equilibrado, Dramático, Sensível, Volátil, Resiliente
- **20+ Tendências Comportamentais**: Carismático, Fofoqueiro, Provocador, etc.

### 🎮 **Simulação Completa**
- **Fases Realistas**: Narrativas → Prova do Líder → Prova do Anjo → Paredão → Eliminação
- **100+ Narrativas Únicas**: Baseadas em personalidade e contexto
- **Votações Inteligentes**: 60% baseado em personalidade + 40% aleatoriedade
- **Final Dinâmica**: Sistema de votação para escolher o campeão

### 🤖 **Inteligência Artificial Opcional**
- **Integração com APIs**: Google AI Studio, OpenAI, Anthropic, Groq
- **Narrativas Geradas por IA**: Interações personalizadas em tempo real
- **Modo Simulado**: Funciona sem API para teste

## 🚀 Como Usar

### **Instalação Local**
```bash
# Clone o repositório
git clone https://github.com/seu-usuario/rodyreality.git

# Entre na pasta
cd rodyreality

# Instale dependências (opcional - apenas para desenvolvimento)
npm install

# Inicie servidor local
npm run dev
# OU
python -m http.server 8000
```

### **Uso Online**
Acesse diretamente pelo GitHub Pages: [https://seu-usuario.github.io/rodyreality](https://seu-usuario.github.io/rodyreality)

## 📋 Como Jogar

1. **📝 Cadastre Participantes**
   - Acesse "Participantes" no menu
   - Crie de 10-20 participantes únicos
   - Configure personalidades detalhadas

2. **🎬 Inicie a Simulação**
   - Vá para "Rodadas"
   - Clique em "Iniciar Prova do Líder"
   - Acompanhe as narrativas da semana

3. **🏆 Complete as Fases**
   - Execute cada fase: Líder → Anjo → Paredão → Eliminação
   - Observe as decisões baseadas em personalidade
   - Continue até a Grande Final

## 🧠 Sistema de IA

### **Configuração Recomendada (Gratuita)**
1. Acesse [Google AI Studio](https://aistudio.google.com)
2. Obtenha sua chave API gratuita
3. No simulador, clique em "🤖 IA: Desativada"
4. Configure a chave API
5. Aproveite narrativas personalizadas!

### **Outras Opções**
- **Groq**: Ultra-rápido e gratuito
- **OpenAI**: Pago, alta qualidade
- **Anthropic**: Pago, excelente para português

## 📂 Estrutura do Projeto

```
rodyreality/
├── 📄 index.html          # Página principal
├── 📄 login.html          # Tela de entrada
├── 📄 participantes.html  # Cadastro de participantes
├── 📄 rodadas.html        # Simulação principal
├── 📄 dinamicas.html      # Dinâmicas especiais
├── 📁 css/               # Estilos
│   ├── main.css          # Estilos principais
│   ├── themes.css        # Temas de cor
│   ├── aiEngine.css      # Estilos da IA
│   └── personality-system.css # Sistema de personalidade
├── 📁 js/                # Scripts
│   ├── main.js           # Lógica principal
│   ├── rodadas.js        # Engine do BBB
│   ├── participantes.js  # Sistema de participantes
│   ├── aiEngine.js       # Integração com IA
│   └── colorThemes.js    # Temas de cor
└── 📄 package.json       # Configurações do projeto
```

## 🎯 Funcionalidades Técnicas

### **Aleatoriedade Balanceada**
- 60% das decisões baseadas em traits de personalidade
- 40% de fator aleatório para variedade
- Porcentagens sempre somam 100%

### **Sistema de Narrativas Expandido**
- **200+ Narrativas Únicas** categorizadas:
  - Comportamentos na cozinha, limpeza, festa
  - Interações matinais e noturnas
  - Situações românticas e conflitos
  - Eventos especiais e personalidade intensa

### **Debugging com Node.js**
```bash
# Verificar sintaxe e event listeners
node js/debug.js

# Servidor de desenvolvimento
node js/server.js
```

## 🛠️ Desenvolvimento

### **Tecnologias Utilizadas**
- **HTML5/CSS3**: Interface responsiva
- **JavaScript ES6+**: Lógica do simulador
- **LocalStorage**: Persistência de dados
- **APIs de IA**: Integração opcional
- **Node.js**: Ferramentas de desenvolvimento

### **Contribuições**
1. Fork o projeto
2. Crie uma branch: `git checkout -b minha-feature`
3. Commit: `git commit -m 'Adiciona nova feature'`
4. Push: `git push origin minha-feature`
5. Abra um Pull Request

## 📈 Versões

- **v1.0.0**: Sistema básico de simulação
- **v2.0.0**: Sistema de personalidade avançado
- **v3.0.0**: Integração com IA
- **v4.0.0**: Narrativas expandidas + Aleatoriedade balanceada

## 📞 Suporte

- **Issues**: [GitHub Issues](https://github.com/seu-usuario/rodyreality/issues)
- **Documentação**: [Wiki do Projeto](https://github.com/seu-usuario/rodyreality/wiki)

## 📜 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para detalhes.

---

**⭐ Se gostou do projeto, deixe uma estrela no GitHub!**

Desenvolvido com ❤️ por [RodyReality Team](https://github.com/seu-usuario)
