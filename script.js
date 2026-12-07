// Get the parts of the page that JavaScript needs
const productGrid = document.getElementById("product-grid");
const productForm = document.getElementById("product-form");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const wishlistFilter = document.getElementById("wishlist-filter");
const productCount = document.getElementById("product-count");

// Load saved products and wishlist from the browser
let products = JSON.parse(localStorage.getItem("campusProducts")) || [];
let wishlist = JSON.parse(localStorage.getItem("campusWishlist")) || [];
let showWishlistOnly = false;

// Some products to show when the website is opened for the first time
const sampleProducts = [
    { id: 1, name: "Engineering Mathematics", price: 450, category: "Books", image: "📚", description: "Useful mathematics book for students." },
    { id: 2, name: "Wireless Headphones", price: 1200, category: "Electronics", image: "🎧", description: "Headphones in good working condition." },
    { id: 3, name: "College Backpack", price: 850, category: "Fashion", image: "🎒", description: "A spacious bag for college." },
    { id: 4, name: "Study Notebook Set", price: 250, category: "Stationery", image: "📒", description: "Notebooks for taking class notes." },
    { id: 5, name: "Scientific Calculator", price: 950, category: "Electronics", image: "🧮", description: "A useful calculator for science students." },
    { id: 6, name: "Drawing Supplies", price: 350, category: "Others", image: "✏️", description: "Basic drawing materials." }
];

// Add sample products if there are no saved products
if (products.length === 0) {
    products = sampleProducts;
    saveProducts();
}

// Save products in the browser
function saveProducts() {
    localStorage.setItem("campusProducts", JSON.stringify(products));
}

// Save wishlist in the browser
function saveWishlist() {
    localStorage.setItem("campusWishlist", JSON.stringify(wishlist));
}

// This keeps text entered by users from being treated as HTML
function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, function(letter) {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };
        return characters[letter];
    });
}

// Show products on the page
function displayProducts() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    // Keep products that match the search, category and wishlist
    const filteredProducts = products.filter(function(product) {
        const matchesSearch = product.name.toLowerCase().includes(searchText) ||
            product.description.toLowerCase().includes(searchText);

        const matchesCategory = selectedCategory === "All" ||
            product.category === selectedCategory;

        const matchesWishlist = !showWishlistOnly ||
            wishlist.includes(product.id);

        return matchesSearch && matchesCategory && matchesWishlist;
    });

    productCount.textContent = filteredProducts.length + " Products";
    productGrid.innerHTML = "";

    // Show a message if nothing matches
    if (filteredProducts.length === 0) {
        productGrid.innerHTML = '<p class="empty-message">No products found. Try another search!</p>';
        return;
    }

    // Make a card for each product
    filteredProducts.forEach(function(product) {
        const isSaved = wishlist.includes(product.id);
        const card = document.createElement("div");

        card.className = "product-card";
        card.innerHTML = `
            <div class="product-image">${escapeHTML(product.image)}</div>
            <div class="product-info">
                <span class="product-category">${escapeHTML(product.category)}</span>
                <h3>${escapeHTML(product.name)}</h3>
                <p class="product-description">${escapeHTML(product.description)}</p>
                <div class="product-bottom">
                    <span class="product-price">Rs. ${Number(product.price).toLocaleString("en-IN")}</span>
                    <button class="wish-btn ${isSaved ? "saved" : ""}" data-action="wishlist" data-id="${product.id}">
                        ${isSaved ? "♥" : "♡"}
                    </button>
                </div>
                <button class="buy-btn" data-action="buy" data-id="${product.id}">Contact Seller</button>
                <button class="remove-btn" data-action="delete" data-id="${product.id}">Remove Listing</button>
            </div>
        `;

        productGrid.appendChild(card);
    });
}

// Add a new product when the form is submitted
productForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("product-name").value.trim();
    const price = Number(document.getElementById("product-price").value);
    const category = document.getElementById("product-category").value;
    const image = document.getElementById("product-image").value;
    const description = document.getElementById("product-description").value.trim();

    if (!Number.isFinite(price) || price < 0) {
        alert("Please enter a valid price.");
        return;
    }

    const newProduct = {
        id: Date.now(),
        name: name,
        price: price,
        category: category,
        image: image,
        description: description
    };

    products.unshift(newProduct);
    saveProducts();
    productForm.reset();

    // Reset filters so the new product can be seen
    searchInput.value = "";
    categoryFilter.value = "All";
    showWishlistOnly = false;
    wishlistFilter.classList.remove("active");

    displayProducts();
    alert("Your product has been added!");
});

// Check which product button was clicked
productGrid.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const productId = Number(button.dataset.id);
    const action = button.dataset.action;

    // Add or remove a product from wishlist
    if (action === "wishlist") {
        if (wishlist.includes(productId)) {
            wishlist = wishlist.filter(function(id) {
                return id !== productId;
            });
        } else {
            wishlist.push(productId);
        }

        saveWishlist();
        displayProducts();
    }

    // Show a simple message about contacting the seller
    if (action === "buy") {
        const product = products.find(function(item) {
            return item.id === productId;
        });

        if (product) {
            alert("You selected: " + product.name +
                "\nPrice: Rs. " + product.price +
                "\n\nSeller contact is only a demo in this project.");
        }
    }

    // Remove a product from the list
    if (action === "delete") {
        const sure = confirm("Do you want to remove this product?");

        if (sure) {
            products = products.filter(function(item) {
                return item.id !== productId;
            });

            wishlist = wishlist.filter(function(id) {
                return id !== productId;
            });

            saveProducts();
            saveWishlist();
            displayProducts();
        }
    }
});

// Search when the user types
searchInput.addEventListener("input", displayProducts);

// Filter when a category is selected
categoryFilter.addEventListener("change", displayProducts);

// Show only wishlist products when this button is clicked
wishlistFilter.addEventListener("click", function() {
    showWishlistOnly = !showWishlistOnly;
    wishlistFilter.classList.toggle("active", showWishlistOnly);
    displayProducts();
});

// Show the products when the page first loads
displayProducts();
