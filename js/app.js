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
        link.addEventListener("click", function (event) {
            event.preventDefault();
            showPage("dashboard");
        });
    }
});


// ----------------------------------------------------------------------------------

if (document.getElementById("dashboard-date")) {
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
}


// ----------------------------------------------------------------------------------

if (document.getElementById("product-form")) {
    const defaultProducts = [
        { id: 1, name: "Classic Burger", category: "Burgers", price: 850, stock: 20 },
        { id: 2, name: "Beef Burger(M)", category: "Burgers", price: 1000, stock: 20 },
        { id: 3, name: "Crispy Cheese Burger(M)", category: "Burgers", price: 1000, stock: 15 },
        { id: 4, name: "Crispy Cheese Burger(L)", category: "Burgers", price: 1000, stock: 15 },
        { id: 5, name: "Beef Burger(L)", category: "Burgers", price: 1000, stock: 15 },
        { id: 6, name: "Chicken Pizza(L)", category: "Pizza", price: 1300, stock: 10 },
        { id: 7, name: "French Fries", category: "Fries", price: 450, stock: 25 },
        { id: 8, name: "French Fries(L)", category: "Fries", price: 650, stock: 20 },
        { id: 9, name: "French Fries(M)", category: "Fries", price: 550, stock: 20 },
        { id: 10, name: "Pepsi", category: "Drinks", price: 250, stock: 30 },
        { id: 11, name: "Coke", category: "Drinks", price: 250, stock: 30 },
        { id: 12, name: "Fanta", category: "Drinks", price: 250, stock: 30 },
        { id: 13, name: "Chocolate MilkShake", category: "Milk Shake", price: 250, stock: 15 },
        { id: 14, name: "Beef Hot Dog(L)", category: "Hot Dogs", price: 600, stock: 15 },
        { id: 15, name: "Chicken Pizza(1 Slice)", category: "Pizza", price: 400, stock: 20 }
    ];

    let products = JSON.parse(localStorage.getItem("grillmasterProducts"));

    if (!products) {
        products = defaultProducts;
        saveProducts();
    }

    const productForm = document.getElementById("product-form");
    const productTableBody = document.getElementById("product-table-body");
    const productModal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("productModal")
    );

    function saveProducts() {
        localStorage.setItem("grillmasterProducts", JSON.stringify(products));
    }

    function formatPrice(price) {
        return "Rs. " + Number(price).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function updateProductStats() {
        const available = products.filter(product => product.stock > 0).length;
        const outOfStock = products.filter(product => product.stock <= 0).length;

        document.getElementById("product-total").textContent = products.length;
        document.getElementById("available-products").textContent = available;
        document.getElementById("out-of-stock").textContent = outOfStock;
    }

    function createCell(value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        return cell;
    }

    function displayProducts() {
        productTableBody.replaceChildren();

        const searchText = document.getElementById("product-search").value.toLowerCase();
        const selectedCategory = document.getElementById("category-filter").value;

        const filteredProducts = products.filter(product => {
            const matchesSearch = product.name.toLowerCase().includes(searchText);
            const matchesCategory = selectedCategory === "all" ||
                product.category === selectedCategory;

            return matchesSearch && matchesCategory;
        });

        if (filteredProducts.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 7;
            cell.textContent = "No products found";
            cell.className = "product-empty";

            row.appendChild(cell);
            productTableBody.appendChild(row);
        }

        filteredProducts.forEach(product => {
            const row = document.createElement("tr");

            row.appendChild(createCell(product.id));
            row.appendChild(createCell(product.name));
            row.appendChild(createCell(product.category));
            row.appendChild(createCell(formatPrice(product.price)));
            row.appendChild(createCell(product.stock));

            const statusCell = document.createElement("td");
            const status = document.createElement("span");

            if (product.stock <= 0) {
                status.textContent = "Out of Stock";
                status.className = "product-status out-of-stock";
            } else if (product.stock <= 10) {
                status.textContent = "Low Stock";
                status.className = "product-status low-stock";
            } else {
                status.textContent = "Available";
                status.className = "product-status available";
            }

            statusCell.appendChild(status);
            row.appendChild(statusCell);

            const actionCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "product-action-btn product-edit-btn";
            editButton.innerHTML = '<i class="bi bi-pencil-square"></i>';
            editButton.addEventListener("click", () => editProduct(product.id));

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "product-action-btn product-delete-btn";
            deleteButton.innerHTML = '<i class="bi bi-trash"></i>';
            deleteButton.addEventListener("click", () => deleteProduct(product.id));

            actionCell.append(editButton, deleteButton);
            row.appendChild(actionCell);

            productTableBody.appendChild(row);
        });

        updateProductStats();
    }

    function resetProductForm() {
        productForm.reset();
        document.getElementById("product-id").value = "";
        document.getElementById("modal-title").textContent = "Add New Product";
        document.getElementById("save-product-btn").textContent = "Save Product";
    }

    document.getElementById("add-product-btn").addEventListener("click", resetProductForm);

    productForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const id = document.getElementById("product-id").value;
        const name = document.getElementById("product-name").value.trim();
        const category = document.getElementById("product-category").value;
        const price = Number(document.getElementById("product-price").value);
        const stock = Number(document.getElementById("product-stock").value);

        if (!name || !category || price <= 0 || stock < 0 ||
            !Number.isFinite(price) || !Number.isInteger(stock)) {
            alert("Please enter valid product details.");
            return;
        }

        if (id) {
            const product = products.find(item => item.id === Number(id));

            if (product) {
                product.name = name;
                product.category = category;
                product.price = price;
                product.stock = stock;
            }
        } else {
            const newId = products.length > 0
                ? Math.max(...products.map(item => item.id)) + 1
                : 1;

            products.push({
                id: newId,
                name,
                category,
                price,
                stock
            });
        }

        saveProducts();
        displayProducts();
        productModal.hide();
        resetProductForm();
    });

    function editProduct(id) {
        const product = products.find(item => item.id === id);

        if (!product) return;

        document.getElementById("product-id").value = product.id;
        document.getElementById("product-name").value = product.name;
        document.getElementById("product-category").value = product.category;
        document.getElementById("product-price").value = product.price;
        document.getElementById("product-stock").value = product.stock;

        document.getElementById("modal-title").textContent = "Edit Product";
        document.getElementById("save-product-btn").textContent = "Update Product";

        productModal.show();
    }

    function deleteProduct(id) {
        const confirmDelete = confirm("Are you sure you want to delete this product?");

        if (!confirmDelete) return;

        products = products.filter(product => product.id !== id);

        saveProducts();
        displayProducts();
    }

    document.getElementById("product-search").addEventListener("input", displayProducts);

    document.getElementById("category-filter").addEventListener("change", displayProducts);

    displayProducts();
}
