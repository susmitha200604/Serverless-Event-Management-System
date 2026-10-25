"use strict";

/* =========================================================
   ADMIN REGISTRATIONS
   API Gateway → Lambda → DynamoDB
========================================================= */

const API_BASE_URL =
    "https://cy932e2zm3.execute-api.ap-south-1.amazonaws.com";

/* =========================================================
   DOM ELEMENTS
========================================================= */

const searchInput =
    document.getElementById("registrationSearch");

const eventFilter =
    document.getElementById("eventFilter");

const statusFilter =
    document.getElementById("statusFilter");

const clearFiltersBtn =
    document.getElementById("clearFiltersBtn");

const tableBody =
    document.getElementById("registrationsTableBody");

const totalRegistrations =
    document.getElementById("totalRegistrations");

const confirmedRegistrations =
    document.getElementById("confirmedRegistrations");

const pendingRegistrations =
    document.getElementById("pendingRegistrations");

const cancelledRegistrations =
    document.getElementById("cancelledRegistrations");

const recordCount =
    document.getElementById("recordCount");

/* =========================================================
   DATA
========================================================= */

let allRegistrations = [];
let allEvents = [];

/* =========================================================
   LOAD REGISTRATIONS
========================================================= */

async function getRegistrations() {

    try {

        const accessToken =
            sessionStorage.getItem("cognitoAccessToken");

        const response = await fetch(
            `${API_BASE_URL}/registrations`,
            {
                method: "GET",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization":
                        `Bearer ${accessToken}`
                }
            }
        );

        if (!response.ok) {

            throw new Error(
                `HTTP ${response.status}`
            );

        }

        const data =
            await response.json();

        console.log(
            "Registrations API response:",
            data
        );

        let registrations = [];

        if (Array.isArray(data)) {

            registrations = data;

        } else if (
            Array.isArray(data.registrations)
        ) {

            registrations =
                data.registrations;

        } else if (
            Array.isArray(data.Items)
        ) {

            registrations =
                data.Items;

        } else if (data.body) {

            const body =
                typeof data.body === "string"
                    ? JSON.parse(data.body)
                    : data.body;

            if (Array.isArray(body)) {

                registrations = body;

            } else if (
                Array.isArray(body.registrations)
            ) {

                registrations =
                    body.registrations;

            } else if (
                Array.isArray(body.Items)
            ) {

                registrations =
                    body.Items;

            }

        }

        return Array.isArray(registrations)
            ? registrations
            : [];

    } catch (error) {

        console.error(
            "Failed to load registrations:",
            error
        );

        showPageMessage(
            "Unable to load registrations from the server.",
            "error"
        );

        return [];

    }

}

/* =========================================================
   LOAD EVENTS
========================================================= */

async function getEvents() {

    try {

        const accessToken =
            sessionStorage.getItem("cognitoAccessToken");

        const response = await fetch(
            `${API_BASE_URL}/events`,
            {
                method: "GET",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization":
                        `Bearer ${accessToken}`
                }
            }
        );

        if (!response.ok) {

            throw new Error(
                `HTTP ${response.status}`
            );

        }

        const data =
            await response.json();

        console.log(
            "Events API response:",
            data
        );

        let events = [];

        if (Array.isArray(data)) {

            events = data;

        } else if (
            Array.isArray(data.events)
        ) {

            events = data.events;

        } else if (
            Array.isArray(data.Items)
        ) {

            events = data.Items;

        } else if (data.body) {

            const body =
                typeof data.body === "string"
                    ? JSON.parse(data.body)
                    : data.body;

            if (Array.isArray(body)) {

                events = body;

            } else if (
                Array.isArray(body.events)
            ) {

                events = body.events;

            } else if (
                Array.isArray(body.Items)
            ) {

                events = body.Items;

            }

        }

        return Array.isArray(events)
            ? events
            : [];

    } catch (error) {

        console.error(
            "Failed to load events:",
            error
        );

        return [];

    }

}

/* =========================================================
   POPULATE EVENT FILTER
========================================================= */

function populateEventFilter() {

    if (!eventFilter) {
        return;
    }

    eventFilter.innerHTML = `
        <option value="all">
            All Events
        </option>
    `;

    allEvents.forEach(event => {

        const eventId =
            event.eventId ||
            event.id ||
            "";

        const eventName =
            event.eventName ||
            event.name ||
            "Unnamed Event";

        if (!eventId) {
            return;
        }

        const option =
            document.createElement("option");

        option.value =
            String(eventId);

        option.textContent =
            eventName;

        eventFilter.appendChild(option);

    });

}

/* =========================================================
   UPDATE STATISTICS
========================================================= */

function updateStatistics(registrations) {

    const total =
        registrations.length;

    const confirmed =
        registrations.filter(
            registration =>
                normalizeStatus(
                    registration.status
                ) === "confirmed"
        ).length;

    const pending =
        registrations.filter(
            registration =>
                normalizeStatus(
                    registration.status
                ) === "pending"
        ).length;

    const cancelled =
        registrations.filter(
            registration =>
                normalizeStatus(
                    registration.status
                ) === "cancelled"
        ).length;

    if (totalRegistrations) {

        totalRegistrations.textContent =
            total;

    }

    if (confirmedRegistrations) {

        confirmedRegistrations.textContent =
            confirmed;

    }

    if (pendingRegistrations) {

        pendingRegistrations.textContent =
            pending;

    }

    if (cancelledRegistrations) {

        cancelledRegistrations.textContent =
            cancelled;

    }

}

/* =========================================================
   NORMALIZE STATUS
========================================================= */

function normalizeStatus(status) {

    const value =
        String(status || "pending")
            .trim()
            .toLowerCase();

    if (
        value === "confirmed" ||
        value === "approved"
    ) {

        return "confirmed";

    }

    if (
        value === "cancelled" ||
        value === "canceled"
    ) {

        return "cancelled";

    }

    return "pending";

}

/* =========================================================
   UPDATE RECORD COUNT
========================================================= */

function updateRecordCount(count) {

    if (!recordCount) {
        return;
    }

    recordCount.textContent =
        `${count} ${count === 1 ? "Record" : "Records"}`;

}

/* =========================================================
   FORMAT DATE
========================================================= */

function formatDate(dateValue) {

    if (!dateValue) {
        return "—";
    }

    const date =
        new Date(dateValue);

    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return escapeHTML(
            String(dateValue)
        );

    }

    return date.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );

}

/* =========================================================
   PARTICIPANT NAME
========================================================= */

function getParticipantName(registration) {

    return (
        registration.participantName ||
        registration.name ||
        registration.userName ||
        "Unknown Participant"
    );

}

/* =========================================================
   PARTICIPANT EMAIL
========================================================= */

function getParticipantEmail(registration) {

    return (
        registration.email ||
        registration.participantEmail ||
        "No email"
    );

}

/* =========================================================
   EVENT NAME
========================================================= */

function getEventName(registration) {

    if (registration.eventName) {

        return registration.eventName;

    }

    const eventId =
        String(
            registration.eventId || ""
        );

    const event =
        allEvents.find(
            item =>
                String(
                    item.eventId ||
                    item.id ||
                    ""
                ) === eventId
        );

    if (event) {

        return (
            event.eventName ||
            event.name ||
            "Unknown Event"
        );

    }

    return "Unknown Event";

}

/* =========================================================
   INITIALS
========================================================= */

function getInitials(name) {

    const cleanName =
        String(
            name || "Participant"
        ).trim();

    if (!cleanName) {
        return "P";
    }

    const words =
        cleanName.split(/\s+/);

    if (words.length === 1) {

        return words[0]
            .substring(0, 2)
            .toUpperCase();

    }

    return (
        words[0].charAt(0) +
        words[words.length - 1].charAt(0)
    ).toUpperCase();

}

/* =========================================================
   STATUS BADGE
========================================================= */

function getStatusBadge(status) {

    const normalizedStatus =
        normalizeStatus(status);

    if (
        normalizedStatus === "confirmed"
    ) {

        return `
            <span class="status-badge status-confirmed">
                Confirmed
            </span>
        `;

    }

    if (
        normalizedStatus === "cancelled"
    ) {

        return `
            <span class="status-badge status-cancelled">
                Cancelled
            </span>
        `;

    }

    return `
        <span class="status-badge status-pending">
            Pending
        </span>
    `;

}

/* =========================================================
   EMPTY STATE
========================================================= */

function renderEmptyState(
    message = "No registrations found"
) {

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = `

        <tr>

            <td colspan="5">

                <div class="empty-state">

                    <div class="empty-icon">
                        R
                    </div>

                    <h3>
                        ${escapeHTML(message)}
                    </h3>

                    <p>
                        There are no registrations
                        matching the current criteria.
                    </p>

                </div>

            </td>

        </tr>
    `;

}

/* =========================================================
   RENDER REGISTRATIONS
========================================================= */

function renderRegistrations(
    registrations
) {

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";

    updateRecordCount(
        registrations.length
    );

    if (
        registrations.length === 0
    ) {

        renderEmptyState();

        return;

    }

    registrations.forEach(
        registration => {

            const row =
                document.createElement("tr");

            const participantName =
                getParticipantName(
                    registration
                );

            const participantEmail =
                getParticipantEmail(
                    registration
                );

            const eventName =
                getEventName(
                    registration
                );

            const registrationDate =
                registration.registrationDate ||
                registration.createdAt ||
                registration.registeredAt ||
                registration.date;

            const status =
                normalizeStatus(
                    registration.status
                );

            const registrationId =
                registration.registrationId ||
                registration.id ||
                "";

            row.innerHTML = `

                <td>

                    <div class="participant-cell">

                        <div class="participant-avatar">
                            ${escapeHTML(
                                getInitials(
                                    participantName
                                )
                            )}
                        </div>

                        <div class="participant-info">

                            <span class="participant-name">
                                ${escapeHTML(
                                    participantName
                                )}
                            </span>

                            <span class="participant-email">
                                ${escapeHTML(
                                    participantEmail
                                )}
                            </span>

                        </div>

                    </div>

                </td>

                <td>

                    <span class="event-name">
                        ${escapeHTML(
                            eventName
                        )}
                    </span>

                </td>

                <td>

                    <span class="date-text">
                        ${formatDate(
                            registrationDate
                        )}
                    </span>

                </td>

                <td>

                    ${getStatusBadge(
                        status
                    )}

                </td>

                <td>

                    <button
                        type="button"
                        class="view-registration-btn view-btn"
                        data-id="${escapeHTML(
                            String(registrationId)
                        )}"
                    >
                        View
                    </button>

                </td>
            `;

            tableBody.appendChild(row);

        }
    );

    attachViewButtons();

}

/* =========================================================
   SEARCH + FILTER
========================================================= */

function applyFilters() {

    const searchTerm =
        searchInput
            ? searchInput.value
                .trim()
                .toLowerCase()
            : "";

    const selectedEvent =
        eventFilter
            ? eventFilter.value
            : "all";

    const selectedStatus =
        statusFilter
            ? statusFilter.value
            : "all";

    const filteredRegistrations =
        allRegistrations.filter(
            registration => {

                const participantName =
                    getParticipantName(
                        registration
                    ).toLowerCase();

                const email =
                    getParticipantEmail(
                        registration
                    ).toLowerCase();

                const eventName =
                    getEventName(
                        registration
                    ).toLowerCase();

                const searchMatches =
                    searchTerm === "" ||
                    participantName.includes(
                        searchTerm
                    ) ||
                    email.includes(
                        searchTerm
                    ) ||
                    eventName.includes(
                        searchTerm
                    );

                const registrationEventId =
                    String(
                        registration.eventId || ""
                    );

                const eventMatches =
                    selectedEvent === "all" ||
                    registrationEventId ===
                    String(selectedEvent);

                const registrationStatus =
                    normalizeStatus(
                        registration.status
                    );

                const statusMatches =
                    selectedStatus === "all" ||
                    registrationStatus ===
                    selectedStatus;

                return (
                    searchMatches &&
                    eventMatches &&
                    statusMatches
                );

            }
        );

    updateFilterState();

    renderRegistrations(
        filteredRegistrations
    );

}

/* =========================================================
   CLEAR FILTERS
========================================================= */

function clearFilters() {

    if (searchInput) {
        searchInput.value = "";
    }

    if (eventFilter) {
        eventFilter.value = "all";
    }

    if (statusFilter) {
        statusFilter.value = "all";
    }

    updateFilterState();

    renderRegistrations(
        allRegistrations
    );

}

/* =========================================================
   FILTER VISUAL STATE
========================================================= */

function updateFilterState() {

    if (searchInput) {

        searchInput.classList.toggle(
            "has-value",
            searchInput.value.trim() !== ""
        );

    }

    if (eventFilter) {

        eventFilter.classList.toggle(
            "has-value",
            eventFilter.value !== "all"
        );

    }

    if (statusFilter) {

        statusFilter.classList.toggle(
            "has-value",
            statusFilter.value !== "all"
        );

    }

}

/* =========================================================
   VIEW BUTTONS
========================================================= */

function attachViewButtons() {

    const buttons =
        document.querySelectorAll(
            ".view-registration-btn"
        );

    buttons.forEach(button => {

        button.addEventListener(
            "click",
            () => {

                const registrationId =
                    button.dataset.id;

                const registration =
                    allRegistrations.find(
                        item =>
                            String(
                                item.registrationId ||
                                item.id ||
                                ""
                            ) ===
                            String(
                                registrationId
                            )
                    );

                if (!registration) {

                    showPageMessage(
                        "Registration details are not available.",
                        "error"
                    );

                    return;

                }

                showRegistrationDetails(
                    registration
                );

            }
        );

    });

}

/* =========================================================
   REGISTRATION DETAILS MODAL
========================================================= */

function showRegistrationDetails(
    registration
) {

    const participantName =
        getParticipantName(
            registration
        );

    const email =
        getParticipantEmail(
            registration
        );

    const eventName =
        getEventName(
            registration
        );

    const status =
        normalizeStatus(
            registration.status
        );

    const date =
        registration.registrationDate ||
        registration.createdAt ||
        registration.registeredAt ||
        registration.date;

    const existingModal =
        document.getElementById(
            "registrationDetailsModal"
        );

    if (existingModal) {
        existingModal.remove();
    }

    const modal =
        document.createElement("div");

    modal.id =
        "registrationDetailsModal";

    modal.style.cssText = `
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.45);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        z-index: 9999;
    `;

    modal.innerHTML = `

        <div
            style="
                width:100%;
                max-width:450px;
                background:#ffffff;
                border-radius:14px;
                box-shadow:0 20px 50px rgba(15,23,42,.18);
                overflow:hidden;
            "
        >

            <div
                style="
                    padding:20px 22px;
                    border-bottom:1px solid #edf0f5;
                    display:flex;
                    justify-content:space-between;
                    align-items:center;
                "
            >

                <div>

                    <h2
                        style="
                            font-size:17px;
                            color:#172033;
                            margin:0;
                        "
                    >
                        Registration Details
                    </h2>

                    <p
                        style="
                            margin-top:5px;
                            color:#8994a7;
                            font-size:11px;
                        "
                    >
                        Participant registration information
                    </p>

                </div>

                <button
                    type="button"
                    id="closeRegistrationModal"
                    style="
                        border:none;
                        background:#f3f5f8;
                        color:#667085;
                        width:32px;
                        height:32px;
                        border-radius:7px;
                        font-size:17px;
                        cursor:pointer;
                    "
                >
                    ×
                </button>

            </div>

            <div style="padding:22px;">

                <div style="margin-bottom:16px;">

                    <div
                        style="
                            font-size:10px;
                            color:#98a2b3;
                            text-transform:uppercase;
                            font-weight:700;
                            letter-spacing:.7px;
                        "
                    >
                        Participant
                    </div>

                    <div
                        style="
                            margin-top:5px;
                            font-size:14px;
                            color:#273246;
                            font-weight:650;
                        "
                    >
                        ${escapeHTML(participantName)}
                    </div>

                </div>

                <div style="margin-bottom:16px;">

                    <div
                        style="
                            font-size:10px;
                            color:#98a2b3;
                            text-transform:uppercase;
                            font-weight:700;
                            letter-spacing:.7px;
                        "
                    >
                        Email
                    </div>

                    <div
                        style="
                            margin-top:5px;
                            font-size:13px;
                            color:#475467;
                        "
                    >
                        ${escapeHTML(email)}
                    </div>

                </div>

                <div style="margin-bottom:16px;">

                    <div
                        style="
                            font-size:10px;
                            color:#98a2b3;
                            text-transform:uppercase;
                            font-weight:700;
                            letter-spacing:.7px;
                        "
                    >
                        Event
                    </div>

                    <div
                        style="
                            margin-top:5px;
                            font-size:13px;
                            color:#475467;
                            font-weight:600;
                        "
                    >
                        ${escapeHTML(eventName)}
                    </div>

                </div>

                <div style="margin-bottom:16px;">

                    <div
                        style="
                            font-size:10px;
                            color:#98a2b3;
                            text-transform:uppercase;
                            font-weight:700;
                            letter-spacing:.7px;
                        "
                    >
                        Registration Date
                    </div>

                    <div
                        style="
                            margin-top:5px;
                            font-size:13px;
                            color:#475467;
                        "
                    >
                        ${formatDate(date)}
                    </div>

                </div>

                <div>

                    <div
                        style="
                            font-size:10px;
                            color:#98a2b3;
                            text-transform:uppercase;
                            font-weight:700;
                            letter-spacing:.7px;
                            margin-bottom:6px;
                        "
                    >
                        Status
                    </div>

                    ${getStatusBadge(status)}

                </div>

            </div>

        </div>
    `;

    document.body.appendChild(modal);

    const closeButton =
        document.getElementById(
            "closeRegistrationModal"
        );

    if (closeButton) {

        closeButton.addEventListener(
            "click",
            () => modal.remove()
        );

    }

    modal.addEventListener(
        "click",
        event => {

            if (event.target === modal) {

                modal.remove();

            }

        }
    );

}

/* =========================================================
   PAGE MESSAGE
========================================================= */

function showPageMessage(
    message,
    type = "error"
) {

    const oldMessage =
        document.getElementById(
            "registrationPageMessage"
        );

    if (oldMessage) {
        oldMessage.remove();
    }

    const messageBox =
        document.createElement("div");

    messageBox.id =
        "registrationPageMessage";

    const background =
        type === "success"
            ? "#eaf8f2"
            : "#fff0f0";

    const color =
        type === "success"
            ? "#16845b"
            : "#c24141";

    messageBox.style.cssText = `
        position:fixed;
        top:88px;
        right:25px;
        z-index:10000;
        max-width:360px;
        padding:13px 17px;
        border-radius:8px;
        background:${background};
        color:${color};
        border:1px solid rgba(0,0,0,.05);
        font-size:12px;
        font-weight:600;
        box-shadow:0 8px 25px rgba(15,23,42,.12);
    `;

    messageBox.textContent =
        message;

    document.body.appendChild(
        messageBox
    );

    setTimeout(
        () => {

            if (messageBox) {
                messageBox.remove();
            }

        },
        3500
    );

}

/* =========================================================
   HTML ESCAPE
========================================================= */

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}

/* =========================================================
   SEARCH
========================================================= */

if (searchInput) {

    searchInput.addEventListener(
        "input",
        applyFilters
    );

}

/* =========================================================
   EVENT FILTER
========================================================= */

if (eventFilter) {

    eventFilter.addEventListener(
        "change",
        applyFilters
    );

}

/* =========================================================
   STATUS FILTER
========================================================= */

if (statusFilter) {

    statusFilter.addEventListener(
        "change",
        applyFilters
    );

}

/* =========================================================
   CLEAR FILTERS
========================================================= */

if (clearFiltersBtn) {

    clearFiltersBtn.addEventListener(
        "click",
        clearFilters
    );

}

/* =========================================================
   INITIALIZE
========================================================= */

async function initializeRegistrationsPage() {

    if (tableBody) {

        tableBody.innerHTML = `

            <tr>

                <td colspan="5">

                    <div class="empty-state">

                        <div class="empty-icon">
                            ...
                        </div>

                        <h3>
                            Loading registrations
                        </h3>

                        <p>
                            Fetching registration data from the server.
                        </p>

                    </div>

                </td>

            </tr>
        `;

    }

    const [
        registrations,
        events
    ] = await Promise.all([
        getRegistrations(),
        getEvents()
    ]);

    allRegistrations =
        registrations;

    allEvents =
        events;

    populateEventFilter();

    updateStatistics(
        allRegistrations
    );

    updateFilterState();

    renderRegistrations(
        allRegistrations
    );

}

/* =========================================================
   START
========================================================= */

initializeRegistrationsPage();