
const orders = JSON.parse(
    localStorage.getItem("grillmasterOrders") || "[]"
);

const params = new URLSearchParams(window.location.search);
const orderId = params.get("id");

const order = orders.find(item => item.orderId === orderId);

function formatCurrency(amount) {
    return `Rs. ${Number(amount || 0).toFixed(2)}`;
}

function displayReceipt() {
    if (!order) {
        document.querySelector(".receipt-container").textContent =
            "Order not found!";
        return;
    }

    document.getElementById("receipt-order-id").textContent = order.orderId;
    document.getElementById("receipt-date").textContent = order.date;
    document.getElementById("receipt-customer").textContent = order.customer;
    document.getElementById("receipt-payment").textContent = order.paymentMethod;

    const itemsContainer = document.getElementById("receipt-items");
    itemsContainer.replaceChildren();

    order.items.forEach(item => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = item.name;

        const quantityCell = document.createElement("td");
        quantityCell.textContent = item.quantity;

        const priceCell = document.createElement("td");
        priceCell.textContent = formatCurrency(item.price);

        const totalCell = document.createElement("td");
        totalCell.textContent = formatCurrency(
            item.price * item.quantity
        );

        row.append(
            nameCell,
            quantityCell,
            priceCell,
            totalCell
        );

        itemsContainer.appendChild(row);
    });

    document.getElementById("receipt-subtotal").textContent =
        formatCurrency(order.subtotal);

    document.getElementById("receipt-discount").textContent =
        formatCurrency(order.discount);

    document.getElementById("receipt-total").textContent =
        formatCurrency(order.total);
}

document.getElementById("print-receipt").addEventListener("click", () => {
    window.print();
});

document.getElementById("back-to-pos").addEventListener("click", () => {
    window.location.href = "pos.html";
});

displayReceipt();
