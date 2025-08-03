<script>
import { useRouter } from 'vue-router'
import { useBattleStore } from '../store/battle.js'
import { computed } from 'vue'

export default {
  name: 'BattleResult',
  setup() {
    const router = useRouter()
    const battleStore = useBattleStore()

    const resultText = computed(() => {
      return battleStore.winner === 'player' ? 'You Win!' : 'You Lose!'
    })

    const resultClass = computed(() => {
      return battleStore.winner === 'player' ? 'winner-player' : 'winner-computer'
    })

    const goToSelection = () => {
      battleStore.resetBattle()
      router.push('/')
    }

    const goToHistory = () => {
      router.push('/battle-history')
    }

    const handleImageError = (event) => {
      event.target.src = '/images/placeholder.png'
    }

    return {
      battleStore,
      resultText,
      resultClass,
      goToSelection,
      goToHistory,
      handleImageError
    }
  }
}
</script>

<template>
  <div class="result-container">
    <div class="result-card" :class="resultClass">
      <h1 class="result-header">{{ resultText }}</h1>
      
      <div class="battle-info" v-if="battleStore.playerPokemon && battleStore.computerPokemon">
        <div class="pokemon-info player-pokemon">
          <img 
            :src="battleStore.playerPokemon.image || '/images/placeholder.png'" 
            :alt="battleStore.playerPokemon.name || 'Unknown Pokemon'"
            class="pokemon-image"
            @error="handleImageError"
          >
          <h3>{{ battleStore.playerPokemon.name || 'Unknown' }}</h3>
          <p>Type: {{ battleStore.playerPokemon.type || 'Unknown' }}</p>
          <p>HP: {{ battleStore.playerPokemon.hp || 0 }}/{{ battleStore.playerPokemon.maxHp || 0 }}</p>
        </div>
        
        <div class="vs-section">
          <span class="vs-text">VS</span>
        </div>
        
        <div class="pokemon-info computer-pokemon">
          <img 
            :src="battleStore.computerPokemon.image || '/images/placeholder.png'" 
            :alt="battleStore.computerPokemon.name || 'Unknown Pokemon'"
            class="pokemon-image"
            @error="handleImageError"
          >
          <h3>{{ battleStore.computerPokemon.name || 'Unknown' }}</h3>
          <p>Type: {{ battleStore.computerPokemon.type || 'Unknown' }}</p>
          <p>HP: {{ battleStore.computerPokemon.hp || 0 }}/{{ battleStore.computerPokemon.maxHp || 0 }}</p>
        </div>
      </div>

      <div class="result-actions">
        <button class="battle-button" @click="goToSelection">
          Play Again
        </button>
        <button class="battle-button" @click="goToHistory">
          View Battle History
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.result-container {
  width: 100%;
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(45deg, #B0C4DE, #D4B8D9, #AC9AFF);
  color: black;
  font-family: Arial, sans-serif;
  display: flex;
  justify-content: center;
  align-items: center;
}

.result-card {
  background: rgba(255, 255, 255, 0.9);
  border: 4px solid black;
  border-radius: 15px;
  padding: 30px;
  text-align: center;
  max-width: 600px;
  width: 100%;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.winner-player {
  border-color: #4CAF50;
}

.winner-computer {
  border-color: #FF5722;
}

.result-header {
  font-size: 32px;
  font-weight: bold;
  font-family: fantasy;
  text-transform: uppercase;
  margin-bottom: 20px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.battle-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.pokemon-info {
  text-align: center;
  width: 45%;
}

.pokemon-image {
  width: 100px;
  height: 100px;
  object-fit: contain;
  border: 4px solid black;
  border-radius: 10px;
  background-color: white;
  padding: 5px;
  margin-bottom: 10px;
}

.pokemon-info h3 {
  font-size: 22px;
  font-weight: bold;
  font-family: fantasy;
  color: #333;
  margin: 10px 0 5px 0;
}

.pokemon-info p {
  font-size: 14px;
  color: #555;
  font-family: cursive, sans-serif;
  margin: 2px 0;
}

.vs-section {
  display: flex;
  align-items: center;
}

.vs-text {
  font-size: 36px;
  font-weight: bold;
  color: #333;
  font-family: fantasy;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.result-actions {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

.battle-button {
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
  min-width: 140px;
}

.battle-button:hover {
  background-color: #333333;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

@media (max-width: 768px) {
  .battle-info {
    flex-direction: column;
    gap: 20px;
  }
  
  .pokemon-info {
    width: 100%;
  }
  
  .vs-section {
    order: 2;
  }
  
  .result-header {
    font-size: 28px;
  }
  
  .battle-button {
    width: 100%;
    max-width: 200px;
  }
  
  .result-actions {
    flex-direction: column;
    align-items: center;
  }
}
</style>









