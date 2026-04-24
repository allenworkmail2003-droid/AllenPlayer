let songs = [];
let playlists = JSON.parse(localStorage.getItem("playlists")) || {};

let screen = "home"; // home | songs | playlists
let index = 0;
let audio = new Audio();

let container = document.getElementById("container");

// =====================
// LOAD FILES
// =====================
function loadFiles() {
  let input = document.createElement("input");
  input.type = "file";
  input.multiple = true;
  input.accept = "audio/mp3";

  input.onchange = e => {
    songs = Array.from(e.target.files);
    render();
  };

  input.click();
}

// =====================
// RENDER
// =====================
function render() {
  container.innerHTML = "";

  if (screen === "home") {
    renderHome();
  } else if (screen === "songs") {
    renderSongs();
  } else if (screen === "playlists") {
    renderPlaylists();
  }
}

function renderHome() {
  addCard("Songs", "Browse your music", 0);
  addCard("Playlists", "Your collections", 1);
}

function renderSongs() {
  songs.forEach((s, i) => {
    addCard(s.name, "MP3 File", i);
  });
}

function renderPlaylists() {
  Object.keys(playlists).forEach((p, i) => {
    addCard(p, playlists[p].length + " songs", i);
  });
}

function addCard(title, subtitle, i) {
  let div = document.createElement("div");
  div.className = "card";
  if (i === index) div.classList.add("active");

  div.innerHTML = `
    <div>${title}</div>
    <div class="subtitle">${subtitle}</div>
  `;

  container.appendChild(div);
}

// =====================
// NAVIGATION
// =====================
document.addEventListener("keydown", e => {
  let max = getMaxIndex();

  switch (e.key) {
    case "ArrowDown":
      index = Math.min(index + 1, max);
      render();
      break;

    case "ArrowUp":
      index = Math.max(index - 1, 0);
      render();
      break;

    case "Enter":
      select();
      break;

    case "SoftLeft":
      optionsMenu();
      break;

    case "SoftRight":
      goBack();
      break;
  }
});

function getMaxIndex() {
  if (screen === "home") return 1;
  if (screen === "songs") return songs.length - 1;
  if (screen === "playlists") return Object.keys(playlists).length - 1;
}

// =====================
// SELECT
// =====================
function select() {
  if (screen === "home") {
    if (index === 0) screen = "songs";
    if (index === 1) screen = "playlists";
  }

  else if (screen === "songs") {
    playSong(index);
  }

  else if (screen === "playlists") {
    playPlaylist(index);
  }

  index = 0;
  render();
}

// =====================
// PLAYER
// =====================
function playSong(i) {
  let file = songs[i];
  audio.src = URL.createObjectURL(file);
  audio.play();

  document.getElementById("nowPlayingBar").textContent =
    file.name;
}

// =====================
// PLAYLISTS
// =====================
function playPlaylist(i) {
  let name = Object.keys(playlists)[i];
  let list = playlists[name];

  let matched = songs.filter(s =>
    list.includes(s.name)
  );

  if (!matched.length) {
    alert("Reload songs first");
    return;
  }

  songs = matched;
  screen = "songs";
  index = 0;

  render();
  playSong(0);
}

// =====================
// OPTIONS
// =====================
function optionsMenu() {
  let choice = prompt(
`1. Load Songs
2. New Playlist
3. Add to Playlist`
  );

  if (choice === "1") loadFiles();

  if (choice === "2") {
    let name = prompt("Playlist name?");
    if (!name) return;

    playlists[name] = [];
    savePlaylists();
  }

  if (choice === "3") {
    let name = prompt("Playlist name?");
    if (!playlists[name]) return;

    playlists[name].push(songs[index].name);
    savePlaylists();
  }
}

// =====================
// BACK
// =====================
function goBack() {
  if (screen !== "home") {
    screen = "home";
    index = 0;
    render();
  }
}

// =====================
// STORAGE
// =====================
function savePlaylists() {
  localStorage.setItem("playlists", JSON.stringify(playlists));
}

// =====================
// INIT
// =====================
render();