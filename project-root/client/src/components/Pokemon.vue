<script>
import { useRouter } from 'vue-router'
import { usePokemonStore } from '../store/pokemon.js'
import { onMounted } from 'vue'

export default {
  name: 'Pokemon',
  setup() {
    const router = useRouter()
    const pokemonStore = usePokemonStore()
    
    onMounted(() => {
      pokemonStore.fetchPokemons()
    })
    
    const goToBattle = () => {
      if (pokemonStore.hasSelectedPokemons) {
        router.push('/battle-screen')
      }
    }
    
    const handleImageError = (event) => {
      event.target.src = '/images/placeholder.png'
    }
    
    return {
      router,
      pokemonStore,
      goToBattle,
      handleImageError
    }
  },
  methods: {
    toggleSelect(index, event) {
      // Left Click - Player selection
      if (event.button === 0) {
        this.pokemonStore.selectPlayerPokemon(index)
      }
      // Right Click - Computer selection 
      else if (event.button === 2) {
        this.pokemonStore.selectComputerPokemon(index)
      }
    },   
    randomSelect() {
      this.pokemonStore.selectRandomComputerPokemon()
    }
  }
}
</script>

<template>
  <div class="app-container">
    <h1 class="app-header">Pokémon Cards</h1>
    <p class="app-paragraph">Click to select a Pokémon</p>
    
    <!-- Loading -->
    <div v-if="pokemonStore.loading" class="loading">
      Loading Pokémon data...
    </div>
    
    <!-- Error -->
    <div v-if="pokemonStore.error" class="error">
      Error: {{ pokemonStore.error }}
      <button class="retry-button" @click="pokemonStore.fetchPokemons()">
        Retry
      </button>
    </div>
    
    <div id="pokemon-grid" v-if="!pokemonStore.loading && !pokemonStore.error">
      <div v-for="(pokemon, index) in pokemonStore.pokemons" :key="pokemon.id" class="pokemon-card">
        <img 
          :src="pokemon.url || pokemon.image || '/images/placeholder.png'" 
          :alt="pokemon.name || 'Unknown Pokemon'"
          :title="pokemonStore.getPokemonTooltip(pokemon)"
          @mousedown="toggleSelect(index, $event)"
          @contextmenu.prevent
          @error="handleImageError"
          :class="{ 
            'selected-pokemon': pokemon.sel,
            'randomly-selected-pokemon': pokemon.randomSel 
          }"        
        >
        <div v-if="pokemon.sel" class="selection-label player-label">YOU</div>
        <div v-if="pokemon.randomSel" class="selection-label computer-label">PC</div>
      </div>
    </div>

    <div class="selection-status" v-if="!pokemonStore.loading && !pokemonStore.error">
      <div class="status-item">
        <span class="status-label">Your Pokémon ► </span>
        <span class="status-value">
          {{ pokemonStore.selectedPlayerPokemon?.name || '...' }}
        </span>
      </div>
      <div class="status-item">
        <span class="status-label">PC Pokémon ► </span>
        <span class="status-value">
          {{ pokemonStore.selectedComputerPokemon?.name || '...' }}
        </span>
      </div>
    </div>
      
    <div class="button-group" v-if="!pokemonStore.loading && !pokemonStore.error">
      <button class="custom-button" @click="randomSelect">
        Choose Random Pokémon
      </button>
      
      <div class="bottom-buttons">
        <button 
          class="custom-button" 
          @click="goToBattle"
          :disabled="!pokemonStore.hasSelectedPokemons"
          :title="!pokemonStore.hasSelectedPokemons ? 'Please select both player and computer Pokemon' : ''"
        >
          To The Battle!
        </button>

        <button 
          class="custom-button history-button" 
          @click="router.push('/battle-history')"
        >
          Battle History
        </button>
      </div>
    </div>

  </div>
</template>

<style scoped>
.app-container {
  width: 100%;
  min-height: 100vh;
  margin: 0px auto;
  text-align: center;
  background: linear-gradient(45deg, #E0E9F5, #B0C4DE, #8FA8C8);
  box-sizing: border-box;
  display: flex; 
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  color: black;
  font-family: Arial, sans-serif;
  font-size: 20px;
  line-height: 1.5;
}

.loading, .error {
  padding: 20px;
  margin: 20px;
  border-radius: 10px;
  font-size: 18px;
  font-weight: bold;
  max-width: 400px;
  text-align: center;
}

.loading {
  background-color: rgba(0, 123, 255, 0.1);
  color: #007bff;
  border: 2px solid #007bff;
}

.error {
  background-color: rgba(220, 53, 69, 0.1);
  color: #dc3545;
  border: 2px solid #dc3545;
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
}

.retry-button {
  background-color: #dc3545;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s ease;
}

.retry-button:hover {
  background-color: #c82333;
}

.app-header {
  color: black;
  font-family: fantasy;
  font-size: 30px;
  font-weight: bold;
  text-align: center;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 20px;
  margin: 20px auto;
  width: 100%;
  max-width: 600px;
  background-color: rgba(255, 255, 255, 0.9);
  border: 4px solid black;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  cursor: pointer;
  text-decoration: none;
}

.app-header:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
}

.app-paragraph {
  color: black;
  font-family: cursive, sans-serif;
  font-size: 20px;
  font-weight: 500;
  text-align: center;
  padding: 0 15px;
  margin: -10px 10px 5px 10px;
  width: 100%;
  max-width: 600px;
  line-height: 1.5;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  cursor: pointer;
}

.app-paragraph:hover {
  transform: translateY(-1px);
}

#pokemon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
  gap: 15px;
  margin-top: 10px;
  width: 100%;
  max-width: 800px;
  padding-bottom: 20px;
  justify-content: center;
}

.pokemon-card {
  width: 80px;
  height: 80px;
  cursor: pointer;
  justify-self: center;
  position: relative;
}

.pokemon-card img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 3px;
  border: 4px solid #000000;
  border-radius: 5px;
  transition: all 0.2s ease;
  background-color: white;
  box-shadow: 
    0 2px 8px rgba(0, 0, 0, 0.1),
    inset 0 0 0 1px rgba(255, 255, 255, 0.3);
}

.pokemon-card img:hover {
  transform: scale(1.05);
}

.selected-pokemon {
  border: 4px solid darkred !important;
  background-color: lightpink !important;
  animation: pulse 1s infinite;
}

.randomly-selected-pokemon {
  border: 4px solid purple !important;
  background-color: paleturquoise !important;
  animation: pulse 1s infinite;
}

.button-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: 100%;
  max-width: 500px;
  margin-top: 10px;
}

.bottom-buttons {
  display: flex;
  justify-content: center;
  gap: 10px;
  width: 100%;
  flex-wrap: wrap;
}

.custom-button {
  background-color: #000000;
  color: white;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  font-family: cursive, sans-serif;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  margin: 0px 0px 3px 0px;
  min-width: 150px;
}

.custom-button:hover:not(:disabled) {
  background-color: #333333;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.custom-button:active {
  transform: translateY(0);
}

.custom-button:disabled {
  background-color: #666666;
  cursor: not-allowed;
  opacity: 0.5;
}

.history-button {
  background-color: #000000;
}

.history-button:hover {
  background-color: #333333;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.selection-label {
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  font-weight: bold;
  padding: 2px 6px;
  border-radius: 10px;
  color: white;
  text-shadow: 1px 1px 1px rgba(0,0,0,0.5);
  z-index: 10;
}

.player-label {
  background-color: #ee5c5c;
}

.computer-label {
  background-color: #4ecdc4;
}

.selection-status {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0px 0px 5px 0px;
  padding: 10px;
  background-color: rgba(255, 255, 255, 0.9);
  border: 4px solid black;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  cursor: pointer;
  width: 100%;
  max-width: 310px;
}

.selection-status:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
}

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 25px;
  padding: 2px 0;
}

.status-label {
  font-weight: bold;
  color: #000;
  font-family: cursive, sans-serif;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

.status-value {
  color: #000;
  font-weight: bold;
  font-style: italic;
  font-family: cursive, sans-serif;
  text-align: right;
  flex-grow: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
}

@media (max-width: 600px) {
  #pokemon-grid {
    grid-template-columns: repeat(4, 1fr);
  }
  
  .pokemon-card {
    width: 70px;
    height: 70px;
  }
  
  .app-header {
    font-size: 24px;
    padding: 15px;
  }
  
  .app-paragraph {
    font-size: 18px;
  }
  
  .bottom-buttons {
    flex-direction: column;
    align-items: center;
  }
  
  .custom-button {
    width: 100%;
    max-width: 250px;
  }
}

@media (min-width: 600px) {
  #pokemon-grid {
    grid-template-columns: repeat(8, 1fr);
  }
}
</style>

