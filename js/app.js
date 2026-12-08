(function () {
  const M = window.MoviModals;
  const UserPortal = window.MoviUserPortal;
  const AdminPortal = window.MoviAdminPortal;

  const PORTAL_KEY = 'movicore_active_portal';
  const validPortals = ['user', 'attendant', 'admin'];
  let currentPortal = localStorage.getItem(PORTAL_KEY);
  if (!validPortals.includes(currentPortal)) currentPortal = 'user';

  if (window.location.hash === '#adm' || window.location.hash === '#admin') {
    currentPortal = 'admin';
  } else if (window.location.hash === '#atendente' || window.location.hash === '#attendant') {
    currentPortal = 'attendant';
  } else if (window.location.hash === '#usuario' || window.location.hash === '#user') {
    currentPortal = 'user';
  }

  function switchPortal(portal) {
    currentPortal = validPortals.includes(portal) ? portal : 'user';
    localStorage.setItem(PORTAL_KEY, currentPortal);
    window.location.hash = currentPortal === 'admin' ? '#adm'
      : currentPortal === 'attendant' ? '#atendente' : '#usuario';
    renderApp();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderApp() {
    const root = document.getElementById('app');
    if (!root) return;

    root.innerHTML = `
      <div id="portal-view"></div>
      <footer class="portal-footer-bar">
        <span>MoviCore • Perfis de demonstração — dados salvos no navegador (LocalStorage)</span>
        <div class="portal-switch-links">
          <button type="button" class="link-btn" id="footer-go-user" ${currentPortal === 'user' ? 'style="text-decoration:underline;"' : ''}>Portal do Cliente</button>
          <span>•</span>
          <button type="button" class="link-btn" id="footer-go-attendant" ${currentPortal === 'attendant' ? 'style="text-decoration:underline;"' : ''}>Painel do Atendente</button>
          <span>•</span>
          <button type="button" class="link-btn" id="footer-go-admin" ${currentPortal === 'admin' ? 'style="text-decoration:underline;"' : ''}>Painel do Administrador</button>
        </div>
      </footer>
    `;

    const portalContainer = document.getElementById('portal-view');
    if (currentPortal === 'admin') {
      AdminPortal.render(portalContainer, switchPortal, 'admin');
    } else if (currentPortal === 'attendant') {
      AdminPortal.render(portalContainer, switchPortal, 'attendant');
    } else {
      UserPortal.render(portalContainer, switchPortal);
    }

    document.getElementById('footer-go-user').onclick = () => switchPortal('user');
    document.getElementById('footer-go-attendant').onclick = () => switchPortal('attendant');
    document.getElementById('footer-go-admin').onclick = () => switchPortal('admin');
  }

  M.setOnChange(renderApp);

  document.addEventListener('click', (e) => {
    const insidePopover = e.target.closest('.popover-menu, .cat-popover, #u-cat-trigger, #usr-notif-toggle, #usr-account-btn, #adm-notif-btn, #adm-profile-btn');
    if (!insidePopover) {
      const changed = currentPortal === 'admin' ? AdminPortal.closePopovers() : UserPortal.closePopovers();
      if (changed) renderApp();
    }
  });

  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#adm' || window.location.hash === '#admin') {
      if (currentPortal !== 'admin') switchPortal('admin');
    } else if (window.location.hash === '#atendente' || window.location.hash === '#attendant') {
      if (currentPortal !== 'attendant') switchPortal('attendant');
    } else if (window.location.hash === '#usuario' || window.location.hash === '#user') {
      if (currentPortal !== 'user') switchPortal('user');
    }
  });

  renderApp();
})();
