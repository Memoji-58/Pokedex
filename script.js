let displayedPokemon = [];
let loadedPokemon = [];
let nextOffset = 0;
let isLoadingMore = false;
let searchNumber = 0;
let activeSearchText = '';

function isSearchActive(searchText) {
    const value = searchText.trim();
    return value.length >= 3 || /^\d+$/.test(value);
}

async function loadPokemon(offset) {
    const pokemonList = await getPokemonList(offset, 30);
    return Promise.all(pokemonList.results.map((item) => getPokemon(item.name)));
}

function isPokemonLoaded(pokemonName) {
    return loadedPokemon.some((pokemon) => pokemon.name === pokemonName);
}

function addPokemonIfNew(pokemon) {
    if (isPokemonLoaded(pokemon.name)) return;
    loadedPokemon.push(pokemon);
    if (activeSearchText) return;
    displayedPokemon.push(pokemon);
    renderPokemonCards([pokemon]);
}

function addNewPokemon(pokemonList) {
    pokemonList.forEach(addPokemonIfNew);
}

async function loadFirstPokemon() {
    loadedPokemon = await loadPokemon(0);
    displayedPokemon = loadedPokemon.slice();
    nextOffset = 30;
    replacePokemonCards(displayedPokemon);
    clearStatusMessage();
}

async function showFirstPokemon() {
    showLoadingMessage('Loading Pokémon...');
    dom.loadMoreButton.disabled = true;
    try {
        await loadFirstPokemon();
    } catch (error) {
        showLoadingMessage('Pokémon could not be loaded. Please try again.');
    } finally {
        dom.loadMoreButton.disabled = false;
    }
}

async function loadMoreResults() {
    const newPokemon = await loadPokemon(nextOffset);
    addNewPokemon(newPokemon);
    nextOffset += 30;
    if (!activeSearchText) clearStatusMessage();
}

async function loadMorePokemon() {
    if (isLoadingMore || activeSearchText) return;
    isLoadingMore = true;
    setLoadMoreLoading(true);
    showLoadingMessage('Loading more Pokémon...');
    try {
        await loadMoreResults();
    } catch (error) {
        showLoadingMessage('More Pokémon could not be loaded. Your current list is unchanged.');
    } finally {
        isLoadingMore = false;
        setLoadMoreLoading(false);
    }
}

function updateSearchButton() {
    const searchText = dom.searchInput.value;
    dom.searchButton.disabled = !isSearchActive(searchText) && !activeSearchText;
}

async function findMatchingPokemon(searchText) {
    if (/^\d+$/.test(searchText)) return [await getPokemon(searchText)];
    const pokemonNames = await getPokemonNames();
    const matchingNames = pokemonNames.filter((name) => name.includes(searchText));
    return Promise.all(matchingNames.map((name) => getPokemon(name)));
}

function showSearchResults(results) {
    displayedPokemon = results;
    replacePokemonCards(results);
    dom.loadMoreButton.hidden = true;
    showNotFoundMessage(results.length === 0);
    clearStatusMessage();
}

async function displaySearchResults(searchText, currentSearch) {
    const results = await findMatchingPokemon(searchText);
    if (currentSearch !== searchNumber) return;
    showSearchResults(results);
}

function handleSearchError(error, currentSearch) {
    if (currentSearch !== searchNumber) return;
    if (error.status === 404) {
        showSearchResults([]);
        return;
    }
    showLoadingMessage('Search could not be completed. Please try again.');
    dom.loadMoreButton.hidden = Boolean(activeSearchText);
}

async function searchPokemon() {
    const searchText = dom.searchInput.value.trim().toLowerCase();
    if (!isSearchActive(searchText)) {
        resetPokemonSearch();
        return;
    }
    activeSearchText = searchText;
    const currentSearch = ++searchNumber;
    showNotFoundMessage(false);
    showLoadingMessage('Searching Pokémon...');
    try {
        await displaySearchResults(searchText, currentSearch);
    } catch (error) {
        handleSearchError(error, currentSearch);
    }
}

function resetPokemonSearch() {
    if (!activeSearchText) return;
    searchNumber++;
    activeSearchText = '';
    displayedPokemon = loadedPokemon.slice();
    replacePokemonCards(displayedPokemon);
    showNotFoundMessage(false);
    clearStatusMessage();
    dom.loadMoreButton.hidden = false;
    updateSearchButton();
}

function handleSearchInput() {
    updateSearchButton();
}

function handleSearchSubmit(event) {
    event.preventDefault();
    searchPokemon();
}

function findDisplayedPokemon(pokemonName) {
    return displayedPokemon.find((pokemon) => pokemon.name === pokemonName);
}

function openPokemonCard(event) {
    const card = event.target.closest('[data-id="card"]');
    if (!card) return;
    const pokemon = findDisplayedPokemon(card.dataset.pokemonName);
    if (pokemon) openPokemonDialog(pokemon, displayedPokemon, card);
}

function initializeApp() {
    dom.searchInput.addEventListener('input', handleSearchInput);
    dom.searchForm.addEventListener('submit', handleSearchSubmit);
    dom.loadMoreButton.addEventListener('click', loadMorePokemon);
    dom.pokemonList.addEventListener('click', openPokemonCard);
    updateSearchButton();
    showFirstPokemon();
}

document.addEventListener('DOMContentLoaded', initializeApp);
