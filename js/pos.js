
const products = [
    { id: 1, name: "Classic Burger", price: 850 },
    { id: 2, name: "Beef Burger(M)", price: 1000 },
    { id: 3, name: "Crispy Cheese Burger(M)", price: 1000 },
    { id: 4, name: "Crispy Cheese Burger(L)", price: 1000 },
    { id: 5, name: "Beef Burger(L)", price: 1000 },
    { id: 6, name: "Chicken Pizza(L)", price: 1300 },
    { id: 7, name: "French Fries", price: 450 },
    { id: 8, name: "French Fries(L)", price: 650 },
    { id: 9, name: "French Fries(M)", price: 550 },
    { id: 10, name: "Pepsi", price: 250 },
    { id: 11, name: "Coke", price: 250 },
    { id: 12, name: "Fanta", price: 250 },
    { id: 13, name: "Chocolate MilkShake", price: 250 },
    { id: 14, name: "Beef Hot Dog(L)", price: 600 },
    { id: 15, name: "Chicken Pizza(1 Slice)", price: 400 }
];

let cart = [];

function addToCart(id) {
    const product = products.find(item => item.id === id);

    if (!product) return;

    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCart();
}

function updateCart() {
    const cartItems = document.getElementById("cart-items");

    cartItems.replaceChildren();

    let subtotal = 0;
    let totalItems = 0;

    if (cart.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "Your cart is empty";
        emptyMessage.className = "empty-cart";
        cartItems.appendChild(emptyMessage);
    }

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;

        subtotal += itemTotal;
        totalItems += item.quantity;

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        const details = document.createElement("div");
        details.className = "cart-item-details";

        const name = document.createElement("h6");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = `Rs. ${item.price.toFixed(2)}`;

        details.append(name, price);

        const quantityControls = document.createElement("div");
        quantityControls.className = "quantity-controls";

        const decreaseButton = document.createElement("button");
        decreaseButton.textContent = "−";
        decreaseButton.type = "button";
        decreaseButton.addEventListener("click", () => {
            changeQuantity(item.id, -1);
        });

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const increaseButton = document.createElement("button");
        increaseButton.textContent = "+";
        increaseButton.type = "button";
        increaseButton.addEventListener("click", () => {
            changeQuantity(item.id, 1);
        });

        quantityControls.append(
            decreaseButton,
            quantity,
            increaseButton
        );

        const itemPrice = document.createElement("strong");
        itemPrice.textContent = `Rs. ${itemTotal.toFixed(2)}`;

        const removeButton = document.createElement("button");
        removeButton.className = "remove-item";
        removeButton.type = "button";
        removeButton.textContent = "Remove";
        removeButton.addEventListener("click", () => {
            removeItem(item.id);
        });

        cartItem.append(
            details,
            quantityControls,
            itemPrice,
            removeButton
        );

        cartItems.appendChild(cartItem);
    });

    document.getElementById("cart-count").textContent = totalItems;
    document.getElementById("subtotal").textContent = `Rs. ${subtotal.toFixed(2)}`;
    document.getElementById("discount").textContent = "Rs. 0.00";
    document.getElementById("total").textContent = `Rs. ${subtotal.toFixed(2)}`;
}

function changeQuantity(id, amount) {
    const item = cart.find(product => product.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        removeItem(id);
        return;
    }

    updateCart();
}

function removeItem(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

function clearCart() {
    cart = [];
    updateCart();
}

function createBill() {
    if (cart.length === 0) {
        alert("Please add products to the cart!");
        return;
    }

    const customerInput = document.getElementById("customer-name");
    const paymentInput = document.getElementById("payment-method");

    const customerName = customerInput.value.trim() || "Walk-in Customer";
    const paymentMethod = paymentInput.value;

    const subtotal = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    const discount = 0;
    const total = subtotal - discount;

    const order = {
        orderId: "GM" + Date.now(),
        date: new Date().toLocaleString(),
        customer: customerName,
        items: cart.map(item => ({ ...item })),
        subtotal: subtotal,
        discount: discount,
        total: total,
        paymentMethod: paymentMethod
    };

    const orders = JSON.parse(
        localStorage.getItem("grillmasterOrders") || "[]"
    );

    orders.push(order);

    localStorage.setItem(
        "grillmasterOrders",
        JSON.stringify(orders)
    );

    alert("Bill created successfully!");

    const orderId = order.orderId;

    clearCart();
    customerInput.value = "";

    window.location.href = `receipt.html?id=${orderId}`;
}

updateCart();
