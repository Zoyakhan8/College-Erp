const courses = JSON.parse(
    document.getElementById("course-data").textContent
);
const courseSelect = document.getElementById("course");
const programLevelSelect = document.getElementById("program");
const degreeTypeSelect = document.getElementById("degree");
const yearTypeSelect=document.getElementById("year")
courseSelect.addEventListener("change", () => {

    const selectedCourse = courses.find(
        course => course._id.toString() === courseSelect.value
    );

    programLevelSelect.innerHTML =
        `<option value="">Select Program</option>`;

    degreeTypeSelect.innerHTML =
        `<option value="">Select Degree</option>`;

    if (!selectedCourse) return;
    selectedCourse.program.forEach(program => {
        programLevelSelect.innerHTML += `
                        <option value="${program.programLevel}">
                            Program ${program.programLevel}
                        </option>
                    `;
    });
});
programLevelSelect.addEventListener("change", () => {

    const selectedCourse = courses.find(
        course => course._id.toString() === courseSelect.value
    );

    const selectedProgram = programLevelSelect.value;

    degreeTypeSelect.innerHTML =
        `<option value="">Select Degree</option>`;

    if (!selectedCourse) return;

    const program = selectedCourse.program.find(
        p => p.programLevel === selectedProgram
    );

    if (!program) return;

    program.degree.filter(degree => degree.status === "Active")
        .forEach(degree => {
            degreeTypeSelect.innerHTML += `
        <option value="${degree.degreeType}">
            ${degree.degreeType}
        </option>
    `;
        });
});
degreeTypeSelect.addEventListener("change", () => {
    yearTypeSelect.innerHTML =
        `<option value="">Select Year</option>`;
    const selectedCourse = courses.find(
        course => course._id.toString() === courseSelect.value
    );
   const selectedProgram = selectedCourse.program.find(
        p => p.programLevel === programLevelSelect.value
    );

    const selectedDegree = selectedProgram.degree.find(
        d => d.degreeType === degreeTypeSelect.value
    );
    selectedDegree.years.forEach(y => {
            yearTypeSelect.innerHTML += `
        <option value="${y.year}">
            ${y.year}
        </option>
    `;
        });
});