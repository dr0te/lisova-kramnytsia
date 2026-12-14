const MAX_QTY = 99;

const cards = Array.from(document.querySelectorAll('.product-card'));
const cartList = document.querySelector('[data-cart-list]');
const cartEmpty = document.querySelector('[data-cart-empty]');
const cartSummary = document.querySelector('[data-cart-summary]');
const cartCount = document.querySelector('[data-cart-count]');
const cartTotal = document.querySelector('[data-cart-total]');
const cartBadge = document.querySelector('[data-cart-badge]');
const toast = document.querySelector('[data-toast]');

const formatPrice = (value) =>
  `${new Intl.NumberFormat('uk-UA').format(value)} ₴`;

function getQuantity(card) {
  return Number(card.querySelector('.counter__value').textContent) || 0;
}

function setQuantity(card, quantity) {
  const next = Math.min(MAX_QTY, Math.max(0, quantity));

  card.querySelector('.counter__value').textContent = next;
  card.classList.toggle('is-active', next > 0);

  renderCart();
}

// Лічильник першої карточки
const firstCard = cards[0];

if (firstCard) {
  const plusButton = firstCard.querySelector('.counter__btn--plus');
  const minusButton = firstCard.querySelector('.counter__btn--minus');
  const valueElement = firstCard.querySelector('.counter__value');

  plusButton.addEventListener('click', () => {
    setQuantity(firstCard, Number(valueElement.textContent) + 1);
  });

  minusButton.addEventListener('click', () => {
    setQuantity(firstCard, Number(valueElement.textContent) - 1);
  });
}

// Лічильники решти карточок через делегування
window.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;

  const button = event.target.closest('.counter__btn');
  if (!button) return;

  const card = button.closest('.product-card');
  if (!card || card === firstCard) return;

  const step = button.classList.contains('counter__btn--plus') ? 1 : -1;
  setQuantity(card, getQuantity(card) + step);
});

// Кошик
function getCartItems() {
  return cards
    .map((card) => ({
      id: card.dataset.id,
      card,
      name: card.dataset.name,
      price: Number(card.dataset.price),
      quantity: getQuantity(card),
    }))
    .filter((item) => item.quantity > 0);
}

function renderCart() {
  const items = getCartItems();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );

  cartCount.textContent = totalItems;
  cartBadge.textContent = totalItems;
  cartBadge.hidden = totalItems === 0;
  cartEmpty.hidden = items.length > 0;
  cartSummary.hidden = items.length === 0;
  cartTotal.textContent = formatPrice(totalPrice);

  cartList.innerHTML = '';

  items.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'cart-item';
    li.dataset.id = item.id;

    li.innerHTML = `
      <div class="cart-item__thumb">${item.name.charAt(0)}</div>
      <div>
        <p class="cart-item__name">${item.name}</p>
        <span class="cart-item__meta">${formatPrice(item.price)} / шт.</span>
        <div class="qty">
          <button type="button" data-cart-action="minus" aria-label="Зменшити кількість">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-cart-action="plus" aria-label="Збільшити кількість">+</button>
        </div>
      </div>
      <div class="cart-item__side">
        <span class="cart-item__total">${formatPrice(item.price * item.quantity)}</span>
        <button class="cart-item__remove" type="button" data-cart-action="remove" aria-label="Видалити товар">×</button>
      </div>
    `;

    cartList.append(li);
  });
}

cartList.addEventListener('click', (event) => {
  const button = event.target.closest('[data-cart-action]');
  if (!button) return;

  const cartItem = button.closest('.cart-item');
  if (!cartItem) return;

  const card = cards.find((item) => item.dataset.id === cartItem.dataset.id);
  if (!card) return;

  const action = button.dataset.cartAction;
  const quantity = getQuantity(card);

  if (action === 'plus') {
    setQuantity(card, quantity + 1);
  } else if (action === 'minus') {
    setQuantity(card, quantity - 1);
  } else if (action === 'remove') {
    setQuantity(card, 0);
    showToast('Товар видалено');
  }
});

document.querySelector('[data-cart-clear]').addEventListener('click', () => {
  cards.forEach((card) => setQuantity(card, 0));
  showToast('Кошик очищено');
});

document.querySelector('[data-checkout]').addEventListener('click', () => {
  if (!getCartItems().length) return;

  cards.forEach((card) => setQuantity(card, 0));
  showToast('Замовлення оформлено');
});

let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2500);
}

renderCart();
