const token = localStorage.getItem("friendcalToken");
const apiBaseUrl = `${new URL(".", window.location.href).pathname.replace(/\/$/, "")}/api`;

if (!token) {
  window.location.replace("index.html");
}

const state = {
  user: null,
  events: [],
  groups: [],
  users: [],
  visibleMonth: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  view: "calendar",
  selectedEventId: null
};

const elements = {
  sidebar: document.getElementById("sidebar"),
  menuButton: document.getElementById("menu-button"),
  closeButton: document.getElementById("sidebar-close"),
  backdrop: document.getElementById("sidebar-backdrop"),
  viewTitle: document.getElementById("view-title"),
  viewDescription: document.getElementById("view-description"),
  appStatus: document.getElementById("app-status"),
  calendarSection: document.getElementById("calendar-section"),
  groupsSection: document.getElementById("groups-section"),
  commonTimeSection: document.getElementById("common-time-section"),
  calendarTitle: document.getElementById("calendar-title"),
  calendarGrid: document.getElementById("calendar-grid"),
  calendarEmpty: document.getElementById("calendar-empty"),
  eventTotal: document.getElementById("event-total"),
  groupTotal: document.getElementById("group-total"),
  invitationCount: document.getElementById("invitation-count"),
  eventDialog: document.getElementById("event-dialog"),
  detailDialog: document.getElementById("detail-dialog"),
  groupDialog: document.getElementById("group-dialog"),
  eventForm: document.getElementById("event-form"),
  eventFormStatus: document.getElementById("event-form-status"),
  groupForm: document.getElementById("group-form"),
  groupFormStatus: document.getElementById("group-form-status"),
  detailStatus: document.getElementById("detail-status"),
  responseForm: document.getElementById("response-form"),
  inviteForm: document.getElementById("invite-form"),
  groupList: document.getElementById("group-list"),
  commonTimeForm: document.getElementById("common-time-form"),
  commonTimeResults: document.getElementById("common-time-results")
};

const weekDays = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const viewDescriptions = {
  calendar: "Hier siehst du alle privaten, geteilten und gemeinsamen Termine.",
  groups: "Hier werden nur Termine deiner Freundesgruppen angezeigt.",
  availability: "Hier siehst du spontane freie Zeitfenster deiner Freunde.",
  invitations: "Hier findest du Termine, zu denen du eingeladen wurdest.",
  "group-management": "Erstelle Gruppen und verwalte ihre Mitglieder.",
  "common-time": "Vergleiche freie Zeitfenster und finde eine Überschneidung."
};

async function api(path, options = {}) {
  const headers = {
    Authorization: `Bearer ${token}`,
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...options.headers
  };
  const response = await fetch(`${apiBaseUrl}${path}`, { ...options, headers });

  if (response.status === 401) {
    logout();
    throw new Error("Bitte melde dich erneut an.");
  }

  if (response.status === 204) return null;

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.error?.message || "Die Anfrage ist fehlgeschlagen.");
  }

  return payload.data;
}

function logout() {
  localStorage.removeItem("friendcalToken");
  localStorage.removeItem("friendcalUser");
  window.location.replace("index.html");
}

function setStatus(message = "", type = "") {
  elements.appStatus.textContent = message;
  elements.appStatus.className = "app-status";
  if (type) elements.appStatus.classList.add(`app-status--${type}`);
}

function setFormStatus(element, message = "", type = "") {
  element.textContent = message;
  element.className = "form-status";
  if (type) element.classList.add(`form-status--${type}`);
}

function openSidebar() {
  elements.sidebar.classList.add("is-open");
  elements.backdrop.classList.add("is-visible");
  elements.menuButton.setAttribute("aria-expanded", "true");
  elements.closeButton.focus();
}

function closeSidebar() {
  elements.sidebar.classList.remove("is-open");
  elements.backdrop.classList.remove("is-visible");
  elements.menuButton.setAttribute("aria-expanded", "false");
}

function localInputValue(value) {
  if (!value) return "";
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function dateKey(value) {
  const date = new Date(value);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatDateTime(value) {
  if (!value) return "–";
  return new Intl.DateTimeFormat("de-CH", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function initials(name) {
  return String(name || "FC")
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function participationFor(event) {
  return (event.participants || []).find(
    (participant) => Number(participant.id) === Number(state.user.id)
  );
}

function participationData(participant) {
  return participant?.EventParticipant || {};
}

function visibleEvents() {
  if (state.view === "groups") {
    return state.events.filter((event) => event.visibility === "group");
  }

  if (state.view === "availability") {
    return state.events.filter((event) => event.eventType === "availability");
  }

  if (state.view === "invitations") {
    return state.events.filter((event) => {
      const participation = participationData(participationFor(event));
      return ["invited", "interested", "accepted"].includes(participation.status);
    });
  }

  return state.events;
}

function eventClass(event) {
  if (event.eventType === "availability") return "free";
  if (event.visibility === "private") return "private";
  return "group";
}

function monthRange() {
  const year = state.visibleMonth.getFullYear();
  const month = state.visibleMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const from = new Date(year, month, 1 - offset, 0, 0, 0);
  const to = new Date(year, month, 42 - offset, 23, 59, 59);
  return { from, to };
}

async function loadEvents() {
  const { from, to } = monthRange();
  const query = new URLSearchParams({
    from: from.toISOString(),
    to: to.toISOString()
  });

  state.events = await api(`/events?${query}`);
  renderCalendar();
  updateSummary();
}

async function refreshReferenceData() {
  const [groups, users] = await Promise.all([api("/groups"), api("/users")]);
  state.groups = groups;
  state.users = users;
  populateSelects();
  renderGroups();
  updateSummary();
}

function populateSelect(select, items, placeholder, includeCurrentUser = false) {
  select.replaceChildren();

  if (placeholder !== null) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = placeholder;
    select.append(option);
  }

  const allItems = includeCurrentUser ? [state.user, ...items] : items;

  allItems.forEach((item) => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.username
      ? `${item.name} (@${item.username})`
      : item.name;
    select.append(option);
  });
}

function populateSelects() {
  populateSelect(
    document.getElementById("event-group"),
    state.groups,
    "Gruppe auswählen"
  );
  populateSelect(
    document.getElementById("event-participants"),
    state.users,
    null
  );
  populateSelect(
    document.getElementById("invite-user"),
    state.users,
    "Person auswählen"
  );
  populateSelect(
    document.getElementById("group-new-member"),
    state.users,
    "Kein neues Mitglied"
  );
  populateSelect(
    document.getElementById("common-users"),
    state.users,
    null,
    true
  );
}

function updateSummary() {
  elements.eventTotal.textContent = visibleEvents().length;
  elements.groupTotal.textContent = state.groups.length;

  const invitations = state.events.filter((event) => {
    const participation = participationData(participationFor(event));
    return participation.status === "invited";
  }).length;
  elements.invitationCount.textContent = invitations;
  elements.invitationCount.setAttribute(
    "aria-label",
    `${invitations} offene Einladungen`
  );
}

function createDayCell(date, isOutsideMonth, events) {
  const day = document.createElement("div");
  const dayNumber = document.createElement("span");

  day.className = "calendar-day";
  dayNumber.className = "calendar-day__number";
  dayNumber.textContent = date.getDate();
  day.append(dayNumber);

  if (isOutsideMonth) day.classList.add("calendar-day--outside");

  const today = new Date();
  if (dateKey(date) === dateKey(today)) {
    day.classList.add("calendar-day--today");
    day.setAttribute("aria-current", "date");
  }

  events
    .filter((event) => dateKey(event.startTime) === dateKey(date))
    .forEach((event) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `calendar-event calendar-event--${eventClass(event)}`;
      button.textContent = event.title;
      button.title = `${event.title}, ${formatDateTime(event.startTime)}`;
      button.addEventListener("click", () => openEventDetails(event.id));
      day.append(button);
    });

  day.addEventListener("dblclick", () => openEventForm(null, date));
  return day;
}

function renderCalendar() {
  const events = visibleEvents();
  elements.calendarGrid.replaceChildren();

  weekDays.forEach((weekDay) => {
    const heading = document.createElement("div");
    heading.className = "calendar-weekday";
    heading.textContent = weekDay;
    elements.calendarGrid.append(heading);
  });

  elements.calendarTitle.textContent = new Intl.DateTimeFormat("de-CH", {
    month: "long",
    year: "numeric"
  }).format(state.visibleMonth);

  const year = state.visibleMonth.getFullYear();
  const month = state.visibleMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1 - offset);

  for (let index = 0; index < 42; index += 1) {
    const date = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + index
    );
    elements.calendarGrid.append(
      createDayCell(date, date.getMonth() !== month, events)
    );
  }

  elements.calendarEmpty.classList.toggle("is-hidden", events.length > 0);
  updateSummary();
}

async function setView(view, title) {
  state.view = view;
  elements.viewTitle.textContent = title;
  elements.viewDescription.textContent = viewDescriptions[view] || "";

  document.querySelectorAll("[data-view]").forEach((link) => {
    link.classList.toggle("is-active", link.dataset.view === view);
  });

  const showCalendar = !["group-management", "common-time"].includes(view);
  elements.calendarSection.classList.toggle("is-hidden", !showCalendar);
  elements.groupsSection.classList.toggle(
    "is-hidden",
    view !== "group-management"
  );
  elements.commonTimeSection.classList.toggle(
    "is-hidden",
    view !== "common-time"
  );

  if (showCalendar) renderCalendar();
  if (view === "group-management") renderGroups();
  updateSummary();

  if (window.innerWidth < 735) closeSidebar();
}

function toggleEventFields() {
  const visibility = document.getElementById("event-visibility").value;
  const groupField = document.getElementById("event-group-field");
  const groupSelect = document.getElementById("event-group");
  const participantsField = document.getElementById("event-participants-field");
  const isEditing = Boolean(document.getElementById("event-id").value);

  groupField.classList.toggle("is-hidden", visibility !== "group");
  groupSelect.required = visibility === "group";
  participantsField.classList.toggle(
    "is-hidden",
    isEditing || visibility === "private"
  );
}

function openEventForm(event = null, selectedDate = null) {
  elements.eventForm.reset();
  setFormStatus(elements.eventFormStatus);
  document.getElementById("event-id").value = event?.id || "";
  document.getElementById("event-dialog-title").textContent = event
    ? "Eintrag bearbeiten"
    : "Neuer Eintrag";
  document.getElementById("delete-event-button").classList.toggle(
    "is-hidden",
    !event
  );
  const baseDate = selectedDate ? new Date(selectedDate) : new Date();
  if (!event && !selectedDate) {
    baseDate.setHours(baseDate.getHours() + 1, 0, 0, 0);
  } else if (!event) {
    baseDate.setHours(18, 0, 0, 0);
  }

  const endDate = new Date(baseDate.getTime() + 60 * 60 * 1000);

  document.getElementById("event-title").value = event?.title || "";
  document.getElementById("event-description").value = event?.description || "";
  document.getElementById("event-location").value = event?.location || "";
  document.getElementById("event-start").value = localInputValue(
    event?.startTime || baseDate
  );
  document.getElementById("event-end").value = localInputValue(
    event?.endTime || endDate
  );
  document.getElementById("event-type").value =
    event?.eventType || "appointment";
  document.getElementById("event-visibility").value =
    event?.visibility || "private";
  document.getElementById("event-group").value = event?.groupId || "";
  document.getElementById("event-plus-one").checked =
    Boolean(event?.allowPlusOne);
  document.getElementById("event-maximum").value =
    event?.maxParticipants || "";
  document.getElementById("event-deadline").value = localInputValue(
    event?.registrationDeadline
  );

  toggleEventFields();
  elements.eventDialog.showModal();
  document.getElementById("event-title").focus();
}

function eventPayload() {
  const formData = new FormData(elements.eventForm);
  const participantIds = Array.from(
    document.getElementById("event-participants").selectedOptions
  ).map((option) => Number(option.value));

  return {
    title: formData.get("title"),
    description: formData.get("description"),
    location: formData.get("location"),
    startTime: new Date(formData.get("startTime")).toISOString(),
    endTime: new Date(formData.get("endTime")).toISOString(),
    eventType: formData.get("eventType"),
    visibility: formData.get("visibility"),
    groupId: formData.get("groupId") || null,
    allowPlusOne: document.getElementById("event-plus-one").checked,
    maxParticipants: formData.get("maxParticipants") || null,
    registrationDeadline: formData.get("registrationDeadline")
      ? new Date(formData.get("registrationDeadline")).toISOString()
      : null,
    participantIds
  };
}

async function saveEvent(event) {
  event.preventDefault();
  setFormStatus(elements.eventFormStatus, "Speichern …");

  try {
    const id = document.getElementById("event-id").value;
    const saved = await api(id ? `/events/${id}` : "/events", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(eventPayload())
    });

    elements.eventDialog.close();
    await loadEvents();
    setStatus(
      id
        ? `„${saved.title}“ wurde aktualisiert.`
        : `„${saved.title}“ wurde erstellt.`,
      "success"
    );
  } catch (error) {
    setFormStatus(elements.eventFormStatus, error.message, "error");
  }
}

async function deleteEvent() {
  const id = Number(document.getElementById("event-id").value);
  const selected = state.events.find((event) => Number(event.id) === id);

  if (!id || !window.confirm(`„${selected?.title || "Termin"}“ wirklich löschen?`)) {
    return;
  }

  try {
    await api(`/events/${id}`, { method: "DELETE" });
    elements.eventDialog.close();
    await loadEvents();
    setStatus("Der Termin wurde gelöscht.", "success");
  } catch (error) {
    setFormStatus(elements.eventFormStatus, error.message, "error");
  }
}

function addDetail(list, label, value) {
  const term = document.createElement("dt");
  const detail = document.createElement("dd");
  term.textContent = label;
  detail.textContent = value || "–";
  list.append(term, detail);
}

function renderParticipants(participants) {
  const list = document.getElementById("participant-list");
  list.replaceChildren();

  if (!participants.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Noch niemand wurde eingeladen.";
    list.append(empty);
    return;
  }

  participants.forEach((participation) => {
    const item = document.createElement("div");
    const text = document.createElement("div");
    const name = document.createElement("strong");
    const meta = document.createElement("span");

    item.className = "participant";
    name.textContent = participation.user.name;
    meta.textContent = participation.plusOneName
      ? `${participation.status} · mit ${participation.plusOneName}`
      : participation.status;
    text.append(name, meta);
    item.append(text);

    const selectedEvent = state.events.find(
      (event) => Number(event.id) === Number(state.selectedEventId)
    );
    if (
      selectedEvent &&
      Number(selectedEvent.creatorId) === Number(state.user.id) &&
      Number(participation.userId) !== Number(state.user.id)
    ) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "text-button text-button--danger";
      remove.textContent = "Entfernen";
      remove.addEventListener("click", () =>
        removeParticipant(selectedEvent.id, participation.userId)
      );
      item.append(remove);
    }

    list.append(item);
  });
}

async function openEventDetails(id) {
  try {
    setStatus("Termindetails werden geladen …");
    const [event, participantResult] = await Promise.all([
      api(`/events/${id}`),
      api(`/events/${id}/participants`)
    ]);
    state.selectedEventId = id;

    document.getElementById("detail-title").textContent = event.title;
    document.getElementById("detail-type").textContent =
      event.eventType === "availability" ? "Freie Zeit" : "Termin";

    const details = document.getElementById("event-details");
    details.replaceChildren();
    addDetail(details, "Beginn", formatDateTime(event.startTime));
    addDetail(details, "Ende", formatDateTime(event.endTime));
    addDetail(details, "Ort", event.location);
    addDetail(details, "Beschreibung", event.description);
    addDetail(details, "Erstellt von", event.creator?.name);
    addDetail(details, "Gruppe", event.group?.name);
    addDetail(
      details,
      "Sichtbarkeit",
      { private: "Nur ich", group: "Gruppe", shared: "Eingeladene" }[
        event.visibility
      ]
    );

    renderParticipants(participantResult.participants);

    const ownParticipation = participantResult.participants.find(
      (participation) => Number(participation.userId) === Number(state.user.id)
    );
    elements.responseForm.classList.toggle("is-hidden", !ownParticipation);
    document.getElementById("response-plus-one-field").classList.toggle(
      "is-hidden",
      !event.allowPlusOne
    );

    if (ownParticipation) {
      document.getElementById("response-status").value =
        ownParticipation.status === "invited"
          ? "interested"
          : ownParticipation.status;
      document.getElementById("response-plus-one").value =
        ownParticipation.plusOneName || "";
    }

    const isCreator = Number(event.creatorId) === Number(state.user.id);
    elements.inviteForm.classList.toggle("is-hidden", !isCreator);
    document.getElementById("edit-event-button").classList.toggle(
      "is-hidden",
      !isCreator
    );

    const invitedIds = participantResult.participants.map((item) =>
      Number(item.userId)
    );
    const inviteSelect = document.getElementById("invite-user");
    Array.from(inviteSelect.options).forEach((option) => {
      option.disabled =
        invitedIds.includes(Number(option.value)) ||
        Number(option.value) === Number(event.creatorId);
    });

    setFormStatus(elements.detailStatus);
    setStatus();
    elements.detailDialog.showModal();
  } catch (error) {
    setStatus(error.message, "error");
  }
}

async function respondToInvitation(event) {
  event.preventDefault();

  try {
    const formData = new FormData(elements.responseForm);
    await api(`/events/${state.selectedEventId}/participants/me`, {
      method: "PUT",
      body: JSON.stringify({
        status: formData.get("status"),
        plusOneName: formData.get("plusOneName")
      })
    });
    await loadEvents();
    elements.detailDialog.close();
    await openEventDetails(state.selectedEventId);
    setFormStatus(elements.detailStatus, "Antwort gespeichert.", "success");
  } catch (error) {
    setFormStatus(elements.detailStatus, error.message, "error");
  }
}

async function inviteParticipant(event) {
  event.preventDefault();

  try {
    const userId = Number(new FormData(elements.inviteForm).get("userId"));
    await api(`/events/${state.selectedEventId}/participants`, {
      method: "POST",
      body: JSON.stringify({ userId })
    });
    await loadEvents();
    elements.detailDialog.close();
    await openEventDetails(state.selectedEventId);
    setFormStatus(elements.detailStatus, "Einladung gesendet.", "success");
  } catch (error) {
    setFormStatus(elements.detailStatus, error.message, "error");
  }
}

async function removeParticipant(eventId, userId) {
  if (!window.confirm("Teilnahme wirklich entfernen?")) return;

  try {
    await api(`/events/${eventId}/participants/${userId}`, {
      method: "DELETE"
    });
    await loadEvents();
    elements.detailDialog.close();
    await openEventDetails(eventId);
  } catch (error) {
    setFormStatus(elements.detailStatus, error.message, "error");
  }
}

function memberRole(group, member) {
  return member?.GroupMember?.role || "member";
}

function isGroupAdmin(group) {
  const membership = (group.members || []).find(
    (member) => Number(member.id) === Number(state.user.id)
  );
  return memberRole(group, membership) === "admin";
}

function renderGroups() {
  elements.groupList.replaceChildren();

  if (!state.groups.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Du bist noch in keiner Gruppe.";
    elements.groupList.append(empty);
    return;
  }

  state.groups.forEach((group) => {
    const card = document.createElement("article");
    const heading = document.createElement("div");
    const title = document.createElement("h3");
    const description = document.createElement("p");
    const members = document.createElement("ul");

    card.className = "group-card";
    heading.className = "group-card__heading";
    title.textContent = group.name;
    description.textContent = group.description || "Keine Beschreibung";
    heading.append(title);

    if (isGroupAdmin(group)) {
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "button button--secondary";
      edit.textContent = "Bearbeiten";
      edit.addEventListener("click", () => openGroupForm(group));
      heading.append(edit);
    }

    members.className = "member-list";
    (group.members || []).forEach((member) => {
      const item = document.createElement("li");
      const label = document.createElement("span");
      label.textContent = `${member.name} · ${memberRole(group, member)}`;
      item.append(label);

      if (
        isGroupAdmin(group) &&
        Number(member.id) !== Number(group.createdBy)
      ) {
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "text-button text-button--danger";
        remove.textContent = "Entfernen";
        remove.addEventListener("click", () =>
          removeGroupMember(group.id, member.id)
        );
        item.append(remove);
      }

      members.append(item);
    });

    card.append(heading, description, members);
    elements.groupList.append(card);
  });
}

function openGroupForm(group = null) {
  elements.groupForm.reset();
  setFormStatus(elements.groupFormStatus);
  document.getElementById("group-id").value = group?.id || "";
  document.getElementById("group-dialog-title").textContent = group
    ? "Gruppe bearbeiten"
    : "Gruppe erstellen";
  document.getElementById("group-name").value = group?.name || "";
  document.getElementById("group-description").value =
    group?.description || "";
  document.getElementById("delete-group-button").classList.toggle(
    "is-hidden",
    !group
  );
  elements.groupDialog.showModal();
  document.getElementById("group-name").focus();
}

async function saveGroup(event) {
  event.preventDefault();
  const formData = new FormData(elements.groupForm);
  const id = formData.get("id");

  try {
    const group = await api(id ? `/groups/${id}` : "/groups", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify({
        name: formData.get("name"),
        description: formData.get("description")
      })
    });

    const memberUserId = Number(formData.get("memberUserId"));
    if (memberUserId) {
      await api(`/groups/${group.id}/members`, {
        method: "POST",
        body: JSON.stringify({ userId: memberUserId })
      });
    }

    await refreshReferenceData();
    elements.groupDialog.close();
    setStatus(id ? "Gruppe aktualisiert." : "Gruppe erstellt.", "success");
  } catch (error) {
    setFormStatus(elements.groupFormStatus, error.message, "error");
  }
}

async function deleteGroup() {
  const id = Number(document.getElementById("group-id").value);
  if (!id || !window.confirm("Gruppe wirklich löschen?")) return;

  try {
    await api(`/groups/${id}`, { method: "DELETE" });
    await refreshReferenceData();
    await loadEvents();
    elements.groupDialog.close();
    setStatus("Gruppe gelöscht.", "success");
  } catch (error) {
    setFormStatus(elements.groupFormStatus, error.message, "error");
  }
}

async function removeGroupMember(groupId, userId) {
  if (!window.confirm("Mitglied wirklich aus der Gruppe entfernen?")) return;

  try {
    await api(`/groups/${groupId}/members/${userId}`, {
      method: "DELETE"
    });
    await refreshReferenceData();
    setStatus("Mitglied entfernt.", "success");
  } catch (error) {
    setStatus(error.message, "error");
  }
}

async function findCommonTime(event) {
  event.preventDefault();
  const selectedIds = Array.from(
    document.getElementById("common-users").selectedOptions
  ).map((option) => Number(option.value));
  const from = document.getElementById("common-from").value;
  const to = document.getElementById("common-to").value;

  elements.commonTimeResults.replaceChildren();

  if (selectedIds.length < 2) {
    setStatus("Bitte wähle mindestens zwei Personen aus.", "error");
    return;
  }

  try {
    const query = new URLSearchParams({
      userIds: selectedIds.join(","),
      from: new Date(from).toISOString(),
      to: new Date(to).toISOString()
    });
    const results = await api(`/events/common-availability?${query}`);

    if (!results.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "Im gewählten Zeitraum gibt es keine Überschneidung.";
      elements.commonTimeResults.append(empty);
    } else {
      results.forEach((result) => {
        const card = document.createElement("article");
        card.className = "result-card";
        card.textContent = `${formatDateTime(result.startTime)} bis ${formatDateTime(
          result.endTime
        )}`;
        elements.commonTimeResults.append(card);
      });
    }

    setStatus();
  } catch (error) {
    setStatus(error.message, "error");
  }
}

function setCommonTimeDefaults() {
  const from = new Date();
  from.setMinutes(0, 0, 0);
  const to = new Date(from);
  to.setDate(to.getDate() + 14);
  document.getElementById("common-from").value = localInputValue(from);
  document.getElementById("common-to").value = localInputValue(to);
}

async function initialize() {
  try {
    setStatus("Kalender wird geladen …");
    const [user, groups, users] = await Promise.all([
      api("/auth/me"),
      api("/groups"),
      api("/users")
    ]);

    state.user = user;
    state.groups = groups;
    state.users = users;

    document.getElementById("profile-name").textContent = user.name;
    document.getElementById("profile-avatar").textContent = initials(user.name);
    document.getElementById("welcome-name").textContent =
      user.name.split(" ")[0];
    localStorage.setItem("friendcalUser", JSON.stringify(user));

    populateSelects();
    renderGroups();
    setCommonTimeDefaults();
    await loadEvents();
    setStatus();
  } catch (error) {
    setStatus(error.message, "error");
  }
}

elements.menuButton.addEventListener("click", openSidebar);
elements.closeButton.addEventListener("click", closeSidebar);
elements.backdrop.addEventListener("click", closeSidebar);
document.getElementById("logout-button").addEventListener("click", logout);
document.getElementById("new-event-button").addEventListener("click", () =>
  openEventForm()
);
document.getElementById("new-group-button").addEventListener("click", () =>
  openGroupForm()
);
document.getElementById("event-visibility").addEventListener(
  "change",
  toggleEventFields
);
document.getElementById("previous-month").addEventListener("click", async () => {
  state.visibleMonth = new Date(
    state.visibleMonth.getFullYear(),
    state.visibleMonth.getMonth() - 1,
    1
  );
  await loadEvents();
});
document.getElementById("next-month").addEventListener("click", async () => {
  state.visibleMonth = new Date(
    state.visibleMonth.getFullYear(),
    state.visibleMonth.getMonth() + 1,
    1
  );
  await loadEvents();
});
document.getElementById("today-button").addEventListener("click", async () => {
  const today = new Date();
  state.visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  await loadEvents();
});

document.querySelectorAll("[data-view]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setView(link.dataset.view, link.dataset.viewTitle);
  });
});

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

elements.eventForm.addEventListener("submit", saveEvent);
document
  .getElementById("delete-event-button")
  .addEventListener("click", deleteEvent);
document.getElementById("edit-event-button").addEventListener("click", () => {
  const event = state.events.find(
    (item) => Number(item.id) === Number(state.selectedEventId)
  );
  elements.detailDialog.close();
  openEventForm(event);
});
elements.responseForm.addEventListener("submit", respondToInvitation);
elements.inviteForm.addEventListener("submit", inviteParticipant);
elements.groupForm.addEventListener("submit", saveGroup);
document
  .getElementById("delete-group-button")
  .addEventListener("click", deleteGroup);
elements.commonTimeForm.addEventListener("submit", findCommonTime);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && elements.sidebar.classList.contains("is-open")) {
    closeSidebar();
    elements.menuButton.focus();
  }
});

initialize();
