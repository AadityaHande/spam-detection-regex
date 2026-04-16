// Validation regex for the form fields
const emailRegex = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
const nameRegex = /^[A-Za-z\s]{3,}$/;
const subjectRegex = /^.{5,100}$/;
const bodyRegex = /[\s\S]{10,}/;

// Spam detection regex for combined subject + body text
const keywordRegex = /\b(free|win|winner|prize|offer|urgent|money|click|buy now)\b/i;
const linkRegex = /https?:\/\/\S+/g;
const symbolRegex = /[!$]{2,}/;
const capsRegex = /\b[A-Z]{4,}\b/;
const repeatRegex = /\b(\w+)(\s+\1\b)+/i;
const moneyRegex = /\$\d+|\bRS\.?\s*\d+|\bINR\s*\d+/i;
const fileRegex = /\.(exe|bat|vbs|scr|pif|cmd|js)$/i;

const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const subjectInput = document.getElementById('subject');
const bodyInput = document.getElementById('body');
const linkInput = document.getElementById('link');
const attachmentInput = document.getElementById('attachment');

const formMessage = document.getElementById('formMessage');

function setFieldMessage(fieldId, message, type) {
    const element = document.getElementById(fieldId);
    element.textContent = message;
    element.className = type ? `field-note ${type}` : 'field-note';
}

function setFormMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = type ? `form-message ${type}` : 'form-message';
}

function validateName(value) {
    if (!value) return 'Name is required';
    if (!nameRegex.test(value)) return 'Name must be at least 3 letters';
    return '';
}

function validateEmail(value) {
    if (!value) return 'Email is required';
    if (!emailRegex.test(value)) return 'Invalid email';
    return '';
}

function validateSubject(value) {
    if (!value) return 'Subject is required';
    if (!subjectRegex.test(value)) return 'Subject too short';
    return '';
}

function validateBody(value) {
    if (!value) return 'Body is required';
    if (!bodyRegex.test(value)) return 'Body too short';
    return '';
}

function validateLink(value) {
    if (!value) return '';
    try {
        new URL(value);
        return 'Valid URL';
    } catch {
        return 'Invalid URL';
    }
}

function validateAttachment() {
    if (!attachmentInput.files || attachmentInput.files.length === 0) {
        return 'No file selected';
    }

    return `Selected: ${attachmentInput.files[0].name}`;
}

function updateLiveValidation() {
    const nameError = validateName(nameInput.value.trim());
    const emailError = validateEmail(emailInput.value.trim());
    const subjectError = validateSubject(subjectInput.value.trim());
    const bodyError = validateBody(bodyInput.value.trim());
    const linkText = validateLink(linkInput.value.trim());

    setFieldMessage('nameMsg', nameError, nameError ? 'error' : 'success');
    setFieldMessage('emailMsg', emailError, emailError ? 'error' : 'success');
    setFieldMessage('subjectMsg', subjectError, subjectError ? 'error' : 'success');
    setFieldMessage('bodyMsg', bodyError, bodyError ? 'error' : 'success');
    setFieldMessage('linkMsg', linkText, linkText === 'Invalid URL' ? 'error' : (linkText ? 'success' : ''));
    setFieldMessage('attachmentMsg', validateAttachment(), attachmentInput.files && attachmentInput.files.length > 0 ? 'success' : '');
}

nameInput.addEventListener('input', updateLiveValidation);
emailInput.addEventListener('input', updateLiveValidation);
subjectInput.addEventListener('input', updateLiveValidation);
bodyInput.addEventListener('input', updateLiveValidation);
linkInput.addEventListener('input', updateLiveValidation);
attachmentInput.addEventListener('change', updateLiveValidation);

updateLiveValidation();

function openModal(type) {
    const modal = document.getElementById("modal");
    const title = document.getElementById("modal-title");
    const body = document.getElementById("modal-body");

    modal.style.display = "block";

    if (type === "validation") {
        title.innerText = "Validation Test Cases";

        body.innerHTML = `
        <table>
            <tr><th>Field</th><th>Input</th><th>Expected</th><th>Result</th></tr>
            <tr><td>Email</td><td>abc@gmail.com</td><td>Valid</td><td>✅</td></tr>
            <tr><td>Email</td><td>abc@</td><td>Invalid</td><td>❌</td></tr>
            <tr><td>Name</td><td>Aadi</td><td>Valid</td><td>✅</td></tr>
            <tr><td>Name</td><td>12@</td><td>Invalid</td><td>❌</td></tr>
            <tr><td>Subject</td><td>Hello</td><td>Valid</td><td>✅</td></tr>
            <tr><td>Subject</td><td>Hi</td><td>Invalid</td><td>❌</td></tr>
        </table>
        `;
    }

    if (type === "spam") {
        title.innerText = "Spam Detection Test Cases";

        body.innerHTML = `
        <table>
            <tr><th>Input</th><th>Spam?</th><th>Reason</th></tr>
            <tr><td>Win money now!!!</td><td>❌ SPAM</td><td>Keywords + Symbols</td></tr>
            <tr><td>Click here http://spam.com</td><td>❌ SPAM</td><td>Link</td></tr>
            <tr><td>Hello student</td><td>✅ Safe</td><td>No issues</td></tr>
            <tr><td>Meeting tomorrow</td><td>✅ Safe</td><td>No issues</td></tr>
        </table>
        `;
    }
}

function closeModal() {
    document.getElementById("modal").style.display = "none";
}

window.addEventListener('click', function (event) {
    const modal = document.getElementById("modal");
    if (event.target === modal) {
        closeModal();
    }
});

function checkSpam() {
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const subject = subjectInput.value.trim();
    const body = bodyInput.value.trim();

    let spamScore = 0;
    let reasons = [];

    // Validation with UI messages instead of alerts
    const nameError = validateName(name);
    const emailError = validateEmail(email);
    const subjectError = validateSubject(subject);
    const bodyError = validateBody(body);

    if (nameError) {
        setFormMessage(nameError, 'error');
        return;
    }

    if (emailError) {
        setFormMessage(emailError, 'error');
        return;
    }

    if (subjectError) {
        setFormMessage(subjectError, 'error');
        return;
    }

    if (bodyError) {
        setFormMessage(bodyError, 'error');
        return;
    }

    setFormMessage('Validation passed. Running spam checks...', 'success');

    // Combine subject and body for spam analysis
    let text = subject + " " + body;

    // Spam rules are checked against the combined text
    if (keywordRegex.test(text)) {
        spamScore++;
        reasons.push("Spam keywords found");
    }

    let links = text.match(linkRegex);
    if (links && links.length > 0) {
        spamScore++;
        reasons.push("Contains links");
    }

    if (symbolRegex.test(text)) {
        spamScore++;
        reasons.push("Too many ! or $");
    }

    if (capsRegex.test(text)) {
        spamScore++;
        reasons.push("ALL CAPS words");
    }

    if (repeatRegex.test(text)) {
        spamScore++;
        reasons.push("Repeated words");
    }

    if (moneyRegex.test(text)) {
        spamScore++;
        reasons.push("Money related content");
    }

    if (fileRegex.test(text)) {
        spamScore++;
        reasons.push("Suspicious file type");
    }

    // Result output
    const resultDiv = document.getElementById('result');

    if (spamScore >= 2) {
        resultDiv.className = "result-spam";
        resultDiv.innerHTML = "SPAM<br>Score: " + spamScore + "/7<br>" + reasons.join("<br>");
    } else {
        resultDiv.className = "result-safe";
        resultDiv.innerHTML = "NOT SPAM<br>Score: " + spamScore + "/7<br>" + (reasons.length ? reasons.join("<br>") : "No issues");
    }
}
