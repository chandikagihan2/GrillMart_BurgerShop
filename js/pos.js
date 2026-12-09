
const products = JSON.parse(
    localStorage.getItem("grillmasterProducts") || "[]"
);

let cart = [];

function addToCart(id) {
    const product = products.find(item => item.id === id);

    if (!product) return;

    const existingItem = cart.find(item => item.id === id);
    const currentQuantity = existingItem ? existingItem.quantity : 0;

    if (currentQuantity + 1 > Number(product.stock || 0)) {
        alert("Not enough stock available!");
        return;
    }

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

    const product = products.find(product => product.id === id);

    if (!product) return;

    if (
        amount > 0 &&
        item.quantity + amount > Number(product.stock || 0)
    ) {
        alert("Not enough stock available!");
        return;
    }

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

    const latestProducts = JSON.parse(
        localStorage.getItem("grillmasterProducts") || "[]"
    );

    const stockAvailable = cart.every(item => {
        const product = latestProducts.find(product => product.id === item.id);

        return product && Number(product.stock) >= item.quantity;
    });

    if (!stockAvailable) {
        alert("Stock changed! Please check product quantities.");
        return;
    }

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

    const updatedProducts = latestProducts.map(product => {
        const cartItem = cart.find(item => item.id === product.id);

        if (cartItem) {
            return {
                ...product,
                stock: Number(product.stock) - cartItem.quantity
            };
        }

        return product;
    });

    localStorage.setItem(
        "grillmasterOrders",
        JSON.stringify(orders)
    );

    localStorage.setItem(
        "grillmasterProducts",
        JSON.stringify(updatedProducts)
    );

    alert("Bill created successfully!");

    const orderId = order.orderId;

    clearCart();
    customerInput.value = "";

    window.location.href = `receipt.html?id=${orderId}`;
}

updateCart();
