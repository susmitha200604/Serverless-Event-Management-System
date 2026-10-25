"use strict";

document.addEventListener("DOMContentLoaded", () => {

/* =====================================================
API CONFIGURATION
====================================================== */

const API_BASE_URL =
"https://cy932e2zm3.execute-api.ap-south-1.amazonaws.com";

/* =====================================================
AUTHENTICATION
====================================================== */

const authenticated =
sessionStorage.getItem(
"participantAuthenticated"
);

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
sessionStorage.getItem(
"participantId"
) || "";

const participantName =
sessionStorage.getItem(
"participantName"
) || "Participant";

/* =====================================================
PARTICIPANT NOTIFICATIONS API
====================================================== */

const NOTIFICATIONS_API =
`${API_BASE_URL}/participant/notifications?participantId=${encodeURIComponent(participantId)}`;

/* =====================================================
PAGE ELEMENTS
====================================================== */

const container =
document.getElementById(
"participantNotificationsContainer"
);

const emptyMessage =
document.getElementById(
"noNotificationsMessage"
);

const notificationCount =
document.getElementById(
"notificationCount"
);

const unreadCount =
document.getElementById(
"unreadNotificationCount"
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
====================================================== */

if (participantTopName) {


participantTopName.textContent =
    participantName;


}

/* =====================================================
PARTICIPANT INITIALS
====================================================== */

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

if (participantAvatar) {


participantAvatar.textContent =
    getInitials(participantName);

participantAvatar.addEventListener(
    "click",
    () => {

        window.location.href =
            "participant-profile.html";

    }
);


}

/* =====================================================
LOAD NOTIFICATIONS
====================================================== */

async function loadNotifications() {


if (!container) {
    return;
}


/* LOADING */

container.innerHTML = `

    <div class="participant-notifications-loading">

        <div class="participant-loading-spinner"></div>

        <p>
            Loading your notifications...
        </p>

    </div>

`;


if (emptyMessage) {

    emptyMessage.hidden = true;

}


try {

    const response =
        await fetch(
            NOTIFICATIONS_API,
            {
                method: "GET"
            }
        );


    const rawData =
        await response.json();


    console.log(
        "Participant Notifications API:",
        rawData
    );


    if (!response.ok) {

        throw new Error(
            rawData.message ||
            rawData.error ||
            `HTTP ${response.status}`
        );

    }


    /* =================================================
       NORMALIZE RESPONSE
    ================================================== */

    let data = rawData;


    if (data && data.body) {

        data =
            typeof data.body === "string"
                ? JSON.parse(data.body)
                : data.body;

    }


    let notifications = [];


    if (Array.isArray(data)) {

        notifications = data;

    }

    else if (
        Array.isArray(
            data.notifications
        )
    ) {

        notifications =
            data.notifications;

    }

    else if (
        Array.isArray(
            data.Items
        )
    ) {

        notifications =
            data.Items;

    }


    console.log(
        "All notifications:",
        notifications
    );


    /* =================================================
       FILTER ONLY CURRENT PARTICIPANT
    ================================================== */

    const currentParticipantId =
        String(participantId)
            .trim();


    const participantNotifications =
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


                /*
                 * IMPORTANT:
                 * Participant page must NEVER
                 * display admin notifications.
                 */

                if (
                    recipientType !==
                    "participant"
                ) {

                    return false;

                }


                /*
                 * Only show notifications belonging
                 * to the currently logged-in participant.
                 */

                return (

                    (
                        recipientId &&
                        recipientId ===
                            currentParticipantId
                    )

                    ||

                    (
                        notificationParticipantId &&
                        notificationParticipantId ===
                            currentParticipantId
                    )

                );

            }
        );


    console.log(
        "Participant notifications:",
        participantNotifications
    );


    /* =================================================
       NEWEST FIRST
    ================================================== */

    participantNotifications.sort(
        (a, b) => {

            const dateA =
                new Date(
                    a.createdAt ||
                    a.updatedAt ||
                    0
                ).getTime();


            const dateB =
                new Date(
                    b.createdAt ||
                    b.updatedAt ||
                    0
                ).getTime();


            return dateB - dateA;

        }
    );


    /* =================================================
       COUNTS
    ================================================== */

    const total =
        participantNotifications.length;


    const unread =
        participantNotifications.filter(
            notification => {

                return String(
                    notification.status ||
                    ""
                )
                    .toLowerCase() ===
                    "unread";

            }
        ).length;


    if (notificationCount) {

        notificationCount.textContent =
            total;

    }


    if (unreadCount) {

        unreadCount.textContent =
            unread;

    }


    /* =================================================
       CLEAR
    ================================================== */

    container.innerHTML = "";


    /* =================================================
       EMPTY
    ================================================== */

    if (total === 0) {

        if (emptyMessage) {

            emptyMessage.hidden = false;

        }

        return;

    }


    if (emptyMessage) {

        emptyMessage.hidden = true;

    }


    /* =================================================
       CREATE CARDS
    ================================================== */

    participantNotifications.forEach(
        notification => {

            const card =
                createNotificationCard(
                    notification
                );

            container.appendChild(
                card
            );

        }
    );


}

catch (error) {

    console.error(
        "Failed to load participant notifications:",
        error
    );


    if (notificationCount) {

        notificationCount.textContent =
            "0";

    }


    if (unreadCount) {

        unreadCount.textContent =
            "0";

    }


    container.innerHTML = `

        <div class="participant-notifications-error">

            <div class="participant-notifications-error-icon">
                !
            </div>

            <h3>
                Unable to load notifications
            </h3>

            <p>
                Please try again.
            </p>

            <button
                type="button"
                id="retryNotificationsButton"
                class="participant-primary-button"
            >
                Try Again
            </button>

        </div>

    `;


    const retryButton =
        document.getElementById(
            "retryNotificationsButton"
        );


    if (retryButton) {

        retryButton.addEventListener(
            "click",
            loadNotifications
        );

    }

}


}

/* =====================================================
CREATE NOTIFICATION CARD
====================================================== */

function createNotificationCard(
notification
) {


const card =
    document.createElement(
        "article"
    );


const status =
    String(
        notification.status ||
        "unread"
    )
        .trim()
        .toLowerCase();


const priority =
    String(
        notification.priority ||
        "normal"
    )
        .trim()
        .toLowerCase();


const type =
    String(
        notification.type ||
        "update"
    )
        .trim()
        .toLowerCase();


const highlighted =
    notification.isHighlighted === true;


card.className =
    "participant-notification-card";


if (highlighted) {

    card.classList.add(
        "highlighted"
    );

}


if (status === "unread") {

    card.classList.add(
        "unread"
    );

}


if (priority === "high") {

    card.classList.add(
        "high-priority"
    );

}


const title =
    notification.title ||
    "Notification";


const message =
    notification.message ||
    "No message available.";


const eventName =
    notification.eventName ||
    "";


const date =
    formatDate(
        notification.createdAt ||
        notification.updatedAt
    );


const typeLabel =
    getNotificationTypeLabel(
        type
    );


const icon =
    getNotificationIcon(
        type
    );


const highlightBadge =
    highlighted
        ? `
            <span class="participant-notification-highlight-badge">
                IMPORTANT
            </span>
          `
        : "";


const unreadBadge =
    status === "unread"
        ? `
            <span class="participant-notification-unread-badge">
                NEW
            </span>
          `
        : "";


card.innerHTML = `

    <div class="participant-notification-card-icon">

        ${icon}

    </div>


    <div class="participant-notification-card-content">

        <div class="participant-notification-card-top">

            <div class="participant-notification-badges">

                <span
                    class="participant-notification-type participant-notification-type-${escapeHTML(type)}"
                >
                    ${escapeHTML(typeLabel)}
                </span>

                ${highlightBadge}

                ${unreadBadge}

            </div>


            <span class="participant-notification-date">

                ${escapeHTML(date)}

            </span>

        </div>


        <h3>

            ${escapeHTML(title)}

        </h3>


        <p>

            ${escapeHTML(message)}

        </p>


        ${
            eventName
                ? `
                    <div class="participant-notification-event">

                        <span>
                            EVENT
                        </span>

                        <strong>
                            ${escapeHTML(eventName)}
                        </strong>

                    </div>
                  `
                : ""
        }


        ${
            highlighted
                ? `
                    <div class="participant-notification-highlight-line">

                        <span>
                            ★
                        </span>

                        Important update for you

                    </div>
                  `
                : ""
        }

    </div>

`;


return card;


}

/* =====================================================
NOTIFICATION TYPE LABEL
====================================================== */

function getNotificationTypeLabel(
type
) {


const labels = {

    registration:
        "REGISTRATION",

    event:
        "EVENT UPDATE",

    update:
        "UPDATE",

    reminder:
        "REMINDER",

    announcement:
        "ANNOUNCEMENT",

    cancellation:
        "CANCELLATION",

    schedule:
        "SCHEDULE"

};


return (
    labels[type] ||
    "UPDATE"
);


}

/* =====================================================
NOTIFICATION ICON
====================================================== */

function getNotificationIcon(
type
) {


const icons = {

    registration:
        "✓",

    event:
        "E",

    update:
        "↻",

    reminder:
        "⏰",

    announcement:
        "!",

    cancellation:
        "×",

    schedule:
        "◷"

};


return (
    icons[type] ||
    "N"
);


}

/* =====================================================
FORMAT DATE
====================================================== */

function formatDate(
value
) {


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
ESCAPE HTML
====================================================== */

function escapeHTML(
value
) {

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
LOGOUT FUNCTION
====================================================== */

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
INITIALIZE
====================================================== */

loadNotifications();

});
