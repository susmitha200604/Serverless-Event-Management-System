/**
 * Serverless Event Management System
 * Authentication Module
 *
 * Current stage:
 * Client-side validation only.
 *
 * Future stage:
 * Amazon Cognito authentication.
 */

"use strict";


/* =========================================
   Common Utilities
   ========================================= */

function getElement(id) {
    return document.getElementById(id);
}


function showMessage(element, message, type) {

    if (!element) {
        return;
    }

    element.textContent = message;

    element.className =
        `auth-message ${type}`;

    element.hidden = false;
}


function clearError(input, errorElement) {

    if (input) {
        input.classList.remove("input-error");
    }

    if (errorElement) {
        errorElement.textContent = "";
    }
}


function showError(input, errorElement, message) {

    if (input) {
        input.classList.add("input-error");
    }

    if (errorElement) {
        errorElement.textContent = message;
    }

    return false;
}


/* =========================================
   Password Toggle
   ========================================= */

function initializePasswordToggle(
    inputId,
    buttonId
) {

    const input = getElement(inputId);
    const button = getElement(buttonId);

    if (!input || !button) {
        return;
    }

    button.addEventListener(
        "click",
        () => {

            const isPassword =
                input.type === "password";

            input.type =
                isPassword
                    ? "text"
                    : "password";

            button.textContent =
                isPassword
                    ? "Hide"
                    : "Show";

            button.setAttribute(
                "aria-label",
                isPassword
                    ? "Hide password"
                    : "Show password"
            );
        }
    );
}


/* =========================================
   Email Validation
   ========================================= */

function isValidEmail(email) {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        .test(email);
}


/* =========================================
   Password Validation
   ========================================= */

function getPasswordStrength(password) {

    let score = 0;

    if (password.length >= 8) {
        score++;
    }

    if (/[A-Z]/.test(password)) {
        score++;
    }

    if (/[a-z]/.test(password)) {
        score++;
    }

    if (/[0-9]/.test(password)) {
        score++;
    }

    if (/[^A-Za-z0-9]/.test(password)) {
        score++;
    }

    return score;
}


/* =========================================
   Password Strength UI
   ========================================= */

function updatePasswordStrength() {

    const password =
        getElement("registerPassword");

    const bar =
        getElement("strengthBar");

    const text =
        getElement("strengthText");


    if (!password || !bar || !text) {
        return;
    }


    const score =
        getPasswordStrength(
            password.value
        );


    const levels = [
        "Password strength",
        "Very weak",
        "Weak",
        "Fair",
        "Strong",
        "Very strong"
    ];


    text.textContent =
        levels[score];


    bar.style.width =
        `${score * 20}%`;
}


/* =========================================
   Login Validation
   ========================================= */

function initializeLogin() {

    const form =
        getElement("loginForm");

    if (!form) {
        return;
    }


    const email =
        getElement("loginEmail");

    const password =
        getElement("loginPassword");

    const role =
        getElement("loginRole");

    const roleError =
        getElement("loginRoleError");

    const emailError =
        getElement("loginEmailError");

    const passwordError =
        getElement("loginPasswordError");

    const message =
        getElement("loginMessage");

    const button =
        getElement("loginButton");


    form.addEventListener(
        "submit",
        (event) => {

            event.preventDefault();


            clearError(
                email,
                emailError
            );


            clearError(
                password,
                passwordError
            );


            clearError(
                role,
                roleError
            );


            message.hidden = true;


            let valid = true;


            if (!isValidEmail(email.value.trim())) {

                showError(
                    email,
                    emailError,
                    "Enter a valid email address."
                );

                valid = false;
            }


            if (password.value.length === 0) {

                showError(
                    password,
                    passwordError,
                    "Password is required."
                );

                valid = false;
            }


            if (
                role.value !== "user" &&
                role.value !== "admin"
            ) {

                showError(
                    role,
                    roleError,
                    "Select a valid account type."
                );

                valid = false;
            }


            if (!valid) {
                return;
            }


            button.disabled = true;

            button.textContent =
                "Signing In...";


            /*
             * AWS Cognito integration will
             * replace this temporary stage.
             */


            setTimeout(() => {

                /*
                 * DEMO ROLE ROUTING
                 *
                 * This is temporary frontend logic.
                 * It will be replaced by Amazon Cognito
                 * authentication and role-based authorization.
                 */


                if (role.value === "admin") {

                    /* =====================================
                       STEP 13 - SAVE ADMIN LOGIN SESSION
                       ===================================== */

                    localStorage.setItem(
                        "adminLoggedIn",
                        "true"
                    );


                    window.location.href =
                        "dashboard.html?role=admin";

                    return;
                }


                window.location.href =
                    "dashboard.html?role=user";

            }, 700);
        }
    );
}


/* =========================================
   Registration Validation
   ========================================= */

function initializeRegistrationForm() {

    const form =
        getElement("registerForm");

    if (!form) {
        return;
    }


    const firstName =
        getElement("firstName");

    const lastName =
        getElement("lastName");

    const email =
        getElement("registerEmail");

    const password =
        getElement("registerPassword");

    const confirmPassword =
        getElement("confirmPassword");

    const terms =
        getElement("terms");

    const message =
        getElement("registerMessage");

    const button =
        getElement("registerButton");


    form.addEventListener(
        "submit",
        (event) => {

            event.preventDefault();


            const errorFields = [
                ["firstName", "firstNameError"],
                ["lastName", "lastNameError"],
                ["registerEmail", "registerEmailError"],
                ["registerPassword", "registerPasswordError"],
                ["confirmPassword", "confirmPasswordError"]
            ];


            errorFields.forEach(
                ([inputId, errorId]) => {

                    clearError(
                        getElement(inputId),
                        getElement(errorId)
                    );
                }
            );


            message.hidden = true;


            let valid = true;


            if (firstName.value.trim().length < 2) {

                showError(
                    firstName,
                    getElement("firstNameError"),
                    "Enter your first name."
                );

                valid = false;
            }


            if (lastName.value.trim().length < 1) {

                showError(
                    lastName,
                    getElement("lastNameError"),
                    "Enter your last name."
                );

                valid = false;
            }


            if (!isValidEmail(email.value.trim())) {

                showError(
                    email,
                    getElement("registerEmailError"),
                    "Enter a valid email address."
                );

                valid = false;
            }


            const passwordScore =
                getPasswordStrength(
                    password.value
                );


            if (
                password.value.length < 8 ||
                passwordScore < 4
            ) {

                showError(
                    password,
                    getElement("registerPasswordError"),
                    "Use at least 8 characters with uppercase, lowercase, number and special character."
                );

                valid = false;
            }


            if (
                confirmPassword.value !==
                password.value
            ) {

                showError(
                    confirmPassword,
                    getElement("confirmPasswordError"),
                    "Passwords do not match."
                );

                valid = false;
            }


            if (!terms.checked) {

                showMessage(
                    message,
                    "Please accept the terms and conditions.",
                    "error"
                );

                valid = false;
            }


            if (!valid) {
                return;
            }


            button.disabled = true;

            button.textContent =
                "Creating Account...";


            /*
             * Amazon Cognito integration will
             * be added in the AWS phase.
             */


            setTimeout(() => {

                showMessage(
                    message,
                    "Your details are valid. Account creation will be connected to Amazon Cognito in the cloud integration phase.",
                    "success"
                );


                button.disabled = false;

                button.textContent =
                    "Create Account";

            }, 700);
        }
    );


    password.addEventListener(
        "input",
        updatePasswordStrength
    );
}


/* =========================================
   Initialize
   ========================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializePasswordToggle(
            "loginPassword",
            "loginPasswordToggle"
        );


        initializePasswordToggle(
            "registerPassword",
            "registerPasswordToggle"
        );


        initializeLogin();


        initializeRegistrationForm();


        updatePasswordStrength();

    }
);