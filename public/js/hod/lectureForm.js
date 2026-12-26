const course = JSON.parse(
    document.getElementById("course-data").textContent
);
const subjects = JSON.parse(
    document.getElementById("subject-data").textContent
);
const programLevelSelect = document.getElementById("programLevel");
const degreeTypeSelect = document.getElementById("degreeType");
const year = document.getElementById("year");
const semester = document.getElementById("semester");
const subject = document.getElementById("subjects");
programLevelSelect.innerHTML = `<option value="">Select Program</option>`;
course.program.forEach(program => {
    programLevelSelect.innerHTML += `
        <option value="${program.programLevel}">
            ${program.programLevel}
        </option>
    `;
});
programLevelSelect.addEventListener("change", () => {
    degreeTypeSelect.innerHTML = `<option value="">Select Degree</option>`;

    const selectedProgram = course.program.find(
        p => p.programLevel === programLevelSelect.value
    );

    if (!selectedProgram) return;

    selectedProgram.degree.forEach(degree => {
        degreeTypeSelect.innerHTML += `
            <option value="${degree.degreeType}">
                ${degree.degreeType}
            </option>
        `;
    });
});
degreeTypeSelect.addEventListener("change", () => {
    year.innerHTML = `<option value="">Select Year</option>`;

    const selectedProgram = course.program.find(
        p => p.programLevel === programLevelSelect.value
    );

    const selectedDegree = selectedProgram.degree.find(
        d => d.degreeType === degreeTypeSelect.value
    );

    selectedDegree.years.forEach(y => {
        year.innerHTML += `
            <option value="${y.year}">
                Year ${y.year}
            </option>
        `;
    });
});
year.addEventListener("change", () => {
    semester.innerHTML = `<option value="">Select Semester</option>`;

    const selectedProgram = course.program.find(
        p => p.programLevel === programLevelSelect.value
    );

    const selectedDegree = selectedProgram.degree.find(
        d => d.degreeType === degreeTypeSelect.value
    );

    const selectedYear = selectedDegree.years.find(
        y => y.year == year.value
    );

    selectedYear.semesters.forEach(s => {
        semester.innerHTML += `
            <option value="${s.semester}">
                Semester ${s.semester}
            </option>
        `;
    });
});
semester.addEventListener("change", () => {

    subject.innerHTML = `<option value="">Select Subject</option>`;

    const filteredSubjects = subjects.filter(s =>
        s.programLevel === programLevelSelect.value &&
        s.degreeType === degreeTypeSelect.value &&
        s.year == Number(year.value) &&
        s.semester == Number(semester.value)
    );

    filteredSubjects.forEach(s => {
        subject.innerHTML += `
            <option value="${s._id}">
                ${s.subjectName}
            </option>
        `;
    });

});