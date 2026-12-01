const statNames = {
    hp: 'HP',
    attack: 'Attack',
    defense: 'Defense', 'special-attack': 'Special Attack',
             'special-defense': 'Special Defense',
    speed: 'Speed'
};

function createPokemonTypeLabels(types) {
    let labels = '';
    for (let i = 0; i < types.length; i++) {
        labels += `<span>${types[i].type.name}</span>`;
    }
    return labels;
}

function createDialogTypeLabels(types) {
    let labels = '';
    for (let i = 0; i < types.length; i++) {
        const name = types[i].type.name;
        labels += `<span class="type-${name}">${name}</span>`;
    }
    return labels;
}

function createPokemonCardTemplate(pokemon, type, typeLabels) {
    return `<button class="pokemon-card type-${type}" data-id="card" type="button" aria-label="View ${pokemon.name} details">
        <span class="card-top"><span>#${String(pokemon.id).padStart(4, '0')}</span></span>
        <img data-id="card-image" src="${getPokemonImage(pokemon)}" alt="${pokemon.name}" loading="lazy">
        <span class="card-bottom"><strong>${formatPokemonName(pokemon.name)}</strong><span class="card-types">${typeLabels}</span></span>
    </button>`;
}

function createStatRowTemplate(name, value, width) {
    return `<div class="stat-row"><span>${name}</span><strong>${value}</strong><div class="stat-track"><i style="width:${width}%"></i></div></div>`;
}

function createEvolutionChainTemplate(evolutions) {
    return evolutions.map(createEvolutionLabel).join('');
}

function createEvolutionLabel(pokemon, index) {
    const separator = index === 0 ? '' : '<b>→</b>';
    const name = pokemon.name.replace(/-/g, ' ');
    return `${separator}<span>${name}</span>`;
}
