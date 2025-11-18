document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
            
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    const savedUserData = localStorage.getItem('userData');
            
    if (!savedUserData) {
        alert('No hay usuarios registrados. Por favor, regístrate primero.');
        window.location.href = 'Registro.html';
        return;
    }
            
    const userData = JSON.parse(savedUserData);

    if (username === userData.username && password === userData.password) {
        localStorage.setItem('isLoggedIn', 'true');
        alert('¡Inicio de sesión exitoso! Bienvenido de nuevo.');
        window.location.href = 'Mapa.html';
    } else {
        alert('Usuario o contraseña incorrectos. Por favor, intenta de nuevo.');
    }
});