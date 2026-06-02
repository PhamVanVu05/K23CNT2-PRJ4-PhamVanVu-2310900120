let currentTotalAmount = 0;
let checkoutSubtotal = 0;
let checkoutDiscountAmount = 0;
let appliedVoucherId = null;

let paymentStatus = "UNPAID";
let paymentNote = "";

document.addEventListener("DOMContentLoaded", async () => {
    await nhom7LoadUserToCheckout();
    loadCheckoutDetails();
    setupPaymentMethod();
    setupCheckoutForm();
});

function nhom7FormatMoneyCheckout(amount) {
    return Number(amount).toLocaleString("vi-VN") + " VNĐ";
}

async function nhom7LoadUserToCheckout() {
    const userStr = localStorage.getItem("nhom7_user");

    if (!userStr) {
        alert("Vui lòng đăng nhập để tiếp tục thanh toán!");
        window.location.href = "nhom7login.html";
        return;
    }

    const localUser = JSON.parse(userStr);

    try {
        const response = await fetch(`${NHOM7_BASE_URL}/users/${localUser.id}`);
        const user = await response.json();

        document.getElementById("receiver-name").value = user.fullName || "";
        document.getElementById("receiver-email").value = user.email || "";
        document.getElementById("receiver-phone").value = user.phone || "";
        document.getElementById("shipping-address").value = user.address || "";

    } catch (error) {
        console.error(error);

        document.getElementById("receiver-name").value = localUser.fullName || "";
        document.getElementById("receiver-email").value = localUser.email || "";
    }
}

function loadCheckoutDetails() {
    const cartStr = localStorage.getItem("nhom7-cart");
    const cart = cartStr ? JSON.parse(cartStr) : [];

    if (cart.length === 0) {
        alert("Giỏ hàng của bạn đang trống! Đang quay lại trang chủ...");
        window.location.href = "nhom7index.html";
        return;
    }

    checkoutSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const voucherStr = localStorage.getItem("nhom7_voucher");
    const voucher = voucherStr ? JSON.parse(voucherStr) : null;

    checkoutDiscountAmount = 0;
    appliedVoucherId = null;

    if (voucher && voucher.discountPercent) {
        checkoutDiscountAmount = Math.round(checkoutSubtotal * voucher.discountPercent / 100);
        appliedVoucherId = voucher.id;

        document.getElementById("voucher-code").value =
            `${voucher.code} - Giảm ${voucher.discountPercent}%`;

        document.getElementById("apply-voucher-btn").disabled = true;
    }

    currentTotalAmount = checkoutSubtotal - checkoutDiscountAmount;

    document.getElementById("checkout-subtotal").innerText =
        nhom7FormatMoneyCheckout(checkoutSubtotal);

    document.getElementById("checkout-total").innerText =
        nhom7FormatMoneyCheckout(currentTotalAmount);

    const discountRow = document.querySelector(".voucher-discount");
    const discountSpan = document.getElementById("checkout-discount");

    if (checkoutDiscountAmount > 0 && discountRow && discountSpan) {
        discountRow.style.display = "flex";
        discountSpan.innerText = "- " + nhom7FormatMoneyCheckout(checkoutDiscountAmount);
    }

    const checkoutItemsContainer = document.getElementById("checkout-items");
    if (checkoutItemsContainer) {
        checkoutItemsContainer.innerHTML = cart.map(item => `
            <div class="checkout-item">
                <div class="checkout-item-name">${item.name} (x${item.quantity})</div>
                <div class="checkout-item-price">${nhom7FormatMoneyCheckout(item.price * item.quantity)}</div>
            </div>
        `).join("");
    }

    nhom7HandlePaymentChange();
}

function setupPaymentMethod() {
    const paymentMethod = document.getElementById("payment-method");
    if (!paymentMethod) return;

    paymentMethod.addEventListener("change", nhom7HandlePaymentChange);
    nhom7HandlePaymentChange();
}

function nhom7HandlePaymentChange() {
    const method = document.getElementById("payment-method").value;
    const qrBox = document.getElementById("payment-qr-box");
    const qrTitle = document.getElementById("payment-qr-title");
    const qrImage = document.getElementById("payment-qr-image");
    const qrTotal = document.getElementById("qr-total");
    const qrNote = document.getElementById("qr-note");
    const qrBankInfo = document.getElementById("qr-bank-info");
    const paidBtn = document.getElementById("confirm-paid-btn");

    if (!qrBox) return;

    paymentStatus = "UNPAID";
    paymentNote = `SKINCARE_${Date.now()}`;

    if (paidBtn) {
        paidBtn.classList.remove("paid");
        paidBtn.textContent = "Tôi đã thanh toán";
    }

    if (method === "COD") {
        qrBox.style.display = "none";
        return;
    }

    qrBox.style.display = "block";

    if (qrTotal) qrTotal.textContent = nhom7FormatMoneyCheckout(currentTotalAmount);
    if (qrNote) qrNote.textContent = paymentNote;

    if (method === "BANKING") {
        qrTitle.textContent = "Quét mã chuyển khoản ngân hàng";
        qrImage.src = "/nhom7images/qr-banking.png";
        qrBankInfo.innerHTML =
            "<b>Ngân hàng:</b> Vietcombank<br><b>Chủ tài khoản:</b> SKINCARE PERFECT<br><b>Số tài khoản:</b> 0123456789";
    }

    if (method === "MOMO") {
        qrTitle.textContent = "Quét mã thanh toán MoMo";
        qrImage.src = "/nhom7images/qr-momo.png";
        qrBankInfo.innerHTML =
            "<b>Ví MoMo:</b> 0987654321<br><b>Chủ ví:</b> SKINCARE PERFECT";
    }
}

function nhom7ConfirmPaid() {
    const method = document.getElementById("payment-method").value;

    if (method === "COD") {
        paymentStatus = "UNPAID";
        return;
    }

    paymentStatus = "PAID";

    const paidBtn = document.getElementById("confirm-paid-btn");
    paidBtn.classList.add("paid");
    paidBtn.textContent = "✓ Đã xác nhận thanh toán";
}

function setupCheckoutForm() {
    const checkoutForm = document.getElementById("checkout-form");
    if (!checkoutForm) return;

    checkoutForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const userStr = localStorage.getItem("nhom7_user");
        if (!userStr) {
            alert("Vui lòng đăng nhập để tiếp tục thanh toán!");
            window.location.href = "nhom7login.html";
            return;
        }

        const user = JSON.parse(userStr);

        const receiverName = document.getElementById("receiver-name").value.trim();
        const receiverPhone = document.getElementById("receiver-phone").value.trim();
        const shippingAddress = document.getElementById("shipping-address").value.trim();
        const paymentMethod = document.getElementById("payment-method").value;

        if (!receiverName || !receiverPhone || !shippingAddress) {
            alert("Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ nhận hàng!");
            return;
        }

        if ((paymentMethod === "BANKING" || paymentMethod === "MOMO") && paymentStatus !== "PAID") {
            alert("Vui lòng quét mã và bấm 'Tôi đã thanh toán' trước khi đặt hàng!");
            return;
        }

        const cartStr = localStorage.getItem("nhom7-cart");
        const cart = cartStr ? JSON.parse(cartStr) : [];

        const orderDetailsList = cart.map(item => ({
            productId: item.id,
            quantity: item.quantity,
            price: item.price
        }));

        const fullShippingInfo =
            `${receiverName} - ${receiverPhone} - ${shippingAddress}`;

        const orderPayload = {
            userId: user.id,
            totalAmount: currentTotalAmount,
            orderStatus: "PENDING",
            shippingAddress: fullShippingInfo,
            paymentMethod: paymentMethod,
            paymentStatus: paymentStatus,
            paymentNote: paymentNote,
            voucherId: appliedVoucherId,
            orderDetails: orderDetailsList
        };

        try {
            const response = await fetch(`${NHOM7_BASE_URL}/orders/checkout`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(orderPayload)
            });

            if (response.ok) {
                localStorage.removeItem("nhom7-cart");
                localStorage.removeItem("nhom7_voucher");
                showSuccessOverlay();
            } else {
                alert("Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại!");
            }
        } catch (error) {
            console.error("Lỗi đặt hàng:", error);
            alert("Không thể kết nối đến server!");
        }
    });
}

function showSuccessOverlay() {
    const overlay = document.getElementById("success-overlay");

    if (overlay) {
        overlay.classList.remove("hidden");

        setTimeout(() => {
            window.location.href = "nhom7index.html";
        }, 3000);
    } else {
        alert("Đặt hàng thành công!");
        window.location.href = "nhom7index.html";
    }
}