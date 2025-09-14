import{
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signInWithPopup,
    sendEmailVerification,
    GoogleAuthProvider,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/9.6.0/firebase-auth.js";
import {auth} from './firebase.js';

//DOM elments
const loginform = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const googleLoginBtn = document.getElementById('googlelogin');
const logoutBtn = document.getElementById('logoutBtn');
const authError = document.getElementById('authError');

//login with email/password
if(loginform){
    //async = ek parakat ekkenei ynne 
    loginform.addEventListener('submit', async (e) => {
        e.preventDefault();   //refesh wen ek nawtanna
        const email = loginform['loginEmail'].value;
        const password = loginform['loginpassword'].value;

        try {
            await signInWithEmailAndPassword(auth, email, password);
            window.location.href = 'dashboard.html';
            
        } catch (error) {
            showError(error.message);
        }

    })
}

//register new user
if(registerForm){
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = registerForm['registerEmail'].value;
        const password = registerForm['registerPassword'].value;
        const confirmpassword = registerForm['registerConfirmPassword'].value;

        if(password !== confirmpassword){
            showAuthError('please do not match !!');
            return;
        }

        try {
            // await  async ekat pawichchi krnne 
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            await sendEmailVerification(userCredential.user);
            alert('verification email  sent ! please check your inbox ');
            window.location.href = 'dashboard.html';
        } catch (error) {
            showAuthError(error.message);
        }
    });
}

//google sign-in
if(googleLoginBtn){
    googleLoginBtn.addEventListener('click', async () => {
        const provider = new GoogleAuthProvider();

        try {
            await signInWithPopup(auth, provider);
                window.location.href = 'dashboard.html';
            
        } catch (error) {
            showAuthError(error.message);
        }
    });
}

//logout
if(logoutBtn){
    logoutBtn.addEventListener('click', async () => {
        try {
            await signOut(auth);
            window.location.href = 'index.html';
        } catch (error) {
            showAuthError(error.message);
            console.error("logout error: ",error);
        }
    });
}

//auth state observer
onAuthStateChanged(auth, (user) =>{
    if(user){
        if(window.location.pathname.includes('index.html')){
            window.location.href = 'dashboard.html';
        }
    }else{
        if(window.location.pathname.includes('dashboard.html')){
            window.location.href = 'index.html';
        }
    }
});

//show authentication error
function showAuthError(message){
    authError.textContent = message;
    authError.style.display = 'block';
    setTimeout(()=>{
        authError.style.display = 'none';
    },5000)
}