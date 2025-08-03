import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// Environment variable for API base URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

export const usePokemonStore = defineStore('pokemon', () => {
  // State
  const pokemons = ref([])
  const selectedPlayerPokemon = ref(null)
  const selectedComputerPokemon = ref(null)
  const loading = ref(false)
  const error = ref(null)

  // Getters
  const availablePokemons = computed(() => pokemons.value)
  const hasSelectedPokemons = computed(() => 
    selectedPlayerPokemon.value && selectedComputerPokemon.value
  )

  // Actions
  const fetchPokemons = async () => {
    // Don't refetch if we already have data and selections
    if (pokemons.value.length > 0 && (selectedPlayerPokemon.value || selectedComputerPokemon.value)) {
      return
    }

    loading.value = true
    error.value = null
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/pokemons`)
      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to fetch Pokemon data: ${response.status} ${response.statusText} - ${errorText}`)
      }
      const data = await response.json()
      
      if (!Array.isArray(data)) {
        throw new Error('Invalid Pokemon data format received from server')
      }
      
      pokemons.value = data.map(pokemon => ({
        ...pokemon,
        url: pokemon.image || '/images/placeholder.png',
        sel: false,
        randomSel: false,
        class: ''
      }))
    } catch (err) {
      error.value = err.message
      console.error('Error fetching Pokemon data:', err)
      pokemons.value = []
    } finally {
      loading.value = false
    }
  }

const selectPlayerPokemon = (pokemonIndex) => {
  if (pokemonIndex < 0 || pokemonIndex >= pokemons.value.length) {
    console.error('Invalid Pokemon index for player selection:', pokemonIndex)
    return
  }
  
  const pokemon = pokemons.value[pokemonIndex]
  if (!pokemon) {
    console.error('Pokemon not found at index:', pokemonIndex)
    return
  }
  
  if (pokemon.randomSel) {
    console.log('Cannot select Pokemon already chosen by computer')
    return // Cannot select if chosen by computer
  }
  
  // Eğer pokemon zaten seçiliyse, seçimi kaldır
  if (pokemon.sel) {
    pokemon.sel = false
    pokemon.class = ''
    selectedPlayerPokemon.value = null
    return
  }
  
  // Clear other Pokemon selections
  pokemons.value.forEach((p, i) => {
    if (p) {
      p.sel = i === pokemonIndex
      p.class = i === pokemonIndex ? 'selected-pokemon' : (p.randomSel ? 'randomly-selected-pokemon' : '')
    }
  })
  
  selectedPlayerPokemon.value = pokemon
}

const selectComputerPokemon = (pokemonIndex) => {
  if (pokemonIndex < 0 || pokemonIndex >= pokemons.value.length) {
    console.error('Invalid Pokemon index for computer selection:', pokemonIndex)
    return
  }
  
  const pokemon = pokemons.value[pokemonIndex]
  if (!pokemon) {
    console.error('Pokemon not found at index:', pokemonIndex)
    return
  }
  
  if (pokemon.sel) {
    console.log('Cannot select Pokemon already chosen by player')
    return // Cannot select if chosen by player
  }
  
  // Eğer pokemon zaten seçiliyse, seçimi kaldır
  if (pokemon.randomSel) {
    pokemon.randomSel = false
    pokemon.class = ''
    selectedComputerPokemon.value = null
    return
  }
  
  // Clear other Pokemon selections
  pokemons.value.forEach((p, i) => {
    if (p) {
      p.randomSel = i === pokemonIndex
      p.class = i === pokemonIndex ? 'randomly-selected-pokemon' : (p.sel ? 'selected-pokemon' : '')
    }
  })
  
  selectedComputerPokemon.value = pokemon
}

  const selectRandomComputerPokemon = () => {
    const availableForComputer = pokemons.value.filter(p => p && !p.sel)
    if (availableForComputer.length === 0) {
      console.log('No Pokemon available for computer selection')
      return
    }
    
    const randomIndex = Math.floor(Math.random() * availableForComputer.length)
    const randomPokemon = availableForComputer[randomIndex]
    if (!randomPokemon || !randomPokemon.id) {
      console.error('Invalid random Pokemon selected')
      return
    }
    
    const originalIndex = pokemons.value.findIndex(p => p && p.id === randomPokemon.id)
    if (originalIndex === -1) {
      console.error('Could not find original index for random Pokemon')
      return
    }
    
    selectComputerPokemon(originalIndex)
  }

  const clearSelections = () => {
    pokemons.value.forEach(pokemon => {
      if (pokemon) {
        pokemon.sel = false
        pokemon.randomSel = false
        pokemon.class = ''
      }
    })
    selectedPlayerPokemon.value = null
    selectedComputerPokemon.value = null
  }

  const restoreSelections = () => {
    if (selectedPlayerPokemon.value


 && selectedPlayerPokemon.value.id) {
      const playerIndex = pokemons.value.findIndex(p => p && p.id === selectedPlayerPokemon.value.id)
      if (playerIndex !== -1) {
        pokemons.value[playerIndex].sel = true
        pokemons.value[playerIndex].class = 'selected-pokemon'
      }
    }
    if (selectedComputerPokemon.value && selectedComputerPokemon.value.id) {
      const computerIndex = pokemons.value.findIndex(p => p && p.id === selectedComputerPokemon.value.id)
      if (computerIndex !== -1) {
        pokemons.value[computerIndex].randomSel = true
        pokemons.value[computerIndex].class = 'randomly-selected-pokemon'
      }
    }
  }

  const getPokemonTooltip = (pokemon) => {
    if (!pokemon) return 'Unknown Pokemon'
    
    const name = pokemon.name || 'Unknown'
    const type = pokemon.type || 'Unknown'
    const hp = pokemon.hp || 0
    const attackName = pokemon.basicAttack?.name || 'Basic Attack'
    const attackPower = pokemon.basicAttack?.power || 0
    const abilities = pokemon.abilities && Array.isArray(pokemon.abilities) 
      ? pokemon.abilities.map(a => `${a.name || 'Unknown'} (${a.power || 0})`).join(', ')
      : 'None'
    const strongAgainst = pokemon.strongAgainst && Array.isArray(pokemon.strongAgainst)
      ? pokemon.strongAgainst.join(', ') 
      : 'None'
    const weakAgainst = pokemon.weakAgainst && Array.isArray(pokemon.weakAgainst)
      ? pokemon.weakAgainst.join(', ')
      : 'None'

    return `${name}
Type: ${type}
HP: ${hp}
Attack: ${attackName} (${attackPower})
Abilities: ${abilities}
Strong vs: ${strongAgainst}
Weak vs: ${weakAgainst}`
  }

  return {
    // State
    pokemons,
    selectedPlayerPokemon,
    selectedComputerPokemon,
    loading,
    error,
    
    // Getters
    availablePokemons,
    hasSelectedPokemons,
    
    // Actions
    fetchPokemons,
    selectPlayerPokemon,
    selectComputerPokemon,
    selectRandomComputerPokemon,
    clearSelections,
    restoreSelections,
    getPokemonTooltip
  }
})















