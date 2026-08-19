// === 1. SÉLECTEURS HTML ===
const playertitle = document.getElementById('player-title');
const playerimg = document.getElementById('player-img');
const playerartist = document.getElementById('player-artist');
const mainPlayBtn = document.getElementById('main-play-btn');
const songsGrid = document.getElementById('songs-grid');
const tabRecherche = document.querySelector('.recherche');
const tabFavoris = document.querySelector('.favoris');
const searchInput = document.querySelector('.barre_recherche input');
const volumeSlider = document.querySelector('.player-volume input[type="range"]');

// === 2. VARIABLES D'ÉTAT ===
let songs = [];
const audioPlayer = new Audio();
let isPlaying = false;
let currentSongIndex = 0;
let currentView = 'recherche'; // 'recherche' ou 'favoris'
let searchTerm = '';

// === 3. CHARGEMENT DES MUSIQUES DEEZER (API FETCH) ===
async function chargerMusiquesDeezer(recherche = 'afrobeats') {
    try {
        const urlAPI = `https://corsproxy.io/?https://api.deezer.com/search?q=${encodeURIComponent(recherche)}`;
        
        const reponse = await fetch(urlAPI);
        const data = await reponse.json();

        if (data.data && data.data.length > 0) {
            // Filtre pour ne garder que les morceaux avec extrait MP3
            songs = data.data
                .filter(item => item.preview) 
                .map(item => ({
                    id: item.id,
                    title: item.title,
                    artist: item.artist.name,
                    cover: item.album.cover_medium,
                    audio: item.preview,
                    isFavorite: false
                }));

            if (songs.length > 0) {
                displaySongs(getFilteredSongs());
                
                // Charge le premier morceau uniquement si aucun morceau n'est en cours de lecture
                if (!isPlaying && !audioPlayer.src) {
                    loadSong(songs[0]);
                }
            } else {
                songsGrid.innerHTML = '<p style="color: aliceblue; grid-column: 1/-1; text-align: center;">Aucun extrait audio disponible pour cette recherche.</p>';
            }
        } else {
            songsGrid.innerHTML = '<p style="color: aliceblue; grid-column: 1/-1; text-align: center;">Aucun résultat trouvé sur Deezer.</p>';
        }

    } catch (erreur) {
        console.error("Erreur lors de la récupération des données :", erreur);
        songsGrid.innerHTML = '<p style="color: aliceblue; grid-column: 1/-1; text-align: center;">Erreur de connexion au serveur.</p>';
    }
}

// === 4. FONCTIONS DE LECTURE DE MUSIQUE ===
function loadSong(song) {
    if (!song || !song.audio) return;
    playertitle.textContent = song.title;
    playerartist.textContent = song.artist;
    playerimg.src = song.cover;
    audioPlayer.src = song.audio;
}

function togglePlay() {
    if (songs.length === 0) return;

    if (isPlaying) {
        audioPlayer.pause();
        isPlaying = false;
        mainPlayBtn.classList.replace('fa-circle-pause', 'fa-circle-play');
    } else {
        audioPlayer.play();
        isPlaying = true;
        mainPlayBtn.classList.replace('fa-circle-play', 'fa-circle-pause');
    }
}

function playSongFromGrid(index) {
    currentSongIndex = index;
    loadSong(songs[index]);
    audioPlayer.play();
    isPlaying = true;
    mainPlayBtn.classList.replace('fa-circle-play', 'fa-circle-pause');
}

// === 5. ALGORITHME DE FILTRAGE CENTRAL ===
function getFilteredSongs() {
    let baseList = (currentView === 'favoris') 
        ? songs.filter(song => song.isFavorite) 
        : songs;

    if (searchTerm.trim() !== '') {
        baseList = baseList.filter(song => 
            song.title.toLowerCase().includes(searchTerm) || 
            song.artist.toLowerCase().includes(searchTerm)
        );
    }

    return baseList;
}

// === 6. AFFICHAGE DES CARTES ET FAVORIS ===
function displaySongs(songsToDisplay = getFilteredSongs()) {
    songsGrid.innerHTML = '';

    if (songsToDisplay.length === 0) {
        songsGrid.innerHTML = '<p style="color: aliceblue; grid-column: 1/-1; text-align: center; font-size: 18px;">Aucun morceau trouvé.</p>';
        return;
    }

    songsToDisplay.forEach((song) => {
        const originalIndex = songs.indexOf(song);
        const card = document.createElement('div');
        card.classList.add('card');

        const heartClass = song.isFavorite ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
        const heartStyle = song.isFavorite ? 'style="color: #ff4757;"' : '';

        card.innerHTML = `
            <img src="${song.cover}" alt="${song.title}">
            <div class="info-son">
                <div class="titre-son">${song.title}</div>
                <div class="artiste">${song.artist}</div>
                <div class="icone">
                    <i class="fa-solid fa-circle-play btn-play" onclick="playSongFromGrid(${originalIndex})"></i>
                    <i class="${heartClass} btn-favori" ${heartStyle} onclick="toggleFavorite(${originalIndex})"></i>
                </div>
            </div>
        `;

        songsGrid.appendChild(card);
    });
}

function toggleFavorite(index) {
    songs[index].isFavorite = !songs[index].isFavorite;
    displaySongs(getFilteredSongs());
}

// === 7. ÉCOUTEURS D'ÉVÉNEMENTS ===
mainPlayBtn.addEventListener('click', togglePlay);

if (tabRecherche) {
    tabRecherche.addEventListener('click', () => {
        currentView = 'recherche';
        displaySongs(getFilteredSongs());
    });
}

if (tabFavoris) {
    tabFavoris.addEventListener('click', () => {
        currentView = 'favoris';
        displaySongs(getFilteredSongs());
    });
}

if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        searchTerm = e.target.value.toLowerCase();
        
        if (currentView === 'recherche') {
            if (searchTerm.trim().length > 2) {
                chargerMusiquesDeezer(searchTerm);
            } else if (searchTerm.trim().length === 0) {
                chargerMusiquesDeezer('afrobeats');
            } else {
                displaySongs(getFilteredSongs());
            }
        } else {
            displaySongs(getFilteredSongs());
        }
    });
}

const prevBtn = document.querySelectorAll('.player-controls i')[0];
const nextBtn = document.querySelectorAll('.player-controls i')[2];

if (nextBtn) {
    nextBtn.addEventListener('click', () => {
        if (songs.length === 0) return;
        currentSongIndex = (currentSongIndex + 1) % songs.length;
        playSongFromGrid(currentSongIndex);
    });
}

if (prevBtn) {
    prevBtn.addEventListener('click', () => {
        if (songs.length === 0) return;
        currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
        playSongFromGrid(currentSongIndex);
    });
}

if (volumeSlider) {
    volumeSlider.addEventListener('input', (e) => {
        audioPlayer.volume = e.target.value / 100;
    });
}

// === 8. LANCEMENT INITIAL ===
chargerMusiquesDeezer('afrobeats');