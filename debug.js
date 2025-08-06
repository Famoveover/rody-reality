// Debug helper para BBB Simulator
const fs = require('fs');
const path = require('path');

console.log('🔍 BBB SIMULATOR - DEBUGGING TOOL');
console.log('==================================\n');

// Função para validar sintaxe JavaScript
function validarSintaxe(arquivo) {
  try {
    const codigo = fs.readFileSync(arquivo, 'utf8');
    
    // Verificar sintaxe básica
    new Function(codigo);
    
    console.log(`✅ ${arquivo}: Sintaxe válida`);
    return true;
  } catch (error) {
    console.log(`❌ ${arquivo}: ERRO DE SINTAXE`);
    console.log(`   Linha: ${error.line || 'N/A'}`);
    console.log(`   Erro: ${error.message}`);
    return false;
  }
}

// Função para analisar event listeners duplicados
function analisarEventListeners(arquivo) {
  try {
    const codigo = fs.readFileSync(arquivo, 'utf8');
    const linhas = codigo.split('\n');
    
    const listeners = [];
    
    linhas.forEach((linha, index) => {
      if (linha.includes('addEventListener')) {
        listeners.push({
          linha: index + 1,
          codigo: linha.trim()
        });
      }
    });
    
    console.log(`\n📊 Análise de Event Listeners em ${arquivo}:`);
    console.log(`   Total encontrados: ${listeners.length}`);
    
    if (listeners.length > 0) {
      listeners.forEach(listener => {
        console.log(`   Linha ${listener.linha}: ${listener.codigo}`);
      });
    }
    
    return listeners;
  } catch (error) {
    console.log(`❌ Erro ao analisar ${arquivo}: ${error.message}`);
    return [];
  }
}

// Função para verificar dependências
function verificarDependencias() {
  const arquivosEssenciais = [
    'index.html',
    'scripts/rodadas.js',
    'scripts/participantes.js',
    'scripts/main.js',
    'styles/main.css'
  ];
  
  console.log('\n🔧 Verificando arquivos essenciais:');
  
  arquivosEssenciais.forEach(arquivo => {
    if (fs.existsSync(arquivo)) {
      console.log(`✅ ${arquivo}`);
    } else {
      console.log(`❌ ${arquivo} - AUSENTE`);
    }
  });
}

// Executar debugging
console.log('1. Verificando dependências...');
verificarDependencias();

console.log('\n2. Validando sintaxe JavaScript...');
const arquivosJS = [
  'scripts/rodadas.js',
  'scripts/participantes.js',
  'scripts/main.js'
];

arquivosJS.forEach(arquivo => {
  if (fs.existsSync(arquivo)) {
    validarSintaxe(arquivo);
  }
});

console.log('\n3. Analisando event listeners...');
if (fs.existsSync('scripts/rodadas.js')) {
  analisarEventListeners('scripts/rodadas.js');
}

console.log('\n🔍 Debugging concluído!');
