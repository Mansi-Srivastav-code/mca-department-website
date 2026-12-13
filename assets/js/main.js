// Department website - interactions

const root = document.documentElement;

/* ---------- Theme toggle ---------- */
const themeBtn = document.getElementById('themeToggle');

function applyTheme(mode) {
    root.setAttribute('data-bs-theme', mode);
    if (themeBtn) {
        themeBtn.innerHTML = mode === 'dark'
            ? '<i class="bi bi-sun"></i>'
            : '<i class="bi bi-moon-stars"></i>';
    }
}

applyTheme(root.getAttribute('data-bs-theme') || 'light');

if (themeBtn) {
    themeBtn.addEventListener('click', function () {
        const next = root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try {
            localStorage.setItem('theme', next);
        } catch (e) { }
    });
}

/* ---------- Scroll reveal ---------- */
const revealItems = document.querySelectorAll(
    '.section-heading, .feature-card, .photo-card, .faculty-card, .content-panel, .contact-card, .stat-band .col-6, .snapshot-carousel'
);

if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    revealItems.forEach(function (el, i) {
        el.classList.add('reveal');
        el.style.transitionDelay = (i % 3) * 80 + 'ms';
        observer.observe(el);
    });
}

/* ---------- Back to top ---------- */
const backTop = document.getElementById('backTop');

if (backTop) {
    window.addEventListener('scroll', function () {
        backTop.classList.toggle('show', window.scrollY > 400);
    });
    backTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/* ---------- Navbar shadow on scroll ---------- */
const siteNav = document.querySelector('.department-nav');

if (siteNav) {
    window.addEventListener('scroll', function () {
        siteNav.classList.toggle('scrolled', window.scrollY > 10);
    });
}

/* ---------- Events: search, filter, sort ---------- */
const eventList = document.getElementById('eventList');

if (eventList) {
    const events = Array.from(eventList.querySelectorAll('.event-row'));
    const searchBox = document.getElementById('eventSearch');
    const sortBox = document.getElementById('eventSort');
    const filterBar = document.getElementById('eventFilters');
    const countText = document.getElementById('eventCount');
    const emptyText = document.getElementById('eventEmpty');
    let activeFilter = 'all';

    // mark upcoming / completed events
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    events.forEach(function (ev) {
        const meta = ev.querySelector('.event-meta');
        const done = new Date(ev.dataset.date) < today;
        const tag = document.createElement('span');
        tag.className = 'event-status ' + (done ? 'done' : 'soon');
        tag.textContent = done ? 'Completed' : 'Upcoming';
        meta.appendChild(tag);
    });

    function updateEvents() {
        const term = searchBox.value.trim().toLowerCase();
        const order = sortBox.value;

        events.sort(function (a, b) {
            if (order === 'title') {
                return a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent);
            }
            const diff = new Date(a.dataset.date) - new Date(b.dataset.date);
            return order === 'asc' ? diff : -diff;
        });

        let shown = 0;
        events.forEach(function (ev) {
            const matchCat = activeFilter === 'all' || ev.dataset.category === activeFilter;
            const matchText = ev.textContent.toLowerCase().includes(term);
            ev.classList.toggle('d-none', !(matchCat && matchText));
            if (matchCat && matchText) shown++;
            eventList.appendChild(ev);
        });

        countText.textContent = 'Showing ' + shown + ' of ' + events.length + ' events';
        emptyText.classList.toggle('d-none', shown !== 0);
    }

    filterBar.addEventListener('click', function (e) {
        const btn = e.target.closest('.filter-btn');
        if (!btn) return;
        filterBar.querySelectorAll('.filter-btn').forEach(function (b) {
            b.classList.remove('active');
        });
        btn.classList.add('active');
        activeFilter = btn.dataset.filter;
        updateEvents();
    });

    searchBox.addEventListener('input', updateEvents);
    sortBox.addEventListener('change', updateEvents);
    updateEvents();
}

/* ---------- Gallery: filter and photo viewer ---------- */
const galleryGrid = document.getElementById('galleryGrid');

if (galleryGrid) {
    const items = Array.from(galleryGrid.querySelectorAll('.gallery-item'));
    const galleryFilters = document.getElementById('galleryFilters');
    const modalEl = document.getElementById('photoModal');
    const modal = new bootstrap.Modal(modalEl);
    const largeImg = document.getElementById('photoLarge');
    const titleEl = document.getElementById('photoTitle');
    let current = 0;

    function visibleItems() {
        return items.filter(function (it) {
            return !it.classList.contains('d-none');
        });
    }

    function showPhoto(index) {
        const list = visibleItems();
        current = (index + list.length) % list.length;
        const img = list[current].querySelector('img');
        largeImg.src = img.src;
        largeImg.alt = img.alt;
        titleEl.textContent = list[current].querySelector('figcaption').textContent;
    }

    galleryFilters.addEventListener('click', function (e) {
        const btn = e.target.closest('.filter-btn');
        if (!btn) return;
        galleryFilters.querySelectorAll('.filter-btn').forEach(function (b) {
            b.classList.remove('active');
        });
        btn.classList.add('active');
        items.forEach(function (it) {
            const show = btn.dataset.filter === 'all' || it.dataset.category === btn.dataset.filter;
            it.classList.toggle('d-none', !show);
        });
    });

    items.forEach(function (it) {
        const open = function () {
            showPhoto(visibleItems().indexOf(it));
            modal.show();
        };
        const photo = it.querySelector('.gallery-photo');
        photo.addEventListener('click', open);
        photo.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                open();
            }
        });
    });

    document.getElementById('photoPrev').addEventListener('click', function () {
        showPhoto(current - 1);
    });
    document.getElementById('photoNext').addEventListener('click', function () {
        showPhoto(current + 1);
    });

    modalEl.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') showPhoto(current - 1);
        if (e.key === 'ArrowRight') showPhoto(current + 1);
    });
}

/* ---------- Contact form validation ---------- */
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    const rules = {
        contactName: function (v) {
            if (!v) return 'Please enter your name.';
            if (v.length < 3) return 'Name must be at least 3 characters.';
            if (!/^[A-Za-z .'-]+$/.test(v)) return 'Name can only contain letters and spaces.';
            return '';
        },
        contactEmail: function (v) {
            if (!v) return 'Please enter your email address.';
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Enter a valid email address.';
            return '';
        },
        contactPhone: function (v) {
            if (v && !/^(\+91)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, ''))) {
                return 'Enter a valid 10 digit mobile number.';
            }
            return '';
        },
        contactType: function (v) {
            return v ? '' : 'Please select a topic.';
        },
        contactSubject: function (v) {
            if (!v) return 'Please enter a subject.';
            if (v.length < 5) return 'Subject must be at least 5 characters.';
            return '';
        },
        contactMessage: function (v) {
            if (!v) return 'Please write your message.';
            if (v.length < 20) return 'Message must be at least 20 characters.';
            return '';
        }
    };

    function checkField(field) {
        const error = rules[field.id](field.value.trim());
        const box = field.parentElement.querySelector('.invalid-feedback');
        field.classList.toggle('is-invalid', error !== '');
        field.classList.toggle('is-valid', error === '' && field.value.trim() !== '');
        box.textContent = error;
        return error === '';
    }

    const fields = Array.from(contactForm.querySelectorAll('input, select, textarea'));
    const counter = document.getElementById('messageCount');

    fields.forEach(function (field) {
        field.addEventListener('blur', function () {
            checkField(field);
        });
        field.addEventListener('input', function () {
            if (field.classList.contains('is-invalid')) checkField(field);
        });
    });

    document.getElementById('contactMessage').addEventListener('input', function (e) {
        counter.textContent = e.target.value.length + ' / 500';
    });

    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        let ok = true;
        fields.forEach(function (field) {
            if (!checkField(field)) ok = false;
        });

        const status = document.getElementById('formStatus');
        if (!ok) {
            status.innerHTML = '<div class="alert alert-danger" role="alert">Please fix the highlighted fields and try again.</div>';
            contactForm.querySelector('.is-invalid').focus();
            return;
        }

        const name = document.getElementById('contactName').value.trim().split(' ')[0];
        status.innerHTML = '<div class="alert alert-success alert-dismissible fade show" role="alert">Thank you, ' +
            name + '. Your enquiry has been received and the department will reply soon.' +
            '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>';
        contactForm.reset();
        counter.textContent = '0 / 500';
        fields.forEach(function (f) {
            f.classList.remove('is-valid', 'is-invalid');
        });
        status.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
}
