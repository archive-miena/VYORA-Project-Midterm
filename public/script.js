/* =====================================================
   1. DOM ELEMENTS
===================================================== */

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const searchToggle = document.getElementById("searchToggle");
const searchContainer = document.getElementById("searchContainer");

const productModal = document.getElementById("productModal");
const checkoutModal = document.getElementById("checkoutModal");

const modalBuyButton = document.getElementById("modalBuyButton");

const packageGrid = document.getElementById("packageGrid");
const checkoutTotal = document.getElementById("checkoutTotal");


/* =====================================================
   2. GLOBAL STATE
===================================================== */

let allProducts = [];

let currentFilter = "All";

let currentSearch = "";

let selectedProduct = null;

let selectedPackage = null;


/* =====================================================
   3. PRODUCT ICONS
===================================================== */

const productIcons = {
    "Mobile Legends": "💎",
    "Free Fire": "🔥",
    "Genshin Impact": "🌌",
    "Honkai Star Rail": "🚄",
    "PUBG Mobile": "🎯",
    "Valorant": "⚔️",
    "Roblox": "🧱",
    "Steam Wallet": "🎮",

    "Spotify Premium": "🎧",
    "Apple Music": "🎵",

    "Netflix": "🎬",
    "Disney Plus": "✨",
    "YouTube Premium": "▶️",
    "Crunchyroll": "🍥",

    "Canva Pro": "🎨",
    "ChatGPT Plus": "🤖"
};


/* =====================================================
   4. PRODUCT COLORS
===================================================== */

const productColors = {
    "Mobile Legends": "#176B62",
    "Free Fire": "#8C3B21",
    "Genshin Impact": "#514A8D",
    "Honkai Star Rail": "#584080",
    "PUBG Mobile": "#7A5B27",
    "Valorant": "#8C2F3B",
    "Roblox": "#4A5057",
    "Steam Wallet": "#284D70",

    "Spotify Premium": "#176B42",
    "Apple Music": "#883B55",

    "Netflix": "#7B1F28",
    "Disney Plus": "#3C397D",
    "YouTube Premium": "#8A2727",
    "Crunchyroll": "#77521C",

    "Canva Pro": "#285F7D",
    "ChatGPT Plus": "#176B62"
};


/* =====================================================
   5. FORMAT CURRENCY
===================================================== */

function formatRupiah(number) {

    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(number) || 0);

}


/* =====================================================
   6. LOAD PRODUCTS FROM API
===================================================== */

async function loadProducts() {

    if (!productGrid) return;

    productGrid.innerHTML = `
        <div class="loading-products">
            <p>Loading VYORA products...</p>
        </div>
    `;

    try {

        const response = await fetch("/api/products");

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        const result = await response.json();

        // Supports either an array or { data: [...] }
        allProducts = Array.isArray(result)
            ? result
            : result.data || [];

        renderProducts();

    } catch (error) {

        console.error("Product loading error:", error);

        productGrid.innerHTML = `
            <div class="empty-result">
                <h3>Unable to load products</h3>
                <p>Please make sure the VYORA server is running.</p>
                <button onclick="loadProducts()">Try Again</button>
            </div>
        `;

    }

}


/* =====================================================
   7. RENDER PRODUCTS
===================================================== */

function renderProducts() {

    if (!productGrid) return;

    const filteredProducts = allProducts.filter(product => {

        const matchesCategory =
            currentFilter === "All" ||
            product.category === currentFilter;

        const searchText = currentSearch.toLowerCase();

        const matchesSearch =
            product.name.toLowerCase().includes(searchText) ||
            (product.category || "").toLowerCase().includes(searchText) ||
            (product.type || "").toLowerCase().includes(searchText);

        return matchesCategory && matchesSearch;

    });


    if (filteredProducts.length === 0) {

        productGrid.innerHTML = `
            <div class="empty-result">
                <h3>No products found</h3>
                <p>Try another product or category.</p>
            </div>
        `;

        return;

    }


    productGrid.innerHTML = filteredProducts.map(product => {

        const icon = productIcons[product.name] || "✨";

        const color = productColors[product.name] || "#0c4b43";

        const price = Number(product.price) || 0;

        const originalPrice =
            Number(product.originalPrice) || price;

        const discount =
            Number(product.discount) || 0;


        return `
            <div class="product-card reveal"
                 onclick="showProduct('${product.id}')">

                <div class="product-visual"
                     style="background:linear-gradient(135deg,${color},#080c0b)">

                    ${product.popular ? `
                        <div class="popular-badge">
                            BEST SELLER
                        </div>
                    ` : ""}

                    ${discount > 0 ? `
                        <div class="product-discount">
                            -${discount}%
                        </div>
                    ` : ""}

                    <div class="product-icon">
                        ${icon}
                    </div>

                </div>


                <div class="product-info">

                    <span class="product-category">
                        ${product.category || "Digital"}
                    </span>

                    <h3>${product.name}</h3>

                    <p class="product-type">
                        ${product.type || "Digital Product"}
                    </p>

                    <div class="product-pricing">

                        <div class="product-price">
                            ${formatRupiah(price)}
                        </div>

                            ${originalPrice > price ? `
                                <del class="product-original-price">
                                    ${formatRupiah(originalPrice)}
                                </del>
                            ` : ""}

                    </div>

                    <button class="product-button"
                        onclick="event.stopPropagation(); showProduct('${product.id}')">

                        Explore Product ↗

                    </button>

                </div>

            </div>
        `;

    }).join("");


    // Reveal product cards after rendering
    observeRevealElements();

}


/* =====================================================
   8. PRODUCT DETAIL MODAL
===================================================== */

function showProduct(productId) {

    const product = allProducts.find(
        item => String(item.id) === String(productId)
    );

    if (!product) {
        console.error("Product not found:", productId);
        return;
    }

    selectedProduct = product;


    const modalIcon = document.getElementById("modalIcon");
    const modalCategory = document.getElementById("modalCategory");
    const modalName = document.getElementById("modalName");
    const modalDescription = document.getElementById("modalDescription");
    const modalPrice = document.getElementById("modalPrice");
    const modalOriginalPrice = document.getElementById("modalOriginalPrice");
    const modalDiscount = document.getElementById("modalDiscount");


    if (modalIcon) {
        modalIcon.textContent =
            productIcons[product.name] || "✨";
    }

    if (modalCategory) {
        modalCategory.textContent =
            product.category || "DIGITAL";
    }

    if (modalName) {
        modalName.textContent = product.name;
    }

    if (modalDescription) {
        modalDescription.textContent =
            getProductDescription(product);
    }

    if (modalPrice) {
        modalPrice.textContent =
            formatRupiah(product.price);
    }

    if (modalOriginalPrice) {

        modalOriginalPrice.textContent =
            formatRupiah(product.originalPrice || product.price);

        modalOriginalPrice.style.display =
            product.originalPrice > product.price
                ? "inline"
                : "none";

    }

    if (modalDiscount) {

        modalDiscount.textContent =
            `${product.discount || 0}% OFF`;

        modalDiscount.style.display =
            product.discount > 0
                ? "inline-block"
                : "none";

    }


    if (modalBuyButton) {

        modalBuyButton.onclick = function() {

            closeProductModal();

            openCheckout(product);

        };

    }


    if (productModal) {

        productModal.classList.add("show");

        document.body.style.overflow = "hidden";

    }

}


/* =====================================================
   9. PRODUCT DESCRIPTIONS
===================================================== */

function getProductDescription(product) {

    const descriptions = {

        "Mobile Legends":
            "Top up Diamond Mobile Legends dengan proses pemesanan yang mudah. Pilih jumlah Diamond dan masukkan User ID serta Zone ID.",

        "Free Fire":
            "Isi Diamond Free Fire untuk membeli skin, bundle, karakter, dan berbagai item menarik.",

        "Genshin Impact":
            "Dapatkan Genesis Crystal dan Blessing untuk mendukung petualanganmu di Teyvat.",

        "Honkai Star Rail":
            "Top up Oneiric Shard dan Express Supply Pass untuk perjalanan interstellar.",

        "PUBG Mobile":
            "Isi UC PUBG Mobile untuk mendapatkan skin, Royale Pass, dan item favoritmu.",

        "Valorant":
            "Top up Valorant Points untuk membeli skin senjata dan item premium.",

        "Roblox":
            "Dapatkan Robux untuk menikmati berbagai item dan pengalaman di Roblox.",

        "Steam Wallet":
            "Isi Steam Wallet untuk membeli game, DLC, dan berbagai konten di Steam.",

        "Spotify Premium":
            "Nikmati musik favorit tanpa iklan dengan pengalaman Spotify Premium.",

        "Apple Music":
            "Nikmati jutaan lagu dan playlist menggunakan Apple Music.",

        "Netflix":
            "Nikmati berbagai film, serial, dan konten hiburan Netflix.",

        "Disney Plus":
            "Streaming film dan serial dari berbagai dunia hiburan Disney.",

        "YouTube Premium":
            "Nikmati video tanpa iklan dan pengalaman YouTube Premium.",

        "Crunchyroll":
            "Nikmati berbagai anime favorit dengan pengalaman streaming premium.",

        "Canva Pro":
            "Buat desain lebih kreatif dengan berbagai fitur premium Canva.",

        "ChatGPT Plus":
            "Nikmati pengalaman AI premium untuk membantu produktivitas dan kreativitas."
    };


    return descriptions[product.name] ||
        `Nikmati layanan ${product.name} melalui VYORA Digital Store.`;

}


/* =====================================================
   10. CLOSE PRODUCT MODAL
===================================================== */

function closeProductModal() {

    if (productModal) {
        productModal.classList.remove("show");
    }

    document.body.style.overflow = "";

}


/* =====================================================
   11. GAME TOP UP PACKAGES
===================================================== */

const gamePackages = {

    "Mobile Legends": [
        { name: "86 Diamonds", price: 20000 },
        { name: "172 Diamonds", price: 39000 },
        { name: "257 Diamonds", price: 58000 },
        { name: "344 Diamonds", price: 77000 },
        { name: "514 Diamonds", price: 115000 },
        { name: "878 Diamonds", price: 190000 }
    ],

    "Free Fire": [
        { name: "70 Diamonds", price: 10000 },
        { name: "140 Diamonds", price: 19000 },
        { name: "355 Diamonds", price: 45000 },
        { name: "720 Diamonds", price: 89000 },
        { name: "1000 Diamonds", price: 125000 }
    ],

    "Genshin Impact": [
        { name: "60 Genesis Crystals", price: 16000 },
        { name: "300 Genesis Crystals", price: 79000 },
        { name: "980 Genesis Crystals", price: 239000 },
        { name: "Blessing of the Welkin Moon", price: 79000 }
    ],

    "Honkai Star Rail": [
        { name: "60 Oneiric Shards", price: 16000 },
        { name: "300 Oneiric Shards", price: 79000 },
        { name: "980 Oneiric Shards", price: 239000 },
        { name: "Express Supply Pass", price: 79000 }
    ],

    "PUBG Mobile": [
        { name: "60 UC", price: 16000 },
        { name: "325 UC", price: 79000 },
        { name: "660 UC", price: 159000 },
        { name: "1800 UC", price: 399000 }
    ],

    "Valorant": [
        { name: "125 VP", price: 16000 },
        { name: "420 VP", price: 50000 },
        { name: "700 VP", price: 80000 },
        { name: "1375 VP", price: 150000 }
    ],

    "Roblox": [
        { name: "80 Robux", price: 16000 },
        { name: "400 Robux", price: 79000 },
        { name: "800 Robux", price: 149000 },
        { name: "1700 Robux", price: 299000 }
    ],

    "Steam Wallet": [
        { name: "Steam Wallet 12K", price: 12000 },
        { name: "Steam Wallet 45K", price: 45000 },
        { name: "Steam Wallet 60K", price: 60000 },
        { name: "Steam Wallet 120K", price: 120000 }
    ]

};


/* =====================================================
   12. PREMIUM SUBSCRIPTION PACKAGES
===================================================== */

const premiumPackages = {

    "Spotify Premium": [
        { name: "1 Month", price: 42000 },
        { name: "3 Months", price: 115000 },
        { name: "6 Months", price: 220000 },
        { name: "12 Months", price: 420000 }
    ],

    "Apple Music": [
        { name: "1 Month", price: 35000 },
        { name: "3 Months", price: 99000 },
        { name: "6 Months", price: 190000 },
        { name: "12 Months", price: 350000 }
    ],

    "Netflix": [
        { name: "1 Month", price: 59000 },
        { name: "3 Months", price: 165000 },
        { name: "6 Months", price: 320000 }
    ],

    "Disney Plus": [
        { name: "1 Month", price: 45000 },
        { name: "3 Months", price: 125000 },
        { name: "6 Months", price: 240000 }
    ],

    "YouTube Premium": [
        { name: "1 Month", price: 35000 },
        { name: "3 Months", price: 99000 },
        { name: "6 Months", price: 190000 },
        { name: "12 Months", price: 350000 }
    ],

    "Crunchyroll": [
        { name: "1 Month", price: 30000 },
        { name: "3 Months", price: 85000 },
        { name: "6 Months", price: 160000 },
        { name: "12 Months", price: 300000 }
    ],

    "Canva Pro": [
        { name: "1 Month", price: 45000 },
        { name: "3 Months", price: 125000 },
        { name: "6 Months", price: 240000 },
        { name: "12 Months", price: 450000 }
    ],

    "ChatGPT Plus": [
        { name: "1 Month", price: 100000 },
        { name: "3 Months", price: 290000 },
        { name: "6 Months", price: 570000 }
    ]

};


/* =====================================================
   13. OPEN CHECKOUT
===================================================== */

function openCheckout(product) {

    if (!checkoutModal || !packageGrid) {
        alert("Checkout modal belum ditemukan di HTML.");
        return;
    }

    selectedProduct = product;

    selectedPackage = null;


    const productName =
        document.getElementById("checkoutProductName");

    const productCategory =
        document.getElementById("checkoutProductCategory");

    const checkoutIcon =
        document.getElementById("checkoutIcon");


    if (productName) {
        productName.textContent = product.name;
    }

    if (productCategory) {
        productCategory.textContent = product.category;
    }

    if (checkoutIcon) {
        checkoutIcon.textContent =
            productIcons[product.name] || "✨";
    }


    // Select package list
    const packages =
        gamePackages[product.name] ||
        premiumPackages[product.name] ||
        [
            { name: "Standard Package", price: product.price },
            { name: "Premium Package", price: product.price * 2 }
        ];


    // Clear old package selections
    packageGrid.innerHTML = "";


    // Create package cards
    packages.forEach((item, index) => {

        const option = document.createElement("button");

        option.type = "button";

        option.className = "package-option";

        option.innerHTML = `
            <strong>${item.name}</strong>
            <span>${formatRupiah(item.price)}</span>
        `;


        option.addEventListener("click", function() {

            document.querySelectorAll(".package-option")
                .forEach(element => {
                    element.classList.remove("selected");
                });

            option.classList.add("selected");

            selectedPackage = item;

            if (checkoutTotal) {
                checkoutTotal.textContent =
                    formatRupiah(item.price);
            }

        });


        packageGrid.appendChild(option);


        // Select first package automatically
        if (index === 0) {
            option.click();
        }

    });


    // User ID / Zone ID settings
    const userInput =
        document.getElementById("checkoutUserId");

    const zoneInput =
        document.getElementById("checkoutZoneId");


    if (userInput) {
        userInput.value = "";
        userInput.placeholder =
            product.category === "Game"
                ? "Enter Player ID"
                : "Enter Email / Account ID";
    }


    if (zoneInput) {

        zoneInput.value = "";

        const isML =
            product.name === "Mobile Legends";

        zoneInput.style.display =
            isML ? "block" : "none";

        zoneInput.required = isML;

        zoneInput.placeholder =
            "Enter Zone ID";

    }


    // Reset payment method
    const paymentInput =
        document.getElementById("checkoutPayment");

    if (paymentInput) {
        paymentInput.value = "";
    }


    checkoutModal.classList.add("show");

    document.body.style.overflow = "hidden";

}


/* =====================================================
   14. CLOSE CHECKOUT
===================================================== */

function closeCheckout() {

    if (checkoutModal) {
        checkoutModal.classList.remove("show");
    }

    document.body.style.overflow = "";

    selectedProduct = null;

    selectedPackage = null;

}


/* =====================================================
   15. CREATE TRANSACTION
===================================================== */

const checkoutForm =
    document.getElementById("checkoutForm");


if (checkoutForm) {

    checkoutForm.addEventListener("submit", function(event) {

        event.preventDefault();


        if (!selectedProduct) {
            alert("Product tidak ditemukan.");
            return;
        }

        if (!selectedPackage) {
            alert("Silakan pilih paket terlebih dahulu.");
            return;
        }


        const userId =
            document.getElementById("checkoutUserId")
                ?.value.trim();

        const zoneId =
            document.getElementById("checkoutZoneId")
                ?.value.trim() || "-";

        const payment =
            document.getElementById("checkoutPayment")
                ?.value;


        if (!userId) {
            alert("User ID atau Email wajib diisi.");
            return;
        }


        if (
            selectedProduct.name === "Mobile Legends" &&
            !zoneId
        ) {
            alert("Zone ID Mobile Legends wajib diisi.");
            return;
        }


        if (!payment) {
            alert("Silakan pilih metode pembayaran.");
            return;
        }


        // Create transaction data
        const transaction = {

            id: "VYR-" + Date.now(),

            product: selectedProduct.name,

            category: selectedProduct.category,

            package: selectedPackage.name,

            userId: userId,

            zoneId: zoneId,

            payment: payment,

            price: selectedPackage.price,

            status: "Pending",

            date: new Date().toISOString()

        };


        // Save to localStorage
        const history = getTransactionHistory();

        history.unshift(transaction);

        saveTransactionHistory(history);


        // Confirmation
        alert(
            "ORDER BERHASIL DIBUAT!\n\n" +
            "Order ID: " + transaction.id + "\n" +
            "Product: " + transaction.product + "\n" +
            "Package: " + transaction.package + "\n" +
            "Payment: " + transaction.payment + "\n" +
            "Total: " + formatRupiah(transaction.price) + "\n" +
            "Status: " + transaction.status
        );


        closeCheckout();


        // Optional history refresh if history page exists
        renderTransactionHistory();

    });

}


/* =====================================================
   16. TRANSACTION HISTORY STORAGE
===================================================== */

function getTransactionHistory() {

    try {

        return JSON.parse(
            localStorage.getItem("vyoraHistory")
        ) || [];

    } catch (error) {

        console.error("History read error:", error);

        return [];

    }

}


function saveTransactionHistory(history) {

    localStorage.setItem(
        "vyoraHistory",
        JSON.stringify(history)
    );

}


/* =====================================================
   17. RENDER TRANSACTION HISTORY
===================================================== */

function renderTransactionHistory() {

    const historyContainer =
        document.getElementById("historyContainer");

    if (!historyContainer) return;


    const history = getTransactionHistory();


    if (history.length === 0) {

        historyContainer.innerHTML = `
            <div class="empty-result">
                <h3>No Transactions Yet</h3>
                <p>Your VYORA transactions will appear here.</p>
            </div>
        `;

        return;

    }


    historyContainer.innerHTML = history.map(transaction => {

        const statusClass =
            transaction.status.toLowerCase();

        return `
            <div class="history-card">

                <div class="history-icon">
                    ${productIcons[transaction.product] || "✨"}
                </div>

                <div class="history-info">

                    <h3>${transaction.product}</h3>

                    <p>${transaction.package}</p>

                    <small>Order ID: ${transaction.id}</small>

                    <small>
                        ${new Date(transaction.date)
                            .toLocaleString("id-ID")}
                    </small>

                </div>

                <div class="history-payment">

                    <strong>
                        ${formatRupiah(transaction.price)}
                    </strong>

                    <span class="status-badge ${statusClass}">
                        ${transaction.status}
                    </span>

                    <small>${transaction.payment}</small>

                </div>

            </div>
        `;

    }).join("");

}


/* =====================================================
   18. CATEGORY FILTER
===================================================== */

document.querySelectorAll("[data-filter]")
    .forEach(button => {

        button.addEventListener("click", function() {

            currentFilter =
                this.dataset.filter || "All";


            document.querySelectorAll("[data-filter]")
                .forEach(item => {
                    item.classList.remove("active");
                });


            this.classList.add("active");


            renderProducts();

        });

    });


/* =====================================================
   19. CATEGORY CARD CLICK
===================================================== */

document.querySelectorAll("[data-category]")
    .forEach(card => {

        card.addEventListener("click", function() {

            const category =
                this.dataset.category;


            currentFilter = category;


            document.querySelectorAll("[data-filter]")
                .forEach(button => {

                    button.classList.remove("active");

                    if (
                        button.dataset.filter === category
                    ) {
                        button.classList.add("active");
                    }

                });


            renderProducts();


            const productsSection =
                document.getElementById("products");

            if (productsSection) {

                productsSection.scrollIntoView({
                    behavior: "smooth"
                });

            }

        });

    });


/* =====================================================
   20. SEARCH PRODUCTS
===================================================== */

if (searchInput) {

    searchInput.addEventListener("input", function() {

        currentSearch =
            this.value.trim();

        renderProducts();

    });

}


/* =====================================================
   21. SEARCH TOGGLE
===================================================== */

if (searchToggle && searchContainer) {

    searchToggle.addEventListener("click", function() {

        searchContainer.classList.toggle("active");

        if (searchContainer.classList.contains("active")) {

            searchInput?.focus();

        } else if (searchInput) {

            searchInput.value = "";

            currentSearch = "";

            renderProducts();

        }

    });

}


/* =====================================================
   22. LOGIN BUTTON
===================================================== */

function showLogin() {

    alert(
        "VYORA Account System\n\n" +
        "Login & Register feature will be available soon."
    );

}


/* =====================================================
   23. CLOSE PRODUCT MODAL
===================================================== */

if (productModal) {

    productModal.addEventListener("click", function(event) {

        if (event.target === productModal) {
            closeProductModal();
        }

    });

}


/* =====================================================
   24. CLOSE CHECKOUT WHEN CLICKING OUTSIDE
===================================================== */

if (checkoutModal) {

    checkoutModal.addEventListener("click", function(event) {

        if (event.target === checkoutModal) {
            closeCheckout();
        }

    });

}


/* =====================================================
   25. ESCAPE KEY
===================================================== */

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {

        closeProductModal();

        closeCheckout();

    }

});


/* =====================================================
   26. SCROLL REVEAL ANIMATION
===================================================== */

let revealObserver;


function observeRevealElements() {

    const elements =
        document.querySelectorAll(".reveal");


    if (!("IntersectionObserver" in window)) {

        elements.forEach(element => {
            element.classList.add("visible");
        });

        return;

    }


    if (revealObserver) {
        revealObserver.disconnect();
    }


    revealObserver = new IntersectionObserver(
        function(entries) {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    revealObserver.unobserve(entry.target);

                }

            });

        },
        {
            threshold: 0.12
        }
    );


    elements.forEach(element => {

        if (!element.classList.contains("visible")) {
            revealObserver.observe(element);
        }

    });

}


/* =====================================================
   27. INITIALIZE WEBSITE
===================================================== */

document.addEventListener("DOMContentLoaded", function() {

    renderTransactionHistory();

    observeRevealElements();

});


/* Load products from Express API */
loadProducts();
