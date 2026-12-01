function formatPokemonName(name) {
    return name.replace(/-/g, ' ').toUpperCase();
}

function getPokemonImage(pokemon) {
    return pokemon.sprites.other['official-artwork'].front_default ||
        pokemon.sprites.front_default ||
        'assets/images/pokemon-placeholder.svg';
}

function createPokemonCard(pokemon) {
    const type = pokemon.types[0].type.name;
    const listItem = document.createElement('li');
    const labels = createPokemonTypeLabels(pokemon.types);
    listItem.className = 'pokemon-card-item';
    listItem.innerHTML = createPokemonCardTemplate(pokemon, type, labels);
    setPokemonCardData(listItem, pokemon);
    return listItem;
}

function setPokemonCardData(listItem, pokemon) {
    const button = listItem.firstElementChild;
    const image = listItem.querySelector('img');
    button.dataset.pokemonId = pokemon.id;
    button.dataset.pokemonName = pokemon.name;
    image.addEventListener('error', () => showImagePlaceholder(image), { once: true });
}

function showImagePlaceholder(image) {
    image.src = 'assets/images/pokemon-placeholder.svg';
}

function renderPokemonCards(pokemonList) {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < pokemonList.length; i++) {
        fragment.appendChild(createPokemonCard(pokemonList[i]));
    }
    dom.pokemonList.appendChild(fragment);
}

function replacePokemonCards(pokemonList) {
    dom.pokemonList.replaceChildren();
    if (pokemonList.length) {
        renderPokemonCards(pokemonList);
    }
}

function showLoadingMessage(message) {
    dom.statusMessage.textContent = message;
    dom.statusMessage.classList.add('is-visible');
}

function clearStatusMessage() {
    dom.statusMessage.textContent = '';
    dom.statusMessage.classList.remove('is-visible');
}

function showNotFoundMessage(visible) {
    dom.notFound.hidden = !visible;
}

function setLoadMoreLoading(loading) {
    dom.loadMoreButton.disabled = loading;
    dom.loadMoreButton.classList.toggle('is-loading', loading);
    dom.loadMoreButton.querySelector('span').textContent =
        loading ? 'Loading...' : 'Load More';
}
