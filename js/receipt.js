
document.addEventListener("DOMContentLoaded", function () {

    const orders = JSON.parse(localStorage.getItem("grillmasterOrders")) || [];

    const params = new URLSearchParams(window.location.search);
    const orderId = params.get("id");

    const order = orders.find(function (item) {
        return String(item.orderId || item.id) === String(orderId);
    });

    if (!order) {
        document.querySelector(".receipt-container").textContent =
            "Order not found. Please return to POS.";
        return;
    }

    function formatCurrency(amount) {
        return "Rs. " + Number(amount || 0).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    document.getElementById("receipt-order-id").textContent =
        order.orderId || order.id || "-";

    document.getElementById("receipt-date").textContent =
        order.date || order.orderDate || "-";

    document.getElementById("receipt-customer").textContent =
        order.customerName || order.customer || "Walk-in Customer";

    document.getElementById("receipt-payment").textContent =
        order.paymentMethod || order.payment || "-";

    const itemsContainer = document.getElementById("receipt-items");

    order.items.forEach(function (item) {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = item.name || item.productName || item.product || "Product";

        const quantityCell = document.createElement("td");
        quantityCell.textContent = item.quantity || 0;

        const price = Number(item.price || 0);
        const quantity = Number(item.quantity || 0);
        const itemTotal = Number(item.subtotal ?? price * quantity);

        const priceCell = document.createElement("td");
        priceCell.textContent = formatCurrency(price);

        const totalCell = document.createElement("td");
        totalCell.textContent = formatCurrency(itemTotal);

        row.appendChild(nameCell);
        row.appendChild(quantityCell);
        row.appendChild(priceCell);
        row.appendChild(totalCell);

        itemsContainer.appendChild(row);
    });

    document.getElementById("receipt-subtotal").textContent =
        formatCurrency(order.subtotal);

    document.getElementById("receipt-discount").textContent =
        formatCurrency(order.discount);

    document.getElementById("receipt-total").textContent =
        formatCurrency(order.total);

    document.getElementById("print-receipt").addEventListener("click", function () {
        window.print();
    });

    document.getElementById("back-to-pos").addEventListener("click", function () {
        window.location.href = "pos.html";
    });

});
