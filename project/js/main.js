/*global FORM_ENDPOINT, document, window, fetch, FormData, Error */
(function () {
    "use strict";

    const menuButton = document.querySelector(".menu-toggle");
    const menu = document.getElementById("main-menu");
    const dropdowns = Array.from(document.querySelectorAll(".dropdown"));
    const desktop = window.matchMedia("(min-width: 1000px)");

    function closeDropdown(dropdown) {
        dropdown.classList.remove("expanded");
        dropdown.querySelector(".dropdown-toggle").setAttribute("aria-expanded", "false");
    }

    function closeMenu() {
        menu.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Открыть меню");
        dropdowns.forEach(closeDropdown);
    }

    menuButton.addEventListener("click", function () {
        const open = menu.classList.toggle("open");
        menuButton.setAttribute("aria-expanded", String(open));
        menuButton.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
        if (!open) {
            dropdowns.forEach(closeDropdown);
        }
    });

    dropdowns.forEach(function (dropdown) {
        const button = dropdown.querySelector(".dropdown-toggle");

        button.addEventListener("click", function () {
            const open = dropdown.classList.toggle("expanded");
            button.setAttribute("aria-expanded", String(open));
        });

        dropdown.addEventListener("mouseenter", function () {
            if (desktop.matches) {
                button.setAttribute("aria-expanded", "true");
            }
        });

        dropdown.addEventListener("mouseleave", function () {
            if (desktop.matches) {
                closeDropdown(dropdown);
            }
        });
    });

    menu.addEventListener("click", function (event) {
        if (event.target.closest("a")) {
            closeMenu();
        }
    });

    document.addEventListener("click", function (event) {
        if (!event.target.closest(".navigation")) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeMenu();
        }
    });
    desktop.addEventListener("change", closeMenu);

    const reviews = Array.from(document.querySelectorAll(".review-slide"));
    const currentLabel = document.getElementById("review-current");
    const totalLabel = document.getElementById("review-total");
    let current = 0;

    function displayReview(index) {
        current = (index + reviews.length) % reviews.length;
        reviews.forEach(function (review, number) {
            review.hidden = number !== current;
        });
        currentLabel.textContent = String(current + 1).padStart(2, "0");
    }

    totalLabel.textContent = String(reviews.length).padStart(2, "0");

    document.getElementById("review-prev").addEventListener("click", function () {
        displayReview(current - 1);
    });
    document.getElementById("review-next").addEventListener("click", function () {
        displayReview(current + 1);
    });

    const faq = document.querySelectorAll(".faq-list details");
    faq.forEach(function (item) {
        item.addEventListener("toggle", function () {
            if (item.open) {
                faq.forEach(function (other) {
                    if (other !== item) {
                        other.open = false;
                    }
                });
            }
        });
    });

    const form = document.getElementById("contact-form");
    const status = document.getElementById("form-status");
    const submit = form.querySelector('button[type="submit"]');
    const message = document.getElementById("message");

    document.querySelectorAll("[data-tariff]").forEach(function (link) {
        link.addEventListener("click", function () {
            if (!message.value.trim()) {
                message.value = "Интересует тариф: " + link.dataset.tariff + ".";
            }
        });
    });

    function showStatus(text, type) {
        status.textContent = text;
        status.className = "form-status " + type;
    }

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (!form.reportValidity()) {
            return;
        }

        if (submit.disabled) {
            return;
        }

        const data = new FormData(form);

        submit.disabled = true;
        submit.textContent = "Отправляем...";
        showStatus("", "");
        try {
            const response = await fetch(FORM_ENDPOINT, {
                method: "POST",
                headers: {
                    Accept: "application/json"
                },
                body: data
            });

            if (!response.ok) {
                throw new Error("Ошибка отправки");
            }

            const result = await response.json();
            if (result.code && Number(result.code) >= 400) {
                throw new Error("Сервис не принял заявку");
            }

            form.reset();
            showStatus("Спасибо! Ваша заявка успешно отправлена.", "success");
        } catch (ignore) {
            showStatus("Не удалось отправить заявку. Проверьте соединение и попробуйте ещё раз.", "error");
        } finally {
            submit.disabled = false;
            submit.textContent = "Свяжитесь с нами";
        }
    });
}());
