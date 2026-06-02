const userArea = document.getElementById("nhom7-user-area");

const userData =
    JSON.parse(localStorage.getItem("nhom7_user"));

if (userData) {

    userArea.innerHTML = `

        <div class="nhom7-user-box">

            <div class="nhom7-user-icon">
                👤
            </div>

            <div class="nhom7-user-info">

                <a href="/nhom7user.html">
                    ${userData.fullName}
                </a>

                <button onclick="nhom7Logout()">
                    Đăng xuất
                </button>

            </div>

        </div>

    `;

} else {

    userArea.innerHTML = `
        <a href="/nhom7login.html">
            Đăng nhập
        </a>
    `;
}

function nhom7Logout() {

    localStorage.removeItem("nhom7_user");
    localStorage.removeItem("nhom7_username");
    localStorage.removeItem("nhom7_role");
    localStorage.removeItem("nhom7-cart");

    window.location.href = "/";
}