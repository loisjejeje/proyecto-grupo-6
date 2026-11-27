const STORAGE_KEY = 'gestorProyectos';

// ============================================
// 1. DATOS Y ALMACENAMIENTO
// ============================================

function cargarDatos() {
    try {
        const datos = localStorage.getItem(STORAGE_KEY);

        if (datos) {
            const app = JSON.parse(datos);

            if (Array.isArray(app.organizations)) {
                app.organizations.forEach(org => {
                    org.members ||= [];
                    org.states ||= [];
                    org.tasks ||= [];
                    org.notifications ||= [];
                    org.history ||= [];
                    org.burndown ||= [];
                    org.github ||= null;

                    // Compatibilidad con estados anteriores
                    org.states.forEach(state => {
                        if (state.isDone === undefined) {
                            state.isDone =
                                /^(terminada|completada)$/i.test(
                                    state.name.trim()
                                );
                        }
                    });
                });

                return app;
            }
        }
    } catch (error) {
        console.error('Error al cargar los datos:', error);
    }

    return {
        organizations: [],
        activeOrgId: null
    };
}

const appData = cargarDatos();

function guardarDatos() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(appData)
        );
    } catch (error) {
        console.error('Error al guardar los datos:', error);
        alert('No se pudieron guardar los datos.');
    }
}

function getActiveOrg() {
    return appData.organizations.find(
        org => org.id === appData.activeOrgId
    ) || null;
}

// Evitar que los datos ingresados se interpreten como HTML
function escaparHTML(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[caracter]);
}

function esEstadoFinal(state) {
    return state.isDone === true;
}

function tareaCompletada(org, task) {
    const estado = org.states.find(
        state => state.id === task.stateId
    );

    return estado ? esEstadoFinal(estado) : false;
}

// ============================================
// 2. REGISTRO DE ACTIVIDAD
// ============================================

function logEvent(org, message, notify = true) {
    const timestamp = new Date().toLocaleString();

    org.history.unshift(`[${timestamp}] ${message}`);

    if (notify) {
        org.notifications.unshift({
            text: message,
            time: timestamp,
            read: false
        });
    }

    guardarDatos();
}

// ============================================
// 3. REGISTRO DEL BURNDOWN
// ============================================

function registrarBurndown(org) {
    if (!org) return;

    const fecha = new Date().toISOString().split('T')[0];

    const pendientes = org.tasks.filter(
        task => !tareaCompletada(org, task)
    ).length;

    const registro = org.burndown.find(
        item => item.fecha === fecha
    );

    if (registro) {
        registro.pendientes = pendientes;
    } else {
        org.burndown.push({
            fecha,
            pendientes
        });
    }

    org.burndown.sort(
        (a, b) => a.fecha.localeCompare(b.fecha)
    );

    guardarDatos();
}

// ============================================
// 4. ELEMENTOS DEL DOM
// ============================================

const orgSelect = document.getElementById('orgSelect');
const btnNewOrg = document.getElementById('btnNewOrg');
const btnNewMember = document.getElementById('btnNewMember');
const btnNewState = document.getElementById('btnNewState');
const btnNewTask = document.getElementById('btnNewTask');
const navTabs = document.getElementById('navTabs');
const emptyState = document.getElementById('emptyState');
const ghStatus = document.getElementById('ghStatus');

// ============================================
// 5. MODALES
// ============================================

function openModal(id) {
    document.getElementById(id).classList.add('open');
}

function closeModal(id) {
    document.getElementById(id).classList.remove('open');
}

document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => {
        closeModal(btn.dataset.close);
    });
});

btnNewOrg.addEventListener('click', () => {
    openModal('modalOrg');
});

btnNewMember.addEventListener('click', () => {
    if (getActiveOrg()) openModal('modalMember');
});

btnNewState.addEventListener('click', () => {
    if (getActiveOrg()) openModal('modalState');
});

btnNewTask.addEventListener('click', () => {
    const org = getActiveOrg();

    if (!org || org.states.length === 0) {
        alert('Primero debes crear un estado.');
        return;
    }

    populateAssigneeSelect();
    openModal('modalTask');
});

// ============================================
// 6. PESTAÑAS
// ============================================

document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => {
            t.classList.remove('active');
        });

        tab.classList.add('active');

        document.querySelectorAll('.view-section').forEach(view => {
            view.style.display = 'none';
        });

        const vista = document.getElementById(tab.dataset.tab);

        if (vista) {
            vista.style.display = 'block';
        }

        const org = getActiveOrg();

        if (org) {
            if (tab.dataset.tab === 'reportsView') {
                renderReports();
            }

            if (tab.dataset.tab === 'boardView') {
                renderBoard(org);
            }
        }
    });
});

// ============================================
// 7. CREAR ORGANIZACIÓN
// ============================================

document.getElementById('formOrg').addEventListener('submit', e => {
    e.preventDefault();

    const name = document.getElementById('orgNameInput').value.trim();

    if (!name) return;

    const newOrg = {
        id: 'org_' + Date.now(),
        name,
        members: [],
        states: [],
        tasks: [],
        notifications: [],
        history: [],
        github: null,
        burndown: []
    };

    appData.organizations.push(newOrg);
    appData.activeOrgId = newOrg.id;

    logEvent(newOrg, `Organización "${name}" creada.`);

    document.getElementById('formOrg').reset();

    closeModal('modalOrg');

    guardarDatos();
    renderAll();
});

orgSelect.addEventListener('change', e => {
    appData.activeOrgId = e.target.value || null;

    guardarDatos();
    renderAll();
});

// ============================================
// 8. AGREGAR MIEMBROS Y ROLES
// ============================================

const PERMISSIONS_BY_ROLE = {
    Administrador: 'Crear/editar proyectos, gestionar equipo, tablero y reportes',
    Líder: 'Gestionar estados, asignar tareas y revisar reportes',
    Colaborador: 'Mover tareas asignadas y registrar horas trabajadas'
};

document.getElementById('formMember').addEventListener('submit', e => {
    e.preventDefault();

    const org = getActiveOrg();

    if (!org) return;

    const name = document.getElementById('memberNameInput').value.trim();
    const email = document.getElementById('memberEmailInput').value.trim();
    const role = document.getElementById('memberRoleInput').value;

    if (!name || !email) return;

    org.members.push({
        id: 'mem_' + Date.now(),
        name,
        email,
        role
    });

    logEvent(org, `Miembro agregado: ${name} (${role}).`);

    document.getElementById('formMember').reset();

    closeModal('modalMember');

    guardarDatos();
    renderAll();
});

// ============================================
// 9. SELECCIONAR RESPONSABLE DE TAREA
// ============================================

function populateAssigneeSelect() {
    const org = getActiveOrg();
    const select = document.getElementById('taskAssigneeSelect');

    select.innerHTML = '';

    if (!org || org.members.length === 0) {
        const opt = document.createElement('option');

        opt.value = 'Sin asignar';
        opt.textContent = 'Sin asignar (agrega miembros en Equipo)';

        select.appendChild(opt);
        return;
    }

    org.members.forEach(member => {
        const opt = document.createElement('option');

        opt.value = `${member.name} (${member.role})`;
        opt.textContent = `${member.name} - ${member.role}`;

        select.appendChild(opt);
    });
}

// ============================================
// 10. CREAR ESTADOS
// ============================================

document.getElementById('formState').addEventListener('submit', e => {
    e.preventDefault();

    const org = getActiveOrg();

    if (!org) return;

    const name = document.getElementById('stateNameInput').value.trim();

    if (!name) return;

    const isDone = /^(terminada|completada)$/i.test(name);

    org.states.push({
        id: 'st_' + Date.now(),
        name,
        isDone
    });

    logEvent(org, `Columna de estado creada: "${name}".`);

    document.getElementById('formState').reset();

    closeModal('modalState');

    guardarDatos();
    renderAll();
});

// ============================================
// 11. CREAR TAREAS
// ============================================

document.getElementById('formTask').addEventListener('submit', e => {
    e.preventDefault();

    const org = getActiveOrg();

    if (!org || org.states.length === 0) {
        alert('Primero debes crear un estado.');
        return;
    }

    const title = document.getElementById('taskTitleInput').value.trim();
    const assignee = document.getElementById('taskAssigneeSelect').value;
    const priority = document.getElementById('taskPriorityInput').value;

    const estHours = parseInt(
        document.getElementById('taskEstHoursInput').value,
        10
    );

    if (!title || !Number.isInteger(estHours) || estHours < 1 || estHours > 100) {
        alert('Ingresa un título y horas estimadas válidas.');
        return;
    }

    org.tasks.push({
        id: 'tsk_' + Date.now(),
        title,
        assignee,
        priority,
        estHours,
        loggedHours: 0,
        stateId: org.states[0].id
    });

    registrarBurndown(org);

    logEvent(org, `Tarea creada: "${title}" asignada a ${assignee}.`);

    document.getElementById('formTask').reset();

    closeModal('modalTask');

    guardarDatos();
    renderAll();
});

// ============================================
// 12. MARCAR NOTIFICACIONES COMO LEÍDAS
// ============================================

document.getElementById('btnMarkRead').addEventListener('click', () => {
    const org = getActiveOrg();

    if (!org) return;

    org.notifications.forEach(notification => {
        notification.read = true;
    });

    guardarDatos();
    renderAll();
});

// ============================================
// 13. VINCULAR REPOSITORIO GITHUB
// ============================================

document.getElementById('formGithub').addEventListener('submit', e => {
    e.preventDefault();

    const org = getActiveOrg();

    if (!org) return;

    const repoUrl = document.getElementById('ghRepoInput').value.trim();
    const branch = document.getElementById('ghBranchInput').value.trim();

    if (!repoUrl || !branch) return;

    let url;

    try {
        url = new URL(repoUrl);
    } catch {
        alert('Ingresa una URL válida de GitHub.');
        return;
    }

    if (
        url.protocol !== 'https:' ||
        url.hostname !== 'github.com' ||
        !/^\/[^/]+\/[^/]+\/?$/.test(url.pathname)
    ) {
        alert('Ingresa una URL de repositorio válida de GitHub.');
        return;
    }

    const cleanUrl = url.href.replace(/\/$/, '');

    org.github = {
        url: cleanUrl,
        branch,
        syncedAt: new Date().toLocaleString()
    };

    logEvent(org, `Repositorio GitHub vinculado (${branch}): ${cleanUrl}`);

    guardarDatos();
    renderAll();
});

// ============================================
// 14. RENDERIZADO GENERAL
// ============================================

function renderAll() {
    orgSelect.innerHTML = '';

    if (appData.organizations.length === 0) {
        orgSelect.innerHTML = '<option value="">-- Sin organizaciones --</option>';

        btnNewMember.disabled = true;
        btnNewState.disabled = true;
        btnNewTask.disabled = true;

        navTabs.style.display = 'none';
        emptyState.style.display = 'block';

        document.querySelectorAll('.view-section').forEach(view => {
            view.style.display = 'none';
        });

        ghStatus.textContent = 'GitHub: Sin vincular';
        ghStatus.classList.remove('connected');

        guardarDatos();
        return;
    }

    appData.organizations.forEach(org => {
        const opt = document.createElement('option');

        opt.value = org.id;
        opt.textContent = org.name;

        if (org.id === appData.activeOrgId) {
            opt.selected = true;
        }

        orgSelect.appendChild(opt);
    });

    let org = getActiveOrg();

    if (!org) {
        appData.activeOrgId = appData.organizations[0].id;
        org = getActiveOrg();
    }

    emptyState.style.display = 'none';
    navTabs.style.display = 'flex';

    btnNewMember.disabled = false;
    btnNewState.disabled = false;
    btnNewTask.disabled = org.states.length === 0;

    const activeTab = document.querySelector('.tab.active');
    const activeViewId = activeTab ? activeTab.dataset.tab : 'boardView';

    document.querySelectorAll('.view-section').forEach(view => {
        view.style.display = view.id === activeViewId ? 'block' : 'none';
    });

    renderBoard(org);
    renderTeam(org);
    renderReports();
    renderActivity(org);
    renderGithub(org);

    guardarDatos();
}

// ============================================
// 15. TABLERO KANBAN
// ============================================

function renderBoard(org) {
    document.getElementById('boardTitle').textContent = `Tablero de ${org.name}`;

    const totalEst = org.tasks.reduce(
        (sum, task) => sum + task.estHours,
        0
    );

    const totalLogged = org.tasks.reduce(
        (sum, task) => sum + task.loggedHours,
        0
    );

    document.getElementById('timeSummary').textContent =
        `Horas registradas: ${totalLogged}h / ${totalEst}h estimadas`;

    const boardColumns = document.getElementById('boardColumns');
    const noStatesMsg = document.getElementById('noStatesMsg');

    boardColumns.innerHTML = '';

    if (org.states.length === 0) {
        noStatesMsg.style.display = 'block';
        return;
    }

    noStatesMsg.style.display = 'none';

    org.states.forEach(state => {
        const stateTasks = org.tasks.filter(
            task => task.stateId === state.id
        );

        const col = document.createElement('div');
        col.className = 'column';

        const heading = document.createElement('h3');

        heading.textContent = `${state.name} (${stateTasks.length})`;

        col.appendChild(heading);

        stateTasks.forEach(task => {
            const card = document.createElement('div');

            card.className = 'task-card';

            const title = document.createElement('h4');
            title.textContent = task.title;

            const meta = document.createElement('div');

            meta.className = 'task-meta';

            meta.innerHTML = `
                Prioridad: <strong>${escaparHTML(task.priority)}</strong>
                | Resp: ${escaparHTML(task.assignee)}
                <br>
                Tiempo: <strong>${task.loggedHours}h</strong>
                / ${task.estHours}h est.
            `;

            const footer = document.createElement('div');
            footer.className = 'task-footer';

            const select = document.createElement('select');
            select.dataset.task = task.id;

            org.states.forEach(s => {
                const option = document.createElement('option');

                option.value = s.id;
                option.textContent = `Mover a: ${s.name}`;

                if (s.id === task.stateId) {
                    option.selected = true;
                }

                select.appendChild(option);
            });

            select.addEventListener('change', e => {
                const targetState = org.states.find(
                    s => s.id === e.target.value
                );

                if (!targetState) return;

                task.stateId = targetState.id;

                registrarBurndown(org);

                logEvent(
                    org,
                    `Tarea "${task.title}" movida a "${targetState.name}".`
                );

                renderAll();
            });

            const btnLog = document.createElement('button');

            btnLog.className = 'btn small';
            btnLog.textContent = '+1h';

            btnLog.addEventListener('click', () => {
                task.loggedHours += 1;

                logEvent(
                    org,
                    `+1h registrada en "${task.title}" (Total: ${task.loggedHours}h).`,
                    false
                );

                renderAll();
            });

            footer.appendChild(select);
            footer.appendChild(btnLog);

            card.appendChild(title);
            card.appendChild(meta);
            card.appendChild(footer);

            col.appendChild(card);
        });

        boardColumns.appendChild(col);
    });
}

// ============================================
// 16. EQUIPO Y ROLES
// ============================================

function renderTeam(org) {
    document.getElementById('countMembers').textContent = org.members.length;

    const tbody = document.getElementById('teamTableBody');

    tbody.innerHTML = '';

    if (org.members.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4">
                    No hay miembros registrados en esta organización.
                </td>
            </tr>
        `;

        return;
    }

    org.members.forEach(member => {
        const tr = document.createElement('tr');

        tr.innerHTML = `
            <td>${escaparHTML(member.name)}</td>
            <td>${escaparHTML(member.email)}</td>
            <td><strong>${escaparHTML(member.role)}</strong></td>
            <td>${escaparHTML(PERMISSIONS_BY_ROLE[member.role] || '')}</td>
        `;

        tbody.appendChild(tr);
    });
}

// ============================================
// 17. REPORTES Y MÉTRICAS
// ============================================

function renderReports() {
    const org = getActiveOrg();

    if (!org) return;

    const total = org.tasks.length;

    const done = org.tasks.filter(
        task => tareaCompletada(org, task)
    ).length;

    const percent = total > 0
        ? Math.round((done / total) * 100)
        : 0;

    const hours = org.tasks.reduce(
        (sum, task) => sum + task.loggedHours,
        0
    );

    document.getElementById('kpiTotal').textContent = total;
    document.getElementById('kpiDone').textContent = done;
    document.getElementById('kpiPercent').textContent = `${percent}%`;
    document.getElementById('kpiHours').textContent = `${hours}h`;

    drawBurndownChart(org);
}

// ============================================
// 18. GRÁFICO BURNDOWN
// ============================================

function drawBurndownChart(org) {
    const canvas = document.getElementById('burndownCanvas');
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const padding = 40;
    const width = canvas.width - padding * 2;
    const height = canvas.height - padding * 2;

    const registros = [...org.burndown];

    const pendientesActuales = org.tasks.filter(
        task => !tareaCompletada(org, task)
    ).length;

    const fechaActual = new Date().toISOString().split('T')[0];

    const registroHoy = registros.find(
        item => item.fecha === fechaActual
    );

    if (registroHoy) {
        registroHoy.pendientes = pendientesActuales;
    } else {
        registros.push({
            fecha: fechaActual,
            pendientes: pendientesActuales
        });
    }

    registros.sort((a, b) => a.fecha.localeCompare(b.fecha));

    const total = org.tasks.length;

    const maxVal = Math.max(
        total,
        ...registros.map(item => item.pendientes),
        5
    );

    // Ejes
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, padding + height);
    ctx.lineTo(padding + width, padding + height);
    ctx.stroke();

    // Línea ideal
    ctx.strokeStyle = '#94a3b8';
    ctx.setLineDash([5, 5]);

    ctx.beginPath();
    ctx.moveTo(padding, padding + height - (total / maxVal) * height);
    ctx.lineTo(padding + width, padding + height);
    ctx.stroke();

    ctx.setLineDash([]);

    // Línea real
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 3;

    ctx.beginPath();

    registros.forEach((registro, index) => {
        const x = registros.length === 1
            ? padding
            : padding + (index / (registros.length - 1)) * width;

        const y = padding + height -
            (registro.pendientes / maxVal) * height;

        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });

    ctx.stroke();

    // Etiquetas
    ctx.fillStyle = '#1e293b';
    ctx.font = '12px Segoe UI';

    ctx.fillText(`Inicio (${total} tareas)`, padding + 6, padding + 14);

    ctx.fillText(
        `Actual (${pendientesActuales} pendientes)`,
        padding + width - 220,
        padding + height - 10
    );
}

// ============================================
// 19. NOTIFICACIONES E HISTORIAL
// ============================================

function renderActivity(org) {
    const unreadCount = org.notifications.filter(
        notification => !notification.read
    ).length;

    document.getElementById('countNotif').textContent = unreadCount;

    const notifList = document.getElementById('notifList');

    notifList.innerHTML = '';

    if (org.notifications.length === 0) {
        notifList.innerHTML = '<li>Sin notificaciones nuevas.</li>';
    } else {
        org.notifications.forEach(notification => {
            const li = document.createElement('li');

            li.className = notification.read ? '' : 'unread';

            li.textContent = `[${notification.time}] ${notification.text}`;

            notifList.appendChild(li);
        });
    }

    const historyList = document.getElementById('historyList');

    historyList.innerHTML = '';

    if (org.history.length === 0) {
        historyList.innerHTML = '<li>Sin registros de actividad.</li>';
    } else {
        org.history.forEach(history => {
            const li = document.createElement('li');

            li.textContent = history;

            historyList.appendChild(li);
        });
    }
}

// ============================================
// 20. INFORMACIÓN DE GITHUB
// ============================================

function renderGithub(org) {
    const infoBox = document.getElementById('ghInfoBox');

    if (!org.github) {
        ghStatus.textContent = 'GitHub: Sin vincular';
        ghStatus.classList.remove('connected');

        infoBox.style.display = 'none';

        return;
    }

    ghStatus.textContent = `GitHub: ${org.github.branch}`;
    ghStatus.classList.add('connected');

    infoBox.style.display = 'block';

    const link = document.getElementById('ghLink');

    link.href = org.github.url;
    link.textContent = org.github.url;

    document.getElementById('ghActiveBranch').textContent =
        org.github.branch;

    document.getElementById('ghLastSync').textContent =
        org.github.syncedAt;
}

// ============================================
// 21. INICIAR EL SISTEMA
// ============================================

registrarBurndown(getActiveOrg());

renderAll();
