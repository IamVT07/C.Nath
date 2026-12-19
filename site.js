(function () {
  "use strict";

  const apiBase = (location.protocol === "file:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")
    ? "http://localhost:5000/api"
    : "/api";

  const header = document.getElementById("header");
  function updateHeader() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 24);
  }
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const menuButton = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  const menuOverlay = document.getElementById("mobileNavOverlay");
  const closeButton = document.getElementById("mobileClose");

  function setMenuOpen(open) {
    if (!menuButton || !mobileNav || !menuOverlay) return;
    menuButton.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileNav.classList.toggle("active", open);
    mobileNav.setAttribute("aria-hidden", String(!open));
    menuOverlay.classList.toggle("active", open);
    document.body.classList.toggle("menu-open", open);
  }

  if (menuButton) menuButton.addEventListener("click", function () {
    setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
  });
  if (closeButton) closeButton.addEventListener("click", function () { setMenuOpen(false); });
  if (menuOverlay) menuOverlay.addEventListener("click", function () { setMenuOpen(false); });
  if (mobileNav) mobileNav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { setMenuOpen(false); });
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setMenuOpen(false);
  });

  const counters = Array.from(document.querySelectorAll(".trust-item .num[data-count]"));
  function finishCounter(counter) {
    const target = Number(counter.dataset.count);
    if (!Number.isFinite(target)) return;
    const suffix = counter.dataset.suffix || "";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      counter.textContent = new Intl.NumberFormat("en-IN").format(target) + suffix;
      return;
    }

    const duration = 1400;
    const startedAt = performance.now();
    function tick(now) {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = new Intl.NumberFormat("en-IN").format(Math.round(target * eased)) + suffix;
      if (progress < 1) window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          finishCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    counters.forEach(function (counter) { counterObserver.observe(counter); });
  } else {
    counters.forEach(finishCounter);
  }

  document.querySelectorAll(".faq-q").forEach(function (question) {
    const item = question.closest(".faq-item");
    const answer = item && item.querySelector(".faq-a");
    if (!item || !answer) return;
    question.setAttribute("role", "button");
    question.setAttribute("tabindex", "0");
    question.setAttribute("aria-expanded", "false");

    function toggleFaq() {
      const open = !item.classList.contains("open");
      item.classList.toggle("open", open);
      question.setAttribute("aria-expanded", String(open));
      answer.style.maxHeight = open ? answer.scrollHeight + "px" : "0";
    }
    question.addEventListener("click", toggleFaq);
    question.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleFaq();
      }
    });
  });

  const bookingForm = document.getElementById("bookingForm");
  if (bookingForm) {
    const serviceSelect = document.getElementById("service");
    const softenerExtra = document.getElementById("softenerExtra");
    const successMessage = document.getElementById("successMessage");
    const serviceFromUrl = new URLSearchParams(location.search).get("service");

    if (serviceSelect && serviceFromUrl && Array.from(serviceSelect.options).some(function (option) {
      return option.value === serviceFromUrl;
    })) {
      serviceSelect.value = serviceFromUrl;
    }

    function updateSoftenerField() {
      if (softenerExtra && serviceSelect) {
        softenerExtra.classList.toggle("show", serviceSelect.value.indexOf("softener") !== -1);
      }
    }
    updateSoftenerField();
    if (serviceSelect) serviceSelect.addEventListener("change", updateSoftenerField);

    bookingForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!bookingForm.reportValidity()) return;

      const data = new FormData(bookingForm);
      const message = [
        "Hello, I would like to book a water service.",
        "Name: " + data.get("name"),
        "Phone: " + data.get("number"),
        "Service: " + (serviceSelect.options[serviceSelect.selectedIndex].text),
        data.get("waterSource") ? "Water source: " + data.get("waterSource") : "",
        "Address: " + data.get("address"),
        data.get("feedback") ? "Additional details: " + data.get("feedback") : ""
      ].filter(Boolean).join("\n");

      window.open("https://wa.me/919953526220?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
      if (successMessage) successMessage.classList.add("show");
      bookingForm.reset();
      updateSoftenerField();
    });
  }

  const calcButton = document.getElementById("calcBtn");
  if (calcButton) {
    calcButton.addEventListener("click", function () {
      const people = document.getElementById("calcPeople");
      const source = document.getElementById("calcSource");
      const result = document.getElementById("calcResult");
      if (!people || !source || !result) return;

      const sourceName = source.options[source.selectedIndex].text;
      const message = "Hello, I need a free water hardness test for a " + people.value +
        "-person household using " + sourceName + " water. Please help size a water softener.";
      result.replaceChildren();
      const text = document.createElement("p");
      text.textContent = "Household: " + people.value + " people · Water source: " + sourceName +
        ". Exact capacity depends on measured hardness and daily use, so we recommend testing before choosing a unit.";
      const link = document.createElement("a");
      link.className = "btn btn-primary";
      link.href = "https://wa.me/919953526220?text=" + encodeURIComponent(message);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Ask for a free hardness test";
      result.append(text, link);
      result.classList.add("show");
    });
  }

  const tdsCalculator = document.getElementById("tdsCalculator");
  if (tdsCalculator) {
    const knownMode = document.getElementById("tdsModeKnown");
    const exampleMode = document.getElementById("tdsModeExample");
    const rawInput = document.getElementById("tdsRawInput");
    const roInput = document.getElementById("tdsRoInput");
    const exampleNote = document.getElementById("tdsExampleNote");
    const result = document.getElementById("tdsResult");

    function showTdsResult(message, isError) {
      result.textContent = message;
      result.classList.add("show");
      result.classList.toggle("error", isError);
    }

    function calculateTds() {
      const isExample = exampleMode.checked;
      const raw = Number(rawInput.value);
      const treated = Number(roInput.value);

      if (!isExample && !tdsCalculator.reportValidity()) {
        showTdsResult("Enter valid readings in both fields, then calculate.", true);
        return;
      }
      if (!Number.isFinite(raw) || raw <= 0) {
        showTdsResult("Enter a raw-water TDS reading greater than zero.", true);
        return;
      }
      if (!Number.isFinite(treated) || treated < 0) {
        showTdsResult("Enter a valid RO output TDS reading.", true);
        return;
      }
      if (treated > raw) {
        showTdsResult("The RO output reading is higher than the raw-water reading. Check both readings and try again.", true);
        return;
      }

      const reduction = ((raw - treated) / raw) * 100;
      const prefix = isExample ? "Example only: " : "";
      showTdsResult(prefix + raw + " ppm raw to " + treated + " ppm after RO gives " +
        reduction.toFixed(1) + "% TDS reduction.", false);
    }

    function updateTdsMode() {
      const useExample = exampleMode.checked;
      rawInput.disabled = useExample;
      roInput.disabled = useExample;
      rawInput.required = !useExample;
      roInput.required = !useExample;
      exampleNote.hidden = !useExample;
      if (useExample) {
        rawInput.value = "850";
        roInput.value = "75";
        showTdsResult("Example readings are ready. Click Calculate TDS Reduction to see the result.", false);
      } else {
        rawInput.value = "";
        roInput.value = "";
        showTdsResult("Enter both readings from your TDS meter, then click Calculate.", false);
      }
    }

    knownMode.addEventListener("change", updateTdsMode);
    exampleMode.addEventListener("change", updateTdsMode);
    tdsCalculator.addEventListener("submit", function (event) {
      event.preventDefault();
      calculateTds();
    });
    updateTdsMode();
  }

  const reviewForm = document.getElementById("reviewForm");
  if (reviewForm) {
    const list = document.getElementById("reviewsList");
    const empty = document.getElementById("reviewsEmpty");
    const offline = document.getElementById("reviewsOffline");
    const status = document.getElementById("reviewFormStatus");
    const submitButton = document.getElementById("reviewSubmitBtn");
    const starPicker = document.getElementById("starPicker");
    let rating = 0;

    function setRating(value) {
      rating = value;
      starPicker.querySelectorAll("[data-value]").forEach(function (star) {
        const selected = Number(star.dataset.value) <= rating;
        star.classList.toggle("fas", selected);
        star.classList.toggle("far", !selected);
        star.setAttribute("role", "radio");
        star.setAttribute("aria-checked", String(Number(star.dataset.value) === rating));
        star.setAttribute("tabindex", Number(star.dataset.value) === (rating || 1) ? "0" : "-1");
      });
    }

    if (starPicker) {
      starPicker.setAttribute("aria-label", "Rating");
      starPicker.querySelectorAll("[data-value]").forEach(function (star) {
        star.addEventListener("click", function () { setRating(Number(star.dataset.value)); });
        star.addEventListener("keydown", function (event) {
          const current = Number(star.dataset.value);
          let next = current;
          if (event.key === "ArrowRight" || event.key === "ArrowUp") next = Math.min(5, current + 1);
          if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = Math.max(1, current - 1);
          if (event.key === " " || event.key === "Enter") next = current;
          if (next !== current || event.key === " " || event.key === "Enter") {
            event.preventDefault();
            setRating(next);
            starPicker.querySelector('[data-value="' + next + '"]').focus();
          }
        });
      });
      setRating(0);
    }

    function showReviewStatus(message, kind) {
      status.textContent = message;
      status.className = "review-status " + kind;
    }

    function renderReviews(reviews) {
      list.replaceChildren();
      if (!reviews.length) {
        empty.style.display = "block";
        offline.style.display = "none";
        return;
      }
      empty.style.display = "none";
      offline.style.display = "none";

      reviews.forEach(function (review) {
        const card = document.createElement("article");
        card.className = "review-card";
        const top = document.createElement("div");
        top.className = "row-top";
        const identity = document.createElement("div");
        const name = document.createElement("div");
        name.className = "rname";
        name.textContent = review.name || "Customer";
        identity.append(name);
        if (review.area) {
          const area = document.createElement("div");
          area.className = "rarea";
          area.textContent = review.area;
          identity.append(area);
        }
        const stars = document.createElement("div");
        stars.className = "stars-static";
        stars.textContent = "★".repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)));
        stars.setAttribute("aria-label", (Number(review.rating) || 0) + " out of 5 stars");
        top.append(identity, stars);
        const text = document.createElement("p");
        text.className = "rtext";
        text.textContent = review.text || "";
        card.append(top, text);
        if (review.createdAt) {
          const time = document.createElement("div");
          time.className = "rtime";
          time.textContent = new Date(review.createdAt).toLocaleDateString("en-IN");
          card.append(time);
        }
        list.append(card);
      });
    }

    fetch(apiBase + "/reviews", { headers: { Accept: "application/json" } })
      .then(function (response) {
        if (!response.ok) throw new Error("Reviews request failed: " + response.status);
        return response.json();
      })
      .then(function (reviews) {
        if (!Array.isArray(reviews)) throw new Error("Reviews response was not a list");
        renderReviews(reviews);
      })
      .catch(function (error) {
        console.error("Could not load customer reviews.", error);
        list.replaceChildren();
        empty.style.display = "none";
        offline.style.display = "block";
      });

    reviewForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!reviewForm.reportValidity()) return;
      if (!rating) {
        showReviewStatus("Please choose a star rating before submitting.", "error");
        starPicker.querySelector('[data-value="1"]').focus();
        return;
      }

      submitButton.disabled = true;
      showReviewStatus("Submitting your review…", "");
      fetch(apiBase + "/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: document.getElementById("reviewName").value.trim(),
          area: document.getElementById("reviewArea").value.trim(),
          text: document.getElementById("reviewText").value.trim(),
          rating: rating
        })
      })
        .then(function (response) {
          if (!response.ok) throw new Error("Review submission failed: " + response.status);
          return response.json();
        })
        .then(function () {
          reviewForm.reset();
          setRating(0);
          showReviewStatus("Thank you! Your review was sent for approval.", "success");
        })
        .catch(function (error) {
          console.error("Could not submit customer review.", error);
          showReviewStatus("We couldn't submit your review. Please try again later.", "error");
        })
        .finally(function () {
          submitButton.disabled = false;
        });
    });
  }

  const partsFilters = document.querySelectorAll("[data-category-filter]");
  const partCards = document.querySelectorAll(".part-card[data-category]");
  if (partsFilters.length && partCards.length) {
    partsFilters.forEach(function (filter) {
      filter.addEventListener("click", function () {
        const category = filter.dataset.categoryFilter;
        partsFilters.forEach(function (button) {
          const selected = button === filter;
          button.classList.toggle("active", selected);
          button.setAttribute("aria-pressed", String(selected));
        });
        partCards.forEach(function (card) {
          card.hidden = category !== "all" && card.dataset.category !== category;
        });
      });
    });
  }
})();
