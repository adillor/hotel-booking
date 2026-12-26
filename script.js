/* ============================================================
   Алатау қонақ үйі — бөлме брондау логикасы
   hotel-booking · ПР6 · 8-нұсқа «Қонақ үй брондауы»
   Python үлгісі: models.py (Room), config.py (MAX_NIGHTS)
   ============================================================ */
"use strict";

/* config.py: MAX_NIGHTS = 5 (merge қақтығысы шешілгеннен кейінгі мән) */
const CONFIG = Object.freeze({ MAX_NIGHTS: 5 });

/**
 * models.py класының JavaScript нұсқасы:
 * қорғалған _number, _price, _status атрибуттары, __init__ / __str__ баламалары.
 */
class Room {
    constructor(number, price, status = "бос") {
        this._number = number;
        this._price = price;
        this._status = status;
    }

    get number() {
        return this._number;
    }

    get price() {
        return this._price;
    }

    get status() {
        return this._status;
    }

    /** Бос бөлмені «брондалған» күйге ауыстырады; сәтті болса true қайтарады. */
    book() {
        if (this._status !== "бос") {
            return false;
        }
        this._status = "брондалған";
        return true;
    }

    /** Брондауды жояды: бөлме қайтадан «бос» болады. */
    cancel() {
        if (this._status !== "брондалған") {
            return false;
        }
        this._status = "бос";
        return true;
    }

    toString() {
        return `Room(${this._number}, ${this._price} ₸, ${this._status})`;
    }
}

/* Бөлмелер каталогы: нөмірі, тәуліктік бағасы және қосымша сипаттамалары */
const ROOM_CATALOG = [
    {
        number: "101",
        price: 15000,
        type: "Стандарт",
        capacity: 2,
        area: 18,
        floor: 1,
        theme: "navy",
        amenities: ["Wi-Fi", "Теледидар", "Кондиционер"]
    },
    {
        number: "102",
        price: 20000,
        type: "Комфорт",
        capacity: 2,
        area: 24,
        floor: 1,
        theme: "terracotta",
        amenities: ["Wi-Fi", "Теледидар", "Мини-бар", "Кондиционер"]
    },
    {
        number: "103",
        price: 18000,
        type: "Стандарт",
        capacity: 2,
        area: 20,
        floor: 2,
        theme: "teal",
        amenities: ["Wi-Fi", "Теледидар", "Кондиционер"]
    },
    {
        number: "104",
        price: 25000,
        type: "Отбасылық",
        capacity: 4,
        area: 32,
        floor: 2,
        theme: "olive",
        amenities: ["Wi-Fi", "Теледидар", "Ас үй бұрышы", "Кондиционер"]
    },
    {
        number: "105",
        price: 30000,
        type: "Жартылай люкс",
        capacity: 2,
        area: 28,
        floor: 3,
        theme: "plum",
        amenities: ["Wi-Fi", "Мини-бар", "Сейф", "Кондиционер"]
    },
    {
        number: "106",
        price: 45000,
        type: "Люкс",
        capacity: 3,
        area: 45,
        floor: 3,
        theme: "gold",
        amenities: ["Wi-Fi", "Мини-бар", "Сейф", "Джакузи"],
        initialStatus: "брондалған"
    }
];

const ROOM_META = Object.fromEntries(ROOM_CATALOG.map((item) => [item.number, item]));

/* ---------- Күй ---------- */

let rooms = [];
let bookings = [];
let nextBookingId = 1;
let activeFilter = "all";
let sortMode = "number";
let modalRoomNumber = null;
let modalNights = 1;
let lastFocusedElement = null;

/* ---------- Көмекші функциялар ---------- */

const ICONS = {
    bedLarge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6"/><path d="M3 18h18M3 21v-3M21 21v-3"/><path d="M7 10V7a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v3"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    area: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 3v5H3M16 21v-5h5"/></svg>',
    floor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 3 8l9 5 9-5-9-5z"/><path d="M3 13l9 5 9-5"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    calendarBig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M8.5 15l2 2 4-4"/></svg>',
    checkCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>'
};

function setText(id, value) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = value;
    }
}

function formatPrice(value) {
    return `${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} ₸`;
}

function formatDateTime(date) {
    const pad = (num) => String(num).padStart(2, "0");
    return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (ch) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[ch]));
}

function bookingFor(number) {
    return bookings.find((booking) => booking.number === number) || null;
}

/* ---------- Бастапқы күй және жалпы рендер ---------- */

function buildInitialState() {
    rooms = ROOM_CATALOG.map((item) => new Room(item.number, item.price, item.initialStatus || "бос"));
    bookings = [];
    nextBookingId = 1;
    activeFilter = "all";
    sortMode = "number";
}

function render() {
    updateStats();
    renderRooms();
    renderBookings();
}

function updateStats() {
    const total = rooms.length;
    const free = rooms.filter((room) => room.status === "бос").length;
    const booked = total - free;
    const average = total ? Math.round(rooms.reduce((sum, room) => sum + room.price, 0) / total) : 0;

    setText("stat-total", String(total));
    setText("stat-free", String(free));
    setText("stat-bookings", String(bookings.length));
    setText("stat-avg", formatPrice(average));

    setText("count-all", String(total));
    setText("count-free", String(free));
    setText("count-booked", String(booked));
    setText("bookings-count", `${bookings.length} брондау`);
}

/* ---------- Бөлмелер карточкалары ---------- */

function getVisibleRooms() {
    let list = rooms.slice();

    if (activeFilter === "free") {
        list = list.filter((room) => room.status === "бос");
    } else if (activeFilter === "booked") {
        list = list.filter((room) => room.status === "брондалған");
    }

    if (sortMode === "price-asc") {
        list.sort((a, b) => a.price - b.price || a.number.localeCompare(b.number));
    } else if (sortMode === "price-desc") {
        list.sort((a, b) => b.price - a.price || a.number.localeCompare(b.number));
    } else {
        list.sort((a, b) => a.number.localeCompare(b.number));
    }

    return list;
}

function roomCardTemplate(room, index) {
    const meta = ROOM_META[room.number];
    const activeBooking = bookingFor(room.number);
    const isFree = room.status === "бос";

    const statusClass = isFree ? "status-free" : "status-booked";
    const statusText = isFree ? "Бос" : "Брондалған";

    let footer;
    if (isFree) {
        footer = `
            <button type="button" class="btn btn-primary btn-block" data-action="book" data-number="${room.number}">
                Брондау
            </button>`;
    } else if (activeBooking) {
        footer = `
            <div class="room-footer-row">
                <span class="room-booked-note">
                    <strong>${escapeHtml(activeBooking.guest)}</strong> · ${activeBooking.nights} түн · ${formatPrice(activeBooking.total)}
                </span>
                <button type="button" class="btn btn-ghost-danger" data-action="cancel" data-booking-id="${activeBooking.id}"
                        aria-label="${room.number} бөлмесінің брондауын жою">Жою</button>
            </div>`;
    } else {
        footer = '<button type="button" class="btn btn-disabled btn-block" disabled>Брондалған</button>';
    }

    const amenities = meta.amenities.map((item) => `<li>${item}</li>`).join("");

    return `
        <article class="room-card" style="animation-delay: ${Math.min(index, 6) * 35}ms"
                 aria-label="${room.number} бөлмесі — ${meta.type}, ${formatPrice(room.price)} тәулігіне, ${statusText.toLowerCase()}">
            <div class="room-cover cover-${meta.theme}">
                <div class="room-cover-top">
                    <span class="room-type">${meta.type}</span>
                    <span class="status-pill ${statusClass}">${statusText}</span>
                </div>
                <div class="room-number-row">
                    <span class="room-number">${room.number}</span>
                    <span class="room-number-label">бөлме</span>
                </div>
                <span class="room-bed-icon" aria-hidden="true">${ICONS.bedLarge}</span>
            </div>
            <div class="room-body">
                <div class="room-price-row">
                    <span class="room-price">${formatPrice(room.price)}</span>
                    <span class="room-price-unit">/ түн</span>
                </div>
                <ul class="room-specs">
                    <li>${ICONS.users}${meta.capacity} адам</li>
                    <li>${ICONS.area}${meta.area} м²</li>
                    <li>${ICONS.floor}${meta.floor}-қабат</li>
                </ul>
                <ul class="room-amenities">${amenities}</ul>
                <div class="room-footer">${footer}</div>
            </div>
        </article>`;
}

function renderRooms() {
    const grid = document.getElementById("room-grid");
    const list = getVisibleRooms();

    if (!list.length) {
        grid.innerHTML = `
            <div class="rooms-empty">
                ${ICONS.search}
                <p>Бұл сүзгіге сай бөлме табылмады. Басқа санатты таңдап көріңіз.</p>
            </div>`;
        return;
    }

    grid.innerHTML = list.map(roomCardTemplate).join("");
}

/* ---------- Брондаулар тізімі ---------- */

function renderBookings() {
    const list = document.getElementById("bookings-list");

    if (!bookings.length) {
        list.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">${ICONS.calendarBig}</span>
                <h3>Әзірге брондау жоқ</h3>
                <p>Бос бөлмені таңдап, «Брондау» батырмасын басыңыз — брондау осында пайда болады.</p>
                <a class="btn btn-primary" href="#rooms">Бөлмелерге өту</a>
            </div>`;
        return;
    }

    list.innerHTML = bookings
        .slice()
        .reverse()
        .map((booking) => {
            const meta = ROOM_META[booking.number];
            return `
                <article class="booking-card">
                    <div class="booking-badge">${booking.number}</div>
                    <div class="booking-info">
                        <div class="booking-title">${escapeHtml(booking.guest)} <span>${meta.type}</span></div>
                        <div class="booking-sub">
                            <span>${booking.nights} түн × ${formatPrice(booking.price)}</span>
                            <span>${booking.createdAt}</span>
                        </div>
                    </div>
                    <div class="booking-total">
                        <strong>${formatPrice(booking.total)}</strong>
                        <span>${booking.nights} түн</span>
                    </div>
                    <button type="button" class="btn btn-ghost-danger" data-action="cancel" data-booking-id="${booking.id}"
                            aria-label="${booking.number} бөлмесінің брондауын жою">Жою</button>
                </article>`;
        })
        .join("");
}

/* ---------- Брондауды жою және қалпына келтіру ---------- */

function cancelBooking(bookingId) {
    const index = bookings.findIndex((booking) => booking.id === bookingId);
    if (index === -1) {
        return;
    }

    const booking = bookings[index];
    const room = rooms.find((item) => item.number === booking.number);

    if (room && room.cancel()) {
        bookings.splice(index, 1);
        render();
        showToast(`${booking.number}-бөлме босатылды. Брондау жойылды.`, "info");
    }
}

function resetState() {
    buildInitialState();

    document.querySelectorAll(".filter-btn").forEach((btn) => {
        const isActive = btn.dataset.filter === "all";
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
    document.getElementById("sort-select").value = "number";

    render();
    showToast("Бөлмелердің бастапқы күйі қалпына келтірілді.", "info");
}

/* ---------- Брондау терезесі ---------- */

function currentModalRoom() {
    return rooms.find((room) => room.number === modalRoomNumber) || null;
}

function updateModalTotals() {
    const room = currentModalRoom();
    if (!room) {
        return;
    }

    document.getElementById("nights-minus").disabled = modalNights <= 1;
    document.getElementById("nights-plus").disabled = modalNights >= CONFIG.MAX_NIGHTS;
    setText("modal-calc", `${modalNights} түн × ${formatPrice(room.price)}`);
    setText("modal-total", formatPrice(room.price * modalNights));
}

function syncModalNights() {
    const input = document.getElementById("nights-input");
    input.value = String(modalNights);
    updateModalTotals();
}

function setNights(value) {
    const parsed = Number.parseInt(value, 10);
    if (Number.isNaN(parsed)) {
        modalNights = 1;
    } else {
        modalNights = Math.min(CONFIG.MAX_NIGHTS, Math.max(1, parsed));
    }
    syncModalNights();
}

function openModal(number) {
    const room = rooms.find((item) => item.number === number);
    if (!room || room.status !== "бос") {
        return;
    }

    modalRoomNumber = number;
    modalNights = 1;
    lastFocusedElement = document.activeElement;

    const meta = ROOM_META[number];
    setText("modal-title", `${number} · ${meta.type}`);
    setText("modal-badge", number);
    setText("modal-type", meta.type);
    setText("modal-meta", `${meta.capacity} адам · ${meta.area} м² · ${meta.floor}-қабат`);
    setText("modal-price", formatPrice(room.price));

    const guestInput = document.getElementById("guest-name");
    guestInput.value = "";
    guestInput.classList.remove("invalid");
    document.getElementById("guest-error").hidden = true;

    syncModalNights();

    const modal = document.getElementById("booking-modal");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    window.setTimeout(() => guestInput.focus(), 120);
}

function closeModal() {
    const modal = document.getElementById("booking-modal");
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    modalRoomNumber = null;

    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus();
    }
    lastFocusedElement = null;
}

function submitBooking(event) {
    event.preventDefault();

    const room = currentModalRoom();
    if (!room) {
        return;
    }

    const guestInput = document.getElementById("guest-name");
    const guest = guestInput.value.trim().replace(/\s+/g, " ");

    if (!guest) {
        guestInput.classList.add("invalid");
        document.getElementById("guest-error").hidden = false;
        guestInput.focus();
        return;
    }

    if (!room.book()) {
        closeModal();
        render();
        showToast(`${room.number}-бөлме қазір бос емес.`, "danger");
        return;
    }

    const nights = modalNights;
    const booking = {
        id: nextBookingId++,
        number: room.number,
        price: room.price,
        nights,
        total: room.price * nights,
        guest: guest.slice(0, 40),
        createdAt: formatDateTime(new Date())
    };
    bookings.push(booking);

    closeModal();
    render();
    showToast(`${room.number}-бөлме ${nights} түнге брондалды · ${formatPrice(booking.total)}`, "success");
}

/* ---------- Хабарламалар ---------- */

function showToast(message, type = "success") {
    const container = document.getElementById("toasts");
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `${ICONS[type === "success" ? "checkCircle" : type === "danger" ? "alert" : "info"]}<span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    while (container.children.length > 3) {
        container.firstElementChild.remove();
    }

    window.setTimeout(() => {
        toast.classList.add("is-out");
        toast.addEventListener("animationend", () => toast.remove(), { once: true });
        window.setTimeout(() => toast.remove(), 400);
    }, 3800);
}

/* ---------- Оқиғалар ---------- */

function bindEvents() {
    const modal = document.getElementById("booking-modal");
    const guestInput = document.getElementById("guest-name");
    const nightsInput = document.getElementById("nights-input");

    document.querySelectorAll(".filter-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            activeFilter = btn.dataset.filter;
            document.querySelectorAll(".filter-btn").forEach((other) => {
                const isActive = other === btn;
                other.classList.toggle("is-active", isActive);
                other.setAttribute("aria-pressed", isActive ? "true" : "false");
            });
            renderRooms();
        });
    });

    document.getElementById("sort-select").addEventListener("change", (event) => {
        sortMode = event.target.value;
        renderRooms();
    });

    document.getElementById("reset-btn").addEventListener("click", resetState);

    document.getElementById("room-grid").addEventListener("click", (event) => {
        const button = event.target.closest("[data-action]");
        if (!button) {
            return;
        }
        if (button.dataset.action === "book") {
            openModal(button.dataset.number);
        } else if (button.dataset.action === "cancel") {
            cancelBooking(Number(button.dataset.bookingId));
        }
    });

    document.getElementById("bookings-list").addEventListener("click", (event) => {
        const button = event.target.closest('[data-action="cancel"]');
        if (button) {
            cancelBooking(Number(button.dataset.bookingId));
        }
    });

    document.getElementById("modal-close").addEventListener("click", closeModal);
    modal.addEventListener("mousedown", (event) => {
        if (event.target === modal) {
            closeModal();
        }
    });

    document.getElementById("nights-minus").addEventListener("click", () => setNights(modalNights - 1));
    document.getElementById("nights-plus").addEventListener("click", () => setNights(modalNights + 1));

    nightsInput.addEventListener("input", () => {
        const room = currentModalRoom();
        const value = Number.parseInt(nightsInput.value, 10);
        if (room && Number.isFinite(value) && value >= 1 && value <= CONFIG.MAX_NIGHTS) {
            modalNights = value;
            updateModalTotals();
        }
    });
    nightsInput.addEventListener("change", () => setNights(nightsInput.value));
    nightsInput.addEventListener("blur", () => setNights(nightsInput.value));

    guestInput.addEventListener("input", () => {
        if (guestInput.value.trim()) {
            guestInput.classList.remove("invalid");
            document.getElementById("guest-error").hidden = true;
        }
    });

    document.getElementById("booking-form").addEventListener("submit", submitBooking);

    document.addEventListener("keydown", (event) => {
        if (!modal.classList.contains("is-open")) {
            return;
        }
        if (event.key === "Escape") {
            closeModal();
            return;
        }
        if (event.key === "Tab") {
            const focusable = Array.from(
                modal.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href], select:not([disabled])')
            );
            if (!focusable.length) {
                return;
            }
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
}

/* ---------- Іске қосу ---------- */

bindEvents();
buildInitialState();
render();
