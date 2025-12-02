// js/logout.js
$(document).ready(function() {

  // Função utilitária para apagar cookie
  function deleteCookie(name) {
    document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
  }

  // Clique no botão de logout
  $('#logoutBtn').on('click', function (e) {
    e.preventDefault();

    // 1) limpar sessionStorage
    sessionStorage.removeItem('authData');
    sessionStorage.clear(); // opcional: limpa tudo do sessionStorage

    // 2) apagar cookies relevantes
    deleteCookie('token');
    deleteCookie('user_id');
    deleteCookie('user_type');
    deleteCookie('valido_ate');

    // 3) redirecionar para welcome page
    window.location.href = 'welcomepage.html';
  });

});
