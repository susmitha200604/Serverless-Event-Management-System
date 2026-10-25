"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       API CONFIGURATION
    ===================================================== */

    const API_BASE_URL =
        "https://cy932e2zm3.execute-api.ap-south-1.amazonaws.com";

    const REGISTRATIONS_API =
        `${API_BASE_URL}/registrations`;


    /* =====================================================
       SESSION DATA
    ===================================================== */

    const authenticated =
        sessionStorage.getItem(
            "participantAuthenticated"
        );

    const participantId =
        sessionStorage.getItem(
            "participantId"
        ) || "";

    const participantName =
        sessionStorage.getItem(
            "participantName"
        ) || "Participant";


    /* =====================================================
       PAGE ELEMENTS
    ===================================================== */

    const container =
        document.getElementById(
            "participantRegistrationsContainer"
        );

    const emptyMessage =
        document.getElementById(
            "noRegistrationsMessage"
        );

    const registrationCount =
        document.getElementById(
            "registrationCount"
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

    const browseEventsButton =
        document.getElementById(
            "browseEventsButton"
        );

    const emptyBrowseEventsButton =
        document.getElementById(
            "emptyBrowseEventsButton"
        );


    /* =====================================================
       PAGE CHECK
    ===================================================== */

    if (!container) {

        console.error(
            "participantRegistrationsContainer not found."
        );

        return;
    }


    /* =====================================================
       SESSION CHECK
    ===================================================== */

    if (
        authenticated !== "true" ||
        !participantId
    ) {

        console.warn(
            "Participant session missing."
        );

        showRegistrationError(
            "Your participant session is missing. Please login again."
        );

        return;
    }


    /* =====================================================
       PARTICIPANT NAME
    ===================================================== */

    if (participantTopName) {

        participantTopName.textContent =
            participantName;

    }


    /* =====================================================
       INITIALS
    ===================================================== */

    function getInitials(name) {

        const cleanName =
            String(name || "").trim();

        if (!cleanName) {

            return "P";

        }

        const parts =
            cleanName
                .split(/\s+/)
                .filter(Boolean);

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


    /* =====================================================
       PARTICIPANT AVATAR
    ===================================================== */

    if (participantAvatar) {

        participantAvatar.textContent =
            getInitials(participantName);

        participantAvatar.style.cursor =
            "pointer";

        participantAvatar.addEventListener(
            "click",
            () => {

                window.location.href =
                    "participant-profile.html";

            }
        );

    }


    /* =====================================================
       BROWSE EVENTS
    ===================================================== */

    if (browseEventsButton) {

        browseEventsButton.addEventListener(
            "click",
            () => {

                window.location.href =
                    "participant-events.html";

            }
        );

    }


    if (emptyBrowseEventsButton) {

        emptyBrowseEventsButton.addEventListener(
            "click",
            () => {

                window.location.href =
                    "participant-events.html";

            }
        );

    }


    /* =====================================================
       GET TOKEN
    ===================================================== */

    function getAccessToken() {

        const tokenKeys = [

            "participantAccessToken",

            "cognitoAccessToken",

            "accessToken",

            "idToken",

            "cognitoIdToken"

        ];


        for (const key of tokenKeys) {

            const token =
                sessionStorage.getItem(key);

            if (
                token &&
                token.trim()
            ) {

                console.log(
                    "Using token:",
                    key
                );

                return token.trim();

            }

        }


        console.warn(
            "No access token found."
        );

        return "";

    }


    /* =====================================================
       LOAD REGISTRATIONS
    ===================================================== */

    async function loadRegistrations() {

        container.innerHTML = `

            <div class="participant-events-loading">

                <div class="participant-loading-spinner"></div>

                <p>
                    Loading registrations...
                </p>

            </div>

        `;


        if (emptyMessage) {

            emptyMessage.hidden =
                true;

        }


        try {

            /* =============================================
               TOKEN
            ============================================== */

            const token =
                getAccessToken();


            console.log(
                "Participant authenticated:",
                authenticated
            );

            console.log(
                "Participant ID:",
                participantId
            );

            console.log(
                "Access token available:",
                Boolean(token)
            );


            /* =============================================
               URL
            ============================================== */

            const url =
                `${REGISTRATIONS_API}?participantId=${encodeURIComponent(
                    participantId
                )}`;


            console.log(
                "Registrations API:",
                url
            );


            /* =============================================
               HEADERS
            ============================================== */

            const headers = {

                "Content-Type":
                    "application/json"

            };


            if (token) {

                headers["Authorization"] =
                    `Bearer ${token}`;

            }


            /* =============================================
               REQUEST
            ============================================== */

            const response =
                await fetch(
                    url,
                    {
                        method: "GET",
                        headers: headers
                    }
                );


            console.log(
                "Registrations API status:",
                response.status
            );


            /* =============================================
               RESPONSE
            ============================================== */

            const responseText =
                await response.text();


            console.log(
                "Registrations raw response:",
                responseText
            );


            let rawData = {};


            if (responseText) {

                try {

                    rawData =
                        JSON.parse(
                            responseText
                        );

                }

                catch {

                    rawData = {

                        message:
                            responseText

                    };

                }

            }


            console.log(
                "Registrations parsed response:",
                rawData
            );


            /* =============================================
               API ERROR
            ============================================== */

            if (!response.ok) {

                console.error(
                    "Registrations API Error:",
                    response.status,
                    rawData
                );


                /*
                 * IMPORTANT:
                 *
                 * DO NOT redirect.
                 * DO NOT clear session.
                 */

                if (
                    response.status === 401 ||
                    response.status === 403
                ) {

                    showRegistrationError(
                        "The registration service rejected the authentication token."
                    );

                    return;

                }


                showRegistrationError(

                    rawData.message ||
                    rawData.error ||
                    `Unable to load registrations. Server returned ${response.status}.`

                );

                return;

            }


            /* =============================================
               NORMALIZE RESPONSE
            ============================================== */

            let data =
                rawData;


            if (
                data &&
                data.body !== undefined
            ) {

                if (
                    typeof data.body ===
                    "string"
                ) {

                    try {

                        data =
                            JSON.parse(
                                data.body
                            );

                    }

                    catch {

                        data = {

                            message:
                                data.body

                        };

                    }

                }

                else if (
                    data.body &&
                    typeof data.body ===
                    "object"
                ) {

                    data =
                        data.body;

                }

            }


            /* =============================================
               REGISTRATION ARRAY
            ============================================== */

            let registrations = [];


            if (
                Array.isArray(data)
            ) {

                registrations =
                    data;

            }

            else if (
                data &&
                Array.isArray(
                    data.registrations
                )
            ) {

                registrations =
                    data.registrations;

            }

            else if (
                data &&
                Array.isArray(
                    data.Items
                )
            ) {

                registrations =
                    data.Items;

            }

            else if (
                data &&
                Array.isArray(
                    data.items
                )
            ) {

                registrations =
                    data.items;

            }


            console.log(
                "All registrations:",
                registrations
            );


            /* =============================================
               FILTER PARTICIPANT
            ============================================== */

            const currentParticipantId =
                String(
                    participantId
                ).trim();


            const participantRegistrations =
                registrations.filter(
                    registration => {

                        if (!registration) {

                            return false;

                        }


                        const registrationParticipantId =
                            String(

                                registration.participantId ||

                                registration.userId ||

                                registration.participantID ||

                                ""

                            ).trim();


                        return (
                            registrationParticipantId ===
                            currentParticipantId
                        );

                    }
                );


            console.log(
                "Participant registrations:",
                participantRegistrations
            );


            /* =============================================
               SORT
            ============================================== */

            participantRegistrations.sort(
                (a, b) => {

                    const dateA =
                        new Date(

                            a.registeredAt ||
                            a.createdAt ||
                            a.registrationDate ||
                            0

                        ).getTime();


                    const dateB =
                        new Date(

                            b.registeredAt ||
                            b.createdAt ||
                            b.registrationDate ||
                            0

                        ).getTime();


                    return dateB - dateA;

                }
            );


            /* =============================================
               COUNT
            ============================================== */

            const total =
                participantRegistrations.length;


            if (registrationCount) {

                registrationCount.textContent =
                    total;

            }


            /* =============================================
               CLEAR
            ============================================== */

            container.innerHTML =
                "";


            /* =============================================
               EMPTY
            ============================================== */

            if (total === 0) {

                if (emptyMessage) {

                    emptyMessage.hidden =
                        false;

                }

                return;

            }


            if (emptyMessage) {

                emptyMessage.hidden =
                    true;

            }


            /* =============================================
               CREATE CARDS
            ============================================== */

            participantRegistrations.forEach(
                registration => {

                    const card =
                        createRegistrationCard(
                            registration
                        );

                    container.appendChild(
                        card
                    );

                }
            );

        }


        catch (error) {

            console.error(
                "Failed to load registrations:",
                error
            );


            if (registrationCount) {

                registrationCount.textContent =
                    "0";

            }


            showRegistrationError(
                "Unable to connect to the registration service. Please try again."
            );

        }

    }


    /* =====================================================
       CREATE REGISTRATION CARD
    ===================================================== */

    function createRegistrationCard(
        registration
    ) {

        const card =
            document.createElement(
                "article"
            );


        card.className =
            "participant-registration-card";


        const eventName =
            registration.eventName ||
            registration.eventTitle ||
            registration.name ||
            "Registered Event";


        const eventType =
            registration.eventType ||
            registration.category ||
            "Event";


        const eventDate =
            registration.eventDate ||
            registration.date ||
            "";


        const registrationDate =
            registration.registeredAt ||
            registration.createdAt ||
            registration.registrationDate ||
            "";


        const status =
            String(
                registration.status ||
                "Confirmed"
            ).trim();


        const eventId =
            registration.eventId ||
            registration.eventID ||
            "";


        card.innerHTML = `

            <div class="participant-registration-card-top">

                <div class="participant-registration-event-icon">
                    ✓
                </div>

                <span class="participant-registration-status">
                    ${escapeHTML(status)}
                </span>

            </div>


            <div class="participant-registration-card-body">

                <span class="participant-registration-type">
                    ${escapeHTML(eventType)}
                </span>

                <h3>
                    ${escapeHTML(eventName)}
                </h3>


                ${
                    eventDate
                        ? `

                            <div class="participant-registration-detail">

                                <span class="detail-icon">
                                    📅
                                </span>

                                <span>
                                    ${escapeHTML(
                                        formatDateOnly(
                                            eventDate
                                        )
                                    )}
                                </span>

                            </div>

                          `
                        : ""
                }


                ${
                    registrationDate
                        ? `

                            <div class="participant-registration-detail">

                                <span class="detail-icon">
                                    ✓
                                </span>

                                <span>
                                    Registered ${escapeHTML(
                                        formatDate(
                                            registrationDate
                                        )
                                    )}
                                </span>

                            </div>

                          `
                        : ""
                }

            </div>


            ${
                eventId
                    ? `

                        <div class="participant-registration-card-footer">

                            <button
                                type="button"
                                class="participant-secondary-button view-event-button"
                                data-event-id="${escapeHTML(
                                    eventId
                                )}"
                            >
                                View Event
                            </button>

                        </div>

                      `
                    : ""
            }

        `;


        const viewButton =
            card.querySelector(
                ".view-event-button"
            );


        if (viewButton) {

            viewButton.addEventListener(
                "click",
                () => {

                    const id =
                        viewButton.dataset.eventId;


                    if (id) {

                        window.location.href =
                            `participant-events.html?eventId=${encodeURIComponent(
                                id
                            )}`;

                    }

                }
            );

        }


        return card;

    }


    /* =====================================================
       FORMAT DATE
    ===================================================== */

    function formatDate(value) {

        if (!value) {

            return "Date unavailable";

        }


        const date =
            new Date(value);


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return "Date unavailable";

        }


        return date.toLocaleString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            }
        );

    }


    /* =====================================================
       FORMAT DATE ONLY
    ===================================================== */

    function formatDateOnly(value) {

        if (!value) {

            return "Date unavailable";

        }


        const date =
            new Date(value);


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return String(value);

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
       ESCAPE HTML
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
       ERROR MESSAGE
    ===================================================== */

    function showRegistrationError(
        message
    ) {

        if (registrationCount) {

            registrationCount.textContent =
                "0";

        }


        if (emptyMessage) {

            emptyMessage.hidden =
                true;

        }


        container.innerHTML = `

            <div class="participant-notifications-error">

                <div class="participant-notifications-error-icon">
                    !
                </div>

                <h3>
                    Unable to load registrations
                </h3>

                <p>
                    ${escapeHTML(message)}
                </p>

                <button
                    type="button"
                    id="retryRegistrationsButton"
                    class="participant-primary-button"
                >
                    Try Again
                </button>

            </div>

        `;


        const retryButton =
            document.getElementById(
                "retryRegistrationsButton"
            );


        if (retryButton) {

            retryButton.addEventListener(
                "click",
                loadRegistrations
            );

        }

    }


    /* =====================================================
       LOGOUT
    ===================================================== */

    function logoutParticipant() {

        const message =
            document.createElement(
                "div"
            );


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


        if (logoutButton) {

            logoutButton.disabled =
                true;

            logoutButton.style.opacity =
                "0.7";

            logoutButton.style.cursor =
                "not-allowed";

        }


        sessionStorage.clear();


        setTimeout(
            () => {

                window.location.replace(
                    "participant-login.html"
                );

            },
            700
        );

    }


    /* =====================================================
       LOGOUT BUTTON
    ===================================================== */

    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            logoutParticipant
        );

    }


    /* =====================================================
       INITIALIZE
    ===================================================== */

    loadRegistrations();

});