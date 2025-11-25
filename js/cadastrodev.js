$(document).ready(function () {
    // --- Configuração dos SweetAlerts
    const swalCustom = Swal.mixin({
        background: 'rgb(45, 45, 45)',
        color: 'white',
        confirmButtonColor: '#1ab617',
        cancelButtonColor: '#6c757d',
        customClass: {
            confirmButton: 'swal-confirm-btn',
            cancelButton: 'swal-cancel-btn',
            title: 'swal-title',
            htmlContainer: 'swal-html',
            popup: 'swal-popup',
            image: 'swal-image',
            container: 'swal-container'
        },
        showClass: { popup: 'swal-show-popup' },
        hideClass: { popup: 'swal-hide-popup' }
    });

    const alertIcons = {
        success: './imagens/sucess.png',
        error: './imagens/error.png',
        warning: './imagens/warning.png'
    };

    const borderColors = {
        success: '#1ab617',
        error: '#d9534f',
        warning: '#f0ad4e'
    };

    function showAlert(type, title, text, showConfirm = true, timer = null) {
        const alertInstance = Swal.mixin({
            customClass: {
                popup: `swal-popup swal-popup-${type}`,
                confirmButton: 'swal-confirm-btn',
                cancelButton: 'swal-cancel-btn',
                title: 'swal-title',
                htmlContainer: 'swal-html',
                image: 'swal-image',
                container: 'swal-container'
            },
            background: 'rgb(45, 45, 45)',
            color: 'white',
            confirmButtonColor: '#1ab617',
            showClass: { popup: 'swal-show-popup' },
            hideClass: { popup: 'swal-hide-popup' }
        });
        
        alertInstance.fire({
            title: title,
            text: text,
            imageUrl: alertIcons[type],
            imageWidth: 120,
            imageHeight: 120,
            imageAlt: 'Ícone de ' + type,
            showConfirmButton: showConfirm,
            timer: timer,
            confirmButtonText: 'OK',
            didOpen: () => {
                const imageContainer = document.querySelector('.swal2-image-container');
                if (imageContainer) {
                    const blurEffect = document.createElement('div');
                    blurEffect.className = 'swal-image-blur';
                    blurEffect.style.background = borderColors[type];
                    imageContainer.style.position = 'relative';
                    imageContainer.appendChild(blurEffect);
                }
            }
        });
    }

    // --- Verifica a autenticação
    const authDataString = sessionStorage.getItem('authData');
    if (!authDataString) {
        showAlert('error', 'Sessão Expirada', 'Você precisa fazer login novamente.');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return;
    }
    const authData = JSON.parse(authDataString);

    // --- Busca dados do usuário
    $.ajax({
        url: "http://127.0.0.1:8000/api/freelancer/dados",
        type: "GET",
        headers: {
            "Authorization": "Bearer " + authData.token
        },
        success: function (response) {
            if (response.success) {
                const u = response.usuario;
                $("input[name='email']").val(u.email || '');
                $("input[name='apelido']").val(u.name || '');
            } else {
                showAlert('error', 'Erro', response.message);
            }
        },
        error: function (xhr) {
            console.error("Erro ao carregar dados:", xhr.responseText);
            showAlert('error', 'Erro', 'Não foi possível carregar os dados do usuário.');
        }
    });

    // --- Preview da foto e remoção (FREELANCER)
    const fileInput = $("#foto");
    const removeButton = $("#remove-file-freelancer");
    
    // Criar botão de remover se não existir
    if (removeButton.length === 0) {
        $('<button type="button" id="remove-file-freelancer" class="btn-remove" style="display: none; margin-top: 10px; background: #dc3545; color: white; border: none; padding: 5px 10px; border-radius: 5px; cursor: pointer;">Remover Foto</button>').insertAfter(fileInput);
    }

    fileInput.on('change', function() {
        if (this.files && this.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                $("#file-preview-freelancer").remove();
                $("<img>", {
                    id: "file-preview-freelancer",
                    src: e.target.result,
                    css: { 
                        width: '100px', 
                        height: '100px',
                        marginTop: '10px', 
                        borderRadius: '8px',
                        objectFit: 'cover'
                    }
                }).insertAfter(fileInput);
                $("#remove-file-freelancer").show();
            }
            reader.readAsDataURL(this.files[0]);
        }
    });

    // Botão de remover foto
    $(document).on('click', '#remove-file-freelancer', function(){
        fileInput.val('');
        $("#file-preview-freelancer").remove();
        $(this).hide();
    });

    // --- CEP automático
    $("input[placeholder='CEP']").on("blur", function() {
        const cep = $(this).val().replace(/\D/g,'');
        if (cep.length === 8) {
            $.getJSON(`https://viacep.com.br/ws/${cep}/json/`, function(data) {
                if (!data.erro) {
                    $("input[name='estado']").val(data.uf || '');
                    $("input[name='cidade']").val(data.localidade || '');
                    $("input[name='bairro']").val(data.bairro || '');
                    $("input[name='rua']").val(data.logradouro || '');
                } else {
                    showAlert('error', 'CEP não encontrado', 'Verifique o CEP digitado.');
                }
            }).fail(function(){
                showAlert('error', 'Erro', 'Não foi possível consultar o CEP.');
            });
        } else if (cep.length > 0) {
            showAlert('error', 'CEP inválido', 'O CEP deve conter 8 números.');
        }
    });

    // --- Máscaras
    $("input[name='telefone']").mask("(00) 00000-0000");
    $("input[name='cep']").mask("00000-000");
    
    const cpfCnpjField = $("input[name='cpf_cnpj']");
    $("input[name='cpf_cnpj']").mask("000.000.000-00", { reverse: true });
    
    $("#cpf_cnpj").keypress(function() {
        if($(this).val().length == 14) {
            $(this).mask("00.000.000/0000-00", {reverse: true});
        }
    });

    // --- Validações de CPF/CNPJ
    function validarCPF(cpf) {
        cpf = cpf.replace(/[^\d]+/g, '');
        if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;

        let soma = 0;
        for (let i = 0; i < 9; i++) soma += parseInt(cpf.charAt(i)) * (10 - i);
        let resto = (soma * 10) % 11;
        if (resto === 10 || resto === 11) resto = 0;
        if (resto !== parseInt(cpf.charAt(9))) return false;

        soma = 0;
        for (let i = 0; i < 10; i++) soma += parseInt(cpf.charAt(i)) * (11 - i);
        resto = (soma * 10) % 11;
        if (resto === 10 || resto === 11) resto = 0;
        return resto === parseInt(cpf.charAt(10));
    }

    function validarCNPJ(cnpj) {
        cnpj = cnpj.replace(/[^\d]+/g, '');
        if (cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) return false;

        let tamanho = cnpj.length - 2;
        let numeros = cnpj.substring(0, tamanho);
        let digitos = cnpj.substring(tamanho);
        let soma = 0;
        let pos = tamanho - 7;

        for (let i = tamanho; i >= 1; i--) {
            soma += parseInt(numeros.charAt(tamanho - i)) * pos--;
            if (pos < 2) pos = 9;
        }

        let resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
        if (resultado !== parseInt(digitos.charAt(0))) return false;

        tamanho++;
        numeros = cnpj.substring(0, tamanho);
        soma = 0;
        pos = tamanho - 7;

        for (let i = tamanho; i >= 1; i--) {
            soma += parseInt(numeros.charAt(tamanho - i)) * pos--;
            if (pos < 2) pos = 9;
        }

        resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
        return resultado === parseInt(digitos.charAt(1));
    }

    // Validação de CPF ou CNPJ no blur
    cpfCnpjField.on("blur", function () {
        const valor = $(this).val().replace(/\D/g, '');

        if (valor.length === 11) {
            if (!validarCPF(valor)) {
                showAlert('warning', 'CPF inválido', 'Digite um CPF válido.');
                $(this).val('');
            }
        } else if (valor.length === 14) {
            if (!validarCNPJ(valor)) {
                showAlert('warning', 'CNPJ inválido', 'Digite um CNPJ válido.');
                $(this).val('');
            }
        } else if (valor.length > 0) {
            showAlert('warning', 'CPF/CNPJ inválido', 'O número digitado está incompleto.');
            $(this).val('');
        }
    });

    // --- Envio do formulário via AJAX
    $("#form-freelancer").on("submit", function (e) {
        e.preventDefault();
        
        // Validação de senioridade
        const senioridadeSelecionada = $("input[name='senioridade']:checked").val();
        if (!senioridadeSelecionada) {
            showAlert('warning', 'Campo obrigatório', 'Por favor, selecione sua senioridade.');
            return;
        }

        // Validação de habilidades
        const habilidadePrincipal = $("input[name='habilidade_principal']").val().trim();
        if (!habilidadePrincipal) {
            showAlert('warning', 'Campo obrigatório', 'Por favor, preencha sua habilidade principal.');
            return;
        }

        // VALIDAÇÃO DA IMAGEM (ADICIONE ESTA PARTE)
        const fileInput = $("input[name='foto']")[0];
        if (fileInput && fileInput.files.length > 0) {
            const file = fileInput.files[0];
            
            // Validação do tipo de arquivo
            const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            if (!allowedTypes.includes(file.type)) {
                showAlert('warning', 'Formato inválido', 'Por favor, selecione uma imagem JPEG, PNG, GIF ou WebP.');
                return;
            }
            
            // Validação do tamanho do arquivo (5MB)
            const maxSize = 5 * 1024 * 1024;
            if (file.size > maxSize) {
                showAlert('warning', 'Arquivo muito grande', 'A imagem deve ter no máximo 5MB.');
                return;
            }
        }

        const formData = new FormData(this);
        formData.append('user_type', 'desenvolvedor');
        formData.append('senioridade', senioridadeSelecionada);

        // Feedback visual de carregamento
        const submitBtn = $(this).find('button[type="submit"]');
        const originalText = submitBtn.text();
        submitBtn.prop('disabled', true).text('Enviando...');

        $.ajax({
            url: "http://127.0.0.1:8000/api/freelancer/cadastrar",
            type: "POST",
            data: formData,
            contentType: false, // IMPORTANTE para FormData
            processData: false, // IMPORTANTE para FormData
            headers: {
                "Authorization": "Bearer " + authData.token,
                "X-Requested-With": "XMLHttpRequest" // IMPORTANTE para upload de arquivos
            },
            success: function (response) {
                if (response.success) {
                    showAlert('success', 'Sucesso!', 'Cadastro finalizado com sucesso!', true, 2000);
                    
                    // Log da URL da imagem se existir
                    if (response.imagem_url) {
                        console.log('Imagem salva em:', response.imagem_url);
                    }
                    
                    setTimeout(() => {
                        window.location.href = 'swap.html';
                    }, 2000);
                } else {
                    showAlert('error', 'Erro', response.message);
                }
            },
            error: function (xhr) {
                console.error('Erro completo:', xhr);
                let errorMsg = 'Ocorreu um erro ao finalizar o cadastro!';
                
                // Tratamento de erros mais específico
                if (xhr.responseJSON && xhr.responseJSON.message) {
                    errorMsg = xhr.responseJSON.message;
                } else if (xhr.status === 413) {
                    errorMsg = 'Arquivo muito grande! O tamanho máximo é 5MB.';
                } else if (xhr.status === 415) {
                    errorMsg = 'Tipo de arquivo não suportado!';
                } else if (xhr.status === 404) {
                    errorMsg = 'Usuário não encontrado. Faça login novamente.';
                }
                
                showAlert('error', 'Erro', errorMsg);
            },
            complete: function() {
                submitBtn.prop('disabled', false).text(originalText);
            }
        });
    });
});