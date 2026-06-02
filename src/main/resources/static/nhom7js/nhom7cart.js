// ============================================
//  SKINCARE PERFECT – CART JS
// ============================================

// ── TOAST ──
function nhom7ToastCart(msg, type = "success") {
    const toast = document.getElementById("nhom7-toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.className   = `nhom7-toast show ${type}`;
    setTimeout(() => { toast.className = "nhom7-toast"; }, 2800);
}

// ── FORMAT GIÁ ──
function nhom7Fmt(num) {
    return Number(num).toLocaleString("vi-VN") + "đ";
}

// ── VOUCHER STATE ──
let nhom7DiscountPercent = 0;
let nhom7AppliedVoucher  = "";

let nhom7Vouchers = [];
let nhom7SelectedVoucher = null;

// ── LOAD GIỎ HÀNG ──
function nhom7LoadCart() {
    const cart      = JSON.parse(localStorage.getItem("nhom7-cart")) || [];
    const container = document.getElementById("nhom7-cart-list");
    const countEl   = document.getElementById("nhom7-cart-count");

    // Cập nhật số lượng
    const totalQty = cart.reduce((s, i) => s + i.quantity, 0);
    if (countEl) countEl.textContent = `${totalQty} sản phẩm`;

    // Giỏ trống
    if (!cart.length) {
        container.innerHTML = `
            <div class="nhom7-cart-empty">
                <div class="nhom7-cart-empty-icon">🛒</div>
                <h3>Giỏ hàng đang trống</h3>
                <p>Hãy khám phá các sản phẩm skincare tuyệt vời của chúng tôi!</p>
                <a href="/">Khám phá ngay</a>
            </div>
        `;
        nhom7UpdateSummary(0);
        return;
    }

    // Render items
    container.innerHTML = cart.map((item, index) => {
        const brandName  = item.brand?.name || "Skincare Perfect";
        const itemTotal  = item.price * item.quantity;
        return `
        <div class="nhom7-cart-item" id="nhom7-item-${index}">

            <img class="nhom7-cart-item-img"
                 src="/nhom7images/products/${item.image}"
                 alt="${item.name}"
                 onerror="this.src='https://placehold.co/100x100/f0e8e0/e8547a?text=SP'">

            <div class="nhom7-cart-item-info">
                <span class="nhom7-cart-item-brand">${brandName.toUpperCase()}</span>
                <div class="nhom7-cart-item-name">${item.name}</div>
                <div class="nhom7-cart-item-price">${nhom7Fmt(item.price)}</div>
                <div class="nhom7-cart-item-subtotal">Thành tiền: ${nhom7Fmt(itemTotal)}</div>
            </div>

            <div class="nhom7-cart-item-controls">
                <div class="nhom7-qty-box">
                    <button onclick="nhom7Decrease(${index})">−</button>
                    <span>${item.quantity}</span>
                    <button onclick="nhom7Increase(${index})">+</button>
                </div>
                <button class="nhom7-remove-btn" onclick="nhom7RemoveItem(${index})">
                    ✕ Xóa
                </button>
            </div>

        </div>
        `;
    }).join('');

    // Tính tổng
    const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
    nhom7UpdateSummary(subtotal);
}

// ── CẬP NHẬT SUMMARY ──
function nhom7UpdateSummary(subtotal) {
    const discount  = Math.round(subtotal * nhom7DiscountPercent / 100);
    const total     = subtotal - discount;
    const shipFee   = subtotal >= 99000 ? "Miễn phí" : nhom7Fmt(30000);

    const subtotalEl  = document.getElementById("nhom7-subtotal");
    const shipEl      = document.getElementById("nhom7-ship-fee");
    const totalEl     = document.getElementById("nhom7-total-price");
    const discountRow = document.getElementById("nhom7-discount-row");
    const discountEl  = document.getElementById("nhom7-discount-amount");

    if (subtotalEl) subtotalEl.textContent = nhom7Fmt(subtotal);
    if (shipEl)     { shipEl.textContent = shipFee; shipEl.className = subtotal >= 99000 ? "nhom7-free" : ""; }
    if (totalEl)    totalEl.textContent   = nhom7Fmt(total);

    if (discountRow && discountEl) {
        if (discount > 0) {
            discountRow.style.display = "flex";
            discountEl.textContent = `–${nhom7Fmt(discount)}`;
        } else {
            discountRow.style.display = "none";
        }
    }
}

// ── TĂNG SỐ LƯỢNG ──
function nhom7Increase(index) {
    const cart = JSON.parse(localStorage.getItem("nhom7-cart")) || [];
    cart[index].quantity++;
    localStorage.setItem("nhom7-cart", JSON.stringify(cart));
    nhom7LoadCart();
}

// ── GIẢM SỐ LƯỢNG ──
function nhom7Decrease(index) {
    const cart = JSON.parse(localStorage.getItem("nhom7-cart")) || [];
    if (cart[index].quantity > 1) {
        cart[index].quantity--;
    } else {
        cart.splice(index, 1);
        nhom7ToastCart("Đã xóa sản phẩm khỏi giỏ hàng");
    }
    localStorage.setItem("nhom7-cart", JSON.stringify(cart));
    nhom7LoadCart();
}

// ── XÓA SẢN PHẨM ──
function nhom7RemoveItem(index) {
    const cart = JSON.parse(localStorage.getItem("nhom7-cart")) || [];
    const name = cart[index]?.name || "Sản phẩm";
    cart.splice(index, 1);
    localStorage.setItem("nhom7-cart", JSON.stringify(cart));
    nhom7ToastCart(`Đã xóa "${name}" khỏi giỏ hàng`);
    nhom7LoadCart();
}

function nhom7ApplyVoucher() {
    const input = document.getElementById("nhom7-voucher-input");
    const code = input?.value.trim().toUpperCase();

    if (!code) {
        nhom7ToastCart("Vui lòng nhập hoặc chọn mã giảm giá!", "error");
        return;
    }

    const voucher = nhom7Vouchers.find(v => v.code === code);

    if (!voucher) {
        nhom7DiscountPercent = 0;
        nhom7AppliedVoucher = "";
        nhom7SelectedVoucher = null;
        nhom7ToastCart("Mã giảm giá không hợp lệ hoặc đã hết hạn!", "error");
        nhom7LoadCart();
        return;
    }

    nhom7DiscountPercent = voucher.discountPercent;
    nhom7AppliedVoucher = voucher.code;
    nhom7SelectedVoucher = voucher;

    localStorage.setItem("nhom7_voucher", JSON.stringify(voucher));

    nhom7ToastCart(`✓ Áp dụng mã ${voucher.code} – Giảm ${voucher.discountPercent}%!`);
    nhom7LoadCart();
}

// ── CHECKOUT ──
function nhom7Checkout() {
    const username = localStorage.getItem("nhom7_username");
    if (!username) {
        nhom7ToastCart("Vui lòng đăng nhập để đặt hàng!", "error");
        setTimeout(() => { window.location.href = "nhom7login.html"; }, 1500);
        return;
    }

    const cart = JSON.parse(localStorage.getItem("nhom7-cart")) || [];
    if (!cart.length) {
        nhom7ToastCart("Giỏ hàng đang trống!", "error"); return;
    }

    // Đã đăng nhập và có hàng -> Chuyển thẳng sang trang điền địa chỉ và gọi API
    window.location.href = "nhom7checkout.html";
}

// ── AUTH HEADER ──
function nhom7RenderUserArea() {
    const userArea = document.getElementById("nhom7-user-area");
    if (!userArea) return;
    const username = localStorage.getItem("nhom7_username");
    if (username) {
        const initial = username.charAt(0).toUpperCase();
        userArea.innerHTML = `
            <div class="nhom7-user-box">
                <div class="nhom7-user-icon">${initial}</div>
                <div class="nhom7-user-info">
                    <span>${username}</span>
                    <button onclick="nhom7Logout()">Đăng xuất</button>
                </div>
            </div>
        `;
    } else {
        userArea.innerHTML = `
            <a href="/nhom7login.html"
               style="padding:9px 22px;border:1.5px solid var(--rose);border-radius:30px;
                      color:var(--rose);font-size:13px;font-weight:600;text-decoration:none;">
                Đăng nhập
            </a>
        `;
    }
}

function nhom7Logout() {
    localStorage.removeItem("nhom7_username");
    localStorage.removeItem("nhom7_role");
    localStorage.removeItem("nhom7-cart");
    window.location.href = "/";
}

async function nhom7LoadVouchersForCart() {
    try {
        const response = await fetch("http://localhost:8080/api/vouchers");
        const vouchers = await response.json();

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        nhom7Vouchers = vouchers.filter(voucher => {
            const startDate = new Date(voucher.startDate);
            const endDate = new Date(voucher.endDate);

            return voucher.status === true
                && voucher.quantity > 0
                && startDate <= today
                && endDate >= today;
        });

    } catch (error) {
        console.error(error);
        nhom7Vouchers = [];
    }
}

function nhom7ShowVoucherList() {
    const list = document.getElementById("nhom7-voucher-list");
    if (!list) return;

    if (!nhom7Vouchers.length) {
        list.innerHTML = `
            <div class="nhom7-voucher-empty">
                Hiện chưa có mã giảm giá khả dụng
            </div>
        `;
        list.style.display = "block";
        return;
    }

    list.innerHTML = nhom7Vouchers.map(voucher => `
        <div class="nhom7-voucher-item" onclick="nhom7ChooseVoucher('${voucher.code}')">
            <div class="nhom7-voucher-code">${voucher.code}</div>
            <div class="nhom7-voucher-desc">
                Giảm ${voucher.discountPercent}% • Còn ${voucher.quantity} lượt • HSD: ${nhom7FormatVoucherDate(voucher.endDate)}
            </div>
        </div>
    `).join("");

    list.style.display = "block";
}

function nhom7ChooseVoucher(code) {
    const voucher = nhom7Vouchers.find(v => v.code === code);
    if (!voucher) return;

    nhom7SelectedVoucher = voucher;
    document.getElementById("nhom7-voucher-input").value = voucher.code;
    document.getElementById("nhom7-voucher-list").style.display = "none";
}

function nhom7FormatVoucherDate(dateString) {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("vi-VN");
}

document.addEventListener("click", function (event) {
    const voucherWrap = document.querySelector(".nhom7-voucher-input-wrap");
    const voucherList = document.getElementById("nhom7-voucher-list");

    if (!voucherWrap || !voucherList) return;

    if (!voucherWrap.contains(event.target)) {
        voucherList.style.display = "none";
    }
});
// ── INIT ──
(async () => {
    nhom7RenderUserArea();
    await nhom7LoadVouchersForCart();
    nhom7LoadCart();
})();