document.addEventListener("DOMContentLoaded", () => {

    // ------------------------------------------------------------
    // 🟦 TOGGLE PORTFÓLIO
    // ------------------------------------------------------------
    const toggleBtn = document.getElementById("togglePortfolio");
    const closeBtn = document.getElementById("closePortfolio");
    const portfolioCard = document.querySelector(".portfolio-card");
    const cardPrincipal = document.querySelector(".card-principal");

    closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        portfolioCard.hidden = true;
        cardPrincipal.hidden = false;
    });

    toggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        portfolioCard.hidden = !portfolioCard.hidden;

        if (window.innerWidth < 1025) {
            cardPrincipal.hidden = !portfolioCard.hidden;
        }
    });

    // ------------------------------------------------------------
    // 🟦 SIDEBAR / CONVERSA
    // ------------------------------------------------------------
    const conversaBtn = document.getElementById("conversa");
    const sidebar = document.querySelector(".sidebar");
    const mainContent = document.querySelector(".main-content");

    sidebar.classList.toggle("active");

    conversaBtn.addEventListener("click", () => {
        sidebar.classList.toggle("active");
        mainContent.classList.toggle("shrink");
    });

    // ------------------------------------------------------------
    // 🟦 SWIPE ESTILO TINDER
    // ------------------------------------------------------------
    const card = document.getElementById("swipeCard");
    const chooseBar = document.querySelector(".card-choose");
    const actionButtons = chooseBar ? chooseBar.querySelectorAll("[data-action]") : [];

    let startX = 0, startY = 0;
    let currentX = 0, currentY = 0;
    let dragging = false;

    const ROTATION_FACTOR = 0.05;
    const EXIT_DURATION = 300;

    // Evitar conflito dos botões com o swipe
    card.querySelectorAll("button").forEach(btn => {
        btn.addEventListener("pointerdown", e => e.stopPropagation(), true);
        btn.addEventListener("mousedown", e => e.stopPropagation(), true);
        btn.addEventListener("touchstart", e => e.stopPropagation(), { passive: true });
    });

    const pointerDown = (clientX, clientY) => {
        dragging = true;
        startX = clientX;
        startY = clientY;
        currentX = 0;
        currentY = 0;
        card.classList.add("swiping");
    };

    const pointerMove = (clientX, clientY) => {
        if (!dragging) return;

        currentX = clientX - startX;
        currentY = clientY - startY;

        const rot = currentX * ROTATION_FACTOR;

        card.style.transform = `translate(${currentX}px, ${currentY}px) rotate(${rot}deg)`;

        // sombras (feedback de direção)
        const threshold = card.offsetWidth * 0.25;
        if (currentX > threshold / 2) {
            card.style.boxShadow = "0px 0px 50px 1px rgba(0,255,0,0.6)";
        } else if (currentX < -threshold / 2) {
            card.style.boxShadow = "0px 0px 50px 1px rgba(255,0,0,0.6)";
        } else if (currentY < -threshold / 2) {
            card.style.boxShadow = "0px 0px 50px 1px rgba(255,0,255,0.6)";
        } else {
            card.style.boxShadow = "";
        }
    };

    const dispatchSwipeEvent = (dir) => {
        const ev = new CustomEvent("cardswipe", { detail: { direction: dir } });
        card.dispatchEvent(ev);
    };

    const resetCard = () => {
        card.classList.remove("exiting");
        card.style.transform = "";
        card.style.opacity = "";
    };

    const animateExit = (dir) => {
        card.classList.remove("swiping");
        card.classList.add("exiting");

        const vw = Math.max(window.innerWidth, card.offsetWidth);
        const rot = dir === "right" ? 30 : dir === "left" ? -30 : 0;

        let endX = 0, endY = 0;
        if (dir === "right") endX = vw;
        if (dir === "left") endX = -vw;
        if (dir === "up") endY = -vw;

        card.style.transform = `translate(${endX}px, ${endY || currentY * 1.2}px) rotate(${rot}deg)`;
        card.style.opacity = "0";

        dispatchSwipeEvent(dir);

        setTimeout(() => resetCard(), EXIT_DURATION);
    };

    const pointerUp = () => {
        if (!dragging) return;
        dragging = false;

        card.classList.remove("swiping");
        card.style.boxShadow = "";

        const threshold = card.offsetWidth * 0.25;

        if (Math.abs(currentX) > threshold) {
            animateExit(currentX > 0 ? "right" : "left");
        } else if (Math.abs(currentY) > threshold * 1.1 && currentY < 0) {
            animateExit("up");
        } else {
            card.classList.add("exiting");
            card.style.transform = "";
            setTimeout(() => card.classList.remove("exiting"), EXIT_DURATION);
        }
    };

    card.addEventListener("pointerdown", e => pointerDown(e.clientX, e.clientY));
    card.addEventListener("pointermove", e => pointerMove(e.clientX, e.clientY));
    card.addEventListener("pointerup", pointerUp);
    card.addEventListener("pointercancel", pointerUp);
    card.addEventListener("pointerleave", () => dragging && pointerUp());

    const triggerSwipe = (dir) => {
        currentY = 0;
        currentX = dir === "right" ? card.offsetWidth :
                   dir === "left" ? -card.offsetWidth : 0;
        animateExit(dir);
    };

    actionButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const a = btn.getAttribute("data-action");
            if (a === "like") triggerSwipe("right");
            if (a === "dislike") triggerSwipe("left");
            if (a === "superlike") triggerSwipe("up");
        });
    });

    // ------------------------------------------------------------
    // 🟩 PROJETOS DINÂMICOS (API)
    // ------------------------------------------------------------
    let projetos = [];
    let projetoIndex = 0;

    function loadProjeto(index) {
        const p = projetos[index];
        const photo = document.getElementById("projetoFoto");
        const nome = document.getElementById("projetoNome");
        const descricao = document.getElementById("projetoDescricao");
        const prazo = document.getElementById("projetoPrazo");
        const orcamento = document.getElementById("projetoOrcamento");
        const nivel = document.getElementById("projetoNivel");
        const habilidadesElement = document.getElementById("projetoHabilidades");

        if (!p) return;

        // Foto
        if (p.imagem) {
            photo.style.backgroundImage = `url("http://127.0.0.1:8000/storage/${p.imagem}")`;
        } else {
            photo.style.backgroundImage = `url("imagens/placeholder.jpg")`;
        }

        // Nome / Descrição
        nome.textContent = p.nome || "Projeto sem nome";
        descricao.textContent = p.descricao || "Sem descrição";

        // Nível
        nivel.textContent = p.nivel_experiencia || "Não informado";

        // Habilidades (JSON)
        habilidadesElement.innerHTML = "";
        let skills = [];

        try { skills = JSON.parse(p.habilidades_requeridas); }
        catch { skills = []; }

        if (skills.length > 0) {
            skills.forEach(h => {
                const tag = document.createElement("span");
                tag.className = "badge bg-primary me-1 mb-1";
                tag.textContent = h;
                habilidadesElement.appendChild(tag);
            });
        } else {
            habilidadesElement.innerHTML = "<span class='text-muted'>Nenhuma habilidade listada</span>";
        }

        // Prazo: formatado
        if (p.prazo) {
            const dt = new Date(p.prazo);
            prazo.textContent = dt.toLocaleDateString("pt-BR");
        } else {
            prazo.textContent = "Sem prazo";
        }

        // Orçamento
        orcamento.textContent = p.orcamento
            ? "R$ " + Number(p.orcamento).toLocaleString("pt-BR")
            : "Não informado";
    }

    fetch("http://127.0.0.1:8000/api/projetos")
        .then(r => r.json())
        .then(data => {
            if (data?.projetos) {
                projetos = data.projetos;
                projetoIndex = 0;
                loadProjeto(projetoIndex);
            }
        })
        .catch(err => console.error("Erro ao carregar projetos:", err));

    // Muda projeto ao dar swipe
    card.addEventListener("cardswipe", () => {
        if (projetos.length > 0) {
            projetoIndex = (projetoIndex + 1) % projetos.length;
            loadProjeto(projetoIndex);
        }
    });

}); // DOM READY END



// ------------------------------------------------------------
// 🟦 HOVER NOS BOTÕES (LIKE / DISLIKE / SUPERLIKE)
// ------------------------------------------------------------
const cardPhoto = document.querySelector(".card-photo");

document.querySelector(".like").addEventListener("mouseenter", () => {
    cardPhoto.style.boxShadow = "0px 0px 50px 1px rgba(0,255,0,0.6)";
});
document.querySelector(".like").addEventListener("mouseleave", () => {
    cardPhoto.style.boxShadow = "";
});

document.querySelector(".dislike").addEventListener("mouseenter", () => {
    cardPhoto.style.boxShadow = "0px 0px 50px 1px rgba(255,0,0,0.6)";
});
document.querySelector(".dislike").addEventListener("mouseleave", () => {
    cardPhoto.style.boxShadow = "";
});

document.querySelector(".super-like").addEventListener("mouseenter", () => {
    cardPhoto.style.boxShadow = "0px 0px 50px 1px rgba(255,0,255,0.6)";
});
document.querySelector(".super-like").addEventListener("mouseleave", () => {
    cardPhoto.style.boxShadow = "";
});
