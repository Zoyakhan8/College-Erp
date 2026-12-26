
document.getElementById("submit-attendance").addEventListener("click", async () => {
    const attendance = [];
    document.querySelectorAll("#attendance-body tr").forEach(row => {
        attendance.push({
            student_id: row.dataset.id,
            status: row.querySelector("input[type='radio']:checked").value
        });
    });
    let attendanceId = document.getElementById("attendanceId").value;
    let sessionId=document.getElementById("sessionId").value
    console.log(attendanceId);
    const isEdit = attendanceId !== "";
    console.log(isEdit,"shh")
    try {

        const res = await fetch(
            isEdit
                ? `/teacher/attendance-view/${attendanceId}`
                : "/teacher/submit-attendance",
            {
                method: isEdit ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    sessionId,
                    attendance
                })
            }
        );

        const data = await res.json();
        console.log(data)
        if (!res.ok) return alert(data.message);
        sessionId = data.sessionId;
        document.getElementById("attendanceId").value = data.attendanceId;
        console.log(document.getElementById("attendanceId").value);
        alert(data.message);
        location.reload();
    } catch (err) {
        console.log(err);
        alert("Something went wrong");
    }
});
document.addEventListener("click", async (e) => {
    const btn = e.target.closest(".view-btn, .edit-btn");
    if (!btn) return;
    const attendanceId = btn.dataset.id;
    console.log("click", attendanceId)
    const res = await fetch(`/teacher/attendance-view/${attendanceId}`);
    const data = await res.json();
    console.log(data)
    if (!res.ok) return alert(data.message);
    // Fill modal fields
    document.getElementById("attendanceId").value = data.attendance._id;
    document.getElementById("sessionId").value = data.attendance.lectureSession_id._id;

    document.getElementById("subject").textContent =
        data.attendance.lectureSession_id.subject_id.subjectName;

    document.getElementById("hall").textContent =
        data.attendance.lectureSession_id.hall_id.hallName;

    document.getElementById("time").textContent =
        `${data.attendance.lectureSession_id.slot_id.startTime} - ${data.attendance.lectureSession_id.slot_id.endTime}`;

    document.getElementById("date").textContent = data.date;
    document.querySelector(".attendance-search").addEventListener("input", function () {
        const query = this.value.toLowerCase().trim();
        document.querySelectorAll("#attendance-body tr").forEach(row => {
            const studentName = row.children[1].textContent.toLowerCase();
            const rollNo = row.children[0].textContent.toLowerCase();
            const match =
                studentName.includes(query) ||
                rollNo.includes(query);
            console.log(match)
            row.style.display = match ? "" : "none";
        });
    })
    // Fill attendance table...
    const tbody = document.getElementById("attendance-body");

    tbody.innerHTML = "";

    data.attendance.attendance.forEach(record => {

        tbody.innerHTML += `
        <tr data-id="${record.student_id._id}">
            <td>${record.student_id.strollNo}</td>
            <td>${record.student_id.stname}</td>

            <td>
                <input
                    type="radio"
                    name="${record.student_id._id}"
                    value="Present"
                    ${record.status === "Present" ? "checked" : ""}
                >
            </td>

            <td>
                <input
                    type="radio"
                    name="${record.student_id._id}"
                    value="Absent"
                    ${record.status === "Absent" ? "checked" : ""}
                >
            </td>
        </tr>
    `;
    });
    document.querySelector(".total-students").textContent = data.attendance.totalStudents
    document.querySelector(".present-count").textContent = data.attendance.totalPresent
    document.querySelector(".absent-count").textContent = data.attendance.totalAbsent
    const radios = document.querySelectorAll(
        "#attendance-body input[type='radio']"
    );

    if (btn.classList.contains("view-btn")) {

        radios.forEach(radio => radio.disabled = true);

        document.getElementById("submit-attendance").style.display = "none";
        document.getElementById("mark-all-present").style.display = "none";
        document.getElementById("mark-all-absent").style.display = "none";

    } else {

        radios.forEach(radio => radio.disabled = false);

        document.getElementById("submit-attendance").style.display = "inline-block";
        document.getElementById("mark-all-present").style.display = "inline-block";
        document.getElementById("mark-all-absent").style.display = "inline-block";

        document.getElementById("submit-attendance").textContent =
            "Update Attendance";
    }
    document.querySelector(".attendance-modal-overlay").classList.add("active");
});
