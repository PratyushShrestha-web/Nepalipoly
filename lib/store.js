import {
  BOARD,
  STARTING_MONEY,
  GO_BONUS,
  JAIL_POSITION,
  GO_TO_JAIL_POSITION,
  JAIL_FINE,
  MAX_JAIL_TURNS,
  ownsFullGroup,
  railroadRent,
  utilityRentMultiplier,
} from "./board";
import { CHANCE_CARDS, CHEST_CARDS } from "./cards";
import { Redis } from "@upstash/redis";

// Rooms are stored in Redis (one JSON blob per room code), NOT in server
// memory. This matters because every API route on Vercel runs as its own
// serverless function with its own memory — an in-memory store would make a
// room created by one function invisible to the others ("room not found").
// Redis.fromEnv() auto-detects the env vars that Vercel's Redis Marketplace
// integration injects (KV_REST_API_URL/TOKEN or UPSTASH_REDIS_REST_URL/TOKEN).
const redis = Redis.fromEnv();
const ROOM_TTL_SECONDS = 60 * 60 * 24; // rooms expire after 24h of inactivity

async function loadRoom(code) {
  if (!code) return null;
  const data = await redis.get(`room:${code.toUpperCase()}`);
  return data || null;
}

async function saveRoom(room) {
  await redis.set(`room:${room.code}`, room, { ex: ROOM_TTL_SECONDS });
}

const PLAYER_COLORS = ["#C0392B", "#003893", "#F0C419", "#2E7D5B", "#D9538E", "#7A4A2B"];

function code4() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 5; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function newPlayerId() {
  return Math.random().toString(36).slice(2, 10);
}

export async function createRoom(hostName) {
  let code;
  let taken = true;
  while (taken) {
    code = code4();
    taken = await redis.get(`room:${code}`);
  }

  const hostId = newPlayerId();
  const room = {
    code,
    createdAt: Date.now(),
    started: false,
    finished: false,
    winner: null,
    hostId,
    turnIndex: 0,
    dice: null,
    hasRolledThisTurn: false,
    doublesCount: 0,
    pendingDecision: null, // { type: 'buy', index } | null
    ownership: {}, // spaceIndex -> playerId
    houses: {}, // spaceIndex -> 0..5 (5 = hotel)
    log: [],
    players: [
      {
        id: hostId,
        name: hostName?.slice(0, 18) || "Player 1",
        color: PLAYER_COLORS[0],
        money: STARTING_MONEY,
        position: 0,
        inJail: false,
        jailTurns: 0,
        jailCards: 0,
        bankrupt: false,
      },
    ],
  };
  await saveRoom(room);
  return { room, playerId: hostId };
}

export async function getRoom(code) {
  return loadRoom(code);
}

export async function joinRoom(code, name) {
  const room = await loadRoom(code);
  if (!room) return { error: "Room not found." };
  if (room.started) return { error: "Game already started." };
  if (room.players.length >= 6) return { error: "Room is full (max 6)." };
  const trimmed = (name || "").trim().slice(0, 18) || `Player ${room.players.length + 1}`;
  if (room.players.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())) {
    return { error: "That name is already taken in this room." };
  }
  const id = newPlayerId();
  room.players.push({
    id,
    name: trimmed,
    color: PLAYER_COLORS[room.players.length % PLAYER_COLORS.length],
    money: STARTING_MONEY,
    position: 0,
    inJail: false,
    jailTurns: 0,
    jailCards: 0,
    bankrupt: false,
  });
  log(room, `${trimmed} le room join garyo.`);
  await saveRoom(room);
  return { room, playerId: id };
}

function log(room, msg) {
  room.log.unshift({ t: Date.now(), msg });
  room.log = room.log.slice(0, 40);
}

function activePlayers(room) {
  return room.players.filter((p) => !p.bankrupt);
}

function currentPlayer(room) {
  return room.players[room.turnIndex];
}

function startGame(room, requesterId) {
  if (requesterId !== room.hostId) return { error: "Only the host can start the game." };
  if (room.players.length < 2) return { error: "Need at least 2 players." };
  if (room.started) return { error: "Already started." };
  room.started = true;
  room.turnIndex = 0;
  log(room, `Khel suru bhayo! ${room.players.length} khelaadi.`);
  return { room };
}

function advanceTurn(room) {
  room.hasRolledThisTurn = false;
  room.doublesCount = 0;
  room.pendingDecision = null;
  room.dice = null;
  const n = room.players.length;
  let next = room.turnIndex;
  for (let k = 0; k < n; k++) {
    next = (next + 1) % n;
    if (!room.players[next].bankrupt) break;
  }
  room.turnIndex = next;
}

function checkWinner(room) {
  const alive = activePlayers(room);
  if (alive.length === 1 && room.players.length > 1) {
    room.finished = true;
    room.winner = alive[0].id;
    log(room, `${alive[0].name} le khel jiteko cha! 🏆`);
  }
}

function releaseProperties(room, playerId) {
  for (const idxStr of Object.keys(room.ownership)) {
    if (room.ownership[idxStr] === playerId) {
      delete room.ownership[idxStr];
      delete room.houses[idxStr];
    }
  }
}

function payOrBankrupt(room, player, amount, payeePlayer) {
  player.money -= amount;
  if (payeePlayer) payeePlayer.money += amount;
  if (player.money < 0) {
    player.bankrupt = true;
    releaseProperties(room, player.id);
    log(room, `${player.name} bankrupt bhayo!`);
    checkWinner(room);
  }
}

function ownerCount(room, group) {
  return null;
}

function computeRent(room, space, ownerId) {
  if (space.type === "railroad") {
    const owned = BOARD.filter((s) => s.type === "railroad" && room.ownership[s.i] === ownerId).length;
    return railroadRent(owned);
  }
  if (space.type === "utility") {
    const owned = BOARD.filter((s) => s.type === "utility" && room.ownership[s.i] === ownerId).length;
    const mult = utilityRentMultiplier(owned);
    const d = room.dice ? room.dice[0] + room.dice[1] : 7;
    return mult * d;
  }
  // property
  const houses = room.houses[space.i] || 0;
  let rent = space.rent[houses];
  if (houses === 0 && ownsFullGroup(room.ownership, space.group, ownerId)) {
    rent = rent * 2;
  }
  return rent;
}

function applyCardEffect(room, player, effect) {
  switch (effect.type) {
    case "money":
      if (effect.amount >= 0) player.money += effect.amount;
      else payOrBankrupt(room, player, -effect.amount, null);
      break;
    case "moveTo": {
      const passedGo = effect.index < player.position;
      player.position = effect.index;
      if (passedGo && effect.collectGo !== false) player.money += GO_BONUS;
      resolveLanding(room, player);
      break;
    }
    case "moveBy": {
      if (effect.nearestRailroad) {
        const rails = BOARD.filter((s) => s.type === "railroad").map((s) => s.i);
        const next = rails.find((r) => r > player.position) ?? rails[0];
        const passedGo = next < player.position;
        player.position = next;
        if (passedGo) player.money += GO_BONUS;
      } else {
        let np = (player.position + effect.amount + 40) % 40;
        player.position = np;
      }
      resolveLanding(room, player);
      break;
    }
    case "jailFree":
      player.jailCards += 1;
      break;
    case "goToJail":
      sendToJail(room, player);
      break;
    case "payToEach":
      for (const other of activePlayers(room)) {
        if (other.id !== player.id) payOrBankrupt(room, player, effect.amount, other);
      }
      break;
    case "collectFromEach":
      for (const other of activePlayers(room)) {
        if (other.id !== player.id) payOrBankrupt(room, other, effect.amount, player);
      }
      break;
  }
}

function sendToJail(room, player) {
  player.position = JAIL_POSITION;
  player.inJail = true;
  player.jailTurns = 0;
  log(room, `${player.name} lai jail pathaayo!`);
}

function resolveLanding(room, player, fromDiceRoll = false) {
  const space = BOARD[player.position];
  switch (space.type) {
    case "corner-go":
    case "corner-jail":
    case "corner-parking":
      break;
    case "corner-gotojail":
      sendToJail(room, player);
      break;
    case "tax":
      log(room, `${player.name} le ${space.name} ma Rs ${space.amount} tiryo.`);
      payOrBankrupt(room, player, space.amount, null);
      break;
    case "chance": {
      const card = CHANCE_CARDS[Math.floor(Math.random() * CHANCE_CARDS.length)];
      log(room, `${player.name}: Bhagya card — "${card.text}"`);
      applyCardEffect(room, player, card.effect);
      break;
    }
    case "chest": {
      const card = CHEST_CARDS[Math.floor(Math.random() * CHEST_CARDS.length)];
      log(room, `${player.name}: Samudayik Kosh — "${card.text}"`);
      applyCardEffect(room, player, card.effect);
      break;
    }
    case "railroad":
    case "utility":
    case "property": {
      const ownerId = room.ownership[space.i];
      if (!ownerId) {
        room.pendingDecision = { type: "buy", index: space.i };
      } else if (ownerId !== player.id) {
        const owner = room.players.find((p) => p.id === ownerId);
        const rent = computeRent(room, space, ownerId);
        log(room, `${player.name} le ${space.name} ma Rs ${rent} rent tiryo ${owner.name} lai.`);
        payOrBankrupt(room, player, rent, owner);
      }
      break;
    }
  }
  checkWinner(room);
}

function rollDice(room, playerId) {
  const player = currentPlayer(room);
  if (!room.started || room.finished) return { error: "Game not active." };
  if (player.id !== playerId) return { error: "Yo timro turn haina." };
  if (room.pendingDecision) return { error: "Pahila pending decision resolve garnu (buy/skip)." };
  if (room.hasRolledThisTurn && room.doublesCount === 0) return { error: "Tyo turn ma sakiyo. End turn garnu." };

  const d1 = 1 + Math.floor(Math.random() * 6);
  const d2 = 1 + Math.floor(Math.random() * 6);
  room.dice = [d1, d2];
  room.hasRolledThisTurn = true;
  const isDouble = d1 === d2;

  if (player.inJail) {
    if (isDouble) {
      player.inJail = false;
      player.jailTurns = 0;
      log(room, `${player.name} le double lagayo ra jail bata chhutyo!`);
      const passedGo = player.position + d1 + d2 >= 40;
      player.position = (player.position + d1 + d2) % 40;
      if (passedGo) player.money += GO_BONUS;
      resolveLanding(room, player);
    } else {
      player.jailTurns += 1;
      if (player.jailTurns >= MAX_JAIL_TURNS) {
        player.inJail = false;
        player.jailTurns = 0;
        payOrBankrupt(room, player, JAIL_FINE, null);
        log(room, `${player.name} le 3 pataak fail bhayo, Rs ${JAIL_FINE} fine tiryo ra chhutyo.`);
        const passedGo = player.position + d1 + d2 >= 40;
        player.position = (player.position + d1 + d2) % 40;
        if (passedGo) player.money += GO_BONUS;
        resolveLanding(room, player);
      } else {
        log(room, `${player.name} jail bata chhutna sakena. (${player.jailTurns}/3)`);
      }
    }
    return { room };
  }

  if (isDouble) {
    room.doublesCount += 1;
    if (room.doublesCount === 3) {
      log(room, `${player.name} le lagatar 3 double lagayo — seedhai jail!`);
      sendToJail(room, player);
      room.doublesCount = 0;
      return { room };
    }
  } else {
    room.doublesCount = 0;
  }

  const passedGo = player.position + d1 + d2 >= 40;
  player.position = (player.position + d1 + d2) % 40;
  if (passedGo) {
    player.money += GO_BONUS;
    log(room, `${player.name} Suru bata gayo, Rs ${GO_BONUS} paayo.`);
  }
  resolveLanding(room, player);

  return { room };
}

function buyProperty(room, playerId, decision) {
  const player = currentPlayer(room);
  if (player.id !== playerId) return { error: "Yo timro turn haina." };
  if (!room.pendingDecision) return { error: "Kunai pending decision chaina." };
  const space = BOARD[room.pendingDecision.index];
  if (decision === "buy") {
    if (player.money < space.price) return { error: "Paisa pugena." };
    player.money -= space.price;
    room.ownership[space.i] = player.id;
    if (space.type === "property") room.houses[space.i] = 0;
    log(room, `${player.name} le ${space.name} Rs ${space.price} ma kinyo.`);
  } else {
    log(room, `${player.name} le ${space.name} kinena.`);
  }
  room.pendingDecision = null;
  return { room };
}

function buildHouse(room, playerId, index) {
  const player = room.players.find((p) => p.id === playerId);
  const space = BOARD[index];
  if (!space || space.type !== "property") return { error: "Yeta ghar banauna milena." };
  if (room.ownership[index] !== playerId) return { error: "Timro property haina." };
  if (!ownsFullGroup(room.ownership, space.group, playerId)) return { error: "Pura group chahincha ghar banauna." };
  const current = room.houses[index] || 0;
  if (current >= 5) return { error: "Yaha maximum (hotel) bhaisakyo." };
  if (player.money < space.house) return { error: "Paisa pugena." };
  player.money -= space.house;
  room.houses[index] = current + 1;
  log(room, `${player.name} le ${space.name} ma ${current + 1 === 5 ? "hotel" : "ghar"} banayo.`);
  return { room };
}

function payJailFine(room, playerId) {
  const player = currentPlayer(room);
  if (player.id !== playerId) return { error: "Yo timro turn haina." };
  if (!player.inJail) return { error: "Jail ma chaina." };
  if (room.hasRolledThisTurn) return { error: "Dice roll garisakeko." };
  payOrBankrupt(room, player, JAIL_FINE, null);
  player.inJail = false;
  player.jailTurns = 0;
  log(room, `${player.name} le Rs ${JAIL_FINE} fine tirera jail bata chhutyo.`);
  return { room };
}

function useJailCard(room, playerId) {
  const player = currentPlayer(room);
  if (player.id !== playerId) return { error: "Yo timro turn haina." };
  if (!player.inJail) return { error: "Jail ma chaina." };
  if (player.jailCards <= 0) return { error: "Card chaina." };
  player.jailCards -= 1;
  player.inJail = false;
  player.jailTurns = 0;
  log(room, `${player.name} le 'Get Out of Jail Free' card prayog garyo.`);
  return { room };
}

function endTurn(room, playerId) {
  const player = currentPlayer(room);
  if (player.id !== playerId) return { error: "Yo timro turn haina." };
  if (room.pendingDecision) return { error: "Pahila buy/skip decision garnu." };
  if (!room.hasRolledThisTurn) return { error: "Pahila dice roll garnu." };
  if (room.doublesCount > 0 && !player.inJail) return { error: "Double lagayo — feri roll garna sakincha." };
  advanceTurn(room);
  return { room };
}

// Single entry point for every in-game action: loads the room from Redis,
// applies the mutation, saves it back if there was no error, and returns
// the result. This keeps all the persistence in one place.
export async function performAction(code, playerId, action, payload) {
  const room = await loadRoom(code);
  if (!room) return { error: "Room not found." };

  let result;
  switch (action) {
    case "start":
      result = startGame(room, playerId);
      break;
    case "roll":
      result = rollDice(room, playerId);
      break;
    case "buy":
      result = buyProperty(room, playerId, "buy");
      break;
    case "skip":
      result = buyProperty(room, playerId, "skip");
      break;
    case "buildHouse":
      result = buildHouse(room, playerId, payload?.index);
      break;
    case "payJailFine":
      result = payJailFine(room, playerId);
      break;
    case "useJailCard":
      result = useJailCard(room, playerId);
      break;
    case "endTurn":
      result = endTurn(room, playerId);
      break;
    default:
      return { error: "Unknown action." };
  }

  if (result?.error) return result;
  await saveRoom(room);
  return { room };
}

export function publicRoomState(room, forPlayerId) {
  return {
    code: room.code,
    started: room.started,
    finished: room.finished,
    winner: room.winner,
    hostId: room.hostId,
    turnIndex: room.turnIndex,
    dice: room.dice,
    hasRolledThisTurn: room.hasRolledThisTurn,
    doublesCount: room.doublesCount,
    pendingDecision: room.pendingDecision,
    ownership: room.ownership,
    houses: room.houses,
    log: room.log.slice(0, 20),
    players: room.players,
    you: forPlayerId,
  };
}
