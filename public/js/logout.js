document.getElementById("logout-btn").addEventListener("click", async () => {

        await fetch("/logout", {
            method: "POST",
            credentials: "include",
        })

        localStorage.removeItem("accessToken")

        window.location.href = "/"
    })