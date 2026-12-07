// script.js - all the JavaScript for the website

// ---------- 0. SETTINGS (edit these) ----------
// Default date of the engagement ceremony (year-month-day)
// You can also change the date on the Dashboard page
const defaultEventDate = "2027-02-13";
let eventDate = localStorage.getItem("engEventDate") || defaultEventDate;

// The two trips shown on the Trip page
const tripRoutes = ["Kedah to Terengganu", "Johor to Terengganu"];

// Suggested budget categories (you can still type any other category)
const categories = ["Ring", "Hantaran", "Attire", "Food", "Decoration", "Photography", "Travel", "Others"];

// ---------- 1. SAMPLE DATA (replace with your real numbers) ----------
// Budget: amount of each item (RM)
const defaultBudget = [
  { item: "Engagement ring",     category: "Ring",        amount: 1800 },
  { item: "Hantaran trays",      category: "Hantaran",    amount: 1500 },
  { item: "Engagement outfits",  category: "Attire",      amount: 900 },
  { item: "Catering",            category: "Food",        amount: 3000 },
  { item: "Dais and decoration", category: "Decoration",  amount: 1200 },
  { item: "Photographer",        category: "Photography", amount: 800 },
  { item: "Petrol and toll",     category: "Travel",      amount: 400 },
  { item: "Hotel stay",          category: "Travel",      amount: 600 }
];

// Trip: stops for each route (the engagement ceremony is on the date in the settings)
const defaultTrip = [
  { route: "Kedah to Terengganu", date: "2027-02-12", time: "08:00", activity: "Leave home", place: "Alor Setar, Kedah" },
  { route: "Kedah to Terengganu", date: "2027-02-12", time: "11:00", activity: "Rest stop", place: "Gerik, Perak" },
  { route: "Kedah to Terengganu", date: "2027-02-12", time: "13:30", activity: "Lunch", place: "Jeli, Kelantan" },
  { route: "Kedah to Terengganu", date: "2027-02-12", time: "18:00", activity: "Arrive and check in", place: "Kuala Terengganu" },
  { route: "Kedah to Terengganu", date: "2027-02-14", time: "09:00", activity: "Drive back to Kedah", place: "Kuala Terengganu" },
  { route: "Johor to Terengganu", date: "2027-02-12", time: "07:00", activity: "Leave home", place: "Johor Bahru, Johor" },
  { route: "Johor to Terengganu", date: "2027-02-12", time: "10:30", activity: "Rest stop", place: "Mersing, Johor" },
  { route: "Johor to Terengganu", date: "2027-02-12", time: "13:00", activity: "Lunch", place: "Kuantan, Pahang" },
  { route: "Johor to Terengganu", date: "2027-02-12", time: "17:00", activity: "Arrive and check in", place: "Kuala Terengganu" },
  { route: "Johor to Terengganu", date: "2027-02-14", time: "09:00", activity: "Drive back to Johor", place: "Kuala Terengganu" }
];

// Tentative: the programme on the day of the ceremony
const defaultProgramme = [
  { time: "09:00", name: "Guests arrive",             pic: "Family" },
  { time: "10:00", name: "Welcome speech",            pic: "Family representative" },
  { time: "10:15", name: "Doa recital",               pic: "Imam" },
  { time: "10:30", name: "Exchange of hantaran",      pic: "Both families" },
  { time: "11:00", name: "Ring ceremony",             pic: "Mothers" },
  { time: "11:30", name: "Lunch",                     pic: "Caterer" },
  { time: "12:30", name: "Photo session",             pic: "Photographer" },
  { time: "13:30", name: "End of programme",          pic: "Family" }
];

// Load a list from the browser (or use the sample data the first time)
function loadList(key, defaults) {
  const saved = localStorage.getItem(key);
  if (saved) return JSON.parse(saved);
  return defaults;
}

// Save a list in the browser
function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

let budget = loadList("engBudget", defaultBudget);
// Older saved data used "paid" and "estimated": keep the paid number as the amount
budget = budget.map(function (b) {
  return { item: b.item, category: b.category, amount: (b.amount !== undefined) ? b.amount : b.paid };
});
let trip = loadList("engTrip", defaultTrip);
// Older saved stops have no route: put them in the first trip
trip = trip.map(function (t) {
  return { route: t.route || tripRoutes[0], date: t.date, time: t.time, activity: t.activity, place: t.place };
});
let programme = loadList("engProgramme", defaultProgramme);

// ---------- 2. LOGIN / REGISTER / LOGOUT ----------
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

// Show the register form, hide the login form (and the opposite)
function showRegister() {
  loginForm.classList.add("d-none");
  registerForm.classList.remove("d-none");
}
function showLogin() {
  registerForm.classList.add("d-none");
  loginForm.classList.remove("d-none");
}

if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const user = document.getElementById("username").value.trim();
    const pass = document.getElementById("password").value;
    const error = document.getElementById("loginError");

    // Hardcoded account
    let valid = (user === "admin" && pass === "1234");

    // Accounts made on the register form (kept in the browser)
    const saved = JSON.parse(localStorage.getItem("users") || "[]");
    for (let i = 0; i < saved.length; i++) {
      if (saved[i].user === user && saved[i].pass === pass) valid = true;
    }

    if (valid) {
      sessionStorage.setItem("loggedIn", user);
      window.location.href = "dashboard.html";
    } else {
      error.textContent = "Invalid username or password. Please try again.";
      error.classList.remove("d-none");
    }
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const user = document.getElementById("newUsername").value.trim();
    const pass = document.getElementById("newPassword").value;
    const msg = document.getElementById("registerMsg");

    if (user.length < 3 || pass.length < 4) {
      msg.className = "alert alert-danger";
      msg.textContent = "Username needs 3+ characters and password needs 4+ characters.";
      return;
    }
    const saved = JSON.parse(localStorage.getItem("users") || "[]");
    saved.push({ user: user, pass: pass });
    localStorage.setItem("users", JSON.stringify(saved));

    msg.className = "alert alert-success";
    msg.textContent = "Account created. You can log in now.";
  });
}

// Pages other than the login page must be protected
function checkLogin() {
  if (!sessionStorage.getItem("loggedIn")) {
    window.location.href = "index.html";
  }
}

function logout() {
  sessionStorage.removeItem("loggedIn");
  window.location.href = "index.html";
}

// ---------- 3. HELPER FUNCTIONS ----------
// Add up all numbers in a list
function sumOf(list) {
  let total = 0;
  for (let i = 0; i < list.length; i++) total += list[i];
  return total;
}

// Show a number as money, e.g. RM 1,500
function rm(n) {
  return "RM " + n.toLocaleString("en-MY");
}

// ---------- 4. BUDGET PAGE (CRUD) ----------
let editBudget = -1;   // -1 means we are adding, otherwise the row being edited

// Put the suggested categories into the suggestion list of the form
function fillCategoryDropdown() {
  let html = "";
  for (let i = 0; i < categories.length; i++) {
    html += "<option>" + categories[i] + "</option>";
  }
  document.getElementById("categoryList").innerHTML = html;
}

// READ: show the budget in the table
function loadBudgetTable() {
  const body = document.getElementById("budgetBody");
  let html = "";
  for (let i = 0; i < budget.length; i++) {
    const b = budget[i];
    html += "<tr><td>" + b.item + "</td><td>" + b.category + "</td><td>" +
            rm(b.amount) + "</td>" +
            "<td><button class='btn btn-outline-secondary btn-sm me-1' onclick='editBudgetRow(" + i + ")'>Edit</button>" +
            "<button class='btn btn-outline-danger btn-sm' onclick='deleteBudgetRow(" + i + ")'>Delete</button></td></tr>";
  }
  body.innerHTML = html;

  const total = sumOf(budget.map(function (b) { return b.amount; }));
  document.getElementById("budgetTotal").textContent = rm(total);
}

// CREATE or UPDATE: save the form
function saveBudget(e) {
  e.preventDefault();
  const row = {
    item: document.getElementById("budgetItem").value.trim(),
    category: document.getElementById("budgetCategory").value.trim(),
    amount: Number(document.getElementById("budgetAmount").value)
  };
  if (editBudget === -1) {
    budget.push(row);
  } else {
    budget[editBudget] = row;
  }
  saveList("engBudget", budget);
  resetBudgetForm();
  loadBudgetTable();
}

// UPDATE: copy a row into the form so it can be changed
function editBudgetRow(index) {
  const b = budget[index];
  document.getElementById("budgetItem").value = b.item;
  document.getElementById("budgetCategory").value = b.category;
  document.getElementById("budgetAmount").value = b.amount;
  editBudget = index;
  document.getElementById("budgetButton").textContent = "Save changes";
  window.scrollTo(0, 0);
}

// DELETE: remove a row
function deleteBudgetRow(index) {
  if (confirm("Delete \"" + budget[index].item + "\"?")) {
    budget.splice(index, 1);
    saveList("engBudget", budget);
    resetBudgetForm();
    loadBudgetTable();
  }
}

function resetBudgetForm() {
  document.getElementById("budgetForm").reset();
  editBudget = -1;
  document.getElementById("budgetButton").textContent = "Add";
}

// ---------- 5. TRIP PAGE (CRUD) ----------
let editTrip = -1;

// Put the trip names into the dropdown of the form and above the tables
function fillRouteDropdown() {
  let html = "";
  for (let i = 0; i < tripRoutes.length; i++) {
    html += "<option>" + tripRoutes[i] + "</option>";
  }
  document.getElementById("tripRoute").innerHTML = html;
  document.getElementById("tripTitle0").textContent = "Trip 1: " + tripRoutes[0];
  document.getElementById("tripTitle1").textContent = "Trip 2: " + tripRoutes[1];
}

// Make the table rows for one trip
function tripRows(route) {
  let html = "";
  for (let i = 0; i < trip.length; i++) {
    const t = trip[i];
    if (t.route === route) {
      html += "<tr><td>" + t.date + "</td><td>" + t.time + "</td><td>" +
              t.activity + "</td><td>" + t.place + "</td>" +
              "<td><button class='btn btn-outline-secondary btn-sm me-1' onclick='editTripRow(" + i + ")'>Edit</button>" +
              "<button class='btn btn-outline-danger btn-sm' onclick='deleteTripRow(" + i + ")'>Delete</button></td></tr>";
    }
  }
  return html;
}

// READ: show both trips
function loadTripTable() {
  document.getElementById("tripBody0").innerHTML = tripRows(tripRoutes[0]);
  document.getElementById("tripBody1").innerHTML = tripRows(tripRoutes[1]);
}

// CREATE or UPDATE
function saveTrip(e) {
  e.preventDefault();
  const row = {
    route: document.getElementById("tripRoute").value,
    date: document.getElementById("tripDate").value,
    time: document.getElementById("tripTime").value,
    activity: document.getElementById("tripActivity").value.trim(),
    place: document.getElementById("tripPlace").value.trim()
  };
  if (editTrip === -1) {
    trip.push(row);
  } else {
    trip[editTrip] = row;
  }
  // Keep the stops in order of date and time
  trip.sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
  saveList("engTrip", trip);
  resetTripForm();
  loadTripTable();
}

// UPDATE
function editTripRow(index) {
  const t = trip[index];
  document.getElementById("tripRoute").value = t.route;
  document.getElementById("tripDate").value = t.date;
  document.getElementById("tripTime").value = t.time;
  document.getElementById("tripActivity").value = t.activity;
  document.getElementById("tripPlace").value = t.place;
  editTrip = index;
  document.getElementById("tripButton").textContent = "Save changes";
  window.scrollTo(0, 0);
}

// DELETE
function deleteTripRow(index) {
  if (confirm("Delete \"" + trip[index].activity + "\"?")) {
    trip.splice(index, 1);
    saveList("engTrip", trip);
    resetTripForm();
    loadTripTable();
  }
}

function resetTripForm() {
  document.getElementById("tripForm").reset();
  editTrip = -1;
  document.getElementById("tripButton").textContent = "Add";
}

// ---------- 6. TENTATIVE PAGE (CRUD) ----------
let editProgramme = -1;

// READ
function loadProgrammeTable() {
  const body = document.getElementById("programmeBody");
  let html = "";
  for (let i = 0; i < programme.length; i++) {
    const p = programme[i];
    html += "<tr><td>" + p.time + "</td><td>" + p.name + "</td><td>" + p.pic + "</td>" +
            "<td><button class='btn btn-outline-secondary btn-sm me-1' onclick='editProgrammeRow(" + i + ")'>Edit</button>" +
            "<button class='btn btn-outline-danger btn-sm' onclick='deleteProgrammeRow(" + i + ")'>Delete</button></td></tr>";
  }
  body.innerHTML = html;
}

// CREATE or UPDATE
function saveProgramme(e) {
  e.preventDefault();
  const row = {
    time: document.getElementById("progTime").value,
    name: document.getElementById("progName").value.trim(),
    pic: document.getElementById("progPic").value.trim()
  };
  if (editProgramme === -1) {
    programme.push(row);
  } else {
    programme[editProgramme] = row;
  }
  // Keep the programme in order of time
  programme.sort(function (a, b) { return a.time.localeCompare(b.time); });
  saveList("engProgramme", programme);
  resetProgrammeForm();
  loadProgrammeTable();
}

// UPDATE
function editProgrammeRow(index) {
  const p = programme[index];
  document.getElementById("progTime").value = p.time;
  document.getElementById("progName").value = p.name;
  document.getElementById("progPic").value = p.pic;
  editProgramme = index;
  document.getElementById("progButton").textContent = "Save changes";
  window.scrollTo(0, 0);
}

// DELETE
function deleteProgrammeRow(index) {
  if (confirm("Delete \"" + programme[index].name + "\"?")) {
    programme.splice(index, 1);
    saveList("engProgramme", programme);
    resetProgrammeForm();
    loadProgrammeTable();
  }
}

function resetProgrammeForm() {
  document.getElementById("programmeForm").reset();
  editProgramme = -1;
  document.getElementById("progButton").textContent = "Add";
}

// ---------- 7. DASHBOARD ----------
// Show how many days are left until the ceremony
function showDays() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const event = new Date(eventDate + "T00:00:00");
  const days = Math.round((event - today) / 86400000);
  document.getElementById("daysToGo").textContent = (days >= 0) ? days : "Done";
}

// Save a new ceremony date from the dashboard
function saveEventDate() {
  const value = document.getElementById("eventInput").value;
  if (value === "") return;
  eventDate = value;
  localStorage.setItem("engEventDate", value);
  showDays();
}

function loadDashboard() {
  const total = sumOf(budget.map(function (b) { return b.amount; }));

  document.getElementById("totalBudget").textContent = rm(total);
  document.getElementById("itemCount").textContent = budget.length;

  document.getElementById("eventInput").value = eventDate;
  showDays();

  // Work out the total for each category that is used in the budget
  const names = [];
  for (let i = 0; i < budget.length; i++) {
    if (names.indexOf(budget[i].category) === -1) names.push(budget[i].category);
  }
  const categoryTotals = names.map(function (n) {
    return sumOf(budget.filter(function (b) { return b.category === n; })
                       .map(function (b) { return b.amount; }));
  });

  // Colours for the doughnut chart (they repeat if there are many categories)
  const palette = ["#6b2737", "#b8923a", "#3d7a55", "#2e6db0", "#a8541f", "#7d6b91", "#9aa5b5", "#c9a9a6"];
  const colours = names.map(function (n, i) { return palette[i % palette.length]; });

  // Chart 1: where the budget goes (doughnut)
  new Chart(document.getElementById("categoryChart"), {
    type: "doughnut",
    data: {
      labels: names,
      datasets: [{ data: categoryTotals, backgroundColor: colours }]
    }
  });

  // Chart 2: cost of each item (bar)
  new Chart(document.getElementById("itemChart"), {
    type: "bar",
    data: {
      labels: budget.map(function (b) { return b.item; }),
      datasets: [{ label: "Amount (RM)", data: budget.map(function (b) { return b.amount; }), backgroundColor: "#6b2737" }]
    },
    options: { scales: { y: { beginAtZero: true } } }
  });
}
