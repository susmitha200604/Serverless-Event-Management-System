"use strict";

document.addEventListener("DOMContentLoaded", function () {

    // ==============================
    // COGNITO CONFIGURATION
    // ==============================

    const AWS_REGION = "ap-south-1";
    const USER_POOL_ID = "ap-south-1_rhWE6VrqS";

    // Cognito App Client ID
    // Do NOT put Client Secret here.
    const CLIENT_ID = "1ffi4120ach7qollrd08cgt0ej";

    const DASHBOARD = "admin-dashboard.html";


    // ==============================
    // HTML ELEMENTS
    // ==============================

    const form = document.getElementById("adminLoginForm");
    const emailInput = document.getElementById("adminEmail");
    const passwordInput = document.getElementById("adminPassword");

    const emailError = document.getElementById("adminEmailError");
    const passwordError = document.getElementById("adminPasswordError");

    const message = document.getElementById("adminLoginMessage");
    const logoutMessage =
    sessionStorage.getItem("adminLogoutMessage");

if (logoutMessage && message) {

    message.hidden = false;
    message.textContent = logoutMessage;

    message.classList.remove(
        "error-message"
    );

    message.classList.add(
        "success-message"
    );

    sessionStorage.removeItem(
        "adminLogoutMessage"
    );
}
    const loginButton = document.getElementById("adminLoginButton");

    const passwordToggle =
        document.getElementById("adminPasswordToggle");


    // ==============================
    // CHECK ELEMENTS
    // ==============================

    if (!form || !emailInput || !passwordInput || !loginButton) {

        console.error("Admin login elements were not found.");

        return;
    }


    // ==============================
    // PASSWORD SHOW / HIDE
    // ==============================

    if (passwordToggle) {

        passwordToggle.addEventListener("click", function () {

            if (passwordInput.type === "password") {

                passwordInput.type = "text";
                passwordToggle.textContent = "Hide";

            } else {

                passwordInput.type = "password";
                passwordToggle.textContent = "Show";
            }

        });
    }


    // ==============================
    // EMAIL VALIDATION
    // ==============================

    function isValidEmail(email) {

        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }


    // ==============================
    // SHOW MESSAGE
    // ==============================

    function showMessage(text, type) {

        if (!message) {
            return;
        }

        message.hidden = false;
        message.textContent = text;

        message.classList.remove(
            "success-message",
            "error-message"
        );

        if (type === "success") {

            message.classList.add("success-message");

        } else {

            message.classList.add("error-message");
        }
    }


    // ==============================
    // CLEAR ERRORS
    // ==============================

    function clearErrors() {

        if (emailError) {
            emailError.textContent = "";
        }

        if (passwordError) {
            passwordError.textContent = "";
        }

        emailInput.classList.remove("input-error");
        passwordInput.classList.remove("input-error");

        if (message) {

            message.hidden = true;
            message.textContent = "";

            message.classList.remove(
                "success-message",
                "error-message"
            );
        }
    }


    // ==============================
    // COGNITO ERROR MESSAGE
    // ==============================

    function getCognitoErrorMessage(errorCode) {

        switch (errorCode) {

            case "NotAuthorizedException":
                return "Incorrect administrator email or password.";

            case "UserNotFoundException":
                return "Administrator account was not found.";

            case "UserNotConfirmedException":
                return "Administrator account is not confirmed.";

            case "PasswordResetRequiredException":
                return "Password reset is required for this account.";

            case "TooManyRequestsException":
                return "Too many login attempts. Please try again later.";

            case "LimitExceededException":
                return "Login limit exceeded. Please try again later.";

            case "InvalidParameterException":
                return "Invalid Cognito configuration.";

            case "ResourceNotFoundException":
                return "Cognito User Pool was not found.";

            default:
                return "Authentication failed. Please try again.";
        }
    }


    // ==============================
    // LOGIN
    // ==============================

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        clearErrors();


        const email = emailInput.value.trim();
        const password = passwordInput.value;

        let valid = true;


        // ==============================
        // VALIDATE EMAIL
        // ==============================

        if (email === "") {

            if (emailError) {
                emailError.textContent =
                    "Administrator email is required.";
            }

            emailInput.classList.add("input-error");

            valid = false;

        } else if (!isValidEmail(email)) {

            if (emailError) {
                emailError.textContent =
                    "Enter a valid email address.";
            }

            emailInput.classList.add("input-error");

            valid = false;
        }


        // ==============================
        // VALIDATE PASSWORD
        // ==============================

        if (password === "") {

            if (passwordError) {
                passwordError.textContent =
                    "Administrator password is required.";
            }

            passwordInput.classList.add("input-error");

            valid = false;
        }


        if (!valid) {
            return;
        }


        // ==============================
        // CHECK CLIENT ID
        // ==============================

        if (!CLIENT_ID) {

            showMessage(
                "Cognito Client ID is missing.",
                "error"
            );

            return;
        }


        // ==============================
        // LOGIN BUTTON
        // ==============================

        loginButton.disabled = true;
        loginButton.textContent = "Signing in...";

        showMessage(
            "Authenticating administrator...",
            "success"
        );


        try {

            // ==============================
            // COGNITO ENDPOINT
            // ==============================

            const cognitoURL =
                "https://cognito-idp." +
                AWS_REGION +
                ".amazonaws.com/";


            // ==============================
            // REQUEST BODY
            // ==============================

            const requestBody = {

                AuthFlow: "USER_PASSWORD_AUTH",

                ClientId: CLIENT_ID,

                AuthParameters: {

                    USERNAME: email,
                    PASSWORD: password
                }
            };


            console.log("Sending login request to Cognito...");


            // ==============================
            // SEND REQUEST
            // ==============================

            const response = await fetch(
                cognitoURL,
                {
                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/x-amz-json-1.1",

                        "X-Amz-Target":
                            "AWSCognitoIdentityProviderService.InitiateAuth"
                    },

                    body: JSON.stringify(requestBody)
                }
            );


            // ==============================
            // READ RESPONSE
            // ==============================

            const data = await response.json();


            console.log("Cognito response:", data);


            // ==============================
            // HANDLE ERROR
            // ==============================

            if (!response.ok) {

                let errorCode =
                    data.__type ||
                    data.code ||
                    "AuthenticationFailed";


                if (errorCode.indexOf("#") !== -1) {

                    errorCode =
                        errorCode.split("#").pop();
                }


                if (errorCode.indexOf(".") !== -1) {

                    errorCode =
                        errorCode.split(".").pop();
                }


                throw new Error(errorCode);
            }


            // ==============================
            // CHECK RESULT
            // ==============================

            if (!data.AuthenticationResult) {

                console.error(
                    "Cognito did not return AuthenticationResult.",
                    data
                );

                showMessage(
                    "Cognito returned a login challenge. Please check the Cognito user status.",
                    "error"
                );

                loginButton.disabled = false;
                loginButton.textContent =
                    "Administrator Sign In";

                return;
            }


            const result =
                data.AuthenticationResult;


            // ==============================
            // SAVE TOKENS
            // ==============================

            if (result.AccessToken) {

                sessionStorage.setItem(
                    "cognitoAccessToken",
                    result.AccessToken
                );
            }


            if (result.IdToken) {

                sessionStorage.setItem(
                    "cognitoIdToken",
                    result.IdToken
                );
            }


            if (result.RefreshToken) {

                sessionStorage.setItem(
                    "cognitoRefreshToken",
                    result.RefreshToken
                );
            }


            // ==============================
            // ADMIN SESSION
            // ==============================

            sessionStorage.setItem(
                "adminAuthenticated",
                "true"
            );

            sessionStorage.setItem(
                "adminRole",
                "administrator"
            );

            sessionStorage.setItem(
                "adminEmail",
                email
            );


            // ==============================
            // SUCCESS
            // ==============================

            console.log(
                "Administrator authentication successful."
            );


            showMessage(
                "Login successful. Redirecting...",
                "success"
            );


            // ==============================
            // REDIRECT
            // ==============================

            setTimeout(function () {

                window.location.href =
                    DASHBOARD;

            }, 1000);


        } catch (error) {

            console.error(
                "Cognito authentication error:",
                error
            );


            showMessage(
                getCognitoErrorMessage(error.message),
                "error"
            );


            loginButton.disabled = false;

            loginButton.textContent =
                "Administrator Sign In";
        }

    });

});