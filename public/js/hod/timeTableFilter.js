const courses= JSON.parse(
    document.getElementById("course-data").textContent
);
console.log(courses)
const programSelect = document.getElementById("tt-program");
const degreeSelect = document.getElementById("tt-degree");
const yearSelect = document.getElementById("tt-year");
const semesterSelect = document.getElementById("tt-semester");
programSelect.innerHTML = `<option value="">Select Program</option>`;
courses.program.forEach(program => {
    programSelect.innerHTML += `
        <option value="${program.programLevel}">
            ${program.programLevel}
        </option>
    `;
});
programSelect.addEventListener("change", () => {
    degreeSelect.innerHTML = `<option value="">Select Degree</option>`;

    const selectedProgram = courses.program.find(
        p => p.programLevel === programSelect.value
    );

    if (!selectedProgram) return;

    selectedProgram.degree.forEach(degree => {
        degreeSelect.innerHTML += `
            <option value="${degree.degreeType}">
                ${degree.degreeType}
            </option>
        `;
    });
});
degreeSelect.addEventListener("change", () => {
    yearSelect.innerHTML = `<option value="">Select Year</option>`;

    const selectedProgram = courses.program.find(
        p => p.programLevel === programSelect.value
    );

    const selectedDegree = selectedProgram.degree.find(
        d => d.degreeType === degreeSelect.value
    );

    selectedDegree.years.forEach(y => {
        yearSelect.innerHTML += `
            <option value="${y.year}">
                Year ${y.year}
            </option>
        `;
    });
});
yearSelect.addEventListener("change", () => {
    semesterSelect.innerHTML = `<option value="">Select Semester</option>`;

    const selectedProgram = courses.program.find(
        p => p.programLevel === programSelect.value
    );

    const selectedDegree = selectedProgram.degree.find(
        d => d.degreeType === degreeSelect.value
    );

    const selectedYear = selectedDegree.years.find(
        y => y.year == yearSelect.value
    );

    selectedYear.semesters.forEach(s => {
        semesterSelect.innerHTML += `
            <option value="${s.semester}">
                Semester ${s.semester}
            </option>
        `;
    });
});