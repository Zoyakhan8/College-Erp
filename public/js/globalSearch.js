const input = document.getElementById("globalSearch");
const dropdown = document.getElementById("searchDropdown");

input.addEventListener("input", async () => {

    const q = input.value.trim();

    if (!q) {
        dropdown.classList.remove("show");
        return;
    }

    const res = await fetch(`/search?q=${encodeURIComponent(q)}`);
    const data = await res.json();

    dropdown.innerHTML = "";

    if (data.length === 0) {
        dropdown.innerHTML =
            `<div class="search-item">No Results</div>`;
    }

    let currentType = "";

    data.forEach(item => {

        if (currentType !== item.type) {

            currentType = item.type;

            dropdown.innerHTML +=
                `<div class="search-heading">${item.type}</div>`;
        }

        dropdown.innerHTML += `
            <div class="search-item"
                 onclick="location.href='${item.url}'">
                ${item.title}
                <small>${item.type}</small>
            </div>
        `;
    });

    dropdown.classList.add("show");
});

document.addEventListener("click", e => {

    if (!e.target.closest(".search"))
        dropdown.classList.remove("show");

});