const input = document.getElementById("search");
const autocomplete = document.getElementById("autocomplete");
const repoList = document.getElementById("repo-list");

const addedRepos = new Set();


function debounce(fn, delay) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn.apply(this, args), delay);
  };
}

async function fetchRepos(query) {
  const res = await fetch(`https://api.github.com/search/repositories?q=${query}`);

  if (!res.ok) {
    throw new Error("Ошибка запроса");
  }

  const data = await res.json();
  return data.items.slice(0, 5);
}

function renderAutocomplete(repos) {
  autocomplete.innerHTML = "";

  if (repos.length === 0) {
    const empty = document.createElement("div");
    empty.classList.add("autocomplete-item");
    empty.textContent = "Ничего не найдено";
    autocomplete.appendChild(empty);
    return;
  }

  repos.forEach(repo => {
    const item = document.createElement("div");
    item.classList.add("autocomplete-item");
    item.textContent = repo.name;

    item.addEventListener("click", () => {
      addRepo(repo);
      input.value = "";
      autocomplete.innerHTML = "";
    });

    autocomplete.appendChild(item);
  });
}

function addRepo(repo) {
  if (addedRepos.has(repo.id)) return;

  addedRepos.add(repo.id);

  const el = document.createElement("div");
  el.classList.add("repo");

  const info = document.createElement("div");
  info.innerHTML = `
    Name: ${repo.name}<br>
    Owner: ${repo.owner.login}<br>
    Stars: ${repo.stargazers_count}
  `;

  const deleteBtn = document.createElement("div");
  deleteBtn.classList.add("delete-btn");
  deleteBtn.textContent = "×";

  deleteBtn.addEventListener("click", () => {
    addedRepos.delete(repo.id);
    el.remove();
  });

  el.appendChild(info);
  el.appendChild(deleteBtn);

  repoList.appendChild(el);
}

const handleInput = debounce(async (e) => {
  const value = e.target.value.trim();

  if (!value) {
    autocomplete.innerHTML = "";
    return;
  }

  try {
    const repos = await fetchRepos(value);
    renderAutocomplete(repos);
  } catch (err) {
    autocomplete.innerHTML = "Ошибка загрузки";
  }

}, 400);

input.addEventListener("input", handleInput);

document.addEventListener("click", (e) => {
  if (!e.target.closest(".container")) {
    autocomplete.innerHTML = "";
  }
});