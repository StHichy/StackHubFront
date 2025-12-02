// Marcar como concluído
document.querySelectorAll(".tarefa-card .check").forEach(check => {
    check.addEventListener("change", function () {
        const card = this.parentElement;
        card.classList.toggle("concluida", this.checked);
    });
});

// Abrir modal ao clicar em "Criar Nova Tarefa"
document.getElementById("criarTarefaBtn").addEventListener("click", function () {
    const modal = new bootstrap.Modal(document.getElementById("criarTarefaModal"));
    modal.show();
});

// Lidar com o submit do form (por enquanto, apenas fecha a modal)
document.getElementById("formCriarTarefa").addEventListener("submit", function (event) {
    event.preventDefault(); // Evita recarregar a página
    // Aqui você pode adicionar lógica para salvar a tarefa (ex: adicionar à lista dinamicamente)
    // Por enquanto, apenas fecha a modal
    const modal = bootstrap.Modal.getInstance(document.getElementById("criarTarefaModal"));
    modal.hide();
    // Opcional: Limpar o form
    this.reset();
});