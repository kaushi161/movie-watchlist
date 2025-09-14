import { auth, database } from './firebase.js';
import { 
  ref, 
  onValue, 
  push, 
  update, 
  remove,
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/9.6.0/firebase-database.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.6.0/firebase-auth.js";

//  

//DOM element
const moviewform = document.getElementById('moviewform');
const movieIdInput = document.getElementById('movieId');
const titleInput = document.getElementById('title');
const yearInput = document.getElementById('year');
const derectorInput = document.getElementById('derector');
const genreSelect = document.getElementById('genre');
const statusRadios = document.getElementById('status');
const ratingInput = document.getElementById('rating');
const notesInput = document.getElementById('notes');
const saveBtn = document.getElementById('saveBtn');
const filterGenre =document.getElementById('filterGenre');
const canselbtn = document.getElementById('canselbtn');
const searchInput = document.getElementById('searchInput');
const filterStatus = document.getElementById('filterStatus');
const movieList = document.getElementById('movieList');
const totalMovies = document.getElementById('totalMovies');
const watchlistCount = document.getElementById('watchlistCount');
const watchedCount = document.getElementById('watchedCount');

const stars = document.querySelectorAll('.rating-stars i');

let isEditing = false;
let currentMovieId = null;

//Initialize the application
function init() {
    //setup event listeners
    moviewform.addEventListener('submit', handleFormSumbit);
    canselbtn.addEventListener('click', resetForm);
    searchInput.addEventListener('input', filterMovies);
    filterStatus.addEventListener('change', filterMovies);
    filterGenre.addEventListener('change', filterMovies);

    //star functionality
      stars.forEach(star => {
        star.addEventListener('click', handleStarClick);
        star.addEventListener('mouseover', handStarHover);
        star.addEventListener('mouseout', handleStarOut);
    });

    //load movies from firebase
    onAuthStateChanged(auth, (user) =>{
        if(user){
            loadMovies();
        }else{
            '<div class="empty-state">Please sign in to view</div>'
        }
    });
  
}

function loadMovies() {
    const user = auth.currentUser;
    if(!user) return;

    const userID = user.uid;
    const movieRef = ref(database, `users/${userID}/movies`);

   onValue(movieRef, (snapshot) =>{ //database eken data ganna firebase eken
        const movies = [];
        let watchlist = 0;
        let watched = 0;

        snapshot.forEach((chilldsnapshort)=>{
            const movie = {
                id: chilldsnapshort.key,
                ...chilldsnapshort.val()
            };
            movies.push(movie);

            if(movie.status === 'watchlist'){
                watchlist++;
            }else if(movie.status === 'watched'){
                watched++;
            }
        });

        //update status
        totalMovies.textContent = movies.length;
        watchlistCount.textContent = watchlist;
        watchedCount.textContent = watched;

        displayMovies(movies);

    }, (error) => {
        console.error("Error loading movies:", error);
        movieList.innerHTML = '<div class="error">Error loading</div>'
    });
 }

function displayMovies(movies) {
    if(movies.length === 0){ //udin ewana list eke movies thiyenwd blnw
        movieList.innerHTML = `
        <div class="empty-status">
        <i class="fas fa-film"></i>
        <h3>No Movies found</h3>
        <p>Add your first movie to get start!!</p>
        </div>
        `;
        return;
    }

    movieList.innerHTML = '';

    movies.forEach(movie =>{
        const movieCard = document.createElement('div');
        movieCard.className = 'movie-card';
        movieCard.dataset.id = movie.id;

        //create star rating html
        let starHtml = '';
        for(let i = 1; i<=5; i++){
            if(i<movie.rating){
                starHtml += '<i class="fas fa-star"></i>';
            
            }else{
               starHtml += '<i class="fas fa-star"></i>'; 
            }
        }
            movieCard.innerHTML = `
            <div class="movie-poster" style="background-image: url('${movie.posterUrl || '../images/ghjkk.jpg'}')">
            <span class="movie-status ${movie.status}">
            ${movie.status === 'watchlist' ? 'To watch' : 'Watched'}
            </span>
            </div>
            <div class="movie-info">
            <h3 class="movie-title">${movie.title}</h3>
            <div class="movie-meta">
            <span>${movie.year}</span>
            <span>${movie.genre}</span>
    
            </div>
            <div class="movie-rating">
            ${starHtml}
            </div>
            ${movie.notes ? `
                <p class="movie-notes">${movie.notes}</p>
                ` : ``}
                <div class="movie-actions">
                <button class="btn btn-edit" data-id="${movie.id}"><i class="fas fa-edit"></i>Edit</button>
                <button class="btn btn-delete" data-id="${movie.id}"><i class="fas fa-trash"></i>Delete</button>
                </div>
            </div>
            `;
            movieList.appendChild(movieCard);
    
    });

    //add event listener to update and delete button
    document.querySelectorAll('.btn-edit').forEach(btn =>{
        btn.addEventListener('click', handleEditMovie);
    });
     document.querySelectorAll('.btn-delete').forEach(btn =>{
        btn.addEventListener('click', handleDeleteMovie);
    });

 }

async function handleFormSumbit(e) {
    e.preventDefault();

    const title = titleInput.value.trim();
    const year = yearInput.value;
    const derector = derectorInput.value.trim();
    const genre = genreSelect.value;
    const status = document.querySelector('input[name="status"]:checked').value;
    const rating = ratingInput.value;
    const notes = notesInput.value.trim();

    if (!title) {
        alert('Please enter a movie title');
        return;
    }
    const user = auth.currentUser;
    if(!user){
        showAlert('you need to be signed in to save movies', 'error');
        return;
    }
    const userID = user.uid;
   

    const movieData = {
        title,
        year: year || null,
        director: derector || null,
        genre,
        status,
        rating: rating ? parseInt(rating) : 0,
        notes: notes || null,
        createdAt: firebase.database.ServerValue.TIMESTAMP,
        updatedAt: firebase.database.ServerValue.TIMESTAMP
        
    }

try{
     if (isEditing) {
        //update existing movies 
        // ${currentMoviedId} awasaya movie ek witharak ei
     await update(ref(database, `users/${userID}/movies/${currentMovieId}`), movieData);
     showAlert('movie updated success', 'success');
    } else {
        await push(ref(database, `users/${userID}/movies`), movieData);
         showAlert('movie updated success', 'success');
    }
    resetForm
}catch(error){
    showAlert( `error: ${error.message}`, 'error');
}
   
}

async function handleEditMovie(e) { 
    const movieId = e.currentTarget.dataset.id;
    const user = auth.currentUser;
    if(!user) return;

        //fill the form with movie data
      try{
        const snapshot = await get(ref(database, `users/${user.uid}/movies/${movieId}`));
        if (!snapshot.exists()){
            throw new Error('Movie not found')
        }
          movieIdInput.value = movieId;
        titleInput.value = movie.title || '';
        yearInput.value = movie.year || '';
        derectorInput.value = movie.director || '';
        genreSelect.value = movie.genre || 'Action';

        document.querySelector(`input[name="status"][value="${movie.status}"]`).checked = true;

        ratingInput.value = movie.rating || 0;
        updateStarRating(movie.rating || 0);

        notesInput.value = movie.notes || '';

        isEditing = true;
        currentMovieId = movieId;
        saveBtn.textContent = 'update movie'

        //scroll page
        document.querySelector('.form-container').scrollIntoView({behavior: "smooth"});
      }catch(error){
        showAlert(`error loading movies: ${error.message}`, 'error');
      }
}


async function handleDeleteMovie(e) {
    if(!confirm('are you shuwr want to delete?')){
         return;
    }
   const movieId = e.currentTarget.dataset.id;
   const user = auth.currentUser;
   if(!user) return;

   try{
    await remove(ref(database, `users/${user.uid}/movies/${movieId}`));
    showAlert('movie delete success', 'success')
   }catch(error){
        showAlert('Error deletr movie:'+ error.message, 'error');
   }

 }

function filterMovies() {
    const searchTheme = searchInput.value.toLowerCase();
    const stateFilter = filterStatus.value;
    const genrefilter = filterGenre.value;
    const user = auth.currentUser;

    if(!user) return;

    onValue(ref(database, `users/${user.uid}/movies`), (snapshot) =>{
        const movies = [];
        snapshot.forEach(chilldsnapshort => {
            const movie = {
                id: chilldsnapshort.key,
                ...chilldsnapshort.val()
            };

            //apply fiters
            const matchesSearch = movie.title.toLowerCase().includes(searchTheme) ||
            (movie.director && movie.director.toLowerCase().includes(searchTheme));

            const matchsStatus = stateFilter === 'all' || movie.status === stateFilter;
            const matchGenre = !genrefilter || movie.genre === genrefilter;

            if(matchesSearch && matchsStatus && matchGenre){
                movies.push(movie);
            }
        });
        displayMovies(movies);
    })

   
     
 }

function resetForm() {
    moviewform.reset();
    movieIdInput.value = '';
    ratingInput.value = '0';
    isEditing = false;
    currentMovieId = null;
    saveBtn.textContent = 'save Movie';
 }
     //star rating functionality
    function handleStarClick(e){
        const rating = parseInt(e.target.dataset.rating);
        ratingInput.value = rating;
        updateStarRating(rating);
    }

function handStarHover(e){
    const rating = parseInt(e.target.dataset.rating);
    HighlightStars(rating);
}

function handleStarOut(){
    const currentRating = parseInt(ratingInput.value);
    HighlightStars(currentRating);
}

function HighlightStars(count){
    stars.forEach((star, index)  =>{
        if(index < count){
            star.classList.add('active');
        }else{
            star.classList.remove('active');
        }
    });
}

function updateStarRating(rating){
    stars.forEach((star, index)=>{
        if(index < rating){
            star.classList.add('active');
            star.classList.add('far');
            star.classList.add('fas')
        }else{
            star.classList.remove('active');
            star.classList.remove('fas');
            star.classList.add('far')
        }
    })
}

function showAlert(message, type){
   const alertDiv = document.createElement('div');
   alertDiv.className = `alert alert-${type}`;
   alertDiv.textContent = message;
   document.body.appendChild(alertDiv);
   setTimeout(() => alertDiv.remove(), 3000);
}

//Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);