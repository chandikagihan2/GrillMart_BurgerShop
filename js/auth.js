(function() {
    const roleKey = "grillmasterUserRole";
    const currentPage = window.location.pathname.split("/").pop().toLowerCase();
    const role = sessionStorage.getItem(roleKey);

    function homeForRole(userRole) {
        return userRole === "sales" ? "pos.html" : "dashboard.html";
    }

    if (currentPage === "index.html" || currentPage === "login.html") {
        if (role === "admin" || role === "sales") {
            window.location.replace(homeForRole(role));
        }
        return;
    }

    if (role !== "admin" && role !== "sales") {
        document.documentElement.style.visibility = "hidden";
        window.location.replace("index.html");
        return;
    }

    if (role === "sales" && currentPage !== "pos.html") {
        document.documentElement.style.visibility = "hidden";
        window.location.replace("pos.html");
        return;
    }

    document.addEventListener("DOMContentLoaded", function() {
        document.querySelectorAll(".auth-logout").forEach(button => {
            button.addEventListener("click", function() {
                sessionStorage.removeItem(roleKey);
                window.location.replace("index.html");
            });
        });
    });
})();
