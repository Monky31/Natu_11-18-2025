document.getElementById('registroForm').addEventListener('submit', function(e) {
    e.preventDefault();
            
    const username = document.getElementById('username').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const userData = {
        username: username,
        email: email,
        password: password
    };
            
    localStorage.setItem('userData', JSON.stringify(userData));
            
    alert('¡Registro exitoso! Serás redirigido al inicio de sesión.');
    window.location.href = 'Iniciar-Sesion.html';
});