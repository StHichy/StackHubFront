document.addEventListener("DOMContentLoaded", () => {

    // --- toggle portfólio ---
    const toggleBtn = document.getElementById("togglePortfolio");
    const closeBtn = document.getElementById("closePortfolio");
    const portfolioCard = document.querySelector(".portfolio-card");
    const cardPrincipal = document.querySelector(".card-principal");

    closeBtn.addEventListener("click", (e) => {
        e.stopPropagation(); // não é estritamente necessário aqui, mas mantém seguro
        portfolioCard.hidden = true;
        cardPrincipal.hidden = false;
    });

    toggleBtn.addEventListener("click", (e) => {
        e.stopPropagation(); // mantém apenas no toggle
        portfolioCard.hidden = !portfolioCard.hidden;
        cardPrincipal.hidden = !portfolioCard.hidden;
    });

    const conversaBtn = document.getElementById("conversa");
    const sidebar = document.querySelector(".sidebar");
    const mainContent = document.querySelector(".main-content");
    sidebar.classList.toggle("active");
   
    conversaBtn.addEventListener("click", () => {
        sidebar.classList.toggle("active");
        mainContent.classList.toggle("shrink");
    });

});

document.getElementById("salvarBtn").addEventListener("click", () => {
      const nome = document.getElementById("Nome").value;
      const idade = document.getElementById("Idade").value;
      const nivel = document.querySelector('input[name="nivel"]:checked');
      const profissao = document.getElementById("profissao").value;
      const skills = document.getElementById("skillsInput").value.split(",");

      // Atualiza nome + idade
      document.getElementById("previewNome").textContent =
        nome && idade ? `${nome}, ${idade}` : nome || idade || "Sem nome";

      // Atualiza nível
      document.getElementById("previewNivel").textContent = nivel ? nivel.value : "";

      // Atualiza profissão
      document.getElementById("previewProfissao").textContent = profissao || "Sem profissão";

      // Atualiza skills
      const skillsContainer = document.getElementById("previewSkills");
      skillsContainer.innerHTML = "";
      skills.forEach(skill => {
        if (skill.trim() !== "") {
          const span = document.createElement("span");
          span.className = "badge bg-dark me-1 mb-1";
          span.textContent = skill.trim();
          skillsContainer.appendChild(span);
        }
      });
    });

    const fileInput = document.getElementById("fileInput");
  const profileImage = document.getElementById("profileImage");

  fileInput.addEventListener("change", function () {
    const file = this.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function (e) {
        profileImage.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  });