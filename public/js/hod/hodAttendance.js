const container = document.getElementById("attendance-content");
const studentFilter = document.getElementById("studentFilter");

const options = document.querySelectorAll(".option");
const toggle = document.querySelector(".toggle-option");

const [facultyBtn, studentBtn] = options;

function setActive(button) {
    options.forEach(btn => btn.classList.remove("active"));

    button.classList.add("active");

    const index = [...options].indexOf(button);
    toggle.style.transform = `translateX(${index * button.offsetWidth}px)`;
}

async function fetchAttendance(url) {
    const res = await fetch(url);

    if (!res.ok) {
        throw new Error("Failed to fetch attendance");
    }

    return await res.json();
}

function renderFaculty(data) {

    if (!data.length) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No Faculty Found</h3>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Status</th>
                    <th>Attendance</th>
                </tr>
            </thead>
            <tbody>
                ${data.map(faculty => `
                    <tr>
                        <td>${faculty.name}</td>
                        <td>${faculty.status}</td>
                        <td>${faculty.attendance}%</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;
}

function renderStudents(data) {

    if (!data.length) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No Students Found</h3>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Degree</th>
                    <th>Roll No</th>
                    <th>Attendance</th>
                </tr>
            </thead>
            <tbody>
                ${data.map(student => `
                    <tr>
                        <td>${student.stname}</td>
                        <td>${student.degreeType} - ${student.course}</td>
                        <td>${student.strollNo}</td>
                        <td>${student.attendance}%</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;
}

async function loadFaculty() {
    try {
        studentFilter.style.display = "none";

        const data = await fetchAttendance("/hod/faculty-attendance");

        renderFaculty(data);

    } catch (err) {
        console.error(err);

        container.innerHTML = `
            <div class="empty-state">
                <h3>Something went wrong.</h3>
            </div>
        `;
    }
}

async function loadStudents() {
    try {
        studentFilter.style.display = "block";

        const type = studentFilter.value;

        const data = await fetchAttendance(
            `/hod/student-attendance?type=${type}`
        );

        renderStudents(data);

    } catch (err) {
        console.error(err);

        container.innerHTML = `
            <div class="empty-state">
                <h3>Something went wrong.</h3>
            </div>
        `;
    }
}

facultyBtn.addEventListener("click", () => {
    setActive(facultyBtn);
    loadFaculty();
});

studentBtn.addEventListener("click", () => {
    setActive(studentBtn);
    loadStudents();
});

studentFilter.addEventListener("change", loadStudents);

window.addEventListener("DOMContentLoaded", () => {
    setActive(facultyBtn);
    loadFaculty();
});