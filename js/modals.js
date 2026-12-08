window.MoviModals = (function () {
  const U = window.MoviUtils;
  const S = window.MoviStore;

  let onChangeCallback = null;

  function setOnChange(cb) {
    onChangeCallback = cb;
  }

  function triggerChange() {
    if (typeof onChangeCallback === 'function') onChangeCallback();
  }

  function close() {
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  function renderModal({ title, bodyHtml, footerHtml, large = false }) {
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-backdrop" id="movi-modal-backdrop">
        <div class="modal-box ${large ? 'modal-lg' : ''}" role="dialog" aria-modal="true">
          <div class="modal-header">
            <h3>${U.escapeHtml(title)}</h3>
            <button class="modal-close" type="button" id="movi-modal-close" aria-label="Fechar">&times;</button>
          </div>
          <div class="modal-body">${bodyHtml}</div>
          ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
        </div>
      </div>
    `;
    document.getElementById('movi-modal-close').onclick = close;
    document.getElementById('movi-modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'movi-modal-backdrop') close();
    });
  }

  // 1. User Portal: Reserve Vehicle Modal
  function openUserReserveModal(vehicleId, prefill = {}, reservationId = null) {
    const currentClient = S.getCurrentClient();
    const reservation = reservationId ? S.getReservation(reservationId) : null;
    if (reservationId && (!reservation || !currentClient || reservation.clientId !== currentClient.id ||
        (reservation.status !== 'Confirmada' && reservation.status !== 'Pendente'))) {
      U.showToast('Esta reserva não pode ser alterada pelo perfil atual.', 'error');
      return;
    }
    const v = S.getVehicle(reservation ? reservation.vehicleId : vehicleId);
    if (!v) return;

    const defaultPickup = reservation ? reservation.retiradaDataHora : (prefill.pickup || `${S.todayIsoDate(1)}T09:00`);
    const defaultReturn = reservation ? reservation.devolucaoDataHora : (prefill.dropoff || `${S.todayIsoDate(4)}T18:00`);
    const defaultAgency = prefill.agency && prefill.agency !== 'Todas as Agências'
      ? prefill.agency
      : (reservation ? reservation.localRetirada : (v.agencia || S.AGENCIES[0]));
    const extras = reservation ? reservation.extras || {} : {};

    renderModal({
      title: reservation ? `Alterar Reserva ${reservation.id}` : `Reservar ${v.marca} ${v.modelo}`,
      bodyHtml: `
        <div style="display:flex;gap:14px;align-items:center;margin-bottom:16px;padding:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
          <img src="${U.escapeHtml(v.foto)}" onerror="this.src='${U.fallbackCarDataUrl(v.modelo)}'" style="width:110px;height:70px;object-fit:cover;border-radius:8px;" alt="${U.escapeHtml(v.modelo)}" />
          <div>
            <div style="font-weight:700;font-size:1.05rem;color:#183a66;">${U.escapeHtml(v.marca)} ${U.escapeHtml(v.modelo)} (${v.ano})</div>
            <div style="font-size:0.84rem;color:#5a6778;margin-top:2px;">${U.escapeHtml(v.categoria)} • Placa ${U.escapeHtml(v.placa)}</div>
            <div style="font-weight:700;color:#218c54;margin-top:4px;">${U.formatBRL(v.diaria)} / dia</div>
          </div>
        </div>
        <form id="user-reserve-form" class="form-grid">
          <div class="form-group full">
            <label>Cliente Responsável</label>
            <div class="form-control">${currentClient ? `${U.escapeHtml(currentClient.nome)} — CPF ${U.escapeHtml(currentClient.cpf)}` : 'Cadastro de cliente indisponível'}</div>
          </div>
          <div class="form-group full">
            <label>Local de Retirada</label>
            <select id="ur-agency" class="form-control" required>
              ${S.AGENCIES.map((ag) => `<option value="${U.escapeHtml(ag)}" ${ag === defaultAgency ? 'selected' : ''}>${U.escapeHtml(ag)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Data e Hora de Retirada</label>
            <input id="ur-start" type="datetime-local" class="form-control" value="${U.toLocalInputDateTime(defaultPickup)}" required />
          </div>
          <div class="form-group">
            <label>Data e Hora de Devolução</label>
            <input id="ur-end" type="datetime-local" class="form-control" value="${U.toLocalInputDateTime(defaultReturn)}" required />
          </div>
          ${reservation ? `
            <div class="form-group full">
              <label>Pagamento</label>
              <div class="payment-current-status">${reservation.pagamentoStatus === 'Pago'
                ? `Pago${reservation.metodoPagamento ? ` via ${U.escapeHtml(reservation.metodoPagamento)}` : ''}`
                : 'Pagamento na retirada'}</div>
            </div>
          ` : `
            <div class="form-group full">
              <label>Quando deseja pagar?</label>
              <div class="payment-choice-options">
                <label class="payment-choice">
                  <input type="radio" name="ur-payment-timing" value="now" />
                  <span><strong>Pagar agora</strong><small>Escolha uma forma de pagamento.</small></span>
                </label>
                <label class="payment-choice">
                  <input type="radio" name="ur-payment-timing" value="pickup" checked />
                  <span><strong>Pagar na retirada</strong><small>O pagamento ficará pendente até a retirada.</small></span>
                </label>
              </div>
            </div>
            <div class="form-group full payment-method-field" id="ur-payment-method-group" hidden>
              <label for="ur-payment-method">Forma de pagamento</label>
              <select id="ur-payment-method" class="form-control">
                ${S.PAYMENT_METHODS.map((method) => `<option value="${U.escapeHtml(method)}">${U.escapeHtml(method)}</option>`).join('')}
              </select>
              <span class="form-hint">O pagamento será registrado no sistema ao confirmar a reserva.</span>
            </div>
          `}
          <div class="form-group full">
            <label>Opcionais</label>
            <div style="display:flex;gap:16px;flex-wrap:wrap;padding-top:4px;font-size:0.86rem;">
              <label style="display:flex;align-items:center;gap:6px;font-weight:500;"><input type="checkbox" id="ur-seguro" ${extras.seguro ? 'checked' : ''} /> Proteção Total (+R$ 35/dia)</label>
              <label style="display:flex;align-items:center;gap:6px;font-weight:500;"><input type="checkbox" id="ur-gps" ${extras.gps ? 'checked' : ''} /> GPS Integrado (+R$ 18/dia)</label>
              <label style="display:flex;align-items:center;gap:6px;font-weight:500;"><input type="checkbox" id="ur-cadeira" ${extras.cadeirinha ? 'checked' : ''} /> Cadeirinha Infantil (+R$ 20/dia)</label>
            </div>
          </div>
          <div class="form-group full">
            <label>Observações (opcional)</label>
            <input id="ur-obs" type="text" class="form-control" value="${U.escapeHtml(reservation ? reservation.observacoes || '' : '')}" placeholder="Ex: Retirada no saguão principal..." />
          </div>
        </form>
        <div class="summary-box" id="ur-summary"></div>
        <p class="form-hint">Cancelamentos com 24 horas ou mais de antecedência têm reembolso integral. Com menos de 24 horas, aplica-se retenção de 30% da primeira diária.</p>
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline" id="ur-cancel">Cancelar</button>
        <button type="submit" form="user-reserve-form" class="btn btn-primary">${reservation ? 'Salvar Alterações' : 'Confirmar Reserva'}</button>
      `
    });

    function updateSummary() {
      const start = document.getElementById('ur-start').value;
      const end = document.getElementById('ur-end').value;
      const days = U.calcDays(start, end);
      const seg = document.getElementById('ur-seguro').checked ? 35 : 0;
      const gps = document.getElementById('ur-gps').checked ? 18 : 0;
      const cad = document.getElementById('ur-cadeira').checked ? 20 : 0;
      const diariasVal = days * v.diaria;
      const extrasVal = days * (seg + gps + cad);
      const total = diariasVal + extrasVal;

      document.getElementById('ur-summary').innerHTML = `
        <div class="summary-row"><span>Diárias (${days}x ${U.formatBRL(v.diaria)})</span><span>${U.formatBRL(diariasVal)}</span></div>
        <div class="summary-row"><span>Opcionais (${days} dias)</span><span>${U.formatBRL(extrasVal)}</span></div>
        <div class="summary-row total"><span>Total Estimado</span><span>${U.formatBRL(total)}</span></div>
      `;
    }

    ['ur-start', 'ur-end', 'ur-seguro', 'ur-gps', 'ur-cadeira'].forEach((id) => {
      document.getElementById(id).addEventListener('change', updateSummary);
    });
    const paymentTimingInputs = document.querySelectorAll('input[name="ur-payment-timing"]');
    paymentTimingInputs.forEach((input) => input.addEventListener('change', () => {
      const payNow = document.querySelector('input[name="ur-payment-timing"]:checked').value === 'now';
      const methodField = document.getElementById('ur-payment-method-group');
      methodField.hidden = !payNow;
      document.getElementById('ur-payment-method').required = payNow;
    }));
    updateSummary();

    document.getElementById('ur-cancel').onclick = close;
    document.getElementById('user-reserve-form').onsubmit = (e) => {
      e.preventDefault();
      const start = document.getElementById('ur-start').value;
      const end = document.getElementById('ur-end').value;
      if (new Date(end) <= new Date(start)) {
        U.showToast('A data de devolução deve ser posterior à retirada.', 'error');
        return;
      }
      const clientId = currentClient ? currentClient.id : '';
      try {
        const extras = {
          seguro: document.getElementById('ur-seguro').checked,
          gps: document.getElementById('ur-gps').checked,
          cadeirinha: document.getElementById('ur-cadeira').checked
        };
        const extrasPerDay = (extras.seguro ? 35 : 0) + (extras.gps ? 18 : 0) + (extras.cadeirinha ? 20 : 0);
        const payload = {
          clientId,
          vehicleId: v.id,
          retiradaDataHora: start,
          devolucaoDataHora: end,
          localRetirada: document.getElementById('ur-agency').value,
          extras,
          valorEstimado: U.calcDays(start, end) * (v.diaria + extrasPerDay),
          observacoes: document.getElementById('ur-obs').value.trim()
        };
        if (reservation) {
          S.updateReservation(reservation.id, payload);
        } else {
          const payNow = document.querySelector('input[name="ur-payment-timing"]:checked').value === 'now';
          payload.pagamentoStatus = payNow ? 'Pago' : 'Pendente';
          if (payNow) {
            payload.metodoPagamento = document.getElementById('ur-payment-method').value;
          }
          payload.status = 'Confirmada';
          S.createReservation(payload);
        }
        close();
        U.showToast(reservation
          ? `Reserva ${reservation.id} atualizada!`
          : payload.pagamentoStatus === 'Pago'
            ? `Reserva confirmada e pagamento registrado via ${payload.metodoPagamento}.`
            : 'Reserva confirmada. Pagamento previsto para a retirada.');
        triggerChange();
      } catch (error) {
        U.showToast(error.message, 'error');
      }
    };
  }

  // 2. Admin: New / Edit Reservation
  function openReservationFormModal(reservationId = null) {
    const res = reservationId ? S.getReservation(reservationId) : null;
    if (res && (res.status === 'Cancelada' || res.status === 'Concluída')) {
      U.showToast('Reservas canceladas ou concluídas não podem ser alteradas.', 'error');
      return;
    }
    const state = S.getState();

    const defaultStart = res ? res.retiradaDataHora : `${S.todayIsoDate(0)}T10:00`;
    const defaultEnd = res ? res.devolucaoDataHora : `${S.todayIsoDate(3)}T18:00`;

    renderModal({
      title: res ? `Alterar Reserva ${res.id}` : 'Registrar Nova Reserva',
      bodyHtml: `
        <form id="adm-res-form" class="form-grid">
          <div class="form-group">
            <label>Cliente</label>
            <select id="arf-client" class="form-control" required>
              ${state.clients.map((c) => `
                <option value="${c.id}" ${res && res.clientId === c.id ? 'selected' : ''}>
                  ${U.escapeHtml(c.nome)} (${U.escapeHtml(c.cpf)})
                </option>
              `).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Veículo</label>
            <select id="arf-vehicle" class="form-control" required>
              ${state.vehicles.map((v) => `
                <option value="${v.id}" ${res && res.vehicleId === v.id ? 'selected' : ''}>
                  ${U.escapeHtml(v.marca)} ${U.escapeHtml(v.modelo)} (${U.escapeHtml(v.placa)}) — ${U.formatBRL(v.diaria)}/dia
                </option>
              `).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Data e Hora de Retirada</label>
            <input id="arf-start" type="datetime-local" class="form-control" value="${U.toLocalInputDateTime(defaultStart)}" required />
          </div>
          <div class="form-group">
            <label>Data e Hora de Devolução</label>
            <input id="arf-end" type="datetime-local" class="form-control" value="${U.toLocalInputDateTime(defaultEnd)}" required />
          </div>
          <div class="form-group">
            <label>Local de Retirada</label>
            <select id="arf-agency" class="form-control" required>
              ${S.AGENCIES.map((ag) => `<option value="${U.escapeHtml(ag)}" ${res && res.localRetirada === ag ? 'selected' : ''}>${U.escapeHtml(ag)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Status</label>
            <select id="arf-status" class="form-control">
              ${['Confirmada', 'Pendente'].map((st) => `
                <option value="${st}" ${res && res.status === st ? 'selected' : ''}>${st}</option>
              `).join('')}
            </select>
          </div>
          <div class="form-group full">
            <label>Opcionais</label>
            <div style="display:flex;gap:16px;flex-wrap:wrap;font-size:0.86rem;">
              <label><input type="checkbox" id="arf-seguro" ${res && res.extras && res.extras.seguro ? 'checked' : ''} /> Proteção Total (+R$ 35/dia)</label>
              <label><input type="checkbox" id="arf-gps" ${res && res.extras && res.extras.gps ? 'checked' : ''} /> GPS Integrado (+R$ 18/dia)</label>
              <label><input type="checkbox" id="arf-cadeira" ${res && res.extras && res.extras.cadeirinha ? 'checked' : ''} /> Cadeirinha Infantil (+R$ 20/dia)</label>
            </div>
          </div>
          <div class="form-group full">
            <label>Observações</label>
            <textarea id="arf-obs" rows="2" class="form-control" placeholder="Observações da reserva...">${res ? U.escapeHtml(res.observacoes || '') : ''}</textarea>
          </div>
        </form>
        <div class="summary-box" id="arf-summary"></div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline" id="arf-cancel">Fechar</button>
        <button type="submit" form="adm-res-form" class="btn btn-primary">${res ? 'Salvar Alterações' : 'Registrar Reserva'}</button>
      `
    });

    function recalc() {
      const v = S.getVehicle(document.getElementById('arf-vehicle').value);
      const start = document.getElementById('arf-start').value;
      const end = document.getElementById('arf-end').value;
      const days = U.calcDays(start, end);
      const extrasPerDay =
        (document.getElementById('arf-seguro').checked ? 35 : 0) +
        (document.getElementById('arf-gps').checked ? 18 : 0) +
        (document.getElementById('arf-cadeira').checked ? 20 : 0);
      const total = days * ((v ? v.diaria : 120) + extrasPerDay);
      document.getElementById('arf-summary').innerHTML = `
        <div class="summary-row"><span>Período</span><span>${days} diária(s)</span></div>
        <div class="summary-row"><span>Opcionais</span><span>${U.formatBRL(days * extrasPerDay)}</span></div>
        <div class="summary-row total"><span>Valor Estimado</span><span>${U.formatBRL(total)}</span></div>
      `;
    }
    ['arf-vehicle', 'arf-start', 'arf-end', 'arf-seguro', 'arf-gps', 'arf-cadeira'].forEach((id) => document.getElementById(id).addEventListener('change', recalc));
    recalc();

    document.getElementById('arf-cancel').onclick = close;
    document.getElementById('adm-res-form').onsubmit = (e) => {
      e.preventDefault();
      const start = document.getElementById('arf-start').value;
      const end = document.getElementById('arf-end').value;
      if (new Date(end) <= new Date(start)) {
        U.showToast('A devolução deve ser posterior à retirada.', 'error');
        return;
      }
      const vehicleId = document.getElementById('arf-vehicle').value;
      const v = S.getVehicle(vehicleId);
      const days = U.calcDays(start, end);
      const extras = {
        seguro: document.getElementById('arf-seguro').checked,
        gps: document.getElementById('arf-gps').checked,
        cadeirinha: document.getElementById('arf-cadeira').checked
      };
      const extrasPerDay = (extras.seguro ? 35 : 0) + (extras.gps ? 18 : 0) + (extras.cadeirinha ? 20 : 0);
      const payload = {
        clientId: document.getElementById('arf-client').value,
        vehicleId,
        retiradaDataHora: start,
        devolucaoDataHora: end,
        localRetirada: document.getElementById('arf-agency').value,
        status: document.getElementById('arf-status').value,
        extras,
        valorEstimado: days * ((v ? v.diaria : 120) + extrasPerDay),
        observacoes: document.getElementById('arf-obs').value.trim()
      };

      try {
        if (res) {
          S.updateReservation(res.id, payload);
          U.showToast(`Reserva ${res.id} atualizada!`);
        } else {
          const created = S.createReservation(payload);
          U.showToast(`Reserva ${created.id} criada!`);
        }
      } catch (error) {
        U.showToast(error.message, 'error');
        return;
      }
      close();
      triggerChange();
    };
  }

  // 3. Reservation Detail Modal
  function openReservationDetailModal(reservationId) {
    const res = S.getReservation(reservationId);
    if (!res) return;
    const client = S.getClient(res.clientId);
    const vehicle = S.getVehicle(res.vehicleId);
    const status = S.getReservationStatus(res);

    renderModal({
      title: `Detalhes da Reserva ${res.id}`,
      bodyHtml: `
        <div class="contract-grid">
          <div><strong>Código:</strong> ${U.escapeHtml(res.id)}</div>
          <div><strong>Status:</strong> ${U.escapeHtml(status)}</div>
          <div><strong>Cliente:</strong> ${client ? U.escapeHtml(client.nome) : '--'}</div>
          <div><strong>CPF / CNH:</strong> ${client ? `${U.escapeHtml(client.cpf)} / ${U.escapeHtml(client.cnh)}` : '--'}</div>
          <div><strong>Veículo:</strong> ${vehicle ? `${U.escapeHtml(vehicle.marca)} ${U.escapeHtml(vehicle.modelo)}` : '--'}</div>
          <div><strong>Placa:</strong> ${vehicle ? U.escapeHtml(vehicle.placa) : '--'}</div>
          <div><strong>Retirada:</strong> ${U.formatDateTimeInline(res.retiradaDataHora)}</div>
          <div><strong>Devolução:</strong> ${U.formatDateTimeInline(res.devolucaoDataHora)}</div>
          <div><strong>Agência:</strong> ${U.escapeHtml(res.localRetirada)}</div>
          <div><strong>Valor Estimado:</strong> ${U.formatBRL(res.valorEstimado)}</div>
          <div><strong>Pagamento:</strong> ${res.pagamentoStatus === 'Pago'
            ? `Pago${res.metodoPagamento ? ` via ${U.escapeHtml(res.metodoPagamento)}` : ''}`
            : 'Na retirada'}</div>
          ${res.pagamentoEm ? `<div><strong>Pago em:</strong> ${U.formatDateTimeInline(res.pagamentoEm)}</div>` : ''}
          ${res.status === 'Cancelada' ? `
            <div><strong>Penalidade pela política:</strong> ${U.formatBRL(res.valorPenalidadeCancelamento || 0)}</div>
            <div><strong>Reembolso sobre valores pagos:</strong> ${U.formatBRL(res.valorReembolso || 0)}</div>
          ` : ''}
        </div>
        ${res.observacoes ? `<p style="font-size:0.88rem;color:#475569;"><strong>Observações:</strong> ${U.escapeHtml(res.observacoes)}</p>` : ''}
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline" id="rd-close">Fechar</button>
        ${(res.status === 'Confirmada' || res.status === 'Pendente') ? `
          <button type="button" class="btn btn-navy" id="rd-pickup">Registrar Retirada (Iniciar Locação)</button>
        ` : ''}
      `
    });
    document.getElementById('rd-close').onclick = close;
    const pickupBtn = document.getElementById('rd-pickup');
    if (pickupBtn) {
      pickupBtn.onclick = () => {
        openPickupModal(res.id);
      };
    }
  }

  // 4. Register Pickup (Registrar Retirada / Nova Locação)
  function openPickupModal(preselectedResId = null) {
    const state = S.getState();
    const openReservations = state.reservations.filter((r) => r.status === 'Confirmada' || r.status === 'Pendente');
    const selectedRes = preselectedResId ? S.getReservation(preselectedResId) : null;

    renderModal({
      title: 'Registrar Retirada de Veículo',
      bodyHtml: `
        <form id="pickup-form" class="form-grid">
          <div class="form-group full">
            <label>Vincular a uma Reserva Existente (Opcional)</label>
            <select id="pk-res" class="form-control">
              <option value="">— Locação Direta (Balcão sem reserva prévia) —</option>
              ${openReservations.map((r) => {
                const c = S.getClient(r.clientId);
                const v = S.getVehicle(r.vehicleId);
                return `<option value="${r.id}" ${selectedRes && selectedRes.id === r.id ? 'selected' : ''}>
                  ${r.id} • ${c ? U.escapeHtml(c.nome) : ''} — ${v ? U.escapeHtml(v.marca + ' ' + v.modelo) : ''}
                </option>`;
              }).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Cliente</label>
            <select id="pk-client" class="form-control" required>
              ${state.clients.filter((c) => c.status === 'Ativo').map((c) => `
                <option value="${c.id}" ${selectedRes && selectedRes.clientId === c.id ? 'selected' : ''}>
                  ${U.escapeHtml(c.nome)}
                </option>
              `).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Veículo</label>
            <select id="pk-vehicle" class="form-control" required>
              ${state.vehicles.filter((v) => v.status !== 'Em manutenção').map((v) => `
                <option value="${v.id}" ${selectedRes && selectedRes.vehicleId === v.id ? 'selected' : ''}>
                  ${U.escapeHtml(v.marca)} ${U.escapeHtml(v.modelo)} (${U.escapeHtml(v.placa)}) — ${U.escapeHtml(v.status)}
                </option>
              `).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Data e Hora da Retirada</label>
            <input id="pk-start" type="datetime-local" class="form-control" value="${selectedRes ? U.toLocalInputDateTime(selectedRes.retiradaDataHora) : `${S.todayIsoDate(0)}T10:00`}" required />
          </div>
          <div class="form-group">
            <label>Data e Hora da Devolução Prevista</label>
            <input id="pk-end" type="datetime-local" class="form-control" value="${selectedRes ? U.toLocalInputDateTime(selectedRes.devolucaoDataHora) : `${S.todayIsoDate(3)}T18:00`}" required />
          </div>
          <div class="form-group">
            <label>Km Inicial (Odômetro)</label>
            <input id="pk-km" type="number" min="0" class="form-control" required />
          </div>
          <div class="form-group">
            <label>Pagamento Inicial</label>
            <select id="pk-pay" class="form-control">
              <option value="Pendente" ${!selectedRes || selectedRes.pagamentoStatus !== 'Pago' ? 'selected' : ''}>Pendente (Pagar na devolução)</option>
              <option value="Pago">Pago na Retirada</option>
            </select>
          </div>
          <div class="form-group full">
            <label>Checklist inicial</label>
            <div style="display:flex;gap:18px;flex-wrap:wrap;font-size:0.86rem;padding-top:4px;">
              <label style="display:flex;align-items:center;gap:6px;font-weight:500;">
                <input type="radio" name="pk-checklist" value="Feito !" required /> Feito !
              </label>
              <label style="display:flex;align-items:center;gap:6px;font-weight:500;">
                <input type="radio" name="pk-checklist" value="Não feito" required /> Não feito
              </label>
            </div>
          </div>
        </form>
        <div class="summary-box" id="pk-summary"></div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline" id="pk-cancel">Cancelar</button>
        <button type="submit" form="pickup-form" class="btn btn-navy">Confirmar Retirada</button>
      `
    });

    function syncPaymentStatus(reservation) {
      const paymentSelect = document.getElementById('pk-pay');
      const paidBeforePickup = reservation && reservation.pagamentoStatus === 'Pago';
      paymentSelect.value = paidBeforePickup ? 'Pago' : 'Pendente';
      paymentSelect.disabled = Boolean(paidBeforePickup);
      paymentSelect.querySelector('option[value="Pago"]').textContent = paidBeforePickup
        ? 'Pago antecipadamente na reserva'
        : 'Pago na retirada';
    }

    function syncFromVehicle() {
      const v = S.getVehicle(document.getElementById('pk-vehicle').value);
      if (v) document.getElementById('pk-km').value = v.quilometragem;
      recalc();
    }

    function recalc() {
      const v = S.getVehicle(document.getElementById('pk-vehicle').value);
      const start = document.getElementById('pk-start').value;
      const end = document.getElementById('pk-end').value;
      const days = U.calcDays(start, end);
      const reservation = S.getReservation(document.getElementById('pk-res').value);
      const extras = reservation ? reservation.extras || {} : {};
      const extrasPerDay = (extras.seguro ? 35 : 0) + (extras.gps ? 18 : 0) + (extras.cadeirinha ? 20 : 0);
      const dailyRate = v ? v.diaria : 120;
      const total = days * (dailyRate + extrasPerDay);
      document.getElementById('pk-summary').innerHTML = `
        <div class="summary-row"><span>Diárias</span><span>${days}x ${U.formatBRL(dailyRate)}</span></div>
        <div class="summary-row"><span>Opcionais (${days} dias)</span><span>${U.formatBRL(days * extrasPerDay)}</span></div>
        <div class="summary-row total"><span>Valor do Contrato</span><span>${U.formatBRL(total)}</span></div>
      `;
    }

    document.getElementById('pk-res').addEventListener('change', (e) => {
      const r = S.getReservation(e.target.value);
      syncPaymentStatus(r);
      if (r) {
        document.getElementById('pk-client').value = r.clientId;
        document.getElementById('pk-vehicle').value = r.vehicleId;
        document.getElementById('pk-start').value = U.toLocalInputDateTime(r.retiradaDataHora);
        document.getElementById('pk-end').value = U.toLocalInputDateTime(r.devolucaoDataHora);
        syncFromVehicle();
      }
    });
    syncPaymentStatus(selectedRes);
    document.getElementById('pk-vehicle').addEventListener('change', syncFromVehicle);
    document.getElementById('pk-start').addEventListener('change', recalc);
    document.getElementById('pk-end').addEventListener('change', recalc);
    syncFromVehicle();

    document.getElementById('pk-cancel').onclick = close;
    document.getElementById('pickup-form').onsubmit = (e) => {
      e.preventDefault();
      try {
        const created = S.registerPickup({
          reservationId: document.getElementById('pk-res').value || null,
          clientId: document.getElementById('pk-client').value,
          vehicleId: document.getElementById('pk-vehicle').value,
          retiradaDataHora: document.getElementById('pk-start').value,
          devolucaoPrevistaDataHora: document.getElementById('pk-end').value,
          kmInicial: document.getElementById('pk-km').value,
          pagamentoStatus: document.getElementById('pk-pay').value,
          checklistInicial: document.querySelector('input[name="pk-checklist"]:checked').value
        });
        close();
        U.showToast(`Retirada registrada! Contrato ${created.id} ativo.`);
        triggerChange();
      } catch (error) {
        U.showToast(error.message, 'error');
      }
    };
  }

  // 5. Register Return (Registrar Devolução)
  function openReturnModal(preselectedRentalId = null) {
    const state = S.getState();
    const activeRentals = state.rentals.filter((l) => l.status === 'Ativa' || l.status === 'Atrasada');
    if (activeRentals.length === 0) {
      U.showToast('Não há locações ativas aguardando devolução.', 'info');
      return;
    }
    const initial = (preselectedRentalId && activeRentals.find((l) => l.id === preselectedRentalId)) || activeRentals[0];
    const now = new Date();
    const currentLocalTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

    renderModal({
      title: 'Registrar Devolução de Veículo',
      bodyHtml: `
        <form id="return-form" class="form-grid">
          <div class="form-group full">
            <label>Locação / Contrato</label>
            <select id="ret-rental" class="form-control" required>
              ${activeRentals.map((l) => {
                const c = S.getClient(l.clientId);
                const v = S.getVehicle(l.vehicleId);
                return `<option value="${l.id}" ${l.id === initial.id ? 'selected' : ''}>
                  ${l.id} • ${c ? U.escapeHtml(c.nome) : ''} — ${v ? U.escapeHtml(v.marca + ' ' + v.modelo + ' (' + v.placa + ')') : ''}
                </option>`;
              }).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Data e Hora da Devolução</label>
            <input id="ret-date" type="datetime-local" class="form-control" value="${currentLocalTime}" required />
          </div>
          <div class="form-group">
            <label>Km Final (Odômetro)</label>
            <input id="ret-km" type="number" min="0" class="form-control" required />
          </div>
          <div class="form-group">
            <label>Multa por atraso calculada (1 diária + 10%)</label>
            <input id="ret-late-fee" type="text" class="form-control" readonly />
          </div>
          <div class="form-group">
            <label>Forma de Pagamento</label>
            <select id="ret-method" class="form-control">
              <option value="PIX">PIX</option>
              <option value="Cartão de Crédito">Cartão de Crédito</option>
              <option value="Cartão de Débito">Cartão de Débito</option>
              <option value="Dinheiro">Dinheiro</option>
            </select>
          </div>
          <div class="form-group full">
            <div style="display:flex;gap:18px;flex-wrap:wrap;font-size:0.86rem;padding-top:4px;">
              <label style="display:flex;align-items:center;gap:6px;font-weight:500;">
                <input type="checkbox" id="ret-paid" checked /> Quitar pagamento na devolução
              </label>
              <label style="display:flex;align-items:center;gap:6px;font-weight:500;">
                <input type="checkbox" id="ret-maint" /> Enviar veículo para manutenção
              </label>
            </div>
          </div>
          <div class="form-group full">
            <label>Checklist final</label>
            <div style="display:flex;gap:18px;flex-wrap:wrap;font-size:0.86rem;padding-top:4px;">
              <label style="display:flex;align-items:center;gap:6px;font-weight:500;">
                <input type="radio" name="ret-checklist" value="Tudo ok !" required /> Tudo ok !
              </label>
              <label style="display:flex;align-items:center;gap:6px;font-weight:500;">
                <input type="radio" name="ret-checklist" value="Houve avarias !" required /> Houve avarias !
              </label>
            </div>
          </div>
        </form>
        <div class="summary-box" id="ret-summary"></div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline" id="ret-cancel">Cancelar</button>
        <button type="submit" form="return-form" class="btn btn-success">Finalizar Devolução</button>
      `
    });

    function updateFields() {
      const l = S.getRental(document.getElementById('ret-rental').value);
      if (!l) return;
      const kmInput = document.getElementById('ret-km');
      kmInput.min = l.kmInicial;
      kmInput.value = l.kmInicial;
      document.getElementById('ret-method').value = l.metodoPagamento || 'PIX';
      updateSummary();
    }

    function updateSummary() {
      const l = S.getRental(document.getElementById('ret-rental').value);
      if (!l) return;
      let charges = { lateFee: 0, additionalDailyCharge: 0, surcharge10Percent: 0 };
      try {
        charges = S.getReturnCharges(l.id, document.getElementById('ret-date').value);
      } catch (error) {
        document.getElementById('ret-late-fee').value = U.formatBRL(0);
      }
      const lateFee = charges.lateFee;
      const kmFin = Number(document.getElementById('ret-km').value) || l.kmInicial;
      const driven = Math.max(0, kmFin - l.kmInicial);
      document.getElementById('ret-late-fee').value = U.formatBRL(lateFee);
      const total = (l.valorDiarias || 0) + (l.valorExtras || 0) + lateFee;
      document.getElementById('ret-summary').innerHTML = `
        <div class="summary-row"><span>Km Inicial / Percorrido</span><span>${U.formatKm(l.kmInicial)} km (+${U.formatKm(driven)} km)</span></div>
        <div class="summary-row"><span>Contrato</span><span>${U.formatBRL(l.valorTotal)}</span></div>
        <div class="summary-row"><span>Diária adicional</span><span>${U.formatBRL(charges.additionalDailyCharge)}</span></div>
        <div class="summary-row"><span>Taxa de 10%</span><span>${U.formatBRL(charges.surcharge10Percent)}</span></div>
        <div class="summary-row"><strong>Multa por atraso</strong><strong>${U.formatBRL(lateFee)}</strong></div>
        <div class="summary-row total"><span>Total Final</span><span>${U.formatBRL(total)}</span></div>
      `;
    }

    document.getElementById('ret-rental').addEventListener('change', updateFields);
    document.getElementById('ret-km').addEventListener('input', updateSummary);
    document.getElementById('ret-date').addEventListener('input', updateSummary);
    updateFields();

    document.getElementById('ret-cancel').onclick = close;
    document.getElementById('return-form').onsubmit = (e) => {
      e.preventDefault();
      const l = S.getRental(document.getElementById('ret-rental').value);
      const kmFin = Number(document.getElementById('ret-km').value);
      if (kmFin < l.kmInicial) {
        U.showToast(`Km Final não pode ser menor que o Km Inicial (${l.kmInicial}).`, 'error');
        return;
      }
      try {
        S.registerReturn(l.id, {
          devolucaoRealDataHora: document.getElementById('ret-date').value,
          kmFinal: kmFin,
          marcarPago: document.getElementById('ret-paid').checked,
          enviarManutencao: document.getElementById('ret-maint').checked,
          metodoPagamento: document.getElementById('ret-method').value,
          checklistFinal: document.querySelector('input[name="ret-checklist"]:checked').value
        });
        close();
        U.showToast(`Devolução do contrato ${l.id} concluída!`);
        triggerChange();
      } catch (error) {
        U.showToast(error.message, 'error');
      }
    };
  }

  // 6. Contract Viewer / Emitter
  function openContractModal(preselectedRentalId = null) {
    const state = S.getState();
    const rentals = state.rentals;
    if (rentals.length === 0) {
      U.showToast('Nenhum contrato de locação registrado ainda.', 'info');
      return;
    }
    const initial = (preselectedRentalId && S.getRental(preselectedRentalId)) || rentals[0];

    renderModal({
      title: 'Emitir Contrato de Locação',
      large: true,
      bodyHtml: `
        <div class="form-group no-print" style="margin-bottom:16px;">
          <label>Selecionar Contrato</label>
          <select id="ct-select" class="form-control">
            ${rentals.map((l) => {
              const c = S.getClient(l.clientId);
              const v = S.getVehicle(l.vehicleId);
              const status = S.getRentalStatus(l);
              return `<option value="${l.id}" ${l.id === initial.id ? 'selected' : ''}>
                ${l.id} — ${c ? U.escapeHtml(c.nome) : ''} (${v ? U.escapeHtml(v.marca + ' ' + v.modelo) : ''}) [${status}]
              </option>`;
            }).join('')}
          </select>
        </div>
        <div id="ct-sheet-container"></div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline" id="ct-close">Fechar</button>
        <button type="button" class="btn btn-primary" id="ct-print">Imprimir / Salvar PDF</button>
      `
    });

    function renderSheet(rentalId) {
      const l = S.getRental(rentalId);
      const c = l ? S.getClient(l.clientId) : null;
      const v = l ? S.getVehicle(l.vehicleId) : null;
      if (!l) return;
      const lateFee = U.getLateFeeBreakdown(l);
      const status = S.getRentalStatus(l);

      document.getElementById('ct-sheet-container').innerHTML = `
        <div class="contract-sheet">
          <div class="contract-sheet-head">
            <div>
              <div style="font-size:1.35rem;font-weight:800;color:#183a66;">MoviCore Locadora de Veículos</div>
              <div style="font-size:0.8rem;color:#5a6778;">CNPJ 12.345.678/0001-90 • Goiânia - GO</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:1.05rem;font-weight:700;color:#183a66;">CONTRATO ${U.escapeHtml(l.id)}</div>
              <div style="font-size:0.8rem;color:#5a6778;">Status: <strong>${U.escapeHtml(status)}</strong></div>
            </div>
          </div>
          <div class="contract-grid">
            <div><strong>Locatário:</strong> ${c ? U.escapeHtml(c.nome) : '--'}</div>
            <div><strong>CPF:</strong> ${c ? U.escapeHtml(c.cpf) : '--'}</div>
            <div><strong>CNH / Cat.:</strong> ${c ? `${U.escapeHtml(c.cnh)} (${U.escapeHtml(c.categoriaCnh)})` : '--'}</div>
            <div><strong>Telefone:</strong> ${c ? U.escapeHtml(c.telefone) : '--'}</div>
            <div><strong>Veículo:</strong> ${v ? `${U.escapeHtml(v.marca)} ${U.escapeHtml(v.modelo)} (${v.ano})` : '--'}</div>
            <div><strong>Placa / VIN:</strong> ${v ? `${U.escapeHtml(v.placa)} / ${U.escapeHtml(v.vin)}` : '--'}</div>
            <div><strong>Retirada:</strong> ${l.retiradaDataHora ? U.formatDateTimeInline(l.retiradaDataHora) : U.formatDateBR(l.retiradaData)}</div>
            <div><strong>Devolução Prevista:</strong> ${l.devolucaoPrevistaDataHora ? U.formatDateTimeInline(l.devolucaoPrevistaDataHora) : U.formatDateBR(l.devolucaoPrevista)}</div>
            <div><strong>Km Inicial:</strong> ${U.formatKm(l.kmInicial)} km</div>
            <div><strong>Km Final:</strong> ${l.kmFinal !== null ? U.formatKm(l.kmFinal) + ' km' : 'Em aberto'}</div>
            <div><strong>Checklist inicial:</strong> ${U.escapeHtml(l.checklistInicial || l.condicaoInicial || '--')}</div>
            <div><strong>Checklist final:</strong> ${U.escapeHtml(l.checklistFinal || l.condicaoFinal || '--')}</div>
          </div>
          <p style="font-size:0.82rem;color:#334155;margin:12px 0;">
            Pelo presente instrumento particular de locação de veículo automotor, a <strong>MoviCore</strong> entrega ao <strong>LOCATÁRIO</strong> o veículo descrito acima em perfeitas condições de uso, segurança e conservação, comprometendo-se o locatário a devolvê-lo na data estipulada e nas mesmas condições.
          </p>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;background:#eef4fb;border-radius:8px;margin-top:14px;">
            <div>
              <strong>Pagamento:</strong> ${U.escapeHtml(l.pagamentoStatus)} (${U.escapeHtml(l.metodoPagamento || 'A definir')})
              ${lateFee ? `<div style="font-size:0.8rem;margin-top:4px;">Multa por atraso: 1 diária (${U.formatBRL(lateFee.dailyCharge)}) + 10% (${U.formatBRL(lateFee.percentageCharge)}) = ${U.formatBRL(lateFee.total)}</div>` : ''}
            </div>
            <div style="font-size:1.15rem;font-weight:800;color:#183a66;">
              Total: ${U.formatBRL(l.valorTotal)}
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:32px;margin-top:34px;text-align:center;font-size:0.8rem;color:#475569;">
            <div style="border-top:1px solid #94a3b8;padding-top:6px;">MoviCore Administração</div>
            <div style="border-top:1px solid #94a3b8;padding-top:6px;">${c ? U.escapeHtml(c.nome) : 'Locatário'}</div>
          </div>
        </div>
      `;
    }

    document.getElementById('ct-select').addEventListener('change', (e) => renderSheet(e.target.value));
    renderSheet(initial.id);

    document.getElementById('ct-close').onclick = close;
    document.getElementById('ct-print').onclick = () => window.print();
  }

  // 7. Payment Modal
  function openPaymentModal(rentalId) {
    const l = S.getRental(rentalId);
    if (!l) return;
    const c = S.getClient(l.clientId);
    const v = S.getVehicle(l.vehicleId);
    const lateFee = U.getLateFeeBreakdown(l);

    renderModal({
      title: `Pagamento — ${l.id}`,
      bodyHtml: `
        <div class="summary-box" style="margin-top:0;margin-bottom:16px;">
          <div class="summary-row"><span>Cliente</span><span>${c ? U.escapeHtml(c.nome) : '--'}</span></div>
          <div class="summary-row"><span>Veículo</span><span>${v ? U.escapeHtml(v.marca + ' ' + v.modelo + ' (' + v.placa + ')') : '--'}</span></div>
          <div class="summary-row"><span>Status Atual</span><strong>${U.escapeHtml(l.pagamentoStatus)}</strong></div>
          ${lateFee ? `<div class="summary-row"><span>Multa por atraso (1 diária + 10%)</span><span>${U.formatBRL(lateFee.dailyCharge)} + ${U.formatBRL(lateFee.percentageCharge)} = ${U.formatBRL(lateFee.total)}</span></div>` : ''}
          <div class="summary-row total"><span>Valor Total</span><span>${U.formatBRL(l.valorTotal)}</span></div>
        </div>
        <form id="pay-form" class="form-grid">
          <div class="form-group full">
            <label>Forma de Pagamento</label>
            <select id="pay-method" class="form-control">
              ${S.PAYMENT_METHODS.map((m) => `
                <option value="${m}" ${l.metodoPagamento === m ? 'selected' : ''}>${m}</option>
              `).join('')}
            </select>
          </div>
        </form>
        ${l.pagamentoStatus === 'Pago' ? `
          <section class="contract-sheet" aria-label="Comprovante de pagamento">
            <h3>Comprovante de Pagamento</h3>
            <div class="contract-grid">
              <div><strong>Contrato:</strong> ${U.escapeHtml(l.id)}</div>
              <div><strong>Cliente:</strong> ${c ? U.escapeHtml(c.nome) : '--'}</div>
              <div><strong>Veículo:</strong> ${v ? U.escapeHtml(v.marca + ' ' + v.modelo + ' (' + v.placa + ')') : '--'}</div>
              <div><strong>Forma de pagamento:</strong> ${U.escapeHtml(l.metodoPagamento || '--')}</div>
              <div><strong>Data do pagamento:</strong> ${l.pagamentoEm ? U.formatDateTimeInline(l.pagamentoEm) : '--'}</div>
              <div><strong>Valor pago:</strong> ${U.formatBRL(l.valorTotal)}</div>
            </div>
          </section>
        ` : ''}
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline" id="pay-cancel">Fechar</button>
        ${l.pagamentoStatus === 'Pago' ? '<button type="button" class="btn btn-navy" id="pay-print">Imprimir Comprovante</button>' : ''}
        <button type="submit" form="pay-form" class="btn btn-success">${l.pagamentoStatus === 'Pago' ? 'Atualizar Pagamento' : 'Confirmar Pagamento'}</button>
      `
    });

    document.getElementById('pay-cancel').onclick = close;
    const printReceipt = document.getElementById('pay-print');
    if (printReceipt) printReceipt.onclick = () => window.print();
    document.getElementById('pay-form').onsubmit = (e) => {
      e.preventDefault();
      S.registerPayment(l.id, document.getElementById('pay-method').value);
      close();
      U.showToast(`Pagamento do contrato ${l.id} confirmado!`);
      triggerChange();
      openPaymentModal(l.id);
    };
  }

  // 8. Vehicle Create / Edit Modal
  function openVehicleFormModal(vehicleId = null) {
    const v = vehicleId ? S.getVehicle(vehicleId) : null;
    const presetPhotos = [
      { label: 'VW Polo (Branco)', url: 'assets/cars/polo.jpg' },
      { label: 'Chevrolet Cruze (Azul)', url: 'assets/cars/cruze.jpg' },
      { label: 'Jeep Compass (Laranja)', url: 'assets/cars/compass.jpg' },
      { label: 'Chevrolet Tracker (Prata)', url: 'assets/cars/tracker.jpg' },
      { label: 'Toyota RAV4 (Cinza)', url: 'assets/cars/rav4.jpg' },
      { label: 'Nissan Kicks (Prata)', url: 'assets/cars/kicks.jpg' },
      { label: 'Toyota Corolla (Foto real)', url: 'assets/cars/corolla.png' },
      { label: 'Fiat Argo', url: 'assets/cars/argo.png' },
      { label: 'Hyundai HB20 (Azul)', url: 'assets/cars/hb20.svg' }
    ];

    renderModal({
      title: v ? `Editar Veículo — ${v.marca} ${v.modelo}` : 'Cadastrar Novo Veículo',
      bodyHtml: `
        <form id="veh-form" class="form-grid">
          <div class="form-group">
            <label>Marca</label>
            <input id="vf-marca" class="form-control" value="${v ? U.escapeHtml(v.marca) : ''}" placeholder="Ex: Volkswagen" required />
          </div>
          <div class="form-group">
            <label>Modelo</label>
            <input id="vf-modelo" class="form-control" value="${v ? U.escapeHtml(v.modelo) : ''}" placeholder="Ex: Polo" required />
          </div>
          <div class="form-group">
            <label>Ano</label>
            <input id="vf-ano" type="number" min="2015" max="2030" class="form-control" value="${v ? v.ano : 2025}" required />
          </div>
          <div class="form-group">
            <label>Placa Mercosul</label>
            <input id="vf-placa" class="form-control" value="${v ? U.escapeHtml(v.placa) : ''}" placeholder="ABC1D23" pattern="${v ? '' : '[A-Za-z]{3}[0-9][A-Za-z][0-9]{2}'}" title="Use o formato Mercosul, por exemplo ABC1D23." required />
          </div>
          <div class="form-group full">
            <label>VIN / Chassi</label>
            <input id="vf-vin" class="form-control" value="${v ? U.escapeHtml(v.vin) : ''}" placeholder="Número de identificação do veículo" required />
          </div>
          <div class="form-group">
            <label>Categoria</label>
            <select id="vf-cat" class="form-control">
              ${['Econômico', 'Sedan', 'SUV'].map((c) => `<option value="${c}" ${v && v.categoria === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Combustível</label>
            <select id="vf-fuel" class="form-control">
              ${['Flex', 'Gasolina', 'Híbrido', 'Elétrico', 'Diesel'].map((f) => `<option value="${f}" ${v && v.combustivel === f ? 'selected' : ''}>${f}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Quilometragem (km)</label>
            <input id="vf-km" type="number" min="0" class="form-control" value="${v ? v.quilometragem : 0}" required />
          </div>
          <div class="form-group">
            <label>Valor da Diária (R$)</label>
            <input id="vf-diaria" type="number" min="50" class="form-control" value="${v ? v.diaria : 120}" required />
          </div>
          <div class="form-group">
            <label>Status</label>
            <select id="vf-status" class="form-control">
              ${v
                ? ['Disponível', 'Reservado', 'Alugado', 'Em manutenção'].map((s) => `<option value="${s}" ${v.status === s ? 'selected' : ''}>${s}</option>`).join('')
                : '<option value="Disponível" selected>Disponível</option>'}
            </select>
          </div>
          <div class="form-group">
            <label>Agência</label>
            <select id="vf-agency" class="form-control">
              ${S.AGENCIES.map((ag) => `<option value="${U.escapeHtml(ag)}" ${v && v.agencia === ag ? 'selected' : ''}>${U.escapeHtml(ag)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group full">
            <label for="vf-foto">Selecionar foto do Veículo</label>
            <select id="vf-foto" class="form-control">
              ${presetPhotos.map((p) => `<option value="${p.url}" ${v && v.foto === p.url ? 'selected' : ''}>${p.label}</option>`).join('')}
              ${v && !presetPhotos.some((p) => p.url === v.foto) ? `<option value="${U.escapeHtml(v.foto)}" selected>Foto Personalizada Atual</option>` : ''}
            </select>
            <label for="vf-foto-upload" class="form-hint">Ou envie uma foto do seu dispositivo</label>
            <input id="vf-foto-upload" type="file" class="form-control file-upload-control" accept="image/jpeg,image/png,image/webp" />
            <small class="form-hint">JPG, PNG ou WEBP; tamanho máximo de 5 MB.</small>
          </div>
        </form>
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline" id="vf-cancel">Cancelar</button>
        <button type="submit" form="veh-form" id="vf-save" class="btn btn-primary">${v ? 'Salvar Veículo' : 'Cadastrar Veículo'}</button>
      `
    });

    document.getElementById('vf-cancel').onclick = close;
    let uploadedPhoto = null;
    let photoReadPending = false;
    const photoSelect = document.getElementById('vf-foto');
    const photoInput = document.getElementById('vf-foto-upload');
    const saveButton = document.getElementById('vf-save');
    photoSelect.onchange = () => {
      uploadedPhoto = null;
      photoInput.value = '';
    };
    photoInput.onchange = () => {
      uploadedPhoto = null;
      const file = photoInput.files[0];
      if (!file) return;
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        photoInput.value = '';
        U.showToast('Selecione uma imagem JPG, PNG ou WEBP.', 'error');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        photoInput.value = '';
        U.showToast('A imagem deve ter no máximo 5 MB.', 'error');
        return;
      }

      photoReadPending = true;
      saveButton.disabled = true;
      photoSelect.disabled = true;
      const reader = new FileReader();
      reader.onerror = () => {
        photoReadPending = false;
        saveButton.disabled = false;
        photoSelect.disabled = false;
        U.showToast('Não foi possível carregar a imagem selecionada.', 'error');
      };
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => {
          photoReadPending = false;
          saveButton.disabled = false;
          photoSelect.disabled = false;
          U.showToast('O arquivo selecionado não contém uma imagem válida.', 'error');
        };
        image.onload = () => {
          try {
            const maxDimension = 1280;
            const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(image.width * scale);
            canvas.height = Math.round(image.height * scale);
            canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
            uploadedPhoto = canvas.toDataURL('image/jpeg', 0.82);
          } catch (error) {
            U.showToast('Não foi possível processar a imagem selecionada.', 'error');
          } finally {
            photoReadPending = false;
            saveButton.disabled = false;
            photoSelect.disabled = false;
          }
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    };

    document.getElementById('veh-form').onsubmit = (e) => {
      e.preventDefault();
      if (photoReadPending) {
        U.showToast('Aguarde o carregamento da imagem antes de salvar.', 'error');
        return;
      }
      const payload = {
        marca: document.getElementById('vf-marca').value,
        modelo: document.getElementById('vf-modelo').value,
        ano: Number(document.getElementById('vf-ano').value),
        placa: document.getElementById('vf-placa').value.toUpperCase(),
        vin: document.getElementById('vf-vin').value,
        categoria: document.getElementById('vf-cat').value,
        combustivel: document.getElementById('vf-fuel').value,
        quilometragem: Number(document.getElementById('vf-km').value),
        diaria: Number(document.getElementById('vf-diaria').value),
        status: document.getElementById('vf-status').value,
        agencia: document.getElementById('vf-agency').value,
        foto: uploadedPhoto || document.getElementById('vf-foto').value
      };
      try {
        if (v) {
          S.updateVehicle(v.id, payload);
          U.showToast(`Veículo ${payload.marca} ${payload.modelo} atualizado!`);
        } else {
          S.addVehicle(payload);
          U.showToast(`Veículo ${payload.marca} ${payload.modelo} cadastrado na frota!`);
        }
      } catch (error) {
        U.showToast(error.message, 'error');
        return;
      }
      close();
      triggerChange();
    };
  }

  // 9. Maintenance Modal
  function openMaintenanceModal(vehicleId) {
    const v = S.getVehicle(vehicleId);
    if (!v) return;
    const logs = v.manutencoes || [];

    renderModal({
      title: `Manutenção — ${v.marca} ${v.modelo} (${v.placa})`,
      bodyHtml: `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;padding:12px;background:#f8fafc;border-radius:10px;border:1px solid #e2e8f0;">
          <div>
            <strong>Status Atual:</strong> ${U.escapeHtml(v.status)}
            <div style="font-size:0.8rem;color:#64748b;">Odômetro: ${U.formatKm(v.quilometragem)} km</div>
          </div>
          ${v.status === 'Em manutenção' ? `<button type="button" class="btn btn-success btn-sm" id="mnt-release">Liberar para Frota (Disponível)</button>` : ''}
        </div>
        <form id="mnt-form" class="form-grid" style="margin-bottom:18px;">
          <div class="form-group">
            <label>Data da Manutenção</label>
            <input id="mnt-data" type="date" class="form-control" value="${S.todayIsoDate(0)}" required />
          </div>
          <div class="form-group">
            <label>Tipo de Serviço</label>
            <input id="mnt-tipo" class="form-control" placeholder="Ex: Revisão / Troca de Pneus" required />
          </div>
          <div class="form-group">
            <label>Custo Estimado (R$)</label>
            <input id="mnt-custo" type="number" min="0" class="form-control" value="350" />
          </div>
          <div class="form-group full">
            <label>Observações Técnicas</label>
            <input id="mnt-obs" class="form-control" placeholder="Detalhes da manutenção..." />
          </div>
          <div class="form-group full">
            <button type="submit" class="btn btn-danger">Registrar Manutenção (Indisponibilizar Veículo)</button>
          </div>
        </form>
        <h4 style="margin:0 0 8px;font-size:0.9rem;color:#183a66;">Histórico de Manutenções</h4>
        ${logs.length === 0 ? '<p style="font-size:0.84rem;color:#64748b;">Nenhuma manutenção registrada.</p>' : `
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${logs.map((m) => `
              <div style="padding:10px 12px;border:1px solid #e2e8f0;border-radius:8px;font-size:0.84rem;">
                <div style="display:flex;justify-content:space-between;font-weight:600;">
                  <span>${U.escapeHtml(m.tipo)}</span>
                  <span>${U.formatBRL(m.custo)}</span>
                </div>
                <div style="font-size:0.78rem;color:#64748b;">${U.formatDateBR(m.data)} ${m.observacao ? '• ' + U.escapeHtml(m.observacao) : ''}</div>
              </div>
            `).join('')}
          </div>
        `}
      `,
      footerHtml: `<button type="button" class="btn btn-outline" id="mnt-close">Fechar</button>`
    });

    document.getElementById('mnt-close').onclick = close;
    const relBtn = document.getElementById('mnt-release');
    if (relBtn) {
      relBtn.onclick = () => {
        S.updateVehicle(v.id, { status: 'Disponível' });
        close();
        U.showToast(`${v.marca} ${v.modelo} liberado como Disponível!`);
        triggerChange();
      };
    }
    document.getElementById('mnt-form').onsubmit = (e) => {
      e.preventDefault();
      S.registerMaintenance(v.id, {
        data: document.getElementById('mnt-data').value,
        tipo: document.getElementById('mnt-tipo').value.trim(),
        custo: document.getElementById('mnt-custo').value,
        observacao: document.getElementById('mnt-obs').value.trim(),
        novoStatus: 'Em manutenção'
      });
      close();
      U.showToast(`Manutenção registrada para ${v.placa}.`);
      triggerChange();
    };
  }

  // 10. Client Form Modal
  function openClientFormModal(clientId = null) {
    const c = clientId ? S.getClient(clientId) : null;

    renderModal({
      title: c ? `Editar Cliente — ${c.nome}` : 'Cadastrar Novo Cliente',
      bodyHtml: `
        <form id="cli-form" class="form-grid">
          <div class="form-group full">
            <label>Nome Completo</label>
            <input id="cf-nome" class="form-control" value="${c ? U.escapeHtml(c.nome) : ''}" placeholder="Ex: Marcela Souza Ferreira" required />
          </div>
          <div class="form-group">
            <label>CPF</label>
            <input id="cf-cpf" class="form-control" value="${c ? U.escapeHtml(c.cpf) : ''}" placeholder="000.000.000-00" required />
          </div>
          <div class="form-group">
            <label>Telefone</label>
            <input id="cf-tel" class="form-control" value="${c ? U.escapeHtml(c.telefone) : ''}" placeholder="(62) 99999-9999" required />
          </div>
          <div class="form-group">
            <label>Data de Nascimento</label>
            <input id="cf-nascimento" type="date" class="form-control" value="${c ? U.toLocalInputDate(c.dataNascimento) : ''}" required />
          </div>
          <div class="form-group full">
            <label>Endereço</label>
            <input id="cf-endereco" class="form-control" value="${c ? U.escapeHtml(c.endereco || '') : ''}" placeholder="Rua, número, bairro, cidade e CEP" required />
          </div>
          <div class="form-group full">
            <label>E-mail</label>
            <input id="cf-email" type="email" class="form-control" value="${c ? U.escapeHtml(c.email) : ''}" placeholder="nome@email.com" required />
          </div>
          <div class="form-group">
            <label>Número da CNH</label>
            <input id="cf-cnh" class="form-control" value="${c ? U.escapeHtml(c.cnh) : ''}" placeholder="123456789" required />
          </div>
          <div class="form-group">
            <label>Categoria CNH</label>
            <select id="cf-cat" class="form-control">
              ${['B', 'AB', 'C', 'D', 'E'].map((cat) => `<option value="${cat}" ${c && c.categoriaCnh === cat ? 'selected' : ''}>${cat}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Vencimento CNH</label>
            <input id="cf-venc" type="date" class="form-control" value="${c ? U.toLocalInputDate(c.vencimentoCnh) : '2029-12-31'}" required />
          </div>
          <div class="form-group">
            <label>Status</label>
            <select id="cf-status" class="form-control">
              <option value="Ativo" ${!c || c.status === 'Ativo' ? 'selected' : ''}>Ativo</option>
              <option value="Inativo" ${c && c.status === 'Inativo' ? 'selected' : ''}>Inativo</option>
            </select>
          </div>
        </form>
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline" id="cf-cancel">Cancelar</button>
        <button type="submit" form="cli-form" class="btn btn-primary">${c ? 'Salvar Cliente' : 'Cadastrar Cliente'}</button>
      `
    });

    document.getElementById('cf-cancel').onclick = close;
    document.getElementById('cli-form').onsubmit = (e) => {
      e.preventDefault();
      const payload = {
        nome: document.getElementById('cf-nome').value,
        cpf: document.getElementById('cf-cpf').value,
        telefone: document.getElementById('cf-tel').value,
        email: document.getElementById('cf-email').value,
        dataNascimento: document.getElementById('cf-nascimento').value,
        endereco: document.getElementById('cf-endereco').value,
        cnh: document.getElementById('cf-cnh').value,
        categoriaCnh: document.getElementById('cf-cat').value,
        vencimentoCnh: document.getElementById('cf-venc').value,
        status: document.getElementById('cf-status').value
      };
      if (c) {
        S.updateClient(c.id, payload);
        U.showToast(`Cadastro de ${payload.nome} atualizado!`);
      } else {
        S.addClient(payload);
        U.showToast(`Cliente ${payload.nome} cadastrado!`);
      }
      close();
      triggerChange();
    };
  }

  // 11. Client Details & History Modal
  function openClientHistoryModal(clientId) {
    const c = S.getClient(clientId);
    if (!c) return;
    const state = S.getState();
    const resList = state.reservations.filter((r) => r.clientId === c.id);
    const rentList = state.rentals.filter((l) => l.clientId === c.id);

    renderModal({
      title: `Ficha e Histórico — ${c.nome}`,
      large: true,
      bodyHtml: `
        <div class="contract-grid">
          <div><strong>Nome:</strong> ${U.escapeHtml(c.nome)}</div>
          <div><strong>Status:</strong> ${U.escapeHtml(c.status)}</div>
          <div><strong>CPF:</strong> ${U.escapeHtml(c.cpf)}</div>
          <div><strong>Telefone:</strong> ${U.escapeHtml(c.telefone)}</div>
          <div><strong>E-mail:</strong> ${U.escapeHtml(c.email)}</div>
          <div><strong>Nascimento:</strong> ${U.formatDateBR(c.dataNascimento)}</div>
          <div><strong>Endereço:</strong> ${U.escapeHtml(c.endereco || '--')}</div>
          <div><strong>CNH:</strong> ${U.escapeHtml(c.cnh)} - Cat. ${U.escapeHtml(c.categoriaCnh)} (Venc. ${U.formatDateBR(c.vencimentoCnh)})</div>
        </div>
        <h4 style="margin:14px 0 8px;color:#183a66;">Locações (${rentList.length})</h4>
        ${rentList.length === 0 ? '<p style="font-size:0.84rem;color:#64748b;">Nenhuma locação registrada.</p>' : `
          <table class="data-table" style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
            <thead><tr><th>Contrato</th><th>Veículo</th><th>Período</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              ${rentList.map((l) => {
                const v = S.getVehicle(l.vehicleId);
                return `<tr>
                  <td>${U.escapeHtml(l.id)}</td>
                  <td>${v ? U.escapeHtml(v.marca + ' ' + v.modelo + ' (' + v.placa + ')') : '--'}</td>
                  <td>${U.formatDateBR(l.retiradaData)} a ${U.formatDateBR(l.devolucaoPrevista)}</td>
                  <td>${U.formatBRL(l.valorTotal)}</td>
                  <td>${U.escapeHtml(S.getRentalStatus(l))}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        `}
        <h4 style="margin:16px 0 8px;color:#183a66;">Reservas (${resList.length})</h4>
        ${resList.length === 0 ? '<p style="font-size:0.84rem;color:#64748b;">Nenhuma reserva registrada.</p>' : `
          <table class="data-table" style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
            <thead><tr><th>Reserva</th><th>Veículo</th><th>Retirada</th><th>Agência</th><th>Status</th></tr></thead>
            <tbody>
              ${resList.map((r) => {
                const v = S.getVehicle(r.vehicleId);
                return `<tr>
                  <td>${U.escapeHtml(r.id)}</td>
                  <td>${v ? U.escapeHtml(v.marca + ' ' + v.modelo) : '--'}</td>
                  <td>${U.formatDateTimeInline(r.retiradaDataHora)}</td>
                  <td>${U.escapeHtml(r.localRetirada)}</td>
                  <td>${U.escapeHtml(S.getReservationStatus(r))}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        `}
      `,
      footerHtml: `<button type="button" class="btn btn-outline" id="ch-close">Fechar</button>`
    });
    document.getElementById('ch-close').onclick = close;
  }

  // 12. User Account Modal ("Minha Conta")
  function openAccountModal() {
    const current = S.getCurrentClient();

    renderModal({
      title: 'Minha Conta — Portal do Cliente',
      bodyHtml: `
        ${current ? `
          <form id="acc-form" class="form-grid">
            <div class="form-group full">
              <label>Nome Completo</label>
              <input id="ac-nome" class="form-control" value="${U.escapeHtml(current.nome)}" required />
            </div>
            <div class="form-group">
              <label>Telefone</label>
              <input id="ac-tel" class="form-control" value="${U.escapeHtml(current.telefone)}" required />
            </div>
            <div class="form-group">
              <label>Data de Nascimento</label>
              <input id="ac-nascimento" type="date" class="form-control" value="${U.toLocalInputDate(current.dataNascimento)}" required />
            </div>
            <div class="form-group full">
              <label>Endereço</label>
              <input id="ac-endereco" class="form-control" value="${U.escapeHtml(current.endereco || '')}" required />
            </div>
            <div class="form-group">
              <label>E-mail</label>
              <input id="ac-email" type="email" class="form-control" value="${U.escapeHtml(current.email)}" required />
            </div>
            <div class="form-group">
              <label>CNH</label>
              <input id="ac-cnh" class="form-control" value="${U.escapeHtml(current.cnh)}" required />
            </div>
            <div class="form-group">
              <label>Vencimento CNH</label>
              <input id="ac-venc" type="date" class="form-control" value="${U.toLocalInputDate(current.vencimentoCnh)}" required />
            </div>
          </form>
        ` : ''}
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline" id="acc-close">Fechar</button>
        <button type="submit" form="acc-form" class="btn btn-primary">Salvar Dados</button>
      `
    });

    document.getElementById('acc-close').onclick = close;

    const form = document.getElementById('acc-form');
    if (form && current) {
      form.onsubmit = (e) => {
        e.preventDefault();
        S.updateClient(current.id, {
          nome: document.getElementById('ac-nome').value.trim(),
          telefone: document.getElementById('ac-tel').value.trim(),
          email: document.getElementById('ac-email').value.trim(),
          dataNascimento: document.getElementById('ac-nascimento').value,
          endereco: document.getElementById('ac-endereco').value.trim(),
          cnh: document.getElementById('ac-cnh').value.trim(),
          vencimentoCnh: document.getElementById('ac-venc').value
        });
        close();
        U.showToast('Seus dados foram atualizados!');
        triggerChange();
      };
    }
  }

  return {
    setOnChange,
    close,
    openUserReserveModal,
    openReservationFormModal,
    openReservationDetailModal,
    openPickupModal,
    openReturnModal,
    openContractModal,
    openPaymentModal,
    openVehicleFormModal,
    openMaintenanceModal,
    openClientFormModal,
    openClientHistoryModal,
    openAccountModal
  };
})();
