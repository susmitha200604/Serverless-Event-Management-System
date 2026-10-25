/* =========================================================
   ADMIN SECURITY
   Serverless Event Management System

   Cognito Authentication
========================================================= */

"use strict";

/* =========================================================
   COGNITO CONFIGURATION
========================================================= */

const COGNITO_USER_POOL_ID = "ap-south-1_rhWE6VrqS";

const COGNITO_CLIENT_ID = "1ffi4120ach7qollrd08cgt0ej";

const COGNITO_DOMAIN =
    "https://ap-south-1rhwe6vrqs.auth.ap-south-1.amazoncognito.com";

const ADMIN_LOGIN_PAGE =
    "admin-login.html";


/* =========================================================
   CHECK COGNITO SESSION
========================================================= */

function isAdminLoggedIn() {

    const accessToken =
        sessionStorage.getItem("cognitoAccessToken");

    const idToken =
        sessionStorage.getItem("cognitoIdToken");

    return Boolean(accessToken && idToken);
}


/* =========================================================
   PROTECT ADMIN PAGE
========================================================= */

function protectAdminPage() {

    if (!isAdminLoggedIn()) {

        window.location.replace(
            ADMIN_LOGIN_PAGE
        );

        return false;
    }

    return true;
}


/* =========================================================
   ADMIN LOGOUT
========================================================= */

function adminLogout() {

    const confirmed =
        window.confirm(
            "Are you sure you want to sign out?"
        );

    if (!confirmed) {
        return;
    }

    /* Clear Cognito session */

    sessionStorage.removeItem(
        "cognitoAccessToken"
    );

    sessionStorage.removeItem(
        "cognitoIdToken"
    );

    sessionStorage.removeItem(
        "cognitoRefreshToken"
    );

    sessionStorage.removeItem(
        "adminAuthenticated"
    );

    sessionStorage.removeItem(
        "adminEmail"
    );

    sessionStorage.removeItem(
        "adminRole"
    );


    /*
 * Professional local logout
 */

sessionStorage.setItem(
    "adminLogoutMessage",
    "You have been securely signed out of the administrator account."
);

window.location.replace(
    ADMIN_LOGIN_PAGE
);
}

/* =========================================================
   ATTACH LOGOUT BUTTON
========================================================= */

function initializeAdminSecurity() {

    /*
     * Protect current admin page
     */

    if (!protectAdminPage()) {
        return;
    }


    /*
     * Your dashboard uses:
     *
     * id="adminLogout"
     */

    const logoutButton =
        document.getElementById(
            "adminLogout"
        );


    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            event => {

                event.preventDefault();

                adminLogout();

            }
        );

    }

}


/* =========================================================
   BROWSER BACK BUTTON PROTECTION
========================================================= */

window.addEventListener(
    "pageshow",
    event => {

        if (
            event.persisted &&
            !isAdminLoggedIn()
        ) {

            window.location.replace(
                ADMIN_LOGIN_PAGE
            );

        }

    }
);


/* =========================================================
   INITIALIZE
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    initializeAdminSecurity
);