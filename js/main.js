// Redireciona para participantes.html ao clicar em 'Iniciar Simulação'
document.addEventListener("DOMContentLoaded", function () {
  const startBtn = document.getElementById("start-btn");
  if (startBtn) {
    startBtn.addEventListener("click", function () {
      window.location.href = "dinamicas.html";
    });
  }
});
// Lógica principal do simulador

document.addEventListener("DOMContentLoaded", () => {
  // Aplica tema salvo
  if (localStorage.getItem("tema") === "escuro") {
    document.body.classList.add("tema-escuro");
  }
  // Alternância de tema escuro
  const btnTemaEscuro = document.getElementById("btn-tema-escuro");
  if (btnTemaEscuro) {
    btnTemaEscuro.addEventListener("click", function () {
      document.body.classList.toggle("tema-escuro");
      // Salva tema no localStorage
      if (document.body.classList.contains("tema-escuro")) {
        localStorage.setItem("tema", "escuro");
      } else {
        localStorage.setItem("tema", "claro");
      }
    });
  }

  // Adicionar participante
  const form = document.getElementById("form-participante");
  const lista = document.getElementById("lista-participantes");
  if (form && lista) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = document.getElementById("nome-participante").value;
      const personalidade = document.getElementById(
        "personalidade-participante"
      ).value;
      const imagem = document.getElementById("imagem-participante").value;
      const li = document.createElement("li");
      li.textContent = `${nome} (${personalidade})`;
      lista.appendChild(li);
      form.reset();
    });
  }

  // Iniciar simulação
  const btnSimulacao =
    document.getElementById("iniciar-simulacao") ||
    document.getElementById("start-btn");
  const narrativa = document.getElementById("narrativa-gerada");
  if (btnSimulacao && narrativa) {
    btnSimulacao.addEventListener("click", () => {
      narrativa.textContent = "Simulação iniciada! (IA em breve)";
    });
  }
});
