// Board layout for "Himal Vyapar" — a Nepal-themed property trading game.
// 40 spaces, classic Monopoly-style ring.

export const GROUP_COLORS = {
  brown: "#7A4A2B",
  lightblue: "#8EC9E8",
  pink: "#D9538E",
  orange: "#E08A2C",
  red: "#C0392B",
  yellow: "#F0C419",
  green: "#2E7D5B",
  darkblue: "#003893", // Nepal flag blue
};

export const GROUP_NAMES = {
  brown: "Terai Bazaar",
  lightblue: "Purwa Pahad",
  pink: "Chiya Bagan",
  orange: "Madhya Nagar",
  red: "Pahadi Sahar",
  yellow: "Taal Kshetra",
  green: "Himal Kshetra",
  darkblue: "Rajdhani Upatyaka",
};

// type: property | railroad | utility | chance | chest | tax | corner-go | corner-jail | corner-parking | corner-gotojail
export const BOARD = [
  { i: 0, type: "corner-go", name: "Suru", nepali: "सुरु" },
  { i: 1, type: "property", name: "Birgunj", group: "brown", price: 60, rent: [2, 10, 30, 90, 160, 250], house: 30 },
  { i: 2, type: "chest", name: "Samudayik Kosh" },
  { i: 3, type: "property", name: "Janakpur", group: "brown", price: 60, rent: [4, 20, 60, 180, 320, 450], house: 30 },
  { i: 4, type: "tax", name: "Kar Kachahari", amount: 200 },
  { i: 5, type: "railroad", name: "Tribhuvan Airport", price: 200 },
  { i: 6, type: "property", name: "Itahari", group: "lightblue", price: 100, rent: [6, 30, 90, 270, 400, 550], house: 50 },
  { i: 7, type: "chance", name: "Bhagya" },
  { i: 8, type: "property", name: "Dharan", group: "lightblue", price: 100, rent: [6, 30, 90, 270, 400, 550], house: 50 },
  { i: 9, type: "property", name: "Biratnagar", group: "lightblue", price: 120, rent: [8, 40, 100, 300, 450, 600], house: 50 },
  { i: 10, type: "corner-jail", name: "Thuna", nepali: "जेल भ्रमण" },
  { i: 11, type: "property", name: "Damak", group: "pink", price: 140, rent: [10, 50, 150, 450, 625, 750], house: 100 },
  { i: 12, type: "utility", name: "Vidyut Pradhikaran", price: 150 },
  { i: 13, type: "property", name: "Birtamod", group: "pink", price: 140, rent: [10, 50, 150, 450, 625, 750], house: 100 },
  { i: 14, type: "property", name: "Ilam", group: "pink", price: 160, rent: [12, 60, 180, 500, 700, 900], house: 100 },
  { i: 15, type: "railroad", name: "Pokhara Airport", price: 200 },
  { i: 16, type: "property", name: "Hetauda", group: "orange", price: 180, rent: [14, 70, 200, 550, 750, 950], house: 100 },
  { i: 17, type: "chest", name: "Samudayik Kosh" },
  { i: 18, type: "property", name: "Bharatpur", group: "orange", price: 180, rent: [14, 70, 200, 550, 750, 950], house: 100 },
  { i: 19, type: "property", name: "Butwal", group: "orange", price: 200, rent: [16, 80, 220, 600, 800, 1000], house: 100 },
  { i: 20, type: "corner-parking", name: "Chiya Pasal", nepali: "फ्री पार्किङ" },
  { i: 21, type: "property", name: "Palpa", group: "red", price: 220, rent: [18, 90, 250, 700, 875, 1050], house: 150 },
  { i: 22, type: "chance", name: "Bhagya" },
  { i: 23, type: "property", name: "Gorkha", group: "red", price: 220, rent: [18, 90, 250, 700, 875, 1050], house: 150 },
  { i: 24, type: "property", name: "Bandipur", group: "red", price: 240, rent: [20, 100, 300, 750, 925, 1100], house: 150 },
  { i: 25, type: "railroad", name: "Bhairahawa Airport", price: 200 },
  { i: 26, type: "property", name: "Pokhara", group: "yellow", price: 260, rent: [22, 110, 330, 800, 975, 1150], house: 150 },
  { i: 27, type: "property", name: "Baglung", group: "yellow", price: 260, rent: [22, 110, 330, 800, 975, 1150], house: 150 },
  { i: 28, type: "utility", name: "Khanepani", price: 150 },
  { i: 29, type: "property", name: "Syangja", group: "yellow", price: 280, rent: [24, 120, 360, 850, 1025, 1200], house: 150 },
  { i: 30, type: "corner-gotojail", name: "Jaau Thuna", nepali: "जेल जाऊ" },
  { i: 31, type: "property", name: "Manang", group: "green", price: 300, rent: [26, 130, 390, 900, 1100, 1275], house: 200 },
  { i: 32, type: "property", name: "Mustang", group: "green", price: 300, rent: [26, 130, 390, 900, 1100, 1275], house: 200 },
  { i: 33, type: "chest", name: "Samudayik Kosh" },
  { i: 34, type: "property", name: "Solukhumbu", group: "green", price: 320, rent: [28, 150, 450, 1000, 1200, 1400], house: 200 },
  { i: 35, type: "railroad", name: "Biratnagar Airport", price: 200 },
  { i: 36, type: "chance", name: "Bhagya" },
  { i: 37, type: "property", name: "Lalitpur", group: "darkblue", price: 350, rent: [35, 175, 500, 1100, 1300, 1500], house: 200 },
  { i: 38, type: "property", name: "Bhaktapur", group: "darkblue", price: 350, rent: [35, 175, 500, 1100, 1300, 1500], house: 200 },
  { i: 39, type: "property", name: "Kathmandu", group: "darkblue", price: 400, rent: [50, 200, 600, 1400, 1700, 2000], house: 200 },
];

export const STARTING_MONEY = 1500;
export const GO_BONUS = 200;
export const JAIL_POSITION = 10;
export const GO_TO_JAIL_POSITION = 30;
export const JAIL_FINE = 50;
export const MAX_JAIL_TURNS = 3;

export function groupSpaces(group) {
  return BOARD.filter((s) => s.group === group).map((s) => s.i);
}

export function ownsFullGroup(ownership, group, playerId) {
  const spaces = groupSpaces(group);
  return spaces.length > 0 && spaces.every((idx) => ownership[idx] === playerId);
}

export function railroadRent(count) {
  return [0, 25, 50, 100, 200][count] || 0;
}

export function utilityRentMultiplier(count) {
  return count >= 2 ? 10 : 4;
}
