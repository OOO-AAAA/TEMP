const contactForm = document.querySelector("#contact-form");
const reviewForm = document.querySelector("#review-form");

if (contactForm) {
    contactForm.addEventListener("submit", event => {
        event.preventDefault();
        const data = new FormData(contactForm);
        const name = data.get("name").trim();
        const message = data.get("message").trim();
        const status = document.querySelector("#contact-status");
        if (!name || !message) {
            status.textContent = "Введите имя и сообщение.";
            return;
        }

        try {
            localStorage.setItem("temp-contact", JSON.stringify({ name, message }));
            contactForm.reset();
            status.textContent = "Сообщение сохранено в этом браузере.";
        } catch {
            status.textContent = "Браузер не смог сохранить сообщение.";
        }
    });
}

if (reviewForm) {
    const reviews = readReviews();
    const list = document.querySelector("#review-list");
    const summary = document.querySelector("#review-summary");
    renderReviews();

    reviewForm.addEventListener("submit", event => {
        event.preventDefault();
        const data = new FormData(reviewForm);
        const name = data.get("name").trim();
        const message = data.get("message").trim();
        const rating = Number(data.get("rating"));
        const status = document.querySelector("#review-status");
        if (!name || !message || !Number.isInteger(rating) || rating < 1 || rating > 5) {
            status.textContent = "Введите имя, оценку и отзыв.";
            return;
        }

        try {
            const review = { name, message, rating };
            localStorage.setItem("temp-reviews", JSON.stringify([review, ...reviews]));
            reviews.unshift(review);
            reviewForm.reset();
            renderReviews();
            status.textContent = "Отзыв добавлен.";
        } catch {
            status.textContent = "Браузер не смог сохранить отзыв.";
        }
    });

    function renderReviews() {
        list.replaceChildren();
        const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
        summary.textContent = reviews.length
            ? `Средняя оценка ${average.toLocaleString("ru", { maximumFractionDigits: 1 })} из 5 · отзывов ${reviews.length}`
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
        const saved = JSON.parse(localStorage.getItem("temp-reviews"));
        return Array.isArray(saved) ? saved.filter(review => review && typeof review.name === "string"
            && typeof review.message === "string" && Number.isInteger(review.rating)
            && review.rating >= 1 && review.rating <= 5) : [];
    } catch {
        return [];
    }
}
