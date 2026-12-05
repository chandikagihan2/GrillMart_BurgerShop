const navLinks = document.querySelectorAll(".sidebar .nav-link");
const pages = document.querySelectorAll(".page-section");
const pageTitle = document.getElementById("page-title");

const pageTitles = {
    dashboard: "Dashboard",
    products: "Products",
    customers: "Customers",
    pos: "Point of Sale",
    orders: "Orders"
};

function showPage(pageId) {
    pages.forEach(page => {
        page.classList.toggle("d-none", page.id !== pageId);
    });

    navLinks.forEach(link => {
        link.classList.toggle("active", link.dataset.page === pageId);
    });

    pageTitle.textContent = pageTitles[pageId] || "Dashboard";
}

navLinks.forEach(link => {
    if (link.dataset.page === "dashboard") {
        link.addEventListener("click", function(event) {
            event.preventDefault();
            showPage("dashboard");
        });
    }
});


// ----------------------------------------------------------------------------------

const orders = JSON.parse(localStorage.getItem("grillmasterOrders")) || [];
const products = JSON.parse(localStorage.getItem("grillmasterProducts")) || [];
const customers = JSON.parse(localStorage.getItem("grillmasterCustomers")) || [];

const formatCurrency = amount => {
    return "Rs. " + Number(amount).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
};

const today = new Date().toDateString();

const todayOrders = orders.filter(order => {
    return new Date(order.date).toDateString() === today;
});

const totalSales = orders.reduce((sum, order) => {
    return sum + Number(order.total || 0);
}, 0);

const todaySales = todayOrders.reduce((sum, order) => {
    return sum + Number(order.total || 0);
}, 0);

const averageOrder = orders.length > 0
    ? totalSales / orders.length
    : 0;

document.getElementById("dashboard-date").textContent =
    new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

document.getElementById("total-products").textContent = products.length;

document.getElementById("total-customers").textContent = customers.length;

document.getElementById("total-orders").textContent = orders.length;

document.getElementById("total-sales").textContent =
    formatCurrency(totalSales);

document.getElementById("today-sales").textContent =
    formatCurrency(todaySales);

document.getElementById("today-orders").textContent =
    todayOrders.length + " orders today";

document.getElementById("average-order").textContent =
    formatCurrency(averageOrder);

const recentOrders = document.getElementById("recent-orders");

recentOrders.replaceChildren();

const latestOrders = [...orders].reverse().slice(0, 5);

if (latestOrders.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 5;
    cell.textContent = "No orders available";
    cell.className = "dashboard-empty";

    row.appendChild(cell);
    recentOrders.appendChild(row);
}

latestOrders.forEach(order => {
    const row = document.createElement("tr");

    const orderId = document.createElement("td");
    orderId.textContent = order.orderId;

    const customer = document.createElement("td");
    customer.textContent = order.customer;

    const date = document.createElement("td");
    date.textContent = order.date;

    const payment = document.createElement("td");
    payment.textContent = order.paymentMethod;

    const total = document.createElement("td");
    total.textContent = formatCurrency(order.total);

    row.append(orderId, customer, date, payment, total);

    recentOrders.appendChild(row);
});
