const API = "";

let projects = [];
let employees = [];
let tasks = [];


const state = {
  selectedProjectId: null,
  waitModalMode: "add",
  waitModalWaitId: null,
  projectModalMode: "create",
  projectModalProjectId: null,
  taskModalMode: "create",
  taskModalTaskId: null,
  confirmCallback: null,
  editingEmployeeId: null,
};

const els = {
  teamContainer: document.getElementById("teamContainer"),
  openNewEmployeeModalBtn: document.getElementById("openNewEmployeeModalBtn"),
  openNewEmployeeFromSettingsBtn: document.getElementById("openNewEmployeeFromSettingsBtn"),
  newEmployeeModal: document.getElementById("newEmployeeModal"),
  wallOfShame: document.getElementById("wallOfShame"),
  wallSubtitle: document.getElementById("wallSubtitle"),
  projectsList: document.getElementById("projectsList"),
  tasksContainer: document.getElementById("tasksContainer"),
  tasksSub: document.getElementById("tasksSub"),
  openTaskModalBtn: document.getElementById("openTaskModalBtn"),
  openSettingsBtn: document.getElementById("openSettingsBtn"),
  settingsModal: document.getElementById("settingsModal"),
  settingsEmployeeList: document.getElementById("settingsEmployeeList"),
  editEmployeeModal: document.getElementById("editEmployeeModal"),
  editEmployeeSub: document.getElementById("editEmployeeSub"),
  editEmployeeLastName: document.getElementById("editEmployeeLastName"),
  editEmployeeFirstName: document.getElementById("editEmployeeFirstName"),
  editEmployeeDepartment: document.getElementById("editEmployeeDepartment"),
  saveEmployeeBtn: document.getElementById("saveEmployeeBtn"),
  zoneWarnDays: document.getElementById("zoneWarnDays"),
  zoneCritDays: document.getElementById("zoneCritDays"),
  saveZonesBtn: document.getElementById("saveZonesBtn"),
  wallDetailsModal: document.getElementById("wallDetailsModal"),
  wallDetailsSub: document.getElementById("wallDetailsSub"),
  wallDetailsList: document.getElementById("wallDetailsList"),
  llmModal: document.getElementById("llmModal"),
  llmSub: document.getElementById("llmSub"),
  llmText: document.getElementById("llmText"),
  llmCopyBtn: document.getElementById("llmCopyBtn"),
  llmApiKey: document.getElementById("llmApiKey"),
  llmModel: document.getElementById("llmModel"),
  saveLlmBtn: document.getElementById("saveLlmBtn"),
  projectModal: document.getElementById("projectModal"),
  projectModalEyebrow: document.getElementById("projectModalEyebrow"),
  projectModalTitle: document.getElementById("projectModalTitle"),
  projectName: document.getElementById("projectName"),
  projectDescription: document.getElementById("projectDescription"),
  projectLink: document.getElementById("projectLink"),
  projectStatus: document.getElementById("projectStatus"),
  saveProjectBtn: document.getElementById("saveProjectBtn"),
  deleteProjectBtn: document.getElementById("deleteProjectBtn"),
  taskModal: document.getElementById("taskModal"),
  taskModalEyebrow: document.getElementById("taskModalEyebrow"),
  taskModalTitle: document.getElementById("taskModalTitle"),
  taskTitleInput: document.getElementById("taskTitleInput"),
  taskDescriptionInput: document.getElementById("taskDescriptionInput"),
  taskLinkInput: document.getElementById("taskLinkInput"),
  taskDeadlineInput: document.getElementById("taskDeadlineInput"),
  taskOwnerInput: document.getElementById("taskOwnerInput"),
  taskStatusInput: document.getElementById("taskStatusInput"),
  saveTaskBtn: document.getElementById("saveTaskBtn"),
  waitModal: document.getElementById("waitModal"),
  waitModalEyebrow: document.getElementById("waitModalEyebrow"),
  waitModalTitle: document.getElementById("waitModalTitle"),
  waitModalTaskTitle: document.getElementById("waitModalTaskTitle"),
  waitEmployeeSelect: document.getElementById("waitEmployeeSelect"),
  waitStartedAt: document.getElementById("waitStartedAt"),
  waitComment: document.getElementById("waitComment"),
  saveWaitBtn: document.getElementById("saveWaitBtn"),
  confirmModal: document.getElementById("confirmModal"),
  confirmTitle: document.getElementById("confirmTitle"),
  confirmBody: document.getElementById("confirmBody"),
  confirmActionBtn: document.getElementById("confirmActionBtn"),
  confirmCancelBtn: document.getElementById("confirmCancelBtn"),
};


const ZONE_WARN_SEC = 3 * 86400;
const ZONE_CRIT_SEC = 10 * 86400;
let zoneWarnSec = ZONE_WARN_SEC;
let zoneCritSec = ZONE_CRIT_SEC;

const TRASH_SVG = `
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
     stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <polyline points="3 6 5 6 21 6"></polyline>
  <path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6"></path>
  <path d="M10 11v6"></path>
  <path d="M14 11v6"></path>
  <path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"></path>
</svg>`;

function escapeHtml(value) {
  if (value == null) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDuration(seconds) {
  const safe = Math.max(0, seconds);
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const hhmmss = [hours, minutes, secs].map((x) => String(x).padStart(2, "0")).join(":");
  return days > 0 ? `${days}d ${hhmmss}` : hhmmss;
}

function formatRating(value) {
  const n = Number(value || 0);
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10);
}

function zoneClass(seconds) {
  if (seconds >= zoneCritSec) return "timer-crit";
  if (seconds >= zoneWarnSec) return "timer-warn";
  return "timer-safe";
}

async function api(path, opts = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...opts,
  });
  if (!res.ok) {
    let message = "Request failed";
    try {
      const data = await res.json();
      message = data.detail || JSON.stringify(data);
    } catch {
      message = await res.text();
    }
    throw new Error(message);
  }
  if (res.status === 204) return null;
  return res.json();
}

function employeeFullName(e) {
  return `${e.last_name} ${e.first_name}`;
}

function statusPill(status) {
  return `<span class="pill pill--${status}">${status}</span>`;
}

function getTaskById(taskId) {
  const id = String(taskId);
  return (
    tasks.find((t) => String(t.id) === id) ||
    null
  );
}

const projectPalette = ["#1E282D", "#1D1B3A", "#23221B", "#162420", "#251A1B", "#121618"];
let tabLayout = JSON.parse(localStorage.getItem("projectTabLayout") || "[]");

function syncProjectTabs() {
  const ids = new Set(projects.map(p => p.id));
  tabLayout = tabLayout.filter(tab => ids.has(tab.id));
  for (const project of projects) {
    if (tabLayout.some(tab => tab.id === project.id)) continue;
    const counts = projectPalette.map(color => tabLayout.filter(tab => tab.color === color).length);
    const choices = projectPalette.filter((_, i) => counts[i] === Math.min(...counts));
    const color = choices[Math.floor(Math.random() * choices.length)];
    tabLayout.push({ id: project.id, color });
  }
  localStorage.setItem("projectTabLayout", JSON.stringify(tabLayout));
}

// Keep the original button mounted throughout the native drag session.
const list = els.projectsList;
let draggedTab = null;
list.addEventListener("dragstart", event => {
  draggedTab = event.target.closest("[data-select-project]");
  if (!draggedTab) return;
  event.dataTransfer.setData("text/plain", draggedTab.dataset.selectProject);
  event.dataTransfer.effectAllowed = "move";
  draggedTab.classList.add("dragging");
});
list.addEventListener("dragover", event => {
  if (!draggedTab) return;
  event.preventDefault();
  const tabs = Array.from(list.children);
  const target = tabs.find(tab => {
    const x = event.clientX - list.getBoundingClientRect().left;
    const y = event.clientY - list.getBoundingClientRect().top;
    return x >= tab.offsetLeft && x <= tab.offsetLeft + tab.offsetWidth &&
           y >= tab.offsetTop && y <= tab.offsetTop + tab.offsetHeight;
  });
  if (!target || target === draggedTab) return;
  const forward = tabs.indexOf(target) > tabs.indexOf(draggedTab);
  const center = list.getBoundingClientRect().left + target.offsetLeft + target.offsetWidth / 2;
  if (forward ? event.clientX < center : event.clientX > center) return;
  const before = tabs.map(tab => tab.getBoundingClientRect());
  list.insertBefore(draggedTab, forward ? target.nextSibling : target);
  tabs.forEach((tab, i) => {
    tab.getAnimations().forEach(animation => animation.cancel());
    const rect = tab.getBoundingClientRect();
    const dx = before[i].left - rect.left;
    const dy = before[i].top - rect.top;
    if (tab !== draggedTab && (dx || dy)) {
      tab.animate([{transform: `translate(${dx}px,${dy}px)`}, {transform: "none"}], {duration: 160, easing: "ease-out"});
    }
  });
});
list.addEventListener("drop", event => {
  if (!draggedTab) return;
  event.preventDefault();
  tabLayout = Array.from(list.children, tab => tabLayout.find(item => item.id === tab.dataset.selectProject));
  localStorage.setItem("projectTabLayout", JSON.stringify(tabLayout));
});
list.addEventListener("dragend", () => {
  draggedTab = null;
  renderProjectsList();
});

function renderProjectsList() {
  const selected = projects.find(p => p.id === state.selectedProjectId);
  document.getElementById("projectTitle").textContent = selected?.name ?? "Projects";
  document.getElementById("editSelectedProject").hidden = !selected;
  els.projectsList.innerHTML = tabLayout.map(({id, color}) => {
    const p = projects.find(project => project.id === id);
    return `<button draggable="true" data-color="${color}" class="btn project-choice" aria-pressed="${p.id === state.selectedProjectId}" data-select-project="${p.id}">${escapeHtml(p.name)}</button>`
  }).join("");
}

document.getElementById("editSelectedProject").onclick = () => openProjectModalForEdit(state.selectedProjectId);

function updateBacklogHeader() {
  const project = projects.find((p) => p.id === state.selectedProjectId);
  if (!project) {
    els.tasksSub.textContent = "Select a project to see its tasks.";
    els.openTaskModalBtn.disabled = true;
  } else {
    els.tasksSub.textContent = "Active waits show who is blocking progress.";
    els.openTaskModalBtn.disabled = false;
  }
}

const foldedTasks = new Set(JSON.parse(localStorage.getItem("foldedTasks") || "[]"));
els.tasksContainer.addEventListener("toggle", event => {
  const card = event.target;
  if (!card.matches("details[data-task-card]") || !card.isConnected) return;
  if (card.open) foldedTasks.delete(card.dataset.taskCard);
  else foldedTasks.add(card.dataset.taskCard);
  localStorage.setItem("foldedTasks", JSON.stringify([...foldedTasks]));
}, true);

function renderTaskCard(task, opts = {}) {
  const omitWaits = Boolean(opts.omitWaits);
  const waits = omitWaits ? [] : task.active_waits || [];
  const waitsHtml = waits
    .map(
      (w) => {
        const ca = w.contact_attempts || 0;
        const skullsHtml = [1, 2, 3]
          .map(
            (n) =>
              `<button class="skull-btn${ca >= n ? " skull-btn--on" : ""}" data-skull-wait="${w.id}" data-skull-n="${n}" title="Contact attempt ${n}" aria-label="Attempt ${n}">☠️</button>`
          )
          .join("");
        return `
      <div class="wait-row">
        <div class="wait-row__name">
          <strong>${escapeHtml(w.employee_name)}</strong>
          <span>${escapeHtml(w.department)}</span>
          ${w.comment ? `<span title="${escapeHtml(w.comment)}">— ${escapeHtml(w.comment)}</span>` : ""}
        </div>
        <div class="wait-row__right">
          <span class="skulls">${skullsHtml}</span>
          <span class="timer" data-started-at="${escapeHtml(w.wait_started_at)}">--:--:--</span>
          <button data-wait-generate="${w.id}" data-employee-name="${escapeHtml(w.employee_name)}" class="btn btn--sm btn--primary wait-generate-btn">Generate Pressure</button>
          <button data-wait-end="${w.id}" class="btn btn--icon btn--sm btn--success" title="End" aria-label="End">✅</button>
          <button data-wait-edit="${w.id}" data-task-id="${task.id}" class="btn btn--icon btn--sm" title="Edit" aria-label="Edit">✏️</button>
        </div>
      </div>
    `;
      }
    )
    .join("");

  const linkRow = task.link
    ? `<div class="task-link"><a href="${escapeHtml(task.link)}" target="_blank" rel="noreferrer">↗ Open task link</a></div>`
    : "";
  const ownerAndDeadline = [];
  if (task.owner_employee_name) ownerAndDeadline.push(`Owner: ${escapeHtml(task.owner_employee_name)}`);
  if (task.deadline_at) ownerAndDeadline.push(`Deadline: ${displayDate(serverDate(task.deadline_at))}`);
  const ownerDeadlineRow = ownerAndDeadline.length
    ? `<div class="task-meta">${ownerAndDeadline.join(" · ")}</div>`
    : "";
  const doneClass = task.status === "done" ? "task-card--done" : "";
  const waitsBlockHtml =
    !omitWaits && waits.length
      ? `
      <div class="waits-block">
        <div class="waits-block__title">
          <span>Active waits</span>
          <span>${waits.length}/4</span>
        </div>
        ${waitsHtml}
      </div>`
      : "";

  const waitActions = omitWaits
    ? ""
    : `
          <button data-open-wait-modal="${task.id}" class="btn btn--sm">+ Wait</button>
          <button data-history="${task.id}" class="btn btn--sm">History</button>`;

  return `
    <details class="task-card wall-panel ${doneClass}" data-task-card="${task.id}" ${foldedTasks.has(task.id) ? "" : "open"}>
      <summary class="task-title-row">
            <span class="task-title">${escapeHtml(task.title)}</span>
            ${statusPill(task.status)}
      </summary>
      <header class="task-top"><div>
          ${task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : ""}
          ${linkRow}
          ${ownerDeadlineRow}
        </div>
        <div class="action-row">
          <button data-edit-task="${task.id}" class="btn btn--sm">Edit</button>
          ${waitActions}
          <button data-delete-task="${task.id}" class="icon-btn" aria-label="Delete task" title="Delete task">
            ${TRASH_SVG}
          </button>
        </div>
      </header>
      ${waitsBlockHtml}
      <div data-history-box="${task.id}" class="history-box" hidden></div>
    </details>
  `;
}

function sortTasks(arr) {
  return [...arr].sort((a, b) => {
    const aDone = a.status === "done" ? 1 : 0;
    const bDone = b.status === "done" ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    return 0;
  });
}

function renderTasks() {
  if (!state.selectedProjectId) {
    els.tasksContainer.innerHTML = `<div class="empty-state">Select a project first</div>`;
    return;
  }
  if (!tasks.length) {
    els.tasksContainer.innerHTML = `<div class="empty-state">No tasks yet. Click "+ Add task"</div>`;
    return;
  }
  els.tasksContainer.innerHTML = sortTasks(tasks).map(renderTaskCard).join("");
  updateTimersOnly();
}

function updateTimersOnly() {
  document.querySelectorAll(".timer[data-started-at]").forEach((el) => {
    const startedAt = serverDate(el.dataset.startedAt);
    const seconds = Math.floor((Date.now() - startedAt.getTime()) / 1000);
    el.textContent = formatDuration(seconds);
    el.classList.remove("timer-safe", "timer-warn", "timer-crit");
    el.classList.add(zoneClass(seconds));
  });
}

function fillWaitEmployeeSelect(selectedEmployeeId = null) {
  const active = employees.filter((e) => e.active);
  let list = [...active];
  if (selectedEmployeeId) {
    const cur = employees.find((e) => e.id === selectedEmployeeId);
    if (cur && !list.some((e) => e.id === cur.id)) list = [cur, ...list];
  }
  els.waitEmployeeSelect.innerHTML = list.length
    ? list
        .map(
          (e) =>
            `<option value="${e.id}">${escapeHtml(employeeFullName(e))} — ${escapeHtml(e.department)}${e.active ? "" : " (inactive)"}</option>`
        )
        .join("")
    : `<option value="">No employees</option>`;
}

function fillTaskOwnerSelect(selectedEmployeeId = null) {
  const active = employees.filter((e) => e.active);
  const options = ['<option value="">Unassigned</option>'];
  options.push(
    ...active.map(
      (e) =>
        `<option value="${e.id}">${escapeHtml(employeeFullName(e))} — ${escapeHtml(e.department)}</option>`
    )
  );
  els.taskOwnerInput.innerHTML = options.join("");
  if (selectedEmployeeId) els.taskOwnerInput.value = selectedEmployeeId;
}

function serverDate(value) {
  return new Date(/(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? value : value + "Z");
}

function inputInstant(value) {
  if (clockZone.value === "device") return new Date(value).toISOString();
  return new Date(Date.parse(value + "Z") - Number(clockZone.value) * 60000).toISOString();
}

function toDatetimeLocal(date = new Date()) {
  const local = new Date(date.getTime() + (clockZone.value === "device" ? -date.getTimezoneOffset() : Number(clockZone.value)) * 60000);
  return local.toISOString().slice(0, 16);
}

function showModal(el) {
  el.classList.remove("hidden");
}
function hideModal(el) {
  el.classList.add("hidden");
}

function openProjectModalForCreate() {
  state.projectModalMode = "create";
  state.projectModalProjectId = null;
  els.projectModalEyebrow.textContent = "// New project";
  els.projectModalTitle.textContent = "New project";
  els.saveProjectBtn.textContent = "Create project";
  els.deleteProjectBtn.classList.add("hidden");
  els.projectName.value = "";
  els.projectDescription.value = "";
  els.projectLink.value = "";
  els.projectStatus.value = "active";
  showModal(els.projectModal);
}

function openProjectModalForEdit(projectId) {
  const project = projects.find((p) => p.id === projectId);
  if (!project) return;
  state.projectModalMode = "edit";
  state.projectModalProjectId = projectId;
  els.projectModalEyebrow.textContent = "// Edit project";
  els.projectModalTitle.textContent = "Edit project";
  els.saveProjectBtn.textContent = "Save";
  els.deleteProjectBtn.classList.remove("hidden");
  els.projectName.value = project.name || "";
  els.projectDescription.value = project.description || "";
  els.projectLink.value = project.link || "";
  els.projectStatus.value = project.status || "active";
  showModal(els.projectModal);
}

function openTaskModalForCreate() {
  const projectId = state.selectedProjectId;
  if (!projectId) return;
  state.taskModalMode = "create";
  state.taskModalTaskId = null;
  els.taskModalEyebrow.textContent = "// New task";
  els.taskModalTitle.textContent = "New task";
  els.saveTaskBtn.textContent = "Create task";
  els.taskTitleInput.value = "";
  els.taskDescriptionInput.value = "";
  els.taskLinkInput.value = "";
  els.taskDeadlineInput.value = "";
  fillTaskOwnerSelect();
  els.taskStatusInput.value = "open";
  showModal(els.taskModal);
}

function openTaskModalForEdit(taskId) {
  const task = getTaskById(taskId);
  if (!task) return;
  state.taskModalMode = "edit";
  state.taskModalTaskId = taskId;
  els.taskModalEyebrow.textContent = "// Edit task";
  els.taskModalTitle.textContent = "Edit task";
  els.saveTaskBtn.textContent = "Save";
  els.taskTitleInput.value = task.title || "";
  els.taskDescriptionInput.value = task.description || "";
  els.taskLinkInput.value = task.link || "";
  els.taskDeadlineInput.value = task.deadline_at ? toDatetimeLocal(serverDate(task.deadline_at)) : "";
  fillTaskOwnerSelect(task.owner_employee_id || null);
  els.taskStatusInput.value = task.status || "open";
  showModal(els.taskModal);
}

function openWaitModal(taskId, mode = "add", waitId = null) {
  state.waitModalTaskId = taskId;
  state.waitModalMode = mode;
  state.waitModalWaitId = waitId;
  const task = getTaskById(taskId);
  els.waitModalTaskTitle.textContent = task ? `Task: ${task.title}` : "";
  if (mode === "edit" && waitId) {
    els.waitModalEyebrow.textContent = "// Edit wait";
    els.waitModalTitle.textContent = "Edit wait";
    els.saveWaitBtn.textContent = "Save";
    const w = task?.active_waits?.find((x) => x.id === waitId);
    fillWaitEmployeeSelect(w?.employee_id);
    if (w) {
      els.waitEmployeeSelect.value = w.employee_id;
      els.waitStartedAt.value = toDatetimeLocal(serverDate(w.wait_started_at));
      els.waitComment.value = w.comment || "";
    }
  } else {
    els.waitModalEyebrow.textContent = "// Assign waiter";
    els.waitModalTitle.textContent = "Select employee";
    els.saveWaitBtn.textContent = "Save wait";
    fillWaitEmployeeSelect();
    els.waitStartedAt.value = toDatetimeLocal(new Date());
    els.waitComment.value = "";
  }
  showModal(els.waitModal);
}

function showConfirm({ title, body, actionLabel = "Delete", cancelLabel = "Cancel", variant = "danger", onConfirm }) {
  els.confirmTitle.textContent = title;
  els.confirmBody.textContent = body;
  els.confirmActionBtn.textContent = actionLabel;
  if (els.confirmCancelBtn) els.confirmCancelBtn.textContent = cancelLabel;
  state.confirmCallback = onConfirm;
  els.confirmActionBtn.classList.remove("btn--danger", "btn--success", "btn--primary");
  if (variant === "success") els.confirmActionBtn.classList.add("btn--success");
  else if (variant === "primary") els.confirmActionBtn.classList.add("btn--primary");
  else els.confirmActionBtn.classList.add("btn--danger");
  showModal(els.confirmModal);
}

function hideConfirm() {
  state.confirmCallback = null;
  hideModal(els.confirmModal);
}

async function loadProjects() {
  projects = await api("/projects");
  syncProjectTabs();
  if (!projects.some(p => p.id === state.selectedProjectId)) {
    state.selectedProjectId = (projects.find(p => p.name === "My project") ?? projects[0])?.id;
  }
  renderProjectsList();

  updateBacklogHeader();
}
async function loadEmployees() {
  employees = await api("/employees");
}
async function loadTasks() {
  if (!state.selectedProjectId) {
    tasks = [];
    renderTasks();
    return;
  }
  const id = state.selectedProjectId;
  const result = await api(`/projects/${id}/tasks`);
  if (state.selectedProjectId !== id) return;
  tasks = result;
  renderTasks();
}

async function loadWall() {
  const id = state.selectedProjectId;
  const rows = id ? await api(`/wall-of-shame?project_id=${id}`) : [];
  if (state.selectedProjectId !== id) return;
  if (!rows.length) {
    els.wallOfShame.innerHTML = `<div class="empty-state">No tasks in the red zone</div>`;
    return;
  }
  els.wallOfShame.innerHTML = rows
    .map(
      (r) => `
      <div class="shame-row" data-wall-employee="${r.employee_id}" data-wall-name="${escapeHtml(r.employee_name)}">
        <span class="dot dot--red" aria-hidden="true"></span>
        <span class="shame-row__name">${escapeHtml(r.employee_name)}</span>
        <span class="timer" data-started-at="${escapeHtml(r.max_delay_started_at)}">--:--:--</span>
        <span class="shame-row__count">${r.tasks_count} task${r.tasks_count === 1 ? "" : "s"}</span>
      </div>`
    )
    .join("");
  updateTimersOnly();
}

function renderTeam(grouped) {
  const depts = Object.entries(grouped || {});
  if (!depts.length) {
    els.teamContainer.innerHTML = `<div class="empty-state">No active employees</div>`;
    return;
  }
  els.teamContainer.innerHTML = depts
    .map(([dept, rows]) => {
      const items = rows
        .map(
          (r) => `
          <div class="team-row" data-team-employee="${r.employee_id}" data-team-name="${escapeHtml(r.employee_name)}">
            <span class="team-row__name">${escapeHtml(r.employee_name)}</span>
            <span class="team-row__meta">${escapeHtml(dept)} · Rating ${formatRating(r.rating)} · ☠️ ${r.skulls_open}/${r.skulls_max || 0}</span>
          </div>
        `
        )
        .join("");
      return `
        <div class="team-dept">
          <div class="team-dept__title">${escapeHtml(dept)}</div>
          <div class="team-dept__list">${items}</div>
        </div>
      `;
    })
    .join("");
}

async function loadTeam() {
  const grouped = await api("/team");
  renderTeam(grouped);
}

async function refreshTaskViews() {
  await loadTasks();
}

async function refreshAfterTaskDataChange() {
  await refreshTaskViews();
  await loadWall();
  await loadTeam();
}

async function reloadAll() {
  await loadProjects();
  await loadEmployees();
  await loadTasks();
  await loadWall();
  await loadTeam();
}

function renderSettingsEmployeeList() {
  if (!employees.length) {
    els.settingsEmployeeList.innerHTML = `<div class="empty-state">No employees yet</div>`;
    return;
  }
  els.settingsEmployeeList.innerHTML = employees
    .map(
      (e) => `
      <div class="settings-row">
        <div class="settings-row__main">
          <div class="settings-row__name">${escapeHtml(employeeFullName(e))}</div>
          <div class="settings-row__meta">${escapeHtml(e.department)} · ${e.active ? "active" : "inactive"}</div>
        </div>
        <div class="action-row">
          <button type="button" class="btn btn--sm" data-edit-employee="${e.id}">Edit</button>
          <button type="button" class="btn btn--sm" data-toggle-employee="${e.id}" data-current-active="${e.active}">
            ${e.active ? "Deactivate" : "Activate"}
          </button>
          <button type="button" class="btn btn--sm btn--danger" data-delete-employee="${e.id}">Delete</button>
        </div>
      </div>`
    )
    .join("");
}

async function loadZones() {
  try {
    const data = await api("/settings/zones");
    const warnDays = Number(data.warn_days || 3);
    const critDays = Number(data.crit_days || 10);
    zoneWarnSec = warnDays * 86400;
    zoneCritSec = critDays * 86400;
    if (els.zoneWarnDays) els.zoneWarnDays.value = String(warnDays);
    if (els.zoneCritDays) els.zoneCritDays.value = String(critDays);
    if (els.wallSubtitle) {
      els.wallSubtitle.textContent = `Employees with active waits ≥ ${critDays} days. Sorted by task count → max delay.`;
    }
  } catch {
    // keep defaults
  }
}

async function loadLlmSettings() {
  if (!els.llmApiKey || !els.llmModel) return;
  try {
    const data = await api("/settings/llm");
    els.llmApiKey.value = data.api_key_set ? "********" : ""; // fake display
    els.llmApiKey.dataset.isSet = data.api_key_set ? "true" : "false";
    els.llmModel.value = data.model || "";
  } catch (err) {
    console.error("Failed to load LLM settings", err);
  }
}

document.getElementById("openProjectModalBtn")?.addEventListener("click", openProjectModalForCreate);
els.openTaskModalBtn?.addEventListener("click", openTaskModalForCreate);
els.openNewEmployeeModalBtn?.addEventListener("click", () => showModal(els.newEmployeeModal));
els.openNewEmployeeFromSettingsBtn?.addEventListener("click", () => showModal(els.newEmployeeModal));
els.openSettingsBtn?.addEventListener("click", async () => {
  await loadZones();
  await loadLlmSettings();
  await loadEmployees();
  renderSettingsEmployeeList();
  showModal(els.settingsModal);
});

els.saveZonesBtn?.addEventListener("click", async () => {
  const warnDays = Number(els.zoneWarnDays?.value || 3);
  const critDays = Number(els.zoneCritDays?.value || 10);
  try {
    const updated = await api("/settings/zones", {
      method: "PUT",
      body: JSON.stringify({ warn_days: warnDays, crit_days: critDays }),
    });
    zoneWarnSec = Number(updated.warn_days) * 86400;
    zoneCritSec = Number(updated.crit_days) * 86400;
    if (els.wallSubtitle) {
      els.wallSubtitle.textContent = `Employees with active waits ≥ ${updated.crit_days} days. Sorted by task count → max delay.`;
    }
    updateTimersOnly();
    await loadWall();
    await loadTeam();
  } catch (err) {
    alert("Could not save thresholds: " + err.message);
  }
});

els.saveLlmBtn?.addEventListener("click", async () => {
  const apiKeyRaw = els.llmApiKey?.value || "";
  const apiKey = apiKeyRaw === "********" ? undefined : apiKeyRaw.trim();
  const model = els.llmModel?.value?.trim() || "";
  
  const payload = {};
  if (apiKey !== undefined) payload.api_key = apiKey;
  payload.model = model;
  
  try {
    await api("/settings/llm", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    alert("Settings LLM saved");
    await loadLlmSettings();
  } catch (err) {
    alert("Could not save LLM: " + err.message);
  }
});


document.querySelectorAll(".modal-close").forEach((btn) => {
  btn.addEventListener("click", () => {
    const id = btn.dataset.close;
    if (id === "confirmModal") hideConfirm();
    else if (id) hideModal(document.getElementById(id));
  });
});

els.saveProjectBtn?.addEventListener("click", async () => {
  const name = els.projectName.value.trim();
  if (!name) return alert("Enter a project name");
  const payload = {
    name,
    description: els.projectDescription.value.trim() || null,
    link: els.projectLink.value.trim() || null,
    status: els.projectStatus.value,
  };
  try {
    if (state.projectModalMode === "edit" && state.projectModalProjectId) {
      await api(`/projects/${state.projectModalProjectId}`, { method: "PATCH", body: JSON.stringify(payload) });
    } else {
      const created = await api("/projects", { method: "POST", body: JSON.stringify(payload) });
      state.selectedProjectId = created.id;
    }
    hideModal(els.projectModal);
    await reloadAll();
  } catch (err) {
    alert("Could not save project: " + err.message);
  }
});

els.deleteProjectBtn?.addEventListener("click", () => {
  if (state.projectModalMode !== "edit" || !state.projectModalProjectId) return;
  const project = projects.find((p) => p.id === state.projectModalProjectId);
  showConfirm({
    title: "Delete project?",
    body: `Project «${project?.name || ""}» and all its tasks and waits will be permanently deleted.`,
    actionLabel: "Delete project",
    onConfirm: async () => {
      try {
        await api(`/projects/${state.projectModalProjectId}`, { method: "DELETE" });
        if (state.selectedProjectId === state.projectModalProjectId) state.selectedProjectId = null;
        hideConfirm();
        hideModal(els.projectModal);
        await reloadAll();
      } catch (err) {
        alert("Could not delete project: " + err.message);
      }
    },
  });
});

els.saveTaskBtn?.addEventListener("click", async () => {
  const title = els.taskTitleInput.value.trim();
  if (!title) return alert("Enter a task title");
  const payload = {
    title,
    description: els.taskDescriptionInput.value.trim() || null,
    link: els.taskLinkInput.value.trim() || null,
    deadline_at: els.taskDeadlineInput.value ? inputInstant(els.taskDeadlineInput.value) : null,
    owner_employee_id: els.taskOwnerInput.value || null,
    status: els.taskStatusInput.value,
  };
  try {
    if (state.taskModalMode === "edit" && state.taskModalTaskId) {
      await api(`/tasks/${state.taskModalTaskId}`, { method: "PATCH", body: JSON.stringify(payload) });
    } else {
      const projectIdForCreate = state.selectedProjectId;
      await api("/tasks", { method: "POST", body: JSON.stringify({ ...payload, project_id: projectIdForCreate }) });
    }
    hideModal(els.taskModal);
    await refreshAfterTaskDataChange();
  } catch (err) {
    alert("Could not save task: " + err.message);
  }
});

document.getElementById("createEmployeeInModalBtn")?.addEventListener("click", async () => {
  const last_name = document.getElementById("newEmployeeLastName").value.trim();
  const first_name = document.getElementById("newEmployeeFirstName").value.trim();
  const department = document.getElementById("newEmployeeDepartment").value.trim();
  if (!last_name || !first_name || !department) return alert("Enter a first name, last name and department");
  try {
    const employee = await api("/employees", {
      method: "POST",
      body: JSON.stringify({ last_name, first_name, department }),
    });
    await loadEmployees();
    fillWaitEmployeeSelect(employee.id);
    fillTaskOwnerSelect(employee.id);
    els.waitEmployeeSelect.value = employee.id;
    renderSettingsEmployeeList();
    hideModal(els.newEmployeeModal);
    document.getElementById("newEmployeeLastName").value = "";
    document.getElementById("newEmployeeFirstName").value = "";
    document.getElementById("newEmployeeDepartment").value = "";
  } catch (err) {
    alert("Could not add employee: " + err.message);
  }
});

els.saveWaitBtn?.addEventListener("click", async () => {
  const taskId = state.waitModalTaskId;
  const employeeId = els.waitEmployeeSelect.value;
  const startedAt = els.waitStartedAt.value;
  if (!taskId || !employeeId || !startedAt) return alert("Select an employee and start time");
  const comment = els.waitComment.value.trim() || null;
  try {
    if (state.waitModalMode === "edit" && state.waitModalWaitId) {
      await api(`/waits/${state.waitModalWaitId}`, {
        method: "PATCH",
        body: JSON.stringify({
          employee_id: employeeId,
          wait_started_at: inputInstant(startedAt),
          comment,
        }),
      });
    } else {
      await api(`/tasks/${taskId}/waits`, {
        method: "POST",
        body: JSON.stringify({
          employee_id: employeeId,
          wait_started_at: inputInstant(startedAt),
          comment,
        }),
      });
    }
    hideModal(els.waitModal);
    await refreshAfterTaskDataChange();
  } catch (err) {
    alert("Could not save wait: " + err.message);
  }
});

els.confirmActionBtn?.addEventListener("click", async () => {
  const cb = state.confirmCallback;
  if (cb) await cb();
});

async function handleTaskListClick(e, tasksRef) {
  const editBtn = e.target.closest("[data-edit-task]");
  if (editBtn) return openTaskModalForEdit(editBtn.dataset.editTask);
  const deleteBtn = e.target.closest("[data-delete-task]");
  if (deleteBtn) {
    const taskId = deleteBtn.dataset.deleteTask;
    const task = getTaskById(taskId);
    showConfirm({
      title: "Delete task?",
      body: `Task «${task?.title || ""}» and all its waits will be permanently deleted.`,
      actionLabel: "Delete task",
      onConfirm: async () => {
        try {
          await api(`/tasks/${taskId}`, { method: "DELETE" });
          hideConfirm();
          await refreshAfterTaskDataChange();
        } catch (err) {
          alert("Could not delete task: " + err.message);
        }
      },
    });
    return;
  }
  const skullBtn = e.target.closest("[data-skull-wait]");
  if (skullBtn) {
    const waitId = skullBtn.dataset.skullWait;
    const n = parseInt(skullBtn.dataset.skullN, 10);
    const task = tasksRef.find((t) => t.active_waits && t.active_waits.some((w) => w.id === waitId));
    const wait = task?.active_waits?.find((w) => w.id === waitId);
    const current = wait?.contact_attempts || 0;
    const newCount = current >= n ? n - 1 : n;
    await api(`/waits/${waitId}`, {
      method: "PATCH",
      body: JSON.stringify({ contact_attempts: newCount }),
    });
    await refreshTaskViews();
    await loadTeam();
    return;
  }
  const openWaitBtn = e.target.closest("[data-open-wait-modal]");
  if (openWaitBtn) return openWaitModal(openWaitBtn.dataset.openWaitModal, "add");
  const waitEndBtn = e.target.closest("[data-wait-end]");
  if (waitEndBtn) {
    const waitId = waitEndBtn.dataset.waitEnd;
    const task = tasksRef.find((t) => t.active_waits?.some((w) => w.id === waitId));
    const wait = task?.active_waits?.find((w) => w.id === waitId);
    const who = wait?.employee_name ? ` (${wait.employee_name})` : "";
    showConfirm({
      title: "End wait?",
      body: `Wait${who} will end and the timer will stop. This cannot be undone.`,
      actionLabel: "End wait",
      variant: "success",
      onConfirm: async () => {
        try {
          await api(`/waits/${waitId}/end`, { method: "POST", body: JSON.stringify({ end_reason: "answered" }) });
          hideConfirm();
          await refreshAfterTaskDataChange();
        } catch (err) {
          alert("Could not end wait: " + err.message);
        }
      },
    });
    return;
  }
  const waitEditBtn = e.target.closest("[data-wait-edit]");
  if (waitEditBtn) return openWaitModal(waitEditBtn.dataset.taskId, "edit", waitEditBtn.dataset.waitEdit);
  const waitGenerateBtn = e.target.closest("[data-wait-generate]");
  if (waitGenerateBtn) {
    const waitId = waitGenerateBtn.dataset.waitGenerate;
    const who = waitGenerateBtn.dataset.employeeName || "";
    try {
      const data = await api(`/waits/${waitId}/generate-message`, { method: "POST" });
      els.llmSub.textContent = who ? `For: ${who}` : "";
      els.llmText.value = data.message || "";
      showModal(els.llmModal);
    } catch (err) {
      alert("Could not generate message: " + err.message);
    }
    return;
  }
  const historyBtn = e.target.closest("[data-history]");
  if (historyBtn) {
    const taskId = historyBtn.dataset.history;
    const history = await api(`/tasks/${taskId}/wait-history`);
    const box = e.currentTarget.querySelector(`[data-history-box="${taskId}"]`);
    if (!box) return;
    if (!history.length) {
      box.textContent = "No wait history";
      box.hidden = false;
      return;
    }
    box.innerHTML = history
      .map((h) => {
        const end = h.wait_ended_at ? displayDate(serverDate(h.wait_ended_at)) : "active";
        const durationSec = h.duration_seconds ?? Math.max(0, Math.floor((Date.now() - serverDate(h.wait_started_at).getTime()) / 1000));
        const cmt = h.comment ? ` — ${escapeHtml(h.comment)}` : "";
        return `- ${escapeHtml(h.employee_name)}: ${displayDate(serverDate(h.wait_started_at))} → ${escapeHtml(end)} (${formatDuration(durationSec)})${cmt}`;
      })
      .join("<br/>");
    box.hidden = false;
  }
}

els.projectsList?.addEventListener("click", async (e) => {
  const editBtn = e.target.closest("[data-edit-project]");
  if (editBtn) {
    e.stopPropagation();
    openProjectModalForEdit(editBtn.dataset.editProject);
    return;
  }
  const row = e.target.closest("[data-select-project]");
  if (row) {
    state.selectedProjectId = row.dataset.selectProject;
    renderProjectsList();
    updateBacklogHeader();
    await Promise.all([loadTasks(), loadWall()]);
  }
});

els.tasksContainer?.addEventListener("click", (e) => handleTaskListClick(e, tasks));

els.settingsEmployeeList?.addEventListener("click", (e) => {
  const del = e.target.closest("[data-delete-employee]");
  if (del) {
    const employeeId = del.dataset.deleteEmployee;
    const emp = employees.find((x) => x.id === employeeId);
    showConfirm({
      title: "Delete employee?",
      body: `This will delete «${emp ? employeeFullName(emp) : ""}» and all related wait records.`,
      actionLabel: "Delete employee",
      onConfirm: async () => {
        try {
          await api(`/employees/${employeeId}`, { method: "DELETE" });
          hideConfirm();
          await loadEmployees();
          renderSettingsEmployeeList();
          await refreshAfterTaskDataChange();
        } catch (err) {
          alert("Could not delete employee: " + err.message);
        }
      },
    });
    return;
  }
  const toggle = e.target.closest("[data-toggle-employee]");
  if (toggle) {
    const employeeId = toggle.dataset.toggleEmployee;
    const curActive = toggle.dataset.currentActive === "true";
    api(`/employees/${employeeId}`, { method: "PATCH", body: JSON.stringify({ active: !curActive }) })
      .then(async () => {
        await loadEmployees();
        renderSettingsEmployeeList();
        await refreshAfterTaskDataChange();
      })
      .catch((err) => alert("Could not change employee status: " + err.message));
    return;
  }
  const editBtn = e.target.closest("[data-edit-employee]");
  if (editBtn) {
    const employeeId = editBtn.dataset.editEmployee;
    const emp = employees.find((x) => x.id === employeeId);
    if (!emp) return;
    state.editingEmployeeId = employeeId;
    els.editEmployeeSub.textContent = employeeFullName(emp);
    els.editEmployeeLastName.value = emp.last_name || "";
    els.editEmployeeFirstName.value = emp.first_name || "";
    els.editEmployeeDepartment.value = emp.department || "";
    showModal(els.editEmployeeModal);
  }
});

els.saveEmployeeBtn?.addEventListener("click", async () => {
  const employeeId = state.editingEmployeeId;
  if (!employeeId) return;
  try {
    await api(`/employees/${employeeId}`, {
      method: "PATCH",
      body: JSON.stringify({
        last_name: els.editEmployeeLastName.value.trim(),
        first_name: els.editEmployeeFirstName.value.trim(),
        department: els.editEmployeeDepartment.value.trim(),
      }),
    });
    hideModal(els.editEmployeeModal);
    state.editingEmployeeId = null;
    await loadEmployees();
    renderSettingsEmployeeList();
    await refreshAfterTaskDataChange();
  } catch (err) {
    alert("Could not save employee: " + err.message);
  }
});

els.wallOfShame?.addEventListener("click", async (e) => {
  const row = e.target.closest("[data-wall-employee]");
  if (!row) return;
  const employeeId = row.dataset.wallEmployee;
  const employeeName = row.dataset.wallName;
  try {
    const details = await api(`/wall-of-shame/${employeeId}/tasks?project_id=${state.selectedProjectId}`);
    document.getElementById("wallDetailsTitle").textContent = "Employee tasks in the red zone";
    els.wallDetailsSub.textContent = employeeName;
    if (!details.length) {
      els.wallDetailsList.innerHTML = `<div class="empty-state">No tasks in the red zone</div>`;
    } else {
      els.wallDetailsList.innerHTML = details
        .map(
          (d) => `
          <div class="settings-row settings-row--wall">
             <div class="settings-row__main">
               <div class="settings-row__name">${escapeHtml(d.task_title)}</div>
               <div class="settings-row__meta settings-row__meta--wall">
                <span class="timer ${zoneClass(d.elapsed_seconds)}" data-started-at="${escapeHtml(d.wait_started_at)}">--:--:--</span>
                ${d.comment ? `<span class="wall-comment">${escapeHtml(d.comment)}</span>` : ""}
              </div>
             </div>
           </div>`
        )
        .join("");
      updateTimersOnly();
    }
    showModal(els.wallDetailsModal);
  } catch (err) {
    alert("Could not load employee tasks: " + err.message);
  }
});

els.teamContainer?.addEventListener("click", async (e) => {
  const row = e.target.closest("[data-team-employee]");
  if (!row) return;
  const employeeId = row.dataset.teamEmployee;
  const employeeName = row.dataset.teamName;
  try {
    const details = await api(`/team/${employeeId}/tasks`);
    document.getElementById("wallDetailsTitle").textContent = "Current employee tasks";
    els.wallDetailsSub.textContent = employeeName;
    if (!details.length) {
      els.wallDetailsList.innerHTML = `<div class="empty-state">This employee has no active waits</div>`;
    } else {
      const byProject = details.reduce((acc, d) => {
        const key = d.project_name || "No project";
        if (!acc[key]) acc[key] = [];
        acc[key].push(d);
        return acc;
      }, {});
      els.wallDetailsList.innerHTML = Object.entries(byProject)
        .map(
          ([project, items]) => `
          <div class="settings-row">
            <div class="settings-row__main">
              <div class="settings-row__name">${escapeHtml(project)}</div>
              <div class="settings-row__meta">${items
                .map((d) => `- ${escapeHtml(d.task_title)}${d.comment ? ` (${escapeHtml(d.comment)})` : ""}`)
                .join("<br/>")}</div>
            </div>
          </div>`
        )
        .join("");
    }
    showModal(els.wallDetailsModal);
  } catch (err) {
    alert("Could not load employee tasks: " + err.message);
  }
});

document.addEventListener("click", (e) => {
  const visibleModals = [...document.querySelectorAll(".modal:not(.hidden)")];
  if (!visibleModals.length) return;
  const topModal = visibleModals[visibleModals.length - 1];

  if (e.target === topModal) {
    if (topModal === els.confirmModal) hideConfirm();
    else hideModal(topModal);
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const visibleModals = [...document.querySelectorAll(".modal:not(.hidden)")];
    if (!visibleModals.length) return;
    const topModal = visibleModals[visibleModals.length - 1];

    if (topModal === els.confirmModal) hideConfirm();
    else hideModal(topModal);
  }
});

els.llmCopyBtn?.addEventListener("click", async () => {
  const text = els.llmText.value || "";
  if (!text) return;
  await navigator.clipboard.writeText(text).catch(() => {});
});


const clock = document.getElementById("localClock");
const clockMode = document.getElementById("clockMode");
const clockZone = document.getElementById("clockZone");
for (let hour = -12; hour <= 14; hour++) {
  const label = hour > 0 ? "+" + hour : String(hour);
  clockZone.add(new Option(hour === 0 ? "UTC" : "UTC" + label, String(hour * 60)));
}
clockZone.options[0].text = "Device (" + Intl.DateTimeFormat().resolvedOptions().timeZone + ")";
clockMode.value = localStorage.getItem("clockMode") === "24" ? "24" : "12";
clockZone.value = localStorage.getItem("clockZone") || "device";
if (!clockZone.value) clockZone.value = "device";
function displayDate(date, full = false) {
  const device = clockZone.value === "device";
  const shifted = device ? date : new Date(date.getTime() + Number(clockZone.value) * 60000);
  return shifted.toLocaleString("en-US", {
    dateStyle: full ? "full" : "medium", timeStyle: "medium",
    hourCycle: clockMode.value === "24" ? "h23" : "h12", timeZone: device ? undefined : "UTC"
  });
}
for (const input of [clockZone, clockMode]) {
  input.onchange = () => {
    localStorage.setItem(input.id, input.value);
    updateClock();
    renderTasks();
  };
}
function updateClock() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = displayDate(now, true);
}
updateClock();
setInterval(() => { updateClock(); updateTimersOnly(); }, 1000);
setInterval(() => loadWall().catch(console.error), 30000);
loadZones().finally(reloadAll).catch(error => alert("Could not load data: " + error.message));
