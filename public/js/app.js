const API_URL = 'http://localhost:3000/api';

let currentEditingId = null;
let currentUser = null;

// Inicializar aplicación
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    setupEventListeners();
    setupPhoneInputs();
});

// Configurar inputs de teléfono
function setupPhoneInputs() {
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', (e) => {
            // Solo permitir números
            e.target.value = e.target.value.replace(/\D/g, '');
        });
    });
}

// Verificar autenticación
function checkAuth() {
    const userId = localStorage.getItem('userId');
    const userName = localStorage.getItem('userName');
    const userCelular = localStorage.getItem('userCelular');

    if (userId && userName) {
        currentUser = { id: userId, nombre: userName, celular: userCelular };
        // Actualizar timestamp de última actividad
        localStorage.setItem('lastActivity', Date.now().toString());
        showApp();
        loadData();
    } else {
        showAuth();
    }
}

// Verificar sesión al cargar la página (mantener sesión iniciada)
window.addEventListener('load', () => {
    const userId = localStorage.getItem('userId');
    if (userId) {
        checkAuth();
    }
});

// Mostrar aplicación
function showApp() {
    document.getElementById('auth-modal').classList.remove('active');
    document.querySelector('.container').classList.add('active');
    updateUserInfo();
}

// Mostrar autenticación
function showAuth() {
    document.getElementById('auth-modal').classList.add('active');
    document.querySelector('.container').classList.remove('active');
}

// Actualizar información del usuario
function updateUserInfo() {
    if (currentUser) {
        document.getElementById('welcome-message').textContent = `Bienvenido/a, ${currentUser.nombre}!`;
        document.getElementById('user-name-display').textContent = currentUser.nombre;
    }
}

// Cerrar sesión
function logout() {
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userCelular');
    currentUser = null;
    showAuth();
}

// Configurar event listeners
function setupEventListeners() {
    // Tabs de autenticación
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            const tabName = tab.getAttribute('data-tab');
            switchAuthTab(tabName);
        });
    });

    // Formulario de login
    document.getElementById('login-form').addEventListener('submit', handleLogin);

    // Formulario de registro
    document.getElementById('register-form').addEventListener('submit', handleRegister);

    // Navegación
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.getAttribute('data-page');
            showPage(page);
        });
    });

    // Formulario de configuración
    const configForm = document.getElementById('config-form');
    if (configForm) {
        configForm.addEventListener('submit', handleConfigSubmit);
    }

    // Formulario de gastos
    const gastoForm = document.getElementById('gasto-form');
    if (gastoForm) {
        gastoForm.addEventListener('submit', handleGastoSubmit);
    }

    // Validación de porcentajes
    ['necesidades-pct', 'ocio-pct', 'ahorro-pct'].forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', validatePercentages);
        }
    });

    // Filtros de gastos
    const filterCategoria = document.getElementById('filter-categoria');
    const filterMes = document.getElementById('filter-mes');
    if (filterCategoria) {
        filterCategoria.addEventListener('change', applyFilters);
    }
    if (filterMes) {
        filterMes.addEventListener('change', applyFilters);
    }

    // Variable para rastrear el filtro de categoría activo desde las tarjetas
    window.currentCategoryFilter = null;

    // Establecer mes por defecto al cargar el formulario
    const mesInput = document.getElementById('mes');
    if (mesInput) {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        mesInput.value = `${year}-${month}`;
    }

    // Variable para rastrear el filtro de categoría activo desde las tarjetas
    if (!window.currentCategoryFilter) {
        window.currentCategoryFilter = null;
    }
}

// Cambiar tab de autenticación
function switchAuthTab(tabName) {
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.getAttribute('data-tab') === tabName) {
            tab.classList.add('active');
        }
    });

    document.querySelectorAll('.auth-form').forEach(form => {
        form.classList.remove('active');
    });

    if (tabName === 'login') {
        document.getElementById('login-form').classList.add('active');
    } else {
        document.getElementById('register-form').classList.add('active');
    }
}

// Manejar login
async function handleLogin(e) {
    e.preventDefault();
    const celular = document.getElementById('login-celular').value;
    const password = document.getElementById('login-password').value;

    if (!celular || celular.replace(/\D/g, '').length < 10) {
        showNotification('Por favor ingresa un número de celular válido (mínimo 10 dígitos)', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ celular, password })
        });

        const data = await response.json();

        if (data.success) {
            // Guardar datos de sesión en localStorage (persistente)
            localStorage.setItem('userId', data.userId);
            localStorage.setItem('userName', data.nombre);
            localStorage.setItem('userCelular', data.celular);
            // Guardar timestamp de última actividad
            localStorage.setItem('lastActivity', Date.now().toString());
            
            currentUser = { id: data.userId, nombre: data.nombre, celular: data.celular };
            showNotification('¡Bienvenido/a!', 'success');
            showApp();
            loadData();
        } else {
            showNotification(data.message || 'Error al iniciar sesión', 'error');
        }
    } catch (error) {
        console.error('Error en login:', error);
        showNotification('Error al conectar con el servidor', 'error');
    }
}

// Manejar registro
async function handleRegister(e) {
    e.preventDefault();
    const nombre = document.getElementById('register-nombre').value;
    const celular = document.getElementById('register-celular').value;
    const password = document.getElementById('register-password').value;

    if (!celular || celular.replace(/\D/g, '').length < 10) {
        showNotification('Por favor ingresa un número de celular válido (mínimo 10 dígitos)', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, celular, password })
        });

        const data = await response.json();

        if (data.success) {
            // Guardar datos de sesión en localStorage (persistente)
            localStorage.setItem('userId', data.userId);
            localStorage.setItem('userName', data.nombre);
            localStorage.setItem('userCelular', data.celular);
            // Guardar timestamp de última actividad
            localStorage.setItem('lastActivity', Date.now().toString());
            
            currentUser = { id: data.userId, nombre: data.nombre, celular: data.celular };
            showNotification('¡Cuenta creada exitosamente!', 'success');
            showApp();
            loadData();
            switchAuthTab('login');
        } else {
            showNotification(data.message || 'Error al registrar', 'error');
        }
    } catch (error) {
        console.error('Error en registro:', error);
        showNotification('Error al conectar con el servidor', 'error');
    }
}

// Mostrar página
function showPage(pageName) {
    // Ocultar todas las páginas
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // Mostrar página seleccionada
    document.getElementById(`${pageName}-page`).classList.add('active');

    // Actualizar navegación (solo para páginas que están en el navbar)
    // Gastos no está en el navbar, así que no actualizamos la navegación cuando se abre
    if (pageName !== 'gastos') {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-page') === pageName) {
                item.classList.add('active');
            }
        });
    }

    // Cargar datos si es necesario
    if (pageName === 'gastos') {
        loadAllExpenses();
    }
}

// Cargar datos
async function loadData() {
    if (!currentUser) return;

    try {
        const response = await fetch(`${API_URL}/finanzas`, {
            headers: {
                'user-id': currentUser.id
            }
        });
        const data = await response.json();
        
        updateUI(data);
    } catch (error) {
        console.error('Error cargando datos:', error);
        showNotification('Error al cargar los datos', 'error');
    }
}

// Actualizar UI con datos
function updateUI(data) {
    const salario = data.salarioMensual || 0;
    const porcentajes = data.porcentajes || { necesidades: 50, ocio: 30, ahorro: 20 };

    // Actualizar salario
    document.getElementById('salario-display').textContent = formatCurrency(salario);
    document.getElementById('salario-mensual').value = salario;

    // Calcular y mostrar presupuestos
    const necesidades = (salario * porcentajes.necesidades) / 100;
    const ocio = (salario * porcentajes.ocio) / 100;
    const ahorro = (salario * porcentajes.ahorro) / 100;

    document.getElementById('necesidades-display').textContent = formatCurrency(necesidades);
    document.getElementById('ocio-display').textContent = formatCurrency(ocio);
    document.getElementById('ahorro-display').textContent = formatCurrency(ahorro);

    // Actualizar porcentajes en configuración
    document.getElementById('necesidades-pct').value = porcentajes.necesidades;
    document.getElementById('ocio-pct').value = porcentajes.ocio;
    document.getElementById('ahorro-pct').value = porcentajes.ahorro;

    // Calcular gastos por categoría
    const gastos = data.gastos || [];
    const gastosNecesidades = gastos
        .filter(g => g.categoria === 'necesidades')
        .reduce((sum, g) => sum + (g.pago || 0), 0);
    const gastosOcio = gastos
        .filter(g => g.categoria === 'ocio')
        .reduce((sum, g) => sum + (g.pago || 0), 0);
    const gastosAhorro = gastos
        .filter(g => g.categoria === 'ahorro')
        .reduce((sum, g) => sum + (g.pago || 0), 0);

    // Actualizar barras de progreso con porcentaje gastado
    updateProgressBars(necesidades, ocio, ahorro, gastosNecesidades, gastosOcio, gastosAhorro);

    // Actualizar lista de gastos
    updateExpensesList(gastos);

    // Calcular total de gastos (siempre mostrar, incluso si es 0)
    const totalGastos = gastos.length > 0 ? gastos.reduce((sum, gasto) => sum + (gasto.pago || 0), 0) : 0;
    const totalGastosElement = document.getElementById('total-gastos');
    if (totalGastosElement) {
        totalGastosElement.textContent = formatCurrency(totalGastos);
    }

    // Calcular y mostrar dinero disponible
    const dineroDisponible = salario - totalGastos;
    updateAvailableMoney(salario, totalGastos, dineroDisponible);
}

// Actualizar dinero disponible
function updateAvailableMoney(salario, totalGastos, dineroDisponible) {
    const dineroDisponibleElement = document.getElementById('dinero-disponible-display');
    const breakdownSalario = document.getElementById('breakdown-salario');
    const breakdownGastado = document.getElementById('breakdown-gastado');
    const breakdownDisponible = document.getElementById('breakdown-disponible');

    if (dineroDisponibleElement) {
        dineroDisponibleElement.textContent = formatCurrency(dineroDisponible);
        // Cambiar color según si es positivo o negativo
        if (dineroDisponible < 0) {
            dineroDisponibleElement.style.color = 'var(--danger-color)';
        } else if (dineroDisponible === 0) {
            dineroDisponibleElement.style.color = 'var(--warning-color)';
        } else {
            dineroDisponibleElement.style.color = 'var(--success-color)';
        }
    }

    if (breakdownSalario) {
        breakdownSalario.textContent = formatCurrency(salario);
    }
    if (breakdownGastado) {
        breakdownGastado.textContent = formatCurrency(totalGastos);
    }
    if (breakdownDisponible) {
        breakdownDisponible.textContent = formatCurrency(dineroDisponible);
        // Cambiar color según si es positivo o negativo
        if (dineroDisponible < 0) {
            breakdownDisponible.style.color = 'var(--danger-color)';
        } else if (dineroDisponible === 0) {
            breakdownDisponible.style.color = 'var(--warning-color)';
        } else {
            breakdownDisponible.style.color = 'var(--success-color)';
        }
    }
}

// Actualizar barras de progreso con porcentaje gastado
function updateProgressBars(presupuestoNecesidades, presupuestoOcio, presupuestoAhorro, gastosNecesidades, gastosOcio, gastosAhorro) {
    // Calcular porcentaje gastado de cada categoría
    const necesidadesPercentGastado = presupuestoNecesidades > 0 
        ? Math.min((gastosNecesidades / presupuestoNecesidades) * 100, 100) 
        : 0;
    const ocioPercentGastado = presupuestoOcio > 0 
        ? Math.min((gastosOcio / presupuestoOcio) * 100, 100) 
        : 0;
    const ahorroPercentGastado = presupuestoAhorro > 0 
        ? Math.min((gastosAhorro / presupuestoAhorro) * 100, 100) 
        : 0;

    // Actualizar barras de progreso
    document.getElementById('necesidades-progress').style.width = `${necesidadesPercentGastado}%`;
    document.getElementById('ocio-progress').style.width = `${ocioPercentGastado}%`;
    document.getElementById('ahorro-progress').style.width = `${ahorroPercentGastado}%`;

    // Mostrar monto gastado y disponible
    const necesidadesDisponible = presupuestoNecesidades - gastosNecesidades;
    const ocioDisponible = presupuestoOcio - gastosOcio;
    const ahorroDisponible = presupuestoAhorro - gastosAhorro;

    document.getElementById('necesidades-amount').textContent = 
        `${formatCurrency(gastosNecesidades)} / ${formatCurrency(presupuestoNecesidades)}`;
    document.getElementById('ocio-amount').textContent = 
        `${formatCurrency(gastosOcio)} / ${formatCurrency(presupuestoOcio)}`;
    document.getElementById('ahorro-amount').textContent = 
        `${formatCurrency(gastosAhorro)} / ${formatCurrency(presupuestoAhorro)}`;

    // Mostrar porcentaje gastado
    document.getElementById('necesidades-percent').textContent = 
        `${necesidadesPercentGastado.toFixed(1)}% gastado`;
    document.getElementById('ocio-percent').textContent = 
        `${ocioPercentGastado.toFixed(1)}% gastado`;
    document.getElementById('ahorro-percent').textContent = 
        `${ahorroPercentGastado.toFixed(1)}% gastado`;

    // Cambiar color de la barra si se excede el presupuesto
    const necesidadesProgress = document.getElementById('necesidades-progress');
    const ocioProgress = document.getElementById('ocio-progress');
    const ahorroProgress = document.getElementById('ahorro-progress');

    if (necesidadesPercentGastado > 100) {
        necesidadesProgress.style.background = '#EF4444'; // Rojo si excede
    } else if (necesidadesPercentGastado > 80) {
        necesidadesProgress.style.background = '#F59E0B'; // Naranja si está cerca
    } else {
        necesidadesProgress.style.background = '#8B5CF6'; // Morado normal
    }

    if (ocioPercentGastado > 100) {
        ocioProgress.style.background = '#EF4444';
    } else if (ocioPercentGastado > 80) {
        ocioProgress.style.background = '#F59E0B';
    } else {
        ocioProgress.style.background = '#EC4899'; // Rosa normal
    }

    if (ahorroPercentGastado > 100) {
        ahorroProgress.style.background = '#EF4444';
    } else if (ahorroPercentGastado > 80) {
        ahorroProgress.style.background = '#F59E0B';
    } else {
        ahorroProgress.style.background = '#10B981'; // Verde normal
    }
}

// Filtrar por categoría desde las tarjetas
function filterByCategory(categoria) {
    window.currentCategoryFilter = categoria;
    
    // Actualizar el selector de categoría
    const filterCategoria = document.getElementById('filter-categoria');
    if (filterCategoria) {
        filterCategoria.value = categoria;
    }
    
    // Mostrar la sección de gastos si está oculta
    const expensesSection = document.getElementById('expenses-section');
    if (expensesSection) {
        expensesSection.style.display = 'block';
        expensesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    
    // Actualizar título y mostrar resumen de categoría
    updateCategoryView(categoria);
    
    // Aplicar filtros
    applyFilters();
}

// Actualizar vista de categoría
function updateCategoryView(categoria) {
    const titleElement = document.getElementById('expenses-section-title');
    const clearButton = document.getElementById('clear-category-filter');
    const categorySummary = document.getElementById('category-summary');
    
    const categoriaNames = {
        'todas': 'Todos los Gastos',
        'necesidades': 'Gastos de Necesidades',
        'ocio': 'Gastos de Ocio',
        'ahorro': 'Gastos de Ahorro'
    };
    
    if (categoria && categoria !== 'todas') {
        if (titleElement) {
            titleElement.textContent = categoriaNames[categoria] || 'Historial de Gastos';
        }
        if (clearButton) {
            clearButton.style.display = 'inline-flex';
        }
        if (categorySummary) {
            categorySummary.style.display = 'block';
        }
    } else {
        if (titleElement) {
            titleElement.textContent = 'Historial de Gastos';
        }
        if (clearButton) {
            clearButton.style.display = 'none';
        }
        if (categorySummary) {
            categorySummary.style.display = 'none';
        }
    }
}

// Limpiar filtro de categoría
function clearCategoryFilter() {
    window.currentCategoryFilter = null;
    const filterCategoria = document.getElementById('filter-categoria');
    if (filterCategoria) {
        filterCategoria.value = 'todas';
    }
    updateCategoryView('todas');
    applyFilters();
}

// Aplicar filtros
function applyFilters() {
    loadData();
}

// Limpiar filtros
function clearFilters() {
    window.currentCategoryFilter = null;
    document.getElementById('filter-categoria').value = 'todas';
    document.getElementById('filter-mes').value = '';
    updateCategoryView('todas');
    applyFilters();
}

// Actualizar lista de gastos
function updateExpensesList(gastos) {
    const tbody = document.getElementById('expenses-list');
    const expensesSection = document.getElementById('expenses-section');
    
    // Aplicar filtros
    let filteredGastos = [...gastos];
    
    // Filtro por categoría
    const filterCategoria = document.getElementById('filter-categoria');
    if (filterCategoria && filterCategoria.value !== 'todas') {
        filteredGastos = filteredGastos.filter(g => g.categoria === filterCategoria.value);
    }
    
    // Filtro por mes
    const filterMes = document.getElementById('filter-mes');
    if (filterMes && filterMes.value) {
        filteredGastos = filteredGastos.filter(g => {
            // Si el gasto tiene campo 'mes', usarlo directamente
            if (g.mes) {
                return g.mes === filterMes.value;
            }
            // Si tiene 'fecha', extraer el mes
            if (g.fecha) {
                const gastoDate = new Date(g.fecha);
                const gastoMes = `${gastoDate.getFullYear()}-${String(gastoDate.getMonth() + 1).padStart(2, '0')}`;
                return gastoMes === filterMes.value;
            }
            return false;
        });
    }
    
    if (filteredGastos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No hay gastos que coincidan con los filtros</td></tr>';
        // Mostrar la sección si hay gastos en total (aunque no coincidan con filtros)
        if (expensesSection && gastos.length > 0) {
            expensesSection.style.display = 'block';
        } else if (expensesSection) {
            expensesSection.style.display = 'none';
        }
        // Actualizar total
        document.getElementById('total-gastos').textContent = formatCurrency(0);
        return;
    }

    // Mostrar la sección si hay gastos
    if (expensesSection) {
        expensesSection.style.display = 'block';
    }

    // Ordenar por mes (más recientes primero)
    filteredGastos.sort((a, b) => {
        const mesA = a.mes || (a.fecha ? new Date(a.fecha).toISOString().substring(0, 7) : '');
        const mesB = b.mes || (b.fecha ? new Date(b.fecha).toISOString().substring(0, 7) : '');
        return mesB.localeCompare(mesA); // Ordenar descendente (más reciente primero)
    });

    // Formatear mes para mostrar
    function formatMonth(mesString) {
        if (!mesString) return '-';
        // Formato puede ser YYYY-MM o una fecha ISO
        if (mesString.includes('-') && mesString.length === 7) {
            const [year, month] = mesString.split('-');
            const date = new Date(year, parseInt(month) - 1, 1);
            return date.toLocaleDateString('es-CO', { 
                year: 'numeric', 
                month: 'long'
            });
        }
        // Si es una fecha ISO, extraer mes
        const date = new Date(mesString);
        return date.toLocaleDateString('es-CO', { 
            year: 'numeric', 
            month: 'long'
        });
    }

    // Obtener nombre de categoría en español
    function getCategoriaName(categoria) {
        const nombres = {
            'necesidades': 'Necesidades',
            'ocio': 'Ocio',
            'ahorro': 'Ahorro'
        };
        return nombres[categoria] || categoria;
    }

    tbody.innerHTML = filteredGastos.map(gasto => `
        <tr>
            <td>${formatMonth(gasto.mes || gasto.fecha)}</td>
            <td>${gasto.concepto}</td>
            <td>${formatCurrency(gasto.pago)}</td>
            <td><span class="categoria-badge categoria-${gasto.categoria}">${getCategoriaName(gasto.categoria)}</span></td>
            <td>${gasto.observaciones || '-'}</td>
            <td>
                <span class="status-badge ${gasto.pagado ? 'pagado' : 'pendiente'}">
                    ${gasto.pagado ? 'Pagado' : 'Pendiente'}
                </span>
            </td>
            <td>
                <button class="btn-edit" onclick="editGasto('${gasto.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-danger" onclick="deleteGasto('${gasto.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');

    // Calcular total de gastos filtrados (siempre mostrar, incluso si es 0)
    const totalGastos = filteredGastos.length > 0 ? filteredGastos.reduce((sum, gasto) => sum + (gasto.pago || 0), 0) : 0;
    const totalGastosElement = document.getElementById('total-gastos');
    if (totalGastosElement) {
        totalGastosElement.textContent = formatCurrency(totalGastos);
    }
    
    // Actualizar resumen de categoría si hay un filtro activo (siempre mostrar, incluso si es 0)
    if (window.currentCategoryFilter && window.currentCategoryFilter !== 'todas') {
        const categoryTotalElement = document.getElementById('category-total-amount');
        if (categoryTotalElement) {
            categoryTotalElement.textContent = formatCurrency(totalGastos);
        }
    }
}

// Manejar envío de configuración
async function handleConfigSubmit(e) {
    e.preventDefault();

    const salarioMensual = parseFloat(document.getElementById('salario-mensual').value);
    const necesidades = parseFloat(document.getElementById('necesidades-pct').value);
    const ocio = parseFloat(document.getElementById('ocio-pct').value);
    const ahorro = parseFloat(document.getElementById('ahorro-pct').value);

    if (necesidades + ocio + ahorro !== 100) {
        showNotification('Los porcentajes deben sumar 100%', 'error');
        return;
    }

    try {
        // Guardar salario
        await fetch(`${API_URL}/salario`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'user-id': currentUser.id
            },
            body: JSON.stringify({ salarioMensual })
        });

        // Guardar porcentajes
        await fetch(`${API_URL}/porcentajes`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'user-id': currentUser.id
            },
            body: JSON.stringify({ necesidades, ocio, ahorro })
        });

        showNotification('Configuración guardada exitosamente', 'success');
        loadData();
        showPage('dashboard');
    } catch (error) {
        console.error('Error guardando configuración:', error);
        showNotification('Error al guardar la configuración', 'error');
    }
}

// Validar porcentajes
function validatePercentages() {
    const necesidades = parseFloat(document.getElementById('necesidades-pct').value) || 0;
    const ocio = parseFloat(document.getElementById('ocio-pct').value) || 0;
    const ahorro = parseFloat(document.getElementById('ahorro-pct').value) || 0;
    const total = necesidades + ocio + ahorro;

    const warning = document.getElementById('percentage-warning');
    if (total !== 100) {
        warning.textContent = `Los porcentajes suman ${total}%. Deben sumar 100%.`;
        warning.style.display = 'block';
    } else {
        warning.textContent = '';
        warning.style.display = 'none';
    }
}

// Manejar envío de gasto
async function handleGastoSubmit(e) {
    e.preventDefault();

    const concepto = document.getElementById('concepto').value;
    const pago = parseFloat(document.getElementById('pago').value);
    const categoria = document.getElementById('categoria').value;
    const observaciones = document.getElementById('observaciones').value;
    const pagado = document.getElementById('pagado').checked;
    const mes = document.getElementById('mes').value;

    // Guardar el mes seleccionado (formato YYYY-MM)
    const mesGasto = mes || new Date().toISOString().substring(0, 7);

    try {
        if (currentEditingId) {
            // Actualizar gasto existente
            await fetch(`${API_URL}/gastos/${currentEditingId}`, {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    'user-id': currentUser.id
                },
                body: JSON.stringify({ concepto, pago, categoria, observaciones, pagado, mes: mesGasto })
            });
            showNotification('Gasto actualizado exitosamente', 'success');
            currentEditingId = null;
        } else {
            // Crear nuevo gasto
            await fetch(`${API_URL}/gastos`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'user-id': currentUser.id
                },
                body: JSON.stringify({ concepto, pago, categoria, observaciones, pagado, mes: mesGasto })
            });
            showNotification('Gasto agregado exitosamente', 'success');
        }

        // Limpiar formulario y restablecer mes
        document.getElementById('gasto-form').reset();
        const mesInput = document.getElementById('mes');
        if (mesInput) {
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            mesInput.value = `${year}-${month}`;
        }
        loadData();
        loadAllExpenses();
    } catch (error) {
        console.error('Error guardando gasto:', error);
        showNotification('Error al guardar el gasto', 'error');
    }
}

// Cargar todos los gastos
async function loadAllExpenses() {
    if (!currentUser) return;

    try {
        const response = await fetch(`${API_URL}/finanzas`, {
            headers: {
                'user-id': currentUser.id
            }
        });
        const data = await response.json();
        const gastos = data.gastos || [];

        const container = document.getElementById('all-expenses-list');
        
        if (gastos.length === 0) {
            container.innerHTML = '<p class="empty-state">No hay gastos registrados</p>';
            return;
        }

        container.innerHTML = gastos.reverse().map(gasto => `
            <div class="expense-item">
                <div class="expense-item-info">
                    <div class="expense-item-concepto">${gasto.concepto}</div>
                    <div class="expense-item-details">
                        ${gasto.observaciones || 'Sin observaciones'} | 
                        Categoría: ${gasto.categoria} | 
                        <span class="status-badge ${gasto.pagado ? 'pagado' : 'pendiente'}">
                            ${gasto.pagado ? 'Pagado' : 'Pendiente'}
                        </span>
                    </div>
                </div>
                <div class="expense-item-actions">
                    <span class="expense-item-amount">${formatCurrency(gasto.pago)}</span>
                    <button class="btn-edit" onclick="editGasto('${gasto.id}')">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button class="btn-danger" onclick="deleteGasto('${gasto.id}')">
                        <i class="fas fa-trash"></i> Eliminar
                    </button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error cargando gastos:', error);
    }
}

// Editar gasto
async function editGasto(id) {
    if (!currentUser) return;

    try {
        const response = await fetch(`${API_URL}/finanzas`, {
            headers: {
                'user-id': currentUser.id
            }
        });
        const data = await response.json();
        const gasto = data.gastos.find(g => g.id === id);

        if (gasto) {
            currentEditingId = id;
            document.getElementById('concepto').value = gasto.concepto;
            document.getElementById('pago').value = gasto.pago;
            document.getElementById('categoria').value = gasto.categoria;
            document.getElementById('observaciones').value = gasto.observaciones || '';
            document.getElementById('pagado').checked = gasto.pagado;
            
            // Establecer mes (si tiene campo mes, usarlo; si no, extraer de fecha)
            const mesInput = document.getElementById('mes');
            if (mesInput) {
                if (gasto.mes) {
                    mesInput.value = gasto.mes;
                } else if (gasto.fecha) {
                    const fecha = new Date(gasto.fecha);
                    const year = fecha.getFullYear();
                    const month = String(fecha.getMonth() + 1).padStart(2, '0');
                    mesInput.value = `${year}-${month}`;
                } else {
                    const today = new Date();
                    const year = today.getFullYear();
                    const month = String(today.getMonth() + 1).padStart(2, '0');
                    mesInput.value = `${year}-${month}`;
                }
            }

            // Ir a la página de gastos y hacer scroll al formulario
            showPage('gastos');
            document.getElementById('gasto-form').scrollIntoView({ behavior: 'smooth' });
        }
    } catch (error) {
        console.error('Error cargando gasto:', error);
        showNotification('Error al cargar el gasto', 'error');
    }
}

// Eliminar gasto
async function deleteGasto(id) {
    if (!confirm('¿Estás segura de que quieres eliminar este gasto?')) {
        return;
    }

    try {
        await fetch(`${API_URL}/gastos/${id}`, {
            method: 'DELETE',
            headers: {
                'user-id': currentUser.id
            }
        });

        showNotification('Gasto eliminado exitosamente', 'success');
        loadData();
        loadAllExpenses();
    } catch (error) {
        console.error('Error eliminando gasto:', error);
        showNotification('Error al eliminar el gasto', 'error');
    }
}

// Formatear moneda
function formatCurrency(amount) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

// Mostrar notificación
function showNotification(message, type = 'info') {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10B981' : type === 'error' ? '#EF4444' : '#8B5CF6'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Agregar animaciones CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
