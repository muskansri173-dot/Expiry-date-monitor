
/* =========================================
   EXPIRY DATE MONITOR
   JavaScript Functionality
========================================= */

// 1. Get HTML Elements
const productForm = document.getElementById("productForm");
const productModal = document.getElementById("productModal");
const productTable = document.getElementById("productTable");

const productName = document.getElementById("productName");
const productCategory = document.getElementById("productCategory");
const purchaseDate = document.getElementById("purchaseDate");
const expiryDate = document.getElementById("expiryDate");
const quantity = document.getElementById("quantity");
const description = document.getElementById("description");
const editId = document.getElementById("editId");

// 2. Load Products from LocalStorage
let products = JSON.parse(localStorage.getItem("expiryProducts")) || [];

let currentFilter = "all";

// 3. Save Products to LocalStorage
function saveProducts() {
    localStorage.setItem("expiryProducts", JSON.stringify(products));
}

// 4. Get Today's Date Without Time
function getToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
}

// 5. Calculate Remaining Days
function getRemainingDays(date) {
    const expiry = new Date(date + "T00:00:00");
    const today = getToday();

    return Math.round(
        (expiry - today) / (1000 * 60 * 60 * 24)
    );
}

// 6. Determine Product Status
function getProductStatus(date) {
    const days = getRemainingDays(date);

    if (days < 0) {
        return "expired";
    } else if (days <= 7) {
        return "soon";
    } else {
        return "valid";
    }
}

// 7. Open Product Form
function openForm() {
    productForm.reset();
    editId.value = "";
    document.getElementById("formHeading").textContent = "Add Product";
    productModal.style.display = "flex";

    // Set today's date as the default purchase date
    purchaseDate.value = new Date().toLocaleDateString("en-CA");
}

// 8. Close Product Form
function closeForm() {
    productModal.style.display = "none";
    productForm.reset();
    editId.value = "";
}

// 9. Add or Update Product
productForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = productName.value.trim();
    const category = productCategory.value;
    const purchase = purchaseDate.value;
    const expiry = expiryDate.value;
    const qty = Number(quantity.value);
    const details = description.value.trim();

    if (!name || !category || !purchase || !expiry || qty < 1) {
        alert("Please enter all required product details.");
        return;
    }

    if (expiry < purchase) {
        alert("Expiry date cannot be before the purchase date.");
        return;
    }

    if (purchase > new Date().toLocaleDateString("en-CA")) {
        alert("Purchase date cannot be in the future.");
        return;
    }

    const existingId = editId.value;

    if (existingId) {

        // Update Existing Product
        const index = products.findIndex(
            product => product.id === existingId
        );

        if (index !== -1) {
            products[index] = {
                ...products[index],
                name: name,
                category: category,
                purchaseDate: purchase,
                expiryDate: expiry,
                quantity: qty,
                description: details
            };
        }

        alert("Product updated successfully!");

    } else {

        // Add New Product
        const newProduct = {
            id: Date.now().toString(),
            name: name,
            category: category,
            purchaseDate: purchase,
            expiryDate: expiry,
            quantity: qty,
            description: details
        };

        products.push(newProduct);

        alert("Product added successfully!");
    }

    saveProducts();
    closeForm();
    renderProducts();
});

// 10. Display Products in the Table
function renderProducts() {

    productTable.innerHTML = "";

    const searchValue = document
        .getElementById("searchInput")
        .value.toLowerCase();

    const categoryValue = document
        .getElementById("categoryFilter")
        .value;

    let filteredProducts = products.filter(product => {

        const matchesSearch = product.name
            .toLowerCase()
            .includes(searchValue);

        const matchesCategory =
            categoryValue === "" ||
            product.category === categoryValue;

        const status = getProductStatus(product.expiryDate);

        const matchesStatus =
            currentFilter === "all" ||
            status === currentFilter;

        return matchesSearch && matchesCategory && matchesStatus;
    });

    // Display Empty Message
    if (filteredProducts.length === 0) {
        productTable.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    No products found.
                </td>
            </tr>
        `;

        updateDashboard();
        return;
    }

    // Create Table Rows
    filteredProducts.forEach(product => {

        const remainingDays = getRemainingDays(product.expiryDate);
        const status = getProductStatus(product.expiryDate);

        let statusText = "";
        let remainingText = "";

        if (status === "expired") {
            statusText = "Expired";
            remainingText = Math.abs(remainingDays) + " days ago";
        } else if (status === "soon") {
            statusText = "Expiring Soon";
            remainingText = remainingDays + " days left";
        } else {
            statusText = "Not Yet Expired";
            remainingText = remainingDays + " days left";
        }

        const row = document.createElement("tr");

        const cells = [
            product.name,
            product.category,
            product.purchaseDate,
            product.expiryDate,
            remainingText
        ];

        cells.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Status Cell
        const statusCell = document.createElement("td");
        const statusLabel = document.createElement("span");

        statusLabel.className = "status " + status;
        statusLabel.textContent = statusText;

        statusCell.appendChild(statusLabel);
        row.appendChild(statusCell);

        // Action Buttons
        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.addEventListener("click", () => editProduct(product.id));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deleteProduct(product.id));

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        productTable.appendChild(row);
    });

    updateDashboard();
}

// 11. Edit Product
function editProduct(id) {

    const product = products.find(item => item.id === id);

    if (!product) return;

    editId.value = product.id;
    productName.value = product.name;
    productCategory.value = product.category;
    purchaseDate.value = product.purchaseDate;
    expiryDate.value = product.expiryDate;
    quantity.value = product.quantity;
    description.value = product.description || "";

    document.getElementById("formHeading").textContent = "Edit Product";

    productModal.style.display = "flex";
}

// 12. Delete Product
function deleteProduct(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    products = products.filter(product => product.id !== id);

    saveProducts();
    renderProducts();

    alert("Product deleted successfully!");
}

// 13. Update Dashboard Summary Cards
function updateDashboard() {

    const total = products.length;

    const expired = products.filter(
        product => getProductStatus(product.expiryDate) === "expired"
    ).length;

    const soon = products.filter(
        product => getProductStatus(product.expiryDate) === "soon"
    ).length;

    const valid = products.filter(
        product => getProductStatus(product.expiryDate) === "valid"
    ).length;

    document.getElementById("totalCount").textContent = total;
    document.getElementById("soonCount").textContent = soon;
    document.getElementById("expiredCount").textContent = expired;
    document.getElementById("validCount").textContent = valid;
}

// 14. Show All Products
function showAll() {
    currentFilter = "all";
    renderProducts();
}

// 15. Filter Products by Status
function filterStatus(status) {
    currentFilter = status;
    renderProducts();
}

// 16. Display Expiry Alerts
function showExpiryAlerts() {

    const expiredProducts = products.filter(
        product => getProductStatus(product.expiryDate) === "expired"
    );

    const soonProducts = products.filter(
        product => getProductStatus(product.expiryDate) === "soon"
    );

    if (expiredProducts.length > 0 || soonProducts.length > 0) {

        let message = "Expiry Reminder\n\n";

        if (expiredProducts.length > 0) {
            message += "Expired Products: " +
                expiredProducts.map(product => product.name).join(", ") +
                "\n\n";
        }

        if (soonProducts.length > 0) {
            message += "Expiring Soon: " +
                soonProducts.map(product => product.name).join(", ");
        }

        alert(message);
    }
}

// 17. Initial Application Setup
renderProducts();

// Show expiry alerts after loading the application
showExpiryAlerts();
