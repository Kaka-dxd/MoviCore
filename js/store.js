window.MoviStore = (function () {
  const STORAGE_KEY = 'movicore_db_v1';

  const AGENCIES = [
    'Agência Centro, Goiânia',
    'Aeroporto, Goiânia',
    'Agência Sul, Goiânia'
  ];

  const PAYMENT_METHODS = [
    'PIX',
    'Cartão de Crédito',
    'Cartão de Débito',
    'Dinheiro',
    'Transferência Bancária'
  ];

  function todayIsoDate(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  }

  function createSeedData() {
    const today = todayIsoDate(0);
    const tomorrow = todayIsoDate(1);
    const in5Days = todayIsoDate(5);
    const in7Days = todayIsoDate(7);
    const minus3Days = todayIsoDate(-3);
    const minus10Days = todayIsoDate(-10);
    const minus15Days = todayIsoDate(-15);

    const vehicles = [
      {
        id: 'VEH-1',
        marca: 'VolksWagen',
        modelo: 'Polo',
        ano: 2025,
        placa: 'ABC1D23',
        vin: 'ABC1023 - ABC10233763',
        categoria: 'Econômico',
        combustivel: 'Flex',
        quilometragem: 12500,
        diaria: 120,
        status: 'Disponível',
        avaliacao: 4.8,
        numAvaliacoes: 120,
        agencia: 'Agência Centro, Goiânia',
        foto: 'assets/cars/polo.jpg',
        manutencoes: []
      },
      {
        id: 'VEH-2',
        marca: 'Chevrolet',
        modelo: 'Cruze',
        ano: 2024,
        placa: 'JKL0987',
        vin: 'JKL0987 - JKL09874410',
        categoria: 'Sedan',
        combustivel: 'Flex',
        quilometragem: 45450,
        diaria: 140,
        status: 'Disponível',
        avaliacao: 5.0,
        numAvaliacoes: 560,
        agencia: 'Agência Centro, Goiânia',
        foto: 'assets/cars/cruze.jpg',
        manutencoes: []
      },
      {
        id: 'VEH-3',
        marca: 'Jeep',
        modelo: 'Compass',
        ano: 2025,
        placa: 'FGH4I56',
        vin: 'FGH4I56 - FGH4I56 3925',
        categoria: 'SUV',
        combustivel: 'Flex',
        quilometragem: 8500,
        diaria: 250,
        status: 'Alugado',
        avaliacao: 4.0,
        numAvaliacoes: 200,
        agencia: 'Aeroporto, Goiânia',
        foto: 'assets/cars/compass.jpg',
        manutencoes: []
      },
      {
        id: 'VEH-4',
        marca: 'Toyota',
        modelo: 'Corolla',
        ano: 2024,
        placa: 'XYZ9E87',
        vin: 'XY29E87 - XY29E87 4556',
        categoria: 'Sedan',
        combustivel: 'Flex',
        quilometragem: 28000,
        diaria: 180,
        status: 'Reservado',
        avaliacao: 4.9,
        numAvaliacoes: 340,
        agencia: 'Aeroporto, Goiânia',
        foto: 'assets/cars/corolla.png',
        manutencoes: []
      },
      {
        id: 'VEH-5',
        marca: 'Fiat',
        modelo: 'Argo',
        ano: 2023,
        placa: 'JKL7M89',
        vin: 'JKL7M89 - JKL7M897233',
        categoria: 'Econômico',
        combustivel: 'Flex',
        quilometragem: 45000,
        diaria: 95,
        status: 'Em manutenção',
        avaliacao: 4.5,
        numAvaliacoes: 190,
        agencia: 'Agência Centro, Goiânia',
        foto: 'assets/cars/argo.png',
        manutencoes: [
          {
            id: 'MAN-1',
            data: minus3Days,
            tipo: 'Revisão Preventiva 45.000 km',
            custo: 680,
            observacao: 'Troca de óleo, filtros e pastilhas de freio.'
          }
        ]
      },
      {
        id: 'VEH-6',
        marca: 'Hyundai',
        modelo: 'HB20',
        ano: 2024,
        placa: 'NOP0Q12',
        vin: 'NOP0Q12 - NOP0Q12/220',
        categoria: 'Econômico',
        combustivel: 'Flex',
        quilometragem: 32000,
        diaria: 105,
        status: 'Alugado',
        avaliacao: 4.7,
        numAvaliacoes: 275,
        agencia: 'Agência Sul, Goiânia',
        foto: 'assets/cars/hb20.svg',
        manutencoes: []
      },
      {
        id: 'VEH-7',
        marca: 'Chevrolet',
        modelo: 'Tracker',
        ano: 2024,
        placa: 'RST3U45',
        vin: 'RST3U45 - RST3U454266',
        categoria: 'SUV',
        combustivel: 'Flex',
        quilometragem: 19000,
        diaria: 230,
        status: 'Disponível',
        avaliacao: 4.8,
        numAvaliacoes: 145,
        agencia: 'Agência Sul, Goiânia',
        foto: 'assets/cars/tracker.jpg',
        manutencoes: []
      },
      {
        id: 'VEH-8',
        marca: 'Toyota',
        modelo: 'RAV4',
        ano: 2025,
        placa: 'XYZ9876',
        vin: 'RAV49876 - RAV4987612',
        categoria: 'SUV',
        combustivel: 'Híbrido',
        quilometragem: 28000,
        diaria: 270,
        status: 'Alugado',
        avaliacao: 4.9,
        numAvaliacoes: 98,
        agencia: 'Aeroporto, Goiânia',
        foto: 'assets/cars/rav4.jpg',
        manutencoes: []
      },
      {
        id: 'VEH-9',
        marca: 'Nissan',
        modelo: 'Kicks',
        ano: 2024,
        placa: 'MNO5H89',
        vin: 'MNO5H89 - MNO5H890411',
        categoria: 'SUV',
        combustivel: 'Flex',
        quilometragem: 15200,
        diaria: 210,
        status: 'Disponível',
        avaliacao: 4.7,
        numAvaliacoes: 184,
        agencia: 'Aeroporto, Goiânia',
        foto: 'assets/cars/kicks.jpg',
        manutencoes: []
      }
    ];
    vehicles.push(...createAdditionalVehicles());

    const clients = [
      {
        id: 'CLI-1',
        nome: 'Marcela Souza Ferreira',
        cpf: '123.456.789-00',
        telefone: '(62) 99999-1111',
        email: 'marcela.ferreira@email.com',
        cnh: '123456789',
        categoriaCnh: 'B',
        vencimentoCnh: '2028-09-15',
        status: 'Ativo'
      },
      {
        id: 'CLI-2',
        nome: 'Thiago Mendes Oliveira',
        cpf: '987.654.321-00',
        telefone: '(62) 98888-2222',
        email: 'thiago.mendes@email.com',
        cnh: '987654321',
        categoriaCnh: 'B',
        vencimentoCnh: '2027-12-20',
        status: 'Ativo'
      },
      {
        id: 'CLI-3',
        nome: 'Aline Cardoso Santos',
        cpf: '456.789.123-11',
        telefone: '(62) 97777-3333',
        email: 'aline.cardoso@email.com',
        cnh: '456789123',
        categoriaCnh: 'AB',
        vencimentoCnh: '2026-04-04',
        status: 'Inativo'
      },
      {
        id: 'CLI-4',
        nome: 'Rodrigo Alencar Lima',
        cpf: '789.123.456-22',
        telefone: '(62) 96666-4444',
        email: 'rodrigo.alencar@email.com',
        cnh: '789123456',
        categoriaCnh: 'B',
        vencimentoCnh: '2030-10-10',
        status: 'Ativo'
      },
      {
        id: 'CLI-5',
        nome: 'Juliana Peixoto Castro',
        cpf: '321.654.987-33',
        telefone: '(62) 95555-5555',
        email: 'juliana.peixoto@email.com',
        cnh: '321654987',
        categoriaCnh: 'D',
        vencimentoCnh: '2029-11-22',
        status: 'Ativo'
      },
      {
        id: 'CLI-6',
        nome: 'Isabela Costa',
        cpf: '111.222.333-44',
        telefone: '(62) 99123-4567',
        email: 'isabela.costa@email.com',
        cnh: '112233445',
        categoriaCnh: 'B',
        vencimentoCnh: '2028-06-18',
        status: 'Ativo'
      },
      {
        id: 'CLI-7',
        nome: 'Ricardo Souza',
        cpf: '222.333.444-55',
        telefone: '(62) 99234-5678',
        email: 'ricardo.souza@email.com',
        cnh: '223344556',
        categoriaCnh: 'B',
        vencimentoCnh: '2029-03-11',
        status: 'Ativo'
      },
      {
        id: 'CLI-8',
        nome: 'Larissa Santos',
        cpf: '333.444.555-66',
        telefone: '(62) 99345-6789',
        email: 'larissa.santos@email.com',
        cnh: '334455667',
        categoriaCnh: 'B',
        vencimentoCnh: '2028-11-30',
        status: 'Ativo'
      },
      {
        id: 'CLI-9',
        nome: 'Bruno Lima',
        cpf: '444.555.666-77',
        telefone: '(62) 99456-7890',
        email: 'bruno.lima@email.com',
        cnh: '445566778',
        categoriaCnh: 'AB',
        vencimentoCnh: '2027-08-25',
        status: 'Ativo'
      },
      {
        id: 'CLI-10',
        nome: 'Fernanda Silva',
        cpf: '555.666.777-88',
        telefone: '(62) 99567-8901',
        email: 'fernanda.silva@email.com',
        cnh: '556677889',
        categoriaCnh: 'B',
        vencimentoCnh: '2030-01-14',
        status: 'Ativo'
      },
      {
        id: 'CLI-11',
        nome: 'Beatriz Gonçalves',
        cpf: '666.777.888-99',
        telefone: '(62) 99678-9012',
        email: 'beatriz.goncalves@email.com',
        cnh: '667788990',
        categoriaCnh: 'B',
        vencimentoCnh: '2029-05-09',
        status: 'Ativo'
      },
      {
        id: 'CLI-12',
        nome: 'Renato Santos',
        cpf: '777.888.999-00',
        telefone: '(62) 99789-0123',
        email: 'renato.santos@email.com',
        cnh: '778899001',
        categoriaCnh: 'C',
        vencimentoCnh: '2028-12-03',
        status: 'Ativo'
      }
    ];

    const reservations = [
      {
        id: 'RES-10045',
        clientId: 'CLI-6',
        vehicleId: 'VEH-1',
        retiradaDataHora: `${today}T09:00`,
        devolucaoDataHora: `${in7Days}T18:00`,
        localRetirada: 'Agência Centro, Goiânia',
        status: 'Confirmada',
        extras: { seguro: false, gps: false, cadeirinha: false },
        valorEstimado: 840,
        observacoes: 'Reserva confirmada pelo cliente.'
      },
      {
        id: 'RES-10046',
        clientId: 'CLI-7',
        vehicleId: 'VEH-4',
        retiradaDataHora: `${today}T10:30`,
        devolucaoDataHora: `${in5Days}T15:00`,
        localRetirada: 'Aeroporto, Goiânia',
        status: 'Confirmada',
        extras: { seguro: true, gps: false, cadeirinha: false },
        valorEstimado: 1050,
        observacoes: 'Retirada no balcão do aeroporto.'
      },
      {
        id: 'RES-10047',
        clientId: 'CLI-8',
        vehicleId: 'VEH-3',
        retiradaDataHora: `${minus15Days}T14:00`,
        devolucaoDataHora: `${minus10Days}T11:00`,
        localRetirada: 'Agência Sul, Goiânia',
        status: 'Concluída',
        extras: { seguro: false, gps: false, cadeirinha: false },
        valorEstimado: 1250,
        observacoes: 'Convertida em locação e concluída.'
      },
      {
        id: 'RES-10048',
        clientId: 'CLI-9',
        vehicleId: 'VEH-5',
        retiradaDataHora: `${tomorrow}T16:30`,
        devolucaoDataHora: `${in5Days}T12:00`,
        localRetirada: 'Agência Centro, Goiânia',
        status: 'Cancelada',
        extras: { seguro: false, gps: false, cadeirinha: false },
        valorEstimado: 380,
        observacoes: 'Cancelada por alteração de agenda.'
      },
      {
        id: 'RES-10049',
        clientId: 'CLI-10',
        vehicleId: 'VEH-9',
        retiradaDataHora: `${today}T15:00`,
        devolucaoDataHora: `${in7Days}T17:00`,
        localRetirada: 'Aeroporto, Goiânia',
        status: 'Pendente',
        extras: { seguro: false, gps: true, cadeirinha: false },
        valorEstimado: 1590,
        observacoes: 'Aguardando confirmação final.'
      }
    ];

    const rentals = [
      {
        id: 'LOC-90876',
        reservationId: null,
        clientId: 'CLI-4',
        vehicleId: 'VEH-1',
        retiradaData: minus15Days,
        devolucaoPrevista: minus10Days,
        devolucaoReal: minus10Days,
        kmInicial: 12150,
        kmFinal: 12500,
        valorDiarias: 720,
        valorExtras: 50,
        valorTotal: 770,
        status: 'Concluída',
        pagamentoStatus: 'Pago',
        metodoPagamento: 'PIX',
        observacoes: 'Veículo devolvido sem avarias.'
      },
      {
        id: 'LOC-90877',
        reservationId: null,
        clientId: 'CLI-11',
        vehicleId: 'VEH-8',
        retiradaData: minus3Days,
        devolucaoPrevista: today,
        devolucaoReal: null,
        kmInicial: 28000,
        kmFinal: null,
        valorDiarias: 1250,
        valorExtras: 0,
        valorTotal: 1250,
        status: 'Ativa',
        pagamentoStatus: 'Pendente',
        metodoPagamento: 'Cartão de Crédito',
        observacoes: 'Devolução prevista para hoje.'
      },
      {
        id: 'LOC-90878',
        reservationId: null,
        clientId: 'CLI-12',
        vehicleId: 'VEH-3',
        retiradaData: minus10Days,
        devolucaoPrevista: minus3Days,
        devolucaoReal: null,
        kmInicial: 8500,
        kmFinal: null,
        valorDiarias: 1750,
        valorExtras: 0,
        valorTotal: 1750,
        status: 'Atrasada',
        pagamentoStatus: 'Pendente',
        metodoPagamento: 'Cartão de Crédito',
        observacoes: 'Cliente notificado sobre atraso na devolução.'
      },
      {
        id: 'LOC-90879',
        reservationId: null,
        clientId: 'CLI-5',
        vehicleId: 'VEH-2',
        retiradaData: minus10Days,
        devolucaoPrevista: minus3Days,
        devolucaoReal: minus3Days,
        kmInicial: 45000,
        kmFinal: 45450,
        valorDiarias: 980,
        valorExtras: 0,
        valorTotal: 980,
        status: 'Concluída',
        pagamentoStatus: 'Pago',
        metodoPagamento: 'Cartão de Crédito',
        observacoes: 'Devolução no prazo.'
      },
      {
        id: 'LOC-90880',
        reservationId: null,
        clientId: 'CLI-2',
        vehicleId: 'VEH-6',
        retiradaData: minus3Days,
        devolucaoPrevista: tomorrow,
        devolucaoReal: null,
        kmInicial: 32000,
        kmFinal: null,
        valorDiarias: 680,
        valorExtras: 0,
        valorTotal: 680,
        status: 'Ativa',
        pagamentoStatus: 'Pago',
        metodoPagamento: 'PIX',
        observacoes: 'Locação em andamento.'
      }
    ];

    return {
      agencies: AGENCIES,
      vehicles,
      clients,
      reservations,
      rentals,
      currentClientId: 'CLI-1',
      counters: {
        vehicle: 10,
        client: 13,
        reservation: 10050,
        rental: 90881
      }
    };
  }

  function createAdditionalVehicles() {
    return [
      {
        id: 'VEH-EXTRA-POLO',
        marca: 'VolksWagen',
        modelo: 'Polo',
        ano: 2025,
        placa: 'DEF2G34',
        vin: 'EXTRA-POLO-2025-01',
        categoria: 'Econômico',
        combustivel: 'Flex',
        quilometragem: 8000,
        diaria: 120,
        status: 'Disponível',
        avaliacao: 4.8,
        numAvaliacoes: 120,
        agencia: 'Agência Sul, Goiânia',
        foto: 'assets/cars/polo.jpg',
        manutencoes: []
      },
      {
        id: 'VEH-EXTRA-CRUZE',
        marca: 'Chevrolet',
        modelo: 'Cruze',
        ano: 2025,
        placa: 'VWX5Y67',
        vin: 'EXTRA-CRUZE-2025-01',
        categoria: 'Sedan',
        combustivel: 'Flex',
        quilometragem: 12000,
        diaria: 140,
        status: 'Disponível',
        avaliacao: 5.0,
        numAvaliacoes: 560,
        agencia: 'Aeroporto, Goiânia',
        foto: 'assets/cars/cruze.jpg',
        manutencoes: []
      },
      {
        id: 'VEH-EXTRA-COMPASS',
        marca: 'Jeep',
        modelo: 'Compass',
        ano: 2025,
        placa: 'ABC8D90',
        vin: 'EXTRA-COMPASS-2025-01',
        categoria: 'SUV',
        combustivel: 'Flex',
        quilometragem: 6000,
        diaria: 250,
        status: 'Disponível',
        avaliacao: 4.8,
        numAvaliacoes: 200,
        agencia: 'Agência Centro, Goiânia',
        foto: 'assets/cars/compass.jpg',
        manutencoes: []
      },
      {
        id: 'VEH-EXTRA-COROLLA',
        marca: 'Toyota',
        modelo: 'Corolla',
        ano: 2024,
        placa: 'DEF1G23',
        vin: 'EXTRA-COROLLA-2024-01',
        categoria: 'Sedan',
        combustivel: 'Flex',
        quilometragem: 18000,
        diaria: 180,
        status: 'Disponível',
        avaliacao: 4.9,
        numAvaliacoes: 340,
        agencia: 'Agência Sul, Goiânia',
        foto: 'assets/cars/corolla.png',
        manutencoes: []
      },
      {
        id: 'VEH-EXTRA-TRACKER',
        marca: 'Chevrolet',
        modelo: 'Tracker',
        ano: 2025,
        placa: 'HIJ4K56',
        vin: 'EXTRA-TRACKER-2025-01',
        categoria: 'SUV',
        combustivel: 'Flex',
        quilometragem: 9000,
        diaria: 230,
        status: 'Disponível',
        avaliacao: 4.8,
        numAvaliacoes: 145,
        agencia: 'Agência Centro, Goiânia',
        foto: 'assets/cars/tracker.jpg',
        manutencoes: []
      },
      {
        id: 'VEH-EXTRA-RAV4',
        marca: 'Toyota',
        modelo: 'RAV4',
        ano: 2025,
        placa: 'LMN7O89',
        vin: 'EXTRA-RAV4-2025-01',
        categoria: 'SUV',
        combustivel: 'Híbrido',
        quilometragem: 10000,
        diaria: 270,
        status: 'Disponível',
        avaliacao: 4.9,
        numAvaliacoes: 98,
        agencia: 'Agência Sul, Goiânia',
        foto: 'assets/cars/rav4.jpg',
        manutencoes: []
      },
      {
        id: 'VEH-EXTRA-KICKS',
        marca: 'Nissan',
        modelo: 'Kicks',
        ano: 2025,
        placa: 'PQR0S12',
        vin: 'EXTRA-KICKS-2025-01',
        categoria: 'SUV',
        combustivel: 'Flex',
        quilometragem: 7500,
        diaria: 210,
        status: 'Disponível',
        avaliacao: 4.7,
        numAvaliacoes: 184,
        agencia: 'Agência Centro, Goiânia',
        foto: 'assets/cars/kicks.jpg',
        manutencoes: []
      }
    ];
  }

  function migrateVehicles(data) {
    let changed = false;
    const argo = data.vehicles.find((vehicle) =>
      vehicle.marca === 'Fiat' && vehicle.modelo === 'Argo' &&
      vehicle.foto === 'assets/cars/argo.svg'
    );
    if (argo) {
      argo.foto = 'assets/cars/argo.png';
      changed = true;
    }

    const corolla = data.vehicles.find((vehicle) =>
      vehicle.modelo === 'Corolla' && vehicle.foto === 'assets/cars/corolla.svg'
    );
    if (corolla) {
      corolla.foto = 'assets/cars/corolla.png';
      changed = true;
    }

    createAdditionalVehicles().forEach((vehicle) => {
      if (!data.vehicles.some((existing) => existing.id === vehicle.id)) {
        data.vehicles.push(vehicle);
        changed = true;
      }
    });

    return changed;
  }

  let db = null;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.vehicles) && Array.isArray(parsed.clients)) {
          if (migrateVehicles(parsed)) saveData(parsed);
          return parsed;
        }
      }
    } catch (err) {
      console.warn('Falha ao ler LocalStorage, recriando dados iniciais:', err);
    }
    const seed = createSeedData();
    saveData(seed);
    return seed;
  }

  function saveData(data) {
    if (data !== undefined) {
      db = data;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (err) {
      console.error('Erro ao salvar no LocalStorage:', err);
    }
  }

  db = load();

  function getState() {
    return db;
  }

  function getVehicle(id) {
    return db.vehicles.find((v) => v.id === id) || null;
  }

  function getClient(id) {
    return db.clients.find((c) => c.id === id) || null;
  }

  function getCurrentClient() {
    return getClient(db.currentClientId) || db.clients[0] || null;
  }

  function getReservation(id) {
    return db.reservations.find((r) => r.id === id) || null;
  }

  function getRental(id) {
    return db.rentals.find((l) => l.id === id) || null;
  }

  function getReservationStatus(reservation, currentTime = Date.now()) {
    if (!reservation) return null;
    if (reservation.status !== 'Confirmada' && reservation.status !== 'Pendente') {
      return reservation.status;
    }

    const pickupTime = new Date(reservation.retiradaDataHora).getTime();
    return Number.isFinite(pickupTime) && pickupTime < currentTime
      ? 'Atrasada'
      : reservation.status;
  }

  function getRentalStatus(rental, currentTime = Date.now()) {
    if (!rental) return null;
    if (rental.status !== 'Ativa' && rental.status !== 'Atrasada') {
      return rental.status;
    }
    if (rental.status === 'Atrasada') return 'Atrasada';

    const expectedReturn = rental.devolucaoPrevistaDataHora ||
      `${rental.devolucaoPrevista}T14:00`;
    const returnTime = new Date(expectedReturn).getTime();
    return Number.isFinite(returnTime) && returnTime < currentTime
      ? 'Atrasada'
      : 'Ativa';
  }

  function isValidRentalPeriod(start, end) {
    const startTime = new Date(start).getTime();
    const endTime = new Date(end).getTime();
    return Number.isFinite(startTime) && Number.isFinite(endTime) && endTime > startTime;
  }

  function isClientEligible(clientId, rentalEnd) {
    const client = getClient(clientId);
    if (!client || client.status !== 'Ativo') return false;
    if (!['B', 'AB', 'C', 'D', 'E'].includes(client.categoriaCnh)) return false;
    if (!client.vencimentoCnh || client.vencimentoCnh < rentalEnd.slice(0, 10)) return false;
    return true;
  }

  function isVehicleAvailable(vehicleId, start, end, excludeReservationId = null) {
    if (!isValidRentalPeriod(start, end)) return false;
    const vehicle = getVehicle(vehicleId);
    if (!vehicle || vehicle.status === 'Em manutenção') return false;

    const overlaps = (otherStart, otherEnd) =>
      new Date(start).getTime() < new Date(otherEnd).getTime() &&
      new Date(end).getTime() > new Date(otherStart).getTime();

    const reserved = db.reservations.some((reservation) =>
      reservation.id !== excludeReservationId &&
      reservation.vehicleId === vehicleId &&
      (reservation.status === 'Confirmada' || reservation.status === 'Pendente') &&
      overlaps(reservation.retiradaDataHora, reservation.devolucaoDataHora)
    );
    if (reserved) return false;

    return !db.rentals.some((rental) => {
      if (rental.vehicleId !== vehicleId || (rental.status !== 'Ativa' && rental.status !== 'Atrasada')) return false;
      const rentalStart = rental.retiradaDataHora || `${rental.retiradaData}T00:00`;
      const plannedEnd = rental.devolucaoPrevistaDataHora || `${rental.devolucaoPrevista}T14:00`;
      const rentalEnd = rental.status === 'Atrasada' || new Date(plannedEnd).getTime() < Date.now()
        ? '9999-12-31T23:59'
        : plannedEnd;
      return overlaps(rentalStart, rentalEnd);
    });
  }

  function refreshVehicleStatus(vehicleId) {
    const vehicle = getVehicle(vehicleId);
    if (!vehicle || vehicle.status === 'Em manutenção') return;
    if (db.rentals.some((rental) =>
      rental.vehicleId === vehicleId && (rental.status === 'Ativa' || rental.status === 'Atrasada')
    )) {
      vehicle.status = 'Alugado';
      return;
    }
    if (db.reservations.some((reservation) =>
      reservation.vehicleId === vehicleId &&
      (reservation.status === 'Confirmada' || reservation.status === 'Pendente')
    )) {
      vehicle.status = 'Reservado';
      return;
    }
    if (vehicle.status === 'Reservado' || vehicle.status === 'Alugado') vehicle.status = 'Disponível';
  }

  // Vehicles CRUD
  function addVehicle(payload) {
    const plate = payload.placa.trim().toUpperCase();
    if (!/^[A-Z]{3}[0-9][A-Z][0-9]{2}$/.test(plate)) {
      throw new Error('Informe uma placa Mercosul válida (ex.: ABC1D23).');
    }
    if (db.vehicles.some((vehicle) => vehicle.placa.toUpperCase() === plate)) {
      throw new Error('Já existe um veículo cadastrado com esta placa.');
    }
    const id = `VEH-${db.counters.vehicle++}`;
    const v = {
      id,
      marca: payload.marca.trim(),
      modelo: payload.modelo.trim(),
      ano: Number(payload.ano) || 2025,
      placa: plate,
      vin: payload.vin.trim() || `${payload.placa.trim().toUpperCase()} - 0000`,
      categoria: payload.categoria || 'Econômico',
      combustivel: payload.combustivel || 'Flex',
      quilometragem: Number(payload.quilometragem) || 0,
      diaria: Number(payload.diaria) || 120,
      status: 'Disponível',
      agencia: payload.agencia || AGENCIES[0],
      foto: payload.foto || window.MoviUtils.fallbackCarDataUrl(`${payload.marca} ${payload.modelo}`),
      manutencoes: []
    };
    db.vehicles.unshift(v);
    saveData();
    return v;
  }

  function updateVehicle(id, updates) {
    const v = getVehicle(id);
    if (!v) return null;
    if (updates.placa && updates.placa.toUpperCase() !== v.placa.toUpperCase()) {
      const plate = updates.placa.toUpperCase();
      if (!/^[A-Z]{3}[0-9][A-Z][0-9]{2}$/.test(plate)) {
        throw new Error('Informe uma placa Mercosul válida (ex.: ABC1D23).');
      }
      if (db.vehicles.some((vehicle) => vehicle.id !== id && vehicle.placa.toUpperCase() === plate)) {
        throw new Error('Já existe um veículo cadastrado com esta placa.');
      }
    }
    Object.assign(v, updates);
    saveData();
    return v;
  }

  function registerMaintenance(vehicleId, payload) {
    const v = getVehicle(vehicleId);
    if (!v) return null;
    if (!Array.isArray(v.manutencoes)) v.manutencoes = [];
    v.manutencoes.unshift({
      id: 'MAN-' + Date.now().toString().slice(-5),
      data: payload.data || todayIsoDate(0),
      tipo: payload.tipo,
      custo: Number(payload.custo) || 0,
      observacao: payload.observacao || ''
    });
    v.status = payload.novoStatus || 'Em manutenção';
    saveData();
    return v;
  }

  // Clients CRUD
  function addClient(payload) {
    const id = `CLI-${db.counters.client++}`;
    const c = {
      id,
      nome: payload.nome.trim(),
      cpf: payload.cpf.trim(),
      telefone: payload.telefone.trim(),
      email: payload.email.trim(),
      dataNascimento: payload.dataNascimento || '',
      endereco: (payload.endereco || '').trim(),
      cnh: payload.cnh.trim(),
      categoriaCnh: payload.categoriaCnh || 'B',
      vencimentoCnh: payload.vencimentoCnh,
      status: payload.status || 'Ativo'
    };
    db.clients.unshift(c);
    saveData();
    return c;
  }

  function updateClient(id, updates) {
    const c = getClient(id);
    if (!c) return null;
    Object.assign(c, updates);
    saveData();
    return c;
  }

  function toggleClientStatus(id) {
    const c = getClient(id);
    if (!c) return null;
    c.status = c.status === 'Ativo' ? 'Inativo' : 'Ativo';
    saveData();
    return c;
  }

  // Reservations CRUD
  function createReservation(payload) {
    const status = payload.status || 'Confirmada';
    if (status !== 'Confirmada' && status !== 'Pendente') {
      throw new Error('Uma nova reserva deve ser confirmada ou ficar pendente.');
    }
    const pagamentoStatus = payload.pagamentoStatus || 'Pendente';
    const metodoPagamento = payload.metodoPagamento || null;
    if (pagamentoStatus !== 'Pago' && pagamentoStatus !== 'Pendente') {
      throw new Error('Status de pagamento inválido.');
    }
    if (metodoPagamento && !PAYMENT_METHODS.includes(metodoPagamento)) {
      throw new Error('Forma de pagamento inválida.');
    }
    if (pagamentoStatus === 'Pago' && !metodoPagamento) {
      throw new Error('Selecione uma forma de pagamento para pagar agora.');
    }
    if (!isValidRentalPeriod(payload.retiradaDataHora, payload.devolucaoDataHora)) {
      throw new Error('A devolução deve ser posterior à retirada.');
    }
    if (!isClientEligible(payload.clientId, payload.devolucaoDataHora)) {
      throw new Error('Cliente inativo ou CNH inválida para todo o período da locação.');
    }
    if (!isVehicleAvailable(payload.vehicleId, payload.retiradaDataHora, payload.devolucaoDataHora)) {
      throw new Error('Veículo indisponível para o período selecionado.');
    }

    const id = `RES-${db.counters.reservation++}`;
    const vehicle = getVehicle(payload.vehicleId);
    const days = window.MoviUtils.calcDays(payload.retiradaDataHora, payload.devolucaoDataHora);
    const extras = payload.extras || { seguro: false, gps: false, cadeirinha: false };
    const extrasPerDay = (extras.seguro ? 35 : 0) + (extras.gps ? 18 : 0) + (extras.cadeirinha ? 20 : 0);
    const valorEstimado = days * ((vehicle ? vehicle.diaria : 120) + extrasPerDay);

    const r = {
      id,
      clientId: payload.clientId,
      vehicleId: payload.vehicleId,
      retiradaDataHora: payload.retiradaDataHora,
      devolucaoDataHora: payload.devolucaoDataHora,
      localRetirada: payload.localRetirada || (vehicle ? vehicle.agencia : AGENCIES[0]),
      status,
      extras,
      valorEstimado,
      pagamentoStatus,
      metodoPagamento,
      pagamentoEm: pagamentoStatus === 'Pago' ? new Date().toISOString() : null,
      valorPago: pagamentoStatus === 'Pago' ? valorEstimado : 0,
      observacoes: payload.observacoes || ''
    };
    db.reservations.unshift(r);

    if (vehicle && vehicle.status === 'Disponível' && r.status === 'Confirmada') {
      vehicle.status = 'Reservado';
    }
    saveData();
    return r;
  }

  function updateReservation(id, updates) {
    const r = getReservation(id);
    if (!r) return null;
    if (r.status === 'Cancelada' || r.status === 'Concluída') {
      throw new Error('Reservas canceladas ou concluídas não podem ser alteradas.');
    }
    const previousVehicleId = r.vehicleId;
    const next = Object.assign({}, r, updates);
    if (next.status !== 'Confirmada' && next.status !== 'Pendente') {
      throw new Error('Status de reserva inválido.');
    }
    if (next.status === 'Confirmada' || next.status === 'Pendente') {
      if (!isValidRentalPeriod(next.retiradaDataHora, next.devolucaoDataHora)) {
        throw new Error('A devolução deve ser posterior à retirada.');
      }
      if (!isClientEligible(next.clientId, next.devolucaoDataHora)) {
        throw new Error('Cliente inativo ou CNH inválida para todo o período da locação.');
      }
      if (!isVehicleAvailable(next.vehicleId, next.retiradaDataHora, next.devolucaoDataHora, id)) {
        throw new Error('Veículo indisponível para o período selecionado.');
      }
      const vehicle = getVehicle(next.vehicleId);
      const days = window.MoviUtils.calcDays(next.retiradaDataHora, next.devolucaoDataHora);
      const extras = next.extras || {};
      const extrasPerDay = (extras.seguro ? 35 : 0) + (extras.gps ? 18 : 0) + (extras.cadeirinha ? 20 : 0);
      next.valorEstimado = days * ((vehicle ? vehicle.diaria : 120) + extrasPerDay);
    }
    Object.assign(r, updates);
    if (next.status === 'Confirmada' || next.status === 'Pendente') {
      r.valorEstimado = next.valorEstimado;
      delete r.cancelamentoEm;
      delete r.valorPenalidadeCancelamento;
      delete r.valorRetidoCancelamento;
      delete r.valorReembolso;
    }
    refreshVehicleStatus(previousVehicleId);
    refreshVehicleStatus(r.vehicleId);
    saveData();
    return r;
  }

  function applyCancellation(reservation) {
    if (reservation.status === 'Cancelada') return reservation;
    const vehicle = getVehicle(reservation.vehicleId);
    const hoursBeforePickup = (new Date(reservation.retiradaDataHora).getTime() - Date.now()) / 3600000;
    const retention = hoursBeforePickup >= 24 ? 0 : (vehicle ? vehicle.diaria : 0) * 0.3;
    const amountPaid = Number(reservation.valorPago) || 0;
    reservation.status = 'Cancelada';
    reservation.cancelamentoEm = new Date().toISOString();
    reservation.valorPenalidadeCancelamento = retention;
    reservation.valorRetidoCancelamento = Math.min(amountPaid, retention);
    reservation.valorReembolso = Math.max(0, amountPaid - reservation.valorRetidoCancelamento);
    return reservation;
  }

  function cancelReservation(id) {
    const r = getReservation(id);
    if (!r) return null;
    applyCancellation(r);
    refreshVehicleStatus(r.vehicleId);
    saveData();
    return r;
  }

  // Rentals (Locações) CRUD
  function registerPickup(payload) {
    const v = getVehicle(payload.vehicleId);
    const start = payload.retiradaDataHora || `${payload.retiradaData}T09:00`;
    const end = payload.devolucaoPrevistaDataHora || `${payload.devolucaoPrevista}T18:00`;
    if (!isValidRentalPeriod(start, end)) {
      throw new Error('A devolução prevista deve ser posterior à retirada.');
    }
    const reservation = payload.reservationId ? getReservation(payload.reservationId) : null;
    if (payload.reservationId && (!reservation ||
        (reservation.status !== 'Confirmada' && reservation.status !== 'Pendente') ||
        reservation.clientId !== payload.clientId || reservation.vehicleId !== payload.vehicleId)) {
      throw new Error('A reserva vinculada não corresponde ao cliente e veículo selecionados.');
    }
    if (reservation &&
        (start !== reservation.retiradaDataHora || end !== reservation.devolucaoDataHora)) {
      throw new Error('Altere o período na reserva antes de registrar a retirada.');
    }
    if (!isClientEligible(payload.clientId, end)) {
      throw new Error('Cliente inativo ou CNH inválida para todo o período da locação.');
    }
    if (!isVehicleAvailable(payload.vehicleId, start, end, payload.reservationId || null)) {
      throw new Error('Veículo indisponível para o período selecionado.');
    }
    if (!['Feito !', 'Não feito'].includes(payload.checklistInicial)) {
      throw new Error('Selecione uma opção para o checklist inicial.');
    }
    const id = `LOC-${db.counters.rental++}`;
    const days = window.MoviUtils.calcDays(start, end);
    const dailyRate = v ? v.diaria : 120;
    const reservationExtras = reservation ? reservation.extras || {} : {};
    const extrasPerDay = (reservationExtras.seguro ? 35 : 0) +
      (reservationExtras.gps ? 18 : 0) +
      (reservationExtras.cadeirinha ? 20 : 0);
    const valorExtras = payload.valorExtras !== undefined
      ? Number(payload.valorExtras)
      : days * extrasPerDay;
    const valorDiarias = Number(payload.valorDiarias) || days * dailyRate;
    const pagamentoPrevio = reservation && reservation.pagamentoStatus === 'Pago';
    const pagamentoStatus = pagamentoPrevio ? 'Pago' : (payload.pagamentoStatus || 'Pendente');
    const metodoPagamento = pagamentoPrevio
      ? reservation.metodoPagamento
      : (payload.metodoPagamento || 'Cartão de Crédito');

    const rental = {
      id,
      reservationId: payload.reservationId || null,
      clientId: payload.clientId,
      vehicleId: payload.vehicleId,
      retiradaData: start.slice(0, 10),
      retiradaDataHora: start,
      devolucaoPrevista: end.slice(0, 10),
      devolucaoPrevistaDataHora: end,
      devolucaoReal: null,
      kmInicial: Number(payload.kmInicial ?? (v ? v.quilometragem : 0)),
      kmFinal: null,
      valorDiaria: dailyRate,
      valorDiarias,
      valorExtras,
      valorTotal: valorDiarias + valorExtras,
      checklistInicial: payload.checklistInicial,
      status: 'Ativa',
      pagamentoStatus,
      metodoPagamento,
      pagamentoEm: pagamentoPrevio
        ? reservation.pagamentoEm
        : (pagamentoStatus === 'Pago' ? new Date().toISOString() : null),
      observacoes: reservation ? reservation.observacoes || '' : ''
    };
    db.rentals.unshift(rental);

    if (payload.reservationId) {
      const res = getReservation(payload.reservationId);
      if (res) res.status = 'Concluída';
    }
    if (v) {
      v.status = 'Alugado';
      v.quilometragem = rental.kmInicial;
    }
    saveData();
    return rental;
  }

  function getReturnCharges(rentalId, returnedAt) {
    const rental = getRental(rentalId);
    if (!rental || !isValidRentalPeriod(rental.retiradaDataHora || `${rental.retiradaData}T00:00`, returnedAt)) {
      throw new Error('Data e hora da devolução inválidas.');
    }
    const expectedAt = rental.devolucaoPrevistaDataHora || `${rental.devolucaoPrevista}T14:00`;
    const millisecondsLate = Math.max(0, new Date(returnedAt).getTime() - new Date(expectedAt).getTime());
    const minutesLate = Math.floor(millisecondsLate / 60000);
    const vehicle = getVehicle(rental.vehicleId);
    const dailyRate = Number(rental.valorDiaria) || (vehicle ? vehicle.diaria : 0);
    const delayOverThreshold = millisecondsLate >= 3600000;
    const additionalDailyCharge = delayOverThreshold ? dailyRate : 0;
    const surcharge10Percent = delayOverThreshold ? dailyRate * 0.1 : 0;
    return {
      minutesLate,
      additionalDailyCharge,
      surcharge10Percent,
      lateFee: additionalDailyCharge + surcharge10Percent
    };
  }

  function registerReturn(rentalId, payload) {
    const rental = getRental(rentalId);
    if (!rental) return null;
    const kmFinal = Number(payload.kmFinal);
    if (rental.status !== 'Ativa' && rental.status !== 'Atrasada') {
      throw new Error('A locação já foi encerrada.');
    }
    if (!Number.isFinite(kmFinal) || kmFinal < rental.kmInicial) {
      throw new Error('A quilometragem final deve ser igual ou superior à inicial.');
    }
    if (!['Tudo ok !', 'Houve avarias !'].includes(payload.checklistFinal)) {
      throw new Error('Selecione uma opção para o checklist final.');
    }
    const returnedAt = payload.devolucaoRealDataHora || `${payload.devolucaoReal || todayIsoDate(0)}T23:59`;
    const charges = getReturnCharges(rentalId, returnedAt);
    const lateFee = charges.lateFee;

    rental.kmFinal = isNaN(kmFinal) ? rental.kmInicial : Math.max(rental.kmInicial, kmFinal);
    rental.devolucaoReal = returnedAt.slice(0, 10);
    rental.devolucaoRealDataHora = returnedAt;
    rental.taxaAtraso = lateFee;
    rental.taxaAtrasoDiaria = charges.additionalDailyCharge;
    rental.taxaAtraso10Porcento = charges.surcharge10Percent;
    rental.valorExtras = (rental.valorExtras || 0) + lateFee;
    rental.valorTotal = (rental.valorDiarias || 0) + rental.valorExtras;
    rental.status = 'Concluída';
    rental.checklistFinal = payload.checklistFinal;
    if (payload.marcarPago) {
      rental.pagamentoStatus = 'Pago';
      rental.pagamentoEm = new Date().toISOString();
      if (payload.metodoPagamento) rental.metodoPagamento = payload.metodoPagamento;
    }

    const v = getVehicle(rental.vehicleId);
    if (v) {
      v.quilometragem = rental.kmFinal;
      if (payload.enviarManutencao) {
        v.status = 'Em manutenção';
        if (!Array.isArray(v.manutencoes)) v.manutencoes = [];
        v.manutencoes.unshift({
          id: 'MAN-' + Date.now().toString().slice(-5),
          data: todayIsoDate(0),
          tipo: 'Inspeção pós-devolução',
          custo: 0,
          observacao: payload.observacoes || 'Encaminhado na devolução.'
        });
      } else {
        refreshVehicleStatus(v.id);
      }
    }
    saveData();
    return rental;
  }

  function registerPayment(rentalId, metodoPagamento) {
    const rental = getRental(rentalId);
    if (!rental) return null;
    rental.pagamentoStatus = 'Pago';
    rental.metodoPagamento = metodoPagamento || rental.metodoPagamento || 'PIX';
    rental.pagamentoEm = new Date().toISOString();
    saveData();
    return rental;
  }

  // Dashboard & Analytics Helpers
  function getDashboardStats() {
    const today = todayIsoDate(0);
    const availableVehicles = db.vehicles.filter((v) => v.status === 'Disponível').length;
    const maintenanceVehicles = db.vehicles.filter((v) => v.status === 'Em manutenção').length;
    const activeRentals = db.rentals.filter((l) =>
      ['Ativa', 'Atrasada'].includes(getRentalStatus(l))
    ).length;
    const reservationsToday = db.reservations.filter(
      (r) => (r.status === 'Confirmada' || r.status === 'Pendente') && r.retiradaDataHora.slice(0, 10) === today
    ).length;

    return {
      availableVehicles,
      reservationsToday,
      activeRentals,
      maintenanceVehicles
    };
  }

  function getUpcomingOperations() {
    const ops = [];
    db.reservations
      .filter((r) => r.status === 'Confirmada' || r.status === 'Pendente')
      .forEach((r) => {
        const client = getClient(r.clientId);
        const vehicle = getVehicle(r.vehicleId);
        const status = getReservationStatus(r);
        ops.push({
          kind: 'reservation',
          id: r.id,
          refId: r.id,
          clientName: client ? client.nome : 'Cliente',
          vehicleLabel: vehicle ? `${vehicle.marca} ${vehicle.modelo} (Placa ${vehicle.placa})` : 'Veículo',
          operationType: 'Retirada',
          dateTime: r.retiradaDataHora,
          statusLabel: status === 'Atrasada' ? 'Atrasada' : status === 'Confirmada' ? 'Confirmado' : 'Pendente',
          statusColor: status === 'Atrasada' ? 'red' : status === 'Confirmada' ? 'green' : 'amber'
        });
      });

    db.rentals
      .filter((l) => l.status === 'Ativa' || l.status === 'Atrasada')
      .forEach((l) => {
        const client = getClient(l.clientId);
        const vehicle = getVehicle(l.vehicleId);
        const status = getRentalStatus(l);
        ops.push({
          kind: 'rental',
          id: l.id,
          refId: l.id,
          clientName: client ? client.nome : 'Cliente',
          vehicleLabel: vehicle ? `${vehicle.marca} ${vehicle.modelo} (Placa ${vehicle.placa})` : 'Veículo',
          operationType: 'Devolução',
          dateTime: l.devolucaoPrevistaDataHora || `${l.devolucaoPrevista}T14:00`,
          statusLabel: status === 'Atrasada' ? 'Atrasada' : 'Em Trânsito',
          statusColor: status === 'Atrasada' ? 'red' : 'blue'
        });
      });

    ops.sort((a, b) => a.dateTime.localeCompare(b.dateTime));
    return ops;
  }

  function getNotifications() {
    const list = [];
    const today = todayIsoDate(0);
    db.rentals
      .filter((l) => (l.status === 'Ativa' || l.status === 'Atrasada') && getRentalStatus(l) === 'Atrasada')
      .forEach((l) => {
        const c = getClient(l.clientId);
        list.push({
          type: 'danger',
          title: `Locação atrasada (${l.id})`,
          desc: `${c ? c.nome : 'Cliente'} — devolução prevista em ${window.MoviUtils.formatDateBR(l.devolucaoPrevista)}`
        });
      });
    db.reservations
      .filter((r) =>
        (r.status === 'Confirmada' || r.status === 'Pendente') &&
        (getReservationStatus(r) === 'Atrasada' || r.retiradaDataHora.slice(0, 10) === today)
      )
      .forEach((r) => {
        const c = getClient(r.clientId);
        const status = getReservationStatus(r);
        const overdue = status === 'Atrasada';
        list.push({
          type: overdue ? 'danger' : 'info',
          title: overdue ? `Reserva atrasada (${r.id})` : `Retirada hoje (${r.id})`,
          desc: `${c ? c.nome : 'Cliente'} às ${r.retiradaDataHora.slice(11, 16)} — ${r.localRetirada}`
        });
      });
    db.vehicles.filter((v) => v.status === 'Em manutenção').forEach((v) => {
      list.push({
        type: 'warn',
        title: `Veículo em manutenção (${v.placa})`,
        desc: `${v.marca} ${v.modelo} (${v.ano})`
      });
    });
    return list;
  }

  return {
    AGENCIES,
    PAYMENT_METHODS,
    todayIsoDate,
    isValidRentalPeriod,
    getState,
    getVehicle,
    getClient,
    getCurrentClient,
    getReservation,
    getRental,
    getReservationStatus,
    getRentalStatus,
    isVehicleAvailable,
    isClientEligible,
    addVehicle,
    updateVehicle,
    registerMaintenance,
    addClient,
    updateClient,
    toggleClientStatus,
    createReservation,
    updateReservation,
    cancelReservation,
    registerPickup,
    getReturnCharges,
    registerReturn,
    registerPayment,
    getDashboardStats,
    getUpcomingOperations,
    getNotifications
  };
})();
