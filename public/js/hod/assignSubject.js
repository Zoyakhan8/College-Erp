const activeFaculty = JSON.parse(
    document.getElementById("faculty-data").textContent
);
const facultyMemberSelect = document.getElementById("faculty");
facultyMemberSelect.innerHTML = `<option value="">Select Faculty Member</option>`;
activeFaculty.forEach(faculty => {
    facultyMemberSelect.innerHTML += `
        <option value="${faculty._id}">
            ${faculty.name}
        </option>
    `;
});