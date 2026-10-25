
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* =========================================
       API CONFIGURATION
    ========================================== */

    const API_BASE_URL =
        "https://cy932e2zm3.execute-api.ap-south-1.amazonaws.com";

    const EVENTS_API =
        API_BASE_URL + "/events";

    const REGISTRATIONS_API =
        API_BASE_URL + "/registrations";

    const PARTICIPANTS_API =
        API_BASE_URL + "/participants";


    /* =========================================
       PAGE DETECTION
    ========================================== */

    const form =
        document.getElementById("createEventForm");

    const upcomingEventsList =
        document.getElementById("upcomingEventsList");


    /* =========================================
       DASHBOARD
       LOAD ALL DASHBOARD DATA
    ========================================== */

    if (upcomingEventsList) {

        loadDashboardEvents();
        loadDashboardRegistrations();
        loadDashboardParticipants();

    }


    /* =========================================
       CREATE / EDIT EVENT PAGE
    ========================================== */

    if (!form) {

        return;

    }


    /* =========================================
       FORM ELEMENTS
    ========================================== */

    const eventName =
        document.getElementById("eventName");

    const description =
        document.getElementById("eventDescription");

    const category =
        document.getElementById("eventCategory");

    const status =
        document.getElementById("eventStatus");

    const eventDuration =
        document.getElementById("eventDuration");

    const startDate =
        document.getElementById("eventStartDate");

    const endDate =
        document.getElementById("eventEndDate");

    const endDateGroup =
        document.getElementById("endDateGroup");

    const durationTitle =
        document.getElementById("durationTitle");

    const durationDescription =
        document.getElementById("durationDescription");

    const capacity =
        document.getElementById("eventCapacity");

    const startTime =
        document.getElementById("startTime");

    const endTime =
        document.getElementById("endTime");

    const venue =
        document.getElementById("eventVenue");

    const organizer =
        document.getElementById("eventOrganizer");

    const registrationDeadline =
        document.getElementById("registrationDeadline");

    const formMessage =
        document.getElementById("formMessage");


    /* =========================================
       EDIT MODE
    ========================================== */

    const editData =
        localStorage.getItem("editEvent");

    let editMode = false;
    let editingEventId = null;
    let previousEvent = null;


    if (editData) {

        try {

            previousEvent =
                JSON.parse(editData);

            editMode = true;

            editingEventId =
                previousEvent.eventId ||
                previousEvent.id ||
                null;


            if (eventName) {

                eventName.value =
                    previousEvent.eventName ||
                    previousEvent.name ||
                    "";

            }


            if (description) {

                description.value =
                    previousEvent.description ||
                    "";

            }


            if (category) {

                category.value =
                    previousEvent.category ||
                    "";

            }


            if (status) {

                status.value =
                    previousEvent.registrationStatus ||
                    previousEvent.status ||
                    "open";

            }


            /* EVENT DURATION */

            if (eventDuration) {

                if (
                    previousEvent.startDate &&
                    previousEvent.endDate &&
                    previousEvent.startDate !==
                    previousEvent.endDate
                ) {

                    eventDuration.value =
                        "two-day";

                } else {

                    eventDuration.value =
                        "one-day";

                }

            }


            /* DATES */

            if (startDate) {

                startDate.value =
                    previousEvent.startDate ||
                    previousEvent.date ||
                    "";

            }


            if (endDate) {

                endDate.value =
                    previousEvent.endDate ||
                    previousEvent.date ||
                    previousEvent.startDate ||
                    "";

            }


            /* CAPACITY */

            if (capacity) {

                capacity.value =
                    previousEvent.capacity ||
                    "";

            }


            /* TIME */

            if (startTime) {

                startTime.value =
                    previousEvent.startTime ||
                    previousEvent.time ||
                    "";

            }


            if (endTime) {

                endTime.value =
                    previousEvent.endTime ||
                    "";

            }


            /* VENUE */

            if (venue) {

                venue.value =
                    previousEvent.venue ||
                    "";

            }


            /* ORGANIZER */

            if (organizer) {

                organizer.value =
                    previousEvent.organizer ||
                    "";

            }


            /* DEADLINE */

            if (registrationDeadline) {

                registrationDeadline.value =
                    previousEvent.registrationDeadline ||
                    "";

            }


            /* PAGE TITLE */

            const heading =
                document.querySelector(
                    ".dashboard-topbar h1"
                );


            if (heading) {

                heading.textContent =
                    "Edit Event";

            }


            /* SUBMIT BUTTON */

            const submitButton =
                form.querySelector(
                    'button[type="submit"]'
                );


            if (submitButton) {

                submitButton.textContent =
                    "Update Event";

            }


        } catch (error) {

            console.error(
                "Error loading edit event:",
                error
            );

            localStorage.removeItem(
                "editEvent"
            );

        }

    }


    /* =========================================
       DURATION UI
    ========================================== */

    function updateDurationUI() {

        if (!eventDuration) {

            return;

        }


        if (
            eventDuration.value ===
            "two-day"
        ) {

            if (durationTitle) {

                durationTitle.textContent =
                    "Two Day Event";

            }


            if (durationDescription) {

                durationDescription.textContent =
                    "The event can run across two consecutive dates.";

            }


            if (endDate) {

                endDate.readOnly =
                    false;

                endDate.style.backgroundColor =
                    "#ffffff";

            }


            if (endDateGroup) {

                endDateGroup.style.display =
                    "";

            }


        } else {

            if (durationTitle) {

                durationTitle.textContent =
                    "One Day Event";

            }


            if (durationDescription) {

                durationDescription.textContent =
                    "Start and end dates will be the same.";

            }


            if (endDate) {

                endDate.readOnly =
                    true;

                endDate.style.backgroundColor =
                    "#f8fafc";


                if (
                    startDate &&
                    startDate.value
                ) {

                    endDate.value =
                        startDate.value;

                }

            }

        }

    }


    /* =========================================
       DURATION CHANGE
    ========================================== */

    if (eventDuration) {

        eventDuration.addEventListener(
            "change",
            updateDurationUI
        );

    }


    /* =========================================
       START DATE CHANGE
    ========================================== */

    if (startDate) {

        startDate.addEventListener(
            "change",
            () => {

                if (
                    eventDuration &&
                    eventDuration.value ===
                    "one-day"
                ) {

                    if (endDate) {

                        endDate.value =
                            startDate.value;

                    }

                }

            }
        );

    }


    updateDurationUI();


    /* =========================================
       FORM MESSAGE
    ========================================== */

    function showMessage(
        message,
        type
    ) {

        if (!formMessage) {

            console.log(message);

            return;

        }


        formMessage.hidden =
            false;

        formMessage.textContent =
            message;

        formMessage.className =
            "form-message " + type;

    }


    /* =========================================
       TIME TO MINUTES
    ========================================== */

    function timeToMinutes(time) {

        if (!time) {

            return null;

        }


        const parts =
            time.split(":");


        if (parts.length < 2) {

            return null;

        }


        const hour =
            Number(parts[0]);

        const minute =
            Number(parts[1]);


        if (
            Number.isNaN(hour) ||
            Number.isNaN(minute)
        ) {

            return null;

        }


        return (
            hour * 60
        ) + minute;

    }


    /* =========================================
       TIME DISPLAY
    ========================================== */

    function formatTime12Hour(time) {

        if (!time) {

            return "";

        }


        const parts =
            time.split(":");


        if (parts.length < 2) {

            return time;

        }


        let hour =
            Number(parts[0]);

        const minute =
            parts[1];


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


    /* =========================================
       FORM SUBMIT
    ========================================== */

    form.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();


            const name =
                eventName
                    ? eventName.value.trim()
                    : "";


            const eventDescription =
                description
                    ? description.value.trim()
                    : "";


            const eventCategory =
                category
                    ? category.value
                    : "";


            const eventStatus =
                status
                    ? status.value
                    : "";


            const duration =
                eventDuration
                    ? eventDuration.value
                    : "";


            const eventStartDate =
                startDate
                    ? startDate.value
                    : "";


            const eventEndDate =
                duration === "one-day"
                    ? eventStartDate
                    : endDate
                        ? endDate.value
                        : "";


            const eventCapacity =
                capacity
                    ? capacity.value
                    : "";


            const eventStartTime =
                startTime
                    ? startTime.value
                    : "";


            const eventEndTime =
                endTime
                    ? endTime.value
                    : "";


            const eventVenue =
                venue
                    ? venue.value.trim()
                    : "";


            const eventOrganizer =
                organizer
                    ? organizer.value.trim()
                    : "";


            const deadline =
                registrationDeadline
                    ? registrationDeadline.value
                    : "";


            /* =================================
               REQUIRED VALIDATION
            ================================= */

            if (
                !name ||
                !eventDescription ||
                !eventCategory ||
                !eventStatus ||
                !duration ||
                !eventStartDate ||
                !eventEndDate ||
                !eventCapacity ||
                !eventStartTime ||
                !eventEndTime ||
                !eventVenue ||
                !eventOrganizer ||
                !deadline
            ) {

                showMessage(
                    "Please complete all required event details.",
                    "error"
                );

                return;

            }


            /* =================================
               DATE VALIDATION
            ================================= */

            if (
                eventEndDate <
                eventStartDate
            ) {

                showMessage(
                    "End date cannot be before the start date.",
                    "error"
                );

                return;

            }


            if (
                duration === "two-day" &&
                eventStartDate === eventEndDate
            ) {

                showMessage(
                    "For a two-day event, select two different dates.",
                    "error"
                );

                return;

            }


            if (
                duration === "one-day" &&
                eventEndDate !== eventStartDate
            ) {

                showMessage(
                    "A one-day event must have the same start and end date.",
                    "error"
                );

                return;

            }


            /* =================================
               REGISTRATION DEADLINE
            ================================= */

            if (
                deadline >
                eventStartDate
            ) {

                showMessage(
                    "Registration deadline cannot be after the event start date.",
                    "error"
                );

                return;

            }


            /* =================================
               TIME VALIDATION
            ================================= */

            const startTotal =
                timeToMinutes(
                    eventStartTime
                );


            const endTotal =
                timeToMinutes(
                    eventEndTime
                );


            if (
                startTotal === null ||
                endTotal === null
            ) {

                showMessage(
                    "Please enter valid start and end times.",
                    "error"
                );

                return;

            }


            if (
                eventStartDate === eventEndDate &&
                endTotal <= startTotal
            ) {

                showMessage(
                    "End time must be later than " +
                    formatTime12Hour(
                        eventStartTime
                    ) +
                    ".",
                    "error"
                );

                return;

            }


            /* =================================
               CAPACITY
            ================================= */

            const numericCapacity =
                Number(eventCapacity);


            if (
                !Number.isInteger(
                    numericCapacity
                ) ||
                numericCapacity <= 0
            ) {

                showMessage(
                    "Maximum participants must be a valid number greater than 0.",
                    "error"
                );

                return;

            }


            /* =================================
               EVENT ID
            ================================= */

            const eventId =
                editMode &&
                editingEventId
                    ? editingEventId
                    : "EVT-" + Date.now();


            /* =================================
               AVAILABLE SEATS
            ================================= */

            let availableSeats =
                numericCapacity;


            if (
                editMode &&
                previousEvent &&
                previousEvent.availableSeats !==
                undefined
            ) {

                const oldCapacity =
                    Number(
                        previousEvent.capacity
                    );


                const oldAvailableSeats =
                    Number(
                        previousEvent.availableSeats
                    );


                const registeredCount =
                    Math.max(
                        0,
                        oldCapacity -
                        oldAvailableSeats
                    );


                availableSeats =
                    Math.max(
                        0,
                        numericCapacity -
                        registeredCount
                    );

            }


            /* =================================
               EVENT DATA
            ================================= */

            const currentTime =
                new Date().toISOString();


            const eventData = {

                eventId:
                    eventId,

                eventName:
                    name,

                description:
                    eventDescription,

                category:
                    eventCategory,

                date:
                    eventStartDate,

                startDate:
                    eventStartDate,

                endDate:
                    eventEndDate,

                startTime:
                    eventStartTime,

                endTime:
                    eventEndTime,

                time:
                    eventStartTime,

                venue:
                    eventVenue,

                organizer:
                    eventOrganizer,

                registrationDeadline:
                    deadline,

                capacity:
                    numericCapacity,

                availableSeats:
                    availableSeats,

                registrationStatus:
                    eventStatus,

                status:
                    eventStatus,

                updatedAt:
                    currentTime

            };


            if (
                editMode &&
                previousEvent &&
                previousEvent.createdAt
            ) {

                eventData.createdAt =
                    previousEvent.createdAt;

            } else {

                eventData.createdAt =
                    currentTime;

            }


            /* =================================
               AUTHENTICATION
            ========================================== */

            const accessToken =
                sessionStorage.getItem(
                    "cognitoAccessToken"
                );


            if (!accessToken) {

                showMessage(
                    "Your admin session has expired. Please sign in again.",
                    "error"
                );

                return;

            }


            /* =================================
               AWS REQUEST
            ================================= */

            try {

                showMessage(
                    editMode
                        ? "Updating event..."
                        : "Creating event...",
                    "success"
                );


                const response =
                    await fetch(
                        EVENTS_API,
                        {
                            method:
                                editMode
                                    ? "PUT"
                                    : "POST",

                            headers: {

                                "Content-Type":
                                    "application/json",

                                "Authorization":
                                    "Bearer " +
                                    accessToken

                            },

                            body:
                                JSON.stringify(
                                    eventData
                                )

                        }
                    );


                let result = {};


                try {

                    result =
                        await response.json();

                } catch (jsonError) {

                    console.warn(
                        "Response was not JSON.",
                        jsonError
                    );

                }


                console.log(
                    "AWS Event Response:",
                    result
                );


                if (!response.ok) {

                    throw new Error(
                        result.error ||
                        result.message ||
                        "AWS request failed."
                    );

                }


                showMessage(
                    editMode
                        ? "Event updated successfully."
                        : "Event created successfully.",
                    "success"
                );


                localStorage.removeItem(
                    "editEvent"
                );


                setTimeout(
                    () => {

                        window.location.href =
                            "admin-events.html";

                    },
                    1200
                );


            } catch (error) {

                console.error(
                    "AWS Event Error:",
                    error
                );


                showMessage(
                    error.message ||
                    "Failed to save event to AWS.",
                    "error"
                );

            }

        }
    );


    /* =====================================================
       DASHBOARD EVENT FUNCTIONS
    ===================================================== */

    async function loadDashboardEvents() {

        try {

            const accessToken =
                sessionStorage.getItem(
                    "cognitoAccessToken"
                );


            if (!accessToken) {

                console.error(
                    "Admin access token not found."
                );

                showDashboardMessage(
                    "Unable to load events."
                );

                return;

            }


            upcomingEventsList.innerHTML = `

                <div class="dashboard-loading">

                    <span class="loading-spinner"></span>

                    <span>
                        Loading upcoming events...
                    </span>

                </div>

            `;


            const response =
                await fetch(
                    EVENTS_API,
                    {
                        method: "GET",

                        headers: {

                            "Authorization":
                                "Bearer " +
                                accessToken,

                            "Content-Type":
                                "application/json"

                        }

                    }
                );


            let result = {};


            try {

                result =
                    await response.json();

            } catch (jsonError) {

                console.warn(
                    "Events response was not JSON.",
                    jsonError
                );

            }


            console.log(
                "Dashboard AWS Events Response:",
                result
            );


            if (!response.ok) {

                throw new Error(
                    result.error ||
                    result.message ||
                    "Unable to load events."
                );

            }


            const events =
                Array.isArray(result.events)
                    ? result.events
                    : Array.isArray(result)
                        ? result
                        : [];


           /* =========================================
   TOTAL EVENTS
========================================= */

const totalEvents =
    document.getElementById("totalEvents");

if (totalEvents) {
    totalEvents.textContent = events.length;
}
/* =========================================
   TOTAL CATEGORIES COUNT
========================================= */

const upcomingEvents =
    document.getElementById("upcomingEvents");

if (upcomingEvents) {
    upcomingEvents.textContent = "6";
}

/* =========================================
   RENDER UPCOMING EVENTS
========================================= */

renderUpcomingEvents(events);

        } catch (error) {

            console.error(
                "Dashboard event loading error:",
                error
            );


            showDashboardMessage(
                "Unable to load events"
            );

        }

    }


    /* =====================================================
       DASHBOARD REGISTRATIONS
    ===================================================== */

    async function loadDashboardRegistrations() {

        try {

            const accessToken =
                sessionStorage.getItem(
                    "cognitoAccessToken"
                );


            if (!accessToken) {

                console.error(
                    "Admin access token not found."
                );

                return;

            }


            const response =
                await fetch(
                    REGISTRATIONS_API,
                    {
                        method: "GET",

                        headers: {

                            "Authorization":
                                "Bearer " +
                                accessToken,

                            "Content-Type":
                                "application/json"

                        }

                    }
                );


            let result = {};


            try {

                result =
                    await response.json();

            } catch (jsonError) {

                console.warn(
                    "Registrations response was not JSON.",
                    jsonError
                );

            }


            console.log(
                "Dashboard Registrations Response:",
                result
            );


            if (!response.ok) {

                throw new Error(
                    result.error ||
                    result.message ||
                    "Unable to load registrations."
                );

            }


            const registrations =
                Array.isArray(result.registrations)
                    ? result.registrations
                    : Array.isArray(result)
                        ? result
                        : [];


            /* =========================================
               UPDATE REGISTRATIONS CARD
            ========================================== */

            const totalRegistrations =
                document.getElementById(
                    "totalRegistrations"
                );


            if (totalRegistrations) {

                totalRegistrations.textContent =
                    registrations.length;

            }

} catch (error) {

            console.error(
                "Dashboard registrations loading error:",
                error
            );

        }

    }


    /* =====================================================
       DASHBOARD PARTICIPANTS
    ===================================================== */

    async function loadDashboardParticipants() {

        try {

            const accessToken =
                sessionStorage.getItem(
                    "cognitoAccessToken"
                );


            if (!accessToken) {

                console.error(
                    "Admin access token not found."
                );

                return;

            }


            const response =
                await fetch(
                    PARTICIPANTS_API,
                    {
                        method: "GET",

                        headers: {

                            "Authorization":
                                "Bearer " +
                                accessToken,

                            "Content-Type":
                                "application/json"

                        }

                    }
                );


            let result = {};


            try {

                result =
                    await response.json();

            } catch (jsonError) {

                console.warn(
                    "Participants response was not JSON.",
                    jsonError
                );

            }


            console.log(
                "Dashboard Participants Response:",
                result
            );


            if (!response.ok) {

                throw new Error(
                    result.error ||
                    result.message ||
                    "Unable to load participants."
                );

            }


            const participants =
                Array.isArray(result.participants)
                    ? result.participants
                    : Array.isArray(result)
                        ? result
                        : [];


            /* =========================================
               UPDATE PARTICIPANTS CARD
            ========================================== */

            const totalParticipants =
                document.getElementById(
                    "totalParticipants"
                );


            if (totalParticipants) {

                totalParticipants.textContent =
                    participants.length;

            }


        } catch (error) {

            console.error(
                "Dashboard participants loading error:",
                error
            );

        }

    }


    /* =====================================================
       RENDER UPCOMING EVENTS
    ===================================================== */

    function renderUpcomingEvents(events) {

        if (!upcomingEventsList) {

            return;

        }


        if (
            !events ||
            events.length === 0
        ) {

            upcomingEventsList.innerHTML = `

                <div class="dashboard-empty-state">

                    <strong>
                        No upcoming events
                    </strong>

                    <span>
                        Create an event to see it here.
                    </span>

                </div>

            `;

            return;

        }


        /* =========================================
           SORT EVENTS BY DATE
        ========================================== */

        const sortedEvents =
            [...events].sort(
                (a, b) => {

                    const dateA =
                        new Date(
                            a.startDate ||
                            a.date ||
                            "9999-12-31"
                        );


                    const dateB =
                        new Date(
                            b.startDate ||
                            b.date ||
                            "9999-12-31"
                        );


                    return dateA - dateB;

                }
            );


        /* =========================================
           ONLY UPCOMING EVENTS
           SHOW UP TO 6
        ========================================== */

        const today =
            new Date()
                .toISOString()
                .split("T")[0];


        const upcoming =
            sortedEvents
                .filter(
                    event => {

                        const eventDate =
                            event.startDate ||
                            event.date;


                        if (!eventDate) {

                            return true;

                        }


                        return eventDate >= today;

                    }
                )
                .slice(0, 6);


        if (upcoming.length === 0) {

            upcomingEventsList.innerHTML = `

                <div class="dashboard-empty-state">

                    <strong>
                        No upcoming events
                    </strong>

                    <span>
                        There are no scheduled events.
                    </span>

                </div>

            `;

            return;

        }



        /* =========================================
           CREATE EVENT CARDS
        ========================================== */

        upcomingEventsList.innerHTML =
            upcoming
                .map(
                    event =>
                        createDashboardEventCard(
                            event
                        )
                )
                .join("");


    }


    /* =====================================================
       CREATE DASHBOARD EVENT CARD
    ===================================================== */

    function createDashboardEventCard(event) {

        const name =
            escapeHtml(
                event.eventName ||
                event.name ||
                "Untitled Event"
            );


        const category =
            escapeHtml(
                event.category ||
                "Event"
            );


        const venue =
            escapeHtml(
                event.venue ||
                "Venue not specified"
            );


        const date =
            event.startDate ||
            event.date ||
            "";


        const time =
            event.startTime ||
            event.time ||
            "";


        const organizer =
            escapeHtml(
                event.organizer ||
                ""
            );


        const deadline =
            event.registrationDeadline ||
            "";


        const formattedDate =
            formatDate(
                date
            );


        const formattedTime =
            formatTime(
                time
            );


        const status =
            (
                event.registrationStatus ||
                event.status ||
                "open"
            ).toLowerCase();


        return `

            <article
                class="admin-event-card"
                style="
                    margin-bottom: 14px;
                    transition: transform 0.2s ease,
                                box-shadow 0.2s ease;
                "
            >

                <div class="admin-event-card-main">

                    <div class="admin-event-date">

                        <strong>
                            ${formattedDate.day}
                        </strong>

                        <span>
                            ${formattedDate.month}
                        </span>

                    </div>


                    <div class="admin-event-details">

                        <div class="admin-event-top">

                            <span class="admin-event-category">
                                ${category}
                            </span>

                            <span
                                class="admin-event-status ${status}"
                            >
                                ${capitalize(status)}
                            </span>

                        </div>


                        <h3>
                            ${name}
                        </h3>


                        <div class="admin-event-meta">

                            <span>
                                📅 ${formattedDate.full}
                            </span>

                            <span>
                                🕒 ${formattedTime}
                            </span>

                            <span>
                                📍 ${venue}
                            </span>

                        </div>


                        ${
                            organizer
                                ? `
                                    <div class="admin-event-organizer">
                                        Organizer: ${organizer}
                                    </div>
                                  `
                                : ""
                        }


                        ${
                            deadline
                                ? `
                                    <div class="admin-event-deadline">
                                        Registration deadline:
                                        ${formatDateText(deadline)}
                                    </div>
                                  `
                                : ""
                        }

                    </div>

                </div>

            </article>

        `;

    }


    /* =====================================================
       DASHBOARD ERROR
    ===================================================== */

    function showDashboardMessage(message) {

        if (!upcomingEventsList) {

            return;

        }


        upcomingEventsList.innerHTML = `

            <div class="dashboard-empty-state error">

                <strong>
                    Unable to load events
                </strong>

                <span>
                    ${escapeHtml(message)}
                </span>

            </div>

        `;

    }


    /* =====================================================
       FORMAT DATE
    ===================================================== */

    function formatDate(dateString) {

        if (!dateString) {

            return {
                day: "--",
                month: "---",
                full: "Date not specified"
            };

        }


        const date =
            new Date(
                dateString + "T00:00:00"
            );


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return {
                day: "--",
                month: "---",
                full: dateString
            };

        }


        const day =
            String(
                date.getDate()
            ).padStart(2, "0");


        const month =
            date.toLocaleDateString(
                "en-US",
                {
                    month: "short"
                }
            ).toUpperCase();


        const full =
            date.toLocaleDateString(
                "en-US",
                {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                }
            );


        return {
            day,
            month,
            full
        };

    }


    /* =====================================================
       FORMAT SIMPLE DATE
    ===================================================== */

    function formatDateText(dateString) {

        if (!dateString) {

            return "";

        }


        const date =
            new Date(
                dateString + "T00:00:00"
            );


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return escapeHtml(
                dateString
            );

        }


        return date.toLocaleDateString(
            "en-US",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

    }


    /* =====================================================
       FORMAT TIME
    ===================================================== */

    function formatTime(time) {

        if (!time) {

            return "Time not specified";

        }


        const parts =
            time.split(":");


        if (parts.length < 2) {

            return escapeHtml(
                time
            );

        }


        let hour =
            Number(parts[0]);


        const minute =
            parts[1];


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
       CAPITALIZE
    ===================================================== */

    function capitalize(value) {

        if (!value) {

            return "";

        }


        return (
            value.charAt(0).toUpperCase() +
            value.slice(1)
        );

    }


    /* =====================================================
       HTML ESCAPE
    ===================================================== */

    function escapeHtml(value) {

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

});


