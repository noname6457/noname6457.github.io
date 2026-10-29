document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const track = document.getElementById("slider-track");
    const images = track.querySelectorAll("img");

    const prevButton = document.getElementById("prev-button");
    const nextButton = document.getElementById("next-button");

    const currentPageElement = document.getElementById("current-page");
    const totalPagesElement = document.getElementById("total-pages");

    let currentPage = 0;
    let itemsPerPage = getItemsPerPage();
    let totalPages = getTotalPages();


    function getItemsPerPage() {
        if (window.innerWidth <= 600) {
            return 1;
        }

        return 3;
    }


    function getTotalPages() {
        return Math.ceil(images.length / itemsPerPage);
    }


    function updateSlider() {
        const shift = currentPage * 100;

        track.style.transform = "translateX(-" + shift + "%)";

        currentPageElement.textContent = currentPage + 1;
        totalPagesElement.textContent = totalPages;

        prevButton.disabled = currentPage === 0;
        nextButton.disabled = currentPage === totalPages - 1;
    }


    function nextPage() {
        if (currentPage < totalPages - 1) {
            currentPage += 1;
            updateSlider();
        }
    }


    function previousPage() {
        if (currentPage > 0) {
            currentPage -= 1;
            updateSlider();
        }
    }


    function handleResize() {
        const newItemsPerPage = getItemsPerPage();

        if (newItemsPerPage !== itemsPerPage) {
            itemsPerPage = newItemsPerPage;
            totalPages = getTotalPages();
            currentPage = 0;
            updateSlider();
        }
    }


    nextButton.addEventListener("click", nextPage);
    prevButton.addEventListener("click", previousPage);
    window.addEventListener("resize", handleResize);

    updateSlider();
});
