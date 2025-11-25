$(document).ready(function () {
    // Configuração personalizada do SweetAlert2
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
        showClass: {
            popup: 'swal-show-popup'
        },
        hideClass: {
            popup: 'swal-hide-popup'
        }
    });

    // Imagens personalizadas para cada tipo de alerta
    const alertIcons = {
        success: './imagens/sucess.png',
        error: './imagens/error.png',
        warning: './imagens/warning.png'
    };

    // Cores das bordas para cada tipo de alerta
    const borderColors = {
        success: '#1ab617',
        error: '#d9534f',
        warning: '#f0ad4e'
    };

    function showAlert(type, title, text, showConfirm = true, timer = null) {
        // Criar uma nova instância com a classe personalizada para o tipo específico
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
            showClass: {
                popup: 'swal-show-popup'
            },
            hideClass: {
                popup: 'swal-hide-popup'
            }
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
                // Adicionar o efeito de blur atrás da imagem após o alerta abrir
                const imageContainer = document.querySelector('.swal2-image-container');
                if (imageContainer) {
                    // Criar elemento para o efeito de blur
                    const blurEffect = document.createElement('div');
                    blurEffect.className = 'swal-image-blur';
                    
                    // Definir a cor de fundo do blur com base no tipo
                    blurEffect.style.background = borderColors[type];
                    
                    // Adicionar o blur atrás da imagem
                    imageContainer.style.position = 'relative';
                    imageContainer.appendChild(blurEffect);
                }
            }
        });
    }

    // Adicionar estilos CSS personalizados para os alertas
    const style = document.createElement('style');
    style.textContent = `
        .swal-popup {
            border-radius: 20px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            padding: 2rem;
            backdrop-filter: blur(10px);
            background: linear-gradient(135deg, rgba(60, 60, 60, 0.95), rgba(40, 40, 40, 0.98)) !important;
            border: 3px solid; /* Borda mais espessa para melhor visibilidade */
        }
        
        /* Classes específicas para cada tipo de alerta */
        .swal-popup-success {
            border-color: #1ab617 !important;
        }
        
        .swal-popup-error {
            border-color: #d9534f !important;
        }
        
        .swal-popup-warning {
            border-color: #f0ad4e !important;
        }
        
        .swal-show-popup {
            animation: swal-scaleIn 0.3s ease-out;
        }
        
        .swal-hide-popup {
            animation: swal-scaleOut 0.2s ease-in;
        }
        
        @keyframes swal-scaleIn {
            0% { transform: scale(0.9); opacity: 0; }
            100% { transform: scale(1); opacity: 1; }
        }
        
        @keyframes swal-scaleOut {
            0% { transform: scale(1); opacity: 1; }
            100% { transform: scale(0.9); opacity: 0; }
        }
        
        .swal-title {
            color: white;
            font-weight: 700;
            font-size: 1.8rem;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
            margin-bottom: 1rem;
        }
        
        .swal-html {
            color: rgba(255, 255, 255, 0.85);
            font-size: 1.05rem;
            line-height: 1.5;
        }
        
        .swal-image {
            margin: 0.5rem auto 1rem;
            border-radius: 50%;
            position: relative;
            z-index: 2;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
            border: 4px solid rgba(255, 255, 255, 0.1);
        }
        
        /* Efeito de blur atrás da imagem */
        .swal2-image-container {
            position: relative;
            margin: 1rem auto !important;
            padding: 0 !important;
            border-radius: 50% !important;
            overflow: visible !important;
        }
        
        .swal-image-blur {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 160px;
            height: 160px;
            border-radius: 50%;
            z-index: 1;
            filter: blur(15px);
            opacity: 0.3;
        }
        
        .swal-confirm-btn {
            background: linear-gradient(135deg, #1ab617, #1e871c);
            border: none;
            border-radius: 30px;
            padding: 12px 30px;
            font-weight: 600;
            font-size: 1rem;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
            transition: all 0.3s;
            margin-top: 1rem;
        }
        
        .swal-confirm-btn:hover {
            background: linear-gradient(135deg, #1e871c, #1ab617);
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4);
        }
        
        .swal-cancel-btn {
            background: linear-gradient(135deg, #6c757d, #5a6268);
            border: none;
            border-radius: 30px;
            padding: 10px 25px;
            font-weight: 600;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
            transition: all 0.3s;
        }
        
        .swal-cancel-btn:hover {
            background: linear-gradient(135deg, #5a6268, #6c757d);
            transform: translateY(-2px);
            box-shadow: 0 6px 15px rgba(0, 0, 0, 0.3);
        }
        
        /* Estilo para o botão de reenvio de verificação */
        #resendVerification {
            background: transparent;
            border: 2px solid #1ab617;
            color: #1ab617;
            border-radius: 30px;
            padding: 8px 20px;
            font-weight: 600;
            transition: all 0.3s;
            margin-top: 15px;
        }
        
        #resendVerification:hover {
            background: #1ab617;
            color: white;
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(26, 182, 23, 0.3);
        }
    `;
    document.head.appendChild(style);

    // Recupera o e-mail salvo no cadastro
    let email = sessionStorage.getItem('pendingEmail');
    if (!email) {
        // Se não houver e-mail, redireciona para cadastro
        showAlert('error', 'E-mail não encontrado', 'Faça o cadastro novamente.', true);
        setTimeout(() => {
            window.location.href = "cadastro.html";
        }, 2000);
        return;
    }

    $('#btn-continuar').click(function () {
        let code = '';
        $('.code-input').each(function () {
            code += $(this).val();
        });

        // Validação básica do código
        if (code.length !== 6) {
            showAlert('warning', 'Código inválido', 'Por favor, digite todos os 6 dígitos do código.');
            return;
        }

        $.ajax({
            url: "http://127.0.0.1:8000/api/verify-code",
            type: "POST",
            data: {
                email: email,
                code: code
            },
            success: function (response) {
                if (response.success) {
                    showAlert('success', response.message, 'Redirecionando para login...', false, 2000);
                    // Limpa o e-mail salvo após sucesso
                    sessionStorage.removeItem('pendingEmail');
                    setTimeout(() => {
                        window.location.href = "login.html"; 
                    }, 2000);
                } else {
                    showAlert('error', 'Erro na verificação', response.message);
                }
            },
            error: function (xhr) {
                if (xhr.responseJSON && xhr.responseJSON.message) {
                    showAlert('error', 'Erro na verificação', xhr.responseJSON.message);
                } else {
                    showAlert('error', 'Erro inesperado', 'Ocorreu um erro inesperado na verificação.');
                }
            }
        });
    });

    // Adicionar funcionalidade para reenviar código
    $('#btn-renviar').click(function () {
        $.ajax({
            url: "http://127.0.0.1:8000/api/resend-verification",
            type: "POST",
            data: {
                email: email
            },
            success: function (response) {
                if (response.success) {
                    showAlert('success', 'Código reenviado!', 'Verifique sua caixa de entrada.', false, 2000);
                } else {
                    showAlert('error', 'Erro', 'Não foi possível reenviar o código.');
                }
            },
            error: function (xhr) {
                showAlert('error', 'Erro', 'Não foi possível reenviar o código de verificação.');
            }
        });
    });

    // Controlar animações de transição entre páginas
    document.addEventListener('DOMContentLoaded', function() {
        // Adicionar classe loaded ao body quando a página carregar
        document.body.classList.add('loaded');
        
        // Adicionar animação de entrada à página atual
        const isVerificationPage = window.location.pathname.includes('verifica-email.html');
        
        if (isVerificationPage) {
            document.querySelector('.verification-container').classList.add('page-transition', 'slide-in-right');
        }
        
        // Interceptar cliques nos links de navegação
        document.querySelectorAll('a[href="verifica-email.html"]').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const targetHref = this.getAttribute('href');
                
                // Aplicar animação de saída
                document.querySelector('.verification-container').classList.add('slide-out-right');
                document.querySelector('.verification-container').classList.remove('slide-in-right');
                
                // Aguardar animação de saída terminar antes de navegar
                setTimeout(() => {
                    window.location.href = targetHref;
                }, 500);
            });
        });
    });
});