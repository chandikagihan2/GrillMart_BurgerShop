
function selectRole(role) {
    if (role !== "admin" && role !== "sales") return;

    sessionStorage.setItem("grillmasterUserRole", role);
    window.location.replace(role === "admin" ? "Index.html" : "pos.html");
}
