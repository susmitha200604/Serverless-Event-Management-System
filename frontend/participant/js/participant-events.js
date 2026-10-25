"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       PARTICIPANT SESSION
    ===================================================== */

    const authenticated =
        sessionStorage.getItem("participantAuthenticated");

    if (authenticated !== "true") {
        window.location.replace("participant-login.html");
        return;
    }


    /* =====================================================
       PARTICIPANT DETAILS
    ===================================================== */

    const participant = {

        id:
            sessionStorage.getItem("participantId") || "",

        name:
            sessionStorage.getItem("participantName") ||
            "Participant",

        email:
            sessionStorage.getItem("participantEmail") || "",

        phone:
            sessionStorage.getItem("participantPhone") || "",

        college:
            sessionStorage.getItem("participantCollege") || "",

        department:
            sessionStorage.getItem("participantDepartment") || "",

        collegeId:
            sessionStorage.getItem("participantCollegeId") || ""

    };


    /* =====================================================
       API
    ===================================================== */

    const API_BASE_URL =
        "https://cy932e2zm3.execute-api.ap-south-1.amazonaws.com";

    const EVENTS_API =
        `${API_BASE_URL}/participant/events`;

    const REGISTRATIONS_API =
        `${API_BASE_URL}/participant/registrations`;


    /* =====================================================
       PAGE ELEMENTS
    ===================================================== */

    const eventsContainer =
        document.getElementById(
            "participantEventsContainer"
        );

    const countElement =
        document.getElementById(
            "participantEventsCount"
        );

    const searchInput =
        document.getElementById(
            "eventSearch"
        );

    const categorySelect =
        document.getElementById(
            "eventCategoryFilter"
        );

    const noEventsMessage =
        document.getElementById(
            "noEventsMessage"
        );

    const participantTopName =
        document.getElementById(
            "participantTopName"
        );

    const participantAvatar =
        document.getElementById(
            "participantAvatar"
        );

    const logoutButton =
        document.getElementById(
            "participantLogoutButton"
        );


    /* =====================================================
       REGISTRATION MODAL ELEMENTS
    ===================================================== */

    const registrationModal =
        document.getElementById(
            "registrationModal"
        );

    const registrationOverlay =
        document.getElementById(
            "registrationOverlay"
        );

    const closeRegistrationModal =
        document.getElementById(
            "closeRegistrationModal"
        );

    const cancelRegistration =
        document.getElementById(
            "cancelRegistration"
        );

    const registrationForm =
        document.getElementById(
            "registrationForm"
        );

    const registrationEventName =
        document.getElementById(
            "registrationEventName"
        );

    const registrationParticipantName =
        document.getElementById(
            "registrationParticipantName"
        );

    const registrationEmail =
        document.getElementById(
            "registrationEmail"
        );

    const registrationPhone =
        document.getElementById(
            "registrationPhone"
        );

    const registrationCollege =
        document.getElementById(
            "registrationCollege"
        );

    const registrationDepartment =
        document.getElementById(
            "registrationDepartment"
        );

    const registrationCollegeId =
        document.getElementById(
            "registrationCollegeId"
        );

    const registrationMessage =
        document.getElementById(
            "registrationMessage"
        );

    const confirmRegistration =
        document.getElementById(
            "confirmRegistration"
        );


    /* =====================================================
       VARIABLES
    ===================================================== */

    let events = [];

    let selectedEvent = null;

    /*
       IMPORTANT:
       This is only temporary page memory.
       It is NOT localStorage.
       Actual registration data comes from DynamoDB.
    */
    let participantRegistrations = [];


    /* =====================================================
       PARTICIPANT NAME
    ===================================================== */

    if (participantTopName) {

        participantTopName.textContent =
            participant.name;

    }


    /* =====================================================
       PARTICIPANT AVATAR
    ===================================================== */

    if (participantAvatar) {

        const parts =
            participant.name
                .trim()
                .split(/\s+/);

        let initials = "P";

        if (parts.length >= 2) {

            initials =
                parts[0].charAt(0) +
                parts[parts.length - 1].charAt(0);

        }

        else if (parts.length === 1) {

            initials =
                parts[0].substring(0, 2);

        }

        participantAvatar.textContent =
            initials.toUpperCase();


        participantAvatar.addEventListener(
            "click",
            () => {

                window.location.href =
                    "participant-profile.html";

            }
        );

    }


    /* =====================================================
       DATE FORMAT
    ===================================================== */

    function formatDate(value) {

        if (!value) {
            return "Date TBA";
        }

        const date =
            new Date(value);

        if (
            Number.isNaN(
                date.getTime()
            )
        ) {
            return "Date TBA";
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


    /* =====================================================
       REGISTRATION ID
    ===================================================== */

    function generateRegistrationId() {

        return (
            "REG-" +
            Date.now() +
            "-" +
            Math.random()
                .toString(36)
                .substring(2, 8)
                .toUpperCase()
        );

    }


    /* =====================================================
       LOAD PARTICIPANT REGISTRATIONS
    ===================================================== */

    async function loadParticipantRegistrations() {

        if (!participant.id) {

            participantRegistrations = [];

            return;

        }


        try {

            const url =
                `${REGISTRATIONS_API}?participantId=${encodeURIComponent(
                    participant.id
                )}`;


            const response =
                await fetch(
                    url,
                    {
                        method: "GET"
                    }
                );


            const data =
                await response.json();


            console.log(
                "Participant registrations:",
                data
            );


            if (!response.ok) {

                throw new Error(
                    `HTTP ${response.status}`
                );

            }


            if (
                data &&
                Array.isArray(
                    data.registrations
                )
            ) {

                participantRegistrations =
                    data.registrations;

            }

            else {

                participantRegistrations = [];

            }

        }

        catch (error) {

            console.error(
                "Unable to load participant registrations:",
                error
            );

            participantRegistrations = [];

        }

    }


    /* =====================================================
       CHECK WHETHER PARTICIPANT REGISTERED
    ===================================================== */

    function isEventRegistered(eventId) {

        if (!eventId) {
            return false;
        }


        return participantRegistrations.some(
            registration => {

                return (
                    String(
                        registration.eventId || ""
                    ) ===
                    String(eventId)
                );

            }
        );

    }


    /* =====================================================
       GET REGISTRATION
    ===================================================== */

    function getEventRegistration(eventId) {

        return participantRegistrations.find(
            registration => {

                return (
                    String(
                        registration.eventId || ""
                    ) ===
                    String(eventId)
                );

            }
        ) || null;

    }


    /* =====================================================
       LOAD EVENTS
    ===================================================== */

    async function loadEvents() {

        if (!eventsContainer) {
            return;
        }


        eventsContainer.innerHTML = `

            <div class="participant-events-loading">

                <div class="participant-loading-spinner"></div>

                <p>
                    Loading available events...
                </p>

            </div>

        `;


        try {

            /*
               FIRST load registrations from backend.
               This makes Registered status survive refresh.
            */

            await loadParticipantRegistrations();


            const response =
                await fetch(
                    EVENTS_API,
                    {
                        method: "GET"
                    }
                );


            const data =
                await response.json();


            console.log(
                "Events API status:",
                response.status
            );

            console.log(
                "Events received:",
                data
            );


            if (!response.ok) {

                throw new Error(
                    `HTTP ${response.status}`
                );

            }


            if (
                data &&
                Array.isArray(
                    data.events
                )
            ) {

                events =
                    data.events;

            }

            else if (
                Array.isArray(data)
            ) {

                events =
                    data;

            }

            else {

                events = [];

            }


            /* =============================================
               OPEN EVENTS ONLY
            ============================================= */

            events =
                events.filter(
                    event => {

                        if (!event.status) {
                            return true;
                        }

                        return (
                            String(
                                event.status
                            )
                                .trim()
                                .toLowerCase() ===
                            "open"
                        );

                    }
                );


            


            renderEvents(events);

        }


        catch (error) {

            console.error(
                "Participant Events Error:",
                error
            );

            events = [];


            if (countElement) {

                countElement.textContent =
                    "0";

            }


            eventsContainer.innerHTML = `

                <div class="participant-events-error">

                    <div class="participant-error-icon">
                        !
                    </div>

                    <h3>
                        Unable to load events
                    </h3>

                    <p>
                        Please try again later.
                    </p>

                    <button
                        type="button"
                        id="retryEventsButton"
                        class="participant-retry-button"
                    >
                        Try Again
                    </button>

                </div>

            `;


            const retryButton =
                document.getElementById(
                    "retryEventsButton"
                );


            if (retryButton) {

                retryButton.addEventListener(
                    "click",
                    loadEvents
                );

            }

        }

    }


    /* =====================================================
       FILTER EVENTS
    ===================================================== */

    function getFilteredEvents() {

        const search =
            searchInput
                ? searchInput.value
                    .trim()
                    .toLowerCase()
                : "";


        const category =
            categorySelect
                ? categorySelect.value
                    .toLowerCase()
                : "all";


        return events.filter(
            event => {

                const name =
                    String(
                        event.eventName ||
                        event.name ||
                        ""
                    ).toLowerCase();


                const eventCategory =
                    String(
                        event.category ||
                        ""
                    ).toLowerCase();


                const matchesSearch =
                    !search ||
                    name.includes(search) ||
                    eventCategory.includes(search);


                const matchesCategory =
                    category === "all" ||
                    eventCategory === category;


                return (
                    matchesSearch &&
                    matchesCategory
                );

            }
        );

    }


    /* =====================================================
       RENDER EVENTS
    ===================================================== */

    function renderEvents(eventList) {

        if (!eventsContainer) {
            return;
        }


        eventsContainer.innerHTML = "";


        if (countElement) {

            countElement.textContent =
                eventList.length;

        }


        if (eventList.length === 0) {

            if (noEventsMessage) {

                noEventsMessage.hidden =
                    false;

            }

            return;

        }


        if (noEventsMessage) {

            noEventsMessage.hidden =
                true;

        }


        eventList.forEach(
            event => {

                const eventId =
                    event.eventId ||
                    event.id ||
                    "";


                const eventName =
                    event.eventName ||
                    event.name ||
                    "Event";


                const category =
                    event.category ||
                    "Other";


                const date =
                    event.date ||
                    event.startDate ||
                    "";


                const time =
                    event.time ||
                    event.startTime ||
                    "Time TBA";


                const endTime =
                    event.endTime ||
                    "";


                const venue =
                    event.venue ||
                    "Venue TBA";


                const organizer =
                    event.organizer ||
                    "Event Organizer";


                const description =
                    event.description ||
                    "Event details will be available soon.";


                const availableSeats =
                    Number(
                        event.availableSeats
                    );


                const capacity =
                    event.capacity;


                const isFull =
                    Number.isFinite(
                        availableSeats
                    ) &&
                    availableSeats <= 0;


                /*
                   CHECK BACKEND REGISTRATION
                */

                const registered =
                    isEventRegistered(
                        eventId
                    );


                const registration =
                    getEventRegistration(
                        eventId
                    );


                const card =
                    document.createElement(
                        "article"
                    );


                card.className =
                    "participant-event-card";


                /*
                   ADD REGISTERED CLASS
                   This can be styled later in CSS.
                */

                if (registered) {

                    card.classList.add(
                        "registered"
                    );

                }


                card.innerHTML = `

                    <div
                        class="participant-event-card-top"
                    >

                        <div
                            class="participant-event-icon"
                        >
                            <span>EM</span>
                        </div>

                        <span
                            class="participant-event-category"
                        >
                            ${escapeHTML(category)}
                        </span>

                    </div>


                    <div
                        class="participant-event-card-body"
                    >

                        <div
                            class="participant-event-title-area"
                        >

                            <h3>
                                ${escapeHTML(eventName)}
                            </h3>

                            <span
                                class="participant-event-status ${
                                    isFull && !registered
                                        ? "full"
                                        : ""
                                }"
                            >

                                ${
                                    registered
                                        ? "Registered"
                                        : isFull
                                            ? "Fully booked"
                                            : "Open for registration"
                                }

                            </span>

                        </div>


                        <p
                            class="participant-event-description"
                        >
                            ${escapeHTML(description)}
                        </p>


                        <div
                            class="participant-event-info"
                        >

                            <div
                                class="participant-event-info-row"
                            >

                                <span
                                    class="participant-event-info-icon"
                                >
                                    📅
                                </span>

                                <div>

                                    <small>
                                        Date
                                    </small>

                                    <strong>
                                        ${formatDate(date)}
                                    </strong>

                                </div>

                            </div>


                            <div
                                class="participant-event-info-row"
                            >

                                <span
                                    class="participant-event-info-icon"
                                >
                                    ⏰
                                </span>

                                <div>

                                    <small>
                                        Time
                                    </small>

                                    <strong>

                                        ${escapeHTML(time)}

                                        ${
                                            endTime
                                                ? " - " +
                                                  escapeHTML(
                                                      endTime
                                                  )
                                                : ""
                                        }

                                    </strong>

                                </div>

                            </div>


                            <div
                                class="participant-event-info-row"
                            >

                                <span
                                    class="participant-event-info-icon"
                                >
                                    📍
                                </span>

                                <div>

                                    <small>
                                        Venue
                                    </small>

                                    <strong>
                                        ${escapeHTML(venue)}
                                    </strong>

                                </div>

                            </div>


                            <div
                                class="participant-event-info-row"
                            >

                                <span
                                    class="participant-event-info-icon"
                                >
                                    👥
                                </span>

                                <div>

                                    <small>
                                        Organizer
                                    </small>

                                    <strong>
                                        ${escapeHTML(organizer)}
                                    </strong>

                                </div>

                            </div>

                        </div>


                        ${
                            Number.isFinite(
                                availableSeats
                            )
                                ? `

                                    <div
                                        class="participant-event-capacity"
                                    >

                                        <div>

                                            <span>
                                                Seats Available
                                            </span>

                                            <strong
                                                class="event-seat-count"
                                            >
                                                ${availableSeats}
                                            </strong>

                                        </div>

                                        ${
                                            capacity !== undefined
                                                ? `

                                                    <small>
                                                        Capacity:
                                                        ${escapeHTML(
                                                            capacity
                                                        )}
                                                    </small>

                                                  `
                                                : ""
                                        }

                                    </div>

                                  `
                                : ""
                        }

                    </div>


                    <div
                        class="participant-event-card-footer"
                    >

                        <button
                            type="button"
                            class="participant-event-register-btn ${
                                registered
                                    ? "registered"
                                    : ""
                            }"
                            data-event-id="${escapeHTML(
                                eventId
                            )}"
                            ${
                                registered ||
                                isFull
                                    ? "disabled"
                                    : ""
                            }
                        >

                            ${
                                registered
                                    ? "✓ Registered"
                                    : isFull
                                        ? "Fully Booked"
                                        : "Register Now →"
                            }

                        </button>

                    </div>

                `;


                /* =============================================
                   REGISTER BUTTON
                ============================================= */

                const registerButton =
                    card.querySelector(
                        ".participant-event-register-btn"
                    );


                if (
                    registerButton &&
                    !registered &&
                    !isFull
                ) {

                    registerButton.addEventListener(
                        "click",
                        () => {

                            console.log(
                                "Register Now clicked:",
                                event
                            );


                            openRegistrationForm(
                                event
                            );

                        }
                    );

                }


                /*
                   Optional click on registered button
                   does nothing.
                */

                if (
                    registered &&
                    registration
                ) {

                    console.log(
                        "Already registered:",
                        registration
                    );

                }


                eventsContainer.appendChild(
                    card
                );

            }
        );

    }


    /* =====================================================
       OPEN REGISTRATION FORM
    ===================================================== */

    function openRegistrationForm(event) {

        console.log(
            "Opening registration form:",
            event
        );


        selectedEvent =
            event;


        const eventId =
            event.eventId ||
            event.id ||
            "";


        /*
           EXTRA BACKEND CHECK
           Prevent opening registration form if
           participant already registered.
        */

        if (
            isEventRegistered(
                eventId
            )
        ) {

            showMessage(
                "You are already registered for this event.",
                "success"
            );

            return;

        }


        const eventName =
            event.eventName ||
            event.name ||
            "Event";


        const availableSeats =
            Number(
                event.availableSeats
            );


        if (
            Number.isFinite(
                availableSeats
            ) &&
            availableSeats <= 0
        ) {

            showMessage(
                "This event is no longer available.",
                "error"
            );

            return;

        }


        /* =============================================
           AUTOMATIC DETAILS
        ============================================= */

        if (registrationEventName) {

            registrationEventName.value =
                eventName;

        }


        if (registrationParticipantName) {

            registrationParticipantName.value =
                participant.name;

        }


        if (registrationEmail) {

            registrationEmail.value =
                participant.email;

        }


        /* =============================================
           PROFILE DETAILS
        ============================================= */

        if (registrationPhone) {

            registrationPhone.value =
                participant.phone;

        }


        if (registrationCollege) {

            registrationCollege.value =
                participant.college;

        }


        if (registrationDepartment) {

            registrationDepartment.value =
                participant.department;

        }


        if (registrationCollegeId) {

            registrationCollegeId.value =
                participant.collegeId;

        }


        clearRegistrationMessage();


        /* =============================================
           OPEN MODAL
        ============================================= */

        if (registrationModal) {

            registrationModal.hidden =
                false;

            registrationModal.removeAttribute(
                "hidden"
            );

            document.body.classList.add(
                "modal-open"
            );

        }

    }


    /* =====================================================
       CLOSE REGISTRATION FORM
    ===================================================== */

    function closeRegistrationForm() {

        selectedEvent =
            null;


        if (registrationModal) {

            registrationModal.hidden =
                true;

        }


        document.body.classList.remove(
            "modal-open"
        );


        clearRegistrationMessage();

    }


    /* =====================================================
       SUBMIT REGISTRATION
    ===================================================== */

    async function submitRegistration(
        formEvent
    ) {

        formEvent.preventDefault();


        console.log(
            "Confirm Registration clicked"
        );


        if (!selectedEvent) {

            showRegistrationMessage(
                "Please select an event first.",
                "error"
            );

            return;

        }


        /* =============================================
           VALIDATION
        ============================================= */

        const phone =
            registrationPhone
                ? registrationPhone.value.trim()
                : "";


        const college =
            registrationCollege
                ? registrationCollege.value.trim()
                : "";


        const department =
            registrationDepartment
                ? registrationDepartment.value.trim()
                : "";


        const collegeId =
            registrationCollegeId
                ? registrationCollegeId.value.trim()
                : "";


        if (!phone) {

            showRegistrationMessage(
                "Please enter your phone number.",
                "error"
            );

            return;

        }


        if (!college) {

            showRegistrationMessage(
                "Please enter your college name.",
                "error"
            );

            return;

        }


        if (!department) {

            showRegistrationMessage(
                "Please enter your department.",
                "error"
            );

            return;

        }


        if (!collegeId) {

            showRegistrationMessage(
                "Please enter your college ID.",
                "error"
            );

            return;

        }


        const eventId =
            selectedEvent.eventId ||
            selectedEvent.id ||
            "";


        const eventName =
            selectedEvent.eventName ||
            selectedEvent.name ||
            "Event";


        if (!eventId) {

            showRegistrationMessage(
                "Event ID is missing. Please contact the administrator.",
                "error"
            );

            return;

        }


        if (!participant.id) {

            showRegistrationMessage(
                "Participant information is missing. Please login again.",
                "error"
            );

            return;

        }


        if (!participant.email) {

            showRegistrationMessage(
                "Participant email is missing. Please login again.",
                "error"
            );

            return;

        }


        /*
           FINAL FRONTEND DUPLICATE CHECK
        */

        if (
            isEventRegistered(
                eventId
            )
        ) {

            showRegistrationMessage(
                "You are already registered for this event.",
                "error"
            );

            return;

        }


        /* =============================================
           REGISTRATION DATA
        ============================================= */

        const registrationData = {

            registrationId:
                generateRegistrationId(),

            participantId:
                participant.id,

            eventId:
                eventId,

            participantName:
                participant.name,

            email:
                participant.email,

            phone:
                phone,

            college:
                college,

            department:
                department,

            collegeId:
                collegeId,

            eventName:
                eventName

        };


        console.log(
            "Registration request:",
            registrationData
        );


        if (confirmRegistration) {

            confirmRegistration.disabled =
                true;

            confirmRegistration.textContent =
                "Registering...";

        }


        clearRegistrationMessage();


        try {

            const response =
                await fetch(
                    REGISTRATIONS_API,
                    {

                        method: "POST",

                        headers: {

                            "Content-Type":
                                "application/json"

                        },

                        body:
                            JSON.stringify(
                                registrationData
                            )

                    }
                );


            let data = {};


            try {

                data =
                    await response.json();

            }

            catch {

                data = {};

            }


            console.log(
                "Registration API:",
                response.status,
                data
            );


            /* =============================================
               SUCCESS
            ============================================= */

            if (
                response.ok
            ) {

                showRegistrationMessage(
                    "Registration successful!",
                    "success"
                );


                if (confirmRegistration) {

                    confirmRegistration.textContent =
                        "✓ Registered";

                }


                /*
                   IMPORTANT:
                   Add the newly created registration
                   to temporary page state.

                   Actual source remains DynamoDB.
                */

                const savedRegistration =
                    data.registration ||
                    registrationData;


                participantRegistrations.push(
                    savedRegistration
                );


                /*
                   UPDATE EVENT SEAT COUNT
                */

                const returnedSeats =
                    Number(
                        data.availableSeats
                    );


                const eventIndex =
                    events.findIndex(
                        event => {

                            return (
                                String(
                                    event.eventId ||
                                    event.id ||
                                    ""
                                ) ===
                                String(
                                    eventId
                                )
                            );

                        }
                    );


                if (
                    eventIndex !== -1 &&
                    Number.isFinite(
                        returnedSeats
                    )
                ) {

                    events[
                        eventIndex
                    ].availableSeats =
                        returnedSeats;

                }


                /*
                   Close modal and redraw page.
                   This changes Register Now → Registered.
                */

                setTimeout(
                    () => {

                        closeRegistrationForm();

                        renderEvents(
                            getFilteredEvents()
                        );

                    },
                    1000
                );


                return;

            }


            /* =============================================
               ALREADY REGISTERED
            ============================================= */

            if (
                response.status === 409
            ) {

                showRegistrationMessage(
                    data.message ||
                    "You are already registered for this event.",
                    "error"
                );


                /*
                   Refresh backend registration data
                   so button becomes Registered.
                */

                await loadParticipantRegistrations();


                setTimeout(
                    () => {

                        closeRegistrationForm();

                        renderEvents(
                            getFilteredEvents()
                        );

                    },
                    1000
                );


                return;

            }


            /* =============================================
               BAD REQUEST
            ============================================= */

            if (
                response.status === 400
            ) {

                showRegistrationMessage(
                    data.message ||
                    "Invalid registration details.",
                    "error"
                );

                return;

            }


            /* =============================================
               NOT FOUND
            ============================================= */

            if (
                response.status === 404
            ) {

                showRegistrationMessage(
                    "Registration API route was not found. Please check API Gateway.",
                    "error"
                );

                console.error(
                    "Registration API 404:",
                    REGISTRATIONS_API
                );

                return;

            }


            /* =============================================
               UNAUTHORIZED
            ============================================= */

            if (
                response.status === 401 ||
                response.status === 403
            ) {

                showRegistrationMessage(
                    "Your login session has expired. Please login again.",
                    "error"
                );

                return;

            }


            /* =============================================
               OTHER ERROR
            ============================================= */

            showRegistrationMessage(
                data.message ||
                "Registration failed. Please try again.",
                "error"
            );

        }


        catch (error) {

            console.error(
                "Registration error:",
                error
            );


            showRegistrationMessage(
                "Unable to connect to the server.",
                "error"
            );

        }


        finally {

            if (
                confirmRegistration &&
                confirmRegistration.textContent !==
                    "✓ Registered"
            ) {

                confirmRegistration.disabled =
                    false;

                confirmRegistration.textContent =
                    "Confirm Registration";

            }

        }

    }


    /* =====================================================
       REGISTRATION MESSAGE
    ===================================================== */

    function showRegistrationMessage(
        text,
        type
    ) {

        if (!registrationMessage) {
            return;
        }


        registrationMessage.hidden =
            false;


        registrationMessage.className =
            `participant-registration-message ${type}`;


        registrationMessage.textContent =
            text;

    }


    function clearRegistrationMessage() {

        if (!registrationMessage) {
            return;
        }


        registrationMessage.hidden =
            true;


        registrationMessage.textContent =
            "";


        registrationMessage.className =
            "participant-registration-message";

    }


    /* =====================================================
       GENERAL MESSAGE
    ===================================================== */

    function showMessage(
        text,
        type
    ) {

        const oldMessage =
            document.querySelector(
                ".participant-page-message"
            );


        if (oldMessage) {
            oldMessage.remove();
        }


        const message =
            document.createElement(
                "div"
            );


        message.className =
            `participant-page-message ${type}`;


        message.textContent =
            text;


        document.body.appendChild(
            message
        );


        setTimeout(
            () => {

                message.remove();

            },
            3000
        );

    }


    /* =====================================================
       CLOSE BUTTON
    ===================================================== */

    if (closeRegistrationModal) {

        closeRegistrationModal.addEventListener(
            "click",
            closeRegistrationForm
        );

    }


    /* =====================================================
       CANCEL BUTTON
    ===================================================== */

    if (cancelRegistration) {

        cancelRegistration.addEventListener(
            "click",
            closeRegistrationForm
        );

    }


    /* =====================================================
       OVERLAY
    ===================================================== */

    if (registrationOverlay) {

        registrationOverlay.addEventListener(
            "click",
            closeRegistrationForm
        );

    }


    /* =====================================================
       FORM SUBMIT
    ===================================================== */

    if (registrationForm) {

        registrationForm.addEventListener(
            "submit",
            submitRegistration
        );

    }


    /* =====================================================
       ESCAPE KEY
    ===================================================== */

    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Escape" &&
                registrationModal &&
                !registrationModal.hidden
            ) {

                closeRegistrationForm();

            }

        }
    );


    /* =====================================================
       SEARCH
    ===================================================== */

    if (searchInput) {

        searchInput.addEventListener(
            "input",
            () => {

                renderEvents(
                    getFilteredEvents()
                );

            }
        );

    }


    /* =====================================================
       CATEGORY FILTER
    ===================================================== */

    if (categorySelect) {

        categorySelect.addEventListener(
            "change",
            () => {

                renderEvents(
                    getFilteredEvents()
                );

            }
        );

    }
    

/* =====================================================
   LOGOUT FUNCTION
===================================================== */

function logoutParticipant() {

    const message =
        document.createElement("div");

    message.textContent =
        "Logging out...";

    message.style.position =
        "fixed";

    message.style.top =
        "24px";

    message.style.right =
        "24px";

    message.style.zIndex =
        "99999";

    message.style.padding =
        "14px 22px";

    message.style.background =
        "#172033";

    message.style.color =
        "#ffffff";

    message.style.borderRadius =
        "10px";

    message.style.fontSize =
        "14px";

    message.style.fontWeight =
        "600";

    message.style.boxShadow =
        "0 8px 25px rgba(0,0,0,0.18)";

    document.body.appendChild(
        message
    );


    /* Disable logout button */
    const logoutButtons =
        document.querySelectorAll(
            "#participantLogoutButton"
        );

    logoutButtons.forEach(button => {

        button.disabled =
            true;

        button.style.opacity =
            "0.7";

        button.style.cursor =
            "not-allowed";

    });


    /* Clear participant session */
    sessionStorage.clear();


    /* Redirect after message */
    setTimeout(() => {

        window.location.replace(
            "participant-login.html"
        );

    }, 700);

}


/* =====================================================
   LOGOUT
===================================================== */

if (logoutButton) {

    logoutButton.addEventListener(
        "click",
        logoutParticipant
    );

}

    /* =====================================================
       SAFE HTML
    ===================================================== */

    function escapeHTML(value) {

        return String(
            value ?? ""
        )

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


    /* =====================================================
       START
    ===================================================== */

    loadEvents();

});