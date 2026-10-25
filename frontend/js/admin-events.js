"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTS
    ===================================================== */

    const container =
        document.getElementById("eventsContainer");

    const searchInput =
        document.getElementById("searchInput");

    const categoryFilter =
        document.getElementById("categoryFilter");

    const statusFilter =
        document.getElementById("statusFilter");

    const totalEvents =
        document.getElementById("totalEvents");

    const openEvents =
        document.getElementById("openEvents");

    const closedEvents =
        document.getElementById("closedEvents");

    const totalCapacity =
        document.getElementById("totalCapacity");

    const eventCount =
        document.getElementById("eventCount");


    /* =====================================================
       API
    ===================================================== */

    const API_BASE_URL =
        "https://cy932e2zm3.execute-api.ap-south-1.amazonaws.com";

    const EVENTS_API =
        API_BASE_URL + "/events";


    let allEvents = [];


    /* =====================================================
       ESCAPE HTML
    ===================================================== */

    function escapeHTML(value) {

        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");

    }


    /* =====================================================
       ACCESS TOKEN
    ===================================================== */

    function getAccessToken() {

        return sessionStorage.getItem(
            "cognitoAccessToken"
        );

    }


    /* =====================================================
       GET EVENT ID
    ===================================================== */

    function getEventId(event) {

        return (
            event.eventId ||
            event.id ||
            event.ID ||
            ""
        );

    }


    /* =====================================================
       FORMAT DATE
    ===================================================== */

    function formatDate(date) {

        if (!date) {
            return "-";
        }

        const parsed =
            new Date(date + "T00:00:00");

        if (Number.isNaN(parsed.getTime())) {
            return date;
        }

        return parsed.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

    }


    /* =====================================================
       DATE RANGE
    ===================================================== */

    function formatDateRange(event) {

        const start =
            event.startDate ||
            event.date ||
            "";

        const end =
            event.endDate ||
            start;

        if (!start) {
            return "-";
        }

        if (start === end) {
            return formatDate(start);
        }

        return (
            formatDate(start) +
            " – " +
            formatDate(end)
        );

    }


    /* =====================================================
       FORMAT TIME
    ===================================================== */

    function formatTime(time) {

        if (!time) {
            return "";
        }

        const parts =
            String(time).split(":");

        if (parts.length < 2) {
            return time;
        }

        let hour =
            Number(parts[0]);

        const minute =
            parts[1];

        if (Number.isNaN(hour)) {
            return time;
        }

        const period =
            hour >= 12
                ? "PM"
                : "AM";

        hour =
            hour % 12 || 12;

        return (
            hour +
            ":" +
            minute +
            " " +
            period
        );

    }


    /* =====================================================
       EVENT TIME
    ===================================================== */

    function getEventTime(event) {

        const start =
            event.startTime ||
            event.time ||
            "";

        const end =
            event.endTime ||
            "";

        if (!start) {
            return "-";
        }

        if (!end) {
            return formatTime(start);
        }

        return (
            formatTime(start) +
            " – " +
            formatTime(end)
        );

    }


    /* =====================================================
       STATUS
    ===================================================== */

    function getEventStatus(event) {

        return String(
            event.registrationStatus ||
            event.status ||
            "open"
        ).toLowerCase();

    }


    /* =====================================================
       TOAST
    ===================================================== */

    function showToast(
        title,
        message,
        type = "success"
    ) {

        const oldToast =
            document.querySelector(
                ".event-toast"
            );

        if (oldToast) {
            oldToast.remove();
        }

        const toast =
            document.createElement("div");

        toast.className =
            "event-toast " + type;

        toast.innerHTML = `

            <div class="event-toast-icon">
                ${type === "error" ? "!" : "✓"}
            </div>

            <div>

                <div class="event-toast-title">
                    ${escapeHTML(title)}
                </div>

                <div class="event-toast-message">
                    ${escapeHTML(message)}
                </div>

            </div>

            <button
                type="button"
                class="event-toast-close"
            >
                ×
            </button>

        `;

        document.body.appendChild(toast);

        const closeButton =
            toast.querySelector(
                ".event-toast-close"
            );

        if (closeButton) {

            closeButton.addEventListener(
                "click",
                () => toast.remove()
            );

        }

        setTimeout(() => {

            if (document.body.contains(toast)) {
                toast.remove();
            }

        }, 3500);

    }


    /* =====================================================
       GET EVENTS FROM AWS
    ===================================================== */

    async function getEvents() {

        const accessToken =
            getAccessToken();

        if (!accessToken) {

            showToast(
                "Session expired",
                "Please sign in again.",
                "error"
            );

            return [];

        }

        try {

            const response =
                await fetch(
                    EVENTS_API,
                    {
                        method: "GET",

                        headers: {
                            "Authorization":
                                "Bearer " +
                                accessToken
                        }
                    }
                );

            const result =
                await response.json();

            console.log(
                "AWS Events Response:",
                result
            );


            if (!response.ok) {

                throw new Error(
                    result.message ||
                    result.error ||
                    "Failed to load events."
                );

            }


            let events = [];


            if (Array.isArray(result)) {

                events = result;

            }
            else if (
                Array.isArray(result.events)
            ) {

                events = result.events;

            }
            else if (
                result.body
            ) {

                try {

                    const body =
                        typeof result.body === "string"
                            ? JSON.parse(result.body)
                            : result.body;

                    if (Array.isArray(body)) {

                        events = body;

                    }
                    else if (
                        Array.isArray(body.events)
                    ) {

                        events = body.events;

                    }

                }
                catch (error) {

                    console.error(
                        "Unable to parse response body:",
                        error
                    );

                }

            }


            /*
             * REMOVE DUPLICATES
             *
             * Each event should appear only once.
             */

            const uniqueEvents =
                [];

            const seenIds =
                new Set();

            for (const event of events) {

                const id =
                    getEventId(event);

                if (!id) {

                    uniqueEvents.push(
                        event
                    );

                    continue;

                }

                const idString =
                    String(id);

                if (
                    !seenIds.has(idString)
                ) {

                    seenIds.add(
                        idString
                    );

                    uniqueEvents.push(
                        event
                    );

                }

            }


            return uniqueEvents;

        }
        catch (error) {

            console.error(
                "Error loading events:",
                error
            );

            showToast(
                "Unable to load events",
                "Events could not be retrieved from AWS.",
                "error"
            );

            return [];

        }

    }


    /* =====================================================
       STATISTICS
    ===================================================== */

    function updateStatistics(events) {

        if (totalEvents) {

            totalEvents.textContent =
                events.length;

        }


        const open =
            events.filter(
                event =>
                    getEventStatus(event) ===
                    "open"
            ).length;


        const closed =
            events.filter(
                event =>
                    getEventStatus(event) ===
                    "closed"
            ).length;


        const capacity =
            events.reduce(
                (
                    sum,
                    event
                ) =>
                    sum +
                    (
                        Number(
                            event.capacity
                        ) || 0
                    ),
                0
            );


        if (openEvents) {

            openEvents.textContent =
                open;

        }


        if (closedEvents) {

            closedEvents.textContent =
                closed;

        }


        if (totalCapacity) {

            totalCapacity.textContent =
                capacity;

        }

    }


    /* =====================================================
       RENDER EVENTS
    ===================================================== */

    function renderEvents() {

        if (!container) {
            return;
        }


        const search =
            searchInput
                ? searchInput.value
                    .trim()
                    .toLowerCase()
                : "";


        const category =
            categoryFilter
                ? categoryFilter.value
                    .trim()
                    .toLowerCase()
                : "";


        const status =
            statusFilter
                ? statusFilter.value
                    .trim()
                    .toLowerCase()
                : "";


        const filtered =
            allEvents.filter(
                event => {

                    const name =
                        String(
                            event.eventName ||
                            event.name ||
                            ""
                        ).toLowerCase();


                    const venue =
                        String(
                            event.venue ||
                            ""
                        ).toLowerCase();


                    const organizer =
                        String(
                            event.organizer ||
                            ""
                        ).toLowerCase();


                    const eventCategory =
                        String(
                            event.category ||
                            ""
                        ).toLowerCase();


                    const eventStatus =
                        getEventStatus(event);


                    const matchesSearch =
                        !search ||
                        name.includes(search) ||
                        venue.includes(search) ||
                        organizer.includes(search);


                   const matchesCategory =
    !category ||
    category === "all" ||
    eventCategory === category;


                    const matchesStatus =
                        !status ||
                        eventStatus === status;


                    return (
                        matchesSearch &&
                        matchesCategory &&
                        matchesStatus
                    );

                }
            );


        if (eventCount) {

            eventCount.textContent =
                filtered.length +
                (
                    filtered.length === 1
                        ? " event"
                        : " events"
                );

        }


        if (!filtered.length) {

            container.innerHTML = `

                <div class="event-empty-state">

                    <div class="event-empty-icon">
                        ◫
                    </div>

                    <h3>
                        No events found
                    </h3>

                    <p>
                        Try changing your search or create
                        a new event.
                    </p>

                    <a
                        href="create-event.html"
                        class="event-create-button"
                    >
                        + Create Event
                    </a>

                </div>

            `;

            return;

        }


        container.innerHTML =
            filtered
                .map(
                    event => {

                        const eventId =
                            getEventId(event);


                        const eventName =
                            event.eventName ||
                            event.name ||
                            "Untitled Event";


                        const eventCategory =
                            event.category ||
                            "Other";


                        const description =
                            event.description ||
                            "No description available.";


                        const eventStatus =
                            getEventStatus(event);


                        const statusText =
                            eventStatus === "open"
                                ? "Open"
                                : eventStatus === "closed"
                                    ? "Closed"
                                    : "Draft";


                        const toggleText =
                            eventStatus === "open"
                                ? "Close Registration"
                                : "Open Registration";


                        const venue =
                            event.venue ||
                            "-";


                        const organizer =
                            event.organizer ||
                            "-";


                        const capacity =
                            event.capacity ??
                            "-";


                        const deadline =
                            event.registrationDeadline ||
                            event.registrationDate ||
                            event.deadline ||
                            "";


                        return `

                            <article
                                class="professional-event-card"
                                data-event-id="${escapeHTML(eventId)}"
                            >

                                <div class="event-card-top">


                                    <div class="event-summary">

                                        <div class="event-tags">

                                            <span
                                                class="event-category-tag"
                                            >
                                                ${escapeHTML(
                                                    eventCategory
                                                )}
                                            </span>

                                            <span
                                                class="event-status-tag ${escapeHTML(
                                                    eventStatus
                                                )}"
                                            >
                                                ●
                                                ${escapeHTML(
                                                    statusText
                                                )}
                                            </span>

                                        </div>


                                        <h3>
                                            ${escapeHTML(
                                                eventName
                                            )}
                                        </h3>


                                        <p
                                            class="event-summary-description"
                                        >
                                            ${escapeHTML(
                                                description
                                            )}
                                        </p>

                                    </div>


                                    <div class="event-details-grid">


                                        <div class="event-detail">

                                            <div class="event-detail-icon">
                                                📅
                                            </div>

                                            <div>

                                                <span
                                                    class="event-detail-label"
                                                >
                                                    Event Date
                                                </span>

                                                <span
                                                    class="event-detail-value"
                                                >
                                                    ${escapeHTML(
                                                        formatDateRange(
                                                            event
                                                        )
                                                    )}
                                                </span>

                                            </div>

                                        </div>


                                        <div class="event-detail">

                                            <div class="event-detail-icon">
                                                🕐
                                            </div>

                                            <div>

                                                <span
                                                    class="event-detail-label"
                                                >
                                                    Schedule
                                                </span>

                                                <span
                                                    class="event-detail-value"
                                                >
                                                    ${escapeHTML(
                                                        getEventTime(
                                                            event
                                                        )
                                                    )}
                                                </span>

                                            </div>

                                        </div>


                                        <div class="event-detail">

                                            <div class="event-detail-icon">
                                                📍
                                            </div>

                                            <div>

                                                <span
                                                    class="event-detail-label"
                                                >
                                                    Venue
                                                </span>

                                                <span
                                                    class="event-detail-value"
                                                >
                                                    ${escapeHTML(
                                                        venue
                                                    )}
                                                </span>

                                            </div>

                                        </div>


                                        <div class="event-detail">

                                            <div class="event-detail-icon">
                                                ♙
                                            </div>

                                            <div>

                                                <span
                                                    class="event-detail-label"
                                                >
                                                    Capacity
                                                </span>

                                                <span
                                                    class="event-detail-value"
                                                >
                                                    ${escapeHTML(
                                                        capacity
                                                    )}
                                                    participants
                                                </span>

                                            </div>

                                        </div>


                                        <div class="event-detail">

                                            <div class="event-detail-icon">
                                                🏢
                                            </div>

                                            <div>

                                                <span
                                                    class="event-detail-label"
                                                >
                                                    Organizer
                                                </span>

                                                <span
                                                    class="event-detail-value"
                                                >
                                                    ${escapeHTML(
                                                        organizer
                                                    )}
                                                </span>

                                            </div>

                                        </div>


                                        <div class="event-detail">

                                            <div class="event-detail-icon">
                                                ⏳
                                            </div>

                                            <div>

                                                <span
                                                    class="event-detail-label"
                                                >
                                                    Registration Deadline
                                                </span>

                                                <span
                                                    class="event-detail-value"
                                                >
                                                    ${
                                                        deadline
                                                            ? escapeHTML(
                                                                formatDate(
                                                                    deadline
                                                                )
                                                            )
                                                            : "-"
                                                    }
                                                </span>

                                            </div>

                                        </div>


                                    </div>


                                    <div class="event-actions">


                                        <button
                                            type="button"
                                            class="event-action-button event-edit-button"
                                            data-action="edit"
                                            data-event-id="${escapeHTML(
                                                eventId
                                            )}"
                                        >
                                            Edit Event
                                        </button>


                                        <button
                                            type="button"
                                            class="event-action-button event-toggle-button"
                                            data-action="toggle"
                                            data-event-id="${escapeHTML(
                                                eventId
                                            )}"
                                        >
                                            ${escapeHTML(
                                                toggleText
                                            )}
                                        </button>


                                        <button
                                            type="button"
                                            class="event-action-button event-delete-button"
                                            data-action="delete"
                                            data-event-id="${escapeHTML(
                                                eventId
                                            )}"
                                        >
                                            Delete Event
                                        </button>


                                    </div>


                                </div>

                            </article>

                        `;

                    }
                )
                .join("");

    }


    /* =====================================================
       EDIT EVENT
    ===================================================== */

    function editEvent(eventId) {

        const selected =
            allEvents.find(
                event =>
                    String(
                        getEventId(event)
                    ) ===
                    String(eventId)
            );


        if (!selected) {

            showToast(
                "Event not found",
                "The selected event could not be found.",
                "error"
            );

            return;

        }


        localStorage.setItem(
            "editEvent",
            JSON.stringify(selected)
        );


        window.location.href =
            "create-event.html";

    }


    /* =====================================================
       TOGGLE STATUS
    ===================================================== */

    async function toggleEventStatus(eventId) {

        const selected =
            allEvents.find(
                event =>
                    String(
                        getEventId(event)
                    ) ===
                    String(eventId)
            );


        if (!selected) {

            showToast(
                "Event not found",
                "The selected event could not be found.",
                "error"
            );

            return;

        }


        const currentStatus =
            getEventStatus(selected);


        const newStatus =
            currentStatus === "open"
                ? "closed"
                : "open";


        const updatedEvent = {

            ...selected,

            eventId:
                getEventId(selected),

            registrationStatus:
                newStatus,

            status:
                newStatus,

            updatedAt:
                new Date().toISOString()

        };


        try {

            const accessToken =
                getAccessToken();


            if (!accessToken) {

                showToast(
                    "Session expired",
                    "Please sign in again.",
                    "error"
                );

                return;

            }


            const response =
                await fetch(
                    EVENTS_API,
                    {
                        method: "PUT",

                        headers: {

                            "Content-Type":
                                "application/json",

                            "Authorization":
                                "Bearer " +
                                accessToken

                        },

                        body:
                            JSON.stringify(
                                updatedEvent
                            )

                    }
                );


            const result =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    result.message ||
                    result.error ||
                    "Unable to update event."
                );

            }


            showToast(
                newStatus === "open"
                    ? "Registration opened"
                    : "Registration closed",
                (
                    selected.eventName ||
                    selected.name ||
                    "Event"
                ) +
                " registration status updated."
            );


            await loadEvents();

        }
        catch (error) {

            console.error(
                "Status update error:",
                error
            );


            showToast(
                "Update failed",
                error.message ||
                "The event status could not be updated.",
                "error"
            );

        }

    }


    /* =====================================================
       DELETE EVENT
    ===================================================== */
/* =====================================================
   PROFESSIONAL DELETE CONFIRMATION
===================================================== */

function showDeleteConfirmation(eventName) {

    return new Promise(resolve => {

        const oldModal =
            document.getElementById(
                "deleteConfirmationModal"
            );

        if (oldModal) {
            oldModal.remove();
        }


        const modal =
            document.createElement("div");

        modal.id =
            "deleteConfirmationModal";

        modal.className =
            "delete-confirmation-overlay";


        modal.innerHTML = `

            <div
                class="delete-confirmation-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="deleteModalTitle"
            >

                <div class="delete-modal-icon">
                    🗑
                </div>


                <h3 id="deleteModalTitle">
                    Delete Event?
                </h3>


                <p class="delete-modal-message">

                    Are you sure you want to delete

                    <strong>
                        ${escapeHTML(eventName)}
                    </strong>?

                </p>


                <p class="delete-modal-warning">

                    This action cannot be undone.

                </p>


                <div class="delete-modal-actions">

                    <button
                        type="button"
                        class="delete-modal-cancel"
                        id="deleteModalCancel"
                    >
                        Cancel
                    </button>


                    <button
                        type="button"
                        class="delete-modal-confirm"
                        id="deleteModalConfirm"
                    >
                        Delete Event
                    </button>

                </div>

            </div>

        `;


        document.body.appendChild(modal);


        const cancelButton =
            document.getElementById(
                "deleteModalCancel"
            );


        const confirmButton =
            document.getElementById(
                "deleteModalConfirm"
            );


        function closeModal(value) {

            modal.remove();

            resolve(value);

        }


        cancelButton.addEventListener(
            "click",
            () => {
                closeModal(false);
            }
        );


        confirmButton.addEventListener(
            "click",
            () => {
                closeModal(true);
            }
        );


        modal.addEventListener(
            "click",
            event => {

                if (
                    event.target === modal
                ) {

                    closeModal(false);

                }

            }
        );


        document.addEventListener(
            "keydown",
            function escapeHandler(event) {

                if (
                    event.key === "Escape"
                ) {

                    document.removeEventListener(
                        "keydown",
                        escapeHandler
                    );

                    closeModal(false);

                }

            }
        );


        setTimeout(() => {

            confirmButton.focus();

        }, 50);

    });

}
   /* =====================================================
   DELETE EVENT
===================================================== */

async function deleteEvent(eventId) {

    const selected =
        allEvents.find(
            event =>
                String(
                    event.eventId ||
                    event.id
                ) === String(eventId)
        );

    if (!selected) {

        showToast(
            "Event not found",
            "The selected event could not be found.",
            "error"
        );

        return;
    }


    const name =
        selected.eventName ||
        selected.name ||
        "this event";


    /* ==========================================
       PROFESSIONAL CONFIRMATION MODAL
    ========================================== */

    const confirmed =
        await showDeleteConfirmation(name);


    if (!confirmed) {
        return;
    }


    try {

        const accessToken =
            getAccessToken();


        if (!accessToken) {

            showToast(
                "Session expired",
                "Please sign in again.",
                "error"
            );

            return;
        }


        const eventIdValue =
            selected.eventId ||
            selected.id;


        /* ==========================================
           DELETE REQUEST
           eventId is sent in BODY
        ========================================== */

        const response =
            await fetch(
                EVENTS_API,
                {
                    method: "DELETE",

                    headers: {

                        "Content-Type":
                            "application/json",

                        "Authorization":
                            "Bearer " +
                            accessToken

                    },

                    body:
                        JSON.stringify({
                            eventId:
                                eventIdValue
                        })

                }
            );


        const result =
            await response.json();


        console.log(
            "Delete response:",
            result
        );


        if (!response.ok) {

            throw new Error(
                result.message ||
                result.error ||
                "Unable to delete event."
            );

        }


        /* ==========================================
           SUCCESS MESSAGE
        ========================================== */

        showToast(
            "Event deleted successfully",
            `"${name}" has been removed from the event list.`,
            "success"
        );


        /* ==========================================
           REFRESH EVENTS
        ========================================== */

        await loadEvents();


    }
    catch (error) {

        console.error(
            "Delete event error:",
            error
        );


        showToast(
            "Delete failed",
            error.message ||
            "The event could not be deleted from AWS.",
            "error"
        );

    }

}


    /* =====================================================
       BUTTON HANDLER
    ===================================================== */

    if (container) {

        container.addEventListener(
            "click",
            event => {

                const button =
                    event.target.closest(
                        "button[data-action]"
                    );


                if (!button) {
                    return;
                }


                const action =
                    button.dataset.action;


                const eventId =
                    button.dataset.eventId;


                if (!eventId) {

                    showToast(
                        "Invalid event",
                        "Event ID is missing.",
                        "error"
                    );

                    return;

                }


                if (action === "edit") {

                    editEvent(
                        eventId
                    );

                    return;

                }


                if (action === "toggle") {

                    toggleEventStatus(
                        eventId
                    );

                    return;

                }


                if (action === "delete") {

                    deleteEvent(
                        eventId
                    );

                }

            }
        );

    }


    /* =====================================================
       LOAD EVENTS
    ===================================================== */

    async function loadEvents() {

        if (!container) {
            return;
        }


        container.innerHTML = `

            <div class="event-empty-state">

                <div class="event-empty-icon">
                    ◌
                </div>

                <h3>
                    Loading events...
                </h3>

                <p>
                    Retrieving event information from AWS.
                </p>

            </div>

        `;


        allEvents =
            await getEvents();


        updateStatistics(
            allEvents
        );


        renderEvents();

    }


    /* =====================================================
       FILTERS
    ===================================================== */

    if (searchInput) {

        searchInput.addEventListener(
            "input",
            renderEvents
        );

    }


    if (categoryFilter) {

        categoryFilter.addEventListener(
            "change",
            renderEvents
        );

    }


    if (statusFilter) {

        statusFilter.addEventListener(
            "change",
            renderEvents
        );

    }


    /* =====================================================
       START
    ===================================================== */

    loadEvents();

});