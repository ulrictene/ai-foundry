

"use strict";

/* =========================================================
   1. CONFIGURATION
========================================================= */

const CRITERIA = [
    {
        id: "sa",
        name: "Strategic alignment",
        weight: 25,
        help: "5 = strongly supports university priorities, 1 = little or no link."
    },
    {
        id: "bp",
        name: "Benefit potential",
        weight: 25,
        help: "5 = large staff-time or quality benefit, 1 = very small."
    },
    {
        id: "cx",
        name: "Complexity",
        weight: 20,
        help: "5 = very simple to build, 1 = very complex."
    },
    {
        id: "rr",
        name: "Resource requirements",
        weight: 15,
        help: "5 = very little funding or staff time needed, 1 = heavy."
    },
    {
        id: "sv",
        name: "Speed to value",
        weight: 15,
        help: "5 = benefit within weeks, 1 = only after a long time."
    }
];

const STATUSES = {
    submitted: ["Submitted", "We have received your request. A Digital Project Manager will review it."],
    in_review: ["In review", "The Foundry is assessing your request."],
    escalated: ["Escalated to Foundry leadership", "Your request needs a decision from Foundry leadership."],
    approved: ["Approved", "Your request has been approved and will move into delivery planning."],
    deferred: ["Deferred", "Your request is not being taken forward right now. It may be revisited."],
    declined: ["Declined", "Your request will not be taken forward."],
    duplicate: ["Duplicate of another request", "Your request matches another one, so they are being handled together."],
    in_delivery: ["In delivery", "A solution is being built."],
    delivered: ["Delivered", "The solution has been delivered."]
};

const DECISIONS = {
    approved: "Approve",
    deferred: "Defer",
    declined: "Decline",
    escalated: "Escalate to Foundry leadership",
    duplicate: "Mark as duplicate"
};

const YES_NO_UNSURE = {
    yes: "Yes",
    no: "No",
    unsure: "I am not sure"
};

const SOURCES = {
    staff: "Submitted directly by me",
    workshop: "Raised in a workshop or team conversation",
    hackathon: "Raised at a hackathon"
};

const QUEUE_ROLES = [
    "Digital Project Manager",
    "AI Foundry Engineer",
    "Foundry leadership"
];

const DASHBOARD_ROLES = [
    "Digital Project Manager",
    "Foundry leadership",
    "Finance and Infrastructure Panel"
];

const USERS = [
    { id: "priya", name: "Priya Shah", role: "Staff requester" },
    { id: "tom", name: "Tom Okafor", role: "Staff requester" },
    { id: "dana", name: "Dana Whitfield", role: "Digital Project Manager" },
    { id: "sam", name: "Sam Ellery", role: "AI Foundry Engineer" },
    { id: "lee", name: "Lee Mensah", role: "Foundry leadership" },
    { id: "farah", name: "Farah Nasser", role: "Finance and Infrastructure Panel" }
];


/* =========================================================
   2. SAMPLE DATA
========================================================= */

function createSampleRequests() {
    return [
        {
            id: 1,
            title: "Automate room booking confirmation emails",
            desc: "Estates staff copy booking details from the booking system into confirmation emails by hand for every room booking.",
            team: "Estates",
            src: "staff",
            pd: "yes",
            fd: "no",
            by: "priya",
            status: "submitted",
            next: "A Digital Project Manager will review your request.",
            date: "2026-11-02",
            a: {},
            advice: "",
            dec: null
        },
        {
            id: 2,
            title: "Automatic confirmation emails for room bookings",
            desc: "Idea from a team workshop: stop typing confirmation emails for room bookings and send them automatically.",
            team: "Estates",
            src: "workshop",
            pd: "unsure",
            fd: "no",
            by: "tom",
            status: "submitted",
            next: "A Digital Project Manager will review your request.",
            date: "2026-11-04",
            a: {},
            advice: "",
            dec: null
        },
        {
            id: 3,
            title: "Triage student extension requests",
            desc: "Student Records read every extension request and sort it by type before passing it on, about 120 requests a month.",
            team: "Student Records",
            src: "staff",
            pd: "yes",
            fd: "no",
            by: "priya",
            status: "approved",
            next: "The Foundry Engineer will scope a first build.",
            date: "2026-10-20",
            a: {
                sa: 4,
                bp: 5,
                cx: 3,
                rr: 4,
                sv: 4
            },
            advice: "Feasible with existing tools. Needs a data protection check.",
            dec: {
                d: "approved",
                reason: "High volume and clear rules make this a good fit.",
                by: "dana",
                on: "2026-10-27"
            },
            ben: {
                runs: 120,
                mins: 6,
                staff: 2,
                ach: null
            }
        },
        {
            id: 4,
            title: "Generate weekly attendance report",
            desc: "A coordinator builds the weekly attendance report from three spreadsheets each week.",
            team: "Student Support",
            src: "hackathon",
            pd: "yes",
            fd: "no",
            by: "tom",
            status: "delivered",
            next: "The business owner will take ownership of the solution.",
            date: "2026-09-15",
            a: {
                sa: 3,
                bp: 4,
                cx: 4,
                rr: 5,
                sv: 5
            },
            advice: "",
            dec: {
                d: "approved",
                reason: "Quick win with low effort.",
                by: "dana",
                on: "2026-09-22"
            },
            ben: {
                runs: 8,
                mins: 45,
                staff: 3,
                ach: 180
            }
        }
    ];
}


/* =========================================================
   3. APPLICATION STATE AND STORAGE
========================================================= */

const STORAGE_KEY = "aif";

const state = {
    users: USERS,
    requests: createSampleRequests(),
    currentUser: null,
    page: "login",
    selectedId: null,
    message: "",
    errors: null,
    values: {}
};

function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
            const parsed = JSON.parse(saved);

            if (parsed && Array.isArray(parsed.requests)) {
                state.requests = parsed.requests;
            }
        }
    } catch (error) {
        console.error("Could not load saved data:", error);
    }
}

function saveData() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                requests: state.requests
            })
        );
    } catch (error) {
        console.error("Could not save data:", error);
    }
}


/* =========================================================
   4. GENERAL UTILITIES
========================================================= */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"]/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;"
    })[character]);
}

function getUserName(id) {
    const user = USERS.find(item => item.id === id);
    return user ? user.name : id;
}

function getReference(request) {
    return "AIF-" + String(request.id).padStart(4, "0");
}

function getRole() {
    return state.currentUser?.role || "";
}

function hasRole(roles) {
    return roles.includes(getRole());
}

function getRequest(id) {
    return state.requests.find(item => item.id === Number(id));
}

function getToday() {
    return new Date().toISOString().slice(0, 10);
}

function showMessage(message) {
    state.message = message;
}

function navigate(page, id = null) {
    state.page = page;
    state.selectedId = id;
    state.errors = null;
    state.values = {};

    render();

    window.scrollTo(0, 0);

    document.querySelector("#main").focus();
}

function calculateScore(ratings) {
    let total = 0;

    for (const criterion of CRITERIA) {
        const rating = ratings?.[criterion.id];

        if (!rating) {
            return null;
        }

        total += rating * criterion.weight / 5;
    }

    return Math.round(total * 10) / 10;
}

function calculateEstimatedHours(benefits) {
    return Math.round(
        benefits.runs *
        benefits.mins *
        benefits.staff *
        12 / 60 * 10
    ) / 10;
}

function statusHTML(status) {
    const good = ["approved", "delivered"];
    const bad = ["declined", "duplicate"];

    let className = "";

    if (good.includes(status)) {
        className = "good";
    } else if (bad.includes(status)) {
        className = "bad";
    }

    return `
        <span class="st ${className}">
            ${escapeHTML(STATUSES[status]?.[0] || status)}
        </span>
    `;
}

function priorityHTML(score) {
    if (score !== null && score >= 70) {
        return `<span class="st pri">Priority review candidate</span>`;
    }

    return "";
}

function getValue(id) {
    return document.getElementById(id)?.value || "";
}


/* =========================================================
   5. FORM BUILDING HELPERS
========================================================= */

function field(id, label, help, error, input, required = false) {
    return `
        <div class="field ${error ? "bad" : ""}">
            <label for="${id}">
                ${label}
                ${required ? '<span class="help">(required)</span>' : ""}
            </label>

            ${help ? `<p class="help">${help}</p>` : ""}

            ${error ? `
                <p class="error">
                    <strong>Error:</strong> ${escapeHTML(error)}
                </p>
            ` : ""}

            ${input}
        </div>
    `;
}

function radioGroup(name, label, help, options, error, current) {
    let html = `
        <div class="field ${error ? "bad" : ""}">
            <fieldset>
                <legend>
                    ${label}
                    <span class="help">(required)</span>
                </legend>

                ${help ? `<p class="help">${help}</p>` : ""}

                ${error ? `
                    <p class="error">
                        <strong>Error:</strong> ${escapeHTML(error)}
                    </p>
                ` : ""}
    `;

    Object.entries(options).forEach(([value, text], index) => {
        html += `
            <label class="r">
                <input
                    type="radio"
                    name="${name}"
                    value="${value}"
                    ${current === value ? "checked" : ""}
                    ${index === 0 ? `id="${name}"` : ""}
                >
                ${text}
            </label>
        `;
    });

    html += `
            </fieldset>
        </div>
    `;

    return html;
}

function errorSummary() {
    if (!state.errors) return "";

    let html = `
        <div class="errsum" role="alert" tabindex="-1" id="errsum">
            <h2>There is a problem</h2>
            <ul>
    `;

    Object.entries(state.errors).forEach(([id, message]) => {
        html += `
            <li>
                <a href="#${id}" data-focus="${id}">
                    ${escapeHTML(message)}
                </a>
            </li>
        `;
    });

    html += "</ul></div>";

    return html;
}


/* =========================================================
   6. NAVIGATION
========================================================= */

function renderNavigation() {
    const nav = document.querySelector("#nav");

    if (!state.currentUser) {
        nav.innerHTML = "";
        return;
    }

    let html = `
        <nav aria-label="Main">
            <button class="link" data-go="mine">My requests</button>

            <button class="link" data-go="submit">Submit an idea</button>
    `;

    if (hasRole(QUEUE_ROLES)) {
        html += `
            <button class="link" data-go="queue">
                Foundry queue
            </button>
        `;
    }

    if (hasRole(DASHBOARD_ROLES)) {
        html += `
            <button class="link" data-go="dash">
                Benefits summary
            </button>
        `;
    }

    html += `
        </nav>

        <span>
            Signed in as
            <strong>${escapeHTML(state.currentUser.name)}</strong>
            (${escapeHTML(getRole())})

            <button class="link" data-go="out">
                Sign out
            </button>
        </span>
    `;

    nav.innerHTML = html;

    nav.style.display = "flex";
    nav.style.gap = "1.2rem";
    nav.style.flexWrap = "wrap";
}


/* =========================================================
   7. LOGIN PAGE
========================================================= */

function renderLoginPage() {
    let html = `
        <h1>Sign in</h1>

        <section>
            <h2>LSBU account</h2>

            <p>
                The live service will use your existing LSBU account
                (single sign-on). It is shown here to represent the
                proposed design.
            </p>

            <p>
                <button class="btn" disabled aria-disabled="true">
                    Sign in with your LSBU account
                    (not connected in prototype)
                </button>
            </p>
        </section>

        <section>
            <h2>Prototype test identities</h2>

            <p>Choose a fictional person to try each role.</p>

            <fieldset>
                <legend class="help">Test identity</legend>
    `;

    USERS.forEach(user => {
        html += `
            <label class="r who">
                <input
                    type="radio"
                    name="who"
                    value="${user.id}"
                >

                <span>
                    <strong>${user.name}</strong>, ${user.role}
                </span>
            </label>
        `;
    });

    html += `
            </fieldset>

            <p>
                <button class="btn" data-act="signin">
                    Sign in as selected person
                </button>
            </p>
        </section>
    `;

    return html;
}


/* =========================================================
   8. MY REQUESTS PAGE
========================================================= */

function renderMyRequestsPage() {
    const requests = state.requests
        .filter(request => request.by === state.currentUser.id)
        .slice()
        .reverse();

    let html = `
        <h1>My requests</h1>

        <p>
            <button class="btn" data-go="submit">
                Submit an idea
            </button>
        </p>
    `;

    if (!requests.length) {
        return html + "<p>You have not submitted any ideas yet.</p>";
    }

    html += `
        <div class="tw">
            <table>
                <caption class="help">
                    Your requests and their status
                </caption>

                <thead>
                    <tr>
                        <th scope="col">Reference</th>
                        <th scope="col">Title</th>
                        <th scope="col">Submitted</th>
                        <th scope="col">Status</th>
                    </tr>
                </thead>

                <tbody>
    `;

    requests.forEach(request => {
        html += `
            <tr>
                <th scope="row">${getReference(request)}</th>

                <td>
                    <button
                        class="link"
                        data-go="detail"
                        data-id="${request.id}"
                    >
                        ${escapeHTML(request.title)}
                    </button>
                </td>

                <td>${request.date}</td>

                <td>${statusHTML(request.status)}</td>
            </tr>
        `;
    });

    html += "</tbody></table></div>";

    return html;
}


/* =========================================================
   9. SUBMIT IDEA PAGE
========================================================= */

function renderSubmitPage() {
    const errors = state.errors || {};
    const values = state.values;

    return `
        <h1>Submit an improvement idea</h1>

        <p>
            Tell the Foundry about a repetitive or manual task
            that could be improved.
        </p>

        ${errorSummary()}

        ${field(
            "title",
            "Short title",
            "A few words, for example: Automate weekly attendance report.",
            errors.title,
            `<input type="text" id="title" value="${escapeHTML(values.title)}">`,
            true
        )}

        ${field(
            "desc",
            "Describe the task or problem",
            "Say what the task is, who does it, how often, and what makes it slow or hard.",
            errors.desc,
            `<textarea id="desc" rows="6">${escapeHTML(values.desc)}</textarea>`,
            true
        )}

        ${field(
            "team",
            "Team or department affected",
            "For example: Student Records, Estates, Finance.",
            errors.team,
            `<input type="text" id="team" value="${escapeHTML(values.team)}">`,
            true
        )}

        ${radioGroup(
            "src",
            "How did this idea come about?",
            "",
            SOURCES,
            errors.src,
            values.src
        )}

        ${radioGroup(
            "pd",
            "Does this involve personal data?",
            "For example names, contact details, student or staff records.",
            YES_NO_UNSURE,
            errors.pd,
            values.pd
        )}

        ${radioGroup(
            "fd",
            "Does this involve financial data?",
            "For example payments, budgets, invoices.",
            YES_NO_UNSURE,
            errors.fd,
            values.fd
        )}

        <p>
            <button class="btn" data-act="submit">
                Submit idea
            </button>

            <button class="link" data-go="mine">
                Cancel
            </button>
        </p>
    `;
}


/* =========================================================
   10. REQUEST DETAILS PAGE
========================================================= */

function renderDetailsPage() {
    const request = getRequest(state.selectedId);

    if (!request || request.by !== state.currentUser.id) {
        return `
            <h1>Page not found</h1>
            <p>This request does not exist or is not yours.</p>
            <button class="link" data-go="mine">
                Back to my requests
            </button>
        `;
    }

    let html = `
        <p>
            <button class="link" data-go="mine">
                ← Back to my requests
            </button>
        </p>

        <h1>
            ${escapeHTML(request.title)}
            <small class="help">${getReference(request)}</small>
        </h1>

        <section class="panel">
            <h2>Where your request is now</h2>

            <dl>
                <dt>Status</dt>
                <dd>
                    ${statusHTML(request.status)}
                    <br>
                    ${STATUSES[request.status][1]}
                </dd>
    `;

    if (request.dec) {
        html += `
            <dt>Decision</dt>
            <dd>${DECISIONS[request.dec.d]}</dd>

            <dt>Reason</dt>
            <dd>${escapeHTML(request.dec.reason)}</dd>

            <dt>Decision date</dt>
            <dd>${request.dec.on}</dd>
        `;
    }

    html += `
                <dt>Next step</dt>
                <dd>${escapeHTML(request.next)}</dd>
            </dl>
        </section>

        <section>
            <h2>What you submitted</h2>

            <dl>
                <dt>Submitted</dt>
                <dd>${request.date}</dd>

                <dt>Team affected</dt>
                <dd>${escapeHTML(request.team)}</dd>

                <dt>How it came about</dt>
                <dd>${SOURCES[request.src]}</dd>

                <dt>Personal data</dt>
                <dd>${YES_NO_UNSURE[request.pd]}</dd>

                <dt>Financial data</dt>
                <dd>${YES_NO_UNSURE[request.fd]}</dd>

                <dt>Description</dt>
                <dd>${escapeHTML(request.desc)}</dd>
            </dl>
        </section>
    `;

    return html;
}


/* =========================================================
   11. FOUNDRY QUEUE PAGE
========================================================= */

function renderQueuePage() {
    if (!hasRole(QUEUE_ROLES)) {
        return renderAccessDenied();
    }

    const filter = state.values.filter || "";

    const requests = state.requests
        .filter(request => !filter || request.status === filter)
        .map(request => {
            const score = calculateScore(request.a);

            return {
                request,
                score,
                priority: score !== null && score >= 70
            };
        });

    requests.sort((a, b) =>
        Number(b.priority) - Number(a.priority) ||
        (b.score || 0) - (a.score || 0)
    );

    let html = `
        <h1>Foundry queue</h1>

        <div>
            <label for="flt">Filter by status</label>

            <select id="flt" style="width:auto">
                <option value="">All statuses</option>
    `;

    Object.entries(STATUSES).forEach(([key, value]) => {
        html += `
            <option value="${key}" ${filter === key ? "selected" : ""}>
                ${value[0]}
            </option>
        `;
    });

    html += `
            </select>
        </div>

        <p>
            Priority review candidates are listed first.
            The score is a guide; the Digital Project Manager
            records the decision.
        </p>

        <div class="tw">
            <table>
                <caption class="help">
                    All requests in the Foundry
                </caption>

                <thead>
                    <tr>
                        <th scope="col">Reference</th>
                        <th scope="col">Title</th>
                        <th scope="col">Requester</th>
                        <th scope="col">Team</th>
                        <th scope="col">Status</th>
                        <th scope="col">Score out of 100</th>
                        <th scope="col">Priority</th>
                    </tr>
                </thead>

                <tbody>
    `;

    requests.forEach(({ request, score, priority }) => {
        html += `
            <tr>
                <th scope="row">${getReference(request)}</th>

                <td>
                    <button
                        class="link"
                        data-go="review"
                        data-id="${request.id}"
                    >
                        ${escapeHTML(request.title)}
                    </button>
                </td>

                <td>${getUserName(request.by)}</td>

                <td>${escapeHTML(request.team)}</td>

                <td>${statusHTML(request.status)}</td>

                <td>${score === null ? "Not scored" : score}</td>

                <td>
                    ${priority ? priorityHTML(score) : "–"}
                </td>
            </tr>
        `;
    });

    html += "</tbody></table></div>";

    return html;
}


/* =========================================================
   12. ACCESS DENIED PAGE
========================================================= */

function renderAccessDenied() {
    return `
        <h1>You do not have access</h1>
        <p>Your role cannot open this page.</p>
    `;
}


/* =========================================================
   13. DUPLICATE DETECTION
========================================================= */

function findSimilarRequests(request) {
    function getWords(text) {
        return text
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, " ")
            .split(" ")
            .filter(word =>
                word.length > 3 &&
                !/^(automat|with|from|that|this|will|into|have|each|every|about)/.test(word)
            );
    }

    const originalWords = getWords(request.title + " " + request.desc);

    return state.requests.filter(other => {
        if (other.id === request.id) return false;

        const otherWords = getWords(other.title + " " + other.desc);

        const commonWords = originalWords.filter(word =>
            otherWords.includes(word)
        ).length;

        const similarity =
            commonWords /
            Math.max(1, Math.min(originalWords.length, otherWords.length));

        return similarity >= 0.4;
    });
}


/* =========================================================
   14. SCORE DISPLAY
========================================================= */

function renderScore(score) {
    if (score === null) {
        return "<p>Rate all five criteria to see the weighted score.</p>";
    }

    return `
        <p>
            <strong>Weighted score: ${score} out of 100.</strong>
            ${score >= 70
                ? priorityHTML(score)
                : " Below the priority threshold of 70."
            }
        </p>
    `;
}


/* =========================================================
   15. BENEFITS CALCULATION
========================================================= */

function renderBenefits(request, isManager, errors = {}, values = {}) {
    const benefits = request.ben;
    let html = "";

    if (benefits) {
        html += `
            <dl>
                <dt>Estimated hours per year</dt>
                <dd>${calculateEstimatedHours(benefits)}</dd>

                <dt>Achieved hours per year</dt>
                <dd>
                    ${benefits.ach == null
                        ? "Not yet recorded"
                        : benefits.ach
                    }
                </dd>
            </dl>
        `;
    } else {
        html += "<p>No benefits recorded yet.</p>";
    }

    if (!isManager) return html;

    const data = benefits || {
        runs: "",
        mins: "",
        staff: 1,
        ach: null
    };

    html += `
        <p class="help">
            Estimated hours per year = times per month ×
            minutes saved × staff involved × 12 ÷ 60.
            Estimate and achieved are stored separately.
        </p>

        ${field(
            "runs",
            "Times the task is done each month",
            "",
            errors.runs,
            `<input type="number" min="0" id="runs"
                value="${escapeHTML(values.runs ?? data.runs)}">`
        )}

        ${field(
            "mins",
            "Minutes saved each time",
            "",
            errors.mins,
            `<input type="number" min="0" id="mins"
                value="${escapeHTML(values.mins ?? data.mins)}">`
        )}

        ${field(
            "staff",
            "Number of staff doing the task",
            "",
            errors.staff,
            `<input type="number" min="1" id="staff"
                value="${escapeHTML(values.staff ?? data.staff)}">`
        )}

        ${field(
            "ach",
            "Achieved hours saved per year (after delivery)",
            "Only once the opportunity is delivered.",
            errors.ach,
            `<input type="number" min="0" step="0.1" id="ach"
                value="${escapeHTML(
                    values.ach !== undefined
                        ? values.ach
                        : data.ach == null ? "" : data.ach
                )}">`
        )}

        <button class="btn" data-act="benefits" data-id="${request.id}">
            Save benefits
        </button>
    `;

    return html;
}


/* =========================================================
   16. REQUEST REVIEW PAGE
========================================================= */

function renderReviewPage() {
    if (!hasRole(QUEUE_ROLES)) {
        return renderAccessDenied();
    }

    const request = getRequest(state.selectedId);

    if (!request) {
        return renderAccessDenied();
    }

    const isManager = getRole() === "Digital Project Manager";
    const isLeader = getRole() === "Foundry leadership";

    // Move submitted requests into review when opened by a manager.
    if (isManager && request.status === "submitted") {
        request.status = "in_review";
        saveData();
    }

    const canDecide =
        isManager ||
        (isLeader && request.status === "escalated");

    const canAdvise =
        isManager ||
        getRole() === "AI Foundry Engineer";

    const errors = state.errors || {};
    const values = state.values;

    const score = calculateScore(request.a);
    const similar = findSimilarRequests(request);

    let html = `
        <p>
            <button class="link" data-go="queue">
                ← Back to Foundry queue
            </button>
        </p>

        <h1>
            ${escapeHTML(request.title)}
            <small class="help">${getReference(request)}</small>
        </h1>

        <p>Status: ${statusHTML(request.status)}</p>
    `;

    if (similar.length) {
        html += `
            <section class="panel warn">
                <h2>Possible duplicates</h2>

                <p>
                    These look similar. Check before assessing
                    so the same opportunity is not handled twice.
                </p>

                <ul>
        `;

        similar.forEach(other => {
            html += `
                <li>
                    <button
                        class="link"
                        data-go="review"
                        data-id="${other.id}"
                    >
                        ${getReference(other)}:
                        ${escapeHTML(other.title)}
                    </button>

                    (${SOURCES[other.src]},
                    ${STATUSES[other.status][0]})
                </li>
            `;
        });

        html += "</ul></section>";
    }

    // Request information
    html += `
        <section class="panel">
            <h2>Request</h2>

            <dl>
                <dt>Requester</dt>
                <dd>${getUserName(request.by)}</dd>

                <dt>Submitted</dt>
                <dd>${request.date}</dd>

                <dt>Team</dt>
                <dd>${escapeHTML(request.team)}</dd>

                <dt>Origin</dt>
                <dd>${SOURCES[request.src]}</dd>

                <dt>Personal data</dt>
                <dd>${YES_NO_UNSURE[request.pd]}</dd>

                <dt>Financial data</dt>
                <dd>${YES_NO_UNSURE[request.fd]}</dd>

                <dt>Description</dt>
                <dd>${escapeHTML(request.desc)}</dd>
            </dl>
        </section>
    `;

    // Engineer advice
    html += `
        <section class="panel">
            <h2>Engineer advice</h2>
    `;

    if (canAdvise) {
        html += `
            ${field(
                "adv",
                "Feasibility, complexity and resources",
                "",
                null,
                `<textarea id="adv" rows="3">${escapeHTML(request.advice)}</textarea>`
            )}

            <button class="btn s" data-act="advice" data-id="${request.id}">
                Save advice
            </button>
        `;
    } else {
        html += `<p>${escapeHTML(request.advice || "No advice recorded yet.")}</p>`;
    }

    html += "</section>";

    // Assessment
    html += `
        <section class="panel">
            <h2>Assessment against the five criteria</h2>

            <div id="scorebox" role="status">
                ${renderScore(score)}
            </div>
    `;

    if (canDecide) {
        html += errorSummary();

        CRITERIA.forEach(criterion => {
            const current =
                values[criterion.id] !== undefined
                    ? values[criterion.id]
                    : request.a[criterion.id];

            let options = `
                <select id="${criterion.id}" data-rate="1">
                    <option value="">Not yet rated</option>
            `;

            for (let rating = 1; rating <= 5; rating++) {
                options += `
                    <option value="${rating}"
                        ${Number(current) === rating ? "selected" : ""}>
                        ${rating}
                    </option>
                `;
            }

            options += "</select>";

            html += field(
                criterion.id,
                `${criterion.name} (${criterion.weight}% of score)`,
                criterion.help,
                errors[criterion.id],
                options
            );
        });

        let decisionOptions = `
            <select id="dec">
                <option value="">No decision yet</option>
        `;

        Object.entries(DECISIONS).forEach(([key, value]) => {
            decisionOptions += `
                <option value="${key}"
                    ${(values.dec || "") === key ? "selected" : ""}>
                    ${value}
                </option>
            `;
        });

        decisionOptions += "</select>";

        html += field(
            "dec",
            "Decision",
            "",
            errors.dec,
            decisionOptions
        );

        html += field(
            "reason",
            "Reason",
            "The requester will see this.",
            errors.reason,
            `<textarea id="reason" rows="4">${escapeHTML(
                values.reason !== undefined
                    ? values.reason
                    : request.dec?.reason || ""
            )}</textarea>`
        );

        html += field(
            "next",
            "Next step shown to the requester",
            "",
            errors.next,
            `<input type="text" id="next"
                value="${escapeHTML(
                    values.next !== undefined
                        ? values.next
                        : request.next
                )}">`
        );

        html += `
            <button class="btn s" data-act="save-assessment"
                data-id="${request.id}">
                Save assessment and calculate score
            </button>

            <button class="btn" data-act="decide"
                data-id="${request.id}">
                Record decision
            </button>
        `;
    } else {
        html += `
            <table>
                <thead>
                    <tr>
                        <th scope="col">Criterion</th>
                        <th scope="col">Weight</th>
                        <th scope="col">Rating (1–5)</th>
                    </tr>
                </thead>

                <tbody>
        `;

        CRITERIA.forEach(criterion => {
            html += `
                <tr>
                    <th scope="row">${criterion.name}</th>
                    <td>${criterion.weight}%</td>
                    <td>${request.a[criterion.id] || "Not rated"}</td>
                </tr>
            `;
        });

        html += `
                </tbody>
            </table>
        `;

        if (request.dec) {
            html += `
                <p>
                    <strong>Decision:</strong>
                    ${DECISIONS[request.dec.d]}
                    <br>

                    <strong>Reason:</strong>
                    ${escapeHTML(request.dec.reason)}
                    <br>

                    <strong>Reviewer:</strong>
                    ${getUserName(request.dec.by)}
                    on ${request.dec.on}
                </p>
            `;
        } else {
            html += "<p>No decision recorded yet.</p>";
        }
    }

    if (canDecide && request.dec) {
        html += `
            <p class="help">
                Last decision: ${DECISIONS[request.dec.d]}
                by ${getUserName(request.dec.by)}
                on ${request.dec.on}.
            </p>
        `;
    }

    html += "</section>";

    // Delivery management
    if (
        isManager &&
        ["approved", "in_delivery", "delivered"].includes(request.status)
    ) {
        html += `
            <section class="panel">
                <h2>Delivery</h2>

                <p>Set what the requester sees next.</p>

                <button class="btn s" data-act="delivery"
                    data-id="${request.id}" data-status="in_delivery">
                    Mark in delivery
                </button>

                <button class="btn" data-act="delivery"
                    data-id="${request.id}" data-status="delivered">
                    Mark delivered
                </button>
            </section>
        `;
    }

    // Benefits
    html += `
        <section class="panel">
            <h2>Staff-time savings</h2>

            ${renderBenefits(request, isManager, errors, values)}
        </section>
    `;

    return html;
}


/* =========================================================
   17. BENEFITS DASHBOARD
========================================================= */

function renderDashboardPage() {
    if (!hasRole(DASHBOARD_ROLES)) {
        return renderAccessDenied();
    }

    const requests = state.requests.filter(request => request.ben);

    let estimatedTotal = 0;
    let achievedTotal = 0;
    let achievedCount = 0;

    requests.forEach(request => {
        estimatedTotal += calculateEstimatedHours(request.ben);

        if (request.ben.ach !== null && request.ben.ach !== undefined) {
            achievedTotal += request.ben.ach;
            achievedCount++;
        }
    });

    estimatedTotal = Math.round(estimatedTotal * 10) / 10;
    achievedTotal = Math.round(achievedTotal * 10) / 10;

    let html = `
        <h1>Governance summary: staff-time savings</h1>

        <p>
            Estimated and achieved savings are shown separately.
            Do not add them together.
        </p>

        <div class="tot">
            <section class="panel">
                <h2>Estimated hours saved</h2>

                <p class="big">
                    ${estimatedTotal}
                    <small>hours per year</small>
                </p>

                <p>
                    From ${requests.length}
                    opportunit${requests.length === 1 ? "y" : "ies"}
                    with an estimate.
                </p>
            </section>

            <section class="panel">
                <h2>Achieved hours saved</h2>

                <p class="big">
                    ${achievedTotal}
                    <small>hours per year</small>
                </p>

                <p>
                    From ${achievedCount}
                    delivered opportunit${achievedCount === 1 ? "y" : "ies"}
                    with a measured result.
                </p>
            </section>
        </div>

        <div class="tw">
            <table>
                <caption class="help">
                    Savings by opportunity
                </caption>

                <thead>
                    <tr>
                        <th scope="col">Opportunity</th>
                        <th scope="col">Status</th>
                        <th scope="col">Estimated hours per year</th>
                        <th scope="col">Achieved hours per year</th>
                        <th scope="col">Difference</th>
                    </tr>
                </thead>

                <tbody>
    `;

    requests.forEach(request => {
        const estimated = calculateEstimatedHours(request.ben);
        const achieved = request.ben.ach;

        html += `
            <tr>
                <th scope="row">
                    ${getReference(request)}:
                    ${escapeHTML(request.title)}
                </th>

                <td>${statusHTML(request.status)}</td>

                <td>${estimated}</td>

                <td>
                    ${achieved == null ? "Not yet recorded" : achieved}
                </td>

                <td>
                    ${achieved == null
                        ? "–"
                        : Math.round((achieved - estimated) * 10) / 10
                    }
                </td>
            </tr>
        `;
    });

    html += `
                </tbody>
            </table>
        </div>

        <h2>How the figures are calculated</h2>

        <ul>
            <li>
                <strong>Estimated</strong> = times per month ×
                minutes saved × staff × 12 ÷ 60,
                set before delivery.
            </li>

            <li>
                <strong>Achieved</strong> = hours per year
                measured after delivery.
            </li>

            <li>
                Opportunities not yet delivered add nothing
                to the achieved total.
            </li>
        </ul>
    `;

    return html;
}


/* =========================================================
   18. PAGE ROUTER
========================================================= */

const PAGES = {
    login: renderLoginPage,
    mine: renderMyRequestsPage,
    submit: renderSubmitPage,
    detail: renderDetailsPage,
    queue: renderQueuePage,
    review: renderReviewPage,
    dash: renderDashboardPage
};

function render() {
    renderNavigation();

    const main = document.querySelector("#main");

    const message = state.message
        ? `
            <div class="msg" role="status">
                <strong>Done:</strong>
                ${escapeHTML(state.message)}
            </div>
        `
        : "";

    state.message = "";

    const pageFunction = PAGES[state.page] || renderLoginPage;

    main.innerHTML = message + pageFunction();

    if (state.errors) {
        document.querySelector("#errsum")?.focus();
    }
}


/* =========================================================
   19. FORM VALIDATION HELPERS
========================================================= */

function getSelectedRadio(name) {
    return document.querySelector(
        `input[name="${name}"]:checked`
    )?.value || "";
}

function readAssessment() {
    const ratings = {};

    CRITERIA.forEach(criterion => {
        const value = Number(getValue(criterion.id));

        ratings[criterion.id] = value || undefined;
    });

    return ratings;
}


/* =========================================================
   20. SIGN IN AND SIGN OUT
========================================================= */

function signIn() {
    const selected = getSelectedRadio("who");

    if (!selected) {
        alert("Choose one of the test identities to sign in.");
        return;
    }

    state.currentUser = USERS.find(user => user.id === selected);

    if (hasRole(QUEUE_ROLES)) {
        navigate("queue");
    } else if (getRole() === "Finance and Infrastructure Panel") {
        navigate("dash");
    } else {
        navigate("mine");
    }
}

function signOut() {
    state.currentUser = null;
    navigate("login");
}


/* =========================================================
   21. SUBMIT IDEA HANDLER
========================================================= */

function submitIdea() {
    const values = {
        title: getValue("title").trim(),
        desc: getValue("desc").trim(),
        team: getValue("team").trim(),
        src: getSelectedRadio("src"),
        pd: getSelectedRadio("pd"),
        fd: getSelectedRadio("fd")
    };

    const errors = {};

    if (!values.title) {
        errors.title = "Enter a short title for your idea.";
    }

    if (!values.desc) {
        errors.desc = "Describe the task or problem in a few sentences.";
    } else if (values.desc.length < 30) {
        errors.desc = "Add a little more detail (at least 30 characters) so the Foundry can assess it.";
    }

    if (!values.team) {
        errors.team = "Enter the team or department affected.";
    }

    if (!values.src) {
        errors.src = "Choose how this idea came about.";
    }

    if (!values.pd) {
        errors.pd = "Choose Yes, No or I am not sure for personal data.";
    }

    if (!values.fd) {
        errors.fd = "Choose Yes, No or I am not sure for financial data.";
    }

    if (Object.keys(errors).length) {
        state.errors = errors;
        state.values = values;
        render();
        return;
    }

    const nextId = state.requests.length
        ? Math.max(...state.requests.map(request => request.id)) + 1
        : 1;

    const newRequest = {
        id: nextId,
        title: values.title,
        desc: values.desc,
        team: values.team,
        src: values.src,
        pd: values.pd,
        fd: values.fd,
        by: state.currentUser.id,
        status: "submitted",
        next: "A Digital Project Manager will review your request.",
        date: getToday(),
        a: {},
        advice: "",
        dec: null
    };

    state.requests.push(newRequest);

    saveData();

    showMessage(
        `We have received your request. Your reference is ${getReference(newRequest)}.`
    );

    navigate("detail", newRequest.id);
}


/* =========================================================
   22. SAVE ENGINEER ADVICE
========================================================= */

function saveAdvice(id) {
    const request = getRequest(id);

    if (!request) return;

    request.advice = getValue("adv");

    saveData();

    showMessage("Engineer advice saved.");

    navigate("review", id);
}


/* =========================================================
   23. SAVE ASSESSMENT AND RECORD DECISION
========================================================= */

function saveAssessment(id, recordDecision) {
    const request = getRequest(id);

    if (!request) return;

    const ratings = readAssessment();

    const decision = getValue("dec");
    const reason = getValue("reason").trim();
    const nextStep = getValue("next").trim();

    const errors = {};

    state.values = {
        ...ratings,
        dec: decision,
        reason,
        next: nextStep
    };

    if (recordDecision) {
        CRITERIA.forEach(criterion => {
            if (!ratings[criterion.id]) {
                errors[criterion.id] =
                    `Rate ${criterion.name.toLowerCase()} from 1 to 5 before recording a decision.`;
            }
        });

        if (!decision) {
            errors.dec = "Choose a decision.";
        }

        if (!reason) {
            errors.reason = "Give a reason. The requester will see it.";
        }

        if (!nextStep) {
            errors.next = "Say what happens next. The requester will see it.";
        }
    }

    if (Object.keys(errors).length) {
        state.errors = errors;
        render();
        return;
    }

    request.a = ratings;

    if (recordDecision) {
        request.dec = {
            d: decision,
            reason,
            by: state.currentUser.id,
            on: getToday()
        };

        request.status = decision;
        request.next = nextStep;

        saveData();

        showMessage("Decision recorded. The requester can now see it.");
    } else {
        if (request.status === "submitted") {
            request.status = "in_review";
        }

        saveData();

        showMessage("Assessment saved.");
    }

    navigate("review", id);
}


/* =========================================================
   24. DELIVERY STATUS HANDLER
========================================================= */

function updateDelivery(id, status) {
    const request = getRequest(id);

    if (!request) return;

    request.status = status;

    request.next = status === "delivered"
        ? "The business owner will take ownership of the solution."
        : "A solution is being built.";

    saveData();

    showMessage("Delivery status updated.");

    navigate("review", id);
}


/* =========================================================
   25. SAVE BENEFITS
========================================================= */

function saveBenefits(id) {
    const request = getRequest(id);

    if (!request) return;

    const runs = Number(getValue("runs"));
    const mins = Number(getValue("mins"));
    const staff = Number(getValue("staff")) || 1;

    const achievedValue = getValue("ach");

    const achieved = achievedValue === ""
        ? null
        : Number(achievedValue);

    const benefits = {
        runs,
        mins,
        staff,
        ach: achieved
    };

    const errors = {};

    if (!runs || runs < 0) {
        errors.runs = "Enter how many times the task is done each month.";
    }

    if (!mins || mins < 0) {
        errors.mins = "Enter the minutes saved each time.";
    }

    if (staff < 1) {
        errors.staff = "Enter at least one member of staff.";
    }

    if (achieved !== null && achieved < 0) {
        errors.ach = "Achieved hours cannot be negative.";
    }

    if (achieved !== null && request.status !== "delivered") {
        errors.ach = "Achieved savings can only be recorded once the opportunity is delivered.";
    }

    if (Object.keys(errors).length) {
        state.errors = errors;

        state.values = {
            runs: getValue("runs"),
            mins: getValue("mins"),
            staff: getValue("staff"),
            ach: achievedValue
        };

        render();
        return;
    }

    request.ben = benefits;

    saveData();

    showMessage("Benefits saved.");

    navigate("review", id);
}


/* =========================================================
   26. EVENT LISTENERS
========================================================= */

// Handle buttons and navigation using event delegation.
document.addEventListener("click", function (event) {
    const target = event.target.closest(
        "[data-go], [data-act], [data-focus]"
    );

    if (!target) return;

    // Error summary links
    if (target.dataset.focus) {
        event.preventDefault();

        document.getElementById(target.dataset.focus)?.focus();

        return;
    }

    // Navigation buttons
    if (target.dataset.go) {
        const page = target.dataset.go;

        if (page === "out") {
            signOut();
        } else {
            navigate(page, target.dataset.id || null);
        }

        return;
    }

    // Application actions
    const action = target.dataset.act;
    const id = Number(target.dataset.id);

    switch (action) {
        case "signin":
            signIn();
            break;

        case "submit":
            submitIdea();
            break;

        case "advice":
            saveAdvice(id);
            break;

        case "save-assessment":
            saveAssessment(id, false);
            break;

        case "decide":
            saveAssessment(id, true);
            break;

        case "delivery":
            updateDelivery(id, target.dataset.status);
            break;

        case "benefits":
            saveBenefits(id);
            break;
    }
});


/* =========================================================
   27. CHANGE EVENT LISTENERS
========================================================= */

document.addEventListener("change", function (event) {
    const target = event.target;

    // Foundry queue status filter
    if (target.id === "flt") {
        state.values = {
            filter: target.value
        };

        render();
        return;
    }

    // Update the assessment score while ratings change
    if (target.dataset.rate) {
        const scoreBox = document.querySelector("#scorebox");

        if (scoreBox) {
            scoreBox.innerHTML = renderScore(
                calculateScore(readAssessment())
            );
        }
    }
});


/* =========================================================
   28. INITIALISE APPLICATION
========================================================= */

function initialiseApp() {
    loadData();
    render();
}

initialiseApp();
