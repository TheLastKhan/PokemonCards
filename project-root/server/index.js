const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const app = express();
const pokemons = require('./data/pokemons.json');
const PORT = 3000;

app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));
app.use(bodyParser.json());

app.use('/images', express.static(path.join(__dirname, 'public/images')));

app.get('/api/pokemons', (req, res) => {
  res.json(pokemons);
});

app.get('/api/pokemons/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const pokemon = pokemons.find(p => p.id === id);
  
  if (!pokemon) {
    return res.status(404).json({ error: 'Pokemon not found' });
  }
  
  res.json(pokemon);
});

app.get('/api/pokemon/name/:name', (req, res) => {
  const name = req.params.name.toLowerCase();
  const pokemon = pokemons.find(p => p.name.toLowerCase() === name);
  
  if (!pokemon) {
    return res.status(404).json({ error: 'Pokemon not found' });
  }
  
  res.json(pokemon);
});

app.get('/api/pokemon/type/:type', (req, res) => {
  const type = req.params.type.toLowerCase();
  const pokemonsByType = pokemons.filter(p => p.type.toLowerCase() === type);
  
  if (pokemonsByType.length === 0) {
    return res.status(404).json({ error: 'No Pokémon found for this type' });
  }
  
  res.json(pokemonsByType);
});

let battleHistory = [];

app.post('/api/battle-log', (req, res) => {
  const { playerPokemon, computerPokemon, winner, battleDetails } = req.body;
  
  if (!playerPokemon || !computerPokemon || !winner) {
    return res.status(400).json({ error: 'Missing battle data' });
  }
  
  const battleLog = {
    id: battleHistory.length + 1,
    playerPokemon: {
      image: playerPokemon.image,
      name: playerPokemon.name,
      type: playerPokemon.type,
      hp: playerPokemon.hp
    },
    computerPokemon: {
      image: computerPokemon.image,
      name: computerPokemon.name,
      type: computerPokemon.type,
      hp: computerPokemon.hp
    },
    winner: winner,
    battleDetails: battleDetails || [],
    timestamp: new Date().toISOString(),
    date: new Date().toLocaleDateString('en-US')
  };
  
  battleHistory.push(battleLog);
  
  res.status(201).json({
    message: 'Battle log saved successfully',
    battleLog: battleLog,
    totalBattles: battleHistory.length
  });
});

app.get('/api/battle-history', (req, res) => {
  const { winner, limit, pokemon } = req.query;
  
  let filteredHistory = [...battleHistory];
  
  if (winner) {
    filteredHistory = filteredHistory.filter(battle => battle.winner === winner);
  }
  
  if (pokemon) {
    const pokemonName = pokemon.toLowerCase();
    filteredHistory = filteredHistory.filter(battle => 
      battle.playerPokemon.name.toLowerCase().includes(pokemonName) ||
      battle.computerPokemon.name.toLowerCase().includes(pokemonName)
    );
  }
  
  if (limit && !isNaN(limit)) {
    filteredHistory = filteredHistory.slice(-parseInt(limit));
  }
  
  filteredHistory.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  
  res.json({
    battles: filteredHistory,
    totalBattles: filteredHistory.length,
    filters: { winner, limit, pokemon }
  });
});

app.delete('/api/battle-history', (req, res) => {
  try {
    if (battleHistory.length === 0) {
      return res.status(404).json({ error: 'No battle history to delete' });
    }
    battleHistory = [];
    res.status(200).json({
      message: 'All battle history deleted successfully',
      totalBattles: battleHistory.length
    });
  } catch (error) {
    console.error('Error clearing battle history:', error);
    res.status(500).json({ error: 'Failed to clear battle history' });
  }
});

app.delete('/api/battle-history/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const battleIndex = battleHistory.findIndex(b => b.id === id);
    
    if (battleIndex === -1) {
      return res.status(404).json({ error: `Battle #${id} not found` });
    }
    
    battleHistory.splice(battleIndex, 1);
    battleHistory.forEach((battle, index) => {
      battle.id = index + 1;
    });
    
    res.status(200).json({
      message: `Battle #${id} deleted successfully`,
      totalBattles: battleHistory.length
    });
  } catch (error) {
    console.error(`Error deleting battle #${req.params.id}:`, error);
    res.status(500).json({ error: `Failed to delete battle #${req.params.id}` });
  }
});

app.get('/api/battle-history/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const battle = battleHistory.find(b => b.id === id);
  
  if (!battle) {
    return res.status(404).json({ error: 'Battle not found' });
  }
  
  res.json(battle);
});

app.post('/api/pokemon', (req, res) => {
  const { playerPokemon, computerPokemon } = req.body;
  if (!playerPokemon || !computerPokemon) {
    return res.status(400).json({ error: 'Missing Pokémon data' });
  }
  res.json({ playerPokemon, computerPokemon });
});

app.get('/api', (req, res) => {
  res.json({ message: 'Hello Vue + Express!' });
});

app.use(express.static(path.join(__dirname, '../client/dist')));

app.use((err, req, res, next) => {
  console.error('Server error:', err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});




