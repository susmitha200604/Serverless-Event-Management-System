"use strict";

document.addEventListener("DOMContentLoaded", function () {

    console.log("PARTICIPANT AUTH JS LOADED");

    // =====================================================
    // API CONFIGURATION
    // =====================================================

    const API_BASE_URL =
        "https://cy932e2zm3.execute-api.ap-south-1.amazonaws.com";


    // =====================================================
    // GET FORM
    // =====================================================

    const form =
        document.getElementById("participantRegisterForm");

    if (!form) {
        console.error("Registration form not found.");
        return;
    }


    // =====================================================
    // GET INPUT ELEMENTS
    // =====================================================

    const nameInput =
        document.getElementById("participantName");

    const emailInput =
        document.getElementById("participantEmail");

    const phoneInput =
        document.getElementById("participantPhone");

    const collegeInput =
        document.getElementById("participantCollege");

    const departmentInput =
        document.getElementById("participantDepartment");

    const collegeIdInput =
        document.getElementById("participantCollegeId");

    const passwordInput =
        document.getElementById("participantPassword");

    const confirmPasswordInput =
        document.getElementById("participantConfirmPassword");

    const message =
        document.getElementById("participantRegisterMessage");

    const submitButton =
        document.getElementById("participantRegisterButton");

    const passwordToggle =
        document.getElementById("participantPasswordToggle");

    const confirmPasswordToggle =
        document.getElementById("participantConfirmPasswordToggle");

    const successAction =
        document.getElementById("participantSuccessAction");

    const continueLoginButton =
        document.getElementById("participantContinueLoginButton");


    // =====================================================
    // CHECK ELEMENTS
    // =====================================================

    if (
        !nameInput ||
        !emailInput ||
        !phoneInput ||
        !collegeInput ||
        !departmentInput ||
        !collegeIdInput ||
        !passwordInput ||
        !confirmPasswordInput ||
        !submitButton ||
        !message
    ) {
        console.error("Some registration elements are missing.");
        return;
    }


    // =====================================================
    // SHOW MESSAGE
    // =====================================================

    function showMessage(text, type) {

        message.hidden = false;

        message.textContent = text;

        message.className =
            "participant-form-message " + type;

        message.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        console.log("PAGE MESSAGE:", text);
    }


    // =====================================================
    // CLEAR MESSAGE
    // =====================================================

    function clearMessage() {

        message.hidden = true;

        message.textContent = "";

        message.className =
            "participant-form-message";
    }


    // =====================================================
    // PASSWORD SHOW / HIDE
    // =====================================================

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


    // =====================================================
    // CONFIRM PASSWORD SHOW / HIDE
    // =====================================================

    if (confirmPasswordToggle) {

        confirmPasswordToggle.addEventListener(
            "click",
            function () {

                if (
                    confirmPasswordInput.type ===
                    "password"
                ) {

                    confirmPasswordInput.type = "text";

                    confirmPasswordToggle.textContent =
                        "Hide";

                } else {

                    confirmPasswordInput.type =
                        "password";

                    confirmPasswordToggle.textContent =
                        "Show";
                }

            }
        );
    }


    // =====================================================
    // EMAIL VALIDATION
    // =====================================================

    function isValidEmail(email) {

        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }


    // =====================================================
    // PHONE VALIDATION
    // =====================================================

    function isValidPhone(phone) {

        return /^[0-9]{10}$/.test(phone);
    }


    // =====================================================
    // FORM SUBMIT
    // =====================================================

    form.addEventListener("submit", async function (event) {

        // VERY IMPORTANT
        // Stop normal HTML form submission
        event.preventDefault();

        console.log("==============================");
        console.log("SUBMIT BUTTON CLICKED");
        console.log("==============================");

        clearMessage();


        // =================================================
        // READ FORM VALUES
        // =================================================

        const name =
            nameInput.value.trim();

        const email =
            emailInput.value.trim().toLowerCase();

        const phone =
            phoneInput.value.replace(/\D/g, "");

        const college =
            collegeInput.value.trim();

        const department =
            departmentInput.value.trim();

        const collegeId =
            collegeIdInput.value.trim();

        const password =
            passwordInput.value;

        const confirmPassword =
            confirmPasswordInput.value;


        console.log("FORM VALUES READ:", {
            name: name,
            email: email,
            phone: phone,
            college: college,
            department: department,
            collegeId: collegeId
        });


        // =================================================
        // REQUIRED FIELD VALIDATION
        // =================================================

        if (
            !name ||
            !email ||
            !phone ||
            !college ||
            !department ||
            !collegeId ||
            !password ||
            !confirmPassword
        ) {

            showMessage(
                "Please complete all required fields.",
                "error"
            );

            return;
        }


        // =================================================
        // NAME VALIDATION
        // =================================================

        if (name.length < 3) {

            showMessage(
                "Please enter your full name.",
                "error"
            );

            nameInput.focus();

            return;
        }


        // =================================================
        // EMAIL VALIDATION
        // =================================================

        if (!isValidEmail(email)) {

            showMessage(
                "Please enter a valid email address.",
                "error"
            );

            emailInput.focus();

            return;
        }


        // =================================================
        // PHONE VALIDATION
        // =================================================

        if (!isValidPhone(phone)) {

            showMessage(
                "Please enter a valid 10-digit phone number.",
                "error"
            );

            phoneInput.focus();

            return;
        }


        // =================================================
        // COLLEGE VALIDATION
        // =================================================

        if (college.length < 2) {

            showMessage(
                "Please enter your college or university name.",
                "error"
            );

            collegeInput.focus();

            return;
        }


        // =================================================
        // DEPARTMENT VALIDATION
        // =================================================

        if (!department) {

            showMessage(
                "Please select your department.",
                "error"
            );

            departmentInput.focus();

            return;
        }


        // =================================================
        // COLLEGE ID VALIDATION
        // =================================================

        if (collegeId.length < 2) {

            showMessage(
                "Please enter your college ID.",
                "error"
            );

            collegeIdInput.focus();

            return;
        }


        // =================================================
        // PASSWORD VALIDATION
        // =================================================

        if (password.length < 8) {

            showMessage(
                "Password must contain at least 8 characters.",
                "error"
            );

            passwordInput.focus();

            return;
        }


        // =================================================
        // PASSWORD MATCH
        // =================================================

        if (password !== confirmPassword) {

            showMessage(
                "Passwords do not match.",
                "error"
            );

            confirmPasswordInput.focus();

            return;
        }


        // =================================================
        // DISABLE BUTTON
        // =================================================

        submitButton.disabled = true;

        submitButton.textContent =
            "Creating Account...";


        // =================================================
        // CREATE PARTICIPANT ID
        // =================================================

        const participantId =
            "PART-" + Date.now();


        // =================================================
        // PARTICIPANT DATA
        // =================================================

        const participantData = {

            participantId: participantId,

            name: name,

            email: email,

            password: password,

            phone: phone,

            college: college,

            department: department,

            collegeId: collegeId,

            registeredEvents: []

        };


        console.log(
            "PARTICIPANT DATA TO SEND:",
            participantData
        );


        // =================================================
        // API URL
        // =================================================

        const apiUrl =
            API_BASE_URL + "/participants";

        console.log(
            "POST URL:",
            apiUrl
        );


        // =================================================
        // SEND TO API
        // =================================================

        try {

            const response =
                await fetch(
                    apiUrl,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify(
                                participantData
                            )
                    }
                );


            // =================================================
            // GET RAW RESPONSE
            // =================================================

            const responseText =
                await response.text();


            console.log(
                "HTTP STATUS:",
                response.status
            );

            console.log(
                "RAW API RESPONSE:",
                responseText
            );


            // =================================================
            // PARSE RESPONSE
            // =================================================

            let data = {};

            if (responseText) {

                try {

                    data =
                        JSON.parse(
                            responseText
                        );

                } catch (parseError) {

                    console.error(
                        "JSON PARSE ERROR:",
                        parseError
                    );

                    console.error(
                        "SERVER RESPONSE:",
                        responseText
                    );

                    throw new Error(
                        "Server returned an invalid response."
                    );
                }
            }


            console.log(
                "PARSED API RESPONSE:",
                data
            );


            // =================================================
            // API ERROR
            // =================================================

            if (!response.ok) {

                const errorMessage =
                    data.message ||
                    data.error ||
                    "Unable to create participant account. HTTP " +
                    response.status;


                showMessage(
                    "Registration failed: " +
                    errorMessage,
                    "error"
                );


                submitButton.disabled =
                    false;

                submitButton.textContent =
                    "Create Participant Account";

                return;
            }


            // =================================================
            // SUCCESS
            // =================================================

            console.log(
                "API REQUEST SUCCESSFUL"
            );


            const createdParticipant =
                data.participant ||
                data;


            const finalParticipantId =
                createdParticipant &&
                createdParticipant.participantId
                    ? createdParticipant.participantId
                    : participantId;


            console.log(
                "PARTICIPANT CREATED SUCCESSFULLY"
            );

            console.log(
                "PARTICIPANT ID:",
                finalParticipantId
            );


            // =================================================
            // SAVE SESSION INFORMATION
            // =================================================

            sessionStorage.setItem(
                "participantId",
                finalParticipantId
            );

            sessionStorage.setItem(
                "participantEmail",
                email
            );

            sessionStorage.setItem(
                "participantName",
                name
            );

            sessionStorage.setItem(
                "participantPhone",
                phone
            );

            sessionStorage.setItem(
                "participantCollege",
                college
            );

            sessionStorage.setItem(
                "participantDepartment",
                department
            );

            sessionStorage.setItem(
                "participantCollegeId",
                collegeId
            );


            // =================================================
            // DO NOT MARK AS LOGGED IN
            // =================================================

            sessionStorage.removeItem(
                "participantAuthenticated"
            );


            // =================================================
            // SUCCESS MESSAGE
            // =================================================

            showMessage(
                "Account created successfully! Participant ID: " +
                finalParticipantId +
                ". You can now sign in.",
                "success"
            );


            // =================================================
            // CHANGE BUTTON
            // =================================================

            submitButton.disabled = false;

            submitButton.textContent =
                "Account Created ✓";


            // =================================================
            // SHOW CONTINUE TO LOGIN
            // =================================================

            if (successAction) {

                successAction.hidden = false;
            }


            // =================================================
            // CONTINUE LOGIN BUTTON
            // =================================================

            if (continueLoginButton) {

                continueLoginButton.onclick =
                    function () {

                        window.location.href =
                            "participant-login.html";
                    };
            }


            // =================================================
            // IMPORTANT
            // DO NOT RESET THE FORM
            // =================================================

            // form.reset() intentionally NOT used.

        } catch (error) {

            console.error(
                "PARTICIPANT REGISTRATION ERROR:",
                error
            );


            showMessage(
                "Registration failed: " +
                (
                    error.message ||
                    "Unable to connect to the server."
                ),
                "error"
            );


            submitButton.disabled =
                false;

            submitButton.textContent =
                "Create Participant Account";
        }

    });

});