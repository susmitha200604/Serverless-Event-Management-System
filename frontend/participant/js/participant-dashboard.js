"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       API CONFIGURATION
    ====================================================== */

    const API_BASE_URL =
        "https://cy932e2zm3.execute-api.ap-south-1.amazonaws.com";


    /* =====================================================
       SESSION CHECK
    ====================================================== */

    const authenticated =
        sessionStorage.getItem("participantAuthenticated");

    if (authenticated !== "true") {

        window.location.replace(
            "participant-login.html"
        );

        return;
    }


    /* =====================================================
       SESSION DATA
    ====================================================== */

    const participantId =
        sessionStorage.getItem("participantId") || "";

    const participantName =
        sessionStorage.getItem("participantName") ||
        "Participant";

    const participantEmail =
        sessionStorage.getItem("participantEmail") ||
        "";

    /*
     * Cognito access token saved during participant login.
     * Protected participant APIs require this token.
     */
    const accessToken =
        sessionStorage.getItem("participantAccessToken") ||
        "";


    /* =====================================================
       ELEMENTS
    ====================================================== */

    const topName =
        document.getElementById(
            "participantTopName"
        );

    const welcomeName =
        document.getElementById(
            "participantName"
        );

    const topAvatar =
        document.getElementById(
            "participantTopAvatar"
        );

    const dropdownAvatar =
        document.getElementById(
            "participantDropdownAvatar"
        );

    const dropdownName =
        document.getElementById(
            "participantDropdownName"
        );

    const dropdownEmail =
        document.getElementById(
            "participantDropdownEmail"
        );

    const dropdownId =
        document.getElementById(
            "participantDropdownId"
        );

    const dropdownCollege =
        document.getElementById(
            "participantDropdownCollege"
        );

    const dropdownDepartment =
        document.getElementById(
            "participantDropdownDepartment"
        );

    const profileAvatar =
        document.getElementById(
            "participantProfileAvatar"
        );

    const profileName =
        document.getElementById(
            "participantProfileName"
        );

    const profileEmail =
        document.getElementById(
            "participantEmail"
        );

    const profileId =
        document.getElementById(
            "participantId"
        );

    const upcomingCount =
        document.getElementById(
            "upcomingEventsCount"
        );

    const registrationCount =
        document.getElementById(
            "registrationCount"
        );

    const notificationCount =
        document.getElementById(
            "notificationCount"
        );

    const eventsContainer =
        document.getElementById(
            "participantUpcomingEvents"
        );

    const profileButton =
        document.getElementById(
            "profileButton"
        );

    const profileMenuButton =
        document.getElementById(
            "participantProfileMenuButton"
        );

    const profileDropdown =
        document.getElementById(
            "participantProfileDropdown"
        );

    const logoutButton =
        document.getElementById(
            "participantLogoutButton"
        );


    /* =====================================================
       INITIALS
    ====================================================== */

    function getInitials(name) {

        const cleanName =
            String(name || "").trim();

        if (!cleanName) {
            return "P";
        }

        const parts =
            cleanName.split(/\s+/);

        if (parts.length === 1) {

            return parts[0]
                .substring(0, 2)
                .toUpperCase();
        }

        return (
            parts[0].charAt(0) +
            parts[parts.length - 1].charAt(0)
        ).toUpperCase();

    }


    const initials =
        getInitials(participantName);


    /* =====================================================
       INITIAL SESSION DETAILS
    ====================================================== */

    if (topName) {
        topName.textContent =
            participantName;
    }

    if (welcomeName) {
        welcomeName.textContent =
            participantName;
    }

    if (topAvatar) {
        topAvatar.textContent =
            initials;
    }

    if (dropdownAvatar) {
        dropdownAvatar.textContent =
            initials;
    }

    if (profileAvatar) {
        profileAvatar.textContent =
            initials;
    }

    if (dropdownName) {
        dropdownName.textContent =
            participantName;
    }

    if (dropdownEmail) {
        dropdownEmail.textContent =
            participantEmail || "—";
    }

    if (dropdownId) {
        dropdownId.textContent =
            participantId || "—";
    }

    if (profileName) {
        profileName.textContent =
            participantName;
    }

    if (profileEmail) {
        profileEmail.textContent =
            participantEmail || "—";
    }

    if (profileId) {
        profileId.textContent =
            participantId || "—";
    }


    /* =====================================================
       AUTH HEADERS
       
       Used ONLY for protected participant APIs:
       - /participant/profile
       - /participant/registrations
       - /participant/notifications
    ====================================================== */

    function getHeaders() {

        const headers = {
            "Content-Type": "application/json"
        };

        if (accessToken) {

            headers["Authorization"] =
                `Bearer ${accessToken}`;

        }

        return headers;

    }


    /* =====================================================
       GENERIC JSON FETCH
       
       IMPORTANT:
       This function sends the Cognito token.
       
       DO NOT use this function for public /events
       because /events is intentionally handled separately.
    ====================================================== */

    async function fetchJSON(url) {

        const response =
            await fetch(
                url,
                {
                    method: "GET",
                    headers: getHeaders()
                }
            );


        let data = {};

        try {

            data =
                await response.json();

        } catch {

            data = {};

        }


        if (!response.ok) {

            console.error(
                "API error:",
                url,
                response.status,
                data
            );

            throw new Error(
                data.message ||
                data.error ||
                `HTTP ${response.status}`
            );

        }


        /* =================================================
           HANDLE API GATEWAY / LAMBDA BODY
        ================================================= */

        if (
            data &&
            typeof data.body === "string"
        ) {

            try {

                data =
                    JSON.parse(data.body);

            } catch {

                // Keep original response

            }

        }

        else if (
            data &&
            data.body &&
            typeof data.body === "object"
        ) {

            data =
                data.body;

        }


        return data;

    }


    /* =====================================================
       GET ARRAY FROM API RESPONSE
    ====================================================== */

    function extractArray(
        data,
        propertyNames = []
    ) {

        if (Array.isArray(data)) {

            return data;

        }


        for (
            const property
            of propertyNames
        ) {

            if (
                data &&
                Array.isArray(
                    data[property]
                )
            ) {

                return data[property];

            }

        }


        if (
            data &&
            Array.isArray(data.Items)
        ) {

            return data.Items;

        }


        return [];

    }


    /* =====================================================
       LOAD EVENTS
       
       /events is PUBLIC
       NO Authorization header
    ====================================================== */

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

            /* =================================================
               PUBLIC EVENTS API
               No Cognito Authorization header
            ================================================= */

            const response =
                await fetch(
                    `${API_BASE_URL}/events`,
                    {
                        method: "GET"
                    }
                );


            let data = {};

            try {

                data =
                    await response.json();

            } catch {

                data = {};

            }


            console.log(
                "GET /events:",
                response.status,
                data
            );


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    data.error ||
                    `HTTP ${response.status}`
                );

            }


            /* =================================================
               HANDLE API GATEWAY / LAMBDA RESPONSE
            ================================================= */

            if (
                data &&
                typeof data.body === "string"
            ) {

                try {

                    data =
                        JSON.parse(data.body);

                } catch {

                    // Keep original data

                }

            }

            else if (
                data &&
                data.body &&
                typeof data.body === "object"
            ) {

                data =
                    data.body;

            }


            /* =================================================
               EXTRACT EVENTS
            ================================================= */

            let events =
                extractArray(
                    data,
                    [
                        "events",
                        "Items"
                    ]
                );


            console.log(
                "All events from API:",
                events
            );


            /* =================================================
               FILTER OPEN + UPCOMING EVENTS
            ================================================= */

events = events.filter(event => {
    const status = String(
        event.status || "open"
    ).trim().toLowerCase();

    // Show all open events, even if their dates are in the past
    return status === "open";
});

console.log(
    "Open events for participants:",
    events
);


            /* =================================================
               ALL EVENTS COUNT
            ================================================= */

            if (upcomingCount) {

                upcomingCount.textContent =
                    events.length;

            }


            /* =================================================
               CLEAR OLD EVENTS
            ================================================= */

            eventsContainer.innerHTML =
                "";


            /* =================================================
               NO EVENTS
            ================================================= */

            if (events.length === 0) {

                eventsContainer.innerHTML = `

                    <div class="participant-empty-state">

                        <div class="participant-empty-icon">
                            E
                        </div>

                        <h3>
                            No available events
                        </h3>

                        <p>
                            There are currently no open events available.
                        </p>

                        <a
                            href="participant-events.html"
                            class="participant-secondary-action"
                        >
                            Browse Events
                        </a>

                    </div>

                `;

                return;

            }


            /* =================================================
               CREATE PROFESSIONAL EVENT CARDS
            ================================================= */

            events
                .slice(0, 4)
                .forEach(event => {

                    const item =
                        document.createElement(
                            "div"
                        );


                    item.className =
                        "participant-upcoming-event-item";


                    /* -----------------------------------------
                       EVENT DATA
                    ----------------------------------------- */

                    const eventName =
                        event.eventName ||
                        event.name ||
                        "Untitled Event";


                    const category =
                        event.category ||
                        "General";


                    const eventDate =
                        formatDate(
                            event.date
                        );


                    const location =
                        event.location ||
                        event.venue ||
                        "";


                    const capacity =
                        event.capacity ||
                        event.availableSeats ||
                        "";


                    /* -----------------------------------------
                       DATE DETAILS
                    ----------------------------------------- */

                    let dateDay =
                        "--";

                    let dateMonth =
                        "---";


                    if (event.date) {

                        const date =
                            new Date(
                                event.date
                            );


                        if (
                            !Number.isNaN(
                                date.getTime()
                            )
                        ) {

                            dateDay =
                                date
                                    .getDate()
                                    .toString()
                                    .padStart(
                                        2,
                                        "0"
                                    );


                            dateMonth =
                                date
                                    .toLocaleDateString(
                                        "en-IN",
                                        {
                                            month:
                                                "short"
                                        }
                                    )
                                    .toUpperCase();

                        }

                    }


                    /* -----------------------------------------
                       EVENT CARD
                    ----------------------------------------- */

                    item.innerHTML = `

                        <div
                            style="
                                display:flex;
                                align-items:center;
                                gap:18px;
                                width:100%;
                            "
                        >

                            <!-- DATE BOX -->

                            <div
                                style="
                                    width:62px;
                                    min-width:62px;
                                    height:66px;
                                    border-radius:14px;
                                    background:#eff6ff;
                                    border:1px solid #dbeafe;
                                    display:flex;
                                    flex-direction:column;
                                    align-items:center;
                                    justify-content:center;
                                "
                            >

                                <strong
                                    style="
                                        font-size:20px;
                                        line-height:1;
                                        color:#2563eb;
                                        font-weight:700;
                                    "
                                >
                                    ${escapeHTML(
                                        dateDay
                                    )}
                                </strong>


                                <span
                                    style="
                                        margin-top:5px;
                                        font-size:11px;
                                        color:#64748b;
                                        font-weight:700;
                                        letter-spacing:.5px;
                                    "
                                >
                                    ${escapeHTML(
                                        dateMonth
                                    )}
                                </span>

                            </div>


                            <!-- EVENT INFORMATION -->

                            <div
                                style="
                                    flex:1;
                                    min-width:0;
                                "
                            >

                                <strong
                                    style="
                                        display:block;
                                        font-size:15px;
                                        color:#172033;
                                        font-weight:700;
                                        margin-bottom:7px;
                                    "
                                >
                                    ${escapeHTML(
                                        eventName
                                    )}
                                </strong>


                                <div
                                    style="
                                        display:flex;
                                        align-items:center;
                                        flex-wrap:wrap;
                                        gap:8px;
                                    "
                                >

                                    <span
                                        style="
                                            display:inline-flex;
                                            align-items:center;
                                            padding:4px 9px;
                                            border-radius:999px;
                                            background:#f1f5f9;
                                            color:#475569;
                                            font-size:10px;
                                            font-weight:700;
                                            text-transform:uppercase;
                                            letter-spacing:.5px;
                                        "
                                    >
                                        ${escapeHTML(
                                            category
                                        )}
                                    </span>


                                    ${
                                        location
                                            ? `
                                                <span
                                                    style="
                                                        font-size:12px;
                                                        color:#64748b;
                                                    "
                                                >
                                                    ${escapeHTML(
                                                        location
                                                    )}
                                                </span>
                                              `
                                            : ""
                                    }

                                </div>


                                ${
                                    capacity
                                        ? `
                                            <div
                                                style="
                                                    margin-top:6px;
                                                    font-size:12px;
                                                    color:#64748b;
                                                "
                                            >
                                                ${escapeHTML(
                                                    String(
                                                        capacity
                                                    )
                                                )}

                                                ${
                                                    event.availableSeats
                                                        ? " seats available"
                                                        : " capacity"
                                                }
                                            </div>
                                          `
                                        : ""
                                }

                            </div>


                            <!-- RIGHT SIDE -->

                            <div
                                style="
                                    display:flex;
                                    flex-direction:column;
                                    align-items:flex-end;
                                    gap:8px;
                                    min-width:95px;
                                "
                            >

                                <span
                                    style="
                                        font-size:12px;
                                        color:#475569;
                                        font-weight:600;
                                        white-space:nowrap;
                                    "
                                >
                                    ${escapeHTML(
                                        eventDate
                                    )}
                                </span>


                                <a
                                    href="participant-events.html"
                                    style="
                                        text-decoration:none;
                                        color:#2563eb;
                                        font-size:12px;
                                        font-weight:700;
                                        white-space:nowrap;
                                    "
                                >
                                    View Event →
                                </a>

                            </div>

                        </div>

                    `;


                    eventsContainer.appendChild(
                        item
                    );

                });

        }

        catch (error) {

            console.error(
                "Events loading error:",
                error
            );


            if (upcomingCount) {

                upcomingCount.textContent =
                    "0";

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
                        Please try again later.
                    </p>

                </div>

            `;

        }

    }


    /* =====================================================
       LOAD REGISTRATIONS
       
       PROTECTED API
       Authorization header IS sent
    ====================================================== */

    async function loadRegistrations() {

        if (!registrationCount) {
            return;
        }


        try {

            const data =
                await fetchJSON(
                    `${API_BASE_URL}/participant/registrations`
                );


            let registrations =
                extractArray(
                    data,
                    [
                        "registrations",
                        "Items"
                    ]
                );


            /* =================================================
               SAFETY FILTER
            ================================================= */

            registrations =
                registrations.filter(
                    registration => {

                        const id =
                            String(
                                registration.participantId ||
                                registration.recipientId ||
                                ""
                            )
                                .trim();


                        return (
                            id ===
                            participantId
                        );

                    }
                );


            registrationCount.textContent =
                registrations.length;


            console.log(
                "Participant registrations:",
                registrations
            );

        }

        catch (error) {

            console.error(
                "Registration loading error:",
                error
            );


            registrationCount.textContent =
                "0";

        }

    }


    /* =====================================================
       LOAD NOTIFICATIONS
       
       PROTECTED API
       Authorization header IS sent
    ====================================================== */

    async function loadNotifications() {

        if (!notificationCount) {
            return;
        }


        try {
const data =
    await fetchJSON(
        `${API_BASE_URL}/participant/notifications?participantId=${encodeURIComponent(participantId)}`
    );


            let notifications =
                extractArray(
                    data,
                    [
                        "notifications",
                        "Items"
                    ]
                );


            notifications =
                notifications.filter(
                    notification => {

                        const recipientType =
                            String(
                                notification.recipientType ||
                                ""
                            )
                                .trim()
                                .toLowerCase();


                        const recipientId =
                            String(
                                notification.recipientId ||
                                ""
                            )
                                .trim();


                        const notificationParticipantId =
                            String(
                                notification.participantId ||
                                ""
                            )
                                .trim();


                        if (
                            recipientType !==
                            "participant"
                        ) {

                            return false;

                        }


                        return (
                            recipientId ===
                            participantId
                        )
                        ||
                        (
                            notificationParticipantId ===
                            participantId
                        );

                    }
                );


            notificationCount.textContent =
                notifications.length;


            console.log(
                "Participant notifications:",
                notifications
            );

        }

        catch (error) {

            console.error(
                "Notification loading error:",
                error
            );


            notificationCount.textContent =
                "0";

        }

    }


    /* =====================================================
       LOAD PROFILE FROM BACKEND
       
       PROTECTED API
       Authorization header IS sent
    ====================================================== */

  async function loadProfile() {

    try {

        /* =================================================
           USE PARTICIPANT DATA ALREADY SAVED DURING LOGIN

           No Cognito
           No /participant/profile API call
        ================================================= */

        const name =
            sessionStorage.getItem("participantName") ||
            participantName ||
            "Participant";

        const email =
            sessionStorage.getItem("participantEmail") ||
            participantEmail ||
            "";

        const id =
            sessionStorage.getItem("participantId") ||
            participantId ||
            "";

        const college =
            sessionStorage.getItem("participantCollege") ||
            "";

        const department =
            sessionStorage.getItem("participantDepartment") ||
            "";

        /* =================================================
           UPDATE PROFILE INFORMATION
        ================================================= */

        if (topName) {

            topName.textContent =
                name;

        }

        if (welcomeName) {

            welcomeName.textContent =
                name;

        }

        if (dropdownName) {

            dropdownName.textContent =
                name;

        }

        if (dropdownEmail) {

            dropdownEmail.textContent =
                email || "—";

        }

        if (dropdownId) {

            dropdownId.textContent =
                id || "—";

        }

        if (dropdownCollege) {

            dropdownCollege.textContent =
                college || "—";

        }

        if (dropdownDepartment) {

            dropdownDepartment.textContent =
                department || "—";

        }

        if (profileName) {

            profileName.textContent =
                name;

        }

        if (profileEmail) {

            profileEmail.textContent =
                email || "—";

        }

        if (profileId) {

            profileId.textContent =
                id || "—";

        }

        /* =================================================
           UPDATE AVATARS
        ================================================= */

        const newInitials =
            getInitials(name);

        if (topAvatar) {

            topAvatar.textContent =
                newInitials;

        }

        if (dropdownAvatar) {

            dropdownAvatar.textContent =
                newInitials;

        }

        if (profileAvatar) {

            profileAvatar.textContent =
                newInitials;

        }

        console.log(
            "Participant profile loaded from session:",
            {
                name,
                email,
                id,
                college,
                department
            }
        );

    }

    catch (error) {

        console.error(
            "Profile loading error:",
            error
        );

    }

}


    /* =====================================================
       PROFILE MENU
    ====================================================== */

    if (profileMenuButton) {

        profileMenuButton.addEventListener(
            "click",
            () => {

                if (!profileDropdown) {
                    return;
                }


                profileDropdown.hidden =
                    !profileDropdown.hidden;

            }
        );

    }


    document.addEventListener(
        "click",
        event => {

            if (
                !profileMenuButton ||
                !profileDropdown
            ) {

                return;

            }


            if (
                !profileMenuButton.contains(
                    event.target
                )
                &&
                !profileDropdown.contains(
                    event.target
                )
            ) {

                profileDropdown.hidden =
                    true;

            }

        }
    );


    /* =====================================================
       PROFILE BUTTON
    ====================================================== */

    if (profileButton) {

        profileButton.addEventListener(
            "click",
            () => {

                window.location.href =
                    "participant-profile.html";

            }
        );


    }
    


/* =====================================================
   LOGOUT FUNCTION
====================================================== */

function logoutParticipant() {

    const message = document.createElement("div");

    message.textContent = "Logging out...";

    message.style.position = "fixed";
    message.style.top = "24px";
    message.style.right = "24px";
    message.style.zIndex = "99999";
    message.style.padding = "14px 22px";
    message.style.background = "#172033";
    message.style.color = "#ffffff";
    message.style.borderRadius = "10px";
    message.style.fontSize = "14px";
    message.style.fontWeight = "600";
    message.style.boxShadow =
        "0 8px 25px rgba(0,0,0,0.18)";

    document.body.appendChild(message);

    const logoutButtons =
        document.querySelectorAll(
            "#participantLogoutButton"
        );

    logoutButtons.forEach(button => {

        button.disabled = true;
        button.style.opacity = "0.7";
        button.style.cursor = "not-allowed";

    });

    sessionStorage.clear();

    setTimeout(() => {

        window.location.replace(
            "participant-login.html"
        );

    }, 700);

}


/* =====================================================
   LOGOUT
====================================================== */

if (logoutButton) {

    logoutButton.addEventListener(
        "click",
        logoutParticipant
    );

}
    /* =====================================================
       ESCAPE HTML
    ====================================================== */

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
       DATE FORMAT
    ====================================================== */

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
                day:
                    "2-digit",

                month:
                    "short",

                year:
                    "numeric"
            }
        );

    }


    /* =====================================================
       START DASHBOARD
    ====================================================== */

    loadProfile();

    loadEvents();

    loadRegistrations();

    loadNotifications();

});