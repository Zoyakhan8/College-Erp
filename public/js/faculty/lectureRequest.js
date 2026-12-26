document
    .getElementById("cancelForm")
    .addEventListener("submit", async (e) => {

        e.preventDefault();

        const lecture_id =
            document.querySelector(".cancelLectureId").value;


        const reason =
            document.querySelector(".cancelReason").value;
        console.log("lid", lecture_id,
            reason)
        try {

            const res = await fetch(
                "/teacher/request-cancel",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        lecture_id,
                        reason
                    })
                }
            );

            const data = await res.json();

            if (!res.ok) {
                return alert(data.message);
            }

            alert(data.message);

            cancelModal.classList.remove("show");

            document.getElementById("cancelForm").reset();

        } catch (err) {

            console.log(err);

            alert("Something went wrong.");

        }

    });
document.getElementById("postponeForm").addEventListener("submit", async (e) => {
    try {
        e.preventDefault();
        const body = {
            lecture_id: document.getElementById("lectureId").value,
            requestedDate: document.getElementById("requestedDate").value,
            reason: document.getElementById("reason").value,
            requestType: "Postpone"
        };
        const res = await fetch(
            "/teacher/request-lecture",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            }
        );
        const data = await res.json();
        if(res.ok){
            alert(data.message)
        }else{
            alert(data.message)
        }
        modal.classList.remove("show");
    } catch (error) {
        alert("Something went wrong")
    }
});