import './module-header.js';

// Lấy các phần tử cần thiết
const trashProduct = document.querySelectorAll('.product__trash');
const overlayModal = document.querySelector('.overlay');
const overlayNoAction = document.querySelector('.overlay .no__action');
const overlaySureAction = document.querySelector('.overlay .sure__action');
const cartCountEl = document.querySelector('.cart-count');
const productTotalEl = document.querySelector('.product__total');
const totalsEl = document.querySelector('.totals');

// ============================
// Xử lý xóa sản phẩm
// ============================
trashProduct.forEach((item) => {
    item.addEventListener('click', () => {
        overlayModal.classList.add('show');
        overlayModal.currentRow = item.closest('tr'); // Lưu hàng cần xóa
    });
});

overlayNoAction.addEventListener('click', () => {
    overlayModal.classList.remove('show');
});

overlaySureAction.addEventListener('click', () => {
    if (overlayModal.currentRow) {
        overlayModal.currentRow.remove();
        overlayModal.classList.remove('show');
        updateCart(); // Cập nhật tổng tiền và số lượng
    }
});

// ============================
// Cập nhật tổng tiền và số lượng
// ============================
function updateCart() {
    const productRows = document.querySelectorAll('.table__cart tbody tr'); // Lấy mới mỗi lần
    let totalQuantity = 0;
    let totalPrice = 0;

    productRows.forEach(row => {
        const quantityInput = row.querySelector('.product__quantity');
        const quantity = parseInt(quantityInput.value);
        const priceText = row.querySelector('td:nth-child(3)').textContent.trim();
        const price = parseInt(priceText.replace(/\D/g, ''));

        totalQuantity += quantity;
        const rowTotal = price * quantity;
        totalPrice += rowTotal;

        // Cập nhật tổng tiền từng sản phẩm
        row.querySelector('td:nth-child(5)').textContent = `${formatPrice(rowTotal)} ₫`;
    });

    // Cập nhật số lượng và tổng tiền
    cartCountEl.textContent = totalQuantity;
    productTotalEl.textContent = `${formatPrice(totalPrice)} ₫`;
    totalsEl.textContent = `${formatPrice(totalPrice)} ₫`;
}

// Format số
function formatPrice(num) {
    return num.toLocaleString('vi-VN');
}

// Lắng nghe thay đổi số lượng
function attachQuantityListeners() {
    const quantityInputs = document.querySelectorAll('.product__quantity');
    quantityInputs.forEach(input => {
        input.addEventListener('change', () => {
            if (input.value < 1) input.value = 1;
            updateCart();
        });
    });
}

// Khởi tạo
updateCart();
attachQuantityListeners();