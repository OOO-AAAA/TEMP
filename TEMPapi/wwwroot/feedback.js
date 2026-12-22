const { validateContact, validateReview, parseReviews, averageRating } = ShopValidation;
const contactForm = document.querySelector("#contact-form");
const reviewForm = document.querySelector("#review-form");

// Common submit flow: validate form data, save it and show the result in the status element.
function handleForm(form, { status, validate, save, failMessage }) {
    form.addEventListener("submit", event => {
        event.preventDefault();
        const output = document.querySelector(status);
        const result = validate(Object.fromEntries(new FormData(form)));
        if (!result.ok) {
            output.textContent = result.error;
            return;
        }
        try {
            output.textContent = save(result.value);
            form.reset();
        } catch {
            output.textContent = failMessage;
        }
    });
}

if (contactForm) {
    handleForm(contactForm, {
        status: "#contact-status",
        validate: validateContact,
        save: value => {
            localStorage.setItem("temp-contact", JSON.stringify(value));
            return "Сообщение сохранено в этом браузере.";
        },
        failMessage: "Браузер не смог сохранить сообщение."
    });
}

if (reviewForm) {
    const reviews = readReviews();
    const list = document.querySelector("#review-list");
    const summary = document.querySelector("#review-summary");
    renderReviews();

    handleForm(reviewForm, {
        status: "#review-status",
        validate: validateReview,
        save: review => {
            localStorage.setItem("temp-reviews", JSON.stringify([review, ...reviews]));
            reviews.unshift(review);
            renderReviews();
            return "Отзыв добавлен.";
        },
        failMessage: "Браузер не смог сохранить отзыв."
    });

    function renderReviews() {
        list.replaceChildren();
        const average = averageRating(reviews).toLocaleString("ru", { maximumFractionDigits: 1 });
        summary.textContent = reviews.length
            ? `Средняя оценка ${average} из 5 · отзывов ${reviews.length}`
            : "Пока нет отзывов. Оставьте первый.";
        for (const review of reviews) {
            const card = document.createElement("article");
            const name = document.createElement("h3");
            const rating = document.createElement("p");
            const message = document.createElement("p");
            name.textContent = review.name;
            rating.className = "review-rating";
            rating.textContent = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);
            rating.setAttribute("aria-label", `Оценка ${review.rating} из 5`);
            message.textContent = review.message;
            card.append(name, rating, message);
            list.append(card);
        }
    }
}

function readReviews() {
    try {
        return parseReviews(localStorage.getItem("temp-reviews"));
    } catch {
        return [];
    }
}
