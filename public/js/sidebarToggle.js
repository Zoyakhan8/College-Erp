const sidebarToggle = document.querySelector(".sidebar-toggle");
    const subSidebar = document.querySelector(".sub-sidebar");
    const arrow = document.querySelector(".arrow");

    sidebarToggle.addEventListener("click", () => {
        subSidebar.classList.toggle("active");
        arrow.classList.toggle("rotate");
    });