"use strict";

/* =========================================================
   ADMIN NOTIFICATIONS

   API Gateway → Lambda → DynamoDB
========================================================= */


/* =========================================================
   CONFIGURATION
========================================================= */

const API_BASE_URL =
    "https://cy932e2zm3.execute-api.ap-south-1.amazonaws.com";

const NOTIFICATIONS_API =
    `${API_BASE_URL}/notifications`;


/* =========================================================
   DOM ELEMENTS
========================================================= */

const notificationSearch =
    document.getElementById(
        "notificationSearch"
    );

const notificationTypeFilter =
    document.getElementById(
        "notificationTypeFilter"
    );

const clearNotificationFilters =
    document.getElementById(
        "clearNotificationFilters"
    );

const notificationList =
    document.getElementById(
        "notificationList"
    );

const notificationCount =
    document.getElementById(
        "notificationCount"
    );

const logoutBtn =
    document.getElementById(
        "logoutBtn"
    );


/* =========================================================
   DATA
========================================================= */

let allNotifications = [];


/* =========================================================
   LOAD NOTIFICATIONS FROM AWS
========================================================= */

async function getNotifications() {

    const accessToken =
        sessionStorage.getItem(
            "cognitoAccessToken"
        );


    if (!accessToken) {

        showNotificationMessage(
            "Your admin session has expired. Please sign in again.",
            "error"
        );

        return [];

    }


    try {

        const response =
            await fetch(
                NOTIFICATIONS_API,
                {
                    method: "GET",

                    headers: {
                        "Content-Type":
                            "application/json",

                        "Authorization":
                            `Bearer ${accessToken}`
                    }
                }
            );


        const result =
            await response.json();


        console.log(
            "Notifications API response:",
            result
        );


        if (!response.ok) {

            throw new Error(
                result.message ||
                result.error ||
                `HTTP ${response.status}`
            );

        }


        /*
           API response:

           {
               "notifications": [...]
           }
        */

        if (
            Array.isArray(
                result.notifications
            )
        ) {

            return result.notifications;

        }


        /*
           Support direct array response too.
        */

        if (
            Array.isArray(result)
        ) {

            return result;

        }


        /*
           Support API Gateway body
           if returned as a string.
        */

        if (result.body) {

            const body =
                typeof result.body === "string"
                    ? JSON.parse(result.body)
                    : result.body;


            if (
                Array.isArray(
                    body.notifications
                )
            ) {

                return body.notifications;

            }


            if (
                Array.isArray(body)
            ) {

                return body;

            }

        }


        return [];

    }

    catch (error) {

        console.error(
            "Unable to load notifications:",
            error
        );


        showNotificationMessage(
            "Unable to load notifications from the server.",
            "error"
        );


        return [];

    }

}


/* =========================================================
   GET NOTIFICATION TITLE
========================================================= */

function getNotificationTitle(
    notification
) {

    return (
        notification.title ||
        notification.notificationTitle ||
        "Notification"
    );

}


/* =========================================================
   GET NOTIFICATION MESSAGE
========================================================= */

function getNotificationMessage(
    notification
) {

    return (
        notification.message ||
        notification.description ||
        notification.content ||
        "No additional information available."
    );

}


/* =========================================================
   GET NOTIFICATION TYPE
========================================================= */

function getNotificationType(
    notification
) {

    return String(
        notification.type ||
        notification.notificationType ||
        "system"
    ).toLowerCase();

}


/* =========================================================
   GET NOTIFICATION DATE
========================================================= */

function getNotificationDate(
    notification
) {

    return (
        notification.createdAt ||
        notification.date ||
        notification.timestamp ||
        notification.notificationDate ||
        ""
    );

}


/* =========================================================
   FORMAT DATE
========================================================= */

function formatNotificationDate(
    dateValue
) {

    if (!dateValue) {

        return "Recently";

    }


    const date =
        new Date(dateValue);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return String(dateValue);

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
   GET NOTIFICATION ICON
========================================================= */

function getNotificationIcon(
    type
) {

    switch (
        String(type).toLowerCase()
    ) {

        case "event":

            return "◫";


        case "registration":

            return "◎";


        case "system":

            return "⚙";


        default:

            return "♢";

    }

}


/* =========================================================
   UPDATE COUNT
========================================================= */

function updateNotificationCount(
    count
) {

    if (!notificationCount) {

        return;

    }


    notificationCount.textContent =
        `${count} ${
            count === 1
                ? "Notification"
                : "Notifications"
        }`;

}


/* =========================================================
   EMPTY STATE
========================================================= */

function renderEmptyState(
    message =
        "No notifications found"
) {

    if (!notificationList) {

        return;

    }


    notificationList.innerHTML = `

        <div class="empty-state">

            <div class="empty-icon">
                ♢
            </div>

            <h3>
                ${escapeHTML(message)}
            </h3>

            <p>
                No notifications match the
                current search or filter criteria.
            </p>

        </div>

    `;

}


/* =========================================================
   RENDER NOTIFICATIONS
========================================================= */

function renderNotifications(
    notifications
) {

    if (!notificationList) {

        return;

    }


    notificationList.innerHTML =
        "";


    updateNotificationCount(
        notifications.length
    );


    if (
        notifications.length === 0
    ) {

        renderEmptyState();

        return;

    }


    notifications.forEach(
        notification => {

            const title =
                getNotificationTitle(
                    notification
                );


            const message =
                getNotificationMessage(
                    notification
                );


            const type =
                getNotificationType(
                    notification
                );


            const date =
                getNotificationDate(
                    notification
                );


            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "notification-item";


            item.innerHTML = `

                <div class="notification-icon">

                    ${escapeHTML(
                        getNotificationIcon(
                            type
                        )
                    )}

                </div>


                <div class="notification-content">

                    <div class="notification-title">

                        ${escapeHTML(
                            title
                        )}

                    </div>


                    <div class="notification-message">

                        ${escapeHTML(
                            message
                        )}

                    </div>


                    <div class="notification-meta">

                        <span
                            class="notification-type"
                        >

                            ${escapeHTML(
                                type.charAt(0)
                                    .toUpperCase() +
                                type.slice(1)
                            )}

                        </span>


                        ${escapeHTML(
                            formatNotificationDate(
                                date
                            )
                        )}

                    </div>

                </div>

            `;


            notificationList.appendChild(
                item
            );

        }
    );

}


/* =========================================================
   APPLY FILTERS
========================================================= */

function applyNotificationFilters() {

    const searchTerm =
        notificationSearch
            ? notificationSearch.value
                .trim()
                .toLowerCase()
            : "";


    const selectedType =
        notificationTypeFilter
            ? notificationTypeFilter.value
            : "all";


    const filteredNotifications =
        allNotifications.filter(
            notification => {

                const title =
                    getNotificationTitle(
                        notification
                    ).toLowerCase();


                const message =
                    getNotificationMessage(
                        notification
                    ).toLowerCase();


                const type =
                    getNotificationType(
                        notification
                    );


                const searchMatches =
                    searchTerm === "" ||

                    title.includes(
                        searchTerm
                    ) ||

                    message.includes(
                        searchTerm
                    ) ||

                    type.includes(
                        searchTerm
                    );


                const typeMatches =
                    selectedType === "all" ||

                    type === selectedType;


                return (
                    searchMatches &&
                    typeMatches
                );

            }
        );


    renderNotifications(
        filteredNotifications
    );

}


/* =========================================================
   CLEAR FILTERS
========================================================= */

function clearNotificationFiltersHandler() {

    if (notificationSearch) {

        notificationSearch.value =
            "";

    }


    if (notificationTypeFilter) {

        notificationTypeFilter.value =
            "all";

    }


    applyNotificationFilters();

}


/* =========================================================
   PAGE MESSAGE
========================================================= */

function showNotificationMessage(
    message,
    type = "error"
) {

    const oldMessage =
        document.getElementById(
            "notificationPageMessage"
        );


    if (oldMessage) {

        oldMessage.remove();

    }


    const messageBox =
        document.createElement(
            "div"
        );


    messageBox.id =
        "notificationPageMessage";


    const background =
        type === "success"
            ? "#eaf8f2"
            : "#fff0f0";


    const color =
        type === "success"
            ? "#16845b"
            : "#c24141";


    messageBox.style.cssText = `

        position: fixed;

        top: 88px;

        right: 25px;

        z-index: 10000;

        max-width: 360px;

        padding: 13px 17px;

        border-radius: 8px;

        background: ${background};

        color: ${color};

        border: 1px solid rgba(0,0,0,.05);

        font-size: 12px;

        font-weight: 600;

        box-shadow:
            0 8px 25px
            rgba(15,23,42,.12);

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


/* =========================================================
   SEARCH
========================================================= */

if (notificationSearch) {

    notificationSearch.addEventListener(
        "input",
        applyNotificationFilters
    );

}


/* =========================================================
   TYPE FILTER
========================================================= */

if (notificationTypeFilter) {

    notificationTypeFilter.addEventListener(
        "change",
        applyNotificationFilters
    );

}


/* =========================================================
   CLEAR FILTER
========================================================= */

if (clearNotificationFilters) {

    clearNotificationFilters.addEventListener(
        "click",
        clearNotificationFiltersHandler
    );

}


/* =========================================================
   LOGOUT
========================================================= */

if (logoutBtn) {

    logoutBtn.addEventListener(
        "click",
        () => {

            const confirmed =
                confirm(
                    "Are you sure you want to sign out?"
                );


            if (!confirmed) {

                return;

            }


            sessionStorage.removeItem(
                "adminAuthenticated"
            );

            sessionStorage.removeItem(
                "adminRole"
            );

            sessionStorage.removeItem(
                "adminEmail"
            );

            sessionStorage.removeItem(
                "cognitoAccessToken"
            );

            sessionStorage.removeItem(
                "cognitoIdToken"
            );

            sessionStorage.removeItem(
                "selectedRole"
            );


            window.location.href =
                "admin-login.html";

        }
    );

}


/* =========================================================
   INITIALIZE
========================================================= */

async function initializeNotificationsPage() {

    if (notificationList) {

        notificationList.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">
                    ...
                </div>

                <h3>
                    Loading notifications
                </h3>

                <p>
                    Fetching notifications from the server.
                </p>

            </div>

        `;

    }


    allNotifications =
    (await getNotifications()).filter(
        notification => {

            const recipientType =
                String(
                    notification.recipientType || ""
                ).trim().toLowerCase();

            const type =
                String(
                    notification.type || ""
                ).trim().toLowerCase();

            return (
                recipientType === "admin" ||
                (
                    !recipientType &&
                    type === "event"
                )
            );

        }
    );


renderNotifications(
    allNotifications
);

}


/* =========================================================
   START
========================================================= */

initializeNotificationsPage();