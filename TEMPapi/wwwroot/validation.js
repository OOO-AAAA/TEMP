// Pure data-processing and form-validation helpers shared by shop.js, feedback.js and Jest tests.
const ShopValidation = (() => {
    const NAME_MIN = 2;
    const NAME_MAX = 60;
    const PHONE_PATTERN = /^\+?[\d\s()-]{7,22}$/;
    const PHONE_DIGITS_MIN = 7;
    const PHONE_DIGITS_MAX = 15;
    const SORT_VALUES = ["asc", "desc"];

    function text(value) {
        return typeof value === "string" ? value.trim() : "";
    }

    function isValidRating(rating) {
        return Number.isInteger(rating) && rating >= 1 && rating <= 5;
    }

    function isValidPhone(phone) {
        const digits = phone.replace(/\D/g, "").length;
        return PHONE_PATTERN.test(phone) && digits >= PHONE_DIGITS_MIN && digits <= PHONE_DIGITS_MAX;
    }

    // Cart is stored in localStorage as [[productId, quantity], ...].
    function parseCart(raw) {
        try {
            const saved = JSON.parse(raw);
            if (!Array.isArray(saved)) {
                return new Map();
            }
            return new Map(saved.filter(line => Array.isArray(line)
                && Number.isSafeInteger(line[0]) && Number.isSafeInteger(line[1]) && line[1] > 0));
        } catch {
            return new Map();
        }
    }

    // Joins stored cart lines with catalog products: [{ id, quantity, product }].
    function cartLines(cart, products) {
        return [...cart].map(([id, quantity]) => ({ id, quantity, product: products.find(item => item.id === id) }));
    }

    // Removes unknown / sold-out products and limits quantity by stock.
    function normalizeCart(cart, products) {
        for (const { id, quantity, product } of cartLines(cart, products)) {
            if (!product || !product.stock || !Number.isInteger(quantity) || quantity < 1) {
                cart.delete(id);
            } else if (quantity > product.stock) {
                cart.set(id, product.stock);
            }
        }
        return cart;
    }

    function cartSummary(cart, products) {
        let total = 0;
        let count = 0;
        for (const { quantity, product } of cartLines(cart, products)) {
            if (product) {
                total += product.price_in_cents * quantity;
                count += quantity;
            }
        }
        return { total, count };
    }

    function buildCatalogQuery({ categoryId, search, sort }) {
        const query = new URLSearchParams();
        if (categoryId > 0) {
            query.set("categoryId", categoryId);
        }
        if (text(search)) {
            query.set("search", text(search));
        }
        if (SORT_VALUES.includes(sort)) {
            query.set("sort", sort);
        }
        const suffix = query.toString();
        return suffix ? "?" + suffix : "";
    }

    function photoUrl(photo) {
        return "/photos/" + encodeURIComponent(photo);
    }

    function validateOrder({ customer, contact }) {
        const name = text(customer);
        const phone = text(contact);
        if (name.length < NAME_MIN || name.length > NAME_MAX) {
            return { ok: false, error: "Имя должно содержать от 2 до 60 символов." };
        }
        if (!isValidPhone(phone)) {
            return { ok: false, error: "Укажите телефон в формате +375 29 000 00 00." };
        }
        return { ok: true, value: { customer: name, contact: phone } };
    }

    function validateContact({ name, message }) {
        const value = { name: text(name), message: text(message) };
        if (!value.name || !value.message) {
            return { ok: false, error: "Введите имя и сообщение." };
        }
        return { ok: true, value };
    }

    function validateReview({ name, message, rating }) {
        const value = { name: text(name), message: text(message), rating: Number(rating) };
        if (!value.name || !value.message || !isValidRating(value.rating)) {
            return { ok: false, error: "Введите имя, оценку и отзыв." };
        }
        return { ok: true, value };
    }

    function parseReviews(raw) {
        try {
            const saved = JSON.parse(raw);
            return Array.isArray(saved) ? saved.filter(review => review && typeof review.name === "string"
                && typeof review.message === "string" && isValidRating(review.rating)) : [];
        } catch {
            return [];
        }
    }

    function averageRating(reviews) {
        if (!reviews.length) {
            return 0;
        }
        return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
    }

    return {
        parseCart, cartLines, normalizeCart, cartSummary, buildCatalogQuery, photoUrl,
        validateOrder, validateContact, validateReview, parseReviews, averageRating
    };
})();

if (typeof module !== "undefined") {
    module.exports = ShopValidation;
}
