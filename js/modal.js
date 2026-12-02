let dialogPokemonList = [];
let dialogPokemonIndex = 0;
let previouslyFocusedElement = null;
let evolutionRequestNumber = 0;

const statNames = {
    hp: 'HP',
    attack: 'Attack',
    defense: 'Defense', 'special-attack': 'Special Attack',
             'special-defense': 'Special Defense',
    speed: 'Speed'
};

function findPokemonIndex(pokemon, pokemonList) {
    const index = pokemonList.findIndex((item) => item.name === pokemon.name);
    return index === -1 ? 0 : index;
}

function openPokemonDialog(pokemon, pokemonList, cardButton) {
    dialogPokemonList = pokemonList;
    dialogPokemonIndex = findPokemonIndex(pokemon, pokemonList);
    previouslyFocusedElement = cardButton;
    renderPokemonDetails(pokemon);
    if (!dom.pokemonDialog.open) dom.pokemonDialog.showModal();
    document.body.classList.add('dialog-open');
    dom.closeDialogButton.focus();
}

function closePokemonDialog() {
    if (dom.pokemonDialog.open) dom.pokemonDialog.close();
}

function restorePageAfterDialog() {
    document.body.classList.remove('dialog-open');
    if (previouslyFocusedElement) previouslyFocusedElement.focus();
}

function isOutsideDialog(event) {
    const bounds = dom.pokemonDialog.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom;
}

function closeDialogFromBackdrop(event) {
    if (event.target === dom.pokemonDialog && isOutsideDialog(event)) {
        closePokemonDialog();
    }
}

function getKeyboardDirection(key) {
    if (key === 'ArrowLeft') return -1;
    if (key === 'ArrowRight') return 1;
    return 0;
}

function handleDialogKeyboard(event) {
    if (!dom.pokemonDialog.open) return;
    if (event.key === 'Escape') {
        event.preventDefault();
        closePokemonDialog();
        return;
    }
    const direction = getKeyboardDirection(event.key);
    if (!direction) return;
    event.preventDefault();
    moveToPokemon(direction);
}

function moveToPokemon(direction) {
    const nextIndex = dialogPokemonIndex + direction;
    if (nextIndex < 0 || nextIndex >= dialogPokemonList.length) return;
    dialogPokemonIndex = nextIndex;
    renderPokemonDetails(dialogPokemonList[nextIndex]);
}

function renderPokemonDetails(pokemon) {
    updateDialogIdentity(pokemon);
    updateDialogImage(pokemon);
    updateDialogFacts(pokemon);
    renderPokemonTypes(pokemon);
    renderPokemonStats(pokemon);
    resetEvolutionDisplay();
    updateDialogNavigation(pokemon);
    dom.pokemonDialog.dataset.type = pokemon.types[0].type.name;
}

function updateDialogIdentity(pokemon) {
    dom.dialogName.textContent = formatPokemonName(pokemon.name);
    dom.dialogId.textContent = `#${String(pokemon.id).padStart(4, '0')}`;
}

function updateDialogImage(pokemon) {
    dom.dialogImage.onerror = showDialogImagePlaceholder;
    dom.dialogImage.src = getPokemonImage(pokemon);
    dom.dialogImage.alt = `${pokemon.name} official artwork`;
}

function showDialogImagePlaceholder() {
    dom.dialogImage.onerror = null;
    dom.dialogImage.src = 'assets/images/pokemon-placeholder.svg';
}

function updateDialogFacts(pokemon) {
    dom.dialogHeight.textContent = `${pokemon.height / 10} m`;
    dom.dialogWeight.textContent = `${pokemon.weight / 10} kg`;
    dom.dialogAbilities.textContent = getPokemonAbilities(pokemon).join(', ');
}

function getPokemonAbilities(pokemon) {
    return pokemon.abilities.map((entry) =>
        entry.ability.name.replace(/-/g, ' ')
    );
}

function updateDialogNavigation(pokemon) {
    dom.previousPokemonButton.disabled = dialogPokemonIndex === 0;
    dom.nextPokemonButton.disabled =
        dialogPokemonIndex === dialogPokemonList.length - 1;
}

function renderPokemonTypes(pokemon) {
    dom.dialogTypes.innerHTML = createDialogTypeLabels(pokemon.types);
}

function renderPokemonStats(pokemon) {
    dom.dialogStats.innerHTML = pokemon.stats.map(createPokemonStatRow).join('');
}

function createPokemonStatRow(stat) {
    const value = stat.base_stat;
    const width = Math.min(100, value / 1.8);
    return createStatRowTemplate(statNames[stat.stat.name], value, width);
}

function resetEvolutionDisplay() {
    evolutionRequestNumber++;
    dom.evolutionChain.replaceChildren();
    dom.evolutionButton.textContent = 'Show Evolution Chain';
    dom.evolutionButton.disabled = false;
}

function beginEvolutionRequest() {
    evolutionRequestNumber++;
    dom.evolutionButton.disabled = true;
    dom.evolutionChain.textContent = 'Loading...';
    return { number: evolutionRequestNumber, pokemon: dialogPokemonList[dialogPokemonIndex] };
}

function isCurrentEvolutionRequest(request) {
    return request.number === evolutionRequestNumber;
}

async function loadAndRenderEvolutionChain(request) {
    const evolutions = await getEvolutionChain(request.pokemon);
    if (!isCurrentEvolutionRequest(request)) return;
    dom.evolutionChain.innerHTML = createEvolutionChainTemplate(evolutions);
    dom.evolutionButton.textContent = 'Evolution Chain Loaded';
}

function showEvolutionError(request) {
    if (!isCurrentEvolutionRequest(request)) return;
    dom.evolutionChain.textContent = 'Evolution data could not be loaded.';
    dom.evolutionButton.disabled = false;
}

async function showEvolutionChain() {
    const request = beginEvolutionRequest();
    try {
        await loadAndRenderEvolutionChain(request);
    } catch (error) {
        showEvolutionError(request);
    }
}

function handlePokemonNavigation(event) {
    if (event.currentTarget === dom.previousPokemonButton) {
        moveToPokemon(-1);
    } else {
        moveToPokemon(1);
    }
}

function cancelDialog(event) {
    event.preventDefault();
    closePokemonDialog();
}

function initModal() {
    dom.closeDialogButton.addEventListener('click', closePokemonDialog);
    dom.previousPokemonButton.addEventListener('click', handlePokemonNavigation);
    dom.nextPokemonButton.addEventListener('click', handlePokemonNavigation);
    dom.evolutionButton.addEventListener('click', showEvolutionChain);
    dom.pokemonDialog.addEventListener('cancel', cancelDialog);
    dom.pokemonDialog.addEventListener('close', restorePageAfterDialog);
    dom.pokemonDialog.addEventListener('click', closeDialogFromBackdrop);
    document.addEventListener('keydown', handleDialogKeyboard);
}
