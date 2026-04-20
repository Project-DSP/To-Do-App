let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");

/* 🔔 Toast */
function showToast(msg, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerText = msg;

  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add("show"), 100);

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

/* ⏳ Loader */
function showLoader() {
  const loader = document.createElement("div");
  loader.id = "loader";
  loader.innerHTML = `<div class="spinner"></div>`;
  document.body.appendChild(loader);
}

function hideLoader() {
  const loader = document.getElementById("loader");
  if (loader) loader.remove();
}

/* 🧠 Fake API */
function fakeApi(data) {
  return new Promise((resolve, reject) => {
    showLoader();

    setTimeout(() => {
      hideLoader();

      if (Math.random() > 0.3) resolve(data);
      else reject("Server Error! Try again.");
    }, 1200);
  });
}

/* 💾 Save */
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

/* 🎨 Render */
function renderTasks() {
  taskList.innerHTML = "";

  let filtered = tasks.filter(t => {
    if (currentFilter === "completed") return t.completed;
    if (currentFilter === "pending") return !t.completed;
    return true;
  });

  if (filtered.length === 0) {
    taskList.innerHTML = `<p style="color:gray;">No tasks</p>`;
    return;
  }

  filtered.forEach((task, index) => {
    const li = document.createElement("li");
    li.className = "task-item";

    li.innerHTML = `
      <span class="${task.completed ? 'completed' : ''}">
        ${task.text}
      </span>
      <div>
        <button onclick="toggleTask(${index})">✔</button>
        <button onclick="deleteTask(${index}, this)">❌</button>
      </div>
    `;

    // Fade in
    li.style.opacity = "0";
    li.style.transform = "translateY(10px)";

    setTimeout(() => {
      li.style.opacity = "1";
      li.style.transform = "translateY(0)";
    }, 100);

    taskList.appendChild(li);
  });
}

/* ➕ Add */
async function handleAddTask() {
  const text = taskInput.value.trim();

  if (!text) return showToast("Enter task!", "error");

  try {
    const newTask = { text, completed: false };

    await fakeApi(newTask);

    tasks.push(newTask);
    saveTasks();
    renderTasks();

    taskInput.value = "";

    showToast("Task added ✅");
  } catch (err) {
    showToast(err, "error");
  }
}

/* ❌ Delete */
async function deleteTask(index, btn) {
  const li = btn.closest("li");

  try {
    await fakeApi();

    li.style.opacity = "0";
    li.style.transform = "translateX(50px)";

    setTimeout(() => {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
    }, 300);

    showToast("Deleted 🗑️");
  } catch (err) {
    showToast(err, "error");
  }
}

/* ✔ Toggle */
async function toggleTask(index) {
  try {
    await fakeApi();

    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();

    showToast("Updated 🔄");
  } catch (err) {
    showToast(err, "error");
  }
}

/* 🔍 Filter */
function setFilter(filter) {
  currentFilter = filter;
  renderTasks();
}

/* ⌨️ Enter */
taskInput.addEventListener("keypress", e => {
  if (e.key === "Enter") handleAddTask();
});

/* 🚀 Init */
renderTasks();