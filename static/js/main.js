/* ============================================
   Steam Store Mock - Main JavaScript
   ============================================ */

(function () {
  "use strict";

  /* ---------- Utility Helpers ---------- */

  function qs(selector, parent) {
    return (parent || document).querySelector(selector);
  }

  function qsa(selector, parent) {
    return Array.from((parent || document).querySelectorAll(selector));
  }

  function on(el, event, handler, options) {
    if (el) el.addEventListener(event, handler, options);
  }

  function debounce(fn, delay) {
    var timer;
    return function () {
      var context = this;
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(context, args);
      }, delay);
    };
  }

  /* ---------- Toast Notifications ---------- */

  var toastContainer = null;

  function ensureToastContainer() {
    if (!toastContainer) {
      toastContainer = document.createElement("div");
      toastContainer.className = "toast-container";
      document.body.appendChild(toastContainer);
    }
    return toastContainer;
  }

  function showToast(message, type) {
    type = type || "info";
    var container = ensureToastContainer();

    var iconMap = {
      success: "\u2713",
      error: "\u2717",
      info: "\u2139",
    };

    var toast = document.createElement("div");
    toast.className = "toast toast--" + type;
    toast.innerHTML =
      '<span class="toast__icon">' +
      (iconMap[type] || iconMap.info) +
      "</span>" +
      '<span class="toast__message">' +
      message +
      "</span>" +
      '<button class="toast__close">&times;</button>';

    container.appendChild(toast);

    var closeBtn = toast.querySelector(".toast__close");
    on(closeBtn, "click", function () {
      removeToast(toast);
    });

    setTimeout(function () {
      removeToast(toast);
    }, 4000);
  }

  function removeToast(toast) {
    if (!toast || !toast.parentNode) return;
    toast.classList.add("toast--removing");
    setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }

  /* ---------- Search Autocomplete ---------- */

  function initSearchAutocomplete() {
    var searchInput = qs(".search-bar__input");
    var searchForm = qs(".search-bar");
    if (!searchInput || !searchForm) return;

    var dropdown = qs(".search-autocomplete", searchForm);
    if (!dropdown) {
      dropdown = document.createElement("div");
      dropdown.className = "search-autocomplete";
      searchForm.style.position = "relative";
      searchForm.appendChild(dropdown);
    }

    var fetchAutocomplete = debounce(function (query) {
      if (query.length < 2) {
        dropdown.classList.remove("active");
        return;
      }

      fetch("/api/autocomplete?q=" + encodeURIComponent(query))
        .then(function (res) {
          return res.json();
        })
        .then(function (data) {
          renderAutocomplete(data, dropdown);
        })
        .catch(function () {
          dropdown.classList.remove("active");
        });
    }, 250);

    on(searchInput, "input", function () {
      fetchAutocomplete(searchInput.value.trim());
    });

    on(searchInput, "focus", function () {
      if (dropdown.children.length > 0 && searchInput.value.trim().length >= 2) {
        dropdown.classList.add("active");
      }
    });

    on(document, "click", function (e) {
      if (!searchForm.contains(e.target)) {
        dropdown.classList.remove("active");
      }
    });
  }

  function renderAutocomplete(items, dropdown) {
    if (!items || items.length === 0) {
      dropdown.classList.remove("active");
      dropdown.innerHTML = "";
      return;
    }

    dropdown.innerHTML = items
      .map(function (item) {
        var imgHtml = item.image
          ? '<img src="' + item.image + '" alt="">'
          : "";
        var priceHtml = item.price
          ? '<span class="search-autocomplete__item-price">' +
            item.price +
            "</span>"
          : "";
        return (
          '<a href="' +
          (item.url || "/game/" + item.id) +
          '" class="search-autocomplete__item">' +
          imgHtml +
          '<span class="search-autocomplete__item-title">' +
          item.name +
          "</span>" +
          priceHtml +
          "</a>"
        );
      })
      .join("");

    dropdown.classList.add("active");
  }

  /* ---------- Add to Cart ---------- */

  function initAddToCart() {
    on(document, "click", function (e) {
      var btn = e.target.closest("[data-add-to-cart]");
      if (!btn) return;
      e.preventDefault();

      var gameId = btn.getAttribute("data-add-to-cart");
      if (!gameId) return;

      btn.disabled = true;
      var originalText = btn.textContent;
      btn.textContent = "Adding...";

      fetch("/cart/add/" + gameId, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
        .then(function (res) {
          return res.json();
        })
        .then(function (data) {
          if (data.success) {
            showToast("Added to your cart!", "success");
            updateCartCount(data.cart_count);
          } else {
            showToast(data.message || "Could not add to cart.", "error");
          }
        })
        .catch(function () {
          showToast("Network error. Please try again.", "error");
        })
        .finally(function () {
          btn.disabled = false;
          btn.textContent = originalText;
        });
    });
  }

  function updateCartCount(count) {
    var cartBadge = qs(".cart-count");
    if (cartBadge && count !== undefined) {
      cartBadge.textContent = count;
      if (count > 0) {
        cartBadge.classList.remove("hidden");
      }
    }
  }

  /* ---------- Add to Wishlist ---------- */

  function initWishlist() {
    on(document, "click", function (e) {
      var btn = e.target.closest("[data-wishlist-add]");
      if (!btn) return;
      e.preventDefault();

      var gameId = btn.getAttribute("data-wishlist-add");
      if (!gameId) return;

      btn.disabled = true;

      fetch("/wishlist/add/" + gameId, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
        .then(function (res) {
          return res.json();
        })
        .then(function (data) {
          if (data.success) {
            btn.classList.toggle("wishlist-btn--active", data.wishlisted);
            showToast(
              data.wishlisted
                ? "Added to your wishlist!"
                : "Removed from your wishlist.",
              "success"
            );
          } else {
            showToast(data.message || "Could not update wishlist.", "error");
          }
        })
        .catch(function () {
          showToast("Network error. Please try again.", "error");
        })
        .finally(function () {
          btn.disabled = false;
        });
    });
  }

  /* ---------- Featured Carousel ---------- */

  function initCarousel() {
    var carousel = qs(".featured-carousel");
    if (!carousel) return;

    var slides = qsa(".featured-carousel__slide", carousel);
    var thumbs = qsa(".featured-carousel__thumb", carousel);
    var prevBtn = qs(".featured-carousel__arrow--prev", carousel);
    var nextBtn = qs(".featured-carousel__arrow--next", carousel);
    var currentIndex = 0;
    var autoplayInterval = null;
    var autoplayDelay = 5000;

    function showSlide(index) {
      if (index < 0) index = slides.length - 1;
      if (index >= slides.length) index = 0;
      currentIndex = index;

      slides.forEach(function (slide, i) {
        slide.classList.toggle("active", i === currentIndex);
      });

      thumbs.forEach(function (thumb, i) {
        thumb.classList.toggle("active", i === currentIndex);
      });
    }

    function nextSlide() {
      showSlide(currentIndex + 1);
    }

    function prevSlide() {
      showSlide(currentIndex - 1);
    }

    function startAutoplay() {
      stopAutoplay();
      autoplayInterval = setInterval(nextSlide, autoplayDelay);
    }

    function stopAutoplay() {
      if (autoplayInterval) {
        clearInterval(autoplayInterval);
        autoplayInterval = null;
      }
    }

    thumbs.forEach(function (thumb, i) {
      on(thumb, "click", function () {
        showSlide(i);
        stopAutoplay();
        startAutoplay();
      });
    });

    on(nextBtn, "click", function () {
      nextSlide();
      stopAutoplay();
      startAutoplay();
    });

    on(prevBtn, "click", function () {
      prevSlide();
      stopAutoplay();
      startAutoplay();
    });

    on(carousel, "mouseenter", stopAutoplay);
    on(carousel, "mouseleave", startAutoplay);

    showSlide(0);
    startAutoplay();
  }

  /* ---------- Screenshot Gallery ---------- */

  function initScreenshotGallery() {
    var gallery = qs(".screenshots-gallery");
    if (!gallery) return;

    var mainImg = qs(".screenshots-gallery__main img", gallery);
    var thumbs = qsa(".screenshots-gallery__thumb", gallery);
    if (!mainImg || thumbs.length === 0) return;

    thumbs.forEach(function (thumb) {
      on(thumb, "click", function () {
        var img = thumb.querySelector("img");
        if (!img) return;

        var fullSrc = img.getAttribute("data-full") || img.src;
        mainImg.src = fullSrc;

        thumbs.forEach(function (t) {
          t.classList.remove("active");
        });
        thumb.classList.add("active");
      });
    });
  }

  /* ---------- Tab Switching ---------- */

  function initTabs() {
    var tabNavs = qsa(".tab-nav");

    tabNavs.forEach(function (nav) {
      var items = qsa(".tab-nav__item", nav);
      var parent = nav.parentElement;
      var contents = parent ? qsa(".tab-content", parent) : [];

      items.forEach(function (item, i) {
        on(item, "click", function () {
          items.forEach(function (it) {
            it.classList.remove("tab-nav__item--active");
          });
          item.classList.add("tab-nav__item--active");

          contents.forEach(function (content, j) {
            content.classList.toggle("active", j === i);
          });
        });
      });
    });
  }

  /* ---------- Mobile Menu Toggle ---------- */

  function initMobileMenu() {
    var toggle = qs(".top-nav__mobile-toggle");
    var menu = qs(".mobile-menu");
    if (!toggle || !menu) return;

    on(toggle, "click", function () {
      menu.classList.toggle("active");
      var isOpen = menu.classList.contains("active");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    on(document, "click", function (e) {
      if (!menu.contains(e.target) && !toggle.contains(e.target)) {
        menu.classList.remove("active");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- User Dropdown ---------- */

  function initUserDropdown() {
    var trigger = qs(".top-nav__user-name");
    var dropdown = qs(".user-dropdown");
    if (!trigger || !dropdown) return;

    on(trigger, "click", function (e) {
      e.stopPropagation();
      dropdown.classList.toggle("active");
    });

    on(document, "click", function (e) {
      if (!dropdown.contains(e.target) && e.target !== trigger) {
        dropdown.classList.remove("active");
      }
    });
  }

  /* ---------- Smooth Scroll ---------- */

  function initSmoothScroll() {
    on(document, "click", function (e) {
      var link = e.target.closest('a[href^="#"]');
      if (!link) return;

      var targetId = link.getAttribute("href");
      if (targetId === "#") return;

      var target = qs(targetId);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* ---------- Cart Item Removal ---------- */

  function initCartRemoval() {
    on(document, "click", function (e) {
      var btn = e.target.closest("[data-cart-remove]");
      if (!btn) return;
      e.preventDefault();

      var gameId = btn.getAttribute("data-cart-remove");
      if (!gameId) return;

      var cartItem = btn.closest(".cart-item");

      fetch("/cart/remove/" + gameId, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
        .then(function (res) {
          return res.json();
        })
        .then(function (data) {
          if (data.success) {
            if (cartItem) {
              cartItem.style.transition = "opacity 0.3s ease, max-height 0.3s ease";
              cartItem.style.opacity = "0";
              cartItem.style.maxHeight = cartItem.offsetHeight + "px";
              setTimeout(function () {
                cartItem.style.maxHeight = "0";
                cartItem.style.overflow = "hidden";
                cartItem.style.marginBottom = "0";
                cartItem.style.paddingRight = "0";
              }, 50);
              setTimeout(function () {
                if (cartItem.parentNode) cartItem.parentNode.removeChild(cartItem);
                updateCartTotal(data.total);
                updateCartCount(data.cart_count);
              }, 350);
            }
            showToast("Removed from cart.", "info");
          } else {
            showToast(data.message || "Could not remove item.", "error");
          }
        })
        .catch(function () {
          showToast("Network error. Please try again.", "error");
        });
    });
  }

  function updateCartTotal(total) {
    var totalEl = qs(".cart-total__amount");
    if (totalEl && total !== undefined) {
      totalEl.textContent = "$" + parseFloat(total).toFixed(2);
    }
  }

  /* ---------- Login Form ---------- */

  function initLoginForm() {
    var openBtn = qs("[data-login-open]");
    var overlay = qs(".login-overlay");
    if (!overlay) return;

    var closeBtn = qs(".login-form__close", overlay);

    function open() {
      overlay.classList.remove("hidden");
      overlay.style.display = "flex";
    }

    function close() {
      overlay.classList.add("hidden");
      overlay.style.display = "none";
    }

    if (openBtn) on(openBtn, "click", open);
    if (closeBtn) on(closeBtn, "click", close);

    on(overlay, "click", function (e) {
      if (e.target === overlay) close();
    });

    on(document, "keydown", function (e) {
      if (e.key === "Escape" && overlay.style.display === "flex") {
        close();
      }
    });
  }

  /* ---------- Initialization ---------- */

  function init() {
    initSearchAutocomplete();
    initAddToCart();
    initWishlist();
    initCarousel();
    initScreenshotGallery();
    initTabs();
    initMobileMenu();
    initUserDropdown();
    initSmoothScroll();
    initCartRemoval();
    initLoginForm();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
