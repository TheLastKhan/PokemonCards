import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

// Environment variable for API base URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

export const useBattleStore = defineStore('battle', () => {
  const router = useRouter()
  const playerPokemon = ref(null)
  const computerPokemon = ref(null)
  const battleLog = ref([])
  const isPlayerTurn = ref(true)
  const battleInProgress = ref(false)
  const winner = ref(null)
  const specialCooldown = ref(0)
  const defendCooldown = ref(0)
  const battleHistory = ref([])
  const currentBattleDetails = ref([])
  const notification = ref(null)

  const playerHpPercentage = computed(() => {
    if (!playerPokemon.value || !playerPokemon.value.maxHp) return 0
    return (playerPokemon.value.hp / playerPokemon.value.maxHp) * 100
  })

  const computerHpPercentage = computed(() => {
    if (!computerPokemon.value || !computerPokemon.value.maxHp) return 0
    return (computerPokemon.value.hp / computerPokemon.value.maxHp) * 100
  })

  const isBattleActive = computed(() => {
    return playerPokemon.value && computerPokemon.value && !winner.value
  })

  const canPlayerAttack = computed(() => {
    return isPlayerTurn.value && !battleInProgress.value && !winner.value
  })

  const canUseSpecialAttack = computed(() => {
    return canPlayerAttack.value && specialCooldown.value === 0
  })

  const canDefend = computed(() => {
    return canPlayerAttack.value && defendCooldown.value === 0
  })

  const initializeBattle = (playerPok, computerPok) => {
    if (!playerPok || !computerPok) {
      console.error('Invalid Pokemon data provided to initializeBattle')
      return
    }

    playerPokemon.value = {
      ...playerPok,
      hp: playerPok.maxHp || playerPok.hp || 100,
      maxHp: playerPok.maxHp || playerPok.hp || 100
    }
    
    computerPokemon.value = {
      ...computerPok,
      hp: computerPok.maxHp || computerPok.hp || 100,
      maxHp: computerPok.maxHp || computerPok.hp || 100
    }
    
    battleLog.value = []
    currentBattleDetails.value = []
    isPlayerTurn.value = true
    battleInProgress.value = false
    winner.value = null
    specialCooldown.value = 0
    defendCooldown.value = 0
    
    addToBattleLog('Battle started!')
  }

  const getTypeEffectiveness = (attackerType, defenderType, attackerStrongAgainst, attackerWeakAgainst) => {
    if (!attackerType || !defenderType) return 1.0
    
    if (attackerStrongAgainst && Array.isArray(attackerStrongAgainst) && attackerStrongAgainst.includes(defenderType)) {
      return 2.0
    }
    if (attackerWeakAgainst && Array.isArray(attackerWeakAgainst) && attackerWeakAgainst.includes(defenderType)) {
      return 0.5
    }
    return 1.0
  }

  const calculateDamage = (baseDamage, attackerPokemon, defenderPokemon) => {
    if (!attackerPokemon || !defenderPokemon || !baseDamage) {
      return { damage: 0, effectiveness: 1.0 }
    }

    const effectiveness = getTypeEffectiveness(
      attackerPokemon.type,
      defenderPokemon.type,
      attackerPokemon.strongAgainst,
      attackerPokemon.weakAgainst
    )
    
    const randomFactor = Math.random() * 1 + 0.5
    const finalDamage = Math.floor(baseDamage * effectiveness * randomFactor)
    
    return {
      damage: Math.max(1, finalDamage), // Minimum 1 damage
      effectiveness: effectiveness
    }
  }

  const getEffectivenessMessage = (effectiveness) => {
    if (effectiveness >= 1.5) {
      return "It's very effective!"
    } else if (effectiveness >= 1) {
      return "It's effective!"        
    } else if (effectiveness >= 0.5) {
      return "It's not very effective..."
    }
    return ""
  }

  const addToBattleLog = (message) => {
    if (!message) return
    
    battleLog.value.push(message)
    currentBattleDetails.value.push({
      action: message,
      timestamp: new Date().toISOString()
    })
  }

  const playerAttack = () => {
    if (!canPlayerAttack.value || !playerPokemon.value || !computerPokemon.value) return
    
    battleInProgress.value = true
    const baseDamage = playerPokemon.value.basicAttack?.power || 10
    const result = calculateDamage(baseDamage, playerPokemon.value, computerPokemon.value)
    
    computerPokemon.value.hp = Math.max(0, computerPokemon.value.hp - result.damage)
    
    let message = `${playerPokemon.value.name} used ${playerPokemon.value.basicAttack?.name || 'Basic Attack'} and dealt ${result.damage} damage!`
    const effectivenessMsg = getEffectivenessMessage(result.effectiveness)
    if (effectivenessMsg) {
      message += ` ${effectivenessMsg}`
    }
    
    addToBattleLog(message)
    
    if (computerPokemon.value.hp <= 0) {
      winner.value = 'player'
      addToBattleLog(`${computerPokemon.value.name} fainted! You Win!`)
      battleInProgress.value = false
      saveBattleResult()
      return
    }
    
    isPlayerTurn.value = false
    
    setTimeout(() => {
      computerAttack()
    }, 1500)
  }

  const playerSpecialAttack = () => {
    if (!canUseSpecialAttack.value || !playerPokemon.value || !computerPokemon.value) return
    
    battleInProgress.value = true
    const ability = playerPokemon.value.abilities?.[0]
    const baseDamage = ability?.power || 20
    const result = calculateDamage(baseDamage, playerPokemon.value, computerPokemon.value)
    
    computerPokemon.value.hp = Math.max(0, computerPokemon.value.hp - result.damage)
    specialCooldown.value = ability?.cooldown || 3
    
    let message = `${playerPokemon.value.name} used ${ability?.name || 'Special Attack'} and dealt ${result.damage} damage!`
    const effectivenessMsg = getEffectivenessMessage(result.effectiveness)
    if (effectivenessMsg) {
      message += ` ${effectivenessMsg}`
    }
    
    addToBattleLog(message)
    
    if (computerPokemon.value.hp <= 0) {
      winner.value = 'player'
      addToBattleLog(`${computerPokemon.value.name} fainted! You Win!`)
      battleInProgress.value = false
      saveBattleResult()
      return
    }
    
    isPlayerTurn.value = false
    
    setTimeout(() => {
      computerAttack()
    }, 1500)
  }

  const playerDefend = () => {
    if (!canDefend.value || !playerPokemon.value) return
    
    battleInProgress.value = true
    const heal = Math.floor(Math.random() * 10) + 10
    playerPokemon.value.hp = Math.min(playerPokemon.value.maxHp, playerPokemon.value.hp + heal)
    defendCooldown.value = 2
    
    addToBattleLog(`${playerPokemon.value.name} defended and healed ${heal} HP!`)
    
    isPlayerTurn.value = false
    
    setTimeout(() => {
      computerAttack()
    }, 1500)
  }

  const computerAttack = () => {
    if (winner.value || !computerPokemon.value || !playerPokemon.value) return
    
    const useSpecial = Math.random() < 0.3 && computerPokemon.value.abilities?.[0]
    let baseDamage, attackName
    
    if (useSpecial) {
      const ability = computerPokemon.value.abilities[0]
      baseDamage = ability?.power || 20
      attackName = ability?.name || 'Special Attack'
    } else {
      baseDamage = computerPokemon.value.basicAttack?.power || 10
      attackName = computerPokemon.value.basicAttack?.name || 'Basic Attack'
    }
    
    const result = calculateDamage(baseDamage, computerPokemon.value, playerPokemon.value)
    playerPokemon.value.hp = Math.max(0, playerPokemon.value.hp - result.damage)
    
    let message = `${computerPokemon.value.name} used ${attackName} and dealt ${result.damage} damage!`
    const effectivenessMsg = getEffectivenessMessage(result.effectiveness)
    if (effectivenessMsg) {
      message += ` ${effectivenessMsg}`
    }
    
    addToBattleLog(message)
    
    if (playerPokemon.value.hp <= 0) {
      winner.value = 'computer'
      addToBattleLog(`${playerPokemon.value.name} fainted! You Lose!`)
      battleInProgress.value = false
      saveBattleResult()
      return
    }
    
    if (specialCooldown.value > 0) {
      specialCooldown.value--
    }
    if (defendCooldown.value > 0) {
      defendCooldown.value--
    }
    
    isPlayerTurn.value = true
    battleInProgress.value = false
  }

  const saveBattleResult = async () => {
    if (!playerPokemon.value || !computerPokemon.value || !winner.value) {
      console.error('Cannot save battle: missing required data')
      return
    }

    try {
      const battleData = {
        playerPokemon: {
          image: playerPokemon.value.image || '/images/placeholder.png',
          name: playerPokemon.value.name || 'Unknown',
          type: playerPokemon.value.type || 'Unknown',
          hp: playerPokemon.value.hp || 0
        },
        computerPokemon: {
          image: computerPokemon.value.image || '/images/placeholder.png',
          name: computerPokemon.value.name || 'Unknown',
          type: computerPokemon.value.type || 'Unknown',
          hp: computerPokemon.value.hp || 0
        },
        winner: winner.value,
        battleDetails: currentBattleDetails.value || []
      }

      const response = await fetch(`${API_BASE_URL}/api/battle-log`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(battleData)
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to save battle: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const result = await response.json()
      console.log('Battle saved:', result)
      await fetchBattleHistory()
      router.push('/battle-result')
    } catch (error) {
      console.error('Error saving battle:', error)
      notification.value = `Failed to save battle result: ${error.message}`
      setTimeout(() => {
        notification.value = null
      }, 5000)
    }
  }

  const fetchBattleHistory = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/battle-history`)
      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to fetch battle history: ${response.status} ${response.statusText} - ${errorText}`)
      }
      const data = await response.json()
      battleHistory.value = Array.isArray(data.battles) ? data.battles : []
    } catch (error) {
      console.error('Error fetching battle history:', error)
      notification.value = `Failed to fetch battle history: ${error.message}`
      setTimeout(() => {
        notification.value = null
      }, 5000)
      battleHistory.value = []
    }
  }

  const clearBattleHistory = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/battle-history`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to clear battle history: ${response.status} ${response.statusText} - ${errorText}`)
      }

      battleHistory.value = []
      notification.value = 'All battle history deleted successfully!'
      setTimeout(() => {
        notification.value = null
      }, 3000)
    } catch (error) {
      console.error('Error clearing battle history:', error)
      notification.value = `Failed to clear battle history: ${error.message}`
      setTimeout(() => {
        notification.value = null
      }, 5000)
    }
  }

  const deleteBattle = async (battleId) => {
    if (!battleId) {
      console.error('Battle ID is required for deletion')
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/battle-history/${battleId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to delete battle #${battleId}: ${response.status} ${response.statusText} - ${errorText}`)
      }

      battleHistory.value = battleHistory.value.filter(battle => battle && battle.id !== battleId)
      notification.value = `Battle #${battleId} deleted successfully!`
      setTimeout(() => {
        notification.value = null
      }, 3000)
    } catch (error) {
      console.error(`Error deleting battle #${battleId}:`, error)
      notification.value = `Failed to delete battle #${battleId}: ${error.message}`
      setTimeout(() => {
        notification.value = null
      }, 5000)
    }
  }

  const resetBattle = () => {
    if (playerPokemon.value && playerPokemon.value.maxHp) {
      playerPokemon.value.hp = playerPokemon.value.maxHp
    }
    if (computerPokemon.value && computerPokemon.value.maxHp) {
      computerPokemon.value.hp = computerPokemon.value.maxHp
    }
    
    battleLog.value = []
    currentBattleDetails.value = []
    isPlayerTurn.value = true
    battleInProgress.value = false
    winner.value = null
    specialCooldown.value = 0
    defendCooldown.value = 0
    
    addToBattleLog('Battle started!')
  }

  return {
    playerPokemon,
    computerPokemon,
    battleLog,
    isPlayerTurn,
    battleInProgress,
    winner,
    specialCooldown,
    defendCooldown,
    battleHistory,
    notification,
    playerHpPercentage,
    computerHpPercentage,
    isBattleActive,
    canPlayerAttack,
    canUseSpecialAttack,
    canDefend,
    initializeBattle,
    playerAttack,
    playerSpecialAttack,
    playerDefend,
    resetBattle,
    fetchBattleHistory,
    clearBattleHistory,
    deleteBattle,
    addToBattleLog
  }
})














