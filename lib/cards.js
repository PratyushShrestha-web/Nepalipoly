// Bhagya (Chance) and Samudayik Kosh (Community Chest) cards.
// effect types: money (delta), moveTo (absolute index, collectGo bool),
// moveBy (relative), jailFree, goToJail, collectFromEach, payToEach

export const CHANCE_CARDS = [
  { text: "Dashain bonus tira! Rs 150 pau.", effect: { type: "money", amount: 150 } },
  { text: "Tihar ma ghar ramro banayeko — Rs 100 kharcha.", effect: { type: "money", amount: -100 } },
  { text: "Advance to Kathmandu.", effect: { type: "moveTo", index: 39, collectGo: true } },
  { text: "Advance to Suru (GO). Collect Rs 200.", effect: { type: "moveTo", index: 0, collectGo: false } },
  { text: "Tribhuvan Airport ma jau.", effect: { type: "moveTo", index: 5, collectGo: true } },
  { text: "Trek permit fee tirnu paryo — Rs 75 kharcha.", effect: { type: "money", amount: -75 } },
  { text: "Jeep bigriyo, 3 space pachi jau.", effect: { type: "moveBy", amount: -3 } },
  { text: "Jaau Thuna! Directly to jail.", effect: { type: "goToJail" } },
  { text: "Get Out of Jail Free card — samhalera rakhnu.", effect: { type: "jailFree" } },
  { text: "Road tax haru ma sudhar — sabai lai Rs 50 tirnu.", effect: { type: "payToEach", amount: 50 } },
  { text: "Momo business chalyo! Rs 200 kamayo.", effect: { type: "money", amount: 200 } },
  { text: "Nearest Airport samma jau.", effect: { type: "moveBy", amount: 0, nearestRailroad: true } },
  { text: "Lottery jitiyo — Rs 100 pau.", effect: { type: "money", amount: 100 } },
  { text: "Nepal Electricity le bill pathayo — Rs 150 tirnu paryo.", effect: { type: "money", amount: -150 } },
  { text: "Foreign employment bata paisa aayo — Rs 300 pau.", effect: { type: "money", amount: 300 } },
];

export const CHEST_CARDS = [
  { text: "School fee tirnu paryo — Rs 50 kharcha.", effect: { type: "money", amount: -50 } },
  { text: "Chanda (donation) collect gareko — sabai bata Rs 50 linu.", effect: { type: "collectFromEach", amount: 50 } },
  { text: "Basanta Panchami ko upahar — Rs 25 pau.", effect: { type: "money", amount: 25 } },
  { text: "Doctor ko bill — Rs 100 kharcha.", effect: { type: "money", amount: -100 } },
  { text: "Beema (insurance) matured — Rs 150 pau.", effect: { type: "money", amount: 150 } },
  { text: "Advance to Suru (GO). Collect Rs 200.", effect: { type: "moveTo", index: 0, collectGo: false } },
  { text: "Get Out of Jail Free card.", effect: { type: "jailFree" } },
  { text: "Jaau Thuna! Directly to jail.", effect: { type: "goToJail" } },
  { text: "Gaun ma ghar banayeko fund pau — Rs 200.", effect: { type: "money", amount: 200 } },
  { text: "Tax refund aayo — Rs 20 pau.", effect: { type: "money", amount: 20 } },
  { text: "Bhukampa (earthquake) repair kharcha — Rs 120.", effect: { type: "money", amount: -120 } },
  { text: "Janma din ko upahar sabai bata — sabai bata Rs 10 pau.", effect: { type: "collectFromEach", amount: 10 } },
  { text: "Trekking guide le tips diyo — Rs 50 pau.", effect: { type: "money", amount: 50 } },
  { text: "Hospital bill sabai lai — Rs 100 tirnu.", effect: { type: "money", amount: -100 } },
  { text: "Share bazar ma nafa — Rs 250 pau.", effect: { type: "money", amount: 250 } },
];
