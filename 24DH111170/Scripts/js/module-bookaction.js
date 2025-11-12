import ToastMessage, { TYPE_SUCCESS, TYPE_ERROR, TYPE_WARNING, TYPE_INFO } from "./module-toast.js";

function BookActions() {
    let bookItems = document.querySelectorAll('.book__item .book__img');
    const SHOP_STORAGE_KEY = 'ShopBook';

    bookItems.forEach(bookItem => {
        bookItem.addEventListener('click', (e) => {
            let config = JSON.parse(localStorage.getItem(SHOP_STORAGE_KEY)) || {};
            config['srcImage'] = e.target.currentSrc;
            localStorage.setItem(SHOP_STORAGE_KEY, JSON.stringify(config));
        });
    })

    let btnAddItem = document.querySelectorAll('.book__item .book__add');
    btnAddItem.forEach((item) => {
        item.addEventListener('click', async (e) => {
            e.preventDefault();
            e.stopPropagation();

            const bookItem = item.closest('.book__item');
            const bookName = bookItem.querySelector('.book__name').textContent;
            const productLink = bookItem.querySelector('a').href;
            const productId = productLink.split('/').pop();

            if (!productId || isNaN(productId)) {
                console.error('Invalid product ID:', productId);
                ToastMessage(TYPE_ERROR, 'Lỗi', 'Không thể thêm vào giỏ hàng', 4);
                return;
            }

            try {
                const response = await fetch('/Home/AddToCart', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        productId: parseInt(productId),
                        quantity: 1
                    })
                });

                const result = await response.json();

                if (result.success) {
                    ToastMessage(TYPE_SUCCESS, 'Thông báo', `Đã thêm "${bookName}" vào giỏ hàng!`, 4);

                    const cartCount = document.querySelector('.cart-count');
                    if (cartCount) {
                        cartCount.textContent = result.cartCount;
                    }
                } else {
                    ToastMessage(TYPE_ERROR, 'Lỗi', result.message, 4);
                }
            } catch (error) {
                console.error('Error adding to cart:', error);
                ToastMessage(TYPE_ERROR, 'Lỗi', 'Không thể thêm vào giỏ hàng', 4);
            }
        });
    });
}

export default BookActions;