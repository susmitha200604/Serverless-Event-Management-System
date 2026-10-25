
"use strict";

document.addEventListener("DOMContentLoaded", function () {
    const events = {
        "tech-quiz": {
            title: "Tech Quiz",
            category: "Technical",
            categoryClass: "technical",
            description: "Test your knowledge of programming, technology, computer science and emerging innovations.",
            date: "10 October 2026",
            time: "1:00 AM – 3:00 AM",
            venue: "Aditya University, DS Block, Seminar Hall",
            organizer: "Department of DS",
            capacity: 100,
            deadline: "09 October 2026",
            status: "Open",
            about: "Test your knowledge of programming, technology, computer science and emerging innovations."
        },
        "circuit-challenge": {
            title: "Circuit Challenge",
            category: "Technical",
            categoryClass: "technical",
            description: "Test your electrical and electronics skills by designing and troubleshooting practical circuits.",
            date: "10 October 2026",
            time: "10:00 AM – 1:00 AM",
            venue: "Aditya University, CV Raman Bhavan",
            organizer: "Department of EEE",
            capacity: 50,
            deadline: "09 October 2026",
            status: "Open",
            about: "Demonstrate your electrical and electronics knowledge through practical circuit design and troubleshooting."
        },
        "web-design-challenge": {
            title: "Web Design Challenge",
            category: "Creative",
            categoryClass: "creative",
            description: "Design and develop a creative responsive website based on a given theme within a limited time.",
            date: "11 October 2026",
            time: "10:00 AM – 4:00 AM",
            venue: "Aditya University, James Watt Bhavan",
            organizer: "Department of CSE",
            capacity: 56,
            deadline: "09 October 2026",
            status: "Open",
            about: "Design a responsive website and demonstrate your creativity and web development skills."
        },
        "treasure-hunt": {
            title: "Treasure Hunt",
            category: "Fun & Games",
            categoryClass: "fun",
            description: "Solve clues, complete challenges and race against time in an exciting campus treasure hunt.",
            date: "11 October 2026",
            time: "10:00 AM – 12:00 PM",
            venue: "Aditya University, Cotton Bhavan",
            organizer: "Department of ECE",
            capacity: 76,
            deadline: "10 October 2026",
            status: "Open",
            about: "Use teamwork, observation and logical thinking to solve clues and complete the campus treasure hunt."
        },
        "debate-competition": {
            title: "Debate Competition",
            category: "Literary",
            categoryClass: "literary",
            description: "Express your ideas, build strong arguments and engage in an exciting debate on current topics.",
            date: "10 October 2026",
            time: "9:30 AM – 11:00 AM",
            venue: "Aditya University, BGB Room No: 208",
            organizer: "Literary Club",
            capacity: 50,
            deadline: "09 October 2026",
            status: "Closed",
            about: "Present arguments clearly, listen to opposing viewpoints and demonstrate your communication skills."
        },
        "ai-innovation-challenge": {
            title: "AI Innovation Challenge",
            category: "Technical",
            categoryClass: "technical",
            description: "Develop and present an innovative AI-based solution to a real-world problem.",
            date: "10 October 2026",
            time: "1:00 AM – 4:00 AM",
            venue: "Aditya University, Ramanujan Bhavan - 111",
            organizer: "Department of CSE",
            capacity: 66,
            deadline: "09 October 2026",
            status: "Open",
            about: "Develop and explain an AI-based idea that addresses a practical real-world problem."
        },
        "ppt-presentation": {
            title: "PPT Presentation",
            category: "Creative",
            categoryClass: "creative",
            description: "Present innovative ideas, solutions and concepts before a panel of judges.",
            date: "10 October 2026",
            time: "11:00 AM – 1:00 AM",
            venue: "Aditya University, Main Block, Seminar Hall",
            organizer: "Department of AIML",
            capacity: 60,
            deadline: "09 October 2026",
            status: "Open",
            about: "Present your ideas using clear slides and confident communication before the judging panel."
        },
        "photography-contest-2026": {
            title: "Photography Contest 2026",
            category: "Creative",
            categoryClass: "creative",
            description: "A creative photography competition for students to showcase their photography skills.",
            date: "11 October 2026",
            time: "11:00 AM – 2:00 AM",
            venue: "Aditya University, Main Auditorium",
            organizer: "Department of CSE",
            capacity: 60,
            deadline: "09 October 2026",
            status: "Open",
            about: "Showcase your creativity by capturing and presenting photographs that communicate a story or idea."
        },
        "poster-design-challenge": {
            title: "Poster Design Challenge",
            category: "Creative",
            categoryClass: "creative",
            description: "Showcase creativity by designing an original poster based on a given theme.",
            date: "10 October 2026",
            time: "2:00 AM – 4:00 AM",
            venue: "Aditya University, BB Room No: 211",
            organizer: "Creative Arts Club",
            capacity: 60,
            deadline: "09 October 2026",
            status: "Open",
            about: "Design an original poster that communicates the assigned theme using creativity and visual elements."
        },
        "go-karting-challenge": {
            title: "Go-Karting Challenge",
            category: "Fun & Games",
            categoryClass: "fun",
            description: "Experience speed, control and competition in an exciting go-karting challenge designed for students.",
            date: "11 October 2026",
            time: "10:00 AM – 12:00 PM",
            venue: "Aditya University, KLB",
            organizer: "Department of Mechanical Engineering",
            capacity: 27,
            deadline: "10 October 2026",
            status: "Open",
            about: "Take part in a supervised go-karting challenge while following the safety requirements set by the organizers."
        },
        "code-sprint-2026": {
            title: "Code Sprint 2026",
            category: "Technical",
            categoryClass: "technical",
            description: "A coding competition where participants solve programming challenges and showcase their problem-solving skills.",
            date: "10 October 2026",
            time: "10:00 AM – 4:00 AM",
            venue: "Aditya University, RTB, Seminar Hall",
            organizer: "Department of CSE",
            capacity: 100,
            deadline: "09 October 2026",
            status: "Closed",
            about: "Solve programming challenges and demonstrate coding ability, logical thinking and problem-solving skills."
        }
    };

    const params = new URLSearchParams(window.location.search);
    const eventId = params.get("event");
    const event = events[eventId];

    function setText(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    }

    if (!event) {
        setText("eventTitle", "Event Not Found");
        setText("eventDescription", "Please return to Explore Events and select an available event.");
        setText("eventAbout", "No details are available for this event.");
        setText("eventCategory", "NOT FOUND");
        setText("eventCategoryText", "Not found");

        const registerButton = document.getElementById("eventRegistrationButton");
        if (registerButton) registerButton.hidden = true;

        document.title = "Event Not Found | VEDA 2026";
        return;
    }

    setText("eventTitle", event.title);
    setText("eventDescription", event.description);
    setText("eventDate", event.date);
    setText("eventTime", event.time);
    setText("eventVenue", event.venue);
    setText("eventCategoryText", event.category);
    setText("eventAbout", event.about);

    setText("eventOrganizer", event.organizer);
    setText("eventCapacity", event.capacity + " participants");
    setText("eventDeadline", event.deadline);
    setText("eventStatus", event.status);
    setText("registrationDeadline", event.deadline);

    const categoryElement = document.getElementById("eventCategory");
    if (categoryElement) {
        categoryElement.textContent = event.category.toUpperCase();
        categoryElement.className = "event-category " + event.categoryClass;
    }

    const statusElement = document.getElementById("eventStatus");
    if (statusElement) {
        statusElement.classList.add(
            event.status === "Open" ? "status-open" : "status-closed"
        );
    }

    const rules = [
        "Read the event instructions before participating.",
        "Follow the schedule and instructions given by the organizers.",
        "Maintain appropriate conduct throughout the event.",
        "The event judges' or coordinators' decision will be final."
    ];

    const rulesElement = document.getElementById("eventRules");
    if (rulesElement) {
        rulesElement.replaceChildren();
        rules.forEach(function (rule) {
            const item = document.createElement("li");
            item.textContent = rule;
            rulesElement.appendChild(item);
        });
    }

    const badge = document.getElementById("registrationBadge");
    const button = document.getElementById("eventRegistrationButton");

    if (event.status === "Closed") {
        setText("registrationBadge", "REGISTRATION CLOSED");
        setText("registrationHeading", "Registration is closed");
        setText("registrationDescription", "Registration for this event is currently closed.");
        setText("registrationNote", "Please explore other events that are open for registration.");

        if (button) button.hidden = true;
        if (badge) badge.classList.remove("event-open");
    } else {
        setText("registrationBadge", "REGISTRATION OPEN");
        setText("registrationHeading", "Ready to participate?");
        setText("registrationDescription", "Register for this event and become a part of VEDA 2026.");
        setText("registrationNote", "Login or create a participant account to continue registration.");

        if (button) {
            button.hidden = false;
            button.href = "participant/pages/participant-login.html";
            button.textContent = "Register for Event";
        }
    }

    document.title = event.title + " | VEDA 2026";
});
