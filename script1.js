const API_KEY = "api_key=fea10f38626300b89ae6db94661f234c";
const BASE_URL = "https://api.themoviedb.org/3";
const API_URL = BASE_URL + "/discover/movie?sort_by=popularity.desc&" + API_KEY;
const IMG_URL = "https://image.tmdb.org/t/p/w500";
const searchURL = BASE_URL + "/search/movie?" + API_KEY;

const genres = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 36, name: "History" },
  { id: 27, name: "Horror" },
  { id: 10402, name: "Music" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Science Fiction" },
  { id: 10770, name: "TV Movie" },
  { id: 53, name: "Thriller" },
  { id: 10752, name: "War" },
  { id: 37, name: "Western" },
];

const main = document.getElementById("main");
const form = document.getElementById("form");
const search = document.getElementById("search");
const tagsEl = document.getElementById("tags");

const prev = document.getElementById("prev");
const next = document.getElementById("next");
const current = document.getElementById("current");

let currentPage = 1;
let nextPage = 2;
let prevPage = 3;
let lastUrl = "";
let totalPages = 100;

let selectedGenre = [];

setGenre();

function setGenre() {
  tagsEl.innerHTML = "";
  genres.forEach((genre) => {
    const tag = document.createElement("div");
    tag.classList.add("tag");
    tag.id = genre.id;
    tag.innerText = genre.name;
    tag.addEventListener("click", () => {
      if (selectedGenre.includes(genre.id)) {
        selectedGenre = selectedGenre.filter((id) => id !== genre.id);
      } else {
        selectedGenre.push(genre.id);
      }
      getMovies(API_URL + "&with_genres=" + encodeURI(selectedGenre.join(",")));
      highlightSelection();
    });
    tagsEl.append(tag);
  });
}

function highlightSelection() {
  const tags = document.querySelectorAll(".tag");
  tags.forEach((tag) => tag.classList.remove("highlight"));
  clearBtn();
  selectedGenre.forEach((id) => {
    document.getElementById(id).classList.add("highlight");
  });
}

function clearBtn() {
  let clearBtn = document.getElementById("clear");
  if (clearBtn) {
    clearBtn.classList.add("highlight");
  } else {
    let clear = document.createElement("div");
    clear.classList.add("tag", "highlight");
    clear.id = "clear";
    clear.innerText = "Clear x";
    clear.addEventListener("click", () => {
      selectedGenre = [];
      setGenre();
      getMovies(API_URL);
    });
    tagsEl.append(clear);
  }
}

getMovies(API_URL);

function getMovies(url) {
  lastUrl = url;
  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      if (data.results.length !== 0) {
        showMovies(data.results);
        currentPage = data.page;
        nextPage = currentPage + 1;
        prevPage = currentPage - 1;
        totalPages = data.total_pages;

        current.innerText = currentPage;
        prev.classList.toggle("disabled", currentPage <= 1);
        next.classList.toggle("disabled", currentPage >= totalPages);

        tagsEl.scrollIntoView({ behavior: "smooth" });
      } else {
        main.innerHTML = `<h1 class="no-results">No Results Found</h1>`;
      }
    });
}

function showMovies(data) {
  main.innerHTML = "";
  data.forEach((movie) => {
    const { title, poster_path, vote_average, overview, id } = movie;
    const movieEl = document.createElement("div");
    movieEl.classList.add("movie");
    movieEl.innerHTML = `
      <img src="${poster_path ? IMG_URL + poster_path : "http://via.placeholder.com/1080x1580"}" alt="${title}">
      <div class="movie-info">
        <h3>${title}</h3>
        <span class="${getColor(vote_average)}">${vote_average}</span>
      </div>
      <div class="overview">
        <h3>Overview</h3>
        ${overview}
        <br/>
        <button class="know-more" id="${id}">Know More</button>
      </div>
    `;
    main.appendChild(movieEl);
    document.getElementById(id).addEventListener("click", () => openNav(movie));
  });
}

const overlayContent = document.getElementById("overlay-content");

function openNav(movie) {
  const id = movie.id;
  fetch(BASE_URL + "/movie/" + id + "/videos?" + API_KEY)
    .then((res) => res.json())
    .then((videoData) => {
      document.getElementById("myNav").style.width = "100%";
      if (videoData.results.length > 0) {
        const embed = videoData.results
          .filter((video) => video.site === "YouTube")
          .map((video, idx) => `
            <iframe width="560" height="315" src="https://www.youtube.com/embed/${video.key}" title="${video.name}" class="embed ${idx === 0 ? "show" : "hide"}" frameborder="0" allowfullscreen></iframe>
          `);

        const dots = videoData.results
          .map((_, idx) => `<span class="dot ${idx === 0 ? "active" : ""}">${idx + 1}</span>`);

        overlayContent.innerHTML = `
          <h1 class="no-results">${movie.original_title}</h1><br/>
          ${embed.join("")}<br/>
          <div class="dots">${dots.join("")}</div>
        `;
        activeSlide = 0;
        showVideos();
      } else {
        overlayContent.innerHTML = `<h1 class="no-results">No Results Found</h1>`;
      }
    });
}

function closeNav() {
  document.getElementById("myNav").style.width = "0%";
}

let activeSlide = 0;
let totalVideos = 0;

function showVideos() {
  const embedClasses = document.querySelectorAll(".embed");
  const dots = document.querySelectorAll(".dot");
  totalVideos = embedClasses.length;

  embedClasses.forEach((embed, idx) => {
    embed.classList.toggle("show", activeSlide === idx);
    embed.classList.toggle("hide", activeSlide !== idx);
  });

  dots.forEach((dot, idx) => {
    dot.classList.toggle("active", activeSlide === idx);
  });
}

document.getElementById("left-arrow").addEventListener("click", () => {
  activeSlide = (activeSlide > 0) ? activeSlide - 1 : totalVideos - 1;
  showVideos();
});

document.getElementById("right-arrow").addEventListener("click", () => {
  activeSlide = (activeSlide < totalVideos - 1) ? activeSlide + 1 : 0;
  showVideos();
});

function getColor(vote) {
  if (vote >= 8) return "green";
  else if (vote >= 5) return "orange";
  return "red";
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const searchTerm = search.value;
  selectedGenre = [];
  setGenre();
  if (searchTerm) {
    getMovies(searchURL + "&query=" + searchTerm);
  } else {
    getMovies(API_URL);
  }
});

prev.addEventListener("click", () => {
  if (prevPage > 0) pageCall(prevPage);
});

next.addEventListener("click", () => {
  if (nextPage <= totalPages) pageCall(nextPage);
});

function pageCall(page) {
  let urlSplit = lastUrl.split("?");
  let queryParams = urlSplit[1].split("&");
  let pageParamIndex = queryParams.findIndex(param => param.startsWith("page="));

  if (pageParamIndex === -1) {
    queryParams.push("page=" + page);
  } else {
    queryParams[pageParamIndex] = "page=" + page;
  }

  const newUrl = urlSplit[0] + "?" + queryParams.join("&");
  getMovies(newUrl);
}