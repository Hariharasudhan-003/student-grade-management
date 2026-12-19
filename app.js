/**
 * Student Grade & Record Management System (Web App)
 * OOP design matching main.py, using localStorage + JSON import/export.
 */

const STORAGE_KEY = "grade_manager_students_v1";
const INIT_FLAG = "grade_manager_initialized_v1";
const THEME_KEY = "grade_manager_theme_v1";

const GRADE_ORDER = ["O", "A+", "A", "B+", "B", "C", "F"];

function calculateGrade(average) {
  if (average >= 90) return "O";
  if (average >= 80) return "A+";
  if (average >= 70) return "A";
  if (average >= 60) return "B+";
  if (average >= 50) return "B";
  if (average >= 40) return "C";
  return "F";
}

function scoreToGradePoint(score) {
  if (score >= 90) return 10.0;
  if (score >= 80) return 9.0;
  if (score >= 70) return 8.0;
  if (score >= 60) return 7.0;
  if (score >= 50) return 6.0;
  if (score >= 40) return 5.0;
  return 0.0;
}

function formatNow() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function badgeTone(badge) {
  if (badge === "First Class with Distinction") return "tone-emerald";
  if (badge === "First Class") return "tone-purple";
  if (badge === "Second Class" || badge === "Pass") return "tone-amber";
  return "tone-rose";
}

function gradeTone(grade) {
  if (grade === "O" || grade === "A+") return "tone-emerald";
  if (grade === "A" || grade === "B+") return "tone-purple";
  if (grade === "B" || grade === "C") return "tone-amber";
  return "tone-rose";
}

class Student {
  constructor({ student_id, name, department, marks, created_at }) {
    this.student_id = String(student_id).trim().toUpperCase();
    this.name = String(name).trim();
    this.department = String(department || "General").trim();
    this.marks = {};
    Object.entries(marks || {}).forEach(([subject, score]) => {
      const cleanSub = String(subject).trim();
      const num = Number(score);
      if (cleanSub && Number.isFinite(num)) {
        this.marks[cleanSub] = Math.min(100, Math.max(0, Math.round(num * 100) / 100));
      }
    });
    this.created_at = created_at || formatNow();
  }

  get subjectScores() {
    return Object.values(this.marks);
  }

  get total() {
    return Math.round(this.subjectScores.reduce((a, b) => a + b, 0) * 100) / 100;
  }

  get average() {
    const scores = this.subjectScores;
    if (!scores.length) return 0;
    return Math.round((this.total / scores.length) * 100) / 100;
  }

  get gpa() {
    const scores = this.subjectScores;
    if (!scores.length) return 0;
    const sumGp = scores.reduce((acc, s) => acc + scoreToGradePoint(s), 0);
    return Math.round((sumGp / scores.length) * 100) / 100;
  }

  get grade() {
    const scores = this.subjectScores;
    if (!scores.length) return "N/A";
    if (scores.some((s) => s < 40)) return "F";
    return calculateGrade(this.average);
  }

  get badge() {
    const scores = this.subjectScores;
    if (!scores.length) return "Pending";
    if (scores.some((s) => s < 40)) return "Needs Improvement";
    if (this.average >= 75) return "First Class with Distinction";
    if (this.average >= 60) return "First Class";
    if (this.average >= 50) return "Second Class";
    return "Pass";
  }

  toJSON() {
    return {
      student_id: this.student_id,
      name: this.name,
      department: this.department,
      marks: this.marks,
      created_at: this.created_at,
    };
  }
}

const SAMPLE_STUDENTS = [
  {
    student_id: "MCA101",
    name: "Hariharasudhan P",
    department: "MCA",
    marks: { Python: 92, DBMS: 86, "Software Engg": 81, "Data Structures": 84 },
    created_at: "2026-12-10 10:15",
  },
  {
    student_id: "BSC204",
    name: "Kavya Subramanian",
    department: "B.Sc. CS",
    marks: { Python: 89, DBMS: 94, "Operating Sys": 88, Networks: 85 },
    created_at: "2026-12-11 11:30",
  },
  {
    student_id: "MCA108",
    name: "Arun Kumar S",
    department: "MCA",
    marks: { Python: 72, DBMS: 65, "Software Engg": 68, "Data Structures": 61 },
    created_at: "2026-12-12 09:45",
  },
  {
    student_id: "BSC211",
    name: "Praveen Raj",
    department: "B.Sc. CS",
    marks: { Python: 56, DBMS: 36, "Operating Sys": 52, Networks: 48 },
    created_at: "2026-12-13 14:20",
  },
];

class StudentRecordManager {
  constructor() {
    this.students = [];
    this.load();
  }

  load() {
    try {
      const initialized = localStorage.getItem(INIT_FLAG);
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!initialized && !raw) {
        this.students = SAMPLE_STUDENTS.map((s) => new Student(s));
        this.save();
        localStorage.setItem(INIT_FLAG, "1");
        return;
      }
      const parsed = raw ? JSON.parse(raw) : [];
      this.students = Array.isArray(parsed)
        ? parsed
            .filter((item) => item && item.student_id && item.name)
            .map((item) => new Student(item))
        : [];
    } catch {
      this.students = [];
    }
  }

  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.students));
    localStorage.setItem(INIT_FLAG, "1");
  }

  getById(id) {
    const key = String(id).trim().toUpperCase();
    return this.students.find((s) => s.student_id === key) || null;
  }

  add(student) {
    if (this.getById(student.student_id)) {
      throw new Error(`Student ID "${student.student_id}" already exists.`);
    }
    this.students.push(student);
    this.save();
  }

  update(originalId, updatedStudent) {
    const oldKey = String(originalId).trim().toUpperCase();
    const newKey = updatedStudent.student_id;
    if (oldKey !== newKey && this.getById(newKey)) {
      throw new Error(`Student ID "${newKey}" already exists.`);
    }
    const idx = this.students.findIndex((s) => s.student_id === oldKey);
    if (idx === -1) throw new Error(`Student ID "${originalId}" not found.`);
    this.students[idx] = updatedStudent;
    this.save();
  }

  remove(id) {
    const key = String(id).trim().toUpperCase();
    this.students = this.students.filter((s) => s.student_id !== key);
    this.save();
  }

  clearAll() {
    this.students = [];
    this.save();
  }

  loadSamples() {
    this.students = SAMPLE_STUDENTS.map((s) => new Student(s));
    this.save();
  }

  importRecords(records) {
    if (!Array.isArray(records)) {
      throw new Error("JSON must contain an array of student records.");
    }
    const imported = [];
    const seen = new Set();
    records.forEach((item) => {
      if (!item || !item.student_id || !item.name) return;
      const student = new Student(item);
      if (!seen.has(student.student_id)) {
        seen.add(student.student_id);
        imported.push(student);
      }
    });
    if (!imported.length) {
      throw new Error("No valid student records found in the JSON file.");
    }
    this.students = imported;
    this.save();
    return imported.length;
  }

  getSummary() {
    const total = this.students.length;
    if (!total) {
      return {
        total: 0,
        avg: 0,
        gpa: 0,
        distinction: 0,
        pass: 0,
        fail: 0,
        topper: null,
        distribution: Object.fromEntries(GRADE_ORDER.map((g) => [g, 0])),
      };
    }
    const graded = this.students.filter((s) => s.subjectScores.length > 0);
    const avg = graded.length
      ? graded.reduce((acc, s) => acc + s.average, 0) / graded.length
      : 0;
    const gpa = graded.length
      ? graded.reduce((acc, s) => acc + s.gpa, 0) / graded.length
      : 0;
    const distinction = graded.filter(
      (s) => s.badge === "First Class with Distinction"
    ).length;
    const pass = graded.filter((s) => s.grade !== "F").length;
    const fail = graded.length - pass;
    const topper = graded.length
      ? [...graded].sort((a, b) => b.gpa - a.gpa || b.average - a.average)[0]
      : null;

    const distribution = Object.fromEntries(GRADE_ORDER.map((g) => [g, 0]));
    graded.forEach((s) => {
      if (distribution[s.grade] !== undefined) distribution[s.grade] += 1;
    });

    return { total, avg, gpa, distinction, pass, fail, topper, distribution };
  }
}

/* ---------- UI Setup ---------- */

const manager = new StudentRecordManager();
let editingId = null;
let pendingConfirmAction = null;

const el = {
  themeToggle: document.getElementById("theme-toggle"),
  themeIcon: document.getElementById("theme-icon"),
  form: document.getElementById("student-form"),
  formTitle: document.getElementById("form-title"),
  btnCancelEdit: document.getElementById("btn-cancel-edit"),
  btnSubmit: document.getElementById("btn-submit"),
  inputId: document.getElementById("input-id"),
  inputDept: document.getElementById("input-dept"),
  inputName: document.getElementById("input-name"),
  subjectsList: document.getElementById("subjects-list"),
  btnAddSubject: document.getElementById("btn-add-subject"),
  prevAvg: document.getElementById("prev-avg"),
  prevGpa: document.getElementById("prev-gpa"),
  prevGrade: document.getElementById("prev-grade"),
  prevBadge: document.getElementById("prev-badge"),
  statTotal: document.getElementById("stat-total"),
  statAvg: document.getElementById("stat-avg"),
  statGpa: document.getElementById("stat-gpa"),
  statDistinction: document.getElementById("stat-distinction"),
  topperName: document.getElementById("topper-name"),
  topperMeta: document.getElementById("topper-meta"),
  searchInput: document.getElementById("search-input"),
  filterBadge: document.getElementById("filter-badge"),
  sortBy: document.getElementById("sort-by"),
  filteredCount: document.getElementById("filtered-count"),
  recordsTbody: document.getElementById("records-tbody"),
  recordsTable: document.getElementById("records-table"),
  emptyState: document.getElementById("empty-state"),
  distBars: document.getElementById("dist-bars"),
  passFailSummary: document.getElementById("pass-fail-summary"),
  btnLoadSample: document.getElementById("btn-load-sample"),
  btnExportJson: document.getElementById("btn-export-json"),
  importJson: document.getElementById("import-json"),
  btnClearAll: document.getElementById("btn-clear-all"),
  detailModal: document.getElementById("detail-modal"),
  marksheetBody: document.getElementById("marksheet-body"),
  btnPrintMarksheet: document.getElementById("btn-print-marksheet"),
  confirmModal: document.getElementById("confirm-modal"),
  confirmTitle: document.getElementById("confirm-title"),
  confirmMessage: document.getElementById("confirm-message"),
  btnConfirmYes: document.getElementById("btn-confirm-yes"),
  toastContainer: document.getElementById("toast-container"),
};

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return map[ch];
  });
}

function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  const icon =
    type === "success"
      ? "fa-circle-check"
      : type === "error"
      ? "fa-circle-exclamation"
      : "fa-circle-info";
  toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${escapeHtml(message)}</span>`;
  el.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.25s ease";
    setTimeout(() => toast.remove(), 260);
  }, 2800);
}

/* ---------- Theme ---------- */

function applyTheme(theme) {
  if (theme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    el.themeIcon.className = "fa-solid fa-sun";
  } else {
    document.documentElement.removeAttribute("data-theme");
    el.themeIcon.className = "fa-solid fa-moon";
  }
  localStorage.setItem(THEME_KEY, theme);
}

applyTheme(localStorage.getItem(THEME_KEY) || "light");

el.themeToggle.addEventListener("click", () => {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  applyTheme(isDark ? "light" : "dark");
});

/* ---------- Subject Rows & Live Preview ---------- */

function addSubjectRow(name = "", score = "") {
  const row = document.createElement("div");
  row.className = "subject-row";
  row.innerHTML = `
    <input type="text" class="sub-name" placeholder="Subject name" value="${escapeHtml(
      name
    )}" maxlength="30" />
    <input type="number" class="sub-score" placeholder="0-100" min="0" max="100" step="0.5" value="${escapeHtml(
      score
    )}" />
    <button type="button" class="icon-action delete" title="Remove subject" aria-label="Remove subject">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;
  row.querySelector("button").addEventListener("click", () => {
    if (el.subjectsList.children.length <= 1) {
      showToast("At least one subject is required.", "error");
      return;
    }
    row.remove();
    updateLivePreview();
  });
  row.querySelectorAll("input").forEach((inp) => {
    inp.addEventListener("input", updateLivePreview);
  });
  el.subjectsList.appendChild(row);
}

function resetSubjectRows(marks = null) {
  el.subjectsList.innerHTML = "";
  if (marks && Object.keys(marks).length) {
    Object.entries(marks).forEach(([sub, score]) => addSubjectRow(sub, score));
  } else {
    addSubjectRow("Python", "");
    addSubjectRow("DBMS", "");
    addSubjectRow("Operating Sys", "");
  }
  updateLivePreview();
}

function collectMarksFromForm() {
  const marks = {};
  const rows = [...el.subjectsList.querySelectorAll(".subject-row")];
  for (const row of rows) {
    const sub = row.querySelector(".sub-name").value.trim();
    const scoreRaw = row.querySelector(".sub-score").value.trim();
    if (!sub && !scoreRaw) continue;
    if (!sub || scoreRaw === "") {
      return { error: "Please fill both subject name and marks for each row." };
    }
    const score = Number(scoreRaw);
    if (!Number.isFinite(score) || score < 0 || score > 100) {
      return { error: `Marks for "${sub}" must be between 0 and 100.` };
    }
    marks[sub] = score;
  }
  if (!Object.keys(marks).length) {
    return { error: "Enter at least one subject with marks." };
  }
  return { marks };
}

function updateLivePreview() {
  const marks = {};
  el.subjectsList.querySelectorAll(".subject-row").forEach((row) => {
    const sub = row.querySelector(".sub-name").value.trim();
    const raw = row.querySelector(".sub-score").value.trim();
    if (sub && raw !== "") {
      const score = Number(raw);
      if (Number.isFinite(score) && score >= 0 && score <= 100) {
        marks[sub] = score;
      }
    }
  });
  if (!Object.keys(marks).length) {
    el.prevAvg.textContent = "0.00%";
    el.prevGpa.textContent = "0.00";
    el.prevGrade.textContent = "—";
    el.prevBadge.textContent = "Enter marks to preview";
    return;
  }
  const preview = new Student({
    student_id: "TEMP",
    name: "Temp",
    department: "Temp",
    marks,
  });
  el.prevAvg.textContent = `${preview.average.toFixed(2)}%`;
  el.prevGpa.textContent = preview.gpa.toFixed(2);
  el.prevGrade.textContent = preview.grade;
  el.prevBadge.textContent = preview.badge;
}

el.btnAddSubject.addEventListener("click", () => {
  if (el.subjectsList.children.length >= 10) {
    showToast("Maximum 10 subjects per student.", "error");
    return;
  }
  addSubjectRow();
});

function exitEditMode() {
  editingId = null;
  el.form.reset();
  el.formTitle.innerHTML = `<i class="fa-solid fa-user-plus accent"></i> Register Student`;
  el.btnSubmit.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> Save Student Record`;
  el.btnCancelEdit.classList.add("hidden");
  resetSubjectRows();
}

el.btnCancelEdit.addEventListener("click", exitEditMode);

function startEdit(student) {
  editingId = student.student_id;
  el.inputId.value = student.student_id;
  el.inputDept.value = student.department;
  el.inputName.value = student.name;
  el.formTitle.innerHTML = `<i class="fa-solid fa-pen-to-square accent"></i> Edit ${escapeHtml(
    student.student_id
  )}`;
  el.btnSubmit.innerHTML = `<i class="fa-solid fa-check"></i> Update Record`;
  el.btnCancelEdit.classList.remove("hidden");
  resetSubjectRows(student.marks);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

el.form.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = el.inputId.value.trim().toUpperCase();
  const dept = el.inputDept.value.trim();
  const name = el.inputName.value.trim();

  if (!id || !dept || !name) {
    showToast("Please enter Student ID, Department, and Full Name.", "error");
    return;
  }
  const { marks, error } = collectMarksFromForm();
  if (error) {
    showToast(error, "error");
    return;
  }

  try {
    if (editingId) {
      const existing = manager.getById(editingId);
      const updated = new Student({
        student_id: id,
        name,
        department: dept,
        marks,
        created_at: existing ? existing.created_at : formatNow(),
      });
      manager.update(editingId, updated);
      showToast(`Updated record for ${name} (${id}).`, "success");
    } else {
      const student = new Student({ student_id: id, name, department: dept, marks });
      manager.add(student);
      showToast(`Added ${name} (${id}) successfully!`, "success");
    }
    exitEditMode();
    render();
  } catch (err) {
    showToast(err.message, "error");
  }
});

/* ---------- Rendering ---------- */

function getFilteredStudents() {
  const query = el.searchInput.value.trim().toLowerCase();
  const badgeFilter = el.filterBadge.value;
  const sortMode = el.sortBy.value;

  const list = manager.students.filter((s) => {
    const matchesQuery =
      !query ||
      s.student_id.toLowerCase().includes(query) ||
      s.name.toLowerCase().includes(query) ||
      s.department.toLowerCase().includes(query);
    const matchesBadge = badgeFilter === "ALL" || s.badge === badgeFilter;
    return matchesQuery && matchesBadge;
  });

  list.sort((a, b) => {
    if (sortMode === "gpa-desc") return b.gpa - a.gpa || b.average - a.average;
    if (sortMode === "gpa-asc") return a.gpa - b.gpa || a.average - b.average;
    if (sortMode === "name-asc") return a.name.localeCompare(b.name);
    return a.student_id.localeCompare(b.student_id);
  });

  return list;
}

function renderSummary() {
  const summary = manager.getSummary();
  el.statTotal.textContent = summary.total;
  el.statAvg.textContent = `${summary.avg.toFixed(1)}%`;
  el.statGpa.textContent = summary.gpa.toFixed(2);
  el.statDistinction.textContent = summary.distinction;
  el.passFailSummary.textContent = `Pass: ${summary.pass} • Fail: ${summary.fail}`;

  if (summary.topper) {
    el.topperName.textContent = summary.topper.name;
    el.topperMeta.textContent = `${summary.topper.student_id} • ${summary.topper.average.toFixed(
      1
    )}% • GPA ${summary.topper.gpa.toFixed(2)}`;
  } else {
    el.topperName.textContent = "—";
    el.topperMeta.textContent = "No graded records yet";
  }

  const maxCount = Math.max(1, ...Object.values(summary.distribution));
  el.distBars.innerHTML = GRADE_ORDER.map((grade) => {
    const count = summary.distribution[grade];
    const pct = count ? Math.max(10, Math.round((count / maxCount) * 100)) : 4;
    const failClass = grade === "F" ? "fail" : "";
    return `
      <div class="dist-col">
        <span class="dist-count">${count}</span>
        <div class="dist-track">
          <div class="dist-fill ${failClass}" style="height: ${pct}%"></div>
        </div>
        <span class="dist-grade">${grade}</span>
      </div>
    `;
  }).join("");
}

function renderTable() {
  const records = getFilteredStudents();
  el.filteredCount.textContent = records.length;

  if (!records.length) {
    el.recordsTable.classList.add("hidden");
    el.emptyState.classList.remove("hidden");
    el.recordsTbody.innerHTML = "";
    return;
  }

  el.recordsTable.classList.remove("hidden");
  el.emptyState.classList.add("hidden");

  el.recordsTbody.innerHTML = records
    .map(
      (s) => `
      <tr>
        <td class="mono"><strong>${escapeHtml(s.student_id)}</strong></td>
        <td>
          <div class="student-name">${escapeHtml(s.name)}</div>
          <div class="student-dept">${escapeHtml(s.department)} • ${
        Object.keys(s.marks).length
      } subjects</div>
        </td>
        <td class="mono">${s.average.toFixed(2)}%</td>
        <td class="mono"><strong>${s.gpa.toFixed(2)}</strong></td>
        <td><span class="grade-pill ${gradeTone(s.grade)}">${s.grade}</span></td>
        <td><span class="status-badge ${badgeTone(s.badge)}">${escapeHtml(
        s.badge === "First Class with Distinction" ? "Distinction" : s.badge
      )}</span></td>
        <td class="text-right">
          <button type="button" class="icon-action" data-action="view" data-id="${escapeHtml(
            s.student_id
          )}" title="View Marksheet">
            <i class="fa-regular fa-eye"></i>
          </button>
          <button type="button" class="icon-action" data-action="edit" data-id="${escapeHtml(
            s.student_id
          )}" title="Edit Record">
            <i class="fa-regular fa-pen-to-square"></i>
          </button>
          <button type="button" class="icon-action delete" data-action="delete" data-id="${escapeHtml(
            s.student_id
          )}" title="Delete Record">
            <i class="fa-regular fa-trash-can"></i>
          </button>
        </td>
      </tr>
    `
    )
    .join("");
}

function render() {
  renderSummary();
  renderTable();
}

el.searchInput.addEventListener("input", renderTable);
el.filterBadge.addEventListener("change", renderTable);
el.sortBy.addEventListener("change", renderTable);

el.recordsTbody.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const student = manager.getById(btn.dataset.id);
  if (!student) return;

  if (btn.dataset.action === "view") {
    openMarksheet(student);
  } else if (btn.dataset.action === "edit") {
    startEdit(student);
  } else if (btn.dataset.action === "delete") {
    openConfirm(
      "Delete Student Record",
      `Are you sure you want to delete ${student.name} (${student.student_id})?`,
      () => {
        if (editingId === student.student_id) exitEditMode();
        manager.remove(student.student_id);
        render();
        showToast(`Deleted ${student.name} (${student.student_id}).`, "info");
      }
    );
  }
});

/* ---------- Modals ---------- */

function openModal(id) {
  document.getElementById(id).classList.remove("hidden");
}

function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

document.querySelectorAll("[data-close-modal]").forEach((node) => {
  node.addEventListener("click", () => closeModal(node.dataset.closeModal));
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal("detail-modal");
    closeModal("confirm-modal");
  }
});

function openConfirm(title, message, onConfirm) {
  el.confirmTitle.textContent = title;
  el.confirmMessage.textContent = message;
  pendingConfirmAction = onConfirm;
  openModal("confirm-modal");
}

el.btnConfirmYes.addEventListener("click", () => {
  closeModal("confirm-modal");
  if (typeof pendingConfirmAction === "function") {
    pendingConfirmAction();
    pendingConfirmAction = null;
  }
});

function openMarksheet(student) {
  const rows = Object.entries(student.marks)
    .map(([sub, score]) => {
      const gp = scoreToGradePoint(score);
      const result = score >= 40 ? "Pass" : "Fail";
      const cls = score >= 40 ? "tone-emerald" : "tone-rose";
      return `
        <tr>
          <td>${escapeHtml(sub)}</td>
          <td class="mono">${score.toFixed(2)} / 100</td>
          <td class="mono">${gp.toFixed(1)}</td>
          <td><span class="status-badge ${cls}">${result}</span></td>
        </tr>
      `;
    })
    .join("");

  el.marksheetBody.innerHTML = `
    <div class="ms-header">
      <h2 id="modal-title">${escapeHtml(student.name)}</h2>
      <div class="ms-meta">
        <div>Student ID: <strong class="mono">${escapeHtml(
          student.student_id
        )}</strong></div>
        <div>Department: <strong>${escapeHtml(student.department)}</strong></div>
        <div>Status: <strong class="status-badge ${badgeTone(
          student.badge
        )}">${escapeHtml(student.badge)}</strong></div>
        <div>Recorded: <strong>${escapeHtml(student.created_at)}</strong></div>
      </div>
    </div>

    <table class="ms-table">
      <thead>
        <tr>
          <th>Subject</th>
          <th>Marks</th>
          <th>Grade Pt</th>
          <th>Result</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <div class="ms-summary">
      <div>
        <span>Total</span>
        <strong>${student.total.toFixed(1)} / ${
    student.subjectScores.length * 100
  }</strong>
      </div>
      <div>
        <span>Average</span>
        <strong>${student.average.toFixed(2)}%</strong>
      </div>
      <div>
        <span>GPA</span>
        <strong>${student.gpa.toFixed(2)} / 10</strong>
      </div>
      <div>
        <span>Grade</span>
        <strong>${student.grade}</strong>
      </div>
    </div>
  `;
  openModal("detail-modal");
}

el.btnPrintMarksheet.addEventListener("click", () => window.print());

/* ---------- Toolbar Actions ---------- */

el.btnLoadSample.addEventListener("click", () => {
  manager.loadSamples();
  exitEditMode();
  render();
  showToast("Loaded 4 sample student records.", "success");
});

el.btnClearAll.addEventListener("click", () => {
  if (!manager.students.length) return;
  openConfirm(
    "Clear All Records",
    "This will permanently delete all student records saved in this browser.",
    () => {
      exitEditMode();
      manager.clearAll();
      render();
      showToast("All records cleared.", "info");
    }
  );
});

el.btnExportJson.addEventListener("click", () => {
  if (!manager.students.length) {
    showToast("No records available to export.", "error");
    return;
  }
  const blob = new Blob([JSON.stringify(manager.students, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "students.json";
  a.click();
  URL.revokeObjectURL(url);
  showToast("Exported students.json successfully!", "success");
});

el.importJson.addEventListener("change", (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      const count = manager.importRecords(parsed);
      exitEditMode();
      render();
      showToast(`Imported ${count} student record(s).`, "success");
    } catch (err) {
      showToast(`Import failed: ${err.message}`, "error");
    }
  };
  reader.readAsText(file);
});

/* ---------- Boot ---------- */
resetSubjectRows();
render();
