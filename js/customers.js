(function () {
    const form = document.getElementById("customer-form");
    if (!form) return;

    const storageKey = "grillmasterCustomers";
    let customers = JSON.parse(localStorage.getItem(storageKey)) || [];

    const tableBody = document.getElementById("customer-table-body");
    const emptyState = document.getElementById("customer-empty");
    const modal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("customerModal")
    );

    function saveCustomers() {
        localStorage.setItem(storageKey, JSON.stringify(customers));
    }

    function createCell(value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        return cell;
    }

    function displayCustomers() {
        tableBody.replaceChildren();

        const searchText = document.getElementById("customer-search")
            .value.trim().toLowerCase();
        const selectedStatus = document.getElementById("customer-filter").value;

        const filteredCustomers = customers.filter(customer => {
            const matchesSearch =
                customer.name.toLowerCase().includes(searchText) ||
                customer.phone.toLowerCase().includes(searchText) ||
                (customer.email || "").toLowerCase().includes(searchText);
            const matchesStatus =
                selectedStatus === "all" ||
                customer.status.toLowerCase() === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        emptyState.classList.toggle("d-none", filteredCustomers.length !== 0);

        filteredCustomers.forEach(customer => {
            const row = document.createElement("tr");
            row.appendChild(createCell(customer.id));
            row.appendChild(createCell(customer.name));
            row.appendChild(createCell(customer.phone));
            row.appendChild(createCell(customer.email || "-"));
            row.appendChild(createCell(customer.joinedDate));

            const statusCell = document.createElement("td");
            const status = document.createElement("span");
            status.className =
                "customers-status " + customer.status.toLowerCase();
            status.textContent = customer.status;
            statusCell.appendChild(status);
            row.appendChild(statusCell);

            const actionCell = document.createElement("td");
            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "customers-action-btn customers-edit-btn";
            const editIcon = document.createElement("i");
            editIcon.className = "bi bi-pencil-square";
            editButton.appendChild(editIcon); editButton.setAttribute("aria-label", "Edit customer");
            editButton.addEventListener("click", () => editCustomer(customer.id));

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "customers-action-btn customers-delete-btn";
            const deleteIcon = document.createElement("i");
            deleteIcon.className = "bi bi-trash";
            deleteButton.appendChild(deleteIcon);
            deleteButton.setAttribute("aria-label", "Delete customer");
            deleteButton.addEventListener("click", () => deleteCustomer(customer.id));

            actionCell.append(editButton, deleteButton);
            row.appendChild(actionCell);
            tableBody.appendChild(row);
        });

        updateStats();
    }

    function updateStats() {
        const today = new Date().toDateString();
        const newCustomers = customers.filter(customer =>
            new Date(customer.joinedDate).toDateString() === today
        ).length;
        const activeCustomers = customers.filter(customer =>
            customer.status === "Active"
        ).length;

        document.getElementById("total-customers").textContent = customers.length;
        document.getElementById("new-customers").textContent = newCustomers;
        document.getElementById("active-customers").textContent = activeCustomers;
    }

    function resetForm() {
        form.reset();
        document.getElementById("customer-id").value = "";
        document.getElementById("customer-modal-title").textContent =
            "Add New Customer";
        document.getElementById("save-customer-btn").textContent =
            "Save Customer";
        document.getElementById("customer-status").value = "Active";
    }

    function editCustomer(id) {
        const customer = customers.find(item => item.id === id);
        if (!customer) return;

        document.getElementById("customer-id").value = customer.id;
        document.getElementById("customer-name").value = customer.name;
        document.getElementById("customer-phone").value = customer.phone;
        document.getElementById("customer-email").value = customer.email || "";
        document.getElementById("customer-status").value = customer.status;
        document.getElementById("customer-modal-title").textContent =
            "Edit Customer";
        document.getElementById("save-customer-btn").textContent =
            "Update Customer";
        modal.show();
    }

    function deleteCustomer(id) {
        if (!confirm("Are you sure you want to delete this customer?")) return;

        customers = customers.filter(customer => customer.id !== id);
        saveCustomers();
        displayCustomers();
    }

    document.getElementById("customer-date").textContent =
        new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });

    document.getElementById("add-customer-btn").addEventListener("click", () => {
        resetForm();
        modal.show();
    });

    document.getElementById("customer-search").addEventListener("input",
        displayCustomers);
    document.getElementById("customer-filter").addEventListener("change",
        displayCustomers);

    form.addEventListener("submit", event => {
        event.preventDefault();

        const id = document.getElementById("customer-id").value;
        const name = document.getElementById("customer-name").value.trim();
        const phone = document.getElementById("customer-phone").value.trim();
        const email = document.getElementById("customer-email").value.trim();
        const status = document.getElementById("customer-status").value;

        if (!name || !phone) {
            alert("Please enter the customer name and phone number.");
            return;
        }

        if (id) {
            const customer = customers.find(item => item.id === Number(id));
            if (customer) {
                customer.name = name;
                customer.phone = phone;
                customer.email = email;
                customer.status = status;
            }
        } else {
            const newId = customers.length > 0
                ? Math.max(...customers.map(item => item.id)) + 1
                : 1;

            customers.push({
                id: newId,
                name,
                phone,
                email,
                status,
                joinedDate: new Date().toLocaleDateString("en-US")
            });
        }

        saveCustomers();
        displayCustomers();
        modal.hide();
        resetForm();
    });

    displayCustomers();
})(); P
