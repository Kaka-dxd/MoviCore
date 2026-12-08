window.MoviAdminPortal = (function () {
  const U = window.MoviUtils;
  const S = window.MoviStore;
  const M = window.MoviModals;

  const PAGE_SIZE = 5;

  const uiState = {
    tab: 'inicio', // 'inicio' | 'reservas' | 'locacoes' | 'frota' | 'clientes' | 'relatorio'
    globalSearch: '',
    notifOpen: false,
    profileMenuOpen: false,
    pages: { inicio: 1, reservas: 1, locacoes: 1, frota: 1, clientes: 1 },
    reservas: { query: '', status: 'Todas', pickupDate: '', returnDate: '' },
    locacoes: { query: '', status: 'Todas', periodo: 'Todas as datas' },
    frota: {
      query: '',
      statuses: ['Disponível', 'Reservado', 'Alugado', 'Em manutenção'],
      categories: ['Econômico', 'Sedan', 'SUV']
    },
    clientes: { query: '', status: 'Todos' },
    relatorio: { startDate: '', endDate: '' }
  };

  function paginate(items, pageKey) {
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const current = Math.min(Math.max(1, uiState.pages[pageKey] || 1), totalPages);
    uiState.pages[pageKey] = current;
    const start = (current - 1) * PAGE_SIZE;
    return {
      slice: items.slice(start, start + PAGE_SIZE),
      current,
      totalPages,
      total
    };
  }

  function renderPagination(pageKey, pg) {
    const pagesHtml = [];
    for (let i = 1; i <= pg.totalPages; i++) {
      pagesHtml.push(`<button type="button" class="page-btn ${i === pg.current ? 'active' : ''}" data-pg-key="${pageKey}" data-pg-num="${i}">${i}</button>`);
    }
    return `
      <div class="table-footer">
        <span class="table-footer-info">Mostrando ${pg.slice.length} de ${pg.total} registro(s)</span>
        <div class="pagination">
          <button type="button" class="page-btn" data-pg-key="${pageKey}" data-pg-num="${pg.current - 1}" ${pg.current <= 1 ? 'disabled' : ''}>«</button>
          ${pagesHtml.join('')}
          <button type="button" class="page-btn" data-pg-key="${pageKey}" data-pg-num="${pg.current + 1}" ${pg.current >= pg.totalPages ? 'disabled' : ''}>»</button>
        </div>
      </div>
    `;
  }

  function render(container, switchPortal, role = 'admin') {
    const isAdmin = role === 'admin';
    const allowedTabs = isAdmin
      ? ['inicio', 'reservas', 'locacoes', 'frota', 'clientes', 'relatorio']
      : ['inicio', 'reservas', 'locacoes', 'clientes'];
    if (!allowedTabs.includes(uiState.tab)) uiState.tab = 'inicio';

    const state = S.getState();
    const notifications = S.getNotifications();

    container.innerHTML = `
      <header class="topbar topbar-admin">
        <div class="topbar-left">
          <div class="brand" id="adm-brand-home">
            <span class="brand-icon">${U.icons.brandCar}</span>
            <span>MoviCore</span>
          </div>
          <nav class="nav-links">
            ${[
              ['inicio', 'Início'],
              ['reservas', 'Reservas'],
              ['locacoes', 'Locações'],
              ['frota', 'Frota'],
              ['clientes', 'Clientes'],
              ['relatorio', 'Relatório']
            ].filter(([key]) => allowedTabs.includes(key)).map(([key, label]) => `
              <button type="button" class="nav-btn ${uiState.tab === key ? 'active' : ''}" data-atab="${key}">${label}</button>
            `).join('')}
          </nav>
        </div>

        <div class="topbar-right">
          <div class="admin-search-box">
            <span class="search-icon">${U.icons.search}</span>
            <input id="adm-global-search" type="text" placeholder="Pesquisar" value="${U.escapeHtml(uiState.globalSearch)}" />
          </div>
          <button type="button" class="icon-btn" id="adm-notif-btn" title="Notificações">
            ${U.icons.bell}
            ${notifications.length > 0 ? '<span class="notif-dot"></span>' : ''}
          </button>
          <button type="button" class="admin-profile-btn" id="adm-profile-btn">
            <span class="avatar-circle">${U.icons.user}</span>
            <span class="admin-profile-info">
              <span class="admin-profile-name">${isAdmin ? 'Eduardo' : 'Atendente'}</span>
              <span class="admin-profile-role">${isAdmin ? 'Administrador' : 'Operador/Atendente'}</span>
            </span>
          </button>

          ${uiState.notifOpen ? renderNotificationsPopover(notifications) : ''}
          ${uiState.profileMenuOpen ? renderProfilePopover() : ''}
        </div>
      </header>

      <main class="admin-main">
        ${renderTabBody(state, isAdmin)}
      </main>
    `;

    bindEvents(container, switchPortal, allowedTabs, isAdmin);
  }

  function renderNotificationsPopover(notifications) {
    return `
      <div class="popover-menu" id="adm-notif-popover">
        <div class="popover-header">
          <div class="popover-title">Alertas Operacionais</div>
          <div class="popover-sub">${notifications.length} alerta(s) ativo(s)</div>
        </div>
        ${notifications.length === 0 ? '<div style="padding:12px;font-size:0.84rem;color:#64748b;">Tudo em dia na frota!</div>' : notifications.slice(0, 6).map((n) => `
          <div class="popover-item" style="cursor:default;">
            <div>
              <div style="font-weight:600;font-size:0.82rem;color:${n.type === 'danger' ? '#e04438' : n.type === 'warn' ? '#e28d17' : '#2474c9'};">${U.escapeHtml(n.title)}</div>
              <div style="font-size:0.75rem;color:#64748b;">${U.escapeHtml(n.desc)}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderProfilePopover() {
    return `
      <div class="popover-menu" id="adm-profile-popover">
        <div class="popover-header">
          <div class="popover-title">Eduardo</div>
          <div class="popover-sub">Administrador • MoviCore</div>
        </div>
        <button type="button" class="popover-item accent" id="adm-go-user">
          ${U.icons.carSmall} Ir para Portal do Usuário (Cliente)
        </button>
      </div>
    `;
  }

  function renderTabBody(state, isAdmin) {
    switch (uiState.tab) {
      case 'reservas': return renderReservas(state);
      case 'locacoes': return renderLocacoes(state);
      case 'frota': return isAdmin ? renderFrota(state) : renderInicio(isAdmin);
      case 'clientes': return renderClientes(state);
      case 'relatorio': return isAdmin ? renderRelatorio(state) : renderInicio(isAdmin);
      default: return renderInicio(isAdmin);
    }
  }

  // 1. INÍCIO (Dashboard)
  function renderInicio(isAdmin = true) {
    const stats = S.getDashboardStats();
    const q = uiState.globalSearch.trim().toLowerCase();
    let ops = S.getUpcomingOperations();
    if (q) {
      ops = ops.filter((op) =>
        `${op.id} ${op.clientName} ${op.vehicleLabel} ${op.operationType}`.toLowerCase().includes(q)
      );
    }
    const pg = paginate(ops, 'inicio');

    return `
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Bem vindo !</h1>
          <p class="page-date">${U.formatLongDatePt(new Date())}</p>
        </div>
      </div>

      <section class="kpi-grid">
        ${isAdmin ? `<div class="kpi-card green" data-kpi-jump="frota-disponivel">
          <div class="kpi-label">Veículos Disponíveis</div>
          <div class="kpi-bottom">
            <span class="kpi-value">${stats.availableVehicles}</span>
            <span class="kpi-icon">${U.icons.carBig}</span>
          </div>
        </div>` : ''}
        <div class="kpi-card amber" data-kpi-jump="reservas-abertas">
          <div class="kpi-label">Reservas para Hoje</div>
          <div class="kpi-bottom">
            <span class="kpi-value">${stats.reservationsToday}</span>
            <span class="kpi-icon">${U.icons.calendarBig}</span>
          </div>
        </div>
        <div class="kpi-card blue" data-kpi-jump="locacoes-ativas">
          <div class="kpi-label">Locações Ativas</div>
          <div class="kpi-bottom">
            <span class="kpi-value">${stats.activeRentals}</span>
            <span class="kpi-icon">${U.icons.keyBig}</span>
          </div>
        </div>
        ${isAdmin ? `<div class="kpi-card red" data-kpi-jump="frota-manutencao">
          <div class="kpi-label">Veículos em Manutenção</div>
          <div class="kpi-bottom">
            <span class="kpi-value">${stats.maintenanceVehicles}</span>
            <span class="kpi-icon">${U.icons.wrenchBig}</span>
          </div>
        </div>` : ''}
      </section>

      <section class="quick-actions-card">
        <h2>Ações Rápidas</h2>
        <div class="quick-actions-row">
          <button type="button" class="btn btn-primary" id="qa-nova-reserva">${U.icons.doc} Nova Reserva</button>
          <button type="button" class="btn btn-navy" id="qa-retirada">${U.icons.calendar} Registrar Retirada</button>
          <button type="button" class="btn btn-navy" id="qa-devolucao">${U.icons.key} Registrar Devolução</button>
          <button type="button" class="btn btn-primary" id="qa-contrato">${U.icons.doc} Emitir Contrato</button>
          <button type="button" class="btn btn-light-slate" id="qa-clientes">${U.icons.user} Gerenciar Clientes</button>
        </div>
      </section>

      <section class="table-card">
        <div class="table-card-header">
          <h2>Próximas Retiradas e Devoluções</h2>
        </div>
        ${pg.slice.length === 0 ? `
          <div class="empty-state">
            <h3>Nenhuma movimentação pendente</h3>
            <p>Todas as retiradas e devoluções foram processadas.</p>
          </div>
        ` : `
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>ID da Reserva</th>
                  <th>Cliente</th>
                  <th>Veículo</th>
                  <th>Tipo de Operação</th>
                  <th>Data e Hora</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                ${pg.slice.map((op) => `
                  <tr>
                    <td><strong>${U.escapeHtml(op.id)}</strong></td>
                    <td>${U.escapeHtml(op.clientName)}</td>
                    <td>${U.escapeHtml(op.vehicleLabel)}</td>
                    <td>${U.escapeHtml(op.operationType)}</td>
                    <td>${U.formatDateTimeInline(op.dateTime)}</td>
                    <td><span class="status-badge ${op.statusColor}">${U.escapeHtml(op.statusLabel)}</span></td>
                    <td>
                      <div class="table-actions">
                        <button type="button" class="icon-action-btn" title="Visualizar" data-op-view="${op.kind}:${op.refId}">${U.icons.eye}</button>
                        <button type="button" class="icon-action-btn" title="Processar / Editar" data-op-edit="${op.kind}:${op.refId}">${U.icons.edit}</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          ${renderPagination('inicio', pg)}
        `}
      </section>
    `;
  }

  // 2. RESERVAS
  function renderReservas(state) {
    const f = uiState.reservas;
    const q = (f.query || uiState.globalSearch).trim().toLowerCase();

    const filtered = state.reservations.filter((r) => {
      const c = S.getClient(r.clientId);
      const v = S.getVehicle(r.vehicleId);
      if (f.status !== 'Todas' && S.getReservationStatus(r) !== f.status) return false;
      if (f.pickupDate && r.retiradaDataHora.slice(0, 10) < f.pickupDate) return false;
      if (f.returnDate && r.devolucaoDataHora.slice(0, 10) > f.returnDate) return false;
      if (q) {
        const text = `${r.id} ${c ? c.nome : ''} ${v ? v.marca + ' ' + v.modelo + ' ' + v.placa : ''} ${r.localRetirada}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });

    const pg = paginate(filtered, 'reservas');

    return `
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Gestão de Reservas</h1>
          <p class="page-date">${U.formatLongDatePt(new Date())}</p>
        </div>
        <div class="header-actions">
          <button type="button" class="btn btn-primary" id="res-new-btn">${U.icons.plus} Registrar Reserva</button>
        </div>
      </div>

      <div class="filter-toolbar">
        <div class="filter-search-input">
          <span class="search-icon">${U.icons.search}</span>
          <input id="res-search" type="text" placeholder="Buscar por cliente ou placa..." value="${U.escapeHtml(f.query)}" />
        </div>

        <div class="filter-group">
          <span class="filter-group-label">Status</span>
          <div class="segmented-pills">
            ${['Todas', 'Confirmada', 'Pendente', 'Atrasada', 'Concluída', 'Cancelada'].map((st) => `
              <button type="button" class="seg-btn ${f.status === st ? 'active' : ''}" data-res-status="${st}">${st}</button>
            `).join('')}
          </div>
        </div>

        <div class="filter-group">
          <span class="filter-group-label">Período de Retirada</span>
          <input id="res-pickup-filter" type="date" class="date-filter-input" value="${U.escapeHtml(f.pickupDate)}" />
        </div>

        <div class="filter-group">
          <span class="filter-group-label">Período de Devolução</span>
          <input id="res-return-filter" type="date" class="date-filter-input" value="${U.escapeHtml(f.returnDate)}" />
        </div>
      </div>

      <section class="table-card">
        ${pg.slice.length === 0 ? `
          <div class="empty-state">
            <h3>Nenhuma reserva encontrada</h3>
            <p>Ajuste os filtros ou registre uma nova reserva.</p>
          </div>
        ` : `
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Cód. Reserva</th>
                  <th>Cliente</th>
                  <th>Veículo / Placa</th>
                  <th>Data e Hora de Retirada</th>
                  <th>Data e Hora de Devolução</th>
                  <th>Local de Retirada</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                ${pg.slice.map((r) => {
                  const c = S.getClient(r.clientId);
                  const v = S.getVehicle(r.vehicleId);
                  const ret = U.formatDateTimeLines(r.retiradaDataHora);
                  const dev = U.formatDateTimeLines(r.devolucaoDataHora);
                  const status = S.getReservationStatus(r);
                  const color = status === 'Confirmada' ? 'green' : status === 'Concluída' ? 'blue' : status === 'Pendente' ? 'amber' : 'red';
                  return `
                    <tr>
                      <td><strong>${U.escapeHtml(r.id)}</strong></td>
                      <td>${c ? U.escapeHtml(c.nome) : '--'}</td>
                      <td>${v ? `${U.escapeHtml(v.marca)} ${U.escapeHtml(v.modelo)}<span class="td-sub">(${U.escapeHtml(v.placa)})</span>` : '--'}</td>
                      <td>${ret.date}<span class="td-sub">${ret.time}</span></td>
                      <td>${dev.date}<span class="td-sub">${dev.time}</span></td>
                      <td>${U.escapeHtml(r.localRetirada)}</td>
                      <td><span class="status-badge ${color}">${U.escapeHtml(status)}</span></td>
                      <td>
                        <div class="table-actions">
                          ${r.status === 'Cancelada' ? `
                            <button type="button" class="pill-action-btn" data-res-view="${r.id}">${U.icons.eye}<span>Visualizar</span></button>
                          ` : r.status === 'Concluída' ? `
                            <button type="button" class="pill-action-btn" data-res-view="${r.id}">${U.icons.eye}<span>Visualizar</span></button>
                          ` : `
                            <button type="button" class="pill-action-btn" data-res-edit="${r.id}">${U.icons.edit}<span>Alterar</span></button>
                            <button type="button" class="pill-action-btn" data-res-pickup="${r.id}">${U.icons.key}<span>Retirar</span></button>
                            <button type="button" class="pill-action-btn" data-res-cancel="${r.id}">${U.icons.cancelCircle}<span>Cancelar</span></button>
                          `}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          ${renderPagination('reservas', pg)}
        `}
      </section>
    `;
  }

  // 3. LOCAÇÕES
  function renderLocacoes(state) {
    const f = uiState.locacoes;
    const q = (f.query || uiState.globalSearch).trim().toLowerCase();
    const limit30 = new Date();
    limit30.setDate(limit30.getDate() - 30);
    const limit30Str = limit30.toISOString().slice(0, 10);

    const filtered = state.rentals.filter((l) => {
      const c = S.getClient(l.clientId);
      const v = S.getVehicle(l.vehicleId);
      if (f.status !== 'Todas' && S.getRentalStatus(l) !== f.status) return false;
      if (f.periodo === 'Últimos 30 dias' && l.retiradaData < limit30Str) return false;
      if (q) {
        const text = `${l.id} ${c ? c.nome : ''} ${v ? v.marca + ' ' + v.modelo + ' ' + v.placa : ''}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });

    const pg = paginate(filtered, 'locacoes');

    return `
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Gestão de Locações e Contratos</h1>
          <p class="page-subtitle">Acompanhamento de contratos, retiradas e devoluções</p>
          <p class="page-date">${U.formatLongDatePt(new Date())}</p>
        </div>
        <div class="header-actions">
          <button type="button" class="btn btn-primary" id="loc-new-btn">${U.icons.plus} Registrar Locação</button>
          <button type="button" class="btn btn-slate" id="loc-export-btn">Exportar Relatório</button>
        </div>
      </div>

      <div class="filter-toolbar">
        <div class="filter-search-input">
          <span class="search-icon">${U.icons.search}</span>
          <input id="loc-search" type="text" placeholder="Buscar por cliente ou código do contrato..." value="${U.escapeHtml(f.query)}" />
        </div>

        <div class="filter-group">
          <span class="filter-group-label">Status</span>
          <div class="segmented-pills">
            ${['Todas', 'Ativa', 'Concluída', 'Atrasada'].map((st) => `
              <button type="button" class="seg-btn ${f.status === st ? 'active' : ''}" data-loc-status="${st}">${st}</button>
            `).join('')}
          </div>
        </div>

        <div class="filter-group">
          <span class="filter-group-label">Período</span>
          <div class="segmented-pills">
            ${['Todas as datas', 'Últimos 30 dias'].map((p) => `
              <button type="button" class="seg-btn ${f.periodo === p ? 'active' : ''}" data-loc-period="${p}">${p}</button>
            `).join('')}
          </div>
        </div>
      </div>

      <section class="table-card">
        ${pg.slice.length === 0 ? `
          <div class="empty-state">
            <h3>Nenhuma locação encontrada</h3>
            <p>Ajuste os filtros ou registre uma nova retirada de veículo.</p>
          </div>
        ` : `
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Cód. Contrato</th>
                  <th>Cliente</th>
                  <th>Veículo / Placa</th>
                  <th>Retirada / Devolução</th>
                  <th>Km Inicial / Final</th>
                  <th>Valor Total</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                ${pg.slice.map((l) => {
                  const c = S.getClient(l.clientId);
                  const v = S.getVehicle(l.vehicleId);
                  const status = S.getRentalStatus(l);
                  const color = status === 'Concluída' ? 'green' : status === 'Ativa' ? 'blue' : 'red';
                  const lateFee = U.getLateFeeBreakdown(l);
                  return `
                    <tr>
                      <td><strong>${U.escapeHtml(l.id)}</strong></td>
                      <td>${c ? U.escapeHtml(c.nome) : '--'}</td>
                      <td>${v ? `${U.escapeHtml(v.marca)} ${U.escapeHtml(v.modelo)} - ${U.escapeHtml(v.placa)}` : '--'}</td>
                      <td>${U.formatDateBR(l.retiradaData)} a<span class="td-sub">${U.formatDateBR(l.devolucaoPrevista)}</span></td>
                      <td>${U.formatKm(l.kmInicial)} / ${l.kmFinal !== null ? U.formatKm(l.kmFinal) + ' km' : '--'}</td>
                      <td>
                        <strong>${U.formatBRL(l.valorTotal)}</strong>
                        ${lateFee ? `<span class="td-sub">Multa: 1 diária (${U.formatBRL(lateFee.dailyCharge)}) + 10% (${U.formatBRL(lateFee.percentageCharge)}) = ${U.formatBRL(lateFee.total)}</span>` : ''}
                        <span class="td-sub" style="color:${l.pagamentoStatus === 'Pago' ? '#218c54' : '#e28d17'};">${U.escapeHtml(l.pagamentoStatus)}</span>
                      </td>
                      <td><span class="status-badge ${color}">${U.escapeHtml(status)}</span></td>
                      <td>
                        <div class="table-actions">
                          <button type="button" class="pill-action-btn" data-loc-contract="${l.id}">${U.icons.doc}<span>Contrato</span></button>
                          <button type="button" class="pill-action-btn" data-loc-return="${l.id}" ${l.status === 'Concluída' ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>${U.icons.undo}<span>Devolução</span></button>
                          <button type="button" class="pill-action-btn" data-loc-pay="${l.id}">${U.icons.dollar}<span>Pagar</span></button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          ${renderPagination('locacoes', pg)}
        `}
      </section>
    `;
  }

  // 4. FROTA
  function renderFrota(state) {
    const f = uiState.frota;
    const q = (f.query || uiState.globalSearch).trim().toLowerCase();

    const filtered = state.vehicles.filter((v) => {
      if (f.statuses.length > 0 && !f.statuses.includes(v.status)) return false;
      if (f.categories.length > 0 && !f.categories.includes(v.categoria)) return false;
      if (q) {
        const text = `${v.marca} ${v.modelo} ${v.placa} ${v.vin} ${v.categoria}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });

    const pg = paginate(filtered, 'frota');

    return `
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Gestão de Frota e Veículos</h1>
          <p class="page-date">${U.formatLongDatePt(new Date())}</p>
        </div>
        <div class="header-actions">
          <button type="button" class="btn btn-primary" id="frota-new-btn">${U.icons.plus} Cadastrar Veículo</button>
          <button type="button" class="btn btn-slate" id="frota-report-btn">Relatório da Frota</button>
        </div>
      </div>

      <div class="filter-toolbar" style="align-items:flex-end;">
        <div class="filter-group">
          <span class="filter-group-label">Status</span>
          <div class="navy-pills">
            ${['Disponível', 'Reservado', 'Alugado', 'Em manutenção'].map((st) => {
              const active = f.statuses.includes(st);
              return `<button type="button" class="navy-pill ${active ? '' : 'inactive'}" data-fr-status="${st}">${st}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="filter-group">
          <span class="filter-group-label">Categoria</span>
          <div class="navy-pills">
            ${['Econômico', 'Sedan', 'SUV'].map((cat) => {
              const active = f.categories.includes(cat);
              return `<button type="button" class="navy-pill ${active ? '' : 'inactive'}" data-fr-cat="${cat}">${cat}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="filter-search-input" style="max-width:300px;margin-left:auto;">
          <span class="search-icon">${U.icons.search}</span>
          <input id="frota-search" type="text" placeholder="Buscar por placa ou VIN..." value="${U.escapeHtml(f.query)}" />
        </div>
      </div>

      <section class="table-card">
        ${pg.slice.length === 0 ? `
          <div class="empty-state">
            <h3>Nenhum veículo encontrado</h3>
            <p>Selecione outros filtros de status ou categoria.</p>
          </div>
        ` : `
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Foto</th>
                  <th>Marca / Modelo / Ano</th>
                  <th>Placa Mercosul / VIN</th>
                  <th>Categoria / Combustível</th>
                  <th>Quilometragem</th>
                  <th>Diária</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                ${pg.slice.map((v) => {
                  const color = v.status === 'Disponível' ? 'green' : v.status === 'Reservado' ? 'amber' : v.status === 'Alugado' ? 'blue' : 'red';
                  return `
                    <tr>
                      <td>
                        <img class="fleet-thumb" src="${U.escapeHtml(v.foto)}" onerror="this.src='${U.fallbackCarDataUrl(v.modelo)}'" alt="${U.escapeHtml(v.modelo)}" />
                      </td>
                      <td>
                        <strong>${U.escapeHtml(v.marca)} ${U.escapeHtml(v.modelo)}</strong>
                        <span class="td-sub">${v.ano}</span>
                      </td>
                      <td>
                        <strong>${U.escapeHtml(v.placa)}</strong>
                        <span class="td-sub">${U.escapeHtml(v.vin)}</span>
                      </td>
                      <td>${U.escapeHtml(v.categoria)} / ${U.escapeHtml(v.combustivel)}</td>
                      <td>${U.formatKm(v.quilometragem)} km</td>
                      <td><strong>R$ ${Math.round(v.diaria)}/dia</strong></td>
                      <td><span class="status-badge ${color}">${U.escapeHtml(v.status)}</span></td>
                      <td>
                        <div class="table-actions">
                          <button type="button" class="icon-action-btn" title="Editar Veículo" data-fr-edit="${v.id}">${U.icons.edit}</button>
                          <button type="button" class="icon-action-btn" title="Manutenção" data-fr-maint="${v.id}">${U.icons.wrench}</button>
                          <button type="button" class="icon-action-btn" title="Reservar / Alugar" data-fr-reserve="${v.id}">${U.icons.doc}</button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          ${renderPagination('frota', pg)}
        `}
      </section>
    `;
  }

  // 5. CLIENTES
  function renderClientes(state) {
    const f = uiState.clientes;
    const q = (f.query || uiState.globalSearch).trim().toLowerCase();

    const filtered = state.clients.filter((c) => {
      if (f.status !== 'Todos' && c.status !== f.status) return false;
      if (q) {
        const text = `${c.nome} ${c.cpf} ${c.cnh} ${c.email} ${c.telefone}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });

    const pg = paginate(filtered, 'clientes');

    return `
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Gestão de Clientes</h1>
          <p class="page-subtitle">Gerenciamento de cadastros, histórico e permissões</p>
          <p class="page-date">${U.formatLongDatePt(new Date())}</p>
        </div>
        <div class="header-actions">
          <button type="button" class="btn btn-primary" id="cli-new-btn">${U.icons.plus} Cadastrar Cliente</button>
          <button type="button" class="btn btn-slate" id="cli-export-btn">Exportar Relatório</button>
        </div>
      </div>

      <div class="filter-toolbar">
        <div class="filter-search-input">
          <span class="search-icon">${U.icons.search}</span>
          <input id="cli-search" type="text" placeholder="Buscar por nome, CPF ou CNH..." value="${U.escapeHtml(f.query)}" />
        </div>

        <div class="filter-group">
          <span class="filter-group-label">Status</span>
          <div class="segmented-pills">
            ${['Todos', 'Ativo', 'Inativo'].map((st) => `
              <button type="button" class="seg-btn ${f.status === st ? 'active' : ''}" data-cli-status="${st}">${st}</button>
            `).join('')}
          </div>
        </div>
      </div>

      <section class="table-card">
        ${pg.slice.length === 0 ? `
          <div class="empty-state">
            <h3>Nenhum cliente encontrado</h3>
            <p>Cadastre um novo cliente ou ajuste a busca.</p>
          </div>
        ` : `
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Nome Completo</th>
                  <th>CPF</th>
                  <th>Telefone</th>
                  <th>E-mail</th>
                  <th>CNH / Categoria</th>
                  <th>Vencimento CNH</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                ${pg.slice.map((c) => `
                  <tr>
                    <td><strong>${U.escapeHtml(c.nome)}</strong></td>
                    <td class="nowrap">${U.escapeHtml(c.cpf)}</td>
                    <td class="nowrap">${U.escapeHtml(c.telefone)}</td>
                    <td class="email-cell">${U.escapeHtml(c.email)}</td>
                    <td class="nowrap">${U.escapeHtml(c.cnh)} - ${U.escapeHtml(c.categoriaCnh)}</td>
                    <td class="nowrap">${U.formatDateBR(c.vencimentoCnh)}</td>
                    <td><span class="status-badge ${c.status === 'Ativo' ? 'soft-green' : 'soft-red'}">${U.escapeHtml(c.status)}</span></td>
                    <td>
                      <div class="table-actions">
                        <button type="button" class="inline-icon-label-btn" data-cli-view="${c.id}">${U.icons.eye}<span>Consultar</span></button>
                        <button type="button" class="inline-icon-label-btn" data-cli-edit="${c.id}">${U.icons.edit}<span>Editar</span></button>
                        <button type="button" class="inline-icon-label-btn" data-cli-hist="${c.id}">${U.icons.history}<span>Histórico</span></button>
                        <button type="button" class="inline-icon-label-btn" data-cli-toggle="${c.id}">${U.icons.cancelCircle}<span>${c.status === 'Ativo' ? 'Inativar' : 'Ativar'}</span></button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          ${renderPagination('clientes', pg)}
        `}
      </section>
    `;
  }

  // 6. RELATÓRIO (Complete Analytics & Export)
  function renderRelatorio(state) {
    const reportFilter = uiState.relatorio;
    const validPeriod = !reportFilter.startDate || !reportFilter.endDate || reportFilter.startDate <= reportFilter.endDate;
    const reportRentals = validPeriod ? state.rentals.filter((rental) =>
      (!reportFilter.startDate || rental.retiradaData >= reportFilter.startDate) &&
      (!reportFilter.endDate || rental.retiradaData <= reportFilter.endDate)
    ) : [];
    const totalRevenue = reportRentals.reduce((sum, l) => sum + (Number(l.valorTotal) || 0), 0);
    const paidRevenue = reportRentals.filter((l) => l.pagamentoStatus === 'Pago').reduce((sum, l) => sum + (Number(l.valorTotal) || 0), 0);
    const pendingRevenue = totalRevenue - paidRevenue;
    const occupancy = state.vehicles.length
      ? Math.round((state.vehicles.filter((v) => v.status === 'Alugado' || v.status === 'Reservado').length / state.vehicles.length) * 100)
      : 0;

    const categories = ['Econômico', 'Sedan', 'SUV'];
    const revByCategory = categories.map((cat) => {
      const val = reportRentals.reduce((sum, l) => {
        const v = S.getVehicle(l.vehicleId);
        return v && v.categoria === cat ? sum + (Number(l.valorTotal) || 0) : sum;
      }, 0);
      return { cat, val };
    });
    const maxCatRev = Math.max(1, ...revByCategory.map((x) => x.val));

    const statuses = [
      { label: 'Disponível', color: '#219653' },
      { label: 'Reservado', color: '#ec9415' },
      { label: 'Alugado', color: '#2374c8' },
      { label: 'Em manutenção', color: '#e44a3c' }
    ];

    return `
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Relatórios Gerenciais</h1>
          <p class="page-subtitle">Indicadores financeiros, ocupação da frota e desempenho de locações</p>
          <p class="page-date">${U.formatLongDatePt(new Date())}</p>
        </div>
        <div class="header-actions">
          <button type="button" class="btn btn-primary" id="rep-csv-btn">Exportar CSV Geral</button>
          <button type="button" class="btn btn-slate" id="rep-print-btn">Imprimir Relatório</button>
        </div>
      </div>

      <div class="filter-toolbar">
        <div class="filter-group">
          <label class="filter-group-label" for="rep-start-date">Retiradas a partir de</label>
          <input id="rep-start-date" type="date" class="date-filter-input" value="${U.escapeHtml(reportFilter.startDate)}" />
        </div>
        <div class="filter-group">
          <label class="filter-group-label" for="rep-end-date">Retiradas até</label>
          <input id="rep-end-date" type="date" class="date-filter-input" value="${U.escapeHtml(reportFilter.endDate)}" />
        </div>
        ${!validPeriod ? '<span role="alert" class="filter-group-label">A data inicial deve ser anterior ou igual à final.</span>' : ''}
      </div>

      <section class="kpi-grid">
        <div class="kpi-card green">
          <div class="kpi-label">Receita Recebida (Paga)</div>
          <div class="kpi-bottom">
            <span class="kpi-value" style="font-size:1.85rem;">${U.formatBRL(paidRevenue)}</span>
          </div>
        </div>
        <div class="kpi-card amber">
          <div class="kpi-label">Valores a Receber</div>
          <div class="kpi-bottom">
            <span class="kpi-value" style="font-size:1.85rem;">${U.formatBRL(pendingRevenue)}</span>
          </div>
        </div>
        <div class="kpi-card blue">
          <div class="kpi-label">Taxa de Ocupação</div>
          <div class="kpi-bottom">
            <span class="kpi-value">${occupancy}%</span>
          </div>
        </div>
        <div class="kpi-card red">
          <div class="kpi-label">Total de Contratos</div>
          <div class="kpi-bottom">
            <span class="kpi-value">${reportRentals.length}</span>
          </div>
        </div>
      </section>

      <div class="reports-grid">
        <div class="report-card">
          <h3>Faturamento por Categoria</h3>
          ${revByCategory.map((item) => {
            const pct = Math.round((item.val / maxCatRev) * 100);
            const color = item.cat === 'Econômico' ? '#219653' : item.cat === 'Sedan' ? '#2374c8' : '#9f7953';
            return `
              <div class="bar-chart-row">
                <div class="bar-chart-label">
                  <span>${item.cat}</span>
                  <strong>${U.formatBRL(item.val)}</strong>
                </div>
                <div class="bar-track">
                  <div class="bar-fill" style="width:${pct}%;background:${color};"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="report-card">
          <h3>Distribuição da Frota (${state.vehicles.length} veículos)</h3>
          ${statuses.map((st) => {
            const count = state.vehicles.filter((v) => v.status === st.label).length;
            const pct = state.vehicles.length ? Math.round((count / state.vehicles.length) * 100) : 0;
            return `
              <div class="bar-chart-row">
                <div class="bar-chart-label">
                  <span>${st.label}</span>
                  <strong>${count} veículo(s) (${pct}%)</strong>
                </div>
                <div class="bar-track">
                  <div class="bar-fill" style="width:${pct}%;background:${st.color};"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function exportRentalsCsv(rentals = S.getState().rentals) {
    const state = S.getState();
    const rows = rentals.map((l) => {
      const c = S.getClient(l.clientId);
      const v = S.getVehicle(l.vehicleId);
      return [
        l.id,
        c ? c.nome : '',
        v ? `${v.marca} ${v.modelo} (${v.placa})` : '',
        l.retiradaData,
        l.devolucaoPrevista,
        l.kmInicial,
        l.kmFinal ?? '',
        l.valorTotal,
        l.pagamentoStatus,
        S.getRentalStatus(l)
      ];
    });
    U.exportToCsv('movicore-locacoes.csv', [
      'Contrato', 'Cliente', 'Veículo', 'Retirada', 'Devolução Prevista', 'Km Inicial', 'Km Final', 'Valor Total', 'Pagamento', 'Status'
    ], rows);
    U.showToast('Relatório de locações exportado em CSV!');
  }

  function exportFleetCsv() {
    const state = S.getState();
    const rows = state.vehicles.map((v) => [
      v.marca, v.modelo, v.ano, v.placa, v.vin, v.categoria, v.combustivel, v.quilometragem, v.diaria, v.status, v.agencia
    ]);
    U.exportToCsv('movicore-frota.csv', [
      'Marca', 'Modelo', 'Ano', 'Placa', 'VIN', 'Categoria', 'Combustível', 'Quilometragem', 'Diária', 'Status', 'Agência'
    ], rows);
    U.showToast('Relatório da frota exportado em CSV!');
  }

  function exportClientsCsv() {
    const state = S.getState();
    const rows = state.clients.map((c) => [
      c.nome, c.cpf, c.telefone, c.email, c.cnh, c.categoriaCnh, c.vencimentoCnh, c.status
    ]);
    U.exportToCsv('movicore-clientes.csv', [
      'Nome Completo', 'CPF', 'Telefone', 'E-mail', 'CNH', 'Categoria', 'Vencimento CNH', 'Status'
    ], rows);
    U.showToast('Relatório de clientes exportado em CSV!');
  }

  function bindEvents(container, switchPortal, allowedTabs, isAdmin) {
    const rerender = () => render(container, switchPortal, isAdmin ? 'admin' : 'attendant');

    const brandHome = container.querySelector('#adm-brand-home');
    if (brandHome) brandHome.onclick = () => { uiState.tab = 'inicio'; rerender(); };

    container.querySelectorAll('[data-atab]').forEach((btn) => {
      btn.onclick = () => {
        if (!allowedTabs.includes(btn.dataset.atab)) return;
        uiState.tab = btn.dataset.atab;
        uiState.notifOpen = false;
        uiState.profileMenuOpen = false;
        rerender();
      };
    });

    const globalSearch = container.querySelector('#adm-global-search');
    if (globalSearch) {
      globalSearch.oninput = (e) => {
        uiState.globalSearch = e.target.value;
        rerender();
        const el = container.querySelector('#adm-global-search');
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      };
    }

    const notifBtn = container.querySelector('#adm-notif-btn');
    if (notifBtn) {
      notifBtn.onclick = (e) => {
        e.stopPropagation();
        uiState.notifOpen = !uiState.notifOpen;
        uiState.profileMenuOpen = false;
        rerender();
      };
    }

    const profileBtn = container.querySelector('#adm-profile-btn');
    if (profileBtn) {
      profileBtn.onclick = (e) => {
        e.stopPropagation();
        uiState.profileMenuOpen = !uiState.profileMenuOpen;
        uiState.notifOpen = false;
        rerender();
      };
    }

    const goUser = container.querySelector('#adm-go-user');
    if (goUser) {
      goUser.onclick = () => {
        uiState.profileMenuOpen = false;
        switchPortal('user');
      };
    }

    // Pagination
    container.querySelectorAll('[data-pg-key]').forEach((btn) => {
      btn.onclick = () => {
        uiState.pages[btn.dataset.pgKey] = Number(btn.dataset.pgNum);
        rerender();
      };
    });

    // Dashboard KPI jumps & Quick Actions
    container.querySelectorAll('[data-kpi-jump]').forEach((card) => {
      card.onclick = () => {
        const target = card.dataset.kpiJump;
        if (target === 'frota-disponivel') {
          if (!isAdmin) return;
          uiState.tab = 'frota';
          uiState.frota.statuses = ['Disponível'];
        } else if (target === 'frota-manutencao') {
          if (!isAdmin) return;
          uiState.tab = 'frota';
          uiState.frota.statuses = ['Em manutenção'];
        } else if (target === 'reservas-abertas') {
          uiState.tab = 'reservas';
          uiState.reservas.status = 'Confirmada';
        } else if (target === 'locacoes-ativas') {
          uiState.tab = 'locacoes';
          uiState.locacoes.status = 'Ativa';
        }
        rerender();
      };
    });

    const qaNova = container.querySelector('#qa-nova-reserva');
    if (qaNova) qaNova.onclick = () => M.openReservationFormModal();

    const qaRet = container.querySelector('#qa-retirada');
    if (qaRet) qaRet.onclick = () => M.openPickupModal();

    const qaDev = container.querySelector('#qa-devolucao');
    if (qaDev) qaDev.onclick = () => M.openReturnModal();

    const qaCt = container.querySelector('#qa-contrato');
    if (qaCt) qaCt.onclick = () => M.openContractModal();

    const qaCli = container.querySelector('#qa-clientes');
    if (qaCli) qaCli.onclick = () => { uiState.tab = 'clientes'; rerender(); };

    container.querySelectorAll('[data-op-view]').forEach((btn) => {
      btn.onclick = () => {
        const [kind, id] = btn.dataset.opView.split(':');
        if (kind === 'reservation') M.openReservationDetailModal(id);
        else M.openContractModal(id);
      };
    });

    container.querySelectorAll('[data-op-edit]').forEach((btn) => {
      btn.onclick = () => {
        const [kind, id] = btn.dataset.opEdit.split(':');
        if (kind === 'reservation') M.openReservationFormModal(id);
        else M.openReturnModal(id);
      };
    });

    // Reservas events
    const resNew = container.querySelector('#res-new-btn');
    if (resNew) resNew.onclick = () => M.openReservationFormModal();

    const resSearch = container.querySelector('#res-search');
    if (resSearch) {
      resSearch.oninput = (e) => {
        uiState.reservas.query = e.target.value;
        uiState.pages.reservas = 1;
        rerender();
        const el = container.querySelector('#res-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      };
    }

    container.querySelectorAll('[data-res-status]').forEach((btn) => {
      btn.onclick = () => { uiState.reservas.status = btn.dataset.resStatus; uiState.pages.reservas = 1; rerender(); };
    });

    const resPickDate = container.querySelector('#res-pickup-filter');
    if (resPickDate) resPickDate.onchange = (e) => { uiState.reservas.pickupDate = e.target.value; rerender(); };

    const resRetDate = container.querySelector('#res-return-filter');
    if (resRetDate) resRetDate.onchange = (e) => { uiState.reservas.returnDate = e.target.value; rerender(); };

    container.querySelectorAll('[data-res-edit]').forEach((btn) => {
      btn.onclick = () => M.openReservationFormModal(btn.dataset.resEdit);
    });
    container.querySelectorAll('[data-res-view]').forEach((btn) => {
      btn.onclick = () => M.openReservationDetailModal(btn.dataset.resView);
    });
    container.querySelectorAll('[data-res-pickup]').forEach((btn) => {
      btn.onclick = () => M.openPickupModal(btn.dataset.resPickup);
    });
    container.querySelectorAll('[data-res-cancel]').forEach((btn) => {
      btn.onclick = () => {
        const reservation = S.cancelReservation(btn.dataset.resCancel);
        U.showToast(
          `Reserva cancelada. Retenção pela política: ${U.formatBRL(reservation.valorPenalidadeCancelamento || 0)}; reembolso calculado: ${U.formatBRL(reservation.valorReembolso || 0)}.`,
          'info'
        );
        rerender();
      };
    });
    // Locações events
    const locNew = container.querySelector('#loc-new-btn');
    if (locNew) locNew.onclick = () => M.openPickupModal();

    const locExp = container.querySelector('#loc-export-btn');
    if (locExp) locExp.onclick = exportRentalsCsv;

    const locSearch = container.querySelector('#loc-search');
    if (locSearch) {
      locSearch.oninput = (e) => {
        uiState.locacoes.query = e.target.value;
        uiState.pages.locacoes = 1;
        rerender();
        const el = container.querySelector('#loc-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      };
    }

    container.querySelectorAll('[data-loc-status]').forEach((btn) => {
      btn.onclick = () => { uiState.locacoes.status = btn.dataset.locStatus; uiState.pages.locacoes = 1; rerender(); };
    });

    container.querySelectorAll('[data-loc-period]').forEach((btn) => {
      btn.onclick = () => { uiState.locacoes.periodo = btn.dataset.locPeriod; uiState.pages.locacoes = 1; rerender(); };
    });

    container.querySelectorAll('[data-loc-contract]').forEach((btn) => {
      btn.onclick = () => M.openContractModal(btn.dataset.locContract);
    });
    container.querySelectorAll('[data-loc-return]').forEach((btn) => {
      btn.onclick = () => M.openReturnModal(btn.dataset.locReturn);
    });
    container.querySelectorAll('[data-loc-pay]').forEach((btn) => {
      btn.onclick = () => M.openPaymentModal(btn.dataset.locPay);
    });

    // Frota events
    const frNew = container.querySelector('#frota-new-btn');
    if (frNew) frNew.onclick = () => M.openVehicleFormModal();

    const frRep = container.querySelector('#frota-report-btn');
    if (frRep) frRep.onclick = exportFleetCsv;

    const frSearch = container.querySelector('#frota-search');
    if (frSearch) {
      frSearch.oninput = (e) => {
        uiState.frota.query = e.target.value;
        uiState.pages.frota = 1;
        rerender();
        const el = container.querySelector('#frota-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      };
    }

    container.querySelectorAll('[data-fr-status]').forEach((btn) => {
      btn.onclick = () => {
        const st = btn.dataset.frStatus;
        if (uiState.frota.statuses.includes(st)) {
          uiState.frota.statuses = uiState.frota.statuses.filter((s) => s !== st);
        } else {
          uiState.frota.statuses.push(st);
        }
        uiState.pages.frota = 1;
        rerender();
      };
    });

    container.querySelectorAll('[data-fr-cat]').forEach((btn) => {
      btn.onclick = () => {
        const cat = btn.dataset.frCat;
        if (uiState.frota.categories.includes(cat)) {
          uiState.frota.categories = uiState.frota.categories.filter((c) => c !== cat);
        } else {
          uiState.frota.categories.push(cat);
        }
        uiState.pages.frota = 1;
        rerender();
      };
    });

    container.querySelectorAll('[data-fr-edit]').forEach((btn) => {
      btn.onclick = () => M.openVehicleFormModal(btn.dataset.frEdit);
    });
    container.querySelectorAll('[data-fr-maint]').forEach((btn) => {
      btn.onclick = () => M.openMaintenanceModal(btn.dataset.frMaint);
    });
    container.querySelectorAll('[data-fr-reserve]').forEach((btn) => {
      btn.onclick = () => M.openReservationFormModal();
    });

    // Clientes events
    const cliNew = container.querySelector('#cli-new-btn');
    if (cliNew) cliNew.onclick = () => M.openClientFormModal();

    const cliExp = container.querySelector('#cli-export-btn');
    if (cliExp) cliExp.onclick = exportClientsCsv;

    const cliSearch = container.querySelector('#cli-search');
    if (cliSearch) {
      cliSearch.oninput = (e) => {
        uiState.clientes.query = e.target.value;
        uiState.pages.clientes = 1;
        rerender();
        const el = container.querySelector('#cli-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      };
    }

    container.querySelectorAll('[data-cli-status]').forEach((btn) => {
      btn.onclick = () => { uiState.clientes.status = btn.dataset.cliStatus; uiState.pages.clientes = 1; rerender(); };
    });

    container.querySelectorAll('[data-cli-view]').forEach((btn) => {
      btn.onclick = () => M.openClientHistoryModal(btn.dataset.cliView);
    });
    container.querySelectorAll('[data-cli-hist]').forEach((btn) => {
      btn.onclick = () => M.openClientHistoryModal(btn.dataset.cliHist);
    });
    container.querySelectorAll('[data-cli-edit]').forEach((btn) => {
      btn.onclick = () => M.openClientFormModal(btn.dataset.cliEdit);
    });
    container.querySelectorAll('[data-cli-toggle]').forEach((btn) => {
      btn.onclick = () => {
        const updated = S.toggleClientStatus(btn.dataset.cliToggle);
        U.showToast(`Cliente ${updated.nome} marcado como ${updated.status}.`);
        rerender();
      };
    });

    // Relatório events
    const reportStart = container.querySelector('#rep-start-date');
    if (reportStart) reportStart.onchange = (e) => { uiState.relatorio.startDate = e.target.value; rerender(); };

    const reportEnd = container.querySelector('#rep-end-date');
    if (reportEnd) reportEnd.onchange = (e) => { uiState.relatorio.endDate = e.target.value; rerender(); };

    const repCsv = container.querySelector('#rep-csv-btn');
    if (repCsv) repCsv.onclick = () => {
      const { startDate, endDate } = uiState.relatorio;
      const valid = !startDate || !endDate || startDate <= endDate;
      const rentals = valid ? S.getState().rentals.filter((rental) =>
        (!startDate || rental.retiradaData >= startDate) &&
        (!endDate || rental.retiradaData <= endDate)
      ) : [];
      exportRentalsCsv(rentals);
    };

    const repPrint = container.querySelector('#rep-print-btn');
    if (repPrint) repPrint.onclick = () => window.print();
  }

  function closePopovers() {
    let changed = false;
    if (uiState.notifOpen) { uiState.notifOpen = false; changed = true; }
    if (uiState.profileMenuOpen) { uiState.profileMenuOpen = false; changed = true; }
    return changed;
  }

  return {
    render,
    closePopovers
  };
})();
