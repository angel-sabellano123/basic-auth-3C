// Demo accounts. In a real system, this check would happen on a server.
const USERS = [
  { username: "admin", password: "admin123", role: "admin", name: "Angel Admin" },
  { username: "staff", password: "staff123", role: "staff", name: "Angel Staff" },
  { username: "user", password: "user123", role: "user", name: "Angel user" }
];

// The only roles the system recognizes, and the dashboard file for each.
const DASHBOARD_FILES = {
  admin: "admin-dashboard.html",
  staff: "staff-dashboard.html",
  user: "user-dashboard.html"
};

function login(username, password) {
  const account = USERS.find(function (user) {
    return user.username === username && user.password === password;
  });

  if (!account) {
    return null;
  }

  const session = { username: account.username, role: account.role, name: account.name };
  sessionStorage.setItem("session", JSON.stringify(session));
  return session;
}

function getSession() {
  const savedSession = sessionStorage.getItem("session");
  if (!savedSession) {
    return null;
  }

  try {
    const session = JSON.parse(savedSession);
    if (session && DASHBOARD_FILES[session.role]) {
      return session;
    }
  } catch {
    // If the saved text isn't valid JSON, treat it as signed out.
  }

  return null;
}

function requireRole(role) {
  const session = getSession();

  if (!session) {
    // Not logged in: back to the login page.
    window.location.href = "../index.html";
    return null;
  }

  if (session.role !== role) {
    // Logged in, but this page belongs to another role: send them to their own dashboard.
    window.location.href = DASHBOARD_FILES[session.role];
    return null;
  }

  return session;
}

function logout() {
  sessionStorage.removeItem("session");
  window.location.href = "../index.html";
}

// Shared dashboard behavior: fills in the user's details, switches
// sidebar panels, and handles the mobile menu button.
function initDashboard(session) {
  document.querySelectorAll("[data-session]").forEach(function (element) {
    element.textContent = session[element.dataset.session];
  });

  const links = document.querySelectorAll(".nav-link");
  const panels = document.querySelectorAll(".panel");
  const sidebar = document.getElementById("sidebar");

  function showPanel() {
    let id = window.location.hash.slice(1) || "overview";
    if (!document.getElementById(id) || !document.getElementById(id).classList.contains("panel")) {
      id = "overview";
    }

    panels.forEach(function (panel) {
      panel.hidden = panel.id !== id;
    });

    links.forEach(function (link) {
      const isActive = link.getAttribute("href") === "#" + id;
      link.classList.toggle("active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    sidebar.classList.remove("open");
  }

  window.addEventListener("hashchange", showPanel);
  document.getElementById("menu-toggle").addEventListener("click", function () {
    sidebar.classList.toggle("open");
  });

  // If the person presses Back after logging out, send them to the login page.
  window.addEventListener("pageshow", function () {
    if (!getSession()) {
      window.location.href = "../index.html";
    }
  });

  showPanel();
}
