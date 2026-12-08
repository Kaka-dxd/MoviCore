window.MoviUserPortal = (function () {
  const U = window.MoviUtils;
  const S = window.MoviStore;
  const M = window.MoviModals;

  const uiState = {
    tab: 'inicio', // 'inicio' | 'reservas'
    agency: 'Todas as Agências',
    pickup: `${S.todayIsoDate(1)}T18:00`,
    dropoff: `${S.todayIsoDate(8)}T08:00`,
    selectedCategories: ['Econômico', 'Sedan', 'SUV'],
    catMenuOpen: false,
    minPrice: 80,
    maxPrice: 300,
    keyword: '',
    searchOpen: false,
    notifOpen: false,
    accountMenuOpen: false,
    myResFilter: 'Todas'
  };

  function render(container, switchPortal) {
    const state = S.getState();
    const currentClient = S.getCurrentClient();
    const myReservations = currentClient ? state.reservations.filter((r) => r.clientId === currentClient.id) : [];
    const activeMyResCount = myReservations.filter((r) =>
      ['Confirmada', 'Pendente', 'Atrasada'].includes(S.getReservationStatus(r))
    ).length;

    container.innerHTML = `
      <header class="topbar topbar-user">
        <div class="topbar-left">
          <div class="brand" id="usr-brand-home">
            <span class="brand-icon">${U.icons.brandCar}</span>
            <span>MoviCore</span>
          </div>
          <nav class="nav-links">
            <button type="button" class="nav-btn ${uiState.tab === 'inicio' ? 'active' : ''}" data-utab="inicio">Início</button>
            <button type="button" class="nav-btn ${uiState.tab === 'reservas' ? 'active' : ''}" data-utab="reservas">Minhas Reservas</button>
          </nav>
        </div>

        <div class="topbar-right">
          ${uiState.searchOpen ? `
            <div class="admin-search-box">
              <span class="search-icon">${U.icons.search}</span>
              <input id="usr-quick-search" type="text" placeholder="Buscar modelo..." value="${U.escapeHtml(uiState.keyword)}" />
            </div>
          ` : ''}
          <button type="button" class="icon-btn" id="usr-search-toggle" title="Buscar veículo">
            ${U.icons.search}
          </button>
          <button type="button" class="icon-btn" id="usr-notif-toggle" title="Notificações">
            ${U.icons.bell}
            ${activeMyResCount > 0 ? '<span class="notif-dot"></span>' : ''}
          </button>
          <button type="button" class="account-pill-btn" id="usr-account-btn">
            <span class="avatar-circle">${U.icons.user}</span>
            <span>Minha Conta</span>
          </button>

          ${uiState.notifOpen ? renderNotifPopover(myReservations) : ''}
          ${uiState.accountMenuOpen ? renderAccountPopover(currentClient) : ''}
        </div>
      </header>

      <main class="user-main">
        ${uiState.tab === 'inicio' ? renderHome(state) : renderMyReservations(state, currentClient)}
      </main>
    `;

    bindEvents(container, switchPortal);
  }

  function renderNotifPopover(myReservations) {
    const active = myReservations.filter((r) =>
      ['Confirmada', 'Pendente', 'Atrasada'].includes(S.getReservationStatus(r))
    );
    return `
      <div class="popover-menu" id="usr-notif-popover">
        <div class="popover-header">
          <div class="popover-title">Suas Notificações</div>
          <div class="popover-sub">${active.length} reserva(s) ativa(s)</div>
        </div>
        ${active.length === 0 ? '<div style="padding:12px;font-size:0.84rem;color:#64748b;">Nenhuma notificação pendente.</div>' : active.slice(0, 4).map((r) => {
          const v = S.getVehicle(r.vehicleId);
          return `
            <button type="button" class="popover-item" data-jump-res="${r.id}">
              <div>
                <div style="font-weight:600;">${U.escapeHtml(r.id)} • ${U.escapeHtml(S.getReservationStatus(r))}</div>
                <div style="font-size:0.76rem;color:#64748b;">${v ? U.escapeHtml(v.marca + ' ' + v.modelo) : ''} — ${U.formatDateTimeInline(r.retiradaDataHora)}</div>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderAccountPopover(currentClient) {
    return `
      <div class="popover-menu" id="usr-acc-popover">
        <div class="popover-header">
          <div class="popover-title">${currentClient ? U.escapeHtml(currentClient.nome) : 'Visitante'}</div>
          <div class="popover-sub">${currentClient ? U.escapeHtml(currentClient.email) : ''}</div>
        </div>
        <button type="button" class="popover-item" id="usr-open-profile">
          ${U.icons.user} Meus Dados & Perfil
        </button>
        <button type="button" class="popover-item" id="usr-go-myres">
          ${U.icons.calendar} Minhas Reservas
        </button>
        <div class="popover-divider"></div>
      </div>
    `;
  }

  function getFilteredVehicles(state) {
    if (!S.isValidRentalPeriod(uiState.pickup, uiState.dropoff)) return [];
    return state.vehicles.filter((v) => {
      if (uiState.agency !== 'Todas as Agências' && v.agencia !== uiState.agency) return false;
      if (uiState.selectedCategories.length > 0 && !uiState.selectedCategories.includes(v.categoria)) return false;
      if (v.diaria < uiState.minPrice || (uiState.maxPrice < 300 && v.diaria > uiState.maxPrice)) return false;
      if (!S.isVehicleAvailable(v.id, uiState.pickup, uiState.dropoff)) return false;
      if (uiState.keyword.trim()) {
        const q = uiState.keyword.trim().toLowerCase();
        const text = `${v.marca} ${v.modelo} ${v.categoria} ${v.placa}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }

  function renderHome(state) {
    const vehicles = getFilteredVehicles(state);
    const catLabel = uiState.selectedCategories.length === 3 || uiState.selectedCategories.length === 0
      ? 'Todas as Categorias'
      : uiState.selectedCategories.join(', ');

    return `
      <section class="user-hero">
        <h1>Encontre o Veículo Ideal para a Sua Viagem</h1>
        <p>Reserve de forma simples, rápida e com total segurança</p>
      </section>

      <section class="user-search-card">
        <div class="user-search-grid">
          <div class="search-field-group">
            <label for="u-agency">Local de Retirada</label>
            <div class="input-with-icon">
              <span class="field-icon">${U.icons.pin}</span>
              <select id="u-agency">
                <option value="Todas as Agências" ${uiState.agency === 'Todas as Agências' ? 'selected' : ''}>Todas as Agências</option>
                ${S.AGENCIES.map((ag) => `<option value="${U.escapeHtml(ag)}" ${uiState.agency === ag ? 'selected' : ''}>${U.escapeHtml(ag)}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="search-field-group">
            <label for="u-pickup">Data e Hora de Retirada</label>
            <div class="input-with-icon">
              <span class="field-icon">${U.icons.calendar}</span>
              <input id="u-pickup" type="datetime-local" value="${U.toLocalInputDateTime(uiState.pickup)}" />
            </div>
          </div>

          <div class="search-field-group">
            <label for="u-dropoff">Data e Hora de Devolução</label>
            <div class="input-with-icon">
              <span class="field-icon">${U.icons.calendar}</span>
              <input id="u-dropoff" type="datetime-local" value="${U.toLocalInputDateTime(uiState.dropoff)}" />
            </div>
          </div>

          <div class="search-field-group">
            <label>Categoria</label>
            <div class="cat-dropdown-wrap">
              <div class="input-with-icon">
                <span class="field-icon">${U.icons.carSmall}</span>
                <button type="button" class="cat-trigger" id="u-cat-trigger">
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${U.escapeHtml(catLabel)}</span>
                  <span style="font-size:0.7rem;color:#64748b;">▾</span>
                </button>
              </div>
              ${uiState.catMenuOpen ? `
                <div class="cat-popover" id="u-cat-popover">
                  ${['Econômico', 'Sedan', 'SUV'].map((cat) => {
                    const active = uiState.selectedCategories.includes(cat);
                    return `<button type="button" class="cat-chip ${active ? '' : 'inactive'}" data-cat-chip="${cat}">${cat}</button>`;
                  }).join('')}
                </div>
              ` : ''}
            </div>
          </div>

          <div class="search-field-group">
            <label for="u-price">Preço Diário</label>
            <div class="price-slider-wrap">
              <label for="u-min-price">Preço mínimo (R$)</label>
              <input id="u-min-price" type="number" min="0" max="300" step="10" value="${uiState.minPrice}" />
              <input id="u-price" class="price-range-input" type="range" min="80" max="300" step="10" value="${uiState.maxPrice}" />
              <div class="price-range-label">R$${uiState.minPrice} - ${uiState.maxPrice >= 300 ? 'R$300+/dia' : 'R$' + uiState.maxPrice + '/dia'}</div>
              <button type="button" class="btn-search-vehicles" id="u-search-btn">Pesquisar Veículos</button>
            </div>
          </div>
        </div>
      </section>

      ${uiState.keyword ? `
        <div class="user-filter-summary">
          <span>Exibindo ${vehicles.length} veículo(s) para "<strong>${U.escapeHtml(uiState.keyword)}</strong>"</span>
          <button type="button" class="link-btn" id="u-clear-kw">Limpar busca</button>
        </div>
      ` : ''}

      ${vehicles.length === 0 ? `
        <div class="table-card empty-state">
          <h3>Nenhum veículo encontrado para esses filtros</h3>
          <p>Tente ampliar a faixa de preço ou selecionar todas as categorias e agências.</p>
          <button type="button" class="btn btn-primary btn-sm" id="u-reset-filters">Mostrar Todos os Veículos</button>
        </div>
      ` : `
        <section class="vehicle-grid">
          ${vehicles.map(renderVehicleCard).join('')}
        </section>
      `}
    `;
  }

  function renderVehicleCard(v) {
    const badgeClass = U.getCategoryBadgeClass(v.categoria);
    const badgeText = badgeClass === 'economico' ? 'Econômico' : v.categoria.toUpperCase();
    const isRented = v.status === 'Alugado';

    return `
      <article class="vehicle-card">
        <div class="vehicle-card-top">
          <div class="vehicle-photo-box">
            <img src="${U.escapeHtml(v.foto)}" onerror="this.src='${U.fallbackCarDataUrl(v.modelo)}'" alt="${U.escapeHtml(v.marca + ' ' + v.modelo)}" />
            <span class="cat-badge ${badgeClass}">${U.escapeHtml(badgeText)}</span>
          </div>
        </div>
        <div class="vehicle-card-bottom">
          <div class="vehicle-title-block">
            <h3>${U.escapeHtml(v.marca)} ${U.escapeHtml(v.modelo)}</h3>
            ${Number.isFinite(Number(v.avaliacao)) && Number(v.numAvaliacoes) > 0 ? `
              <div class="vehicle-rating">
                <span class="stars">★★★★★</span>
                <span>${Number(v.avaliacao).toFixed(1)} (${Number(v.numAvaliacoes)} avaliações)</span>
              </div>
            ` : ''}
          </div>
          <div class="vehicle-cta-block">
            <div class="vehicle-price">R$ ${Math.round(v.diaria)}<span>/dia</span></div>
            <button type="button" class="btn-reserve" data-reserve-id="${v.id}">
              ${isRented ? 'Agendar' : 'Reservar'}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderMyReservations(state, currentClient) {
    const allMine = currentClient ? state.reservations.filter((r) => r.clientId === currentClient.id) : [];
    const filtered = allMine.filter((r) =>
      uiState.myResFilter === 'Todas' || S.getReservationStatus(r) === uiState.myResFilter
    );
    const myRentals = state.rentals.filter((l) => currentClient && l.clientId === currentClient.id);

    return `
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Minhas Reservas</h1>
          <p class="page-subtitle">Acompanhe suas solicitações, altere datas ou acesse seus contratos ativos</p>
        </div>
        <div class="header-actions">
          <button type="button" class="btn btn-primary" id="mr-new-btn">${U.icons.plus} Nova Reserva</button>
        </div>
      </div>

      <div class="filter-toolbar">
        <div class="filter-group">
          <span class="filter-group-label">Status</span>
          <div class="segmented-pills">
            ${['Todas', 'Confirmada', 'Pendente', 'Atrasada', 'Concluída', 'Cancelada'].map((st) => `
              <button type="button" class="seg-btn ${uiState.myResFilter === st ? 'active' : ''}" data-mr-filter="${st}">${st}</button>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="table-card" style="margin-bottom:24px;">
        <div class="table-card-header">
          <h2>Reservas de ${currentClient ? U.escapeHtml(currentClient.nome) : 'Cliente'}</h2>
        </div>
        ${filtered.length === 0 ? `
          <div class="empty-state">
            <h3>Nenhuma reserva encontrada</h3>
            <p>Escolha um veículo na aba Início para fazer sua próxima reserva.</p>
          </div>
        ` : `
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Cód. Reserva</th>
                  <th>Veículo</th>
                  <th>Retirada</th>
                  <th>Devolução</th>
                  <th>Local de Retirada</th>
                  <th>Valor Est.</th>
                  <th>Pagamento</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((r) => {
                  const v = S.getVehicle(r.vehicleId);
                  const ret = U.formatDateTimeLines(r.retiradaDataHora);
                  const dev = U.formatDateTimeLines(r.devolucaoDataHora);
                  const status = S.getReservationStatus(r);
                  const badgeColor = status === 'Confirmada' ? 'green' : status === 'Concluída' ? 'blue' : status === 'Pendente' ? 'amber' : 'red';
                  const paymentLabel = r.pagamentoStatus === 'Pago'
                    ? `Pago${r.metodoPagamento ? ` (${r.metodoPagamento})` : ''}`
                    : 'Na retirada';
                  return `
                    <tr>
                      <td><strong>${U.escapeHtml(r.id)}</strong></td>
                      <td>${v ? `${U.escapeHtml(v.marca)} ${U.escapeHtml(v.modelo)}<span class="td-sub">${U.escapeHtml(v.placa)}</span>` : '--'}</td>
                      <td>${ret.date}<span class="td-sub">${ret.time}</span></td>
                      <td>${dev.date}<span class="td-sub">${dev.time}</span></td>
                      <td>${U.escapeHtml(r.localRetirada)}</td>
                      <td><strong>${U.formatBRL(r.valorEstimado)}</strong></td>
                      <td>${U.escapeHtml(paymentLabel)}</td>
                      <td><span class="status-badge ${badgeColor}">${U.escapeHtml(status)}</span></td>
                      <td>
                        <div class="table-actions">
                          <button type="button" class="pill-action-btn" data-mr-view="${r.id}">${U.icons.eye}<span>Detalhes</span></button>
                          ${r.status === 'Confirmada' || r.status === 'Pendente' ? `
                            <button type="button" class="pill-action-btn" data-mr-edit="${r.id}">${U.icons.edit}<span>Alterar</span></button>
                            <button type="button" class="pill-action-btn" data-mr-cancel="${r.id}">${U.icons.cancelCircle}<span>Cancelar</span></button>
                          ` : ''}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>

      ${myRentals.length > 0 ? `
        <div class="table-card">
          <div class="table-card-header">
            <h2>Meus Contratos de Locação</h2>
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Contrato</th>
                  <th>Veículo</th>
                  <th>Período</th>
                  <th>Total</th>
                  <th>Pagamento</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                ${myRentals.map((l) => {
                  const v = S.getVehicle(l.vehicleId);
                  const status = S.getRentalStatus(l);
                  const color = status === 'Concluída' ? 'green' : status === 'Ativa' ? 'blue' : 'red';
                  const lateFee = U.getLateFeeBreakdown(l);
                  return `
                    <tr>
                      <td><strong>${U.escapeHtml(l.id)}</strong></td>
                      <td>${v ? `${U.escapeHtml(v.marca)} ${U.escapeHtml(v.modelo)} (${U.escapeHtml(v.placa)})` : '--'}</td>
                      <td>${U.formatDateBR(l.retiradaData)} a ${U.formatDateBR(l.devolucaoPrevista)}</td>
                      <td>
                        <strong>${U.formatBRL(l.valorTotal)}</strong>
                        ${lateFee ? `<span class="td-sub">Multa: 1 diária (${U.formatBRL(lateFee.dailyCharge)}) + 10% (${U.formatBRL(lateFee.percentageCharge)}) = ${U.formatBRL(lateFee.total)}</span>` : ''}
                      </td>
                      <td>${U.escapeHtml(l.pagamentoStatus)}</td>
                      <td><span class="status-badge ${color}">${U.escapeHtml(status)}</span></td>
                      <td>
                        <button type="button" class="pill-action-btn" data-mr-contract="${l.id}">${U.icons.doc}<span>Contrato</span></button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}
    `;
  }

  function bindEvents(container, switchPortal) {
    const rerender = () => render(container, switchPortal);

    const brandHome = container.querySelector('#usr-brand-home');
    if (brandHome) {
      brandHome.onclick = () => {
        uiState.tab = 'inicio';
        uiState.notifOpen = false;
        uiState.accountMenuOpen = false;
        rerender();
      };
    }

    container.querySelectorAll('[data-utab]').forEach((btn) => {
      btn.onclick = () => {
        uiState.tab = btn.dataset.utab;
        uiState.notifOpen = false;
        uiState.accountMenuOpen = false;
        rerender();
      };
    });

    const searchToggle = container.querySelector('#usr-search-toggle');
    if (searchToggle) {
      searchToggle.onclick = () => {
        uiState.searchOpen = !uiState.searchOpen;
        rerender();
        const inp = container.querySelector('#usr-quick-search');
        if (inp) inp.focus();
      };
    }

    const quickSearch = container.querySelector('#usr-quick-search');
    if (quickSearch) {
      quickSearch.oninput = (e) => {
        uiState.keyword = e.target.value;
        rerender();
        const el = container.querySelector('#usr-quick-search');
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      };
    }

    const notifToggle = container.querySelector('#usr-notif-toggle');
    if (notifToggle) {
      notifToggle.onclick = (e) => {
        e.stopPropagation();
        uiState.notifOpen = !uiState.notifOpen;
        uiState.accountMenuOpen = false;
        rerender();
      };
    }

    const accBtn = container.querySelector('#usr-account-btn');
    if (accBtn) {
      accBtn.onclick = (e) => {
        e.stopPropagation();
        uiState.accountMenuOpen = !uiState.accountMenuOpen;
        uiState.notifOpen = false;
        rerender();
      };
    }

    container.querySelectorAll('[data-jump-res]').forEach((btn) => {
      btn.onclick = () => {
        uiState.tab = 'reservas';
        uiState.notifOpen = false;
        rerender();
      };
    });

    const openProfileBtn = container.querySelector('#usr-open-profile');
    if (openProfileBtn) {
      openProfileBtn.onclick = () => {
        uiState.accountMenuOpen = false;
        rerender();
        M.openAccountModal();
      };
    }

    const goMyResBtn = container.querySelector('#usr-go-myres');
    if (goMyResBtn) {
      goMyResBtn.onclick = () => {
        uiState.tab = 'reservas';
        uiState.accountMenuOpen = false;
        rerender();
      };
    }

    // Search card controls
    const agencyEl = container.querySelector('#u-agency');
    if (agencyEl) agencyEl.onchange = (e) => { uiState.agency = e.target.value; rerender(); };

    const pickupEl = container.querySelector('#u-pickup');
    if (pickupEl) pickupEl.onchange = (e) => { uiState.pickup = e.target.value; rerender(); };

    const dropoffEl = container.querySelector('#u-dropoff');
    if (dropoffEl) dropoffEl.onchange = (e) => { uiState.dropoff = e.target.value; rerender(); };

    const catTrigger = container.querySelector('#u-cat-trigger');
    if (catTrigger) {
      catTrigger.onclick = (e) => {
        e.stopPropagation();
        uiState.catMenuOpen = !uiState.catMenuOpen;
        rerender();
      };
    }

    container.querySelectorAll('[data-cat-chip]').forEach((chip) => {
      chip.onclick = (e) => {
        e.stopPropagation();
        const cat = chip.dataset.catChip;
        if (uiState.selectedCategories.includes(cat)) {
          uiState.selectedCategories = uiState.selectedCategories.filter((c) => c !== cat);
        } else {
          uiState.selectedCategories.push(cat);
        }
        rerender();
      };
    });

    const priceSlider = container.querySelector('#u-price');
    if (priceSlider) {
      priceSlider.oninput = (e) => {
        uiState.maxPrice = Number(e.target.value);
        const label = container.querySelector('.price-range-label');
        if (label) {
          label.textContent = `R$${uiState.minPrice} - ${uiState.maxPrice >= 300 ? 'R$300+/dia' : 'R$' + uiState.maxPrice + '/dia'}`;
        }
      };
      priceSlider.onchange = () => rerender();
    }

    const minPriceInput = container.querySelector('#u-min-price');
    if (minPriceInput) {
      minPriceInput.onchange = (e) => {
        uiState.minPrice = Math.min(300, Math.max(0, Number(e.target.value) || 0));
        if (uiState.minPrice > uiState.maxPrice) uiState.maxPrice = uiState.minPrice;
        rerender();
      };
    }

    const searchBtn = container.querySelector('#u-search-btn');
    if (searchBtn) {
      searchBtn.onclick = () => {
        uiState.catMenuOpen = false;
        rerender();
        U.showToast('Lista de veículos atualizada conforme seus filtros!', 'info');
      };
    }

    const clearKw = container.querySelector('#u-clear-kw');
    if (clearKw) clearKw.onclick = () => { uiState.keyword = ''; rerender(); };

    const resetBtn = container.querySelector('#u-reset-filters');
    if (resetBtn) {
      resetBtn.onclick = () => {
        uiState.agency = 'Todas as Agências';
        uiState.selectedCategories = ['Econômico', 'Sedan', 'SUV'];
        uiState.minPrice = 80;
        uiState.maxPrice = 300;
        uiState.keyword = '';
        rerender();
      };
    }

    container.querySelectorAll('[data-reserve-id]').forEach((btn) => {
      btn.onclick = () => {
        M.openUserReserveModal(btn.dataset.reserveId, {
          agency: uiState.agency,
          pickup: uiState.pickup,
          dropoff: uiState.dropoff
        });
      };
    });

    // My Reservations events
    const mrNewBtn = container.querySelector('#mr-new-btn');
    if (mrNewBtn) mrNewBtn.onclick = () => { uiState.tab = 'inicio'; rerender(); };

    container.querySelectorAll('[data-mr-filter]').forEach((btn) => {
      btn.onclick = () => { uiState.myResFilter = btn.dataset.mrFilter; rerender(); };
    });

    container.querySelectorAll('[data-mr-view]').forEach((btn) => {
      btn.onclick = () => M.openReservationDetailModal(btn.dataset.mrView);
    });

    container.querySelectorAll('[data-mr-edit]').forEach((btn) => {
      btn.onclick = () => {
        const reservation = S.getReservation(btn.dataset.mrEdit);
        if (reservation) M.openUserReserveModal(reservation.vehicleId, {}, reservation.id);
      };
    });

    container.querySelectorAll('[data-mr-cancel]').forEach((btn) => {
      btn.onclick = () => {
        const reservation = S.cancelReservation(btn.dataset.mrCancel);
        const penalty = reservation.valorPenalidadeCancelamento || 0;
        const refund = reservation.valorReembolso || 0;
        U.showToast(
          `Reserva cancelada. Retenção pela política: ${U.formatBRL(penalty)}; reembolso calculado: ${U.formatBRL(refund)}.`,
          'info'
        );
        rerender();
      };
    });

    container.querySelectorAll('[data-mr-contract]').forEach((btn) => {
      btn.onclick = () => M.openContractModal(btn.dataset.mrContract);
    });
  }

  function closePopovers() {
    let changed = false;
    if (uiState.catMenuOpen) { uiState.catMenuOpen = false; changed = true; }
    if (uiState.notifOpen) { uiState.notifOpen = false; changed = true; }
    if (uiState.accountMenuOpen) { uiState.accountMenuOpen = false; changed = true; }
    return changed;
  }

  return {
    render,
    closePopovers
  };
})();
