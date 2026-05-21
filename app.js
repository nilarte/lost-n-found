const STORAGE_KEY = "lostFoundReportsV1";

const reportForm = document.getElementById("report-form");
const reportList = document.getElementById("reportList");
const reportTemplate = document.getElementById("reportTemplate");
const searchInput = document.getElementById("search");
const filterType = document.getElementById("filterType");
const filterStatus = document.getElementById("filterStatus");
const exportBtn = document.getElementById("exportBtn");
const importFile = document.getElementById("importFile");
const clearBtn = document.getElementById("clearBtn");

let reports = loadReports();

reportForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const newReport = {
    id: crypto.randomUUID(),
    type: document.getElementById("type").value,
    itemName: document.getElementById("itemName").value.trim(),
    location: document.getElementById("location").value.trim(),
    date: document.getElementById("date").value,
    contact: document.getElementById("contact").value.trim(),
    description: document.getElementById("description").value.trim(),
    resolved: false,
    upvotes: 0,
    createdAt: new Date().toISOString(),
  };

  reports.unshift(newReport);
  persist();
  reportForm.reset();
  render();
});

[searchInput, filterType, filterStatus].forEach((el) => el.addEventListener("input", render));

exportBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(reports, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `lost-found-export-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
});

importFile.addEventListener("change", async () => {
  const file = importFile.files?.[0];
  if (!file) return;
  try {
    const imported = JSON.parse(await file.text());
    if (!Array.isArray(imported)) throw new Error("Invalid format");
    reports = imported.filter((r) => r && r.id && r.itemName);
    persist();
    render();
  } catch {
    alert("Could not import file. Use a valid export JSON.");
  }
  importFile.value = "";
});

clearBtn.addEventListener("click", () => {
  if (!confirm("Delete all reports? This cannot be undone.")) return;
  reports = [];
  persist();
  render();
});

function loadReports() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
}

function render() {
  const search = searchInput.value.trim().toLowerCase();
  const type = filterType.value;
  const status = filterStatus.value;

  reportList.innerHTML = "";

  const filtered = reports.filter((r) => {
    const haystack = `${r.itemName} ${r.location} ${r.description}`.toLowerCase();
    const matchSearch = !search || haystack.includes(search);
    const matchType = type === "all" || r.type === type;
    const matchStatus =
      status === "all" || (status === "open" ? !r.resolved : r.resolved);
    return matchSearch && matchType && matchStatus;
  });

  if (!filtered.length) {
    reportList.innerHTML = "<li>No reports found.</li>";
    return;
  }

  filtered.forEach((report) => {
    const node = reportTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector(".badge").textContent = report.type;
    node.querySelector(".status").textContent = report.resolved ? "Resolved" : "Open";
    node.querySelector(".name").textContent = report.itemName;
    node.querySelector(".meta").textContent = `${report.location} • ${report.date}`;
    node.querySelector(".desc").textContent = report.description || "No description provided.";
    node.querySelector(".contact").textContent = `Contact: ${report.contact}`;
    node.querySelector(".upvote span").textContent = report.upvotes;

    node.querySelector(".upvote").addEventListener("click", () => {
      report.upvotes += 1;
      persist();
      render();
    });

    const statusBtn = node.querySelector(".toggle-status");
    statusBtn.textContent = report.resolved ? "Reopen" : "Mark resolved";
    statusBtn.addEventListener("click", () => {
      report.resolved = !report.resolved;
      persist();
      render();
    });

    node.querySelector(".delete").addEventListener("click", () => {
      reports = reports.filter((r) => r.id !== report.id);
      persist();
      render();
    });

    reportList.appendChild(node);
  });
}

render();
