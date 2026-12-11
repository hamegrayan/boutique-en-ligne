// ==========================================
// TECHSTORE - CONFIGURATION
// ==========================================

const API_URL = "http://localhost:8888";

const $ = id => document.getElementById(id);

let customers = [];
let products = [];
let orders = [];
let cart = [];

let currentPage = "home";
let currentAdmin = "dashboard";

let orderInProgress = false;
let orderRequestUncertain = false;

const retryingOrders = new Set();


// ==========================================
// IMAGES DES PRODUITS
// ==========================================

const IMAGES = {

    computers:
        "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=700&q=80",

    desktop:
        "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=700&q=80",

    audio:
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80",

    keyboard:
        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=700&q=80",

    mouse:
        "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=700&q=80",

    monitor:
        "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=700&q=80",

    components:
        "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=700&q=80",

    smartphone:
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=80",

    accessories:
        "https://images.unsplash.com/photo-1541140532154-b024d705b90a?auto=format&fit=crop&w=700&q=80",

    other:
        "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=700&q=80"
};

const CATEGORY_NAMES = {
    computers: "Ordinateurs",
    audio: "Audio",
    accessories: "Accessoires",
    components: "Composants",
    other: "Autres produits"
};

function normalize(value) {

    return String(value ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

function getCategory(product) {

    const name = normalize(product.name);



    if (/casque|ecouteur|headphone|airpods|audio|enceinte|microphone/.test(name)) {
        return "audio";
    }

    if (/clavier|souris|mouse|keyboard|ecran|monitor|webcam|chargeur|cable|usb|sacoche/.test(name)) {
        return "accessories";
    }

    if (/ssd|hdd|ram|processeur|ryzen|carte graphique|rtx|gtx|carte mere|disque|gpu|cpu|alimentation/.test(name)) {
        return "components";
    }

    if (/laptop|ordinateur|portable|macbook|thinkpad|vivobook|aspire|pc\b|notebook/.test(name)) {
        return "computers";
    }

    return "other";
}

function getProductImage(product) {

    const name = normalize(product.name);



    if (/imprimante|printer/.test(name)) {
        return "https://hp.widen.net/content/m2eysft49i/png/m2eysft49i.png?color=ffffff00&dpi=72&h=600&w=800";
    }

    if (/clavier|keyboard/.test(name)) {
        return "https://media.topachat.com/media/s500/674ed34631ac771e5035b3db.jpg";
    }

    if (/souris|mouse/.test(name)) {
        return IMAGES.mouse;
    }

    if (/ecran|monitor/.test(name)) {
        return "https://m1.ngt.ma/26357-large_default/%C3%A9cran-moniteur-27-incurv%C3%A9-gaming-samsung-odyssey-g55c-ls27cg552euxen.jpg";
    }

    if (/smartphone|iphone|samsung galaxy|telephone/.test(name)) {
        return IMAGES.smartphone;
    }

    if (/desktop|pc gamer|ordinateur fixe/.test(name)) {
        return IMAGES.desktop;
    }

    return IMAGES[getCategory(product)] || IMAGES.other;
}

function imageFallback(img, category = "other") {

    img.onerror = null;

    const labels = {
        computers: "Ordinateur",
        audio: "Audio",
        accessories: "Accessoire",
        components: "Composant",
        other: "TechStore"
    };

    const label = labels[category] || "TechStore";

    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg"
             width="700" height="500"
             viewBox="0 0 700 500">

            <rect width="700" height="500" fill="#e2e8f0"/>

            <rect x="275" y="125" width="150" height="150"
                  rx="35" fill="#2563eb"/>

            <text x="350" y="230"
                  text-anchor="middle"
                  font-size="95"
                  font-family="Arial"
                  font-weight="bold"
                  fill="white">T</text>

            <text x="350" y="330"
                  text-anchor="middle"
                  font-family="Arial"
                  font-size="28"
                  fill="#334155">${label}</text>

        </svg>
    `;

    img.src = "data:image/svg+xml;charset=utf-8,"
        + encodeURIComponent(svg);
}


// ==========================================
// FONCTIONS UTILITAIRES
// ==========================================

function escapeHtml(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    })[char]);
}

function money(value) {

    const amount = Number(value ?? 0);

    if (!Number.isFinite(amount)) {
        return "—";
    }

    return amount.toLocaleString("fr-FR", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }) + " DA";
}

function formatDate(value) {

    if (!value) return "—";

    const date = new Date(value);

    if (isNaN(date.getTime())) {
        return escapeHtml(value);
    }

    return date.toLocaleString("fr-FR");
}

function findProduct(id) {

    return products.find(
        product => Number(product.id) === Number(id)
    );
}

function customerName(id) {

    const customer = customers.find(
        c => Number(c.id) === Number(id)
    );

    return customer?.name || "Client #" + id;
}

function productName(id) {

    return findProduct(id)?.name || "Produit #" + id;
}

function notify(message, type = "success") {

    const toast = document.createElement("div");

    toast.className = "toast " + type;
    toast.textContent = message;

    $("toast-container").appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 5500);
}

function showError(error) {

    console.error(error);

    notify(
        error.message || "Une erreur est survenue.",
        "error"
    );
}

function emptyState(message) {

    return `
        <div class="empty-state">
            <span class="empty-icon">◇</span>
            ${escapeHtml(message)}
        </div>
    `;
}

function statusBadge(status) {

    const labels = {

        CONFIRMED: "Confirmée",
        PENDING: "En attente",
        FAILED: "Échouée",

        PROCESSING: "Traitement",
        COMPENSATING: "Compensation",
        COMPLETED: "Terminé",

        DECREASE: "Diminution",
        RESTORE: "Restauration",

        available: "En stock",
        unavailable: "Rupture de stock"
    };

    const cssClass = Object.hasOwn(labels, status)
        ? status
        : "";

    return `
        <span class="status-badge ${cssClass}">
            ${escapeHtml(labels[status] ?? status ?? "—")}
        </span>
    `;
}

function closeDialog(id) {

    const dialog = $(id);

    if (dialog.open) {
        dialog.close();
    }
}

function openDialog(id) {

    const dialog = $(id);

    if (!dialog.open) {
        dialog.showModal();
    }
}


// ==========================================
// COMMUNICATION AVEC LES MICROSERVICES
// ==========================================

async function api(endpoint, method = "GET", body = null) {

    const options = {
        method: method
    };

    if (body !== null) {

        options.headers = {
            "Content-Type": "application/json"
        };

        options.body = JSON.stringify(body);
    }

    const response = await fetch(
        API_URL + endpoint,
        options
    );

    const text = await response.text();

    let data = null;

    if (text) {

        try {
            data = JSON.parse(text);
        } catch {
            data = text;
        }
    }

    return {
        ok: response.ok,
        status: response.status,
        data: data
    };
}

function responseError(result) {

    if (typeof result.data === "string") {
        return new Error(result.data);
    }

    return new Error(
        result.data?.message ||
        result.data?.error ||
        "Erreur HTTP " + result.status
    );
}

async function getData(endpoint) {

    const result = await api(endpoint);

    if (!result.ok) {
        throw responseError(result);
    }

    return result.data;
}

async function sendData(endpoint, method, body = null) {

    const result = await api(endpoint, method, body);

    if (!result.ok) {
        throw responseError(result);
    }

    return result.data;
}


// ==========================================
// NAVIGATION
// ==========================================

function showPage(page) {

    currentPage = page;

    document.querySelectorAll(".page").forEach(section => {

        section.hidden = section.id !== page;

    });

    document.querySelectorAll("[data-page]").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.page === page
        );

    });

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    if (page === "home") {
        renderFeatured();
    }

    if (page === "shop") {
        renderShop();
    }

    if (page === "cart") {

        updateSelectors();
        renderCart();

        loadProducts().catch(showError);
        loadCustomers().catch(showError);
    }

    if (page === "orders") {

        updateSelectors();
        loadMyOrders();
    }

    if (page === "admin") {

        showAdmin(currentAdmin);
        refreshAll();
    }
}

function showAdmin(page) {

    currentAdmin = page;

    document.querySelectorAll(".admin-page").forEach(section => {

        section.hidden = section.id !== "admin-" + page;

    });

    document.querySelectorAll(".admin-tab").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.admin === page
        );

    });

    if (page === "dashboard") {
        updateDashboard();
    }

    if (page === "customers") {
        renderCustomers();
    }

    if (page === "products") {
        renderAdminProducts();
    }

    if (page === "all-orders") {
        renderAdminOrders();
    }

    if (page === "movements") {
        updateSelectors();
    }
}

function openCategory(category) {

    $("category-filter").value = category;
    $("shop-search").value = "";
    $("max-price").value = "";
    $("stock-filter").checked = false;

    showPage("shop");
}

function scrollToProducts() {

    $("featured-section").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


// ==========================================
// CHARGEMENT DES DONNEES
// ==========================================

async function loadCustomers() {

    customers = await getData("/customers");

    renderCustomers();
    updateSelectors();
    updateDashboard();
}

async function loadProducts() {

    products = await getData("/products");

    renderFeatured();
    renderShop();
    renderAdminProducts();

    updateSelectors();
    updateDashboard();

    invalidatePreview();
    renderCart();
}

async function loadOrders() {

    orders = await getData("/orders");

    updateSelectors();
    updateDashboard();
    renderAdminOrders();
}

async function refreshAll() {

    const status = $("connection-status");

    status.textContent = "Connexion...";
    status.className = "connection-status";

    const results = await Promise.allSettled([

        loadCustomers(),
        loadProducts(),
        loadOrders()

    ]);

    const errors = results.filter(
        result => result.status === "rejected"
    );

    if (errors.length === 0) {

        status.textContent = "Services connectés";
        status.className = "connection-status online";

    } else {

        status.textContent = errors.length === 3
            ? "Services indisponibles"
            : "Connexion partielle";

        status.className = "connection-status offline";

        notify(
            "Certaines données sont indisponibles. Vérifiez les microservices.",
            "error"
        );

        errors.forEach(error => {
            console.error(error.reason);
        });
    }

    updateSelectors();
    updateDashboard();
}


// ==========================================
// LISTES DEROULANTES
// ==========================================

function fillSelect(id, options, placeholder) {

    const select = $(id);
    const previous = select.value;

    select.innerHTML = `
        <option value="">${escapeHtml(placeholder)}</option>

        ${options.map(option => `
            <option value="${escapeHtml(option.value)}">
                ${escapeHtml(option.label)}
            </option>
        `).join("")}
    `;

    if (options.some(
        option => String(option.value) === previous
    )) {
        select.value = previous;
    }
}

function updateSelectors() {

    const customerOptions = customers.map(c => ({

        value: c.id,
        label: c.name + " (#" + c.id + ")"

    }));

    const productOptions = products.map(p => ({

        value: p.id,
        label: p.name + " — Stock : " + p.stock

    }));

    const orderOptions = orders.map(o => ({

        value: o.id,
        label: "Commande #" + o.id + " — " + o.status

    }));

    fillSelect(
        "checkout-customer",
        customerOptions,
        "Choisir un client"
    );

    fillSelect(
        "my-orders-customer",
        customerOptions,
        "Choisir un client"
    );

    fillSelect(
        "order-filter-customer",
        customerOptions,
        "Tous les clients"
    );

    fillSelect(
        "availability-product",
        productOptions,
        "Choisir un produit"
    );

    fillSelect(
        "movement-order",
        orderOptions,
        "Choisir une commande"
    );
}


// ==========================================
// CATALOGUE
// ==========================================

function productCard(product) {

    const available = Number(product.stock) > 0;
    const category = getCategory(product);
    const id = Number(product.id);

    return `
        <article class="product-card">

            <div class="product-image"
                 onclick="showProductDetails(${id})">

                <img
                    src="${escapeHtml(getProductImage(product))}"
                    alt="${escapeHtml(product.name)}"
                    loading="lazy"
                    onerror="imageFallback(this, '${category}')">

                ${statusBadge(
        available ? "available" : "unavailable"
    )}

            </div>

            <div class="product-info">

                <span class="product-category">
                    ${escapeHtml(CATEGORY_NAMES[category])}
                </span>

                <h3 onclick="showProductDetails(${id})">
                    ${escapeHtml(product.name)}
                </h3>

                <p class="product-description">
                    ${escapeHtml(
        product.description || "Découvrez ce produit TechStore."
    )}
                </p>

                <div class="product-price">
                    ${money(product.price)}
                </div>

                <div class="product-stock">
                    ${
        available
            ? escapeHtml(product.stock) + " unité(s) disponible(s)"
            : "Actuellement indisponible"
    }
                </div>

                <div class="product-actions">

                    <button class="btn btn-primary"
                            ${available ? "" : "disabled"}
                            onclick="addToCart(${id})">

                        ${available ? "+ Ajouter au panier" : "Indisponible"}

                    </button>

                    <button class="btn btn-secondary"
                            onclick="showProductDetails(${id})">
                        Détails
                    </button>

                </div>

            </div>

        </article>
    `;
}

function renderFeatured() {

    const featured = [...products]
        .sort((a, b) =>
            Number(b.stock > 0) - Number(a.stock > 0)
        )
        .slice(0, 8);

    $("featured-products").innerHTML = featured.length

        ? featured.map(productCard).join("")

        : emptyState("Aucun produit disponible pour le moment.");
}

function renderShop() {

    const search = normalize($("shop-search").value);
    const category = $("category-filter").value;
    const maxPrice = $("max-price").value;
    const stockOnly = $("stock-filter").checked;
    const sort = $("sort-products").value;

    let filtered = products.filter(product => {

        const matchesSearch =
            normalize(product.name + " " + (product.description || ""))
                .includes(search);

        const matchesCategory =
            category === "all" ||
            getCategory(product) === category;

        const matchesPrice =
            maxPrice === "" ||
            Number(product.price) <= Number(maxPrice);

        const matchesStock =
            !stockOnly || Number(product.stock) > 0;

        return matchesSearch &&
            matchesCategory &&
            matchesPrice &&
            matchesStock;
    });

    if (sort === "price-asc") {

        filtered.sort(
            (a, b) => Number(a.price) - Number(b.price)
        );
    }

    if (sort === "price-desc") {

        filtered.sort(
            (a, b) => Number(b.price) - Number(a.price)
        );
    }

    if (sort === "name") {

        filtered.sort(
            (a, b) => String(a.name).localeCompare(String(b.name))
        );
    }

    $("product-count").textContent =
        filtered.length + " produit(s) trouvé(s)";

    $("shop-products").innerHTML = filtered.length

        ? filtered.map(productCard).join("")

        : emptyState("Aucun produit ne correspond à votre recherche.");
}

function resetFilters() {

    $("shop-search").value = "";
    $("category-filter").value = "all";
    $("max-price").value = "";
    $("stock-filter").checked = false;
    $("sort-products").value = "default";

    renderShop();
}

async function showProductDetails(id) {

    try {

        const product = await getData("/products/" + id);

        if (!product) {
            throw new Error("Produit introuvable.");
        }

        const category = getCategory(product);
        const available = Number(product.stock) > 0;

        $("product-details").innerHTML = `

            <div class="product-detail-layout">

                <img
                    src="${escapeHtml(getProductImage(product))}"
                    alt="${escapeHtml(product.name)}"
                    onerror="imageFallback(this, '${category}')">

                <div>

                    <span class="section-kicker">
                        ${escapeHtml(CATEGORY_NAMES[category])}
                    </span>

                    <h2>${escapeHtml(product.name)}</h2>

                    ${statusBadge(
            available ? "available" : "unavailable"
        )}

                    <p class="muted">
                        ${escapeHtml(product.description || "Produit TechStore")}
                    </p>

                    <div class="detail-price">
                        ${money(product.price)}
                    </div>

                    <p>
                        Stock disponible :
                        <strong>${escapeHtml(product.stock)}</strong>
                    </p>

                    <label>
                        Quantité

                        <input type="number"
                               id="detail-quantity"
                               min="1"
                               max="${Math.max(1, Number(product.stock))}"
                               step="1"
                               value="1"
                               ${available ? "" : "disabled"}>

                    </label>

                    <div class="actions">

                        <button class="btn btn-primary full-width"
                                ${available ? "" : "disabled"}
                                onclick="addFromDetails(${Number(product.id)})">
                            Ajouter au panier
                        </button>

                    </div>

                    <p class="small-text muted">
                        Illustration indicative du produit.
                    </p>

                </div>

            </div>
        `;

        openDialog("product-dialog");

    } catch (error) {
        showError(error);
    }
}

function addFromDetails(id) {

    const quantity = Number($("detail-quantity").value);

    if (addToCart(id, quantity)) {
        closeDialog("product-dialog");
    }
}


// ==========================================
// PANIER - SAUVEGARDE LOCALE
// ==========================================

function restoreCart() {

    try {

        const saved = JSON.parse(
            localStorage.getItem("techstore-cart") || "[]"
        );

        if (Array.isArray(saved)) {

            cart = saved.filter(item =>
                Number.isInteger(item.productId) &&
                item.productId > 0 &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0
            );
        }

        orderRequestUncertain =
            localStorage.getItem("techstore-uncertain") === "true";

    } catch {

        cart = [];
    }
}

function saveCart() {

    try {

        localStorage.setItem(
            "techstore-cart",
            JSON.stringify(cart)
        );

        localStorage.setItem(
            "techstore-uncertain",
            String(orderRequestUncertain)
        );

    } catch (error) {

        console.warn("Sauvegarde locale indisponible.", error);
    }
}

function invalidatePreview() {

    $("verified-total").textContent = "Non calculé";
}

function cartLocked() {

    if (orderInProgress || orderRequestUncertain) {

        notify(
            "Vérifiez d'abord le résultat de votre commande.",
            "warning"
        );

        return true;
    }

    return false;
}

function addToCart(productId, quantity = 1) {

    if (cartLocked()) {
        return false;
    }

    productId = Number(productId);
    quantity = Number(quantity);

    const product = findProduct(productId);

    if (!product) {

        notify("Produit introuvable.", "error");

        return false;
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {

        notify("Quantité invalide.", "warning");

        return false;
    }

    const existing = cart.find(
        item => item.productId === productId
    );

    const newQuantity =
        quantity + (existing?.quantity || 0);

    if (newQuantity > Number(product.stock)) {

        notify(
            "Stock insuffisant pour " + product.name,
            "warning"
        );

        return false;
    }

    if (existing) {

        existing.quantity = newQuantity;

    } else {

        cart.push({
            productId: productId,
            quantity: quantity
        });
    }

    saveCart();
    invalidatePreview();
    renderCart();

    notify(product.name + " ajouté au panier.");

    return true;
}

function changeQuantity(productId, change) {

    if (cartLocked()) {
        return;
    }

    const item = cart.find(
        i => i.productId === Number(productId)
    );

    if (!item) return;

    const quantity = item.quantity + change;

    if (quantity <= 0) {

        removeFromCart(productId);
        return;
    }

    const product = findProduct(productId);

    if (!product || quantity > Number(product.stock)) {

        notify("Stock insuffisant.", "warning");
        return;
    }

    item.quantity = quantity;

    saveCart();
    invalidatePreview();
    renderCart();
}

function removeFromCart(productId) {

    if (cartLocked()) return;

    cart = cart.filter(
        item => item.productId !== Number(productId)
    );

    saveCart();
    invalidatePreview();
    renderCart();
}

function clearCart() {

    if (orderInProgress) return;

    if (orderRequestUncertain) {

        const accepted = confirm(
            "Une commande a peut-être été enregistrée. " +
            "Vérifiez son historique avant de continuer. " +
            "Abandonner ce panier ?"
        );

        if (!accepted) return;
    }

    cart = [];
    orderRequestUncertain = false;

    saveCart();
    invalidatePreview();
    renderCart();
}

function renderCart() {

    const count = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    $("cart-count").textContent = count;
    $("summary-count").textContent = count;

    let total = 0;

    const locked = orderInProgress || orderRequestUncertain;

    $("checkout-button").disabled =
        locked || cart.length === 0;

    $("checkout-customer").disabled = locked;

    if (cart.length === 0) {

        $("cart-items").innerHTML =
            emptyState("Votre panier est vide.");

    } else {

        $("cart-items").innerHTML = cart.map(item => {

            const product = findProduct(item.productId);

            const price = Number(product?.price ?? 0);

            const subtotal = price * item.quantity;

            total += subtotal;

            const name = product?.name || "Produit indisponible";

            const category = product
                ? getCategory(product)
                : "other";

            const image = product
                ? getProductImage(product)
                : IMAGES.other;

            return `

                <div class="cart-item">

                    <img
                        src="${escapeHtml(image)}"
                        alt="${escapeHtml(name)}"
                        onerror="imageFallback(this, '${category}')">

                    <div>

                        <h4>${escapeHtml(name)}</h4>

                        <p>${money(price)} / unité</p>

                        ${
                !product ||
                item.quantity > Number(product.stock)

                    ? `<p style="color:#dc2626">
                                   Quantité actuellement indisponible
                               </p>`

                    : ""
            }

                        <div class="quantity-control">

                            <button
                                ${locked ? "disabled" : ""}
                                onclick="changeQuantity(
                                    ${item.productId}, -1
                                )">−</button>

                            <span>${item.quantity}</span>

                            <button
                                ${locked ? "disabled" : ""}
                                onclick="changeQuantity(
                                    ${item.productId}, 1
                                )">+</button>

                        </div>

                    </div>

                    <div class="cart-item-price">

                        <strong>${money(subtotal)}</strong>

                        <br>

                        <button class="text-button"
                                ${locked ? "disabled" : ""}
                                onclick="removeFromCart(${item.productId})">
                            Supprimer
                        </button>

                    </div>

                </div>
            `;

        }).join("");
    }

    $("cart-subtotal").textContent = money(total);
    $("cart-total").textContent = money(total);
}


// ==========================================
// INSCRIPTION CLIENT
// ==========================================

function openRegistration() {

    if (cartLocked()) return;

    openDialog("registration-dialog");
}

async function registerCustomer(event) {

    event.preventDefault();

    const customer = {

        name: $("register-name").value.trim(),
        email: $("register-email").value.trim(),
        phone: $("register-phone").value.trim(),
        address: $("register-address").value.trim()

    };

    if (!customer.name || !customer.email) {

        notify("Le nom et l'e-mail sont obligatoires.", "error");
        return;
    }

    const button = event.submitter;

    if (button) button.disabled = true;

    try {

        const created = await sendData(
            "/customers",
            "POST",
            customer
        );

        await loadCustomers();

        if (created?.id) {

            $("checkout-customer").value = created.id;
            $("my-orders-customer").value = created.id;
        }

        invalidatePreview();

        $("registration-form").reset();

        closeDialog("registration-dialog");

        notify("Votre profil client a été créé.");

    } catch (error) {

        showError(error);

    } finally {

        if (button) button.disabled = false;
    }
}


// ==========================================
// CREATION DES COMMANDES
// ==========================================

function buildOrderRequest() {

    const customerId = Number(
        $("checkout-customer").value
    );

    if (!customerId) {

        throw new Error(
            "Veuillez sélectionner votre profil client."
        );
    }

    if (cart.length === 0) {

        throw new Error("Votre panier est vide.");
    }

    return {

        customerId: customerId,

        items: cart.map(item => ({

            productId: item.productId,
            quantity: item.quantity

        }))
    };
}

async function previewOrder() {

    if (cartLocked()) return;

    try {

        const request = buildOrderRequest();

        const snapshot = JSON.stringify(request);

        const result = await sendData(
            "/orders/preview",
            "POST",
            request
        );

        if (snapshot !== JSON.stringify(buildOrderRequest())) {

            invalidatePreview();
            return;
        }

        const total = typeof result === "object"
            ? result?.totalAmount ?? result?.total
            : result;

        if (total === null ||
            total === undefined ||
            !Number.isFinite(Number(total))) {

            throw new Error("Format du montant retourné non reconnu.");
        }

        $("verified-total").textContent = money(total);

        notify("Montant vérifié par Order Service.");

    } catch (error) {

        invalidatePreview();
        showError(error);
    }
}

async function createOrder() {

    if (cartLocked()) return;

    let request;

    try {

        request = buildOrderRequest();

    } catch (error) {

        showError(error);
        return;
    }

    if (!confirm("Confirmer votre commande TechStore ?")) {
        return;
    }

    orderInProgress = true;

    // Protection contre une nouvelle soumission
    // en cas de fermeture ou de coupure du navigateur.

    orderRequestUncertain = true;

    saveCart();
    renderCart();

    try {

        const result = await api(
            "/orders",
            "POST",
            request
        );

        const order = result.data;

        const recognizedOrder =
            order?.id &&
            (
                (result.status === 201 && order.status === "CONFIRMED") ||
                (result.status === 202 && order.status === "PENDING") ||
                (result.status === 409 && order.status === "FAILED")
            );

        if (recognizedOrder) {

            cart = [];
            orderRequestUncertain = false;

            saveCart();
            invalidatePreview();

            $("my-orders-customer").value = request.customerId;

            showPage("orders");

            if (order.status === "CONFIRMED") {

                notify(
                    "Merci ! Votre commande #" + order.id +
                    " a été confirmée."
                );

            } else if (order.status === "PENDING") {

                notify(
                    "Commande #" + order.id +
                    " enregistrée. Son traitement est en attente.",
                    "warning"
                );

            } else {

                notify(
                    "Commande #" + order.id +
                    " échouée. Consultez son état.",
                    "error"
                );
            }

        } else if (result.status === 400 ||
            result.status === 404) {

            orderRequestUncertain = false;

            saveCart();

            showError(responseError(result));

        } else {

            notify(
                "Résultat incertain. Consultez vos commandes avant de réessayer.",
                "warning"
            );
        }

    } catch (error) {

        console.error(error);

        notify(
            "Communication interrompue. Votre commande a peut-être été enregistrée. Vérifiez l'historique.",
            "warning"
        );

    } finally {

        orderInProgress = false;

        saveCart();
        renderCart();

        await Promise.allSettled([

            loadProducts(),
            loadOrders()

        ]);

        if (currentPage === "orders") {
            await loadMyOrders();
        }
    }
}


// ==========================================
// COMMANDES CLIENT
// ==========================================

async function loadMyOrders() {

    const customerId = $("my-orders-customer").value;

    if (!customerId) {

        $("my-orders-list").innerHTML =
            emptyState("Sélectionnez votre profil pour consulter vos commandes.");

        return;
    }

    try {

        const list = await getData(
            "/orders?customerId=" + encodeURIComponent(customerId)
        );

        if ($("my-orders-customer").value !== customerId) {
            return;
        }

        const filtered = list.filter(
            order => Number(order.customerId) === Number(customerId)
        );

        if (!filtered.length) {

            $("my-orders-list").innerHTML =
                emptyState("Vous n'avez pas encore passé de commande.");

            return;
        }

        filtered.sort(
            (a, b) => Number(b.id) - Number(a.id)
        );

        $("my-orders-list").innerHTML = filtered.map(order => `

            <article class="order-card">

                <div class="order-card-header">

                    <h3>Commande #${escapeHtml(order.id)}</h3>

                    ${statusBadge(order.status)}

                </div>

                <div class="order-card-info">

                    <div>
                        <small>Date de commande</small>
                        <strong>${formatDate(order.orderDate)}</strong>
                    </div>

                    <div>
                        <small>Montant total</small>
                        <strong>${money(order.totalAmount)}</strong>
                    </div>

                    <div>
                        <small>Phase du traitement</small>
                        ${statusBadge(order.phase)}
                    </div>

                </div>

                <button class="btn btn-secondary"
                        onclick="showOrderDetails(${Number(order.id)}, false)">
                    Voir les détails →
                </button>

            </article>

        `).join("");

    } catch (error) {

        showError(error);
    }
}


// ==========================================
// ADMINISTRATION - TABLEAU DE BORD
// ==========================================

function updateDashboard() {

    const confirmed = orders.filter(
        order => order.status === "CONFIRMED"
    );

    const pending = orders.filter(
        order => order.status === "PENDING"
    );

    const failed = orders.filter(
        order => order.status === "FAILED"
    );

    const revenue = confirmed.reduce(
        (sum, order) => sum + Number(order.totalAmount || 0),
        0
    );

    $("stat-customers").textContent = customers.length;
    $("stat-products").textContent = products.length;
    $("stat-orders").textContent = orders.length;

    $("stat-confirmed").textContent = confirmed.length;
    $("stat-pending").textContent = pending.length;
    $("stat-failed").textContent = failed.length;

    $("stat-revenue").textContent = money(revenue);

    $("stat-out-of-stock").textContent = products.filter(
        product => Number(product.stock) <= 0
    ).length;

    const recent = [...orders]
        .sort((a, b) => Number(b.id) - Number(a.id))
        .slice(0, 5);

    $("recent-orders").innerHTML =
        createOrdersTable(recent, false);
}


// ==========================================
// ADMINISTRATION - CLIENTS
// ==========================================

function renderCustomers() {

    const search = normalize(
        $("customer-search").value
    );

    const filtered = customers.filter(customer =>

        normalize(
            customer.name + " " + customer.email
        ).includes(search)

    );

    if (!filtered.length) {

        $("customers-table").innerHTML =
            emptyState("Aucun client trouvé.");

        return;
    }

    $("customers-table").innerHTML = `

        <table>

            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nom</th>
                    <th>E-mail</th>
                    <th>Téléphone</th>
                    <th>Adresse</th>
                    <th>Actions</th>
                </tr>
            </thead>

            <tbody>

                ${filtered.map(customer => `

                    <tr>

                        <td>${escapeHtml(customer.id)}</td>

                        <td>
                            <strong>${escapeHtml(customer.name)}</strong>
                        </td>

                        <td>${escapeHtml(customer.email)}</td>
                        <td>${escapeHtml(customer.phone)}</td>
                        <td>${escapeHtml(customer.address)}</td>

                        <td>

                            <div class="table-actions">

                                <button class="btn btn-secondary btn-small"
                                        onclick="editCustomer(${Number(customer.id)})">
                                    Modifier
                                </button>

                                <button class="btn btn-danger btn-small"
                                        onclick="deleteCustomer(${Number(customer.id)})">
                                    Supprimer
                                </button>

                            </div>

                        </td>

                    </tr>

                `).join("")}

            </tbody>

        </table>
    `;
}

async function saveCustomer(event) {

    event.preventDefault();

    const id = $("customer-id").value;

    const customer = {

        name: $("customer-name").value.trim(),
        email: $("customer-email").value.trim(),
        phone: $("customer-phone").value.trim(),
        address: $("customer-address").value.trim()

    };

    if (!customer.name || !customer.email) {

        notify("Nom et e-mail obligatoires.", "error");
        return;
    }

    const button = event.submitter;

    if (button) button.disabled = true;

    try {

        await sendData(

            id ? "/customers/" + id : "/customers",

            id ? "PUT" : "POST",

            customer
        );

        resetCustomerForm();

        notify(
            id ? "Client modifié." : "Client ajouté."
        );

        await loadCustomers();

    } catch (error) {

        showError(error);

    } finally {

        if (button) button.disabled = false;
    }
}

async function editCustomer(id) {

    try {

        const customer = await getData("/customers/" + id);

        if (!customer) {
            throw new Error("Client introuvable.");
        }

        $("customer-id").value = customer.id;
        $("customer-name").value = customer.name;
        $("customer-email").value = customer.email;
        $("customer-phone").value = customer.phone ?? "";
        $("customer-address").value = customer.address ?? "";

        $("customer-form-title").textContent =
            "Modifier le client #" + id;

        $("customer-form").scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    } catch (error) {

        showError(error);
    }
}

async function deleteCustomer(id) {

    if (!confirm("Supprimer définitivement ce client ?")) {
        return;
    }

    try {

        await sendData("/customers/" + id, "DELETE");

        if (Number($("customer-id").value) === id) {
            resetCustomerForm();
        }

        notify("Client supprimé.");

        await loadCustomers();

    } catch (error) {

        showError(error);
    }
}

function resetCustomerForm() {

    $("customer-form").reset();
    $("customer-id").value = "";

    $("customer-form-title").textContent =
        "Ajouter un client";
}


// ==========================================
// ADMINISTRATION - PRODUITS
// ==========================================

function renderAdminProducts() {

    const search = normalize(
        $("product-search").value
    );

    const filtered = products.filter(product =>

        normalize(product.name).includes(search)

    );

    if (!filtered.length) {

        $("products-table").innerHTML =
            emptyState("Aucun produit trouvé.");

        return;
    }

    $("products-table").innerHTML = `

        <table>

            <thead>

                <tr>
                    <th>ID</th>
                    <th>Produit</th>
                    <th>Prix</th>
                    <th>Stock</th>
                    <th>Disponibilité</th>
                    <th>Actions</th>
                </tr>

            </thead>

            <tbody>

                ${filtered.map(product => `

                    <tr>

                        <td>${escapeHtml(product.id)}</td>

                        <td>

                            <strong>
                                ${escapeHtml(product.name)}
                            </strong>

                            <br>

                            <small class="muted">
                                ${escapeHtml(product.description)}
                            </small>

                        </td>

                        <td>${money(product.price)}</td>

                        <td>${escapeHtml(product.stock)}</td>

                        <td>

                            ${statusBadge(
        Number(product.stock) > 0
            ? "available"
            : "unavailable"
    )}

                        </td>

                        <td>

                            <div class="table-actions">

                                <button class="btn btn-secondary btn-small"
                                        onclick="editProduct(${Number(product.id)})">
                                    Modifier
                                </button>

                                <button class="btn btn-danger btn-small"
                                        onclick="deleteProduct(${Number(product.id)})">
                                    Supprimer
                                </button>

                            </div>

                        </td>

                    </tr>

                `).join("")}

            </tbody>

        </table>
    `;
}

async function saveProduct(event) {

    event.preventDefault();

    const id = $("product-id").value;

    const product = {

        name: $("product-name").value.trim(),

        description: $("product-description").value.trim(),

        price: Number($("product-price").value),

        stock: Number($("product-stock").value)

    };

    if (!product.name ||
        !Number.isFinite(product.price) ||
        product.price <= 0 ||
        !Number.isInteger(product.stock) ||
        product.stock < 0) {

        notify("Informations du produit invalides.", "error");
        return;
    }

    const button = event.submitter;

    if (button) button.disabled = true;

    try {

        await sendData(

            id ? "/products/" + id : "/products",

            id ? "PUT" : "POST",

            product
        );

        resetProductForm();

        notify(
            id ? "Produit modifié." : "Produit ajouté."
        );

        await loadProducts();

    } catch (error) {

        showError(error);

    } finally {

        if (button) button.disabled = false;
    }
}

async function editProduct(id) {

    try {

        const product = await getData("/products/" + id);

        if (!product) {
            throw new Error("Produit introuvable.");
        }

        $("product-id").value = product.id;
        $("product-name").value = product.name;
        $("product-description").value = product.description ?? "";
        $("product-price").value = product.price;
        $("product-stock").value = product.stock;

        $("product-form-title").textContent =
            "Modifier le produit #" + id;

        $("product-form").scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    } catch (error) {

        showError(error);
    }
}

async function deleteProduct(id) {

    if (!confirm("Supprimer définitivement ce produit ?")) {
        return;
    }

    try {

        await sendData("/products/" + id, "DELETE");

        if (Number($("product-id").value) === id) {
            resetProductForm();
        }

        if (!orderInProgress && !orderRequestUncertain) {

            cart = cart.filter(
                item => item.productId !== Number(id)
            );

            saveCart();
        }

        notify("Produit supprimé.");

        await loadProducts();

    } catch (error) {

        showError(error);
    }
}

function resetProductForm() {

    $("product-form").reset();
    $("product-id").value = "";

    $("product-form-title").textContent =
        "Ajouter un produit";
}

async function checkAvailability() {

    const id = Number(
        $("availability-product").value
    );

    const quantity = Number(
        $("availability-quantity").value
    );

    if (!id ||
        !Number.isInteger(quantity) ||
        quantity <= 0) {

        notify("Sélectionnez un produit et une quantité valide.", "warning");

        return;
    }

    try {

        const result = await getData(
            "/products/" + id +
            "/availability?quantity=" + quantity
        );

        const available = result === true ||
            result?.available === true;

        $("availability-result").innerHTML = available

            ? statusBadge("available") + " Quantité disponible."

            : statusBadge("unavailable") + " Stock insuffisant.";

    } catch (error) {

        showError(error);
    }
}


// ==========================================
// ADMINISTRATION - COMMANDES
// ==========================================

function createOrdersTable(list, actions = true) {

    if (!list.length) {

        return emptyState("Aucune commande trouvée.");
    }

    return `

        <table>

            <thead>

                <tr>

                    <th>ID</th>
                    <th>Client</th>
                    <th>Date</th>
                    <th>Montant</th>
                    <th>Statut</th>
                    <th>Phase</th>

                    ${actions ? "<th>Actions</th>" : ""}

                </tr>

            </thead>

            <tbody>

                ${list.map(order => `

                    <tr>

                        <td>#${escapeHtml(order.id)}</td>

                        <td>
                            ${escapeHtml(customerName(order.customerId))}
                        </td>

                        <td>${formatDate(order.orderDate)}</td>

                        <td>
                            <strong>${money(order.totalAmount)}</strong>
                        </td>

                        <td>${statusBadge(order.status)}</td>

                        <td>${statusBadge(order.phase)}</td>

                        ${actions ? `

                            <td>

                                <div class="table-actions">

                                    <button class="btn btn-secondary btn-small"
                                            onclick="showOrderDetails(
                                                ${Number(order.id)}, true
                                            )">
                                        Détails
                                    </button>

                                    ${order.status === "PENDING" ? `

                                        <button class="btn btn-warning btn-small"
                                                onclick="retryOrder(
                                                    ${Number(order.id)}, this
                                                )">
                                            Reprendre
                                        </button>

                                    ` : ""}

                                    <button class="btn btn-secondary btn-small"
                                            onclick="showMovements(${Number(order.id)})">
                                        Stock
                                    </button>

                                </div>

                            </td>

                        ` : ""}

                    </tr>

                `).join("")}

            </tbody>

        </table>
    `;
}

function renderAdminOrders() {

    const customerId = $("order-filter-customer").value;
    const status = $("order-filter-status").value;

    const filtered = orders.filter(order => {

        const matchesCustomer =
            !customerId ||
            Number(order.customerId) === Number(customerId);

        const matchesStatus =
            !status || order.status === status;

        return matchesCustomer && matchesStatus;
    });

    filtered.sort(
        (a, b) => Number(b.id) - Number(a.id)
    );

    $("orders-table").innerHTML =
        createOrdersTable(filtered);
}

async function filterAdminOrders() {

    const customerId = $("order-filter-customer").value;
    const status = $("order-filter-status").value;

    const params = new URLSearchParams();

    if (customerId) {
        params.set("customerId", customerId);
    }

    if (status) {
        params.set("status", status);
    }

    try {

        const query = params.toString();

        const list = await getData(
            "/orders" + (query ? "?" + query : "")
        );

        if ($("order-filter-customer").value !== customerId ||
            $("order-filter-status").value !== status) {

            return;
        }

        list.sort(
            (a, b) => Number(b.id) - Number(a.id)
        );

        $("orders-table").innerHTML =
            createOrdersTable(list);

    } catch (error) {

        showError(error);
    }
}

function resetOrderFilters() {

    $("order-filter-customer").value = "";
    $("order-filter-status").value = "";

    loadOrders().catch(showError);
}


// ==========================================
// DETAILS DES COMMANDES
// ==========================================

async function showOrderDetails(id, admin = false) {

    try {

        const order = await getData("/orders/" + id);

        if (!order) {

            throw new Error("Commande introuvable.");
        }

        const items = order.items || [];

        $("order-details").innerHTML = `

            <span class="section-kicker">DETAILS</span>

            <h2>Commande #${escapeHtml(order.id)}</h2>

            <div class="detail-grid">

                <div class="detail-item">

                    <small>Client</small>

                    <strong>
                        ${escapeHtml(customerName(order.customerId))}
                    </strong>

                </div>

                <div class="detail-item">

                    <small>Date</small>

                    <strong>${formatDate(order.orderDate)}</strong>

                </div>

                <div class="detail-item">

                    <small>Statut</small>

                    ${statusBadge(order.status)}

                </div>

                <div class="detail-item">

                    <small>Phase</small>

                    ${statusBadge(order.phase)}

                </div>

            </div>

            <h3>Articles commandés</h3>

            <div class="table-wrap">

                <table>

                    <thead>

                        <tr>
                            <th>Produit</th>
                            <th>Quantité</th>
                            <th>Prix unitaire</th>
                            <th>Sous-total</th>
                        </tr>

                    </thead>

                    <tbody>

                        ${items.map(item => `

                            <tr>

                                <td>
                                    ${escapeHtml(productName(item.productId))}
                                </td>

                                <td>${escapeHtml(item.quantity)}</td>

                                <td>${money(item.unitPrice)}</td>

                                <td>

                                    ${money(
            Number(item.unitPrice) *
            Number(item.quantity)
        )}

                                </td>

                            </tr>

                        `).join("")}

                    </tbody>

                </table>

            </div>

            <div class="summary-total">

                <span>Montant total</span>

                <strong>${money(order.totalAmount)}</strong>

            </div>

            ${admin ? `

                <div class="actions">

                    ${order.status === "PENDING" ? `

                        <button class="btn btn-warning"
                                onclick="retryOrder(
                                    ${Number(order.id)}, this
                                )">
                            Reprendre le traitement
                        </button>

                    ` : ""}

                    <button class="btn btn-secondary"
                            onclick="showMovements(${Number(order.id)})">
                        Mouvements de stock
                    </button>

                </div>

            ` : ""}

        `;

        openDialog("order-dialog");

    } catch (error) {

        showError(error);
    }
}


// ==========================================
// REPRISE DES COMMANDES EN ATTENTE
// ==========================================

async function retryOrder(id, button) {

    if (retryingOrders.has(id)) {
        return;
    }

    if (!confirm(
        "Reprendre le traitement de la commande #" + id + " ?"
    )) {
        return;
    }

    retryingOrders.add(id);

    if (button) button.disabled = true;

    try {

        const result = await api(
            "/orders/" + id + "/retry",
            "POST"
        );

        const order = result.data;

        if (result.ok &&
            order?.status === "CONFIRMED") {

            notify("Commande confirmée après reprise.");

        } else if (result.status === 202 &&
            order?.status === "PENDING") {

            notify(
                "La commande est toujours en attente.",
                "warning"
            );

        } else if (
            (result.status === 409 || result.ok) &&
            order?.status === "FAILED"
        ) {

            notify(
                "La commande a échoué.",
                "error"
            );

        } else {

            throw responseError(result);
        }

    } catch (error) {

        showError(error);

    } finally {

        retryingOrders.delete(id);

        if (button) button.disabled = false;

        await Promise.allSettled([

            loadOrders(),
            loadProducts()

        ]);

        if ($("order-dialog").open) {

            await showOrderDetails(id, true);
        }
    }
}


// ==========================================
// MOUVEMENTS DE STOCK
// ==========================================

async function loadStockMovements() {

    const orderId = Number(
        $("movement-order").value
    );

    if (!orderId) {

        notify("Veuillez sélectionner une commande.", "warning");

        return;
    }

    try {

        const movements = await getData(
            "/products/stock-movements?orderId=" + orderId
        );

        if (Number($("movement-order").value) !== orderId) {
            return;
        }

        if (!movements.length) {

            $("movements-table").innerHTML =
                emptyState("Aucun mouvement de stock pour cette commande.");

            return;
        }

        $("movements-table").innerHTML = `

            <table>

                <thead>

                    <tr>
                        <th>ID</th>
                        <th>Commande</th>
                        <th>Produit</th>
                        <th>Quantité</th>
                        <th>Type</th>
                    </tr>

                </thead>

                <tbody>

                    ${movements.map(movement => `

                        <tr>

                            <td>${escapeHtml(movement.id)}</td>

                            <td>#${escapeHtml(movement.orderId)}</td>

                            <td>

                                ${escapeHtml(
            productName(movement.productId)
        )}

                            </td>

                            <td>${escapeHtml(movement.quantity)}</td>

                            <td>

                                ${statusBadge(
            movement.movementType ??
            movement.type
        )}

                            </td>

                        </tr>

                    `).join("")}

                </tbody>

            </table>
        `;

    } catch (error) {

        showError(error);
    }
}

function showMovements(orderId) {

    closeDialog("order-dialog");

    showPage("admin");

    showAdmin("movements");

    $("movement-order").value = orderId;

    loadStockMovements();
}


// ==========================================
// INITIALISATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    restoreCart();

    $("global-search-form").addEventListener(
        "submit",
        event => {

            event.preventDefault();

            resetFilters();

            $("shop-search").value =
                $("global-search").value.trim();

            showPage("shop");
        }
    );

    $("customer-form").addEventListener(
        "submit",
        saveCustomer
    );

    $("product-form").addEventListener(
        "submit",
        saveProduct
    );

    $("registration-form").addEventListener(
        "submit",
        registerCustomer
    );

    $("movement-order").addEventListener(
        "change",
        () => {

            $("movements-table").innerHTML = "";
        }
    );

    document.querySelectorAll("dialog").forEach(dialog => {

        dialog.addEventListener("click", event => {

            if (event.target === dialog) {

                const rect = dialog.getBoundingClientRect();

                const outside =
                    event.clientX < rect.left ||
                    event.clientX > rect.right ||
                    event.clientY < rect.top ||
                    event.clientY > rect.bottom;

                if (outside) {
                    dialog.close();
                }
            }
        });
    });

    renderCart();

    refreshAll();

    if (orderRequestUncertain) {

        notify(
            "Une précédente commande a un résultat incertain. Vérifiez votre historique avant de recommencer.",
            "warning"
        );
    }
});