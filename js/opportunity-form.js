"use strict";

function renderSubmitPage() {
    const errors = state.errors || {};
    const values = state.values;

    return `
        <h1>Submit an improvement idea</h1>

        <p>
            Tell the Foundry about a repetitive or manual task
            that could be improved.
        </p>

        <p id="draft-status" role="status">${escapeHTML(draftStatusText())}</p>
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
                Save draft and leave
            </button>
            <button class="link" data-act="discard-draft">
                Discard draft
            </button>
        </p>
    `;
}


function validateOpportunity(values) {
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

    return errors;
}
