let allEpisodes = [];
let filteredEpisodes = [];

function setup() {
  const rootElem = document.getElementById("root");
  rootElem.innerHTML = "<p>Loading episodes...</p>";

  fetch("https://api.tvmaze.com/shows/82/episodes")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to load episodes");
      }
      return response.json();
    })
    .then((episodes) => {
      allEpisodes = episodes;
      filteredEpisodes = episodes;

      buildUI(rootElem);
      render();
      updateCount();
    })
    .catch((error) => {
      rootElem.innerHTML =
        "<p>❌ Error loading episodes. Please try again later.</p>";
      console.error(error);
    });
}

function buildUI(rootElem) {
  rootElem.innerHTML = "";

  // ===== WRAPPER =====
  const pageWrapper = document.createElement("div");
  pageWrapper.className = "page-wrapper";

  // ===== CONTROLS =====
  const controlsWrapper = document.createElement("div");
  controlsWrapper.className = "controls-wrapper";

  const searchInput = document.createElement("input");
  searchInput.type = "text";
  searchInput.placeholder = "Search episodes...";

  const selector = document.createElement("select");

  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "All episodes";
  selector.appendChild(allOption);

  allEpisodes.forEach((episode) => {
    const option = document.createElement("option");
    option.value = episode.id;
    option.textContent = `${getEpisodeCode(episode)} - ${episode.name}`;
    selector.appendChild(option);
  });

  const countDisplay = document.createElement("p");

  const credit = document.createElement("p");
  credit.innerHTML =
    'Data originally from <a href="https://tvmaze.com/" target="_blank" rel="noopener noreferrer">TVMaze.com</a>';

  const container = document.createElement("div");
  container.id = "episodes-container";

  controlsWrapper.append(searchInput, selector, countDisplay, credit);
  pageWrapper.append(controlsWrapper, container);
  rootElem.appendChild(pageWrapper);

  // ===== EVENTS =====
  searchInput.addEventListener("input", () => {
    render(searchInput.value, selector.value);
  });

  selector.addEventListener("change", () => {
    render(searchInput.value, selector.value);
  });

  // initial render
  render(searchInput.value, selector.value);
}

function render(searchTerm = "", selectedId = "all") {
  const container = document.getElementById("episodes-container");
  container.innerHTML = "";

  searchTerm = searchTerm.toLowerCase();

  filteredEpisodes = allEpisodes.filter((ep) => {
    const summary = ep.summary ? ep.summary.toLowerCase() : "";

    return (
      ep.name.toLowerCase().includes(searchTerm) ||
      summary.includes(searchTerm)
    );
  });

  if (selectedId !== "all") {
    filteredEpisodes = filteredEpisodes.filter(
      (ep) => String(ep.id) === selectedId
    );
  }

  filteredEpisodes.forEach((episode) => {
    const card = document.createElement("article");
    card.className = "episode-card";
    card.id = `episode-${episode.id}`;

    const title = document.createElement("h3");
    title.textContent = `${episode.name} - ${getEpisodeCode(episode)}`;

    const image = document.createElement("img");
    image.src = episode.image?.medium || "";
    image.alt = episode.name;

    const summary = document.createElement("div");
    summary.innerHTML = episode.summary || "No summary available.";

    card.append(title, image, summary);
    container.appendChild(card);
  });

  updateCount();

  // scroll after render
  if (selectedId !== "all") {
    setTimeout(() => {
      const el = document.getElementById(`episode-${selectedId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 0);
  }
}

function updateCount() {
  const countDisplay = document.querySelector(".controls-wrapper p");
  if (countDisplay) {
    countDisplay.textContent = `Displaying ${filteredEpisodes.length}/${allEpisodes.length} episodes`;
  }
}

function getEpisodeCode(episode) {
  const season = String(episode.season).padStart(2, "0");
  const number = String(episode.number).padStart(2, "0");
  return `S${season}E${number}`;
}

window.onload = setup;