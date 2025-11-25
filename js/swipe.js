document.addEventListener("DOMContentLoaded", () => {
    // --- toggle portfólio ---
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

    const conversaBtn = document.getElementById("conversa");
    const sidebar = document.querySelector(".sidebar");
    const mainContent = document.querySelector(".main-content");
    sidebar.classList.toggle("active");
    
    conversaBtn.addEventListener("click", () => {
        sidebar.classList.toggle("active");
        mainContent.classList.toggle("shrink");
    });

    // --- Swipe estilo Tinder ---
    const card = document.getElementById("swipeCard");
    const chooseBar = document.querySelector(".card-choose");
    const actionButtons = chooseBar ? chooseBar.querySelectorAll("[data-action]") : [];

    let startX = 0, startY = 0;
    let currentX = 0, currentY = 0;
    let dragging = false;

    const ROTATION_FACTOR = 0.05;
    const EXIT_DURATION = 300;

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
        const rot = (dir === "right" ? 30 : dir === "left" ? -30 : 0);

        let endX = 0, endY = 0;
        if (dir === "right") endX = vw;
        if (dir === "left")  endX = -vw;
        if (dir === "up")    endY = -vw;

        card.style.transform = `translate(${endX}px, ${endY || currentY * 1.2}px) rotate(${rot}deg)`;
        card.style.opacity = "0";

        dispatchSwipeEvent(dir);

        setTimeout(() => resetCard(), EXIT_DURATION);
    };

    const pointerUp = (e) => {
        if (!dragging) return;
        dragging = false;
        card.classList.remove("swiping");
        card.style.boxShadow = "";

        const threshold = card.offsetWidth * 0.25;
        const absX = Math.abs(currentX);
        const absY = Math.abs(currentY);

        if (absX > threshold) {
            animateExit(currentX > 0 ? "right" : "left");
        } else if (absY > threshold * 1.1 && currentY < 0) {
            animateExit("up");
        } else {
            card.classList.add("exiting");
            card.style.transform = "";
            setTimeout(() => card.classList.remove("exiting"), EXIT_DURATION);
        }
    };

    card.addEventListener("pointerdown", (e) => {
        pointerDown(e.clientX, e.clientY);
    });
    card.addEventListener("pointermove", (e) => pointerMove(e.clientX, e.clientY));
    card.addEventListener("pointerup", pointerUp);
    card.addEventListener("pointercancel", pointerUp);
    card.addEventListener("pointerleave", () => dragging && pointerUp());

    const triggerSwipe = (dir) => {
        currentY = 0;
        currentX = dir === "right" ? card.offsetWidth : dir === "left" ? -card.offsetWidth : 0;
        animateExit(dir);
    };
    actionButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const action = btn.getAttribute("data-action");
            if (action === "like") triggerSwipe("right");
            if (action === "dislike") triggerSwipe("left");
            if (action === "superlike") triggerSwipe("up");
        });
    });

    // --- PERFIS DINÂMICOS DA API ---
    let profiles = [];
    let profileIndex = 0;

    function calcularIdade(dataNasc) {
        if (!dataNasc) return null;
        const hoje = new Date();
        const nascimento = new Date(dataNasc);
        let idade = hoje.getFullYear() - nascimento.getFullYear();
        const mes = hoje.getMonth() - nascimento.getMonth();
        if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
            idade--;
        }
        return idade;
    }

    function loadProfile(index) {
        const photo = card.querySelector(".photo");
        const nameEl = card.querySelector(".name");
        const skillMainEl = card.querySelector(".principal-skill");
        const skillsListEl = card.querySelector(".skill-list");
        const bioEl = document.getElementById("biografia");
        const senioridadeEl = document.getElementById("senioridade");

        if (profiles.length > 0 && profiles[index]) {
            const profile = profiles[index];

            // Foto
            if (profile.freelancer_foto && profile.freelancer_foto !== "http://127.0.0.1:8000/") {
                photo.style.backgroundImage = `url(${profile.freelancer_foto})`;
            } else {
                photo.style.backgroundImage = `url("imagens/placeholder.jpg")`;
            }

            // Nome + idade + local
            const idade = calcularIdade(profile.freelancer_data_nascimento);
            const local = profile.freelancer_cidade && profile.freelancer_estado 
                ? ` - ${profile.freelancer_cidade}/${profile.freelancer_estado}` 
                : "";

            nameEl.textContent = idade 
                ? `${profile.user_name}, ${idade}${local}` 
                : `${profile.user_name}${local}`;

            // Habilidade principal
            if (skillMainEl) {
                skillMainEl.textContent = profile.freelancer_habilidade_principal 
                    ? profile.freelancer_habilidade_principal 
                    : "Não informada";
            }

            // Outras habilidades
            if (skillsListEl) {
                skillsListEl.innerHTML = ""; // limpa antes
                if (profile.freelancer_habilidades) {
                    const habilidades = profile.freelancer_habilidades.split(",");
                    habilidades.forEach(hab => {
                        const habTrim = hab.trim();

                        // Cria a estrutura igual ao seu exemplo
                        const wrapper = document.createElement("div");
                        wrapper.className = "d-flex justify-content-between mt-2";
                        wrapper.innerHTML = `
                            <div class="infos ms-2 me-2">
                                <h2 class="text-center">
                                    <p style="font-size: 22px;" class="mt-1 ms-2 me-2">${habTrim}</p>
                                </h2>
                            </div>
                        `;
                        skillsListEl.appendChild(wrapper);
                    });
                }
            }

            // Biografia
            if (bioEl) {
                bioEl.textContent = profile.freelancer_biografia 
                    ? profile.freelancer_biografia 
                    : "Sem biografia cadastrada.";
            }

            // Senioridade
            if (senioridadeEl) {
                senioridadeEl.textContent = profile.freelancer_senioridade 
                    ? profile.freelancer_senioridade 
                    : "Não informada";
            }

        } else {
            photo.style.backgroundImage = `url("imagens/placeholder.jpg")`;
            nameEl.textContent = "Sem perfis disponíveis";
            if (skillMainEl) skillMainEl.textContent = "";
            if (skillsListEl) skillsListEl.innerHTML = "";
            if (bioEl) bioEl.textContent = "";
            if (senioridadeEl) senioridadeEl.textContent = "";
        }
    }

    // --- AJAX FETCH PERFIS ---
    fetch("http://127.0.0.1:8000/api/retorna_freelancers")
        .then(response => response.json())
        .then(data => {
            if (data && data.data) {
                profiles = data.data;
                profileIndex = 0;
                loadProfile(profileIndex);
            }
        })
        .catch(err => {
            console.error("Erro ao carregar perfis:", err);
        });

    // --- Swipe com perfis da API ---
    card.addEventListener("cardswipe", (e) => {
        const dir = e.detail.direction;
        showMessage(dir);

        if (profiles.length > 0) {
            profileIndex = (profileIndex + 1) % profiles.length;
            loadProfile(profileIndex);
        }
    });

    // --- Mensagens (LIKE/NOPE/SUPER LIKE) ---
    function showMessage(type) {
        const msg = document.getElementById("swipeMessage");
        const centralMsg = document.getElementById("centralMessage");
        document.body.classList.remove('bg-dislike', 'bg-like', 'bg-superlike');
        
        if (type === "right") {
            centralMsg.textContent = "LIKE!";
            centralMsg.style.color = "#00ff00";
            document.body.classList.add('bg-like');
        } else if (type === "left") {
            centralMsg.textContent = "NOPE!";
            centralMsg.style.color = "#ff0000";
            document.body.classList.add('bg-dislike');
        } else if (type === "up") {
            centralMsg.textContent = "SUPER LIKE!";
            centralMsg.style.color = "#800080";
            document.body.classList.add('bg-superlike');
        }

        msg.classList.add("show");
        centralMsg.classList.add("show");

        setTimeout(() => {
            msg.classList.remove("show");
            centralMsg.classList.remove("show");
        }, 1500);
    }
});

// --- Hover efeitos ---
const cardPhoto = document.querySelector(".card-photo");

document.querySelector(".like").addEventListener("mouseenter", () => {
  cardPhoto.style.boxShadow = "0px 0px 50px 1px rgba(0,255,0,0.6)";
});
document.querySelector(".like").addEventListener("mouseleave", () => {
  cardPhoto.style.boxShadow = "";
});

document.querySelector(".dislike").addEventListener("mouseenter", () => {
  cardPhoto.style.boxShadow = "0px 0px 50px 1px rgba(255, 0, 0, 0.6)";
});
document.querySelector(".dislike").addEventListener("mouseleave", () => {
  cardPhoto.style.boxShadow = "";
});

document.querySelector(".super-like").addEventListener("mouseenter", () => {
  cardPhoto.style.boxShadow = "0px 0px 50px 1px rgba(255, 0, 255, 0.6)";
});
document.querySelector(".super-like").addEventListener("mouseleave", () => {
  cardPhoto.style.boxShadow = "";
});
