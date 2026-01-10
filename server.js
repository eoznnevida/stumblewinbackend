const fastify = require('fastify')({ logger: false });
const fs = require('fs');

const getTournamentData = () => {
  return JSON.parse(fs.readFileSync('./config.json', 'utf8'));
};

let playerDatabase = {};

fastify.get('/api/tournament/info', async (request, reply) => {
  const config = getTournamentData();
  const clientVersion = request.headers['game-version'];

  if (clientVersion < config.tournament_details.min_version || clientVersion > config.tournament_details.max_version) {
    return reply.status(403).send({ error: "Versao nao suportada" });
  }

  return {
    name: config.tournament_details.name,
    icon: config.tournament_details.image_url,
    region: config.tournament_details.region,
    signupTime: config.tournament_details.signup_open_time,
    startTime: config.tournament_details.start_time,
    mode: config.game_settings.mode,
    maxPlayers: config.game_settings.max_players,
    maps: config.game_settings.maps,
    groupEnabled: config.game_settings.mode !== "1v1"
  };
});

fastify.post('/api/player/reward', async (request, reply) => {
  const { playerId, amountToAdd } = request.body;
  
  if (!playerDatabase[playerId]) {
    playerDatabase[playerId] = { gems: 0 };
  }

  playerDatabase[playerId].gems += amountToAdd;
  
  return { 
    success: true, 
    added: amountToAdd, 
    newTotal: playerDatabase[playerId].gems 
  };
});

const start = async () => {
  try {
    await fastify.listen({ port: process.env.PORT || 3000, host: '0.0.0.0' });
  } catch (err) {
    process.exit(1);
  }
};
start();
    
