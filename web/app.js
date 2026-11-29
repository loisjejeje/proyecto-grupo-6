const KEY = 'gestorProyectos';
const MAX_LOG = 200; // límite de historial/notificaciones
const FINAL_RE = /^(terminada|completada|finalizada|hecho|done)$/i; // estados "finales"
const PERMISOS = {
  Administrador: 'Crear/editar proyectos, gestionar equipo, tablero y reportes',
  Líder: 'Gestionar estados, asignar tareas y revisar reportes',
  Colaborador: 'Mover tareas asignadas y registrar horas trabajadas'
};

const $ = id => document.getElementById(id);
const hoy = () => new Date().toLocaleDateString('en-CA'); // AAAA-MM-DD en hora local
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

// ===== 1. Datos =====
function cargarDatos() {
  try {
    const app = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(app?.organizations)) {
      app.organizations.forEach(o => {
        ['members', 'states', 'tasks', 'notifications', 'history', 'burndown'].forEach(k => o[k] ||= []);
        o.github ||= null;
        o.states.forEach(s => { s.isDone ??= FINAL_RE.test(s.name.trim()); }); // compatibilidad
      });
      return app;
    }
  } catch (e) { console.error('Error al cargar:', e); }
  return { organizations: [], activeOrgId: null };
}

const appData = cargarDatos();

function guardarDatos() {
  try { localStorage.setItem(KEY, JSON.stringify(appData)); }
  catch (e) { console.error('Error al guardar:', e); alert('No se pudieron guardar los datos.'); }
}

const getActiveOrg = () => appData.organizations.find(o => o.id === appData.activeOrgId) || null;

const tareaCompletada = (org, t) => !!org.states.find(s => s.id === t.stateId)?.isDone;
const pendientes = org => org.tasks.filter(t => !tareaCompletada(org, t)).length;

// ===== 2. Historial y burndown (se guardan en renderAll) =====
function logEvent(org, message, notify = true) {
  const time = new Date().toLocaleString();
  org.history.unshift(`[${time}] ${message}`);
  if (notify) org.notifications.unshift({ text: message, time, read: false });
  org.history.length = Math.min(org.history.length, MAX_LOG);
  org.notifications.length = Math.min(org.notifications.length, MAX_LOG);
}

// Un registro por día con las tareas pendientes
function registrarBurndown(org) {
  if (!org) return;
  const fecha = hoy(), p = pendientes(org);
  const reg = org.burndown.find(r => r.fecha === fecha);
  if (reg) reg.pendientes = p;
  else org.burndown.push({ fecha, pendientes: p });
  org.burndown.sort((a, b) => a.fecha.localeCompare(b.fecha));
}

// ===== 3. Elementos y modales =====
const orgSelect = $('orgSelect'), btnNewMember = $('btnNewMember'), btnNewState = $('btnNewState'), btnNewTask = $('btnNewTask');
const navTabs = $('navTabs'), emptyState = $('emptyState'), ghStatus = $('ghStatus');

const openModal = id => $(id).classList.add('open');
const closeModal = id => $(id).classList.remove('open');

document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => closeModal(b.dataset.close)));
$('btnNewOrg').addEventListener('click', () => openModal('modalOrg'));
btnNewMember.addEventListener('click', () => openModal('modalMember'));
btnNewState.addEventListener('click', () => openModal('modalState'));
btnNewTask.addEventListener('click', () => {
  const org = getActiveOrg();
  const sel = $('taskAssigneeSelect');
  sel.innerHTML = '';
  if (org.members.length === 0) sel.add(new Option('Sin asignar (agrega miembros en Equipo)', 'Sin asignar'));
  org.members.forEach(m => sel.add(new Option(`${m.name} - ${m.role}`, `${m.name} (${m.role})`)));
  openModal('modalTask');
});

// Pestañas: solo cambia la activa y vuelve a renderizar
document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
  renderAll();
}));

// ===== 4. Formularios =====
// Maneja submit: valida org activa, ejecuta fn (false = cancelar), limpia y renderiza
function onSubmit(formId, modalId, fn, needsOrg = true) {
  $(formId).addEventListener('submit', e => {
    e.preventDefault();
    const org = getActiveOrg();
    if (needsOrg && !org) return;
    if (fn(org) === false) return;
    $(formId).reset();
    closeModal(modalId);
    renderAll();
  });
}

onSubmit('formOrg', 'modalOrg', () => {
  const name = $('orgNameInput').value.trim();
  if (!name) return false;
  const org = { id: 'org_' + Date.now(), name, members: [], states: [], tasks: [], notifications: [], history: [], github: null, burndown: [] };
  appData.organizations.push(org);
  appData.activeOrgId = org.id;
  logEvent(org, `Organización "${name}" creada.`);
}, false);

onSubmit('formMember', 'modalMember', org => {
  const name = $('memberNameInput').value.trim();
  const email = $('memberEmailInput').value.trim();
  const role = $('memberRoleInput').value;
  if (!name || !email) return false;
  org.members.push({ id: 'mem_' + Date.now(), name, email, role });
  logEvent(org, `Miembro agregado: ${name} (${role}).`);
});

onSubmit('formState', 'modalState', org => {
  const name = $('stateNameInput').value.trim();
  if (!name) return false;
  org.states.push({ id: 'st_' + Date.now(), name, isDone: FINAL_RE.test(name) });
  registrarBurndown(org); // un estado final nuevo puede cambiar los pendientes
  logEvent(org, `Columna de estado creada: "${name}".`);
});

onSubmit('formTask', 'modalTask', org => {
  const title = $('taskTitleInput').value.trim();
  const estHours = parseInt($('taskEstHoursInput').value, 10);
  if (!title || !(estHours >= 1 && estHours <= 100)) return alert('Ingresa un título y horas estimadas válidas.'), false;
  const assignee = $('taskAssigneeSelect').value;
  org.tasks.push({
    id: 'tsk_' + Date.now(), title, assignee,
    priority: $('taskPriorityInput').value,
    estHours, loggedHours: 0, stateId: org.states[0].id
  });
  registrarBurndown(org);
  logEvent(org, `Tarea creada: "${title}" asignada a ${assignee}.`);
});

$('btnMarkRead').addEventListener('click', () => {
  getActiveOrg()?.notifications.forEach(n => { n.read = true; });
  renderAll();
});

// GitHub (sin modal, valida la URL)
$('formGithub').addEventListener('submit', e => {
  e.preventDefault();
  const org = getActiveOrg();
  if (!org) return;
  const branch = $('ghBranchInput').value.trim();
  let url;
  try { url = new URL($('ghRepoInput').value.trim()); } catch { return alert('Ingresa una URL válida de GitHub.'); }
  if (url.protocol !== 'https:' || url.hostname !== 'github.com' || !/^\/[^/]+\/[^/]+\/?$/.test(url.pathname))
    return alert('Ingresa una URL de repositorio válida de GitHub.');
  const clean = url.href.replace(/\/$/, '');
  org.github = { url: clean, branch, syncedAt: new Date().toLocaleString() };
  logEvent(org, `Repositorio GitHub vinculado (${branch}): ${clean}`);
  renderAll();
});

orgSelect.addEventListener('change', e => {
  appData.activeOrgId = e.target.value || null;
  renderAll();
});

// ===== 5. Renderizado =====
function renderAll() {
  const orgs = appData.organizations;
  const org = orgs.length ? (getActiveOrg() || orgs[0]) : null;
  appData.activeOrgId = org?.id ?? null;

  orgSelect.innerHTML = '';
  if (!org) orgSelect.add(new Option('-- Sin organizaciones --', ''));
  orgs.forEach(o => orgSelect.add(new Option(o.name, o.id, false, o === org)));

  emptyState.style.display = org ? 'none' : 'block';
  navTabs.style.display = org ? 'flex' : 'none';
  btnNewMember.disabled = btnNewState.disabled = !org;
  btnNewTask.disabled = !org || org.states.length === 0;

  // Muestra solo la vista activa
  const activeView = document.querySelector('.tab.active').dataset.tab;
  document.querySelectorAll('.view-section').forEach(v => { v.style.display = org && v.id === activeView ? 'block' : 'none'; });

  if (org) { renderBoard(org); renderTeam(org); renderReports(org); renderActivity(org); }
  renderGithub(org);
  guardarDatos();
}

// Tablero Kanban
function renderBoard(org) {
  $('boardTitle').textContent = `Tablero de ${org.name}`;
  const est = org.tasks.reduce((s, t) => s + t.estHours, 0);
  const log = org.tasks.reduce((s, t) => s + t.loggedHours, 0);
  $('timeSummary').textContent = `Horas registradas: ${log}h / ${est}h estimadas`;

  const cols = $('boardColumns');
  cols.innerHTML = '';
  $('noStatesMsg').style.display = org.states.length ? 'none' : 'block';

  org.states.forEach(state => {
    const tasks = org.tasks.filter(t => t.stateId === state.id);
    const col = el('div', 'column');
    col.appendChild(el('h3', '', `${state.name} (${tasks.length})`));

    tasks.forEach(task => {
      const card = el('div', 'task-card');
      const meta = el('div', 'task-meta');
      meta.innerHTML = `Prioridad: <strong>${esc(task.priority)}</strong> | Resp: ${esc(task.assignee)}<br>
        Tiempo: <strong>${task.loggedHours}h</strong> / ${task.estHours}h est.`;

      // Mover tarea de columna
      const select = el('select');
      org.states.forEach(s => select.add(new Option(`Mover a: ${s.name}`, s.id, false, s.id === task.stateId)));
      select.addEventListener('change', e => {
        const target = org.states.find(s => s.id === e.target.value);
        if (!target) return;
        task.stateId = target.id;
        registrarBurndown(org);
        logEvent(org, `Tarea "${task.title}" movida a "${target.name}".`);
        renderAll();
      });

      // Registrar +1h
      const btn = el('button', 'btn small', '+1h');
      btn.addEventListener('click', () => {
        task.loggedHours++;
        logEvent(org, `+1h registrada en "${task.title}" (Total: ${task.loggedHours}h).`, false);
        renderAll();
      });

      const footer = el('div', 'task-footer');
      footer.append(select, btn);
      card.append(el('h4', '', task.title), meta, footer);
      col.appendChild(card);
    });
    cols.appendChild(col);
  });
}

// Equipo y roles
function renderTeam(org) {
  $('countMembers').textContent = org.members.length;
  $('teamTableBody').innerHTML = org.members.length
    ? org.members.map(m => `<tr><td>${esc(m.name)}</td><td>${esc(m.email)}</td><td><strong>${esc(m.role)}</strong></td><td>${esc(PERMISOS[m.role])}</td></tr>`).join('')
    : '<tr><td colspan="4">No hay miembros registrados en esta organización.</td></tr>';
}

// Reportes
function renderReports(org) {
  const total = org.tasks.length;
  const done = total - pendientes(org);
  $('kpiTotal').textContent = total;
  $('kpiDone').textContent = done;
  $('kpiPercent').textContent = (total ? Math.round(done / total * 100) : 0) + '%';
  $('kpiHours').textContent = org.tasks.reduce((s, t) => s + t.loggedHours, 0) + 'h';
  drawBurndown(org);
}

// Gráfico burndown en canvas
function drawBurndown(org) {
  const c = $('burndownCanvas'), ctx = c.getContext('2d');
  const p = 40, w = c.width - 2 * p, h = c.height - 2 * p;
  const total = org.tasks.length, pend = pendientes(org);
  ctx.clearRect(0, 0, c.width, c.height);

  // Historial + punto de hoy (copia, sin modificar los datos guardados)
  const reg = org.burndown.filter(r => r.fecha !== hoy()).concat({ fecha: hoy(), pendientes: pend })
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
  const max = Math.max(total, 5, ...reg.map(r => r.pendientes));
  const X = i => reg.length === 1 ? p : p + i / (reg.length - 1) * w;
  const Y = v => p + h - v / max * h;

  // Ejes
  ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(p, p); ctx.lineTo(p, p + h); ctx.lineTo(p + w, p + h); ctx.stroke();

  // Línea ideal
  ctx.setLineDash([5, 5]);
  ctx.beginPath(); ctx.moveTo(p, Y(total)); ctx.lineTo(p + w, p + h); ctx.stroke();
  ctx.setLineDash([]);

  // Línea real y puntos
  ctx.strokeStyle = ctx.fillStyle = '#2563eb'; ctx.lineWidth = 3;
  ctx.beginPath();
  reg.forEach((r, i) => (i ? ctx.lineTo(X(i), Y(r.pendientes)) : ctx.moveTo(X(i), Y(r.pendientes))));
  ctx.stroke();
  reg.forEach((r, i) => { ctx.beginPath(); ctx.arc(X(i), Y(r.pendientes), 3.5, 0, Math.PI * 2); ctx.fill(); });

  // Etiquetas
  ctx.fillStyle = '#1e293b'; ctx.font = '12px Segoe UI';
  ctx.fillText(`Inicio (${total} tareas)`, p + 6, p + 14);
  ctx.fillText(`Actual (${pend} pendientes)`, p + w - 160, p + h - 10);
}

// Notificaciones e historial
function renderActivity(org) {
  $('countNotif').textContent = org.notifications.filter(n => !n.read).length;
  const fill = (id, items, empty, build) => {
    const ul = $(id);
    ul.innerHTML = '';
    if (!items.length) return ul.appendChild(el('li', '', empty));
    items.forEach(i => ul.appendChild(build(i)));
  };
  fill('notifList', org.notifications, 'Sin notificaciones nuevas.',
    n => el('li', n.read ? '' : 'unread', `[${n.time}] ${n.text}`));
  fill('historyList', org.history, 'Sin registros de actividad.', h => el('li', '', h));
}

// GitHub (org puede ser null)
function renderGithub(org) {
  const gh = org?.github;
  ghStatus.textContent = gh ? `GitHub: ${gh.branch}` : 'GitHub: Sin vincular';
  ghStatus.classList.toggle('connected', !!gh);
  $('ghInfoBox').style.display = gh ? 'block' : 'none';
  if (!gh) return;
  $('ghLink').href = $('ghLink').textContent = gh.url;
  $('ghActiveBranch').textContent = gh.branch;
  $('ghLastSync').textContent = gh.syncedAt;
}

// ===== 6. Inicio =====
registrarBurndown(getActiveOrg());
renderAll();