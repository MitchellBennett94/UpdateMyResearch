/////Library image rotation/////
//This gives the page a simple slideshow effect so students can
//Quickly see different library-related images without reloading the page.
let currentImageIndex = 0;
const images = [
    'images/library.jpg',
    'images/book.jpg',
    'images/peerReview.jpg'
];

function nextImage() {
    //Move to the next image index.
    currentImageIndex = (currentImageIndex + 1) % images.length;
    const imageElement = document.getElementById('myImage');
    //Update the image only if the element exists on this page.
    if (imageElement) {
        imageElement.src = images[currentImageIndex];
    }
}

/////Bulma navbar burger/////
//Enables the mobile burger menu on pages that include the Bulma navbar.
(function () {
    const burgers = document.querySelectorAll('.navbar-burger');
    burgers.forEach((burger) => {
        burger.addEventListener('click', () => {
            const targetId = burger.dataset.target;
            const target = document.getElementById(targetId);
            if (!target) return;
            burger.classList.toggle('is-active');
            target.classList.toggle('is-active');
            burger.setAttribute('aria-expanded', burger.classList.contains('is-active') ? 'true' : 'false');
        });
    });

    const menuLinks = document.querySelectorAll('.site-navbar .navbar-menu .navbar-item');
    menuLinks.forEach((link) => {
        link.addEventListener('click', () => {
            const menu = link.closest('.navbar-menu');
            const navbar = link.closest('.site-navbar');
            if (!menu || !navbar) return;
            const burger = navbar.querySelector('.navbar-burger');
            menu.classList.remove('is-active');
            if (burger) {
                burger.classList.remove('is-active');
                burger.setAttribute('aria-expanded', 'false');
            }
        });
    });
})();

/////Regular Expressions/////
//Improve data quality, and reduce invalid form submissions.
const nameRegex = /^[A-Za-z][A-Za-z\s'\-]{1,49}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const discussionTitleRegex = /^[A-Za-z0-9][A-Za-z0-9\s.,!?'-]{2,99}$/;
const discussionBodyRegex = /^[A-Za-z0-9\s.,!?'-]{5,1000}$/;
const discussionBodySanitizeRegex = /[^A-Za-z0-9\s.,!?'-]/g;
const ticketDescriptionRegex = /^[A-Za-z0-9\s.,!?'-]{10,1000}$/;

function getFieldErrorElement(field) {
    const fieldId = field.id || field.name;
    if (!fieldId || !field.parentElement) return null;
    let errorEl = field.parentElement.querySelector(`.field-error[data-for="${fieldId}"]`);
    if (!errorEl) {
        errorEl = document.createElement('p');
        errorEl.className = 'field-error';
        errorEl.setAttribute('data-for', fieldId);
        errorEl.setAttribute('role', 'alert');
        field.insertAdjacentElement('afterend', errorEl);
    }
    return errorEl;
}

function showFieldError(field, message) {
    //Show the error text near the field and mark it invalid for accessibility.
    if (!field) return;
    const errorEl = getFieldErrorElement(field);
    if (errorEl) {
        errorEl.textContent = message;
    }
    field.setAttribute('aria-invalid', 'true');
}

function clearFieldError(field) {
    //Remove visible error text and reset accessibility invalid state.
    if (!field) return;
    const errorEl = getFieldErrorElement(field);
    if (errorEl) {
        errorEl.textContent = '';
    }
    field.removeAttribute('aria-invalid');
}

//Discussion message cleaning.
const discussionBodyTextarea = document.getElementById('discussion-body');

if (discussionBodyTextarea) {
    discussionBodyTextarea.addEventListener('input', () => {
        //Check for suspicious script-like input before cleaning
        const raw = discussionBodyTextarea.value;
        if (/<script/i.test(raw)) {
            showFieldError(discussionBodyTextarea, 'Script-style text is not allowed here.');
        } else {
            clearFieldError(discussionBodyTextarea);
        }

        //Clean the text by removing script tags and unsupported characters
        const withoutScriptTags = raw.replace(/<\/?script[^>]*>/gi, '');
        const sanitized = withoutScriptTags.replace(discussionBodySanitizeRegex, '');

        discussionBodyTextarea.value = sanitized;
    });
}

/////Discussion board/////
//Lets students post quick questions/ideas and keeps posts in localStorage
(function () {
    const storageKey = 'discussionBoardPosts';
    const discussionFormElement = document.getElementById('discussion-form');
    const discussionTitleInput = document.getElementById('discussion-title');
    const discussionBodyInput = document.getElementById('discussion-body');
    const discussionListElement = document.getElementById('discussion-list');
    const discussionSubmitButton = document.getElementById('discussion-submit');

    //Stop if this page does not contain the discussion UI.
    if (!discussionFormElement || !discussionTitleInput || !discussionBodyInput || !discussionListElement || !discussionSubmitButton) return;

    function loadPosts() {
        //Read saved posts from browser storage.
        try {
            const raw = localStorage.getItem(storageKey);
            return raw ? JSON.parse(raw) : [];
        } catch (error) {
            return [];
        }
    }

    function savePosts(posts) {
        //Save the full posts array back to storage.
        localStorage.setItem(storageKey, JSON.stringify(posts));
    }

    function escapeHtml(inputText) {
        return (inputText || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function renderDiscussionPosts() {
        //Rebuild the visible list from storage data.
        const posts = loadPosts();
        discussionListElement.innerHTML = '';
        posts.forEach((post, postIndex) => {
            const card = document.createElement('div');
            card.className = 'discussion-post';
            card.innerHTML = `
                <h3>${escapeHtml(post.title)}</h3>
                <p>${escapeHtml(post.body)}</p>
                <p class="meta">Posted just now</p>
                <button type="button" data-idx="${postIndex}" class="delete-post">Delete</button>
            `;
            discussionListElement.appendChild(card);
        });
    }

    function addDiscussionPost() {
        //Trim removes extra spaces at the beginning and end.
        const title = discussionTitleInput.value.trim();
        const body = discussionBodyInput.value.trim();
        clearFieldError(discussionTitleInput);
        clearFieldError(discussionBodyInput);

        if (!title) {
            showFieldError(discussionTitleInput, 'Please add a title for your post.');
            return;
        }

        if (!body) {
            showFieldError(discussionBodyInput, 'Please write a message before posting.');
            return;
        }

        if (!discussionTitleRegex.test(title)) {
            showFieldError(discussionTitleInput, 'Use 3-100 characters with letters, numbers, spaces, and basic punctuation.');
            return;
        }

        if (!discussionBodyRegex.test(body)) {
            showFieldError(discussionBodyInput, 'Use 5-1000 characters with letters, numbers, spaces, and basic punctuation.');
            return;
        }

        const posts = loadPosts();
        posts.unshift({ title, body });
        savePosts(posts);
        discussionTitleInput.value = '';
        discussionBodyInput.value = '';
        renderDiscussionPosts();
    }

    function deleteDiscussionPost(postIndex) {
        const posts = loadPosts();
        posts.splice(postIndex, 1);
        savePosts(posts);
        renderDiscussionPosts();
    }

    discussionSubmitButton.addEventListener('click', addDiscussionPost);
    discussionTitleInput.addEventListener('input', () => clearFieldError(discussionTitleInput));
    discussionBodyInput.addEventListener('input', () => clearFieldError(discussionBodyInput));
    discussionListElement.addEventListener('click', (event) => {
        if (event.target.classList.contains('delete-post')) {
            const postIndex = parseInt(event.target.getAttribute('data-idx'), 10);
            if (!Number.isNaN(postIndex)) deleteDiscussionPost(postIndex);
        }
    });

    renderDiscussionPosts();
})();

/////Library search/////
//Gives students a quick way to scan available resources by keyword.
(function () {
    const queryInput = document.getElementById('library-query');
    const librarySearchButton = document.getElementById('library-search-btn');
    const libraryResultsElement = document.getElementById('library-results');
    if (!queryInput || !librarySearchButton || !libraryResultsElement) return;
    const catalog = [
        { title: 'Planning on adding more Titles for scientific research', description: 'Information about the title.' },
    ];

    function renderLibraryResults(list) {
        //Show a simple message if no books/resources match.
        if (!list.length) {
            libraryResultsElement.innerHTML = '<p>No results found.</p>';
            return;
        }

        const fragment = document.createDocumentFragment();
        list.forEach((item) => {
            const card = document.createElement('article');
            card.className = 'library-result';
            card.innerHTML = `
                <h3>${item.title}</h3>
                <p>${item.description}</p>
            `;
            fragment.appendChild(card);
        });
        libraryResultsElement.innerHTML = '';
        libraryResultsElement.appendChild(fragment);
    }

    function runLibrarySearch() {
        const searchQuery = queryInput.value.trim().toLowerCase();
        if (!searchQuery) {
            renderLibraryResults(catalog);
            return;
        }
        const hits = catalog.filter((item) =>
            item.title.toLowerCase().includes(searchQuery) || item.description.toLowerCase().includes(searchQuery)
        );
        renderLibraryResults(hits);
    }

    librarySearchButton.addEventListener('click', runLibrarySearch);
    queryInput.addEventListener('keyup', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            runLibrarySearch();
        }
    });
    renderLibraryResults(catalog);
})();

/////Help desk ticket form/////
//Allows students to submit support requests and receive a unique ticket ID.
(function () {
    const ticketsKey = 'helpDeskTickets';
    const helpDeskFormElement = document.getElementById('help-desk-form');
    const ticketNameInput = document.getElementById('ticket-name');
    const ticketEmailInput = document.getElementById('ticket-email');
    const ticketCategorySelect = document.getElementById('ticket-category');
    const ticketDescriptionInput = document.getElementById('ticket-description');
    const ticketConfirmationElement = document.getElementById('ticket-confirmation');

    if (!helpDeskFormElement || !ticketNameInput || !ticketEmailInput || !ticketCategorySelect || !ticketDescriptionInput || !ticketConfirmationElement) return;

    function loadTickets() {
        //Read previously submitted tickets from this browser.
        try {
            const raw = localStorage.getItem(ticketsKey);
            return raw ? JSON.parse(raw) : [];
        } catch (error) {
            return [];
        }
    }

    function saveTickets(tickets) {
        //Save the updated tickets list.
        localStorage.setItem(ticketsKey, JSON.stringify(tickets));
    }

    function generateTicketId() {
        return 'TKT-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    }

    function showConfirmation(ticketId) {
        //Display a temporary success message after submit.
        ticketConfirmationElement.innerHTML = `
            <h3>Ticket submitted successfully!</h3>
            <p>Your ticket ID: <strong>${ticketId}</strong></p>
            <p>Thanks for reaching out. We will reply to <strong>${ticketEmailInput.value}</strong> within 24 hours.</p>
        `;
        ticketConfirmationElement.style.display = 'block';
        setTimeout(() => {
            ticketConfirmationElement.style.display = 'none';
        }, 8000);
    }

    function handleTicketSubmit(event) {
        event.preventDefault();
        const name = ticketNameInput.value.trim();
        const email = ticketEmailInput.value.trim();
        const category = ticketCategorySelect.value;
        const description = ticketDescriptionInput.value.trim();
        clearFieldError(ticketNameInput);
        clearFieldError(ticketEmailInput);
        clearFieldError(ticketCategorySelect);
        clearFieldError(ticketDescriptionInput);

        if (!name) {
            showFieldError(ticketNameInput, 'Please enter your name so we can identify your ticket.');
            return;
        }
        if (!email) {
            showFieldError(ticketEmailInput, 'Please enter your email so we can contact you.');
            return;
        }
        if (!category) {
            showFieldError(ticketCategorySelect, 'Please pick a category to route your ticket correctly.');
            return;
        }
        if (!description) {
            showFieldError(ticketDescriptionInput, 'Please describe the issue so we can help faster.');
            return;
        }
        if (!nameRegex.test(name)) {
            showFieldError(ticketNameInput, 'Use 2-50 characters with letters, spaces, apostrophes, or hyphens.');
            return;
        }
        if (!emailRegex.test(email)) {
            showFieldError(ticketEmailInput, 'Please enter a valid email address (example: name@email.com).');
            return;
        }
        if (!ticketDescriptionRegex.test(description)) {
            showFieldError(ticketDescriptionInput, 'Use 10-1000 characters with letters, numbers, spaces, and basic punctuation.');
            return;
        }

        const ticketId = generateTicketId();
        const ticket = {
            id: ticketId,
            name,
            email,
            category,
            description,
            timestamp: new Date().toISOString(),
            status: 'open'
        };

        const tickets = loadTickets();
        tickets.push(ticket);
        saveTickets(tickets);
        showConfirmation(ticketId);
        helpDeskFormElement.reset();
    }

    ticketNameInput.addEventListener('input', () => clearFieldError(ticketNameInput));
    ticketEmailInput.addEventListener('input', () => clearFieldError(ticketEmailInput));
    ticketCategorySelect.addEventListener('change', () => clearFieldError(ticketCategorySelect));
    ticketDescriptionInput.addEventListener('input', () => clearFieldError(ticketDescriptionInput));
    helpDeskFormElement.addEventListener('submit', handleTicketSubmit);
})();