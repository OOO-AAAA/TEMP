document.body.insertAdjacentHTML("beforeend", `
    <dialog id="cart-dialog" class="cart-dialog" aria-labelledby="cart-title">
        <div class="dialog-head">
            <h2 id="cart-title">Корзина</h2>
            <button class="close-button" type="button" data-close aria-label="Закрыть корзину">×</button>
        </div>
        <div id="cart-items"></div>
        <div class="cart-total" id="cart-total" hidden><span>Итого</span><strong id="total">0</strong></div>
        <form id="checkout" hidden>
            <h3>Оформление заказа</h3>
            <label>Имя <input name="customer" required minlength="2" maxlength="60" autocomplete="given-name" placeholder="Например, Алексей"></label>
            <label>Телефон <input name="contact" type="tel" required maxlength="22" autocomplete="tel" placeholder="+375 29 000 00 00"></label>
            <p class="form-note">Для проверки можно указать вымышленные данные.</p>
            <button class="button primary" type="submit">Сохранить заказ</button>
        </form>
        <p id="order-status" role="status"></p>
    </dialog>

    <div class="toast" id="toast" role="status"></div>
`);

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
const params = new URLSearchParams(location.search);
let categoryId = Number(params.get("categoryId")) || 0;
let filterRequest;
let searchTimer;
let noticeTimer;
let ordering = false;
const cart = readCart();

function readCart() {
    try {
        const saved = JSON.parse(localStorage.getItem("temp-shop-cart"));
        return new Map(Array.isArray(saved) ? saved.filter(line =>
            Array.isArray(line) && Number.isSafeInteger(line[0]) && Number.isSafeInteger(line[1]) && line[1] > 0) : []);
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
    categories.replaceChildren();
    const filters = [{ id: 0, name: "Все товары" }, ...catalog.categories];
    filters.forEach(filter => {
        const button = create("button", filter.name, "category");
        button.type = "button";
        button.setAttribute("aria-pressed", String(categoryId === filter.id));
        button.addEventListener("click", () => {
            categoryId = filter.id;
            renderCategories();
            refreshResults();
        });
        categories.append(button);
    });
}

function renderCatalog(visible) {
    catalogStatus.textContent = visible.length ? "Найдено товаров: " + visible.length : "Товары не найдены";
    productsGrid.replaceChildren();

    visible.forEach(product => {
        const card = cardTemplate.content.cloneNode(true);
        const category = catalog.categories.find(item => item.id === product.category_id);
        card.querySelector("img").src = "/photos/" + encodeURIComponent(product.photo);
        card.querySelector("img").alt = product.name;
        card.querySelector(".product-category").textContent = category?.name || "";
        card.querySelector(".name-button").textContent = product.name;
        card.querySelector(".price").textContent = priceText(product.price_in_cents);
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
    image.src = "/photos/" + encodeURIComponent(product.photo);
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
    bottom.append(create("strong", priceText(product.price_in_cents)), add);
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
        total += product.price_in_cents * quantity;
        count += quantity;

        const row = create("div", undefined, "cart-row");
        const image = create("img");
        image.src = "/photos/" + encodeURIComponent(product.photo);
        image.alt = "";
        const title = create("div");
        title.append(create("strong", product.name), create("p", priceText(product.price_in_cents * quantity)));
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

async function requestJson(url, options) {
    const response = await fetch(url, { cache: "no-store", ...options });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data)
        throw new Error(data?.error || "Сервер не смог обработать запрос.");
    return data;
}

async function refreshResults() {
    filterRequest?.abort();
    const controller = new AbortController();
    filterRequest = controller;
    const query = new URLSearchParams();
    if (categoryId) query.set("categoryId", categoryId);
    if (search.value.trim()) query.set("search", search.value.trim());
    if (sort.value) query.set("sort", sort.value);
    const suffix = query.toString() ? "?" + query : "";
    history.replaceState(null, "", location.pathname + suffix);
    const title = catalog.categories.find(category => category.id === categoryId)?.name;
    document.querySelector("#catalog-title").textContent = title || "Все товары";

    if (!suffix) {
        renderCatalog(catalog.products);
        return;
    }

    try {
        const result = await requestJson("/api/catalog" + suffix, { signal: controller.signal });
        if (!controller.signal.aborted) renderCatalog(result.products);
    } catch (error) {
        if (error.name !== "AbortError")
            catalogStatus.textContent = "Не удалось обновить результаты. Попробуйте ещё раз.";
    }
}

async function loadCatalog() {
    catalog = await requestJson("/api/catalog");

    for (const [id, quantity] of cart) {
        const product = findProduct(id);
        if (!product || !product.stock || !Number.isInteger(quantity) || quantity < 1) {
            cart.delete(id);
        } else if (quantity > product.stock) {
            cart.set(id, product.stock);
        }
    }
    saveCart();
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
        const result = await requestJson("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                customer: formData.get("customer"),
                contact: formData.get("contact"),
                items: [...cart].map(([id, quantity]) => ({ id, quantity }))
            })
        });
        for (const [id, quantity] of cart)
            findProduct(id).stock -= quantity;
        cart.clear();
        saveCart();
        checkout.reset();
        orderStatus.textContent = "Заказ №" + result.id + " сохранён. Сумма: " + priceText(result.total) + ".";
    } catch (error) {
        orderStatus.textContent = error instanceof TypeError ? "Нет связи с сервером." : error.message;
        orderStatus.classList.add("error");
    } finally {
        ordering = false;
        submit.disabled = false;
        renderCart();
        await loadCatalog().catch(() => {});
        if (productsGrid) await refreshResults();
    }
});

document.querySelector("#open-cart").addEventListener("click", async () => {
    cartDialog.showModal();
    await ready;
    renderCart();
});
document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => button.closest("dialog").close());
});

const ready = loadCatalog().then(() => {
    if (!productsGrid) return;
    if (!catalog.categories.some(category => category.id === categoryId)) categoryId = 0;
    search.value = params.get("search") || "";
    sort.value = params.get("sort") || "";
    if (!sort.value) sort.selectedIndex = 0;
    renderCategories();
    refreshResults();

    search.addEventListener("input", () => {
        filterRequest?.abort();
        clearTimeout(searchTimer);
        searchTimer = setTimeout(refreshResults, 180);
    });
    sort.addEventListener("change", refreshResults);
}).catch(() => {
    if (catalogStatus) catalogStatus.textContent = "Каталог временно недоступен. Обновите страницу.";
    orderStatus.textContent = "Не удалось связаться с магазином.";
});
