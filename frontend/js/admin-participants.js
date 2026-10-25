"use strict";

/* =========================================================
   ADMIN PARTICIPANTS
   Serverless Event Management System
   ========================================================= */


/* =========================================================
   API CONFIGURATION
   ========================================================= */

const API_BASE_URL =
    "https://cy932e2zm3.execute-api.ap-south-1.amazonaws.com";


/* =========================================================
   DOM ELEMENTS
   ========================================================= */

const tableBody =
    document.getElementById("participantsTableBody");

const recordCount =
    document.getElementById("recordCount");

const searchInput =
    document.getElementById("participantSearch");

const eventFilter =
    document.getElementById("participantEventFilter");

const statusFilter =
    document.getElementById("participantStatusFilter");

const clearFiltersButton =
    document.getElementById("clearParticipantFilters");


/* =========================================================
   DATA
   ========================================================= */

let allParticipants = [];
let allRegistrations = [];
let allEvents = [];

let participantRows = [];


/* =========================================================
   AUTHORIZATION HEADER
   ========================================================= */

function getAuthHeaders() {

    const token =
        localStorage.getItem("cognitoAccessToken") ||
        sessionStorage.getItem("cognitoAccessToken");

    const headers = {
        "Content-Type": "application/json"
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    return headers;
}


/* =========================================================
   SAFE JSON FETCH
   ========================================================= */

async function fetchJSON(url, options = {}) {

    const response = await fetch(url, {
        ...options,

        headers: {
            ...getAuthHeaders(),
            ...(options.headers || {})
        }
    });


    if (!response.ok) {

        let errorMessage =
            `Request failed: ${response.status}`;

        try {

            const errorData =
                await response.json();

            if (errorData.message) {
                errorMessage =
                    errorData.message;
            }

        } catch (error) {

            console.error(
                "Unable to read error response:",
                error
            );

        }

        throw new Error(errorMessage);
    }


    return response.json();
}


/* =========================================================
   NORMALIZE API DATA
   ========================================================= */

function normalizeArray(data) {

    if (Array.isArray(data)) {
        return data;
    }


    if (
        data &&
        Array.isArray(data.items)
    ) {
        return data.items;
    }


    if (
        data &&
        Array.isArray(data.Items)
    ) {
        return data.Items;
    }


    if (
        data &&
        Array.isArray(data.participants)
    ) {
        return data.participants;
    }


    if (
        data &&
        Array.isArray(data.registrations)
    ) {
        return data.registrations;
    }


    if (
        data &&
        Array.isArray(data.events)
    ) {
        return data.events;
    }


    return [];
}


/* =========================================================
   LOAD PARTICIPANTS
   ========================================================= */

async function loadParticipants() {

    const data =
        await fetchJSON(
            `${API_BASE_URL}/participants`
        );


    allParticipants =
        normalizeArray(data);


    console.log(
        "Participants loaded:",
        allParticipants
    );
}


/* =========================================================
   LOAD REGISTRATIONS
   ========================================================= */

async function loadRegistrations() {

    const data =
        await fetchJSON(
            `${API_BASE_URL}/registrations`
        );


    allRegistrations =
        normalizeArray(data);


    console.log(
        "Registrations loaded:",
        allRegistrations
    );
}


/* =========================================================
   LOAD EVENTS
   ========================================================= */

async function loadEvents() {

    const data =
        await fetchJSON(
            `${API_BASE_URL}/events`
        );


    allEvents =
        normalizeArray(data);


    console.log(
        "Events loaded:",
        allEvents
    );
}


/* =========================================================
   GET PARTICIPANT ID
   ========================================================= */

function getParticipantId(participant) {

    return (
        participant.participantId ||
        participant.participantID ||
        participant.id ||
        participant.ParticipantId ||
        participant.PK
    );
}


/* =========================================================
   GET REGISTRATION PARTICIPANT ID
   ========================================================= */

function getRegistrationParticipantId(
    registration
) {

    return (
        registration.participantId ||
        registration.participantID ||
        registration.userId ||
        registration.userID ||
        registration.ParticipantId
    );
}


/* =========================================================
   GET REGISTRATION EVENT ID
   ========================================================= */

function getRegistrationEventId(
    registration
) {

    return (
        registration.eventId ||
        registration.eventID ||
        registration.EventId
    );
}


/* =========================================================
   GET EVENT ID
   ========================================================= */

function getEventId(event) {

    return (
        event.eventId ||
        event.id ||
        event.EventId
    );
}


/* =========================================================
   GET EVENT NAME
   ========================================================= */

function getEventName(event) {

    return (
        event.eventName ||
        event.name ||
        event.title ||
        event.EventName ||
        "Unknown Event"
    );
}


/* =========================================================
   GET PARTICIPANT NAME
   ========================================================= */

function getParticipantName(
    participant
) {

    return (
        participant.name ||
        participant.fullName ||
        participant.participantName ||
        participant.username ||
        participant.ParticipantName ||
        "Unknown Participant"
    );
}


/* =========================================================
   GET PARTICIPANT EMAIL
   ========================================================= */

function getParticipantEmail(
    participant
) {

    return (
        participant.email ||
        participant.emailAddress ||
        participant.Email ||
        ""
    );
}


/* =========================================================
   GET REGISTRATION DATE
   =========================================================
   
   NOTE:
   This function is kept for backend compatibility,
   but registration date is NOT displayed in the
   Total Events column.
   ========================================================= */

function getRegistrationDate(
    registration
) {

    return (
        registration.registrationDate ||
        registration.registeredAt ||
        registration.createdAt ||
        registration.date ||
        registration.timestamp ||
        null
    );
}


/* =========================================================
   GET INITIALS
   ========================================================= */

function getInitials(name) {

    if (!name) {
        return "P";
    }


    const words =
        name
            .trim()
            .split(/\s+/);


    if (words.length === 1) {

        return words[0]
            .substring(0, 2)
            .toUpperCase();
    }


    return (
        words[0][0] +
        words[words.length - 1][0]
    ).toUpperCase();
}


/* =========================================================
   FIND EVENT
   ========================================================= */

function findEvent(eventId) {

    return allEvents.find(
        event =>
            String(
                getEventId(event)
            ) ===
            String(eventId)
    );
}


/* =========================================================
   BUILD PARTICIPANT ROWS
   =========================================================

   ONLY participants who have at least one
   registration are displayed.
   ========================================================= */

function buildParticipantRows() {

    participantRows = [];


    allParticipants.forEach(
        participant => {

            const participantId =
                getParticipantId(
                    participant
                );


            if (!participantId) {
                return;
            }


            /* -----------------------------------------
               FIND REGISTRATIONS
               ----------------------------------------- */

            const registrations =
                allRegistrations.filter(
                    registration => {

                        const registrationParticipantId =
                            getRegistrationParticipantId(
                                registration
                            );


                        return (
                            String(
                                registrationParticipantId
                            ) ===
                            String(
                                participantId
                            )
                        );

                    }
                );


            /* -----------------------------------------
               SKIP PARTICIPANTS WITH NO REGISTRATION
               ----------------------------------------- */

            if (
                registrations.length === 0
            ) {
                return;
            }


            /* -----------------------------------------
               BUILD REGISTERED EVENTS
               ----------------------------------------- */

            const registeredEvents =
                registrations.map(
                    registration => {

                        const eventId =
                            getRegistrationEventId(
                                registration
                            );


                        const event =
                            findEvent(
                                eventId
                            );


                        return {

                            eventId:
                                eventId,

                            eventName:
                                event
                                    ? getEventName(
                                        event
                                    )
                                    : (
                                        registration.eventName ||
                                        registration.eventTitle ||
                                        "Unknown Event"
                                    ),

                            /* Kept internally only.
                               NOT displayed in table. */

                            date:
                                getRegistrationDate(
                                    registration
                                ),

                            status:
                                (
                                    registration.status ||
                                    "confirmed"
                                ).toLowerCase()

                        };

                    }
                );


            /* -----------------------------------------
               REMOVE DUPLICATE EVENTS
               ----------------------------------------- */

            const uniqueEvents = [];

            const eventKeys =
                new Set();


            registeredEvents.forEach(
                event => {

                    const key =
                        String(
                            event.eventId ||
                            event.eventName
                        );


                    if (
                        !eventKeys.has(key)
                    ) {

                        eventKeys.add(key);

                        uniqueEvents.push(
                            event
                        );

                    }

                }
            );


            /* -----------------------------------------
               PARTICIPANT STATUS
               ----------------------------------------- */

            const hasActiveRegistration =
                registeredEvents.some(
                    event =>
                        event.status !==
                        "cancelled"
                );


            const participantStatus =
                hasActiveRegistration
                    ? "active"
                    : "cancelled";


            /* -----------------------------------------
               FINAL PARTICIPANT OBJECT
               ----------------------------------------- */

            participantRows.push({

                participantId:
                    participantId,

                name:
                    getParticipantName(
                        participant
                    ),

                email:
                    getParticipantEmail(
                        participant
                    ),

                events:
                    uniqueEvents,

                /* IMPORTANT:
                   Total Events = number of UNIQUE
                   registered events only. */

                totalEvents:
                    uniqueEvents.length,

                status:
                    participantStatus

            });

        }
    );


    updateRecordCount();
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


    const eventNames =
        new Set();


    participantRows.forEach(
        participant => {

            participant.events.forEach(
                event => {

                    if (
                        event.eventName
                    ) {

                        eventNames.add(
                            event.eventName
                        );

                    }

                }
            );

        }
    );


    Array.from(eventNames)
        .sort()
        .forEach(
            eventName => {

                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    eventName;


                option.textContent =
                    eventName;


                eventFilter.appendChild(
                    option
                );

            }
        );
}


/* =========================================================
   FILTER PARTICIPANTS
   ========================================================= */

function getFilteredParticipants() {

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


    return participantRows.filter(
        participant => {

            /* -----------------------------------------
               SEARCH
               ----------------------------------------- */

            const participantName =
                String(
                    participant.name || ""
                ).toLowerCase();


            const participantEmail =
                String(
                    participant.email || ""
                ).toLowerCase();


            const matchesSearch =
                !searchTerm ||
                participantName.includes(
                    searchTerm
                ) ||
                participantEmail.includes(
                    searchTerm
                );


            if (!matchesSearch) {
                return false;
            }


            /* -----------------------------------------
               EVENT FILTER
               ----------------------------------------- */

            const matchesEvent =
                selectedEvent === "all" ||
                participant.events.some(
                    event =>
                        event.eventName ===
                        selectedEvent
                );


            if (!matchesEvent) {
                return false;
            }


            /* -----------------------------------------
               STATUS FILTER
               ----------------------------------------- */

            const matchesStatus =
                selectedStatus === "all" ||
                participant.status ===
                selectedStatus;


            return matchesStatus;

        }
    );
}


/* =========================================================
   RENDER PARTICIPANTS
   =========================================================

   TABLE:

   Participant
   Email
   Registered Events
   Total Events
   Status

   IMPORTANT:
   Total Events displays ONLY a number.
   NO DATE is displayed here.
   ========================================================= */

function renderParticipants() {

    if (!tableBody) {
        return;
    }


    const filteredParticipants =
        getFilteredParticipants();


    tableBody.innerHTML = "";


    /* -----------------------------------------
       NO RESULTS
       ----------------------------------------- */

    if (
        filteredParticipants.length === 0
    ) {

        tableBody.innerHTML = `
            <tr>

                <td
                    colspan="5"
                    style="
                        text-align:center;
                        padding:50px 20px;
                        color:#98a2b3;
                        font-size:12px;
                    "
                >
                    No registered participants found.
                </td>

            </tr>
        `;


        updateRecordCount(0);

        return;
    }


    /* -----------------------------------------
       CREATE PARTICIPANT ROWS
       ----------------------------------------- */

    filteredParticipants.forEach(
        participant => {

            const row =
                document.createElement(
                    "tr"
                );


            /* -------------------------------------
               INITIALS
               ------------------------------------- */

            const initials =
                getInitials(
                    participant.name
                );


            /* -------------------------------------
               REGISTERED EVENT NAMES
               ------------------------------------- */

            const uniqueEventNames =
                participant.events
                    .map(
                        event =>
                            event.eventName
                    )
                    .filter(Boolean);


            /* -------------------------------------
               EVENT TEXT
               ------------------------------------- */

            let eventText = "—";


            if (
                uniqueEventNames.length === 1
            ) {

                eventText =
                    uniqueEventNames[0];

            }


            else if (
                uniqueEventNames.length > 1
            ) {

                eventText =
                    uniqueEventNames.join(
                        ", "
                    );

            }


            /* -------------------------------------
               STATUS
               ------------------------------------- */

            const statusText =
                participant.status ===
                "active"
                    ? "Active"
                    : "Cancelled";


            const statusClass =
                participant.status ===
                "active"
                    ? "status-confirmed"
                    : "status-cancelled";


            /* -------------------------------------
               TABLE ROW
               ------------------------------------- */

            row.innerHTML = `

                <!-- PARTICIPANT -->

                <td>

                    <div
                        class="participant-cell"
                    >

                        <div
                            class="participant-avatar"
                        >
                            ${escapeHTML(
                                initials
                            )}
                        </div>


                        <div
                            class="participant-info"
                        >

                            <span
                                class="participant-name"
                            >
                                ${escapeHTML(
                                    participant.name
                                )}
                            </span>

                        </div>

                    </div>

                </td>


                <!-- EMAIL -->

                <td>

                    <span
                        class="participant-email"
                    >
                        ${escapeHTML(
                            participant.email ||
                            "—"
                        )}
                    </span>

                </td>


                <!-- REGISTERED EVENTS -->

                <td>

                    <span
                        class="event-name"
                    >
                        ${escapeHTML(
                            eventText
                        )}
                    </span>

                </td>


                <!-- TOTAL EVENTS -->

                <td>

                    <span
                        class="total-events"
                    >
                        ${escapeHTML(
                            String(
                                participant.totalEvents
                            )
                        )}
                    </span>

                </td>


                <!-- STATUS -->

                <td>

                    <span
                        class="
                            status-badge
                            ${statusClass}
                        "
                    >
                        ${escapeHTML(
                            statusText
                        )}
                    </span>

                </td>

            `;


            tableBody.appendChild(
                row
            );

        }
    );


    updateRecordCount(
        filteredParticipants.length
    );
}


/* =========================================================
   RECORD COUNT
   ========================================================= */

function updateRecordCount(
    count = null
) {

    if (!recordCount) {
        return;
    }


    const total =
        count !== null
            ? count
            : participantRows.length;


    recordCount.textContent =
        `${total} ${
            total === 1
                ? "Record"
                : "Records"
        }`;
}


/* =========================================================
   ESCAPE HTML
   ========================================================= */

function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";
    }


    return String(value)
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );
}


/* =========================================================
   SEARCH FILTER
   ========================================================= */

if (searchInput) {

    searchInput.addEventListener(
        "input",
        renderParticipants
    );

}


/* =========================================================
   EVENT FILTER
   ========================================================= */

if (eventFilter) {

    eventFilter.addEventListener(
        "change",
        renderParticipants
    );

}


/* =========================================================
   STATUS FILTER
   ========================================================= */

if (statusFilter) {

    statusFilter.addEventListener(
        "change",
        renderParticipants
    );

}


/* =========================================================
   CLEAR FILTERS
   ========================================================= */

if (clearFiltersButton) {

    clearFiltersButton.addEventListener(
        "click",
        () => {

            if (searchInput) {
                searchInput.value = "";
            }


            if (eventFilter) {
                eventFilter.value = "all";
            }


            if (statusFilter) {
                statusFilter.value = "all";
            }


            renderParticipants();

        }
    );

}


/* =========================================================
   INITIALIZE PARTICIPANTS PAGE
   ========================================================= */

async function initializeParticipantsPage() {

    try {

        /* -----------------------------------------
           SHOW LOADING MESSAGE
           ----------------------------------------- */

        if (tableBody) {

            tableBody.innerHTML = `
                <tr>

                    <td
                        colspan="5"
                        style="
                            text-align:center;
                            padding:50px 20px;
                            color:#98a2b3;
                            font-size:12px;
                        "
                    >
                        Loading participants...
                    </td>

                </tr>
            `;

        }


        /* -----------------------------------------
           LOAD ALL BACKEND DATA
           ----------------------------------------- */

        await Promise.all([

            loadParticipants(),

            loadRegistrations(),

            loadEvents()

        ]);


        /* -----------------------------------------
           BUILD PARTICIPANT DATA
           ----------------------------------------- */

        buildParticipantRows();


        /* -----------------------------------------
           POPULATE EVENT FILTER
           ----------------------------------------- */

        populateEventFilter();


        /* -----------------------------------------
           RENDER TABLE
           ----------------------------------------- */

        renderParticipants();


        console.log(
            "Admin Participants page loaded successfully."
        );

    }


    catch (error) {

        console.error(
            "Participants page error:",
            error
        );


        if (tableBody) {

            tableBody.innerHTML = `
                <tr>

                    <td
                        colspan="5"
                        style="
                            text-align:center;
                            padding:50px 20px;
                            color:#c24141;
                            font-size:12px;
                        "
                    >
                        Unable to load participants.
                    </td>

                </tr>
            `;

        }


        updateRecordCount(0);

    }

}


/* =========================================================
   START PAGE
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    initializeParticipantsPage
);