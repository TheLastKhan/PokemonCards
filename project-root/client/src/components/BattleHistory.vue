<script>
import { useRouter } from 'vue-router'
import { useBattleStore } from '../store/battle.js'
import { onMounted, ref, nextTick, watch, computed } from 'vue'

export default {
  name: 'BattleHistory',
  setup() {
    const router = useRouter()
    const battleStore = useBattleStore()
    const showDeleteModal = ref(false)
    const deleteType = ref(null)
    const deleteBattleId = ref(null)

    // Store refs for each battle's details-content element
    const battleDetailRefs = ref({})

    // Computed property for modal message
    const deleteModalMessage = computed(() => {
      if (deleteType.value === 'all') {
        return 'Are you sure you want to delete all battle history?'
      } else {
        return 'Are you sure you want to delete this battle?'
      }
    })

    onMounted(() => {
      battleStore.fetchBattleHistory()
    })

    // Scroll to bottom of details-content for a specific battle
    const scrollBattleDetails = (battleId) => {
      nextTick(() => {
        const detailsElement = battleDetailRefs.value[battleId]
        if (detailsElement) {
          detailsElement.scrollTop = detailsElement.scrollHeight
        }
      })
    }

    const goBack = () => {
      router.push('/')
    }

    const formatDate = (dateString) => {
      if (!dateString) return 'Unknown Date'
      try {
        const date = new Date(dateString)
        return date.toLocaleString('en-US', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        })
      } catch (error) {
        return 'Invalid Date'
      }
    }

    const getWinnerClass = (winner) => {
      return winner === 'player' ? 'winner-player' : 'winner-computer'
    }

    const getWinnerText = (winner) => {
      return winner === 'player' ? 'You Win!' : 'You Lose!'
    }

    const openDeleteModal = (type, battleId = null) => {
      deleteType.value = type
      deleteBattleId.value = battleId
      showDeleteModal.value = true
      console.log('Delete modal opened:', { type, battleId }) // Debug için
    }

    const confirmDelete = () => {
      if (deleteType.value === 'all') {
        battleStore.clearBattleHistory()
      } else if (deleteType.value === 'single' && deleteBattleId.value) {
        battleStore.deleteBattle(deleteBattleId.value)
      }
      showDeleteModal.value = false
      deleteType.value = null
      deleteBattleId.value = null
    }

    const cancelDelete = () => {
      showDeleteModal.value = false
      deleteType.value = null
      deleteBattleId.value = null
    }

    // Watch for changes in battleHistory to scroll details when updated
    watch(
      () => battleStore.battleHistory,
      () => {
        // Scroll all open details-content sections
        Object.keys(battleDetailRefs.value).forEach(battleId => {
          scrollBattleDetails(battleId)
        })
      },
      { deep: true }
    )

    return {
      router,
      battleStore,
      goBack,
      formatDate,
      getWinnerClass,
      getWinnerText,
      showDeleteModal,
      openDeleteModal,
      confirmDelete,
      cancelDelete,
      battleDetailRefs,
      scrollBattleDetails,
      deleteModalMessage
    }
  }
}
</script>

<template>
  <div class="battle-history-container">
    <h1 class="history-header">Battle History</h1>

    <div class="history-stats" v-if="battleStore.battleHistory && battleStore.battleHistory.length > 0">
      <div class="stat-card">
        <h3>Total Battles</h3>
        <p class="stat-number">{{ battleStore.battleHistory.length }}</p>
      </div>
      <div class="stat-card">
        <h3>Your Wins</h3>
        <p class="stat-number player-wins">
          {{ battleStore.battleHistory.filter(b => b && b.winner === 'player').length }}
        </p>
      </div>
      <div class="stat-card">
        <h3>Computer Wins</h3>
        <p class="stat-number computer-wins">
          {{ battleStore.battleHistory.filter(b => b && b.winner === 'computer').length }}
        </p>
      </div>
    </div>

    <div class="history-content">
      <div v-if="!battleStore.battleHistory || battleStore.battleHistory.length === 0" class="no-battles">
        <div class="no-battles-icon">⚔️</div>
        <h2>No battles yet!</h2>
        <p>Start your first battle to see the history here.</p>
        <button class="custom-button" @click="goBack">
          Start Battle
        </button>
      </div>

      <div v-else class="battles-list">
        <transition-group name="fade" tag="div">
          <div 
            v-for="battle in battleStore.battleHistory" 
            :key="battle.id" 
            class="battle-card"
            :class="getWinnerClass(battle.winner)"
          >
            <div class="battle-header">
              <div class="battle-id">Battle #{{ battle.id || 'Unknown' }}</div>
              <div class="battle-date">{{ formatDate(battle.timestamp) }}</div>
              <button 
                class="delete-single-button" 
                @click="openDeleteModal('single', battle.id)"
                title="Delete this battle"
              >
                🗑️
              </button>
            </div>
            
            <div class="battle-matchup">
              <div class="pokemon-info player-pokemon">
                <img 
                  class="pokemon-image" 
                  :src="battle.playerPokemon?.image || '/images/placeholder.png'" 
                  :alt="battle.playerPokemon?.name || 'Unknown Pokemon'"
                  @error="$event.target.src = '/images/placeholder.png'"
                >
                <div class="pokemon-name">{{ battle.playerPokemon?.name || 'Unknown' }}</div>
                <div class="pokemon-type">Type: {{ battle.playerPokemon?.type || 'Unknown' }}</div>
                <div class="pokemon-hp">HP: {{ battle.playerPokemon?.hp || 0 }}</div>
              </div>
              
              <div class="vs-section">
                <span class="vs-text">VS</span>
              </div>
              
              <div class="pokemon-info computer-pokemon">
                <img 
                  class="pokemon-image" 
                  :src="battle.computerPokemon?.image || '/images/placeholder.png'" 
                  :alt="battle.computerPokemon?.name || 'Unknown Pokemon'"
                  @error="$event.target.src = '/images/placeholder.png'"
                >
                <div class="pokemon-name">{{ battle.computerPokemon?.name || 'Unknown' }}</div>
                <div class="pokemon-type">Type: {{ battle.computerPokemon?.type || 'Unknown' }}</div>
                <div class="pokemon-hp">HP: {{ battle.computerPokemon?.hp || 0 }}</div>
              </div>
            </div>
            
            <div class="battle-result">
              <div class="winner-badge" :class="getWinnerClass(battle.winner)">
                <span class="winner-icon">
                  {{ battle.winner === 'player' ? '🏆' : '🤖' }}
                </span>
                <span class="winner-text">{{ getWinnerText(battle.winner) }}</span>
              </div>
            </div>
            
            <div class="battle-details" v-if="battle.battleDetails && Array.isArray(battle.battleDetails) && battle.battleDetails.length > 0">
              <details 
                class="details-toggle" 
                @toggle="scrollBattleDetails(battle.id)"
              >
                <summary>Battle Details ({{ battle.battleDetails.length }} actions)</summary>
                <div 
                  class="details-content" 
                  :ref="el => battleDetailRefs[battle.id] = el"
                >
                  <div 
                    v-for="(detail, index) in battle.battleDetails" 
                    :key="index" 
                    class="detail-item"
                  >
                    {{ detail?.action || 'Unknown action' }}
                  </div>
                </div>
              </details>
            </div>
          </div>
        </transition-group>
      </div>
    </div>

    <dialog class="delete-modal" v-if="showDeleteModal" open>
      <div class="modal-content">
        <h3>Confirm Deletion</h3>
        <p>{{ deleteModalMessage }}</p>
        <div class="modal-buttons">
          <button class="custom-button modal-confirm" @click="confirmDelete">
            Yes, Delete
          </button>
          <button class="custom-button modal-cancel" @click="cancelDelete">
            Cancel
          </button>
        </div>
      </div>
    </dialog>

    <transition name="fade">
      <div v-if="battleStore.notification" class="notification">
        {{ battleStore.notification }}
      </div>
    </transition>

    <div class="button-group">
      <button class="custom-button back-button" @click="goBack">
        ← Back to Pokemon Selection
      </button>
      
      <button 
        v-if="battleStore.battleHistory && battleStore.battleHistory.length > 0"
        class="custom-button delete-button" 
        @click="openDeleteModal('all')"
      >
        🗑️ Delete All History
      </button>
    </div>
  </div>
</template>

<style scoped>
.battle-history-container {
  width: 100%;
  min-height: 100vh;
  max-height: 100vh;
  margin: 0 auto;
  padding: 20px;
  text-align: center;
  background: linear-gradient(45deg, #B0C4DE, #D4B8D9, #AC9AFF);
  background-attachment: fixed;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  color: black;
  font-family: Arial, sans-serif;
  font-size: 18px;
  line-height: 1.5;
  overflow-x: hidden;
  overflow-y: auto;
  position: relative;
}

.history-header {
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

.history-header:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
}

.notification {
  padding: 10px 20px;
  margin: 10px 0;
  background-color: rgba(76, 175, 80, 0.9);
  color: white;
  border-radius: 8px;
  border: 2px solid #4caf50;
  font-weight: bold;
  font-family: cursive, sans-serif;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.history-controls {
  margin: 20px 0;
}

.button-group {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  width: 100%;
  max-width: 600px;
  margin: 30px auto 20px auto;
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
  min-width: 140px;
  height: 48px;
  align-items: center;
  justify-content: center;
}

.custom-button:hover {
  background-color: #333333;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.delete-button:hover {
  background-color: #d32f2f;
}

.history-stats {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin: 20px 0;
  flex-wrap: wrap;
}

.stat-card {
  background-color: rgba(255, 255, 255, 0.9);
  border: 4px solid black;
  border-radius: 10px;
  padding: 20px;
  text-align: center;
  min-width: 120px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
}

.stat-card h3 {
  margin: 0 0 10px 0;
  font-size: 14px;
  font-family: cursive, sans-serif;
  color: #333;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  margin: 0;
  font-family: fantasy;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
}

.player-wins {
  color: #4CAF50;
}

.computer-wins {
  color: #FF5722;
}

.history-content {
  width: 100%;
  max-width: 900px;
  margin: 20px 0px 0px 0px;
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow-y: auto;
}

.no-battles {
  background-color: rgba(255, 255, 255, 0.9);
  border: 4px solid black;
  border-radius: 15px;
  padding: 40px 20px;
  text-align: center;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.no-battles:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
}

.no-battles-icon {
  font-size: 48px;
  margin-bottom: 20px;
}

.no-battles h2 {
  color: #333;
  font-family: fantasy;
  margin: 10px 0;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
}

.no-battles p {
  color: #555;
  font-family: cursive, sans-serif;
  margin: 10px 0 20px 0;
}

.battles-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-bottom: 20px;
}

.battle-card {
  background-color: rgba(255, 255, 255, 0.9);
  border: 4px solid black;
  border-radius: 15px;
  padding: 20px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.battle-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
}

.winner-player {
  border-left: 8px solid #4CAF50;
}

.winner-computer {
  border-left: 8px solid #FF5722;
}

.battle-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 2px solid #eee;
}

.battle-id {
  font-family: fantasy;
  font-size: 18px;
  font-weight: bold;
  color: #333;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
}

.battle-date {
  font-family: cursive, sans-serif;
  font-size: 12px;
  color: #666;
}

.delete-single-button {
  background: none;
  border: none;
  font-size: 16px;
  cursor: pointer;
  padding: 5px;
  border-radius: 5px;
  transition: all 0.3s ease;
}

.delete-single-button:hover {
  background-color: rgba(211, 47, 47, 0.1);
  transform: scale(1.1);
}

.battle-matchup {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 20px 0;
  gap: 20px;
}

.pokemon-image {
  width: 120px;
  height: 120px;
  object-fit: contain;
  border: 4px solid black;
  border-radius: 10px;
  background-color: white;
  margin-bottom: 10px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  transition: transform 0.3s ease;
  padding: 10px;
}

.pokemon-image:hover {
  transform: scale(1.05);
}

.pokemon-info {
  flex: 1;
  text-align: center;
  padding: 15px;
  background-color: rgba(255, 255, 255, 0.5);
  border: 2px solid #ddd;
  border-radius: 10px;
}

.player-pokemon {
  border-color: #ff6b6b;
}

.computer-pokemon {
  border-color: #4ecdc4;
}

.pokemon-name {
  font-size: 18px;
  font-weight: bold;
  margin: 0 0 5px 0;
  color: #333;
  font-family: fantasy;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
}

.pokemon-type {
  font-size: 12px;
  color: #555;
  margin: 0 0 5px 0;
  font-style: italic;
  font-family: cursive, sans-serif;
}

.pokemon-hp {
  font-size: 12px;
  font-weight: bold;
  color: #333;
  font-family: cursive, sans-serif;
}

.vs-section {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
}

.vs-text {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  font-family: fantasy;
  padding: 10px 15px;
  background-color: rgba(255, 255, 255, 0.7);
}

.battle-result {
  display: flex;
  justify-content: center;
  margin: 20px 0;
}

.winner-badge {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  border-radius: 25px;
  font-weight: bold;
  font-family: fantasy;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.winner-badge.winner-player {
  background: linear-gradient(45deg, #4CAF50, #8BC34A);
  color: white;
}

.winner-badge.winner-computer {
  background: linear-gradient(45deg, #FF5722, #FF9800);
  color: white;
}

.winner-icon {
  font-size: 20px;
}

.winner-text {
  font-size: 16px;
}

.battle-details {
  margin-top: 15px;
}

.details-toggle {
  cursor: pointer;
  padding: 10px;
  background-color: rgba(255, 255, 255, 0.5);
  border: 2px solid #ddd;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.details-toggle:hover {
  background-color: rgba(255, 255, 255, 0.7);
}

.details-toggle summary {
  font-family: cursive, sans-serif;
  font-weight: bold;
  color: #333;
  list-style: none;
  user-select: none;
}

.details-toggle summary::-webkit-details-marker {
  display: none;
}

.details-toggle summary::before {
  content: "▶ ";
  transition: transform 0.3s ease;
}

.details-toggle[open] summary::before {
  transform: rotate(90deg);
  content: "▼ ";
}

.details-content {
  height: 120px;
  overflow-y: auto;
  padding: 0px 0px 0px 10px;
  text-align: left;
  box-sizing: border-box;
  border-radius: 8px;
  scrollbar-width: thin;
  scrollbar-color: #111 #ddd;
}

.details-content::-webkit-scrollbar {
  width: 8px;
}

.details-content::-webkit-scrollbar-track {
  background: #ddd;
  border-radius: 4px;
}

.details-content::-webkit-scrollbar-thumb {
  background: #111;
  border-radius: 4px;
}

.details-content::-webkit-scrollbar-thumb:hover {
  background: #333;
}

.detail-item {
  margin: 5px 0;
  font-size: 12px;
  color: #333;
  font-family: cursive, sans-serif;
}

.delete-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  border: none;
  padding: 0;
}

.modal-content {
  background-color: white;
  padding: 30px;
  border-radius: 15px;
  border: 4px solid black;
  text-align: center;
  max-width: 400px;
  width: 90%;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.3);
}

.modal-content h3 {
  margin: 0 0 15px 0;
  color: #333;
  font-family: fantasy;
}

.modal-content p {
  margin: 0 0 20px 0;
  color: #555;
  font-family: cursive, sans-serif;
}

.modal-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.modal-confirm {
  background-color: #d32f2f !important;
}

.modal-confirm:hover {
  background-color: #b71c1c !important;
}

.modal-cancel {
  background-color: #666666 !important;
}

.modal-cancel:hover {
  background-color: #444444 !important;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .battle-matchup {
    flex-direction: column;
    gap: 15px;
  }
  
  .pokemon-info {
    width: 100%;
  }
  
  .vs-section {
    order: 2;
  }
  
  .history-header {
    font-size: 24px;
    padding: 15px;
  }
  
  .pokemon-image {
    width: 100px;
    height: 100px;
  }
  
  .button-group {
    flex-direction: column;
    gap: 10px;
  }
  
  .custom-button {
    width: 100%;
    max-width: 300px;
  }
}
</style>












