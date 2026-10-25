"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       PARTICIPANT SESSION
    ===================================================== */

    const participantAuthenticated =
        sessionStorage.getItem("participantAuthenticated");

    if (participantAuthenticated !== "true") {

        window.location.replace(
            "participant-login.html"
        );

        return;
    }


    const participant = {

        id:
            sessionStorage.getItem("participantId") || "",

        name:
            sessionStorage.getItem("participantName") ||
            "Participant",

        email:
            sessionStorage.getItem("participantEmail") || ""

    };


    /* =====================================================
       BACKEND API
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

    }


    /* =====================================================
       EVENTS DATA
    ===================================================== */

    let events = [];


    /* =====================================================
       DATE FORMAT
    ===================================================== */

    function formatDate(dateValue) {

        if (!dateValue) {

            return "Date TBA";

        }


        const date =
            new Date(dateValue);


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
       GET COGNITO TOKEN
    ===================================================== */

    function getAccessToken() {

        /*
         * Your participant login should store the
         * Cognito access token in sessionStorage.
         *
         * We check a few possible keys so that the
         * frontend is flexible.
         */

        return (
            sessionStorage.getItem("participantAccessToken") ||
            sessionStorage.getItem("cognitoAccessToken") ||
            sessionStorage.getItem("accessToken") ||
            sessionStorage.getItem("idToken") ||
            sessionStorage.getItem("cognitoIdToken") ||
            ""
        );

    }


    /* =====================================================
       GENERATE REGISTRATION ID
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
       SHOW MESSAGE
    ===================================================== */

    function showMessage(
        message,
        type = "success"
    ) {

        let messageBox =
            document.getElementById(
                "participantEventMessage"
            );


        if (!messageBox) {

            messageBox =
                document.createElement("div");

            messageBox.id =
                "participantEventMessage";

            messageBox.style.position =
                "fixed";

            messageBox.style.top =
                "90px";

            messageBox.style.right =
                "30px";

            messageBox.style.zIndex =
                "9999";

            messageBox.style.padding =
                "14px 20px";

            messageBox.style.borderRadius =
                "10px";

            messageBox.style.fontSize =
                "14px";

            messageBox.style.fontWeight =
                "600";

            messageBox.style.boxShadow =
                "0 8px 25px rgba(0,0,0,0.12)";

            document.body.appendChild(
                messageBox
            );

        }


        messageBox.textContent =
            message;


        if (type === "success") {

            messageBox.style.background =
                "#dcfce7";

            messageBox.style.color =
                "#166534";

            messageBox.style.border =
                "1px solid #86efac";

        }

        else {

            messageBox.style.background =
                "#fee2e2";

            messageBox.style.color =
                "#991b1b";

            messageBox.style.border =
                "1px solid #fca5a5";

        }


        messageBox.style.display =
            "block";


        clearTimeout(
            messageBox._timer
        );


        messageBox._timer =
            setTimeout(() => {

                messageBox.style.display =
                    "none";

            }, 3500);

    }


    /* =====================================================
       LOAD EVENTS FROM AWS BACKEND
    ===================================================== */

    async function loadEvents() {

        if (!eventsContainer) {

            return;

        }


        eventsContainer.innerHTML = `

            <div class="participant-loading-state">

                Loading events...

            </div>

        `;


        try {

            const response =
                await fetch(
                    EVENTS_API,
                    {
                        method: "GET",

                        headers: {
                            "Content-Type":
                                "application/json"
                        }
                    }
                );


            if (!response.ok) {

                const errorText =
                    await response.text();

                console.error(
                    "Events API error:",
                    response.status,
                    errorText
                );

                throw new Error(
                    `Unable to load events (${response.status})`
                );

            }


            const data =
                await response.json();


            console.log(
                "Events received from backend:",
                data
            );


            if (Array.isArray(data.events)) {

                events =
                    data.events;

            }

            else if (Array.isArray(data)) {

                events =
                    data;

            }

            else {

                events = [];

            }


            /* =================================================
               ONLY OPEN EVENTS
            ================================================= */

            events =
                events.filter(event => {

                    if (!event.status) {

                        return true;

                    }


                    return (
                        String(event.status)
                            .trim()
                            .toLowerCase() ===
                        "open"
                    );

                });


            /* =================================================
               ONLY UPCOMING EVENTS
            ================================================= */

            const today =
                new Date();


            today.setHours(
                0,
                0,
                0,
                0
            );


            events =
                events.filter(event => {

                    const dateValue =
                        event.date ||
                        event.startDate;


                    if (!dateValue) {

                        return true;

                    }


                    const eventDate =
                        new Date(
                            dateValue
                        );


                    if (
                        Number.isNaN(
                            eventDate.getTime()
                        )
                    ) {

                        return true;

                    }


                    eventDate.setHours(
                        0,
                        0,
                        0,
                        0
                    );


                    return (
                        eventDate >= today
                    );

                });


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


            if (noEventsMessage) {

                noEventsMessage.hidden =
                    true;

            }


            eventsContainer.innerHTML = `

                <div class="participant-empty-state">

                    <div class="participant-empty-icon">
                        !
                    </div>

                    <h3>
                        Events unavailable
                    </h3>

                    <p>
                        We couldn't load the events right now.
                        Please try again later.
                    </p>

                </div>

            `;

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


        return events.filter(event => {

            const eventName =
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
                eventName.includes(search) ||
                eventCategory.includes(search);


            const matchesCategory =
                category === "all" ||
                eventCategory === category;


            return (
                matchesSearch &&
                matchesCategory
            );

        });

    }


    /* =====================================================
       REGISTER FOR EVENT
    ===================================================== */

    async function registerForEvent(
        event,
        button
    ) {

        /* -----------------------------------------------
           EVENT ID
        ----------------------------------------------- */

        const eventId =
            event.eventId ||
            event.id ||
            "";


        if (!eventId) {

            showMessage(
                "Event ID is missing.",
                "error"
            );

            return;

        }


        /* -----------------------------------------------
           PARTICIPANT ID
        ----------------------------------------------- */

        if (!participant.id) {

            showMessage(
                "Participant information is missing. Please login again.",
                "error"
            );

            return;

        }


        /* -----------------------------------------------
           EMAIL
        ----------------------------------------------- */

        if (!participant.email) {

            showMessage(
                "Participant email is missing. Please login again.",
                "error"
            );

            return;

        }


        /* -----------------------------------------------
           TOKEN
        ----------------------------------------------- */

        const token =
            getAccessToken();


        if (!token) {

            showMessage(
                "Login session expired. Please login again.",
                "error"
            );

            setTimeout(() => {

                window.location.replace(
                    "participant-login.html"
                );

            }, 1500);

            return;

        }


        /* -----------------------------------------------
           DISABLE BUTTON
        ----------------------------------------------- */

        const originalText =
            button.textContent;


        button.disabled =
            true;


        button.textContent =
            "Registering...";


        try {

            /* -------------------------------------------
               CREATE REGISTRATION ID
            ------------------------------------------- */

            const registrationId =
                generateRegistrationId();


            /* -------------------------------------------
               REQUEST BODY
            ------------------------------------------- */

            const requestBody = {

                registrationId:
                    registrationId,

                participantId:
                    participant.id,

                eventId:
                    eventId,

                participantName:
                    participant.name,

                email:
                    participant.email,

                eventName:
                    event.eventName ||
                    event.name ||
                    "Event"

            };


            console.log(
                "Registration request:",
                requestBody
            );


            /* -------------------------------------------
               POST TO BACKEND
            ------------------------------------------- */

            const response =
                await fetch(
                    REGISTRATIONS_API,
                    {
                        method: "POST",

                        headers: {

                            "Content-Type":
                                "application/json",

                            "Authorization":
                                `Bearer ${token}`

                        },

                        body:
                            JSON.stringify(
                                requestBody
                            )

                    }
                );


            /* -------------------------------------------
               READ RESPONSE
            ------------------------------------------- */

            const data =
                await response.json();


            console.log(
                "Registration response:",
                data
            );


            /* -------------------------------------------
               SUCCESS
            ------------------------------------------- */

            if (response.ok) {

                const updatedSeats =
                    data.availableSeats;


                /*
                 * Update current event locally.
                 */

                event.availableSeats =
                    updatedSeats;


                /*
                 * Update button.
                 */

                button.textContent =
                    "Registered";


                button.disabled =
                    true;


                button.style.background =
                    "#16a34a";


                /*
                 * Update seat text in card.
                 */

                const card =
                    button.closest(
                        ".participant-event-card"
                    );


                if (card) {

                    const seatElement =
                        card.querySelector(
                            ".participant-event-seats"
                        );


                    if (seatElement) {

                        if (
                            Number(updatedSeats) > 0
                        ) {

                            seatElement.textContent =
                                `${updatedSeats} seats available`;

                        }

                        else {

                            seatElement.textContent =
                                "Fully booked";

                        }

                    }

                }


                /*
                 * Success message.
                 */

                showMessage(
                    "Registration successful!",
                    "success"
                );


                /*
                 * If no seats remain,
                 * disable button.
                 */

                if (
                    Number(updatedSeats) <= 0
                ) {

                    button.textContent =
                        "Fully Booked";

                }

            }


            /* -------------------------------------------
               DUPLICATE
            ------------------------------------------- */

            else if (
                response.status === 409
            ) {

                button.textContent =
                    "Already Registered";


                button.disabled =
                    true;


                button.style.background =
                    "#64748b";


                showMessage(
                    data.message ||
                    "You are already registered for this event.",
                    "error"
                );

            }


            /* -------------------------------------------
               NO SEATS
            ------------------------------------------- */

            else if (
                response.status === 400
            ) {

                showMessage(
                    data.message ||
                    "No seats are available.",
                    "error"
                );


                /*
                 * Refresh events so latest
                 * available seats are shown.
                 */

                await loadEvents();

            }


            /* -------------------------------------------
               UNAUTHORIZED
            ------------------------------------------- */

            else if (
                response.status === 401 ||
                response.status === 403
            ) {

                showMessage(
                    "Your login session has expired. Please login again.",
                    "error"
                );


                setTimeout(() => {

                    sessionStorage.clear();

                    window.location.replace(
                        "participant-login.html"
                    );

                }, 1500);

            }


            /* -------------------------------------------
               OTHER ERROR
            ------------------------------------------- */

            else {

                showMessage(
                    data.message ||
                    "Registration failed. Please try again.",
                    "error"
                );

            }

        }


        catch (error) {

            console.error(
                "Registration error:",
                error
            );


            showMessage(
                "Unable to connect to registration service.",
                "error"
            );

        }


        finally {

            /*
             * Only restore button text if it
             * was not successfully registered.
             */

            if (
                !button.disabled
            ) {

                button.textContent =
                    originalText;

            }

        }

    }


    /* =====================================================
       RENDER EVENTS
    ===================================================== */

    function renderEvents(eventList) {

        if (!eventsContainer) {

            return;

        }


        eventsContainer.innerHTML =
            "";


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


        eventList.forEach(event => {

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
                event.availableSeats;


            const card =
                document.createElement(
                    "article"
                );


            card.className =
                "participant-event-card";


            card.innerHTML = `

                <div
                    class="participant-event-card-header"
                >

                    <div
                        class="participant-event-icon"
                    >
                        E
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

                    <h3>
                        ${escapeHTML(eventName)}
                    </h3>


                    <p>
                        ${escapeHTML(description)}
                    </p>


                    <div
                        class="participant-event-details"
                    >

                        <div>

                            <span>
                                📅
                            </span>

                            <span>
                                ${formatDate(date)}
                            </span>

                        </div>


                        <div>

                            <span>
                                ⏰
                            </span>

                            <span>
                                ${escapeHTML(time)}
                            </span>

                        </div>


                        <div>

                            <span>
                                📍
                            </span>

                            <span>
                                ${escapeHTML(venue)}
                            </span>

                        </div>


                        <div>

                            <span>
                                👤
                            </span>

                            <span>
                                ${escapeHTML(organizer)}
                            </span>

                        </div>

                    </div>


                    ${
                        availableSeats !== undefined
                            ? `

                                <div
                                    class="participant-event-seats"
                                >

                                    ${
                                        Number(availableSeats) > 0
                                            ? `${escapeHTML(availableSeats)} seats available`
                                            : "Fully booked"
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
                        class="participant-event-register-btn"
                        data-event-id="${escapeHTML(eventId)}"
                    >

                        ${
                            Number(availableSeats) <= 0
                                ? "Fully Booked"
                                : "Register Now"
                        }

                    </button>

                </div>

            `;


            /* =================================================
               REGISTER BUTTON
            ================================================= */

            const registerButton =
                card.querySelector(
                    ".participant-event-register-btn"
                );


            if (registerButton) {

                /*
                 * Already full
                 */

                if (
                    availableSeats !== undefined &&
                    Number(availableSeats) <= 0
                ) {

                    registerButton.disabled =
                        true;

                    registerButton.style.background =
                        "#94a3b8";

                }


                registerButton.addEventListener(
                    "click",
                    () => {

                        registerForEvent(
                            event,
                            registerButton
                        );

                    }
                );

            }


            eventsContainer.appendChild(
                card
            );

        });

    }


    /* =====================================================
       SAFE HTML
    ===================================================== */

    function escapeHTML(value) {

        return String(value ?? "")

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
       CATEGORY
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
       LOGOUT
    ===================================================== */

    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            () => {

                sessionStorage.clear();

                window.location.replace(
                    "participant-login.html"
                );

            }
        );

    }


    /* =====================================================
       LOAD EVENTS
    ===================================================== */

    loadEvents();

});