
document.addEventListener("DOMContentLoaded", function () {

    const storageKey = "grillmasterOrders";

    let orders = JSON.parse(localStorage.getItem(storageKey)) || [];

    const tableBody = document.getElementById("orders-table-body");
    const emptyState = document.getElementById("orders-empty");

    const detailsModal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("orderDetailsModal")
    );

    function formatCurrency(amount) {
        return "Rs. " + Number(amount || 0).toLocaleString("en-LK", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function getOrderId(order) {
        return order.orderId || order.id || "-";
    }

    function getCustomerName(order) {
        return order.customerName || order.customer || "Walk-in Customer";
    }

    function getPaymentMethod(order) {
        return order.paymentMethod || order.payment || "-";
    }

    function getOrderDate(order) {
        return order.date || order.orderDate || "-";
    }

    function getOrderTotal(order) {
        return Number(order.total || 0);
    }

    function getItems(order) {
        return Array.isArray(order.items) ? order.items : [];
    }

    function getItemCount(order) {
        return getItems(order).reduce((total, item) => {
            return total + Number(item.quantity || 0);
        }, 0);
    }

    function createCell(value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        return cell;
    }

    function displayOrders() {

        tableBody.replaceChildren();

        const searchText = document.getElementById("orders-search")
            .value.trim().toLowerCase();

        const selectedPayment = document.getElementById("payment-filter").value;

        const filteredOrders = orders.filter(order => {

            const matchesSearch =
                String(getOrderId(order)).toLowerCase().includes(searchText) ||
                getCustomerName(order).toLowerCase().includes(searchText);

            const matchesPayment =
                selectedPayment === "all" ||
                getPaymentMethod(order).toLowerCase() === selectedPayment.toLowerCase();

            return matchesSearch && matchesPayment;
        });

        emptyState.classList.toggle("d-none", filteredOrders.length !== 0);

        filteredOrders.forEach(order => {

            const row = document.createElement("tr");

            row.appendChild(createCell(getOrderId(order)));
            row.appendChild(createCell(getCustomerName(order)));
            row.appendChild(createCell(getOrderDate(order)));
            row.appendChild(createCell(getItemCount(order)));
            row.appendChild(createCell(getPaymentMethod(order)));
            row.appendChild(createCell(formatCurrency(getOrderTotal(order))));

            const actionCell = document.createElement("td");

            const viewButton = document.createElement("button");
            viewButton.type = "button";
            viewButton.className = "order-view-btn";

            const viewIcon = document.createElement("i");
            viewIcon.className = "bi bi-eye";

            viewButton.appendChild(viewIcon);
            viewButton.appendChild(document.createTextNode(" View"));

            viewButton.addEventListener("click", function () {
                viewOrderDetails(order);
            });

            actionCell.appendChild(viewButton);
            row.appendChild(actionCell);

            tableBody.appendChild(row);
        });

        updateStats();
    }

    function updateStats() {

        const today = new Date().toDateString();

        const todayOrders = orders.filter(order => {

            const orderDate = new Date(getOrderDate(order));

            return !isNaN(orderDate.getTime()) &&
                orderDate.toDateString() === today;
        }).length;

        const totalRevenue = orders.reduce((total, order) => {
            return total + getOrderTotal(order);
        }, 0);

        document.getElementById("total-orders").textContent = orders.length;

        document.getElementById("total-revenue").textContent =
            formatCurrency(totalRevenue);

        document.getElementById("today-orders").textContent = todayOrders;
    }

    function viewOrderDetails(order) {

        document.getElementById("detail-order-id").textContent =
            getOrderId(order);

        document.getElementById("detail-customer").textContent =
            getCustomerName(order);

        document.getElementById("detail-date").textContent =
            getOrderDate(order);

        document.getElementById("detail-payment").textContent =
            getPaymentMethod(order);

        const itemsBody = document.getElementById("order-details-items");

        itemsBody.replaceChildren();

        getItems(order).forEach(item => {

            const row = document.createElement("tr");

            const name = item.name || item.productName || "Product";
            const price = Number(item.price || 0);
            const quantity = Number(item.quantity || 0);
            const subtotal = Number(item.subtotal ?? price * quantity);

            row.appendChild(createCell(name));
            row.appendChild(createCell(formatCurrency(price)));
            row.appendChild(createCell(quantity));
            row.appendChild(createCell(formatCurrency(subtotal)));

            itemsBody.appendChild(row);
        });

        document.getElementById("detail-subtotal").textContent =
            formatCurrency(order.subtotal);

        document.getElementById("detail-discount").textContent =
            formatCurrency(order.discount);

        document.getElementById("detail-total").textContent =
            formatCurrency(getOrderTotal(order));

        detailsModal.show();
    }

    document.getElementById("orders-date").textContent =
        new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });

    document.getElementById("orders-search").addEventListener(
        "input",
        displayOrders
    );

    document.getElementById("payment-filter").addEventListener(
        "change",
        displayOrders
    );

    document.getElementById("refresh-orders").addEventListener(
        "click",
        function () {
            orders = JSON.parse(localStorage.getItem(storageKey)) || [];
            displayOrders();
        }
    );

    displayOrders();

});
