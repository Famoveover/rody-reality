// Login básico com redirecionamento

document.addEventListener("DOMContentLoaded", () => {
  // Aplica tema salvo
  if (localStorage.getItem("tema") === "escuro") {
    document.body.classList.add("tema-escuro");
  }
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

  // Login
  const formLogin = document.getElementById("form-login");
  if (formLogin) {
    formLogin.addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = document.getElementById("login-nome").value;
      const avatar = document.getElementById("login-avatar").value;
      localStorage.setItem("usuario_nome", nome);
      localStorage.setItem("usuario_avatar", avatar);
      window.location.href = "index.html";
    });
  }
});
