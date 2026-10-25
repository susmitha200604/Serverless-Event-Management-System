/**
 * VEDHA 2026
 * Participant Registration
 *
 * Development stage:
 * Frontend validation + local demonstration
 *
 * Future stage:
 * Amazon Cognito + API Gateway + Lambda + DynamoDB
 */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("registerForm");

    const nameInput = document.getElementById("registerName");
    const emailInput = document.getElementById("registerEmail");
    const phoneInput = document.getElementById("registerPhone");
    const collegeInput = document.getElementById("registerCollege");

    const departmentInput =
        document.getElementById("registerDepartment");

    const yearInput =
        document.getElementById("registerYear");

    const passwordInput =
        document.getElementById("registerPassword");

    const confirmPasswordInput =
        document.getElementById("registerConfirmPassword");

    const termsInput =
        document.getElementById("registerTerms");

    const message =
        document.getElementById("registerMessage");

    const button =
        document.getElementById("registerButton");


    if (!form) {
        return;
    }


    /* =========================
       PASSWORD TOGGLE
       ========================= */

    function setupPasswordToggle(
        inputId,
        buttonId
    ) {

        const input =
            document.getElementById(inputId);

        const toggle =
            document.getElementById(buttonId);

        if (!input || !toggle) {
            return;
        }

        toggle.addEventListener("click", () => {

            const show =
                input.type === "password";

            input.type =
                show ? "text" : "password";

            toggle.textContent =
                show ? "Hide" : "Show";

        });
    }


    setupPasswordToggle(
        "registerPassword",
        "registerPasswordToggle"
    );

    setupPasswordToggle(
        "registerConfirmPassword",
        "registerConfirmPasswordToggle"
    );


    /* =========================
       HELPERS
       ========================= */

    function error(
        field,
        errorId,
        text
    ) {

        field.classList.add("input-error");

        const element =
            document.getElementById(errorId);

        if (element) {
            element.textContent = text;
        }
    }


    function clearErrors() {

        document
            .querySelectorAll(".form-error")
            .forEach(element => {
                element.textContent = "";
            });

        document
            .querySelectorAll(".input-error")
            .forEach(element => {
                element.classList.remove("input-error");
            });

        message.hidden = true;
        message.textContent = "";

    }


    function validEmail(value) {

        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            .test(value);

    }


    /* =========================
       FORM SUBMISSION
       ========================= */

    form.addEventListener("submit", event => {

        event.preventDefault();

        clearErrors();

        const name =
            nameInput.value.trim();

        const email =
            emailInput.value.trim();

        const phone =
            phoneInput.value.trim();

        const college =
            collegeInput.value.trim();

        const department =
            departmentInput.value;

        const year =
            yearInput.value;

        const password =
            passwordInput.value;

        const confirmPassword =
            confirmPasswordInput.value;


        let valid = true;


        /* Name */

        if (name.length < 3) {

            error(
                nameInput,
                "registerNameError",
                "Enter your full name."
            );

            valid = false;
        }


        /* Email */

        if (!validEmail(email)) {

            error(
                emailInput,
                "registerEmailError",
                "Enter a valid email address."
            );

            valid = false;
        }


        /* Phone */

        if (!/^[6-9]\d{9}$/.test(phone)) {

            error(
                phoneInput,
                "registerPhoneError",
                "Enter a valid 10-digit mobile number."
            );

            valid = false;
        }


        /* College */

        if (college.length < 2) {

            error(
                collegeInput,
                "registerCollegeError",
                "Enter your college or institution."
            );

            valid = false;
        }


        /* Department */

        if (!department) {

            error(
                departmentInput,
                "registerDepartmentError",
                "Select your department."
            );

            valid = false;
        }


        /* Year */

        if (!year) {

            error(
                yearInput,
                "registerYearError",
                "Select your year of study."
            );

            valid = false;
        }


        /* Password */

        if (password.length < 8) {

            error(
                passwordInput,
                "registerPasswordError",
                "Password must contain at least 8 characters."
            );

            valid = false;
        }


        /* Confirm password */

        if (
            password !== confirmPassword
        ) {

            error(
                confirmPasswordInput,
                "registerConfirmPasswordError",
                "Passwords do not match."
            );

            valid = false;
        }


        /* Terms */

        if (!termsInput.checked) {

            document.getElementById(
                "registerTermsError"
            ).textContent =
                "Please accept the terms and conditions.";

            valid = false;
        }


        if (!valid) {
            return;
        }


        /* =========================
           DEVELOPMENT REGISTRATION
           ========================= */

        button.disabled = true;

        button.textContent =
            "Creating Account...";


        const participant = {

            name,
            email,
            phone,
            college,
            department,
            year,

            role: "participant",

            createdAt:
                new Date().toISOString()

        };


        /*
         * Temporary development storage.
         *
         * This is NOT the final database.
         *
         * Later:
         *
         * Cognito → authentication
         * DynamoDB → participant profile
         */

        localStorage.setItem(
            "participantDemo",
            JSON.stringify(participant)
        );


        setTimeout(() => {

            message.hidden = false;

            message.classList.remove(
                "error-message"
            );

            message.classList.add(
                "success-message"
            );

            message.textContent =
                "Account created successfully. Redirecting to participant login...";


            button.textContent =
                "Account Created";


            setTimeout(() => {

                window.location.href =
                    "participant-login.html";

            }, 1200);

        }, 700);

    });

});