/* ============================================================
   ПРОТОТИП МАГАЗИНУ
   Лічильники товарів + кошик: додавання, зміна кількості,
   видалення позицій і повне очищення.
   ============================================================ */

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

/* ---------- Робота з кількістю ---------- */

function getQuantity(card) {
  return Number(card.querySelector('.counter__value').textContent) || 0;
}

function setQuantity(card, quantity) {
  const next = Math.min(MAX_QTY, Math.max(0, quantity));

  card.querySelector('.counter__value').textContent = next;
  card.classList.toggle('is-active', next > 0);

  renderCart();
}

/* ============================================================
   ЗАВДАННЯ 1. Лічильник першої карточки товару
   ============================================================ */

const firstCard = cards[0];

if (firstCard) {
  // 1. Відстежуємо кнопки «+», «−» та сам лічильник
  const plusButton = firstCard.querySelector('.counter__btn--plus');
  const minusButton = firstCard.querySelector('.counter__btn--minus');
  const valueElement = firstCard.querySelector('.counter__value');

  // 2. Вішаємо обробники події click
  plusButton.addEventListener('click', () => {
    const next = Number(valueElement.textContent) + 1;
    setQuantity(firstCard, next);
  });

  minusButton.addEventListener('click', () => {
    const next = Number(valueElement.textContent) - 1;
    setQuantity(firstCard, next);
  });

  // 3. Готово: перша карточка рахує самостійно
}

/* ============================================================
   ЗАВДАННЯ 2. Лічильники всіх карточок (делегування подій)
   ============================================================ */

// 1. Відстежуємо будь-який клік на сторінці
window.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;

  // Перевіряємо, чи клік був саме по кнопці «+» або «−»
  const button = event.target.closest('.counter__btn');
  if (!button) return;

  // Знаходимо батьківський клас — карточку товару
  const card = button.closest('.product-card');
  if (!card) return;

  // Першу карточку вже обробляє окремий код вище —
  // пропускаємо, щоб не порахувати клік двічі
  if (card === firstCard) return;

  const step = button.classList.contains('counter__btn--plus') ? 1 : -1;
  setQuantity(card, getQuantity(card) + step);
});

/* ============================================================
   КОШИК
   ============================================================ */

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

let previousTotalItems = 0;

function renderCart() {
  const items = getCartItems();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );

  // Лічильники та підписи
  cartCount.textContent = totalItems;
  cartBadge.textContent = totalItems;
  cartBadge.hidden = totalItems === 0;
  cartEmpty.hidden = items.length > 0;
  cartSummary.hidden = items.length === 0;
  cartTotal.textContent = formatPrice(totalPrice);

  // Анімація бейджа в шапці
  if (totalItems > previousTotalItems) {
    cartBadge.classList.remove('is-bump');
    void cartBadge.offsetWidth;
    cartBadge.classList.add('is-bump');
  }
  previousTotalItems = totalItems;

  // Список товарів
  cartList.innerHTML = '';

  items.forEach((item) => {
    const media = item.card.querySelector('.product-card__media');
    const mediaClass = Array.from(media.classList).find((name) =>
      name.startsWith('media--')
    );

    const li = document.createElement('li');
    li.className = 'cart-item';
    li.dataset.id = item.id;

    li.innerHTML = `
      <div class="cart-item__thumb ${mediaClass || ''}">${media.textContent.trim()}</div>
      <div class="cart-item__info">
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

/* Керування кошиком: «+», «−», видалення позиції */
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
    showToast(`Видалено з кошика: ${card.dataset.name}`);
  }
});

/* Очищення кошика */
document.querySelector('[data-cart-clear]').addEventListener('click', () => {
  cards.forEach((card) => setQuantity(card, 0));
  showToast('Кошик очищено');
});

/* Оформлення замовлення */
document.querySelector('[data-checkout]').addEventListener('click', () => {
  const items = getCartItems();
  const total = items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );

  if (!items.length) return;

  showToast(`Замовлення на ${formatPrice(total)} прийнято. Дякуємо!`);
  cards.forEach((card) => setQuantity(card, 0));
});

/* ---------- Повідомлення ---------- */

let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 3000);
}

/* ---------- Старт ---------- */

renderCart();
