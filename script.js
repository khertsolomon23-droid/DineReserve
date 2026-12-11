// PAGE NAVIGATION
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;

function showPage(page) {
    document.querySelectorAll(".page").forEach(item => {
        item.classList.add("hidden");
    });

    document.getElementById(page).classList.remove("hidden");

    document.querySelector("header").style.display =
        ["dashboard", "admin"].includes(page) ? "none" : "flex";

    if (page === "dashboard" && currentUser) {
        document.getElementById("customerName").textContent =
            currentUser.name;
    }

    window.scrollTo(0, 0);
}

function goBack() {
    showPage(currentUser ? "dashboard" : "home");
}

// NOTIFICATION
function notify(message) {
    let toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// GET DATA
function getUsers() {
    return JSON.parse(localStorage.getItem("users")) || [];
}

function getBookings() {
    return JSON.parse(localStorage.getItem("bookings")) || [];
}

// REGISTER
document.getElementById("registerForm")
.addEventListener("submit", function(e) {
    e.preventDefault();

    let name = document.getElementById("regName").value.trim();
    let email = document.getElementById("regEmail").value.trim().toLowerCase();
    let password = document.getElementById("regPassword").value;

    let users = getUsers();

    if (users.some(user => user.email === email)) {
        notify("Email already exists!");
        return;
    }

    users.push({ name, email, password });

    localStorage.setItem("users", JSON.stringify(users));

    this.reset();

    notify("Registration successful!");
    showPage("login");
});

// CUSTOMER LOGIN
document.getElementById("loginForm")
.addEventListener("submit", function(e) {
    e.preventDefault();

    let email = document.getElementById("loginEmail").value.trim().toLowerCase();
    let password = document.getElementById("loginPassword").value;

    let user = getUsers().find(item =>
        item.email === email && item.password === password
    );

    if (!user) {
        notify("Incorrect email or password!");
        return;
    }

    currentUser = {
        name: user.name,
        email: user.email,
        role: "customer"
    };

    localStorage.setItem("currentUser", JSON.stringify(currentUser));

    this.reset();

    showPage("dashboard");
    notify("Welcome to DineReserve!");
});

// ADMIN LOGIN
document.getElementById("adminForm")
.addEventListener("submit", function(e) {
    e.preventDefault();

    let email = document.getElementById("adminEmail").value;
    let password = document.getElementById("adminPassword").value;

    if (email === "admin@dinereserve.com" &&
        password === "admin123") {

        currentUser = {
            name: "Administrator",
            email: email,
            role: "admin"
        };

        localStorage.setItem("currentUser", JSON.stringify(currentUser));

        this.reset();

        renderAdmin();
        showPage("admin");

        notify("Admin login successful!");
    } else {
        notify("Invalid admin account!");
    }
});

// SUBMIT RESERVATION
document.getElementById("reservationForm")
.addEventListener("submit", function(e) {
    e.preventDefault();

    if (!currentUser || currentUser.role !== "customer") {
        notify("Please login first!");
        showPage("login");
        return;
    }

    let booking = {
        id: Date.now(),
        name: currentUser.name,
        email: currentUser.email,
        date: document.getElementById("resDate").value,
        time: document.getElementById("resTime").value,
        guests: document.getElementById("resGuests").value,
        request: document.getElementById("resRequest").value,
        status: "Pending"
    };

    let bookings = getBookings();

    bookings.push(booking);

    localStorage.setItem("bookings", JSON.stringify(bookings));

    this.reset();

    notify("Reservation submitted!");

    renderMyBookings();
    showPage("bookings");
});

// DISPLAY CUSTOMER BOOKINGS
function renderMyBookings() {
    let bookings = getBookings().filter(item =>
        item.email === currentUser.email
    );

    let rows = document.getElementById("myBookings");

    rows.innerHTML = "";

    bookings.forEach(item => {
        rows.innerHTML += `
            <tr>
                <td>${item.date}</td>
                <td>${item.time}</td>
                <td>${item.guests}</td>
                <td>${escapeHTML(item.request || "None")}</td>
                <td class="status">${item.status}</td>
            </tr>
        `;
    });

    document.getElementById("emptyBookings").style.display =
        bookings.length ? "none" : "block";
}

// ADMIN DASHBOARD
function renderAdmin() {
    let bookings = getBookings();

    document.getElementById("totalCount").textContent =
        bookings.length;

    document.getElementById("pendingCount").textContent =
        bookings.filter(item => item.status === "Pending").length;

    document.getElementById("confirmedCount").textContent =
        bookings.filter(item => item.status === "Confirmed").length;

    let rows = document.getElementById("allBookings");

    rows.innerHTML = "";

    bookings.forEach(item => {
        rows.innerHTML += `
            <tr>
                <td>${escapeHTML(item.name)}</td>
                <td>${item.date}</td>
                <td>${item.time}</td>
                <td>${item.guests}</td>
                <td>${escapeHTML(item.request || "None")}</td>
                <td class="status">${item.status}</td>
                <td>
                    <button class="action confirm"
                    onclick="changeStatus(${item.id}, 'Confirmed')">
                    Confirm</button>

                    <button class="action cancel"
                    onclick="changeStatus(${item.id}, 'Cancelled')">
                    Cancel</button>
                </td>
            </tr>
        `;
    });

    document.getElementById("emptyAdmin").style.display =
        bookings.length ? "none" : "block";
}

// CHANGE RESERVATION STATUS
function changeStatus(id, status) {
    let bookings = getBookings();

    let booking = bookings.find(item => item.id === id);

    if (booking) {
        booking.status = status;

        localStorage.setItem("bookings", JSON.stringify(bookings));

        renderAdmin();

        notify("Reservation updated!");
    }
}

// ESCAPE USER TEXT
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// LOGOUT
function logout() {
    currentUser = null;

    localStorage.removeItem("currentUser");

    showPage("home");

    notify("Successfully logged out!");
}

// SET MINIMUM RESERVATION DATE
document.getElementById("resDate").min =
    new Date().toISOString().split("T")[0];

// CHECK LOGIN AFTER REFRESH
if (currentUser && currentUser.role === "admin") {
    renderAdmin();
    showPage("admin");
} else if (currentUser && currentUser.role === "customer") {
    showPage("dashboard");
} else {
    showPage("home");
}
