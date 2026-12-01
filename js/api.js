const apiBaseUrl = 'https://pokeapi.co/api/v2';
let pokemonCache = [];
let pokemonListCache = [];
let evolutionCache = [];
let pokemonNameList = null;
let pokemonNameRequest = null;

async function getJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        const error = new Error('Pokémon data could not be loaded.');
        error.status = response.status;
        throw error;
    }
    return response.json();
}

function findCachedPokemonList(cacheKey) {
    const entry = pokemonListCache.find((item) => item.key === cacheKey);
    return entry ? entry.data : null;
}

async function getPokemonList(offset, limit) {
    const cacheKey = offset + '-' + limit;
    const cachedList = findCachedPokemonList(cacheKey);
    if (cachedList) return cachedList;
    const url = apiBaseUrl + '/pokemon?offset=' + offset + '&limit=' + limit;
    const data = await getJson(url);
    pokemonListCache.push({ key: cacheKey, data: data });
    return data;
}

async function getPokemonNames() {
    if (pokemonNameList) return pokemonNameList;
    if (!pokemonNameRequest) pokemonNameRequest = loadAllPokemonNames();
    try {
        pokemonNameList = await pokemonNameRequest;
        return pokemonNameList;
    } catch (error) {
        pokemonNameRequest = null;
        throw error;
    }
}

async function loadAllPokemonNames() {
    const pokemonList = await getPokemonList(0, 2000);
    return pokemonList.results.map((pokemon) => pokemon.name);
}

function normalizePokemonIdentifier(value) {
    const identifier = String(value).trim().toLowerCase();
    return !isNaN(identifier) && identifier !== ''
        ? String(Number(identifier))
        : identifier;
}

function findCachedPokemon(identifier) {
    return pokemonCache.find((entry) =>
        entry.name === identifier || String(entry.id) === identifier
    );
}

function createPokemonCacheEntry(identifier) {
    const url = apiBaseUrl + '/pokemon/' + encodeURIComponent(identifier);
    const entry = { name: identifier, id: '', data: getJson(url) };
    pokemonCache.push(entry);
    return entry;
}

function updatePokemonCacheEntry(entry, pokemon) {
    entry.name = pokemon.name;
    entry.id = pokemon.id;
    entry.data = pokemon;
}

function removePokemonCacheEntry(entry) {
    const index = pokemonCache.indexOf(entry);
    if (index !== -1) pokemonCache.splice(index, 1);
}

async function getPokemon(value) {
    const identifier = normalizePokemonIdentifier(value);
    const cachedPokemon = findCachedPokemon(identifier);
    if (cachedPokemon) return cachedPokemon.data;
    const entry = createPokemonCacheEntry(identifier);
    try {
        const pokemon = await entry.data;
        updatePokemonCacheEntry(entry, pokemon);
        return pokemon;
    } catch (error) {
        removePokemonCacheEntry(entry);
        throw error;
    }
}

function findCachedEvolution(pokemonId) {
    const entry = evolutionCache.find((item) => item.id === pokemonId);
    return entry ? entry.pokemon : null;
}

async function getEvolutionChain(pokemon) {
    const cachedEvolutions = findCachedEvolution(pokemon.id);
    if (cachedEvolutions) return cachedEvolutions;
    const names = await loadEvolutionNames(pokemon);
    const evolutions = await loadEvolutions(names);
    evolutionCache.push({ id: pokemon.id, pokemon: evolutions });
    return evolutions;
}

async function loadEvolutionNames(pokemon) {
    const species = await getJson(pokemon.species.url);
    const chainData = await getJson(species.evolution_chain.url);
    return collectEvolutionNames(chainData.chain);
}

function collectEvolutionNames(rootPokemon) {
    const names = [];
    const queue = [rootPokemon];
    for (let index = 0; index < queue.length; index++) {
        const current = queue[index];
        names.push(current.species.name);
        queue.push(...current.evolves_to);
    }
    return names;
}

function loadEvolutions(names) {
    return Promise.all(names.map((name) => getPokemon(name)));
}
