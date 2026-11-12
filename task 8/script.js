document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const FORM_ENDPOINT = "https://formcarry.com/s/2sHBFeSNxU3";

    const popup = document.getElementById("popup");
    const overlay = popup.querySelector(".popup-overlay");
    const openButton = document.getElementById("open-form-button");
    const closeButton = document.getElementById("close-form-button");
    const form = document.getElementById("feedback-form");
    const status = document.getElementById("form-status");

    const storageKey = "feedbackFormData";

    const fields = {
        fullName: document.getElementById("full-name"),
        email: document.getElementById("email"),
        phone: document.getElementById("phone"),
        organization: document.getElementById("organization"),
        message: document.getElementById("message"),
        agreement: document.getElementById("agreement")
    };


    const fullNamePattern = /^[А-Яа-яЁёA-Za-z\s-]+$/;
    const phonePattern = /^[0-9+()\s-]+$/;

    function openPopup(pushHistory) {
        popup.classList.remove("hidden");
        popup.setAttribute("aria-hidden", "false");
        document.body.classList.add("popup-open");

        if (pushHistory) {
            history.pushState({popupOpen: true}, "", "#feedback");
        }

        fields.fullName.focus();
    }

    function closePopup(updateHistory) {
        popup.classList.add("hidden");
        popup.setAttribute("aria-hidden", "true");
        document.body.classList.remove("popup-open");

        if (updateHistory && location.hash === "#feedback") {
            history.back();
        }
    }

    function getFormDataForStorage() {
        return {
            fullName: fields.fullName.value,
            email: fields.email.value,
            phone: fields.phone.value,
            organization: fields.organization.value,
            message: fields.message.value,
            agreement: fields.agreement.checked
        };
    }

    function saveFormData() {
        localStorage.setItem(
            storageKey,
            JSON.stringify(getFormDataForStorage())
        );
    }

    function restoreFormData() {
        const savedData = localStorage.getItem(storageKey);

        if (!savedData) {
            return;
        }

        try {
            const data = JSON.parse(savedData);

            fields.fullName.value = data.fullName || "";
            fields.email.value = data.email || "";
            fields.phone.value = data.phone || "";
            fields.organization.value = data.organization || "";
            fields.message.value = data.message || "";
            fields.agreement.checked = Boolean(data.agreement);
        } catch (error) {
            localStorage.removeItem(storageKey);
        }
    }

    function clearSavedData() {
        localStorage.removeItem(storageKey);
    }

    function validateForm() {
        if (!fullNamePattern.test(fields.fullName.value.trim())) {
            status.className = "form-status error";
            status.textContent =
                "ФИО должно содержать только буквы, пробелы и дефисы.";
            fields.fullName.focus();
            return false;
        }

        if (!phonePattern.test(fields.phone.value.trim())) {
            status.className = "form-status error";
            status.textContent =
                "Телефон может содержать только цифры, +, скобки, пробелы и дефисы.";
            fields.phone.focus();
            return false;
        }

        return true;
    }


    async function sendForm(event) {
        event.preventDefault();

        status.className = "form-status";
        status.textContent = "";

        if (!validateForm()) {
            return;
        }

        status.textContent = "Отправка...";

        const formData = new FormData(form);

        try {
            const response = await fetch(FORM_ENDPOINT, {
                method: "POST",
                body: formData,
                headers: {
                    "Accept": "application/json"
                }
            });

            if (!response.ok) {
                throw new Error("Ошибка отправки формы");
            }

            status.classList.add("success");
            status.textContent = "Сообщение успешно отправлено.";

            form.reset();
            clearSavedData();
        } catch (error) {
            status.classList.add("error");
            status.textContent =
                "Не удалось отправить сообщение. Попробуйте ещё раз.";
        }
    }

    openButton.addEventListener("click", function () {
        openPopup(true);
    });

    closeButton.addEventListener("click", function () {
        closePopup(true);
    });

    overlay.addEventListener("click", function () {
        closePopup(true);
    });

    window.addEventListener("popstate", function () {
        if (location.hash === "#feedback") {
            openPopup(false);
        } else {
            closePopup(false);
        }
    });

    form.addEventListener("input", saveFormData);
    form.addEventListener("change", saveFormData);
    form.addEventListener("submit", sendForm);

    restoreFormData();

    if (location.hash === "#feedback") {
        openPopup(false);
    }
});
