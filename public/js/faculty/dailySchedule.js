    const timetableList = document.getElementById("timetable-list");
timetableList.addEventListener("click", async (e) => {

    const button = e.target.closest("button");

    if (!button) return;

    const card = button.closest(".timetable-card");

    const status = card.querySelector(".status");

    // ---------------- START LECTURE ----------------
    if (button.classList.contains("record-btn")) {

        const lectureId = button.dataset.id;

        try {

            const res = await fetch("/teacher/start-lecture", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ lectureId })
            });

            const data = await res.json();

            if (!res.ok) {
                return alert(data.message);
            }

            status.textContent = data.status;
            status.dataset.status = data.status;
            status.style.backgroundColor = "#ffd35B";

            // remove cancel/postpone buttons
            card.querySelector(".action-grid")?.gridTemplateColumns="1fr"
            card.querySelector(".action-grid")?.innerHTML = `
            <button><a href="/teacher/attendance/${sessionId}">
             Take Attendance
            </a>
            </button>`;
            button.textContent = "End Lecture";
            button.classList.remove("record-btn");
            button.classList.add("end-btn");

            button.dataset.session = data.lectureSessionId;

            alert(data.message);

        } catch (err) {
            console.log(err);
        }
    }

    // ---------------- END LECTURE ----------------
    else if (button.classList.contains("end-btn")) {

        const sessionId = button.dataset.session;

        try {

            const res = await fetch("/teacher/end-lecture", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ sessionId })
            });

            const data = await res.json();

            if (!res.ok) {
                return alert(data.message);
            }

            status.textContent = data.status;
            status.dataset.status = data.status;
            status.style.backgroundColor = "#73c088";

            button.textContent = "Lecture Completed";
            button.disabled = true;

            button.classList.remove("end-btn");

            alert(data.message);

        } catch (err) {
            console.log(err);
        }
    }

});
