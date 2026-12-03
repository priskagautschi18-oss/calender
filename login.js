const loginForm = document.getElementById("login-form");
const loginStatus = document.getElementById("login-status");
const loginButton = document.getElementById("login-button");
const apiBaseUrl = `${new URL(".", window.location.href).pathname.replace(/\/$/, "")}/api`;

async function verifyExistingLogin() {
  const token = localStorage.getItem("friendcalToken");

  if (!token) return;

  try {
    const response = await fetch(`${apiBaseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (response.ok) {
      window.location.replace("calendar.html");
      return;
    }
  } catch (error) {
    // Die reguläre Anmeldung bleibt verfügbar, wenn die API nicht erreichbar ist.
  }

  localStorage.removeItem("friendcalToken");
  localStorage.removeItem("friendcalUser");
}

async function login(event) {
  event.preventDefault();

  if (!loginForm.checkValidity()) {
    loginForm.reportValidity();
    return;
  }

  loginButton.disabled = true;
  loginStatus.className = "form-status";
  loginStatus.textContent = "Anmeldung wird geprüft …";

  try {
    const formData = new FormData(loginForm);
    const response = await fetch(`${apiBaseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier: formData.get("identifier"),
        password: formData.get("password")
      })
    });
    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error?.message || "Anmeldung fehlgeschlagen.");
    }

    localStorage.setItem("friendcalToken", payload.data.token);
    localStorage.setItem("friendcalUser", JSON.stringify(payload.data.user));
    loginStatus.classList.add("form-status--success");
    loginStatus.textContent = "Anmeldung erfolgreich.";

    window.location.replace("calendar.html");
  } catch (error) {
    loginStatus.classList.add("form-status--error");
    loginStatus.textContent = error.message;
  } finally {
    loginButton.disabled = false;
  }
}

loginForm.addEventListener("submit", login);
verifyExistingLogin();
