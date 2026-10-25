
"use strict";

document.addEventListener("DOMContentLoaded", function () {
    const searchInput = document.getElementById("eventSearch");
    const dayFilter = document.getElementById("dayFilter");
    const categoryFilter = document.getElementById("categoryFilter");
    const countLabel = document.getElementById("eventCount");
    const resultsTitle = document.getElementById("eventResultsTitle");
    const noEvents = document.getElementById("noEvents");

    const resetButtons = [
        document.getElementById("resetFiltersTop"),
        document.getElementById("resetFiltersEmpty")
    ].filter(Boolean);

    const cards = Array.from(
        document.querySelectorAll(".event-card[data-day]")
    );

    const sections = Array.from(
        document.querySelectorAll(".event-day-section[data-day-section]")
    );

    if (!searchInput || !dayFilter || !categoryFilter || !countLabel) {
        console.error(
            "Event filters: Required HTML elements were not found."
        );
        return;
    }

    const categoryNames = {
        all: "All Categories",
        technical: "Technical",
        cultural: "Cultural",
        creative: "Creative",
        fun: "Fun & Games",
        sports: "Sports",
        literary: "Literary"
    };

    const dayNames = {
        all: "All Events",
        day1: "Day 1 Events",
        day2: "Day 2 Events"
    };

    function filterEvents() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        const selectedDay = dayFilter.value;
        const selectedCategory = categoryFilter.value;

        let visibleCount = 0;

        cards.forEach(function (card) {
            const searchableText = [
                card.dataset.name || "",
                card.dataset.search || "",
                card.textContent || ""
            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(searchTerm);

            const matchesDay =
                selectedDay === "all" ||
                card.dataset.day === selectedDay;

            const matchesCategory =
                selectedCategory === "all" ||
                card.dataset.category === selectedCategory;

            const shouldShow =
                matchesSearch && matchesDay && matchesCategory;

            card.hidden = !shouldShow;

            if (shouldShow) {
                visibleCount++;
            }
        });

        sections.forEach(function (section) {
            const visibleCards = section.querySelectorAll(
                ".event-card[data-day]:not([hidden])"
            );

            section.hidden = visibleCards.length === 0;
        });

        countLabel.textContent =
            visibleCount +
            (visibleCount === 1 ? " Event" : " Events");

        if (resultsTitle) {
            let heading = dayNames[selectedDay] || "All Events";

            if (selectedCategory !== "all") {
                heading +=
                    " · " +
                    (categoryNames[selectedCategory] ||
                        selectedCategory);
            }

            if (searchTerm) {
                heading += " · Search Results";
            }

            resultsTitle.textContent = heading;
        }

        if (noEvents) {
            noEvents.hidden = visibleCount !== 0;
        }
    }

    searchInput.addEventListener("input", filterEvents);
    dayFilter.addEventListener("change", filterEvents);
    categoryFilter.addEventListener("change", filterEvents);

    resetButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            searchInput.value = "";
            dayFilter.value = "all";
            categoryFilter.value = "all";

            filterEvents();
            searchInput.focus();
        });
    });

    filterEvents();
    console.log("Event cards found:", cards.length);
console.log("Filter script loaded successfully");
});
