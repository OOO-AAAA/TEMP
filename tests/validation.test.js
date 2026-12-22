const {
    parseCart, cartLines, normalizeCart, cartSummary, buildCatalogQuery, photoUrl,
    validateOrder, validateContact, validateReview, parseReviews, averageRating
} = require("../TEMPapi/wwwroot/validation.js");

const products = [
    { id: 1, name: "Мяч", price_in_cents: 2500, stock: 3 },
    { id: 2, name: "Ракетка", price_in_cents: 10000, stock: 0 },
    { id: 3, name: "Гантели", price_in_cents: 4999, stock: 10 }
];

describe("Корзина: parseCart", () => {
    test("TC-01: корректные строки корзины восстанавливаются из localStorage", () => {
        const cart = parseCart("[[1,2],[3,1]]");
        expect([...cart]).toEqual([[1, 2], [3, 1]]);
    });

    test("TC-02: повреждённый JSON даёт пустую корзину", () => {
        expect(parseCart("{oops").size).toBe(0);
    });

    test("TC-03: null и не-массив дают пустую корзину", () => {
        expect(parseCart(null).size).toBe(0);
        expect(parseCart("{\"a\":1}").size).toBe(0);
    });

    test("TC-04: отбрасываются строки с нулевым, отрицательным и дробным количеством", () => {
        const cart = parseCart("[[1,0],[2,-1],[3,1.5],[\"4\",1],[5,1]]");
        expect([...cart]).toEqual([[5, 1]]);
    });
});

describe("Корзина: normalizeCart и cartSummary", () => {
    test("TC-05: удаляются неизвестные товары и товары без остатка", () => {
        const cart = normalizeCart(new Map([[1, 1], [2, 1], [99, 1]]), products);
        expect([...cart]).toEqual([[1, 1]]);
    });

    test("TC-06: количество ограничивается остатком на складе (граница stock)", () => {
        const cart = normalizeCart(new Map([[1, 5], [3, 10]]), products);
        expect(cart.get(1)).toBe(3);
        expect(cart.get(3)).toBe(10);
    });

    test("TC-07: сумма и количество считаются в копейках без ошибок округления", () => {
        const summary = cartSummary(new Map([[1, 2], [3, 3]]), products);
        expect(summary).toEqual({ total: 2 * 2500 + 3 * 4999, count: 5 });
    });

    test("TC-08: пустая корзина и неизвестный товар не влияют на итог", () => {
        expect(cartSummary(new Map(), products)).toEqual({ total: 0, count: 0 });
        expect(cartSummary(new Map([[99, 4]]), products)).toEqual({ total: 0, count: 0 });
    });

    test("TC-09: cartLines сопоставляет строки корзины с товарами каталога", () => {
        const lines = cartLines(new Map([[1, 2], [99, 1]]), products);
        expect(lines[0]).toEqual({ id: 1, quantity: 2, product: products[0] });
        expect(lines[1].product).toBeUndefined();
    });
});

describe("Каталог: buildCatalogQuery и photoUrl", () => {
    test("TC-10: без фильтров строка запроса пустая", () => {
        expect(buildCatalogQuery({ categoryId: 0, search: "   ", sort: "" })).toBe("");
    });

    test("TC-11: категория, поиск (с обрезкой пробелов) и сортировка попадают в запрос", () => {
        expect(buildCatalogQuery({ categoryId: 2, search: "  мяч ", sort: "desc" }))
            .toBe("?categoryId=2&search=%D0%BC%D1%8F%D1%87&sort=desc");
    });

    test("TC-12: недопустимое значение сортировки игнорируется", () => {
        expect(buildCatalogQuery({ categoryId: 0, search: "", sort: "drop table" })).toBe("");
    });

    test("TC-13: имя файла фото экранируется", () => {
        expect(photoUrl("мяч 1.jpg")).toBe("/photos/%D0%BC%D1%8F%D1%87%201.jpg");
    });
});

describe("Форма заказа: validateOrder", () => {
    test("TC-14: корректные имя и телефон проходят проверку и обрезаются", () => {
        const result = validateOrder({ customer: "  Алексей ", contact: " +375 29 123-45-67 " });
        expect(result).toEqual({ ok: true, value: { customer: "Алексей", contact: "+375 29 123-45-67" } });
    });

    test.each([
        ["", "пустое имя"],
        ["А", "1 символ (ниже границы 2)"],
        ["А".repeat(61), "61 символ (выше границы 60)"]
    ])("TC-15: имя «%s» отклоняется — %s", customer => {
        const result = validateOrder({ customer, contact: "+375291234567" });
        expect(result.ok).toBe(false);
        expect(result.error).toMatch(/Имя/);
    });

    test("TC-16: граничные длины имени 2 и 60 символов допустимы", () => {
        expect(validateOrder({ customer: "Ан", contact: "+375291234567" }).ok).toBe(true);
        expect(validateOrder({ customer: "А".repeat(60), contact: "+375291234567" }).ok).toBe(true);
    });

    test.each([
        ["", "пустой телефон"],
        ["12345", "слишком мало цифр"],
        ["+375 29 abc 45 67", "буквы в номере"],
        ["+1234567890123456", "больше 15 цифр"],
        [null, "поле отсутствует"]
    ])("TC-17: телефон «%s» отклоняется — %s", contact => {
        const result = validateOrder({ customer: "Алексей", contact });
        expect(result.ok).toBe(false);
        expect(result.error).toMatch(/телефон/);
    });
});

describe("Формы обратной связи: validateContact и validateReview", () => {
    test("TC-18: сообщение с именем и текстом принимается", () => {
        expect(validateContact({ name: " Оля ", message: " Привет " }))
            .toEqual({ ok: true, value: { name: "Оля", message: "Привет" } });
    });

    test("TC-19: сообщение из одних пробелов или без поля отклоняется", () => {
        expect(validateContact({ name: "Оля", message: "   " }).ok).toBe(false);
        expect(validateContact({ name: null, message: "Текст" }).ok).toBe(false);
    });

    test("TC-20: отзыв с оценкой 1 и 5 (границы) принимается, рейтинг приводится к числу", () => {
        expect(validateReview({ name: "Иван", message: "Ок", rating: "1" }).value.rating).toBe(1);
        expect(validateReview({ name: "Иван", message: "Ок", rating: "5" }).ok).toBe(true);
    });

    test.each(["0", "6", "4.5", "", "abc"])("TC-21: недопустимая оценка «%s» отклоняется", rating => {
        const result = validateReview({ name: "Иван", message: "Ок", rating });
        expect(result).toEqual({ ok: false, error: "Введите имя, оценку и отзыв." });
    });
});

describe("Отзывы: parseReviews и averageRating", () => {
    test("TC-22: из хранилища берутся только корректные отзывы", () => {
        const raw = JSON.stringify([
            { name: "А", message: "Хорошо", rating: 5 },
            { name: "Б", message: "Плохо", rating: 9 },
            null,
            { name: 1, message: "x", rating: 3 }
        ]);
        expect(parseReviews(raw)).toEqual([{ name: "А", message: "Хорошо", rating: 5 }]);
    });

    test("TC-23: повреждённые данные отзывов дают пустой список", () => {
        expect(parseReviews("not json")).toEqual([]);
        expect(parseReviews("{}")).toEqual([]);
    });

    test("TC-24: средняя оценка считается верно, для пустого списка — 0 (без NaN)", () => {
        expect(averageRating([{ rating: 5 }, { rating: 4 }])).toBe(4.5);
        expect(averageRating([])).toBe(0);
    });
});
