let personalDetails = {};
const secondCard = document.getElementById("second-card");
const detailsCard = document.getElementById("details-card");
document.getElementById("student-details").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    personalDetails = {
        firstname: formData.get("firstname"),
        middlename: formData.get("middlename"),
        lastname: formData.get("lastname"),
        gender: formData.get("stGender"),
        dob: formData.get("dob"),
        phoneNumber: formData.get("phoneNumber"),
    };
    console.log(personalDetails)
    secondCard.classList.remove("disabled-card");
    detailsCard.classList.add("disabled-card");
    console.log(secondCard,detailsCard)
    alert("Personal details saved");
});
document.getElementById("correspondence-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const correspondenceDetails = {
        address: formData.get("address1"),
        area: formData.get("area"),
        landMark: formData.get("landmark"),
        city: formData.get("city"),
        district: formData.get("district"),
        state: formData.get("state"),
        country: formData.get("country"),
        pincode: formData.get("pincode"),
        altMobile: formData.get("mobile"),
        email: formData.get("email")
    };
    const finalBody = {
        ...personalDetails,
        ...correspondenceDetails
    };
    try {
        const res = await fetch(`/student/details`,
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
            if (data.profile_complete === true) {
                alert(data.message)
                window.location.href = "/student/course-enroll"
            } else {
                alert("Details registered successfully")
                window.location.href = "/student/course-enroll"
            }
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
