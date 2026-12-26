const todayS= JSON.parse(
    document.getElementById("course-data").textContent
);
console.log(todayS,"dnwn")
const selected = {
    programLevel: "",
    degreeType: "",
    year: "",
    semester: ""
};

const programContainer = document.getElementById("program-pills");
const degreeContainer = document.getElementById("degree-pills");
const yearContainer = document.getElementById("year-pills");
const semesterContainer = document.getElementById("semester-pills");

function createPills(container, items, labelKey, callback) {

    container.innerHTML = "";

    items.forEach(item => {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "pill";
        button.textContent = item[labelKey];

        button.addEventListener("click", () => {

            container.querySelectorAll(".pill").forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            callback(item);

        });

        container.appendChild(button);

    });

}

function loadPrograms() {

    createPills(
        programContainer,
        course.program,
        "programLevel",
        program => {

            selected.programLevel = program.programLevel;

            selected.degreeType = "";
            selected.year = "";
            selected.semester = "";

            degreeContainer.innerHTML = "";
            yearContainer.innerHTML = "";
            semesterContainer.innerHTML = "";

            loadDegrees(program);

        }
    );

}

function loadDegrees(program) {

    createPills(
        degreeContainer,
        program.degree,
        "degreeType",
        degree => {

            selected.degreeType = degree.degreeType;

            selected.year = "";
            selected.semester = "";

            yearContainer.innerHTML = "";
            semesterContainer.innerHTML = "";

            loadYears(degree);

        }
    );

}

function loadYears(degree) {

    createPills(
        yearContainer,
        degree.years,
        "year",
        year => {

            selected.year = year.year;

            selected.semester = "";

            semesterContainer.innerHTML = "";

            loadSemesters(year);

        }
    );

}

function loadSemesters(year) {

    createPills(
        semesterContainer,
        year.semesters,
        "semester",
        semester => {

            selected.semester = semester.semester;

            console.log(selected);

            // Call your function here
            loadSchedule();

        }
    );

}
function renderSchedule(halls, slots, lectures) {

    const container = document.getElementById("timeline");

    container.style.setProperty("--slot-count", slots.length);

    let html = "";

    // Header
    html += `
        <div class="time-header">

            <div></div>
    `;

    slots.forEach(slot => {

        html += `
            <div class="slot">
                ${slot.startTime}<br>
                ${slot.endTime}

            </div>
        `;

    });

    html += `</div>`;

    // Hall rows
    halls.forEach(hall => {

        html += `
            <div class="hall-row">

                <div class="hall-name">
                    ${hall.hallName}
                </div>
        `;

        slots.forEach(slot => {

            const lecture = lectures.find(l =>

                String(l.hall_id._id) === String(hall._id) &&
                String(l.slot_id._id) === String(slot._id)

            );

            html += `<div class="cell">`;

            if (lecture) {

                html += `
                    <div class="lecture-card">

                        <h4>${lecture.subject_id.subjectName}</h4>

                        <small>${lecture.faculty_id.name}</small>

                    </div>
                `;

            }

            html += `</div>`;

        });

        html += `</div>`;

    });

    container.innerHTML = html;

}
async function loadSchedule() {

    const params = new URLSearchParams(selected);

    const res = await fetch(`/hod/today-schedule?${params}`);

    if (!res.ok) {
        alert("Failed to load schedule");
        return;
    }

    const data = await res.json();
    console.log(data.lectures,"dsjhd",data)
    renderSchedule(
        data.halls,
        data.slots,
        data.lectures
    );
}
// Initial Render
loadPrograms();