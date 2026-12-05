const categories = document.querySelector("#categories");
const productsGrid = document.querySelector("#products");
const catalogStatus = document.querySelector("#catalog-status");
const search = document.querySelector("#search");
const sort = document.querySelector("#sort");
const productDialog = document.querySelector("#product-dialog");
const cartDialog = document.querySelector("#cart-dialog");
const checkout = document.querySelector("#checkout");
const orderStatus = document.querySelector("#order-status");
const cardTemplate = document.querySelector("#product-card");
const money = new Intl.NumberFormat("ru-BY", {
    style: "currency", currency: "BYN", maximumFractionDigits: 2,
    minimumFractionDigits: 0
});

let catalog = { categories: [], products: [] };
let categoryId = 0;
let noticeTimer;
let ordering = false;
const cart = readCart();

function readCart() {
    try {
        const saved = JSON.parse(localStorage.getItem("temp-shop-cart"));
        return new Map(Array.isArray(saved) ? saved : []);
    } catch {
        return new Map();
    }
}

function saveCart() {
    try {
        localStorage.setItem("temp-shop-cart", JSON.stringify([...cart]));
    } catch {
        // В приватном режиме корзина может остаться только в памяти вкладки.
    }
}

function priceText(value) {
    return money.format(value / 100);
}

function create(tag, value, className) {
    const element = document.createElement(tag);
    if (value !== undefined) element.textContent = value;
    if (className) element.className = className;
    return element;
}

function findProduct(id) {
    return catalog.products.find(product => product.id === id);
}

function renderCategories() {
    const filters = [{ id: 0, name: "Все товары" }, ...catalog.categories];
    filters.forEach(filter => {
        const button = create("button", filter.name, "category");
        button.type = "button";
        button.setAttribute("aria-pressed", String(categoryId === filter.id));
        button.addEventListener("click", () => {
            categoryId = filter.id;
            categories.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
            button.setAttribute("aria-pressed", "true");
            renderCatalog();
        });
        categories.append(button);
    });
}

function renderCatalog() {
    const query = search.value.trim().toLocaleLowerCase("ru");
    const visible = catalog.products.filter(product => {
        const matchesCategory = categoryId === 0 || product.category_id === categoryId;
        const searchable = (product.name + " " + product.description).toLocaleLowerCase("ru");
        return matchesCategory && searchable.includes(query);
    });

    if (sort.value === "asc") visible.sort((a, b) => a.price - b.price);
    if (sort.value === "desc") visible.sort((a, b) => b.price - a.price);

    catalogStatus.textContent = visible.length ? "Найдено товаров: " + visible.length : "Товары не найдены";
    productsGrid.replaceChildren();

    visible.forEach(product => {
        const card = cardTemplate.content.cloneNode(true);
        const category = catalog.categories.find(item => item.id === product.category_id);
        card.querySelector("img").src = "photos/" + product.photo;
        card.querySelector("img").alt = product.name;
        card.querySelector(".product-category").textContent = category.name;
        card.querySelector(".name-button").textContent = product.name;
        card.querySelector(".price").textContent = priceText(product.price);
        card.querySelectorAll("[data-detail]").forEach(button => {
            button.addEventListener("click", () => showProduct(product));
        });
        const add = card.querySelector("[data-add]");
        add.setAttribute("aria-label", "В корзину: " + product.name);
        add.disabled = product.stock === 0;
        if (add.disabled) add.textContent = "Нет в наличии";
        add.addEventListener("click", () => addToCart(product));
        productsGrid.append(card);
    });
}

function showProduct(product) {
    const info = document.querySelector("#product-info");
    const image = create("img");
    image.src = "photos/" + product.photo;
    image.alt = product.name;
    const bottom = create("div", undefined, "product-bottom");
    const add = create("button", "В корзину", "button primary");
    add.type = "button";
    add.disabled = product.stock === 0;
    add.addEventListener("click", () => {
        if (addToCart(product)) {
            add.textContent = cart.get(product.id) >= product.stock ? "Весь остаток в корзине" : "Добавлено. Добавить ещё";
        }
    });
    bottom.append(create("strong", priceText(product.price)), add);
    document.querySelector("#product-title").textContent = product.name;
    const availability = product.stock ? "В наличии: " + product.stock + " шт." : "Нет в наличии";
    info.replaceChildren(image, create("p", product.description), create("p", availability), bottom);
    productDialog.showModal();
}

function addToCart(product) {
    if (ordering) {
        notify("Подождите, пока сохранится заказ.");
        return false;
    }
    const quantity = cart.get(product.id) || 0;
    if (quantity >= product.stock) {
        notify("Достигнуто доступное количество.");
        return false;
    }
    setQuantity(product.id, quantity + 1);
    notify("Товар добавлен в корзину.");
    return true;
}

function setQuantity(id, quantity) {
    if (quantity > 0) cart.set(id, quantity);
    else cart.delete(id);
    saveCart();
    renderCart();
}

function notify(message) {
    const toast = document.querySelector("#toast");
    toast.textContent = message;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { toast.textContent = ""; }, 2200);
}

function renderCart() {
    const items = document.querySelector("#cart-items");
    let total = 0;
    let count = 0;
    items.replaceChildren();

    for (const [id, quantity] of cart) {
        const product = findProduct(id);
        if (!product) continue;
        total += product.price * quantity;
        count += quantity;

        const row = create("div", undefined, "cart-row");
        const image = create("img");
        image.src = "photos/" + product.photo;
        image.alt = "";
        const title = create("div");
        title.append(create("strong", product.name), create("p", priceText(product.price * quantity)));
        const controls = create("div", undefined, "quantity");
        const minus = create("button", "−");
        const plus = create("button", "+");
        minus.type = plus.type = "button";
        minus.disabled = ordering;
        plus.disabled = ordering || quantity >= product.stock;
        minus.setAttribute("aria-label", "Уменьшить количество: " + product.name);
        plus.setAttribute("aria-label", "Увеличить количество: " + product.name);
        minus.addEventListener("click", () => setQuantity(id, quantity - 1));
        plus.addEventListener("click", () => setQuantity(id, quantity + 1));
        controls.append(minus, create("span", quantity), plus);
        row.append(image, title, controls);
        items.append(row);
    }

    if (!count) items.append(create("p", "Корзина пока пуста."));
    document.querySelector("#cart-count").textContent = count;
    document.querySelector("#total").textContent = priceText(total);
    document.querySelector("#cart-total").hidden = !count;
    checkout.hidden = !count;
}

async function loadCatalog() {
    const response = await fetch("/api/catalog");
    if (!response.ok) throw new Error("Каталог временно недоступен.");
    catalog = await response.json();

    for (const [id, quantity] of cart) {
        const product = findProduct(id);
        if (!product || !product.stock || !Number.isInteger(quantity) || quantity < 1) {
            cart.delete(id);
        } else if (quantity > product.stock) {
            cart.set(id, product.stock);
        }
    }
    saveCart();
    renderCatalog();
    renderCart();
}

checkout.addEventListener("submit", async event => {
    event.preventDefault();
    if (ordering) return;
    const submit = checkout.querySelector('[type="submit"]');
    const formData = new FormData(checkout);
    ordering = true;
    submit.disabled = true;
    renderCart();
    orderStatus.textContent = "";
    orderStatus.classList.remove("error");

    try {
        const response = await fetch("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                customer: formData.get("customer"),
                contact: formData.get("contact"),
                items: [...cart].map(([id, quantity]) => ({ id, quantity }))
            })
        });
        const result = await response.json();
        if (!response.ok) {
            if (response.status === 400) await loadCatalog().catch(() => {});
            throw new Error(result.error || "Не удалось сохранить заказ.");
        }

        for (const [id, quantity] of cart) findProduct(id).stock -= quantity;
        cart.clear();
        saveCart();
        checkout.reset();
        renderCatalog();
        orderStatus.textContent = "Заказ №" + result.id + " сохранён. Сумма: " + priceText(result.total) + ".";
    } catch (error) {
        orderStatus.textContent = error.message === "Failed to fetch" ? "Нет связи с сервером." : error.message;
        orderStatus.classList.add("error");
    } finally {
        ordering = false;
        submit.disabled = false;
        renderCart();
    }
});

search.addEventListener("input", renderCatalog);
sort.addEventListener("change", renderCatalog);
document.querySelector("#open-cart").addEventListener("click", () => {
    renderCart();
    cartDialog.showModal();
});
document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => button.closest("dialog").close());
});

loadCatalog().then(renderCategories).catch(() => {
    catalogStatus.textContent = "Не удалось загрузить каталог. Проверьте, запущен ли сайт, и обновите страницу.";
});
