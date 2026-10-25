"use strict";

document.addEventListener("DOMContentLoaded", () => {

    const API_URL =
        "https://cy932e2zm3.execute-api.ap-south-1.amazonaws.com/participants/login";

    const form =
        document.getElementById("participantLoginForm");

    const emailInput =
        document.getElementById("participantEmailInput");

    const passwordInput =
        document.getElementById("participantPasswordInput");
    // --------------------------------------------------
// Start login page with empty fields
// Browser saved credentials can still be suggested
// when the user focuses/types in the fields.
// --------------------------------------------------

setTimeout(() => {

    if (emailInput) {
        emailInput.value = "";
    }

    if (passwordInput) {
        passwordInput.value = "";
    }

}, 300);

    const passwordToggle =
        document.getElementById("participantPasswordToggle");

    const loginButton =
        document.getElementById("participantLoginButton");

    const message =
        document.getElementById("participantLoginMessage");


   
    // --------------------------------------------------
    // Show message
    // --------------------------------------------------

    function showMessage(text, type) {

        if (!message) {
            return;
        }

        message.hidden = false;
        message.textContent = text;

        message.className =
            `participant-message ${type}`;
    }


    // --------------------------------------------------
    // Clear message
    // --------------------------------------------------

    function clearMessage() {

        if (!message) {
            return;
        }

        message.hidden = true;
        message.textContent = "";
        message.className = "participant-message";
    }


    // --------------------------------------------------
    // Password show / hide
    // --------------------------------------------------

    if (passwordToggle && passwordInput) {

        passwordToggle.addEventListener("click", () => {

            if (passwordInput.type === "password") {

                passwordInput.type = "text";
                passwordToggle.textContent = "Hide";

            } else {

                passwordInput.type = "password";
                passwordToggle.textContent = "Show";

            }

        });

    }


    // --------------------------------------------------
    // Check existing participant session
    // --------------------------------------------------

    if (
        sessionStorage.getItem(
            "participantAuthenticated"
        ) === "true"
    ) {

        window.location.replace(
            "participant-dashboard.html"
        );

        return;
    }


    // --------------------------------------------------
    // Check form
    // --------------------------------------------------

    if (!form) {

        console.error(
            "Participant login form not found."
        );

        return;
    }


    // --------------------------------------------------
    // Login
    // --------------------------------------------------

    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        clearMessage();


        const email =
            emailInput.value.trim().toLowerCase();

        const password =
            passwordInput.value.trim();


        // --------------------------------------------------
        // Basic validation
        // --------------------------------------------------

        if (!email || !password) {

            showMessage(
                "Please enter your email and password.",
                "error"
            );

            return;
        }


        // --------------------------------------------------
        // Disable button while logging in
        // --------------------------------------------------

        loginButton.disabled = true;
        loginButton.textContent = "Signing In...";


        try {

            // --------------------------------------------------
            // Send login request to API Gateway
            // --------------------------------------------------

            const response = await fetch(
                API_URL,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );


            // --------------------------------------------------
            // Read response
            // --------------------------------------------------

            let data = {};

            try {

                data = await response.json();

            } catch (jsonError) {

                data = {};

            }


            console.log(
                "PARTICIPANT LOGIN STATUS:",
                response.status
            );

            console.log(
                "PARTICIPANT LOGIN RESPONSE:",
                data
            );


            // --------------------------------------------------
            // Login failed
            // --------------------------------------------------

            if (!response.ok) {

                showMessage(
                    data.message ||
                    "Invalid email or password.",
                    "error"
                );

                loginButton.disabled = false;

                loginButton.textContent =
                    "Participant Sign In";

                return;
            }


            // --------------------------------------------------
            // Get participant object
            // --------------------------------------------------

            const participant =
                data.participant;


            if (!participant) {

                showMessage(
                    "Login response is missing participant details.",
                    "error"
                );

                loginButton.disabled = false;

                loginButton.textContent =
                    "Participant Sign In";

                return;
            }


            // --------------------------------------------------
            // Save participant session
            // --------------------------------------------------

            sessionStorage.setItem(
                "participantAuthenticated",
                "true"
            );

            sessionStorage.setItem(
                "participantId",
                participant.participantId || ""
            );

            sessionStorage.setItem(
                "participantName",
                participant.name || ""
            );

            sessionStorage.setItem(
                "participantEmail",
                participant.email || ""
            );

            sessionStorage.setItem(
                "participantPhone",
                participant.phone || ""
            );

            sessionStorage.setItem(
                "participantCollege",
                participant.college || ""
            );

            sessionStorage.setItem(
                "participantDepartment",
                participant.department || ""
            );

            sessionStorage.setItem(
                "participantCollegeId",
                participant.collegeId || ""
            );


            // --------------------------------------------------
            // IMPORTANT
            // No Cognito
            // No fake access token
            // --------------------------------------------------

            sessionStorage.removeItem(
                "participantAccessToken"
            );


            console.log(
                "PARTICIPANT SESSION SAVED:",
                {
                    participantId:
                        sessionStorage.getItem(
                            "participantId"
                        ),

                    participantName:
                        sessionStorage.getItem(
                            "participantName"
                        ),

                    participantEmail:
                        sessionStorage.getItem(
                            "participantEmail"
                        )
                }
            );


            // --------------------------------------------------
            // Success message
            // --------------------------------------------------

            showMessage(
                "Login successful. Opening dashboard...",
                "success"
            );


            // --------------------------------------------------
            // Open dashboard
            // --------------------------------------------------

            setTimeout(() => {

                window.location.replace(
                    "participant-dashboard.html"
                );

            }, 500);


        } catch (error) {

            console.error(
                "Participant login error:",
                error
            );

            showMessage(
                "Unable to connect to the server. Please try again.",
                "error"
            );

            loginButton.disabled = false;

            loginButton.textContent =
                "Participant Sign In";
        }

    });


});