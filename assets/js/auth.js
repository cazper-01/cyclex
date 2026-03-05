// Authentication
document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    auth.signInWithEmailAndPassword(email, password)
        .then(() => {
            window.location.href = 'pages/dashboard.html';
        })
        .catch((error) => {
            document.getElementById('errorMessage').textContent = error.message;
        });
});