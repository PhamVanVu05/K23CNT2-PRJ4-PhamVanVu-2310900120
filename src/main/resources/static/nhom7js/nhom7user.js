const nhom7CurrentUser = JSON.parse(localStorage.getItem("nhom7_user"));

if (!nhom7CurrentUser || !nhom7CurrentUser.id) {
    alert("Bạn cần đăng nhập trước");
    window.location.href = "/nhom7login.html";
}

async function nhom7LoadUserInfo() {
    try {
        const response = await fetch(`${NHOM7_BASE_URL}/users/${nhom7CurrentUser.id}`);
        const user = await response.json();

        document.getElementById("nhom7-sidebar-name").innerText = user.fullName || "-";
        document.getElementById("nhom7-sidebar-email").innerText = user.email || "-";

        document.getElementById("nhom7-fullName").value = user.fullName || "";
        document.getElementById("nhom7-username").value = user.username || "";
        document.getElementById("nhom7-email").value = user.email || "";
        document.getElementById("nhom7-phone").value = user.phone || "";

    } catch (error) {
        console.error(error);
        alert("Không tải được thông tin tài khoản");
    }
}

async function nhom7UpdateUser() {
    const updatedUser = {
        id: nhom7CurrentUser.id,
        username: document.getElementById("nhom7-username").value,
        fullName: document.getElementById("nhom7-fullName").value,
        email: document.getElementById("nhom7-email").value,
        phone: document.getElementById("nhom7-phone").value,
        address: nhom7CurrentUser.address || ""
    };

    try {
        const response = await fetch(`${NHOM7_BASE_URL}/users/${nhom7CurrentUser.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedUser)
        });

        if (!response.ok) {
            alert("Cập nhật thất bại");
            return;
        }

        const user = await response.json();

        localStorage.setItem("nhom7_user", JSON.stringify({
            ...nhom7CurrentUser,
            fullName: user.fullName,
            email: user.email
        }));

        localStorage.setItem("nhom7_username", user.fullName);

        alert("Cập nhật thông tin thành công!");
        window.location.reload();

    } catch (error) {
        console.error(error);
        alert("Lỗi kết nối server");
    }
}

let nhom7AllOrders = [];
let nhom7CurrentOrderStatus = "ALL";

function nhom7ShowOrderHistory(menuItem) {
    document.getElementById("nhom7-account-info-section").style.display = "none";
    document.getElementById("nhom7-order-history-section").style.display = "block";
    document.getElementById("nhom7-address-section").style.display = "none";

    nhom7SetActiveMenu(menuItem);
    nhom7LoadOrderHistory();
}

async function nhom7LoadOrderHistory() {
    try {
        const response = await fetch(`${NHOM7_BASE_URL}/orders/user/${nhom7CurrentUser.id}`);

        if (!response.ok) {
            alert("Không tải được lịch sử đơn hàng");
            return;
        }

        nhom7AllOrders = await response.json();
        nhom7RenderOrders(nhom7AllOrders);

    } catch (error) {
        console.error(error);
        alert("Lỗi kết nối khi tải đơn hàng");
    }
}

function nhom7RenderOrders(orders) {
    const orderList = document.getElementById("nhom7-order-list");

    if (!orders || orders.length === 0) {
        orderList.innerHTML = `
            <div class="nhom7-empty-order">
                <h3>📦</h3>
                <p>Bạn chưa có đơn hàng nào</p>
            </div>
        `;
        return;
    }

    orderList.innerHTML = orders.map(order => `
        <div class="nhom7-order-card">
            <div class="nhom7-order-top">
                <span class="nhom7-order-code">Mã đơn: #${order.id}</span>
                <span class="nhom7-order-status">${nhom7ConvertOrderStatus(order.orderStatus)}</span>
            </div>

            <div class="nhom7-order-info">
                <p><b>Ngày đặt:</b> ${nhom7FormatDate(order.orderDate)}</p>
                <p><b>Địa chỉ nhận hàng:</b> ${order.shippingAddress || "Chưa có"}</p>
                <p><b>Phương thức thanh toán:</b> ${order.paymentMethod || "Chưa có"}</p>
            </div>

            <div class="nhom7-order-total">
                Tổng tiền: ${nhom7FormatMoney(order.totalAmount)}
            </div>
        </div>
    `).join("");
}

function nhom7FilterOrders(status, button) {
    nhom7CurrentOrderStatus = status;

    document.querySelectorAll(".nhom7-order-tabs button").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");

    nhom7ApplyOrderFilter();
}

function nhom7SearchOrders() {
    nhom7ApplyOrderFilter();
}

function nhom7ApplyOrderFilter() {
    const keyword = document.getElementById("nhom7-order-search-input").value.trim().toLowerCase();

    let filteredOrders = nhom7AllOrders;

    if (nhom7CurrentOrderStatus !== "ALL") {
        filteredOrders = filteredOrders.filter(order =>
            order.orderStatus === nhom7CurrentOrderStatus
        );
    }

    if (keyword) {
        filteredOrders = filteredOrders.filter(order =>
            String(order.id).includes(keyword)
        );
    }

    nhom7RenderOrders(filteredOrders);
}

function nhom7ConvertOrderStatus(status) {
    switch (status) {
        case "PENDING":
            return "Chờ xác nhận";
        case "PROCESSING":
            return "Chờ lấy hàng";
        case "SHIPPING":
            return "Đang giao hàng";
        case "DELIVERED":
            return "Đã giao";
        case "COMPLETED":
            return "Đã giao";
        case "RETURNED":
            return "Trả hàng";
        case "CANCELLED":
            return "Đã huỷ";
        default:
            return status || "Không rõ";
    }
}

function nhom7FormatDate(dateString) {
    if (!dateString) return "Chưa có";

    const date = new Date(dateString);

    return date.toLocaleString("vi-VN");
}

function nhom7FormatMoney(amount) {
    if (!amount) return "0đ";

    return Number(amount).toLocaleString("vi-VN") + "đ";
}

function nhom7ShowAccountInfo(menuItem) {
    document.getElementById("nhom7-account-info-section").style.display = "block";
    document.getElementById("nhom7-order-history-section").style.display = "none";
    document.getElementById("nhom7-address-section").style.display = "none";

    nhom7SetActiveMenu(menuItem);
}

function nhom7SetActiveMenu(menuItem) {
    document.querySelectorAll(".nhom7-account-menu").forEach(item => {
        item.classList.remove("active");
    });

    menuItem.classList.add("active");
}

function nhom7ShowAddressSection(menuItem) {
    document.getElementById("nhom7-account-info-section").style.display = "none";
    document.getElementById("nhom7-order-history-section").style.display = "none";
    document.getElementById("nhom7-address-section").style.display = "block";

    nhom7SetActiveMenu(menuItem);
    nhom7LoadSavedAddress();
}

async function nhom7LoadSavedAddress() {
    try {
        const response = await fetch(`${NHOM7_BASE_URL}/users/${nhom7CurrentUser.id}`);
        const user = await response.json();

        document.getElementById("nhom7-saved-address").value = user.address || "";

    } catch (error) {
        console.error(error);
        alert("Không tải được địa chỉ");
    }
}

async function nhom7UpdateAddress() {
    const updatedUser = {
        id: nhom7CurrentUser.id,
        username: document.getElementById("nhom7-username").value,
        fullName: document.getElementById("nhom7-fullName").value,
        email: document.getElementById("nhom7-email").value,
        phone: document.getElementById("nhom7-phone").value,
        address: document.getElementById("nhom7-saved-address").value
    };

    const response = await fetch(`${NHOM7_BASE_URL}/users/${nhom7CurrentUser.id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(updatedUser)
    });

    if (response.ok) {
        alert("Lưu địa chỉ thành công!");
    } else {
        alert("Lưu địa chỉ thất bại");
    }
}
nhom7LoadUserInfo();