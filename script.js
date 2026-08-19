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
let songs = []; // Le tableau commence vide et sera rempli par l'API Deezer
const audioPlayer = new Audio();
let isPlaying = false;
let currentSongIndex = 0;
let currentView = 'recherche'; // 'recherche' ou 'favoris'
let searchTerm = ''; // Mot-clé tapé dans la barre de recherche

// === 3. CHARGEMENT DES MUSIQUES DEEZER (API FETCH) ===
async function chargerMusiquesDeezer(recherche = 'afrobeats') {
    try {
        // Proxy CORS pour éviter le blocage de sécurité du navigateur
        const urlAPI = `https://corsproxy.io/?https://api.deezer.com/search?q=${encodeURIComponent(recherche)}`;
        
        const reponse = await fetch(urlAPI);
        const data = await reponse.json();

        // Si l'API retourne des résultats, on transforme les données pour notre application
        if (data.data && data.data.length > 0) {
            songs = data.data.map(item => ({
                id: item.id,
                title: item.title,
                artist: item.artist.name,
                cover: item.album.cover_medium,
                audio: item.preview, // Extrait audio 30s
                isFavorite: false
            }));

            // Mise à jour de l'affichage et du lecteur avec le 1er morceau
            displaySongs(getFilteredSongs());
            loadSong(songs[0]);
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
    if (!song) return;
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
    // 1. Filtre de base selon l'onglet (Tous les sons ou Favoris)
    let baseList = (currentView === 'favoris') 
        ? songs.filter(song => song.isFavorite) 
        : songs;

    // 2. Filtre supplémentaire si du texte est écrit dans la barre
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

// Action sur le bouton cœur (Favoris)
function toggleFavorite(index) {
    songs[index].isFavorite = !songs[index].isFavorite;
    displaySongs(getFilteredSongs());
}

// === 7. ÉCOUTEURS D'ÉVÉNEMENTS (HEADER, BARRE DE RECHERCHE, CONTRÔLES) ===

// Bouton Play principal
mainPlayBtn.addEventListener('click', togglePlay);

// Navigation Header : Onglet Recherche
if (tabRecherche) {
    tabRecherche.addEventListener('click', () => {
        currentView = 'recherche';
        displaySongs(getFilteredSongs());
    });
}

// Navigation Header : Onglet Favoris
if (tabFavoris) {
    tabFavoris.addEventListener('click', () => {
        currentView = 'favoris';
        displaySongs(getFilteredSongs());
    });
}

// Recherche dynamique dans l'API Deezer
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        searchTerm = e.target.value.toLowerCase();
        
        // Si on est dans l'onglet Recherche, on interroge l'API en direct
        if (currentView === 'recherche' && searchTerm.trim().length > 2) {
            chargerMusiquesDeezer(searchTerm);
        } else {
            displaySongs(getFilteredSongs());
        }
    });
}

// Boutons Précédent / Suivant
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

// Barre de Volume
if (volumeSlider) {
    volumeSlider.addEventListener('input', (e) => {
        audioPlayer.volume = e.target.value / 100;
    });
}

// === 8. LANCEMENT INITIAL ===
// Va chercher les musiques d'ambiance Afrobeats au démarrage de la page
chargerMusiquesDeezer('afrobeats');