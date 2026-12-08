const stageLights = document.querySelectorAll('.stage-light');
const launchBtn = document.querySelector('.launch-btn');
const message = document.querySelector('.message');
const messageTextBox = document.querySelector('.message-text');
let messageText = '';

let lightsDelay = null;
let isGreenLightOn = false;
let isRedLightOn = false;
// ---------------------------------
// Button Functions
// ---------------------------------

launchBtn.addEventListener('contextmenu', (e) => e.preventDefault());
launchBtn.addEventListener('pointerdown', handlePointerDown);
launchBtn.addEventListener('pointerup', stopLights);

function handlePointerDown(e) {
  e.preventDefault();
  startGame();
}

// ---------------------------------
// Game States Function
// ---------------------------------

function startGame() {

  if (messageIsOpen) return;

  if (isRedLightOn || isGreenLightOn) {
    restartGame();
  }

  setTimeout(() => {
    stageLights.forEach((light) => {
      light.classList.add('lights-on');
    });
  }, 300);

  setTimeout(() => {
    toggleLights();
  }, 1000);
}

// Resets the game to its initial state
function restartGame() {
  clearInterval(lightsDelay);
  lightsDelay = null;
  isGreenLightOn = false;
  isRedLightOn = false;

  stageLights.forEach((light) => {
    light.classList.remove('lights-on');
  });
  document
    .querySelectorAll('[data-tree-lights].lights-on')
    .forEach((section) => {
      section.classList.remove('lights-on');
    });
}

let messageIsOpen = false;

function stopInteractions() {
  messageIsOpen = true;
  launchBtn.disabled = true;
  launchBtn.removeEventListener('pointerdown', handlePointerDown);
  launchBtn.removeEventListener('pointerup', stopLights);
  console.log('Tirou');
}

function startInteractions() {
  messageIsOpen = false;
  launchBtn.disabled = false;
  launchBtn.addEventListener('pointerdown', handlePointerDown);
  launchBtn.addEventListener('pointerup', stopLights);
  console.log('Colocou');
}


// ---------------------------------
// Message Box Functions
// ---------------------------------

function handleMessageEnd(event) {
  // Only react when the animation on `message` itself finishes
  if (event.target !== message) return;

  message.classList.remove('open');
  message.removeEventListener('animationend', handleMessageEnd);
  startInteractions();
}

function showHideMessage(text) {
  stopInteractions();
  messageTextBox.textContent = text;

  // Make sure we don't have an old listener waiting around
  message.removeEventListener('animationend', handleMessageEnd);

  // Restart the open-and-close animation cleanly
  message.classList.remove('open');
  message.classList.add('open');

  message.addEventListener('animationend', handleMessageEnd);
}

// ---------------------------------
// Lights Functions
// ---------------------------------

//  Stops the lights and checks if the green light was on or not. If the green light was on, it stops the timer. If not, it turns on the red light and resets the game.
function stopLights() {
  clearInterval(lightsDelay);
  lightsDelay = null;

  if (isGreenLightOn) {
    stopTimer();
    showHideMessage(messageText);
    return;
  } else {
    isRedLightOn = true;
    messageText = 'Queimou!';
    showHideMessage(messageText);
    stageLights.forEach((light) => {
      light.classList.remove('lights-on');
    });

    document
      .querySelectorAll('[data-tree-lights].lights-on')
      .forEach((section) => {
        section.classList.remove('lights-on');
      });

    const redLight = document.querySelector('[data-tree-lights="red"]');
    redLight.classList.add('lights-on');

    return;
  }
}

// Turn the lights on one by one with a delay. If the green light is on, it starts the timer. If the red light is on, it stops the lights and resets the game.
function toggleLights() {
  clearInterval(lightsDelay);
  let counter = 0;

  lightsDelay = setInterval(() => {
    const light = document.querySelector('[data-tree-lights]:not(.lights-on)');

    const greenLight = light.getAttribute('data-tree-lights') === 'green';

    if (counter >= 4) {
      clearInterval(lightsDelay);
      return;
    }

    if (isRedLightOn) {
      clearInterval(lightsDelay);
      return;
    }
    if (greenLight) {
      startTimer();
      isGreenLightOn = true;
    }

    light.classList.add('lights-on');
    counter++;
  }, 500);
}

// ---------------------------------
// Timer Functions
// ---------------------------------

let startTime = 0;
let isRunning = false;

// Formats the time in milliseconds to a string with seconds and milliseconds
function formatTime(ms) {
  const totalMs = Math.max(0, Math.round(ms));

  const seconds = Math.floor(totalMs / 1000);

  const millis = totalMs % 1000;

  return `${seconds}.${String(millis).padStart(3, '0')}s`;
}

// Starts the timer by recording the current time and setting the isRunning flag to true. If the timer is already running, it does nothing.
function startTimer() {
  if (isRunning) return;
  startTime = performance.now();
  isRunning = true;
}

// Stops the timer by calculating the elapsed time since it was started, setting the isRunning flag to false, and logging the formatted race time. If the timer is not running, it returns .
function stopTimer() {
  if (!isRunning) return 0;

  const finalTimeMs = performance.now() - startTime;
  isRunning = false;

  messageText = formatTime(finalTimeMs);
  return messageText;
}
