let qualificationDetails = {};
const secondCard = document.getElementById("second-card");
const detailsCard = document.getElementById("details-card");
document.getElementById("qualification").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    qualificationDetails = {
        qualify: formData.get("qualify"),
        examAuthority: formData.get("examAuthority"),
        authorityName: formData.get("authorityName"),
        passYear: formData.get("passYear"),
        marksObtain: formData.get("marksObtain"),
        totalMarks: formData.get("totalMarks")
    };
    console.log(qualificationDetails)
    secondCard.classList.remove("disabled-card");
    detailsCard.classList.add("disabled-card");
    alert("Qualification details saved");
});
document.getElementById("course-enroll").addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const courseEnroll = {
        course_id: formData.get("course"),
        programLevel: formData.get("program"),
        degreeType: formData.get("degree"),
        year: formData.get("year"),
        declaration: formData.get("declaration") === "true"
    };
    const finalBody = {
        ...qualificationDetails,
        ...courseEnroll
    };
    try {
        const res = await fetch(`/student/course`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(finalBody)
            }
        );
        const data = await res.json();
        if (res.ok) {
            if (data.status == "pending" || data.status == "approved") {
                document.querySelectorAll(
                    "#course-enroll input, #course-enroll select, #course-enroll button"
                ).forEach(element => {
                    element.disabled = true
                })
            }
            alert("Course Enrolled Successfully")
            window.location.href = "/student"
        } else {
            const errorData = await res.json();
            if (errorData.errors && errorData.errors.length > 0) {
                alert(errorData.errors[0].message);
            } else {
                alert("Something went wrong");
            }
        }

    } catch (error) {

        console.log(error);

        alert(
            "Server error"
        );
    }
});