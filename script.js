// script.js — intercept the demo form's submit (#8) and manage the
// confirmation lifecycle (#16).
//
// The form has no action, so a "real" submit would navigate to "#",
// reload the page and silently wipe every field. This handler stops that,
// shows the role="status" confirmation, and resets the fields so the demo
// can be repeated. The confirmation clears automatically after 6 s or
// immediately once the user begins a fresh entry. Native constraint
// validation (required / type / min / max) is left untouched: the browser
// still blocks invalid submits before this runs.

(function () {
    "use strict";

    const form = document.getElementById("survey-form");
    const status = document.getElementById("submit-status");
    if (!form || !status) return;

    let hideTimer;

    function hideStatus() {
        if (status.hidden) return;
        window.clearTimeout(hideTimer);
        hideTimer = undefined;
        status.hidden = true;
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        hideStatus();
        form.reset();
        status.hidden = false;
        // Give the announcement a moment of visibility, then clear it if
        // the user has not already started a fresh entry (#16).
        window.clearTimeout(hideTimer);
        hideTimer = window.setTimeout(function () {
            hideTimer = undefined;
            status.hidden = true;
        }, 6000);
    });

    form.addEventListener("input", hideStatus);
    form.addEventListener("change", hideStatus);
})();
