const canvas = document.querySelector("#island-scene");
const context = canvas.getContext("2d");
const game = {
  place: "beach",
  food: 0,
  water: 0,
  wood: 0,
  health: 3,
  actionsUntilStorm: 6,
  day: 1,
  shelter: false,
  gameOver: false,
  stamina: 3,
  hasRadio: false,
  batteryFound: false,
  batteryCharge: 0,
  radioPowered: false,
  antennaWireFound: false,
  antennaBuilt: false,
  signalStrength: 0,
  maydaySent: false,
  rescueInProgress: false,
  rescued: false,
  radioSearching: false,
  radioMessage: "The wreckage is on the beach. Press E to interact.",
};
let tuning = null;
let audioContext = null;

const places = {
  beach: {
    title: "BEACH",
    description: "Waves have tossed driftwood onto the sand.",
    action: "GATHER DRIFTWOOD",
    collect: () => {
      game.wood += 1;
      return "I found a good piece of driftwood.";
    },
  },
  palm: {
    title: "PALM GROVE",
    description: "A few coconuts are within reach.",
    action: "PICK COCONUT",
    collect: () => {
      game.food += 1;
      return "That coconut should keep me going.";
    },
  },
  spring: {
    title: "SPRING",
    description: "Fresh water trickles out between the rocks.",
    action: "FILL WATER",
    collect: () => {
      game.water += 1;
      return "Clean water. I'll need this.";
    },
  },
  camp: {
    title: "CAMP",
    description: "A simple shelter needs three pieces of wood.",
    action: "BUILD SHELTER",
    collect: () => {
      if (game.shelter) return "My shelter is ready for the storm.";
      if (game.wood < 3) return "I need three pieces of wood first.";
      game.wood -= 3;
      game.shelter = true;
      return "The shelter is up. It should hold through the storm.";
    },
  },
};

function drawScene() {
  const { width, height } = canvas;
  const stormProgress = (6 - game.actionsUntilStorm) / 6;
  const skyColors = ["#76c5c2", "#68aaa9", "#5b8992", "#4d687b", "#384b63", "#293b53", "#202e47"];
  const skyIndex = Math.min(6, Math.floor(stormProgress * 6));

  context.clearRect(0, 0, width, height);
  context.fillStyle = skyColors[skyIndex];
  context.fillRect(0, 0, width, 105);

  // The storm gradually steals the daylight before the rain arrives.
  if (stormProgress > 0) {
    context.fillStyle = `rgba(27, 38, 63, ${stormProgress * 0.3})`;
    context.fillRect(0, 0, width, 105);
  }

  context.fillStyle = "#f4d781";
  context.fillRect(38, 23, 18, 18);
  context.fillStyle = "#ffedaa";
  context.fillRect(42, 19, 10, 4);

  context.fillStyle = "#21828a";
  context.fillRect(0, 88, width, 92);
  context.fillStyle = "#2ba0a0";
  for (let x = 4; x < width; x += 37) {
    context.fillRect(x, 101 + (x % 3) * 5, 15, 2);
    context.fillRect((x + 19) % width, 147 - (x % 4) * 4, 9, 2);
  }

  context.fillStyle = "#f1d396";
  context.fillRect(0, 120, width, 60);
  context.fillStyle = "#dfbd7d";
  context.fillRect(0, 155, width, 25);
  context.fillStyle = "#60834f";
  context.fillRect(78, 107, 177, 24);
  context.fillRect(95, 98, 128, 12);
  context.fillRect(115, 91, 73, 9);

  drawPalm(116, 95, game.antennaBuilt);
  drawPalm(226, 103);
  drawRock(54, 127);
  drawRock(267, 121);
  drawCamp(184, 112);
  drawBob(155, 132);
  if (game.rescued) drawRescueBoat(279, 98);

  if (game.place === "beach") drawMarker(60, 124);
  if (game.place === "palm") drawMarker(116, 92);
  if (game.place === "spring") drawMarker(267, 118);
  if (game.place === "camp") drawMarker(184, 108);

  if (stormProgress > 0.42) {
    const drops = Math.floor(stormProgress * 24);
    context.fillStyle = "rgba(183, 218, 222, 0.8)";
    for (let i = 0; i < drops; i += 1) {
      const x = (i * 43 + game.day * 11) % width;
      const y = (i * 29 + game.actionsUntilStorm * 7) % 98;
      context.fillRect(x, y, 1, 5);
    }
  }

  if (stormProgress >= 0.8) {
    context.fillStyle = "rgba(240, 218, 155, 0.85)";
    context.fillRect(242, 25, 2, 17);
    context.fillRect(235, 32, 16, 2);
  }
}

function drawPalm(x, y, antenna = false) {
  context.fillStyle = "#75533e";
  context.fillRect(x, y, 5, 23);
  context.fillRect(x - 2, y + 9, 3, 10);
  context.fillStyle = "#568253";
  context.fillRect(x - 10, y - 4, 12, 4);
  context.fillRect(x - 7, y - 8, 11, 4);
  context.fillRect(x + 2, y - 6, 12, 4);
  context.fillRect(x + 5, y - 2, 10, 4);
  context.fillStyle = "#e8a65b";
  context.fillRect(x + 2, y + 2, 3, 3);
  if (antenna) {
    context.fillStyle = "#dce8cf";
    context.fillRect(x + 2, y - 18, 2, 13);
    context.fillRect(x - 2, y - 16, 3, 2);
    context.fillRect(x + 4, y - 16, 3, 2);
  }
}

function drawRock(x, y) {
  context.fillStyle = "#53616a";
  context.fillRect(x, y + 4, 17, 7);
  context.fillRect(x + 4, y, 9, 5);
  context.fillStyle = "#73808a";
  context.fillRect(x + 5, y + 2, 5, 2);
}

function drawCamp(x, y) {
  context.fillStyle = game.shelter ? "#8f6749" : "#b47b50";
  context.fillRect(x, y + 8, 24, 13);
  context.fillStyle = game.shelter ? "#d09b5f" : "#e4b675";
  context.fillRect(x + 3, y + 3, 18, 7);
  context.fillStyle = "#243540";
  context.fillRect(x + 10, y + 14, 6, 7);
  if (game.shelter) {
    context.fillStyle = "#876045";
    context.fillRect(x - 2, y + 1, 28, 4);
    context.fillRect(x, y - 2, 3, 5);
    context.fillRect(x + 23, y - 2, 3, 5);
  }
}

function drawBob(x, y) {
  context.fillStyle = "#293643";
  context.fillRect(x + 3, y, 8, 7);
  context.fillRect(x + 1, y + 3, 3, 4);
  context.fillStyle = "#d99069";
  context.fillRect(x + 4, y + 5, 7, 7);
  context.fillStyle = "#426e8a";
  context.fillRect(x + 2, y + 12, 12, 9);
  context.fillStyle = "#263b49";
  context.fillRect(x + 3, y + 21, 4, 5);
  context.fillRect(x + 10, y + 21, 4, 5);
  context.fillStyle = "#eee1b9";
  context.fillRect(x + 8, y + 23, 5, 2);
}

function drawRescueBoat(x, y) {
  context.fillStyle = "#e8e2c6";
  context.fillRect(x + 3, y, 17, 7);
  context.fillStyle = "#d9574d";
  context.fillRect(x + 5, y + 2, 4, 3);
  context.fillRect(x + 14, y + 2, 4, 3);
  context.fillStyle = "#273b4d";
  context.fillRect(x, y + 7, 24, 4);
  context.fillRect(x + 3, y + 11, 18, 2);
  context.fillStyle = "#f4d781";
  context.fillRect(x + 11, y - 4, 2, 5);
}

function drawMarker(x, y) {
  context.fillStyle = "#293746";
  context.fillRect(x - 3, y - 14, 11, 11);
  context.fillStyle = "#f2e3b4";
  context.fillRect(x - 1, y - 12, 7, 7);
  context.fillStyle = "#293746";
  context.font = "7px monospace";
  context.fillText(String(["beach", "palm", "spring", "camp"].indexOf(game.place) + 1), x + 1, y - 6);
}

function advanceTurn(message) {
  game.actionsUntilStorm -= 1;
  if (game.actionsUntilStorm > 0) return message;

  game.day += 1;
  game.actionsUntilStorm = 6;
  let stormMessage = "";

  if (game.antennaBuilt && !game.maydaySent) {
    game.antennaBuilt = false;
    game.signalStrength = 0;
    stormMessage = "The storm tears down the palm antenna.";
  }

  if (game.maydaySent) return "The coast guard has my signal. Hold tight, Bob.";

  if (!game.shelter) {
    game.health -= 1;
    if (game.health <= 0) {
      game.health = 0;
      game.gameOver = true;
      return "The storm was too much. Refresh the page to try again.";
    }
    return `${stormMessage || ""} The storm hits hard. I lost a bit of health without shelter.`.trim();
  }

  return stormMessage || "The storm rages, but my shelter holds.";
}

function getAudioContext() {
  const AudioContextType = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextType) return null;
  if (!audioContext) audioContext = new AudioContextType();
  return audioContext;
}

function playTone(frequency, duration = 0.1, type = "square") {
  const audio = getAudioContext();
  if (!audio) return;
  const oscillator = audio.createOscillator();
  const volume = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  volume.gain.setValueAtTime(0.07, audio.currentTime);
  volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
  oscillator.connect(volume);
  volume.connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + duration);
}

function playBeep() {
  playTone(760, 0.075);
}

function playStatic() {
  const audio = getAudioContext();
  if (!audio) return;
  const samples = Math.floor(audio.sampleRate * 0.22);
  const noise = audio.createBuffer(1, samples, audio.sampleRate);
  const channel = noise.getChannelData(0);
  for (let i = 0; i < samples; i += 1) channel[i] = Math.random() * 2 - 1;
  const source = audio.createBufferSource();
  const volume = audio.createGain();
  source.buffer = noise;
  volume.gain.value = 0.055;
  source.connect(volume);
  volume.connect(audio.destination);
  source.start();
}

function playSuccess() {
  playTone(660, 0.18, "sine");
  window.setTimeout(() => playTone(880, 0.26, "sine"), 150);
}

function updateRadioUI() {
  const radioActionButton = document.querySelector("#radio-action-button");
  const batteryIcon = document.querySelector("#battery-icon");
  const batteryLabel = document.querySelector("#battery-label");
  const frequencyPanel = document.querySelector("#frequency-panel");
  const confirmButton = document.querySelector("#confirm-mayday");
  const searchProgress = document.querySelector("#search-progress");

  document.querySelector("#stamina-count").textContent = `${game.stamina} / 3`;
  document.querySelector("#stamina-bar").setAttribute("aria-label", `Stamina ${game.stamina} of 3`);
  document.querySelector("#stamina-bar").querySelectorAll("i").forEach((segment, index) => {
    segment.classList.toggle("active", index < game.stamina);
  });
  document.querySelector("#radio-message").textContent = game.radioMessage;

  const batterySegments = batteryIcon.querySelectorAll("i");
  batterySegments.forEach((segment, index) => {
    segment.classList.toggle("active", index < game.batteryCharge);
  });
  const batteryState = game.batteryCharge === 0
    ? "empty"
    : game.batteryCharge === 3 ? "full" : "low";
  batteryIcon.setAttribute("aria-label", `Battery ${batteryState}`);
  batteryLabel.textContent = game.batteryCharge === 0
    ? "NO POWER"
    : game.batteryCharge === 3 ? "FULL" : "LOW";
  document.querySelector("#inventory-radio").querySelector("b").textContent = game.hasRadio ? "FOUND" : "NONE";
  document.querySelector("#inventory-battery").querySelector("b").textContent = game.batteryFound
    ? batteryLabel.textContent
    : "NONE";
  document.querySelector("#inventory-antenna").querySelector("b").textContent = game.antennaBuilt
    ? "3 BARS"
    : game.antennaWireFound ? "WIRE READY" : "DOWN";

  document.querySelector("#inventory-radio").classList.toggle("found", game.hasRadio);
  document.querySelector("#inventory-battery").classList.toggle("found", game.batteryFound && game.batteryCharge > 0);
  document.querySelector("#inventory-antenna").classList.toggle("found", game.antennaBuilt);

  document.querySelector("#signal-bars").querySelectorAll("i").forEach((bar, index) => {
    bar.classList.toggle("active", index < game.signalStrength);
  });
  document.querySelector("#signal-bars").setAttribute("aria-label", `${game.signalStrength} signal bars`);

  const objectives = [
    ["#objective-radio", game.hasRadio],
    ["#objective-power", game.radioPowered],
    ["#objective-antenna", game.antennaBuilt],
    ["#objective-mayday", game.maydaySent],
  ];
  objectives.forEach(([selector, completed]) => {
    document.querySelector(selector).classList.toggle("done", completed);
  });

  searchProgress.hidden = !game.radioSearching;
  if (game.rescueInProgress) {
    radioActionButton.textContent = "SIGNAL SENT...";
    radioActionButton.disabled = true;
  } else if (game.gameOver) {
    radioActionButton.textContent = game.rescued ? "RESCUE COMPLETE" : "NO RESPONSE";
    radioActionButton.disabled = true;
  } else if (game.radioSearching) {
    radioActionButton.textContent = "SEARCHING WRECKAGE...";
    radioActionButton.disabled = true;
  } else if (game.place === "beach" && !game.hasRadio) {
    radioActionButton.textContent = "SEARCH WRECKAGE (E)";
    radioActionButton.disabled = false;
  } else if (game.place === "beach" && game.hasRadio && game.batteryCharge < 3) {
    radioActionButton.textContent = "CHARGE RADIO (E)";
    radioActionButton.disabled = false;
  } else if (game.place === "palm" && !game.hasRadio) {
    radioActionButton.textContent = "FIND RADIO FIRST";
    radioActionButton.disabled = true;
  } else if (game.place === "palm" && !game.radioPowered) {
    radioActionButton.textContent = "POWER RADIO FIRST";
    radioActionButton.disabled = true;
  } else if (game.place === "palm" && !game.antennaBuilt) {
    radioActionButton.textContent = "RIG PALM ANTENNA (E)";
    radioActionButton.disabled = game.stamina < 2;
  } else if (game.place === "palm" && tuning?.locked) {
    radioActionButton.textContent = "FREQUENCY LOCKED";
    radioActionButton.disabled = true;
  } else if (game.place === "palm" && tuning) {
    radioActionButton.textContent = "TUNING...";
    radioActionButton.disabled = true;
  } else if (game.place === "palm" && game.antennaBuilt) {
    radioActionButton.textContent = "TUNE MAYDAY (E)";
    radioActionButton.disabled = !game.radioPowered;
  } else {
    radioActionButton.textContent = game.hasRadio ? "GO TO BEACH OR PALM" : "GO TO BEACH";
    radioActionButton.disabled = true;
  }

  frequencyPanel.hidden = !tuning;
  confirmButton.hidden = !tuning?.locked;
  document.querySelector("#frequency-track").classList.toggle("pulsing", Boolean(tuning?.windowOpen));
  document.querySelector("#tune-instructions").textContent = tuning?.locked
    ? "Frequency locked! Confirm the Mayday message."
    : "Press SPACE when the green signal window flashes (3 beats).";
  document.querySelector("#tune-progress").querySelectorAll("i").forEach((beat, index) => {
    beat.classList.toggle("active", Boolean(tuning && index < tuning.hits));
  });

  document.querySelector("#rescue-ending").hidden = !game.rescued;
  document.querySelectorAll("[data-place]").forEach((button) => {
    button.disabled = game.gameOver || game.rescueInProgress || game.radioSearching || Boolean(tuning);
  });
}

function updateUI(message) {
  document.querySelector("#food-count").textContent = game.food;
  document.querySelector("#water-count").textContent = game.water;
  document.querySelector("#wood-count").textContent = game.wood;
  document.querySelector("#health-count").textContent = game.health;
  document.querySelector("#storm-count").textContent = `${game.actionsUntilStorm} ${game.actionsUntilStorm === 1 ? "action" : "actions"} away`;
  document.querySelector("#day-marker").textContent = `DAY ${game.day}`;
  document.querySelector("#shelter-status").textContent = `Shelter: ${game.shelter ? "built" : "none"}`;
  document.querySelector("#place-title").textContent = places[game.place].title;
  document.querySelector("#place-description").textContent = places[game.place].description;
  document.querySelector("#action-button").textContent = places[game.place].action;
  document.querySelector("#action-button").disabled = game.gameOver || game.rescueInProgress || game.radioSearching || Boolean(tuning);
  if (message) document.querySelector("#game-message").textContent = message;

  const warning = game.rescued
    ? "RESCUED!"
    : game.rescueInProgress
      ? "MAYDAY SENT!"
    : game.actionsUntilStorm <= 2 && !game.gameOver
      ? `STORM IN ${game.actionsUntilStorm} ${game.actionsUntilStorm === 1 ? "ACTION" : "ACTIONS"}`
      : game.gameOver ? "BOB NEEDS HELP" : "";
  document.querySelector("#storm-banner").textContent = warning;
  updateRadioUI();
  drawScene();
}

function findRadio() {
  if (game.place !== "beach" || game.hasRadio || game.radioSearching || game.gameOver) return;

  game.radioSearching = true;
  game.radioMessage = "Rummaging through wreckage... my leg is not helping.";
  updateUI("I found something in the wreckage. Let's hope it isn't another coconut.");
  const progress = document.querySelector("#search-progress");
  const startedAt = Date.now();
  const searchDuration = 2200;
  const timer = window.setInterval(() => {
    progress.value = Math.min(100, ((Date.now() - startedAt) / searchDuration) * 100);
    if (progress.value < 100) return;

    window.clearInterval(timer);
    progress.value = 0;
    game.radioSearching = false;
    game.hasRadio = true;
    game.batteryFound = true;
    game.antennaWireFound = true;
    game.radioMessage = "A marine radio, a dead battery, and some wire. Not bad for a beach day.";
    playStatic();
    updateUI(advanceTurn("This radio's dead. At least the battery and wire survived."));
  }, 50);
}

function chargeRadio() {
  if (game.place !== "beach" || !game.hasRadio || game.batteryCharge >= 3 || game.gameOver) return;
  game.batteryCharge = Math.min(3, game.batteryCharge + 1);
  game.radioPowered = game.batteryCharge > 0;
  game.radioMessage = game.batteryCharge === 3
    ? "Battery's full. Let's get that antenna up."
    : "Hand-cranking the salvaged battery takes a turn.";
  playBeep();
  updateUI(advanceTurn(game.batteryCharge === 3 ? "The radio crackles to life." : "One bar of power. Keep cranking."));
}

function buildAntenna() {
  if (game.place !== "palm" || !game.hasRadio || !game.radioPowered || game.antennaBuilt || game.gameOver) return;
  if (!game.antennaWireFound || game.stamina < 2) {
    updateUI("My leg needs a breather before I climb.");
    return;
  }

  game.stamina -= 2;
  game.antennaBuilt = true;
  game.signalStrength = 3;
  game.radioMessage = "Wire's rigged to the palm. The signal is looking good.";
  updateUI(advanceTurn("Ow. The broken leg cost me two stamina, but the antenna is up."));
}

function clearTuning() {
  if (tuning?.timeoutId) window.clearTimeout(tuning.timeoutId);
  tuning = null;
}

function failTuning() {
  if (!tuning) return;
  clearTuning();
  game.batteryCharge = Math.max(0, game.batteryCharge - 1);
  game.radioPowered = game.batteryCharge > 0;
  game.radioMessage = game.radioPowered
    ? "Just static. No response; the failed call drained a battery bar."
    : "Just static. No response, and the battery is dead.";
  playStatic();
  updateUI(advanceTurn(game.radioMessage));
}

function pulseTuning() {
  if (!tuning || tuning.locked) return;
  tuning.hit = false;
  tuning.windowOpen = true;
  playBeep();
  updateRadioUI();
  tuning.timeoutId = window.setTimeout(() => {
    if (tuning && !tuning.hit) failTuning();
  }, 380);
}

function registerTuneHit() {
  if (!tuning || tuning.locked) return;
  if (!tuning.windowOpen) {
    failTuning();
    return;
  }

  tuning.hit = true;
  tuning.windowOpen = false;
  tuning.hits += 1;
  window.clearTimeout(tuning.timeoutId);
  playTone(520 + tuning.hits * 110, 0.08);

  if (tuning.hits === 3) {
    tuning.locked = true;
    game.radioMessage = "Frequency locked. One more button press and we're out of here.";
    updateUI("I have a signal! Time to make this count.");
    return;
  }

  updateRadioUI();
  tuning.timeoutId = window.setTimeout(pulseTuning, 450);
}

function startTuning() {
  if (game.place !== "palm" || !game.antennaBuilt || !game.radioPowered || game.gameOver || tuning) return;
  tuning = { hits: 0, hit: false, windowOpen: false, locked: false, timeoutId: null };
  game.radioMessage = "Listen for the beeps. Hit SPACE on the green flash.";
  updateUI("The antenna is humming. Let's tune this thing.");
  tuning.timeoutId = window.setTimeout(pulseTuning, 650);
}

function sendMayday() {
  if (!tuning?.locked || !game.radioPowered || !game.antennaBuilt || game.gameOver) return;
  clearTuning();
  game.maydaySent = true;
  game.rescueInProgress = true;
  game.radioMessage = "KRRRSSSHHH... a voice is coming through!";
  playStatic();
  advanceTurn("KRRRSSSHHH...");
  updateUI("KRRRSSSHHH...");
  const messageBar = document.querySelector(".message-bar");
  messageBar.classList.add("static-effect");

  window.setTimeout(() => {
    game.rescueInProgress = false;
    game.rescued = true;
    game.gameOver = true;
    game.radioMessage = "This is the coast guard, we have your signal. Hold tight, Bob.";
    messageBar.classList.remove("static-effect");
    messageBar.classList.add("voice-arrival");
    playSuccess();
    updateUI("This is the coast guard, we have your signal. Hold tight, Bob.");
  }, 900);
}

function radioAction() {
  if (game.gameOver || game.rescueInProgress || game.radioSearching) return;
  if (game.place === "beach" && !game.hasRadio) {
    findRadio();
  } else if (game.place === "beach" && game.hasRadio && game.batteryCharge < 3) {
    chargeRadio();
  } else if (game.place === "palm" && game.hasRadio && game.radioPowered && !game.antennaBuilt) {
    buildAntenna();
  } else if (game.place === "palm" && game.antennaBuilt) {
    startTuning();
  }
}

function takeAction() {
  if (game.gameOver || game.rescueInProgress || game.radioSearching) return;

  const result = places[game.place].collect();
  if (result === "I need three pieces of wood first." || result === "My shelter is ready for the storm.") {
    updateUI(result);
    return;
  }

  updateUI(advanceTurn(result));
}

document.querySelectorAll("[data-place]").forEach((button) => {
  button.addEventListener("click", () => {
    if (game.gameOver || game.rescueInProgress || game.radioSearching) return;
    game.place = button.dataset.place;
    document.querySelectorAll("[data-place]").forEach((item) => {
      item.setAttribute("aria-pressed", String(item === button));
    });
    updateUI(`I made it to the ${places[game.place].title.toLowerCase()}.`);
  });
});

document.querySelector("#action-button").addEventListener("click", takeAction);
document.querySelector("#radio-action-button").addEventListener("click", radioAction);
document.querySelector("#confirm-mayday").addEventListener("click", sendMayday);

document.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  if (event.key.toLowerCase() === "e") {
    event.preventDefault();
    radioAction();
  } else if (event.code === "Space" && tuning && !tuning.locked) {
    event.preventDefault();
    registerTuneHit();
  } else if (event.key === "Enter" && tuning?.locked) {
    event.preventDefault();
    sendMayday();
  }
});

updateUI("I should gather what I can before the storm arrives.");
