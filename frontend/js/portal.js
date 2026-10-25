/**
 * Serverless Event Management System
 * Role Selection
 *
 * This is a temporary frontend role handler.
 * Authentication will later be handled by
 * Amazon Cognito.
 */

document.addEventListener("DOMContentLoaded", () => {

    const params =
        new URLSearchParams(window.location.search);

    const role =
        params.get("role");


    /*
     * If the login page is opened directly
     * without selecting a role, use participant
     * as the default only for development.
     */

    if (!role) {
        return;
    }


    const roleLabel =
        document.getElementById("loginRoleLabel");

    const loginTitle =
        document.getElementById("loginTitle");

    const loginDescription =
        document.getElementById("loginDescription");


    const roleConfiguration = {

        admin: {

            label: "ADMINISTRATOR LOGIN",

            title: "Sign in as Admin",

            description:
                "Access the administration dashboard to manage events, registrations and participants."

        },


        participant: {

            label: "PARTICIPANT LOGIN",

            title: "Sign in as Participant",

            description:
                "Access your events, registrations and participant dashboard."

        }

    };


    const configuration =
        roleConfiguration[role];


    if (!configuration) {
        return;
    }


    if (roleLabel) {
        roleLabel.textContent =
            configuration.label;
    }


    if (loginTitle) {
        loginTitle.textContent =
            configuration.title;
    }


    if (loginDescription) {
        loginDescription.textContent =
            configuration.description;
    }


    /*
     * Store the selected role temporarily.
     *
     * Later this will come from Cognito
     * authentication and user attributes.
     */

    sessionStorage.setItem(
        "selectedRole",
        role
    );

});