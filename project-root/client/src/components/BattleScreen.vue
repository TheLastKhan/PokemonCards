<script>
import { useRouter } from 'vue-router'
import { usePokemonStore } from '../store/pokemon.js'
import { useBattleStore } from '../store/battle.js'
import { onMounted, nextTick } from 'vue'

export default {
  name: 'BattleScreen',
  setup() {
    const router = useRouter()
    const pokemonStore = usePokemonStore()
    const battleStore = useBattleStore()
    
    const goBackToPokemon = () => {
      router.push('/')
    }
    
    const chooseNewPokemon = () => {
      pokemonStore.clearSelections()
      router.push('/')
    }
    
    onMounted(() => {
      if (pokemonStore.selectedPlayerPokemon && pokemonStore.selectedComputerPokemon) {
        battleStore.initializeBattle(
          pokemonStore.selectedPlayerPokemon,
          pokemonStore.selectedComputerPokemon
        )
      } else {
        router.push('/')
      }
    })
    
    return {
      router,
      pokemonStore,
      battleStore,
      goBackToPokemon,
      chooseNewPokemon
    }
  },
  methods: {
    attack() {
      this.battleStore.playerAttack()
    },  
    specialAttack() {
      this.battleStore.playerSpecialAttack()
    },
    defend() {
      this.battleStore.playerDefend()
    },
    reset() {
      this.battleStore.resetBattle()
    },
    scrollBattleLog() {
      nextTick(() => {
        const logElement = this.$refs.battleLog
        if (logElement) {
          logElement.scrollTop = logElement.scrollHeight
        }
      })
    },
    getAttackName() {
      return this.battleStore.playerPokemon?.basicAttack?.name || 'Basic Attack'
    },
    getSpecialAttackName() {
      return this.battleStore.playerPokemon?.abilities?.[0]?.name || 'Special Attack'
    },
    handleImageError(event) {
      event.target.src = '/images/placeholder.png'
    }
  },
  computed: {
    isBattleActive() {
      return this.battleStore.isBattleActive
    },
    canPlayerAttack() {
      return this.battleStore.canPlayerAttack
    },
    canUseSpecialAttack() {
      return this.battleStore.canUseSpecialAttack
    },
    canDefend() {
      return this.battleStore.canDefend
    }
  },
  watch: {
    'battleStore.battleLog': {
      handler() {
        this.scrollBattleLog()
      },
      deep: true
    }
  }
}
</script>

<template>
  <div class="battle-screen">
    <h1 class="battle-header">Pokémon Battle Arena!</h1>
    
    <div class="battle-arena" v-if="battleStore.playerPokemon && battleStore.computerPokemon">
      <!-- Player Pokémon -->
      <div class="pokemon-section player-section">
        <div class="pokemon-sprite">
          <img 
            :src="battleStore.playerPokemon.image" 
            :alt="battleStore.playerPokemon.name"
            class="pokemon-image player-pokemon"
            @error="handleImageError"
          >
          <div class="pokemon-label player-label">YOU</div>
        </div>
        <div class="pokemon-info">
          <h3 class="pokemon-name">{{ battleStore.playerPokemon.name || 'Unknown' }}</h3>
          <p class="pokemon-type">Type: {{ battleStore.playerPokemon.type || 'Unknown' }}</p>
          <div class="hp-bar-container">
            <div class="hp-bar">
              <div 
                class="hp-fill player-hp" 
                :style="{ width: battleStore.playerHpPercentage + '%' }"
              ></div>
            </div>
            <span class="hp-text">{{ battleStore.playerPokemon.hp || 0 }}/{{ battleStore.playerPokemon.maxHp || 0 }} HP</span>
          </div>
        </div>
      </div>
      
      <!-- VS Indicator -->
      <div class="vs-indicator">
        <span class="vs-text">VS</span>
        <div class="turn-indicator">
          <span v-if="!battleStore.winner" class="turn-text">
            {{ battleStore.isPlayerTurn && !battleStore.battleInProgress ? 'Your Turn' : 'Computer Turn' }}
          </span>
          <span v-else class="turn-text">Battle Over</span>
        </div>
      </div>
      
      <!-- Computer Pokemon -->
      <div class="pokemon-section computer-section">
        <div class="pokemon-info">
          <h3 class="pokemon-name">{{ battleStore.computerPokemon.name || 'Unknown' }}</h3>
          <p class="pokemon-type">Type: {{ battleStore.computerPokemon.type || 'Unknown' }}</p>
          <div class="hp-bar-container">
            <div class="hp-bar">
              <div 
                class="hp-fill computer-hp" 
                :style="{ width: battleStore.computerHpPercentage + '%' }"
              ></div>
            </div>
            <span class="hp-text">{{ battleStore.computerPokemon.hp || 0 }}/{{ battleStore.computerPokemon.maxHp || 0 }} HP</span>
          </div>
        </div>
        <div class="pokemon-sprite">
          <img 
            :src="battleStore.computerPokemon.image" 
            :alt="battleStore.computerPokemon.name"
            class="pokemon-image computer-pokemon"
            @error="handleImageError"
          >
          <div class="pokemon-label computer-label">PC</div>
        </div>
      </div>
    </div>
    
    <!-- Battle Log -->
    <div class="battle-log-container">
      <h3 class="log-header">Battle Log</h3>
      <div class="battle-log" ref="battleLog">
        <div v-for="(log, index) in battleStore.battleLog" :key="index" class="log-message">
          {{ log }}
        </div>
        <div v-if="!battleStore.battleLog || battleStore.battleLog.length === 0" class="log-message">
          Waiting for battle to start...
        </div>
      </div>
    </div>
    
    <!-- Battle Controls -->
    <div class="battle-controls" v-if="battleStore.isBattleActive">
      <button 
        class="battle-button attack-button" 
        @click="attack"
        :disabled="!battleStore.canPlayerAttack"
      >
        ⚔️ Attack
        <span class="button-info">{{ getAttackName() }}</span>
      </button>
      
      <button 
        class="battle-button special-button" 
        @click="specialAttack"
        :disabled="!battleStore.canUseSpecialAttack"
      >
        ✨ Special Attack
        <span class="button-info">
          {{ getSpecialAttackName() }}
          <span v-if="battleStore.specialCooldown > 0" class="cooldown">({{ battleStore.specialCooldown }})</span>
        </span>
      </button>
      
      <button 
        class="battle-button defend-button" 
        @click="defend"
        :disabled="!battleStore.canDefend"
      >
        🛡️ Defend
        <span class="button-info">
          Heal HP
          <span v-if="battleStore.defendCooldown > 0" class="cooldown">({{ battleStore.defendCooldown }})</span>
        </span>
      </button>
      
      <button 
        class="battle-button reset-button" 
        @click="reset"
      >
        🔄 Reset Battle
        <span class="button-info">Start Over</span>
      </button>
    </div>
    
    <!-- Navigation -->
    <div class="navigation-controls">
      <button class="nav-button back-button" @click="goBackToPokemon">
        ← Back to Pokémon Selection
      </button>
    </div>
  </div>
</template>

<style scoped>
.battle-screen {
  width: 100%;
  min-height: 100vh;
  margin: 0 auto;
  padding: 20px;
  text-align: center;
  background: linear-gradient(45deg, #B0C4DE, #D4B8D9, #AC9AFF);
  box-sizing: border-box;
  display: flex; 
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  color: black;
  font-family: Arial, sans-serif;
  font-size: 18px;
  line-height: 1.5;
}

.battle-header {
  color: black;
  font-family: fantasy;
  font-size: 32px;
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
}

.battle-header:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
}

.battle-arena {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  max-width: 900px;
  margin: 20px 0;
  padding: 20px;
  background-color: rgba(255, 255, 255, 0.8);
  border: 4px solid black;
  border-radius: 15px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.battle-arena:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
}

.pokemon-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
  flex: 1;
  width: 300px;
}

.computer-section {
  flex-direction: column-reverse;
}

.pokemon-sprite {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.pokemon-image {
  width: 120px;
  height: 120px;
  object-fit: contain;
  border: 4px solid black;
  border-radius: 10px;
  background-color: white;
  padding: 5px;
  margin-bottom: 10px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.pokemon-image:hover {
  transform: scale(1.05);
}

.pokemon-label {
  margin: 10px 0 -5px 0;
  font-size: 12px;
  font-weight: bold;
  padding: 4px 8px;
  border-radius: 10px;
  color: white;
  text-shadow: 1px 1px 1px rgba(0,0,0,0.5);
}

.player-label {
  background-color: #ff6b6b;
}

.computer-label {
  background-color: #4ecdc4;
}

.pokemon-info {
  text-align: center;
  min-width: 200px;
}

.pokemon-name {
  font-size: 22px;
  font-weight: bold;
  margin: -5px 0 0 0;
  color: #333;
  font-family: fantasy;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
}

.pokemon-type {
  font-size: 14px;
  color: #555;
  margin: 0 5px 5px 0;
  font-style: italic;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
  font-family: cursive, sans-serif;
}

.hp-bar-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.hp-bar {
  width: 180px;
  height: 20px;
  background-color: #ddd;
  border: 2px solid #333;
  border-radius: 10px;
  overflow: hidden;
}

.hp-fill {
  height: 100%;
  transition: width 0.5s ease;
}

.player-hp {
  background: linear-gradient(90deg, #4CAF50, #8BC34A);
}

.computer-hp {
  background: linear-gradient(90deg, #FF5722, #FF9800);
}

.hp-text {
  font-size: 12px;
  font-weight: bold;
  color: #333;
}

.vs-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 0 20px;
  flex: 0 0 auto;
}

.vs-text {
  font-size: 36px;
  font-weight: bold;
  color: #333;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  font-family: fantasy;
}

.turn-indicator {
  margin-top: 10px;
  padding: 8px 16px;
  background-color: rgba(255, 255, 255, 0.9);
  border: 4px solid #333;
  border-radius: 20px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  height: 40px;
  width: 140px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.turn-indicator:hover {
  background-color: rgba(255, 255, 255, 1);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
  transform: translateY(-1px);
}

.turn-text {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  white-space: nowrap;
}

.battle-log-container {
  width: 100%;
  max-width: 550px;
  margin: 20px 0;
  background-color: rgba(255, 255, 255, 0.9);
  border: 4px solid black;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.battle-log-container:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
}

.log-header {
  color: black;
  font-family: cursive, sans-serif;
  font-size: 17px;
  font-weight: bold;
  margin: 0;
  padding: 10px;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
  border-bottom: 1px solid #ccc;
}

.battle-log {
  height: 120px;
  overflow-y: auto;
  padding: 0px 0px 0px 10px;
  text-align: left;
  box-sizing: border-box;
  border-radius: 8px;
  scrollbar-width: thin;
  scrollbar-color: #111 #ddd;
}

.battle-log::-webkit-scrollbar {
  width: 8px;
}

.battle-log::-webkit-scrollbar-track {
  background: #ddd;
  border-radius: 4px;
}

.battle-log::-webkit-scrollbar-thumb {
  background: #111;
  border-radius: 4px;
}

.battle-log::-webkit-scrollbar-thumb:hover {
  background: #333;
}

.log-message {
  margin: 5px 0;
  font-size: 12px;
  color: #333;
  font-family: cursive, sans-serif;
}

.battle-controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin: 20px 0;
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

.battle-button:hover:not(:disabled) {
  background-color: #333333;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.battle-button:disabled {
  background-color: #666666;
  cursor: not-allowed;
  opacity: 0.5;
}

.attack-button:hover:not(:disabled) {
  background-color: #d32f2f;
}

.special-button:hover:not(:disabled) {
  background-color: #f57c00;
}

.defend-button:hover:not(:disabled) {
  background: linear-gradient(45deg, #1976d2, #42a5f5);
}

.reset-button:hover:not(:disabled) {
  background-color: #4CAF50;
}

.button-info {
  display: block;
  font-size: 12px;
  font-weight: normal;
  opacity: 0.9;
  margin-top: 2px;
}

.cooldown {
  color: #ffeb3b;
  font-weight: bold;
}

.nav-button {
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
  margin: 10px 0;
}

.nav-button:hover {
  background-color: #333333;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}

@media (max-width: 768px) {
  .battle-arena {
    flex-direction: column;
    gap: 20px;
  }
  
  .vs-indicator {
    order: 2;
    margin: 10px 0;
  }
  
  .computer-section {
    order: 1;
  }
  
  .player-section {
    order: 3;
  }
  
  .pokemon-image {
    width: 100px;
    height: 100px;
  }
  
  .battle-controls {
    flex-direction: column;
    align-items: center;
  }
  
  .battle-button {
    width: 200px;
  }
  
  .battle-header {
    font-size: 24px;
    padding: 15px;
  }
}
</style>




















































