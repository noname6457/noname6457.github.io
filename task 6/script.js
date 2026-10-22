document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const quantityInput = document.getElementById("quantity");
    const serviceTypeInputs = document.querySelectorAll('input[name="service-type"]');
    const optionBlock = document.getElementById("option-block");
    const optionSelect = document.getElementById("service-option");
    const propertyBlock = document.getElementById("property-block");
    const propertyCheckbox = document.getElementById("service-property");
    const errorMessage = document.getElementById("error-message");
    const result = document.getElementById("result");

    const quantityPattern = /^[1-9][0-9]*$/;

    const services = {
        basic: {
            price: 1000,
            hasOptions: false,
            hasProperty: false
        },
        delivery: {
            price: 1500,
            hasOptions: true,
            hasProperty: false
        },
        premium: {
            price: 2500,
            hasOptions: false,
            hasProperty: true
        }
    };

    function getSelectedServiceType() {
        const checkedInput = document.querySelector(
            'input[name="service-type"]:checked'
        );

        return checkedInput.value;
    }

    function updateAdditionalFields() {
        const serviceType = getSelectedServiceType();
        const service = services[serviceType];

        if (service.hasOptions) {
            optionBlock.classList.remove("hidden");
        } else {
            optionBlock.classList.add("hidden");
            optionSelect.selectedIndex = 0;
        }

        if (service.hasProperty) {
            propertyBlock.classList.remove("hidden");
        } else {
            propertyBlock.classList.add("hidden");
            propertyCheckbox.checked = false;
        }
    }

    function calculatePrice() {
        const quantityText = quantityInput.value.trim();

        errorMessage.textContent = "";

        if (!quantityPattern.test(quantityText)) {
            errorMessage.textContent = "Введите целое положительное количество.";
            result.textContent = "Стоимость не рассчитана.";
            return;
        }

        const quantity = parseInt(quantityText, 10);
        const serviceType = getSelectedServiceType();
        const service = services[serviceType];

        let price = service.price;

        if (service.hasOptions) {
            price += parseInt(optionSelect.value, 10);
        }

        if (service.hasProperty && propertyCheckbox.checked) {
            price += 700;
        }

        const totalPrice = price * quantity;

        result.textContent = "Итоговая стоимость: " + totalPrice + " ₽";
    }

    function updateCalculator() {
        updateAdditionalFields();
        calculatePrice();
    }

    quantityInput.addEventListener("input", calculatePrice);

    serviceTypeInputs.forEach(function (input) {
        input.addEventListener("change", updateCalculator);
    });

    optionSelect.addEventListener("change", calculatePrice);
    propertyCheckbox.addEventListener("change", calculatePrice);

    updateCalculator();
});
