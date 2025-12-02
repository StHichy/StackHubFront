$(document).ready(function () {

  // ======================================================
  // FUNÇÃO PARA PEGAR COOKIES
  // ======================================================
  function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(";").shift();
    return null;
  }

  // ======================================================
  // PEGAR TOKEN DO SESSIONSTORAGE OU REDIRECIONAR
  // ======================================================
  function getAuthTokenOrRedirect() {
    const authDataString = sessionStorage.getItem('authData');

    if (!authDataString) {
      window.location.href = 'login.html';
      return null;
    }

    try {
      const authData = JSON.parse(authDataString);
      if (!authData.token) {
        window.location.href = 'login.html';
        return null;
      }
      return authData.token;

    } catch (err) {
      window.location.href = "login.html";
      return null;
    }
  }

  // ======================================================
  // ABRIR MODAL DE CRIAR PROJETO
  // ======================================================
  const criarProjetoBtn = document.getElementById("criarProjetoBtn");
  const criarProjetoModalEl = document.getElementById('criarProjetoModal');
  const criarProjetoModal = new bootstrap.Modal(criarProjetoModalEl);

  criarProjetoBtn.addEventListener("click", () => {
    const userType = getCookie("user_type");

    if (userType !== "empresa") {
      alert("Apenas empresas podem criar projetos.");
      return;
    }

    criarProjetoModal.show();
  });

  // ======================================================
  // LER HABILIDADES SELECIONADAS
  // ======================================================
  function readSelectedHabilidades() {
    const hidden = $('#hidden-habilidade-principal').val();
    if (hidden) {
      try {
        const parsed = JSON.parse(hidden);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        return hidden.split(',').map(s => s.trim()).filter(Boolean);
      }
    }

    const array = [];
    $('#selected-tags .tag').each(function () {
      array.push($(this).text().trim());
    });
    return array;
  }

  // ======================================================
  // SUBMIT: CRIAR PROJETO
  // ======================================================
  $('#formCriarProjeto').on('submit', function (e) {
      e.preventDefault();

      const token = getAuthTokenOrRedirect();
      if (!token) return;

      const empresaId = getCookie("user_id");
      if (!empresaId) {
          alert("Erro: usuário não encontrado.");
          return;
      }

      const formData = new FormData();

      formData.append("id_empresa", empresaId);
      formData.append("nome", $('[name="nomeProjeto"]').val());
      formData.append("descricao", $('[name="descricao"]').val());
      formData.append("prazo", $('[name="prazo"]').val());
      formData.append("orcamento", $('[name="orcamento"]').val());
      formData.append("nivel_experiencia", $('[name="senioridade"]:checked').val());
      formData.append("status", "recrutamento");

      // Habilidades (JSON convertido para string)
      formData.append("habilidades_requeridas", JSON.stringify(readSelectedHabilidades()));

      // Anexos (texto)
      const anexosRaw = $('[name="anexos"]').val();
      formData.append("anexos", anexosRaw ? anexosRaw : "");

      // FREELANCERS INTERESSADOS (inicialmente vazio)
      formData.append("freelancers_interessados", JSON.stringify([]));

      // ID do freelancer (nulo)
      formData.append("id_freelancer", "");

      // =============== IMAGEM DO PROJETO ===============
      const imagemFile = $('#imagemProjeto')[0].files[0];
      if (imagemFile) {
          formData.append("imagem", imagemFile);
      }

      $.ajax({
          url: "http://127.0.0.1:8000/api/projetos/criar",
          method: "POST",
          data: formData,
          processData: false,
          contentType: false, // ← IMPORTANTE
          headers: {
              "Authorization": "Bearer " + token
          },
          success: (response) => {
              criarProjetoModal.hide();
              $('#formCriarProjeto')[0].reset();
              $('#selected-tags').empty();
              $('#hidden-habilidade-principal').val('');

              alert("Projeto criado com sucesso!");

              if (response.projeto) {
                  addProjetoCardToList(response.projeto);
              }
          },
          error: (xhr) => {
              console.log(xhr);
              alert("Erro ao criar projeto.");
          }
      });

  });

  


  // ======================================================
  // ESCAPAR HTML
  // ======================================================
  function escapeHtml(text) {
    if (!text) return "";
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // ======================================================
  // ADD CARD AO TOPO
  // ======================================================
  function addProjetoCardToList(projeto) {
    const container = $('.lista-projetos .d-flex');

    const card = `
      <div class="projeto-card" style="position:relative;border:1px solid #ddd;padding:15px;border-radius:8px;">
        <div style="position:absolute;right:10px;top:10px;display:flex;gap:8px;">
          <button class="btn btn-warning btn-sm editar-projeto" data-id="${projeto.id}">✏️</button>
          <button class="btn btn-danger btn-sm deletar-projeto" data-id="${projeto.id}">🗑️</button>
        </div>

        <a href="tarefas.html"><h5>${escapeHtml(projeto.nome)}</h5></a>
        <p>${escapeHtml(projeto.descricao)}</p>
        <small>Status: ${escapeHtml(projeto.status)}</small>
      </div>
    `;

    container.prepend(card);
  }

  // ======================================================
  // CARREGAR PROJETOS DA EMPRESA
  // ======================================================
  function carregarProjetosDaEmpresa() {
    const token = getAuthTokenOrRedirect();
    if (!token) return;

    const empresaId = getCookie("user_id");

    $.ajax({
      url: `http://127.0.0.1:8000/api/projetos/empresa/${empresaId}`,
      method: "GET",
      headers: {
        "Authorization": "Bearer " + token
      },
      success: function (response) {
        if (response.success) {
          renderProjetos(response.projetos);
        }
      },
      error: function (xhr) {
        console.error("Erro ao carregar projetos:", xhr);
      }
    });
  }

  // ======================================================
  // RENDERIZAR LISTA
  // ======================================================
  function renderProjetos(lista) {
    const container = $('.lista-projetos .d-flex');
    container.empty();

    lista.forEach(projeto => {
      addProjetoCardToList(projeto);
    });

    // Eventos dos botões após render
    $('.editar-projeto').on('click', function () {
      editarProjeto($(this).data("id"));
    });

    $('.deletar-projeto').on('click', function () {
      deleteProjeto($(this).data("id"));
    });
  }

  // ======================================================
  // DELETAR PROJETO
  // ======================================================
  function deleteProjeto(id) {
    const token = getAuthTokenOrRedirect();
    if (!token) return;

    if (!confirm("Deseja realmente deletar este projeto?")) return;

    $.ajax({
      url: `http://127.0.0.1:8000/api/projetos/${id}`,
      method: "DELETE",
      headers: {
        "Authorization": "Bearer " + token
      },
      success: function () {
        alert("Projeto deletado!");
        carregarProjetosDaEmpresa();
      },
      error: function () {
        alert("Erro ao deletar projeto.");
      }
    });
  }

  // ======================================================
  // EDITAR PROJETO
  // ======================================================
let editarProjetoModal = new bootstrap.Modal(document.getElementById("editarProjetoModal"));

function editarProjeto(id) {
    const token = getAuthTokenOrRedirect();
    if (!token) return;

    $.ajax({
        url: "http://127.0.0.1:8000/api/projetos",
        method: "GET",
        headers: {
            "Authorization": "Bearer " + token
        },
        success: function (response) {

            if (!response.success || !response.projetos) {
                alert("Erro: resposta inesperada da API.");
                return;
            }

            // 🔎 Filtrar o projeto pelo ID
            const p = response.projetos.find(item => item.id === id);

            if (!p) {
                alert("Projeto não encontrado.");
                return;
            }

            // 📌 Preencher o modal
            $("#edit_id").val(p.id);
            $("#edit_nome").val(p.nome);
            $("#edit_descricao").val(p.descricao);
            $("#edit_prazo").val(p.prazo);
            $("#edit_orcamento").val(p.orcamento);

            // 📸 Preview da imagem
            if (p.imagem) {
                $("#edit_preview").attr("src", `http://127.0.0.1:8000/storage/${p.imagem}`);
            } else {
                $("#edit_preview").attr("src", "https://via.placeholder.com/150");
            }

            editarProjetoModal.show();
        },
        error: function (xhr) {
            console.log(xhr);
            alert("Erro ao carregar lista de projetos.");
        }
    });
}
$(document).off('submit', '#formEditarProjeto').on('submit', '#formEditarProjeto', function (e) {
    e.preventDefault();

    const token = getAuthTokenOrRedirect();
    if (!token) return;

    const id = $("#edit_id").val();
    if (!id) {
        alert("ID do projeto ausente.");
        return;
    }

    const formData = new FormData();

    // Adiciona somente valores preenchidos
    function addIfFilled(key, value) {
        if (value !== null && value !== undefined) {
            if (typeof value === 'string') {
                if (value.trim() !== "") formData.append(key, value.trim());
            } else {
                formData.append(key, value);
            }
        }
    }

    addIfFilled('nome', $("#edit_nome").val());
    addIfFilled('descricao', $("#edit_descricao").val());
    addIfFilled('prazo', $("#edit_prazo").val());
    addIfFilled('orcamento', $("#edit_orcamento").val());
    addIfFilled('anexos', $("#edit_anexos").val());

    // senioridade
    const senioridade = $('input[name="edit_senioridade"]:checked').val();
    if (senioridade) {
        formData.append("nivel_experiencia", senioridade);
    }

    // imagem, só se existir
    const imagemFile = $("#edit_imagem")[0].files[0];
    if (imagemFile) {
        formData.append("imagem", imagemFile);
    }

    // Necessário para rotas PUT do Laravel
    formData.append("_method", "PUT");

    $.ajax({
        url: `http://127.0.0.1:8000/api/projetos/${id}`,
        method: "POST", // Laravel reconhece como PUT por causa do _method
        data: formData,
        processData: false,
        contentType: false,
        headers: {
            "Authorization": "Bearer " + token
        },
        success: function (response) {
            alert(response.message || "Projeto atualizado com sucesso!");
            editarProjetoModal.hide();

            if (typeof carregarProjetosDaEmpresa === "function") {
                carregarProjetosDaEmpresa();
            }
        },
        error: function (xhr) {
            console.error(xhr);
            let msg = "Erro ao atualizar projeto.";
            if (xhr.responseJSON?.message) msg = xhr.responseJSON.message;
            alert(msg);
        }
    });
});



  // ======================================================
  // INICIAR CARREGAMENTO AO ABRIR PÁGINA
  // ======================================================
  carregarProjetosDaEmpresa();

});
