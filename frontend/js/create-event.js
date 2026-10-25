"use strict";

document.addEventListener("DOMContentLoaded", () => {

const API_BASE_URL =
    "https://cy932e2zm3.execute-api.ap-south-1.amazonaws.com";

const EVENTS_API =
    `${API_BASE_URL}/events`;
const form = document.getElementById("createEventForm");

if (!form) {
    console.error("Create Event form not found.");
    return;
}

/* ==========================================
   API CONFIGURATION
========================================== */




/* ==========================================
   FORM ELEMENTS
========================================== */

const eventName =
    document.getElementById("eventName");

const description =
    document.getElementById("eventDescription");

const category =
    document.getElementById("eventCategory");

const status =
    document.getElementById("eventStatus");

const startDate =
    document.getElementById("eventStartDate");

const endDate =
    document.getElementById("eventEndDate");

const capacity =
    document.getElementById("eventCapacity");

const startTime =
    document.getElementById("startTime");

const endTime =
    document.getElementById("endTime");

const venue =
    document.getElementById("eventVenue");

const organizer =
    document.getElementById("eventOrganizer");

const registrationDeadline =
    document.getElementById("registrationDeadline");

const formMessage =
    document.getElementById("formMessage");


/* ==========================================
   EDIT MODE
========================================== */

const editData =
    localStorage.getItem("editEvent");

let editMode = false;
let editingEventId = null;
let previousEvent = null;

if (editData) {

    try {

        previousEvent = JSON.parse(editData);

        editMode = true;

        editingEventId =
            previousEvent.eventId ||
            previousEvent.id ||
            null;

        if (eventName) {
            eventName.value =
                previousEvent.eventName ||
                previousEvent.name ||
                "";
        }

        if (description) {
            description.value =
                previousEvent.description || "";
        }

        if (category) {
            category.value =
                previousEvent.category || "";
        }

        if (status) {
            status.value =
                previousEvent.registrationStatus ||
                previousEvent.status ||
                "open";
        }

        if (startDate) {
            startDate.value =
                previousEvent.startDate ||
                previousEvent.date ||
                "";
        }

        if (endDate) {
            endDate.value =
                previousEvent.endDate ||
                previousEvent.date ||
                previousEvent.startDate ||
                "";
        }

        if (capacity) {
            capacity.value =
                previousEvent.capacity || "";
        }

        if (startTime) {
            startTime.value =
                previousEvent.startTime ||
                previousEvent.time ||
                "";
        }

        if (endTime) {
            endTime.value =
                previousEvent.endTime || "";
        }

        if (venue) {
            venue.value =
                previousEvent.venue || "";
        }

        if (organizer) {
            organizer.value =
                previousEvent.organizer || "";
        }

        if (registrationDeadline) {
            registrationDeadline.value =
                previousEvent.registrationDeadline || "";
        }

        const heading =
            document.querySelector(
                ".dashboard-topbar h1"
            );

        if (heading) {
            heading.textContent = "Edit Event";
        }

        const submitButton =
            form.querySelector(
                'button[type="submit"]'
            );

        if (submitButton) {
            submitButton.textContent =
                "Update Event";
        }

    } catch (error) {

        console.error(
            "Error loading edit event:",
            error
        );

        localStorage.removeItem("editEvent");
        previousEvent = null;
    }
}


/* ==========================================
   SHOW MESSAGE
========================================== */

function showMessage(message, type) {

    if (!formMessage) {
        console.log(message);
        return;
    }

    formMessage.hidden = false;
    formMessage.textContent = message;
    formMessage.className =
        `form-message ${type}`;

    formMessage.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}


/* ==========================================
   TIME → MINUTES
========================================== */

function timeToMinutes(time) {

    if (!time) {
        return null;
    }

    const parts = time.split(":");

    if (parts.length < 2) {
        return null;
    }

    const hour = Number(parts[0]);
    const minute = Number(parts[1]);

    if (
        Number.isNaN(hour) ||
        Number.isNaN(minute)
    ) {
        return null;
    }

    return (hour * 60) + minute;
}


/* ==========================================
   TIME DISPLAY
========================================== */

function formatTime12Hour(time) {

    if (!time) {
        return "";
    }

    const parts = time.split(":");

    if (parts.length < 2) {
        return time;
    }

    let hour = Number(parts[0]);
    const minute = parts[1];

    const period =
        hour >= 12 ? "PM" : "AM";

    hour = hour % 12 || 12;

    return `${hour}:${minute} ${period}`;
}


/* ==========================================
   FORM SUBMIT
========================================== */

form.addEventListener(
    "submit",
    async (event) => {

        event.preventDefault();

        /* =================================
           GET VALUES
        ================================= */

        const name =
            eventName ? eventName.value.trim() : "";

        const eventDescription =
            description
                ? description.value.trim()
                : "";

        const eventCategory =
            category ? category.value : "";

        const eventStatus =
            status ? status.value : "";

        const eventStartDate =
            startDate ? startDate.value : "";

        const eventEndDate =
            endDate ? endDate.value : eventStartDate;

        const eventCapacity =
            capacity ? capacity.value : "";

        const eventStartTime =
            startTime ? startTime.value : "";

        const eventEndTime =
            endTime ? endTime.value : "";

        const eventVenue =
            venue ? venue.value.trim() : "";

        const eventOrganizer =
            organizer ? organizer.value.trim() : "";

        const deadline =
            registrationDeadline
                ? registrationDeadline.value
                : "";


        /* =================================
           REQUIRED VALIDATION
        ================================= */

        if (
            !name ||
            !eventDescription ||
            !eventCategory ||
            !eventStatus ||
            !eventStartDate ||
            !eventEndDate ||
            !eventCapacity ||
            !eventStartTime ||
            !eventEndTime ||
            !eventVenue ||
            !eventOrganizer ||
            !deadline
        ) {

            showMessage(
                "Please complete all required event details.",
                "error"
            );

            return;
        }


        /* =================================
           DATE VALIDATION
        ================================= */

        if (eventEndDate < eventStartDate) {

            showMessage(
                "End date cannot be before the start date.",
                "error"
            );

            return;
        }


        /* =================================
           REGISTRATION DEADLINE
        ================================= */

        if (deadline > eventStartDate) {

            showMessage(
                "Registration deadline cannot be after the event start date.",
                "error"
            );

            return;
        }


        /* =================================
           TIME VALIDATION
        ================================= */

        /* =================================
   TIME VALIDATION
================================= */

if (!eventStartTime || !eventEndTime) {

    showMessage(
        "Please select both start time and end time.",
        "error"
    );

    return;
}


        /* =================================
           CAPACITY VALIDATION
        ================================= */

        const numericCapacity =
            Number(eventCapacity);

        if (
            !Number.isInteger(numericCapacity) ||
            numericCapacity <= 0
        ) {

            showMessage(
                "Maximum participants must be a valid number greater than 0.",
                "error"
            );

            return;
        }


        /* =================================
           EVENT ID
        ================================= */

        const eventId =
            editMode && editingEventId
                ? editingEventId
                : `EVT-${Date.now()}`;


        /* =================================
           AVAILABLE SEATS
        ================================= */

        let availableSeats =
            numericCapacity;

        if (
            editMode &&
            previousEvent &&
            previousEvent.availableSeats !== undefined
        ) {

            const oldCapacity =
                Number(previousEvent.capacity);

            const oldAvailableSeats =
                Number(previousEvent.availableSeats);

            const registeredCount =
                Math.max(
                    0,
                    oldCapacity - oldAvailableSeats
                );

            availableSeats =
                Math.max(
                    0,
                    numericCapacity - registeredCount
                );
        }


        /* =================================
           EVENT DATA
        ================================= */

        const eventData = {

            eventId: eventId,

            eventName: name,

            description: eventDescription,

            category: eventCategory,

            date: eventStartDate,

            startDate: eventStartDate,

            endDate: eventEndDate,

            startTime: eventStartTime,

            endTime: eventEndTime,

            time: eventStartTime,

            venue: eventVenue,

            organizer: eventOrganizer,

            registrationDeadline: deadline,

            capacity: numericCapacity,

            availableSeats: availableSeats,

            registrationStatus: eventStatus,

            status: eventStatus,

            updatedAt:
                new Date().toISOString(),

            createdAt:
                previousEvent &&
                previousEvent.createdAt
                    ? previousEvent.createdAt
                    : new Date().toISOString()
        };


        /* =================================
           AUTHENTICATION
        ================================= */

        const accessToken =
            sessionStorage.getItem(
                "cognitoAccessToken"
            );

        if (!accessToken) {

            showMessage(
                "Your admin session has expired. Please sign in again.",
                "error"
            );

            return;
        }


        /* =================================
           AWS REQUEST
        ================================= */

        try {

            showMessage(
                editMode
                    ? "Updating event..."
                    : "Creating event...",
                "success"
            );

            const response =
                await fetch(
                    EVENTS_API,
                    {
                        method:
                            editMode
                                ? "PUT"
                                : "POST",

                        headers: {

                            "Content-Type":
                                "application/json",

                            "Authorization":
                                `Bearer ${accessToken}`
                        },

                        body:
                            JSON.stringify(eventData)
                    }
                );

            const result =
                await response.json();

            console.log(
                "AWS response:",
                result
            );


            if (!response.ok) {

                throw new Error(
                    result.error ||
                    result.message ||
                    "AWS request failed."
                );
            }


            showMessage(
                editMode
                    ? "Event updated successfully in AWS."
                    : "Event created successfully in AWS.",
                "success"
            );


            localStorage.removeItem(
                "editEvent"
            );


            setTimeout(
                () => {

                    window.location.href =
                        "admin-events.html";

                },
                1200
            );

        } catch (error) {

            console.error(
                "AWS Event Error:",
                error
            );

            showMessage(
                error.message ||
                "Failed to save event to AWS.",
                "error"
            );
        }
    }
);

});
