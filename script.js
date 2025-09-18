let menuToggle = document.querySelector(".menu-toggle");
let closeMenu = document.querySelector(".close-menu");
let mobileNav = document.querySelector(".mobile-nav");
let overlay = document.querySelector(".overlay");
let searchInput = document.getElementById("searchInput");
let productCards = document.querySelectorAll(".product-card");
let wishlistIcon = document.querySelector(".wishlist-icon");
let cartContainer = document.querySelector(".cart-container");
let wishlistModal = document.getElementById("wishlist-modal");
let cartModal = document.getElementById("cart-modal");
let closeModalBtns = document.querySelectorAll(".close-btn");
let wishlistItemsContainer = document.querySelector(".wishlist-items");
let cartItemsContainer = document.querySelector(".cart-items");
let cartCountSpan = document.querySelector(".cart-count");
let wishlistCountSpan = document.querySelector(".wishlist-count");
let cartTotalPriceSpan = document.getElementById("cart-total-price");
let clearCartBtn = document.querySelector(".clear-cart-btn");
let checkoutBtn = document.querySelector(".checkout-btn");

let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

function saveToStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function getFromStorage(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function updateCounts() {
  wishlistCountSpan.textContent = wishlist.length;

  let totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  cartCountSpan.textContent = totalItems;

  let total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartTotalPriceSpan.textContent = `₹${total}`;
}

function createElement(tag, className, content = "") {
  let element = document.createElement(tag);
  if (className) element.className = className;
  if (content) element.innerHTML = content;
  return element;
}

function createWishlistItem(item) {
  return `
        <div class="wishlist-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.name}" class="wishlist-item-image">
            <div class="item-details">
                <h4>${item.name}</h4>
                <p class="item-price">₹${item.price}</p>
            </div>
            <button class="remove-btn remove-wishlist-btn" aria-label="Remove from wishlist">&times;</button>
        </div>
    `;
}

function createCartItem(item) {
  return `
        <div class="cart-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="item-details">
                <h4>${item.name}</h4>
                <p class="item-price">₹${item.price}</p>
            </div>
            <div class="item-controls">
                <button class="quantity-btn decrease-btn" data-id="${item.id}">-</button>
                <span class="quantity-display">${item.quantity}</span>
                <button class="quantity-btn increase-btn" data-id="${item.id}">+</button>
                <button class="remove-btn remove-cart-btn" data-id="${item.id}" aria-label="Remove from cart">&times;</button>
            </div>
        </div>
    `;
}

function renderWishlistItems() {
  wishlistItemsContainer.innerHTML = "";

  if (wishlist.length === 0) {
    wishlistItemsContainer.innerHTML =
      "<p class=\"empty-message\">Sizning sevimlilar ro'yxatingiz bo'sh.</p>";
    return;
  }

  wishlist.forEach((item) => {
    wishlistItemsContainer.insertAdjacentHTML(
      "beforeend",
      createWishlistItem(item)
    );
  });
}

function renderCartItems() {
  cartItemsContainer.innerHTML = "";

  if (cart.length === 0) {
    cartItemsContainer.innerHTML =
      '<p class="empty-message">Sizning savatingiz bo\'sh.</p>';
    document.querySelector(".modal-footer").style.display = "none";
    return;
  }

  document.querySelector(".modal-footer").style.display = "flex";
  cart.forEach((item) => {
    cartItemsContainer.insertAdjacentHTML("beforeend", createCartItem(item));
  });
}

function toggleModal(modal, action) {
  modal.classList[action]("active");
  document.body.style.overflow = action === "add" ? "hidden" : "auto";
}

function handleLike(e) {
  let icon = e.target.closest(".like-icon");
  if (!icon) return;

  let card = icon.closest(".product-card");
  let { id, name, price, image } = card.dataset;

  let existingItemIndex = wishlist.findIndex((item) => item.id === id);

  if (existingItemIndex > -1) {
    wishlist.splice(existingItemIndex, 1);
    icon.classList.remove("liked");
  } else {
    wishlist.push({ id, name, price, image });
    icon.classList.add("liked");
  }

  saveToStorage("wishlist", wishlist);
  updateCounts();
}

function handleAddToCart(e) {
  let btn = e.target.closest(".add-to-cart");
  if (!btn) return;

  let card = btn.closest(".product-card");
  let { id, name, price, image } = card.dataset;
  let priceNum = parseInt(price);

  let existingItem = cart.find((item) => item.id === id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ id, name, price: priceNum, image, quantity: 1 });
  }

  saveToStorage("cart", cart);
  updateCounts();
  renderCartItems();

  alert("Savatga qo'shildi!");
}

function handleCartControls(e) {
  let target = e.target;
  let id = target.dataset.id;

  if (!id) return;

  if (target.classList.contains("increase-btn")) {
    let item = cart.find((i) => i.id === id);
    if (item) {
      item.quantity++;
      saveToStorage("cart", cart);
      updateCounts();
      renderCartItems();
    }
  } else if (target.classList.contains("decrease-btn")) {
    let item = cart.find((i) => i.id === id);
    if (item && item.quantity > 1) {
      item.quantity--;
      saveToStorage("cart", cart);
      updateCounts();
      renderCartItems();
    }
  } else if (target.classList.contains("remove-cart-btn")) {
    cart = cart.filter((item) => item.id !== id);
    saveToStorage("cart", cart);
    updateCounts();
    renderCartItems();
  }
}

function handleWishlistRemove(e) {
  if (!e.target.classList.contains("remove-wishlist-btn")) return;

  let id = e.target.closest(".wishlist-item").dataset.id;
  wishlist = wishlist.filter((item) => item.id !== id);

  let likedIcon = document.querySelector(
    `.product-card[data-id="${id}"] .like-icon`
  );
  if (likedIcon) {
    likedIcon.classList.remove("liked");
  }

  saveToStorage("wishlist", wishlist);
  updateCounts();
  renderWishlistItems();
}

function clearCart() {
  cart = [];
  saveToStorage("cart", cart);
  updateCounts();
  renderCartItems();
}

function handleClearCart() {
  clearCart();
  alert("Savat to'liq tozalandi!");
}

function handleCheckout() {
  if (cart.length > 0) {
    clearCart();
    alert("Xaridingiz uchun rahmat!");
    toggleModal(cartModal, "remove");
  } else {
    alert("Savat bo'sh, xarid qilish mumkin emas!");
  }
}

function handleSearch() {
  let searchText = searchInput.value.toLowerCase();

  productCards.forEach((card) => {
    let productName = card.dataset.name.toLowerCase();
    card.style.display = productName.includes(searchText) ? "block" : "none";
  });
}

function initApp() {
  wishlist = getFromStorage("wishlist");
  cart = getFromStorage("cart");

  updateCounts();

  wishlist.forEach((item) => {
    let productCard = document.querySelector(
      `.product-card[data-id="${item.id}"]`
    );
    if (productCard) {
      productCard.querySelector(".like-icon").classList.add("liked");
    }
  });

  let swiper = new Swiper(".mySwiper", {
    slidesPerView: 1,
    spaceBetween: 30,
    loop: true,
    autoplay: {
      delay: 5000,
      disableOnInteraction: false,
    },
    pagination: {
      el: ".swiper-pagination",
      clickable: true,
    },
    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev",
    },
  });

  menuToggle.addEventListener("click", () => {
    mobileNav.classList.add("active");
    overlay.classList.add("active");
    document.body.style.overflow = "hidden";
  });

  closeMenu.addEventListener("click", () => {
    mobileNav.classList.remove("active");
    overlay.classList.remove("active");
    document.body.style.overflow = "auto";
  });

  overlay.addEventListener("click", () => {
    mobileNav.classList.remove("active");
    overlay.classList.remove("active");
    document.body.style.overflow = "auto";
  });

  document.addEventListener("click", (e) => {
    if (
      window.innerWidth <= 992 &&
      !e.target.closest(".mobile-nav") &&
      !e.target.closest(".menu-toggle") &&
      mobileNav.classList.contains("active")
    ) {
      mobileNav.classList.remove("active");
      overlay.classList.remove("active");
      document.body.style.overflow = "auto";
    }
  });

  document.addEventListener("click", (e) => {
    if (e.target.closest(".like-icon")) handleLike(e);
    if (e.target.closest(".add-to-cart")) handleAddToCart(e);
  });

  wishlistIcon.addEventListener("click", () => {
    renderWishlistItems();
    toggleModal(wishlistModal, "add");
  });

  cartContainer.addEventListener("click", () => {
    renderCartItems();
    toggleModal(cartModal, "add");
  });

  closeModalBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      let modal = e.target.closest(".modal");
      toggleModal(modal, "remove");
    });
  });

  window.addEventListener("click", (e) => {
    if (e.target.classList.contains("modal")) {
      toggleModal(e.target, "remove");
    }
  });

  cartItemsContainer.addEventListener("click", handleCartControls);
  wishlistItemsContainer.addEventListener("click", handleWishlistRemove);

  clearCartBtn.addEventListener("click", handleClearCart);
  checkoutBtn.addEventListener("click", handleCheckout);

  searchInput.addEventListener("input", handleSearch);
}

document.addEventListener("DOMContentLoaded", initApp);
