const role = document.getElementById("profile-role").dataset.role;
let personalDetails = {};
const qualificationCard = document.getElementById("qualification-card");
const detailsCard = document.getElementById("details-card");
document.getElementById("personal-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    personalDetails = {
        firstname: formData.get("firstname"),
        middlename: formData.get("middlename"),
        lastname: formData.get("lastname"),
        gender: formData.get("gender"),
        dob: formData.get("dob"),
        phoneNumber: formData.get("phoneNumber")
    };

    qualificationCard.classList.remove("disabled-card");
    detailsCard.classList.add("disabled-card");
    alert("Personal details saved");
});
document.getElementById("qualification-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const qualificationDetails = {
        highestQualification: formData.get("highestQualification"),
        degreeName: formData.get("degreeName"),
        specialization: formData.get("specialization"),
        passingYear: formData.get("passingYear"),
        score: formData.get("score"),
        experience: formData.get("experience")
    };
    const finalBody = {
        ...personalDetails,
        ...qualificationDetails
    };
    try {
        const res = await fetch(`/${role}/details`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(finalBody)
            }
        );
        console.log(res.status);
        const data = await res.json();
        console.log(data)
        if (res.ok) {
            if (data.profile_complete === true) {
                alert(data.message)
                window.location.href = `/${role}`
            } else {
                alert("Details registered successfully")
                window.location.href = `/${role}`
            }
        }

    } catch (error) {

        console.log(error);

        alert(
            "Server error"
        );
    }
});