// 1. Grab DOM elements
const titleInput = document.getElementById("title-input");
const categorySelect = document.getElementById("category-select");
const prioritySelect = document.getElementById("priority-select");
const addBtn = document.getElementById("add-btn");
const searchInput = document.getElementById("search-input");
const filterButtons = document.querySelectorAll(".filter-btn");
const requestList = document.getElementById("request-list");

const countOpenEl = document.getElementById("count-open");
const countProgressEl = document.getElementById("count-progress");
const countDoneEl = document.getElementById("count-done");

const STORAGE_KEY = "opsTrackerRequests";

function loadRequests() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        return [];
    }
}

let requests = loadRequests();
let currentFilter = "all";
let searchQuery = "";

function saveRequests() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    } catch (err) {
        // Ignore storage quota or private mode errors
    }
}

// 2. Update real-time status counters
function updateStats() {
    let openCount = 0;
    let progressCount = 0;
    let doneCount = 0;

    requests.forEach(function (item) {
        if (!item) return;
        if (item.status === "open") {
            openCount++;
        } else if (item.status === "progress") {
            progressCount++;
        } else if (item.status === "done") {
            doneCount++;
        }
    });

    if (countOpenEl) countOpenEl.textContent = openCount;
    if (countProgressEl) countProgressEl.textContent = progressCount;
    if (countDoneEl) countDoneEl.textContent = doneCount;
}

// 3. Get filtered list based on status filter and search text
function getFilteredRequests() {
    return requests.filter(function (item) {
        if (!item) return false;
        const status = item.status || "open";
        const title = String(item.title || "");
        const category = String(item.category || "");
        const priority = String(item.priority || "");

        const matchesStatus = currentFilter === "all" || status === currentFilter;
        const query = searchQuery.toLowerCase();
        const matchesSearch =
            title.toLowerCase().includes(query) ||
            category.toLowerCase().includes(query) ||
            priority.toLowerCase().includes(query);

        return matchesStatus && matchesSearch;
    });
}

// 4. Render requests on screen
function renderRequests() {
    if (!requestList) {
        updateStats();
        return;
    }

    requestList.innerHTML = "";
    const visibleRequests = getFilteredRequests();

    if (visibleRequests.length === 0) {
        const emptyLi = document.createElement("li");
        emptyLi.classList.add("empty-msg");
        emptyLi.textContent = "No matching requests found.";
        requestList.appendChild(emptyLi);
        updateStats();
        return;
    }

    visibleRequests.forEach(function (item) {
        const status = item.status || "open";
        const priority = item.priority || "Medium";
        const category = item.category || "Supplies";

        const li = document.createElement("li");
        li.classList.add("request-item", "status-" + status);

        const infoDiv = document.createElement("div");
        infoDiv.classList.add("request-info");

        const titleSpan = document.createElement("span");
        titleSpan.classList.add("request-title");
        titleSpan.textContent = item.title || "";

        const badgesDiv = document.createElement("div");
        badgesDiv.classList.add("badges");

        const catBadge = document.createElement("span");
        catBadge.classList.add("badge");
        catBadge.textContent = category;

        const prioBadge = document.createElement("span");
        prioBadge.classList.add("badge", "priority-" + priority);
        prioBadge.textContent = priority;

        badgesDiv.appendChild(catBadge);
        badgesDiv.appendChild(prioBadge);
        infoDiv.appendChild(titleSpan);
        infoDiv.appendChild(badgesDiv);

        const actionsDiv = document.createElement("div");
        actionsDiv.classList.add("request-actions");

        const statusSelect = document.createElement("select");
        statusSelect.classList.add("status-select");

        const statuses = [
            { value: "open", label: "Open" },
            { value: "progress", label: "In Progress" },
            { value: "done", label: "Resolved" }
        ];

        statuses.forEach(function (st) {
            const option = document.createElement("option");
            option.value = st.value;
            option.textContent = st.label;
            if (status === st.value) {
                option.selected = true;
            }
            statusSelect.appendChild(option);
        });

        statusSelect.addEventListener("change", function () {
            updateRequestStatus(item.id, statusSelect.value);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.classList.add("delete-btn");
        deleteBtn.textContent = "✕";
        deleteBtn.addEventListener("click", function () {
            deleteRequest(item.id);
        });

        actionsDiv.appendChild(statusSelect);
        actionsDiv.appendChild(deleteBtn);

        li.appendChild(infoDiv);
        li.appendChild(actionsDiv);
        requestList.appendChild(li);
    });

    updateStats();
}

// 5. Add a new request
function addRequest() {
    if (!titleInput) return;
    const title = titleInput.value.trim();

    if (title === "") {
        return;
    }

    const newRequest = {
        id: Date.now(),
        title: title,
        category: categorySelect ? categorySelect.value : "Supplies",
        priority: prioritySelect ? prioritySelect.value : "Medium",
        status: "open"
    };

    requests.unshift(newRequest);
    saveRequests();
    renderRequests();

    titleInput.value = "";
    titleInput.focus();
}

// 6. Update status of an existing request
function updateRequestStatus(id, newStatus) {
    requests = requests.map(function (item) {
        if (item && item.id === id) {
            return {
                id: item.id,
                title: item.title,
                category: item.category,
                priority: item.priority,
                status: newStatus
            };
        }
        return item;
    });

    saveRequests();
    renderRequests();
}

// 7. Delete a request
function deleteRequest(id) {
    requests = requests.filter(function (item) {
        return item && item.id !== id;
    });

    saveRequests();
    renderRequests();
}

// 8. Event listeners for form, search, and filter buttons
if (addBtn) {
    addBtn.addEventListener("click", addRequest);
}

if (searchInput) {
    searchInput.addEventListener("input", function () {
        searchQuery = searchInput.value.trim();
        renderRequests();
    });
}

filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
        filterButtons.forEach(function (b) {
            b.classList.remove("active");
        });
        btn.classList.add("active");
        currentFilter = btn.getAttribute("data-filter") || "all";
        renderRequests();
    });
});

// Initial render
renderRequests();