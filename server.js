const fastify = require('fastify')({ logger: false });
const fs = require('fs');

const getTournamentData = () => {
  return JSON.parse(fs.readFileSync('./config.json', 'utf8'));
};

let playerDatabase = {
  "id_exemplo": { name: "Player1", gems: 50 }
};

fastify.get('/api/tournament/info', async (request, reply) => {
  const config = getTournamentData();
  const clientVersion = request.headers['game-version'];

  if (clientVersion < config.tournament_details.min_version || clientVersion > config.tournament_details.max_version) {
    return reply.status(403).send({ error: "Versao nao suportada" });
  }

  return {
    name: config.tournament_details.name,
    icon: config.tournament_details.image_url,
    mode: config.game_settings.mode,
    maxPlayers: config.game_settings.max_players,
    maps: config.game_settings.maps,
    groupEnabled: config.game_settings.mode !== "1v1"
  };
});

fastify.post('/api/player/reward', async (request, reply) => {
  const { playerId, position } = request.body;
  const config = getTournamentData();
  
  let rewardAmount = 0;
  if (position === 1) rewardAmount = config.prizes.first_place;
  else if (position === 2) rewardAmount = config.prizes.second_place;
  else if (position === 3) rewardAmount = config.prizes.third_place;

  if (playerDatabase[playerId]) {
    playerDatabase[playerId].gems += rewardAmount;
    return { 
      success: true, 
      added: rewardAmount, 
      total: playerDatabase[playerId].gems 
    };
  }

  return reply.status(404).send({ error: "Jogador nao encontrado" });
});

const start = async () => {
  try {
    await fastify.listen({ port: process.env.PORT || 3000, host: '0.0.0.0' });
  } catch (err) {
    process.exit(1);
  }
};
start();

