"use strict";

document.addEventListener("DOMContentLoaded", async () => {

    /* =====================================================
       CONFIGURATION
    ====================================================== */

    const API_BASE_URL =
        "https://cy932e2zm3.execute-api.ap-south-1.amazonaws.com";


    /* =====================================================
       CHECK LOGIN
    ====================================================== */

    const isAuthenticated =
        sessionStorage.getItem(
            "participantAuthenticated"
        );

    if (isAuthenticated !== "true") {

        window.location.replace(
            "participant-login.html"
        );

        return;
    }


    /* =====================================================
       SESSION DATA
    ====================================================== */

    let participantName =
        sessionStorage.getItem(
            "participantName"
        ) || "";

    let participantEmail =
        sessionStorage.getItem(
            "participantEmail"
        ) || "";

    let participantId =
        sessionStorage.getItem(
            "participantId"
        ) || "";

    let participantPhone =
        sessionStorage.getItem(
            "participantPhone"
        ) || "";

    let participantCollege =
        sessionStorage.getItem(
            "participantCollege"
        ) || "";

    let participantDepartment =
        sessionStorage.getItem(
            "participantDepartment"
        ) || "";

    let participantCollegeId =
        sessionStorage.getItem(
            "participantCollegeId"
        ) || "";

   const accessToken =
    sessionStorage.getItem(
        "participantAccessToken"
    ) || "";


/* =====================================================
   ELEMENTS
===================================================== */

const logoutButton =
    document.getElementById(
        "participantLogoutButton"
    );
    /* =====================================================
       API REQUEST
    ====================================================== */

    async function apiRequest(
        endpoint,
        options = {}
    ) {

        const headers = {

            "Content-Type":
                "application/json",

            ...(options.headers || {})

        };


        /*
         * IMPORTANT:
         * /participant/profile uses JWT authorization.
         */

        if (accessToken) {

            headers.Authorization =
                `Bearer ${accessToken}`;

        }


        const response =
            await fetch(
                `${API_BASE_URL}${endpoint}`,
                {
                    ...options,
                    headers
                }
            );


        const text =
            await response.text();


        let data = {};

        try {

            data =
                text
                    ? JSON.parse(text)
                    : {};

        }
        catch {

            data = {
                message: text
            };

        }


        if (!response.ok) {

            console.error(
                `API Error ${response.status}:`,
                endpoint,
                data
            );

            throw new Error(
                data.message ||
                data.error ||
                `HTTP ${response.status}`
            );

        }


        return data;

    }


    /* =====================================================
       NORMALIZE API RESPONSE
    ====================================================== */

    function normalizeResponse(data) {

        if (
            data &&
            data.body !== undefined
        ) {

            if (
                typeof data.body ===
                "string"
            ) {

                try {

                    return JSON.parse(
                        data.body
                    );

                }
                catch {

                    return data;

                }

            }


            if (
                data.body &&
                typeof data.body === "object"
            ) {

                return data.body;

            }

        }


        return data;

    }


    /* =====================================================
       INITIALS
    ====================================================== */

    function getInitials(name) {

        const cleanName =
            String(name || "")
                .trim();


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
       SET TEXT SAFELY
    ====================================================== */

    function setText(
        id,
        value
    ) {

        const element =
            document.getElementById(id);


        if (element) {

            element.textContent =
                value || "—";

        }

    }


    /* =====================================================
       UPDATE PROFILE UI
    ====================================================== */

    function updateProfileUI() {

        const safeName =
            participantName ||
            "Participant";


        const safeEmail =
            participantEmail ||
            "—";


        const safeId =
            participantId ||
            "—";


        const safePhone =
            participantPhone ||
            "—";


        const safeCollege =
            participantCollege ||
            "Aditya University";


        const safeDepartment =
            participantDepartment ||
            "—";


        const safeCollegeId =
            participantCollegeId ||
            "—";


        const initials =
            getInitials(
                safeName
            );


        /* =================================================
           TOP BAR
        ================================================= */

        setText(
            "participantTopName",
            safeName
        );


        setText(
            "participantAvatar",
            initials
        );


        /* =================================================
           PROFILE HERO
        ================================================= */

        setText(
            "profileAvatar",
            initials
        );


        setText(
            "profileDisplayName",
            safeName
        );


        setText(
            "profileIdTop",
            safeId
        );


        /* =================================================
           PERSONAL INFORMATION
        ================================================= */

        setText(
            "profileName",
            safeName
        );


        setText(
            "profileEmail",
            safeEmail
        );


        setText(
            "profilePhone",
            safePhone
        );


        setText(
            "profileDepartment",
            safeDepartment
        );


        setText(
            "profileCollege",
            safeCollege
        );


        setText(
            "profileCollegeId",
            safeCollegeId
        );


        setText(
            "profileId",
            safeId
        );

    }


    /* =====================================================
       LOAD PARTICIPANT PROFILE
    ====================================================== */

    async function loadParticipantProfile() {

        try {

            console.log(
                "Loading participant profile..."
            );


            let data =
                await apiRequest(
                    "/participant/profile"
                );


            data =
                normalizeResponse(
                    data
                );


            console.log(
                "Participant profile response:",
                data
            );


            const participant =
                data?.participant ||
                data?.profile ||
                data;


            if (
                participant &&
                (
                    participant.name ||
                    participant.email ||
                    participant.participantId ||
                    participant.id
                )
            ) {


                /* =============================================
                   BASIC DETAILS
                ============================================== */

                participantName =
                    participant.name ||
                    participant.participantName ||
                    participantName ||
                    "Participant";


                participantEmail =
                    participant.email ||
                    participantEmail ||
                    "";


                participantId =
                    participant.participantId ||
                    participant.id ||
                    participantId ||
                    "";


                /* =============================================
                   PHONE
                ============================================== */

                participantPhone =
                    participant.phone ||
                    participant.mobile ||
                    participant.phoneNumber ||
                    participantPhone ||
                    "";


                /* =============================================
                   COLLEGE
                ============================================== */

                participantCollege =
                    participant.college ||
                    participant.collegeName ||
                    participant.university ||
                    participant.institution ||
                    participantCollege ||
                    "Aditya University";


                /* =============================================
                   DEPARTMENT
                ============================================== */

                participantDepartment =
                    participant.department ||
                    participant.branch ||
                    participant.course ||
                    participantDepartment ||
                    "";


                /* =============================================
                   COLLEGE ID / STUDENT ID
                ============================================== */

                participantCollegeId =
                    participant.collegeId ||
                    participant.studentId ||
                    participant.rollNumber ||
                    participant.registrationNumber ||
                    participantCollegeId ||
                    "";


                /* =============================================
                   UPDATE SESSION STORAGE
                ============================================== */

                sessionStorage.setItem(
                    "participantName",
                    participantName
                );

                sessionStorage.setItem(
                    "participantEmail",
                    participantEmail
                );

                sessionStorage.setItem(
                    "participantId",
                    participantId
                );

                sessionStorage.setItem(
                    "participantPhone",
                    participantPhone
                );

                sessionStorage.setItem(
                    "participantCollege",
                    participantCollege
                );

                sessionStorage.setItem(
                    "participantDepartment",
                    participantDepartment
                );

                sessionStorage.setItem(
                    "participantCollegeId",
                    participantCollegeId
                );

            }

        }
        catch (error) {

            console.error(
                "Unable to load participant profile:",
                error
            );

            /*
             * Keep existing sessionStorage data.
             * The profile page can still display
             * previously loaded participant details.
             */

        }


        /* =================================================
           ALWAYS UPDATE UI
        ================================================== */

        updateProfileUI();

    }
    



/* =====================================================
   LOGOUT FUNCTION
====================================================== */

function logoutParticipant() {

    const message = document.createElement("div");

    message.textContent = "Logging out...";

    message.style.position = "fixed";
    message.style.top = "24px";
    message.style.right = "24px";
    message.style.zIndex = "99999";
    message.style.padding = "14px 22px";
    message.style.background = "#172033";
    message.style.color = "#ffffff";
    message.style.borderRadius = "10px";
    message.style.fontSize = "14px";
    message.style.fontWeight = "600";
    message.style.boxShadow =
        "0 8px 25px rgba(0,0,0,0.18)";

    document.body.appendChild(message);

    const logoutButtons =
        document.querySelectorAll(
            "#participantLogoutButton"
        );

    logoutButtons.forEach(button => {

        button.disabled = true;
        button.style.opacity = "0.7";
        button.style.cursor = "not-allowed";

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
       INITIAL DISPLAY
    ====================================================== */

    /*
     * Show session data immediately.
     */

    updateProfileUI();


    /*
     * Then get latest profile data from backend.
     */

    await loadParticipantProfile();

});