(function () {
  if (window.__catCalculatorLoaded) {
    const existingPanel = document.querySelector("#cat-calculator-root .cat-calc");
    const existingLauncher = document.querySelector("#cat-calculator-root .cat-calc-launcher");
    if (existingPanel) existingPanel.hidden = false;
    if (existingLauncher) existingLauncher.classList.remove("is-visible");
    window.dispatchEvent(new CustomEvent("cat-calculator-show"));
    return;
  }
  window.__catCalculatorLoaded = true;

  const root = document.createElement("div");
  root.id = "cat-calculator-root";
  root.innerHTML = `
    <section class="cat-calc" aria-label="CAT Calculator">
      <div class="cat-calc__titlebar">
        <span>Calculator</span>
        <div class="cat-calc__window-actions">
          <button class="cat-calc__window-button" type="button" data-window="minimize" title="Minimize">-</button>
          <button class="cat-calc__window-button" type="button" data-window="close" title="Hide">x</button>
        </div>
      </div>
      <div class="cat-calc__body">
        <input class="cat-calc__history" readonly type="text" aria-label="Expression">
        <div class="cat-calc__display-wrap">
          <input class="cat-calc__display" readonly type="text" aria-label="Result" value="0">
          <span class="cat-calc__memory">M</span>
        </div>
        <div class="cat-calc__row">
          <button class="cat-calc__button" data-action="mc" type="button">MC</button>
          <button class="cat-calc__button" data-action="mr" type="button">MR</button>
          <button class="cat-calc__button" data-action="ms" type="button">MS</button>
          <button class="cat-calc__button" data-action="m-plus" type="button">M+</button>
          <button class="cat-calc__button" data-action="m-minus" type="button">M-</button>
        </div>
        <div class="cat-calc__row cat-calc__row--four">
          <button class="cat-calc__button cat-calc__button--danger" data-action="backspace" type="button">&larr;</button>
          <button class="cat-calc__button cat-calc__button--danger" data-action="clear" type="button">C</button>
          <button class="cat-calc__button cat-calc__button--danger" data-action="sign" type="button">+/-</button>
          <button class="cat-calc__button" data-action="sqrt" type="button">&radic;</button>
        </div>
        <div class="cat-calc__row">
          <button class="cat-calc__button" data-number="7" type="button">7</button>
          <button class="cat-calc__button" data-number="8" type="button">8</button>
          <button class="cat-calc__button" data-number="9" type="button">9</button>
          <button class="cat-calc__button" data-operator="/" type="button">/</button>
          <button class="cat-calc__button" data-operator="%" type="button">%</button>
        </div>
        <div class="cat-calc__row">
          <button class="cat-calc__button" data-number="4" type="button">4</button>
          <button class="cat-calc__button" data-number="5" type="button">5</button>
          <button class="cat-calc__button" data-number="6" type="button">6</button>
          <button class="cat-calc__button" data-operator="*" type="button">*</button>
          <button class="cat-calc__button" data-action="inverse" type="button">1/x</button>
        </div>
        <div class="cat-calc__row">
          <button class="cat-calc__button" data-number="1" type="button">1</button>
          <button class="cat-calc__button" data-number="2" type="button">2</button>
          <button class="cat-calc__button" data-number="3" type="button">3</button>
          <button class="cat-calc__button" data-operator="-" type="button">-</button>
        </div>
        <div class="cat-calc__row cat-calc__row--last">
          <button class="cat-calc__button" data-number="0" type="button">0</button>
          <button class="cat-calc__button" data-number="." type="button">.</button>
          <button class="cat-calc__button" data-operator="+" type="button">+</button>
          <button class="cat-calc__button cat-calc__button--equals" data-action="equals" type="button">=</button>
        </div>
      </div>
    </section>
    <button class="cat-calc-launcher" type="button" title="Show CAT Calculator">CAT</button>
  `;
  document.documentElement.appendChild(root);

  const panel = root.querySelector(".cat-calc");
  const launcher = root.querySelector(".cat-calc-launcher");
  const titlebar = root.querySelector(".cat-calc__titlebar");
  const display = root.querySelector(".cat-calc__display");
  const history = root.querySelector(".cat-calc__history");
  const memoryFlag = root.querySelector(".cat-calc__memory");

  const state = {
    current: "0",
    stored: null,
    operator: null,
    waitingForNext: false,
    memory: 0
  };

  function formatNumber(value) {
    if (!Number.isFinite(value)) return "Math Error";
    if (Object.is(value, -0)) return "0";
    const abs = Math.abs(value);
    if (abs !== 0 && (abs < 0.00000001 || abs > 100000000)) {
      return Number(value.toPrecision(8)).toString();
    }
    return Number(value.toFixed(8)).toString();
  }

  function numericValue() {
    return Number.parseFloat(state.current) || 0;
  }

  function render() {
    display.value = state.current;
    memoryFlag.classList.toggle("is-visible", state.memory !== 0);
  }

  function inputDigit(digit) {
    if (state.current === "Math Error" || state.waitingForNext) {
      state.current = digit === "." ? "0." : digit;
      state.waitingForNext = false;
      render();
      return;
    }

    if (digit === "." && state.current.includes(".")) return;
    if (state.current.length >= 9) return;

    state.current = state.current === "0" && digit !== "." ? digit : state.current + digit;
    render();
  }

  function calculate(first, operator, second) {
    switch (operator) {
      case "+": return first + second;
      case "-": return first - second;
      case "*": return first * second;
      case "/": return second === 0 ? Number.NaN : first / second;
      case "%": return (first / 100) * second;
      default: return second;
    }
  }

  function chooseOperator(operator) {
    const input = numericValue();

    if (state.operator && !state.waitingForNext) {
      const result = calculate(state.stored, state.operator, input);
      state.current = formatNumber(result);
      state.stored = Number.parseFloat(state.current);
    } else {
      state.stored = input;
    }

    state.operator = operator;
    state.waitingForNext = true;
    history.value = `${state.current}${operator}`;
    render();
  }

  function clearAll() {
    state.current = "0";
    state.stored = null;
    state.operator = null;
    state.waitingForNext = false;
    history.value = "";
    render();
  }

  function equals() {
    if (!state.operator || state.stored === null) return;
    const input = numericValue();
    history.value = `${state.stored}${state.operator}${state.current}`;
    state.current = formatNumber(calculate(state.stored, state.operator, input));
    state.stored = null;
    state.operator = null;
    state.waitingForNext = true;
    render();
  }

  function unary(action) {
    const input = numericValue();
    let result = input;

    if (action === "sign") result = -input;
    if (action === "sqrt") result = input < 0 ? Number.NaN : Math.sqrt(input);
    if (action === "inverse") result = input === 0 ? Number.NaN : 1 / input;

    state.current = formatNumber(result);
    history.value = action === "sqrt" ? `sqrt(${input})` : history.value;
    state.waitingForNext = true;
    render();
  }

  root.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;

    const number = target.dataset.number;
    const operator = target.dataset.operator;
    const action = target.dataset.action || target.dataset.window;

    if (number) inputDigit(number);
    if (operator) chooseOperator(operator);
    if (action === "equals") equals();
    if (action === "clear") clearAll();
    if (action === "backspace" && !state.waitingForNext) {
      state.current = state.current.length > 1 ? state.current.slice(0, -1) : "0";
      render();
    }
    if (["sign", "sqrt", "inverse"].includes(action)) unary(action);
    if (action === "ms") state.memory = numericValue();
    if (action === "mc") state.memory = 0;
    if (action === "mr") state.current = formatNumber(state.memory);
    if (action === "m-plus") state.memory += numericValue();
    if (action === "m-minus") state.memory -= numericValue();
    if (action === "minimize" || action === "close") hidePanel();
    if (target === launcher) showPanel();

    render();
  });

  function hidePanel() {
    panel.hidden = true;
    launcher.classList.add("is-visible");
  }

  function showPanel() {
    panel.hidden = false;
    launcher.classList.remove("is-visible");
  }

  function togglePanel() {
    if (panel.hidden) showPanel();
    else hidePanel();
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "CAT_CALCULATOR_TOGGLE") togglePanel();
    if (message?.type === "CAT_CALCULATOR_SHOW") showPanel();
    sendResponse({ ok: true });
  });
  window.addEventListener("cat-calculator-toggle", togglePanel);
  window.addEventListener("cat-calculator-show", showPanel);

  let drag = null;
  titlebar.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button")) return;
    const rect = root.getBoundingClientRect();
    drag = {
      pointerId: event.pointerId,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top
    };
    titlebar.setPointerCapture(event.pointerId);
  });

  titlebar.addEventListener("pointermove", (event) => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    const nextLeft = Math.min(window.innerWidth - 48, Math.max(0, event.clientX - drag.offsetX));
    const nextTop = Math.min(window.innerHeight - 48, Math.max(0, event.clientY - drag.offsetY));
    root.style.left = `${nextLeft}px`;
    root.style.top = `${nextTop}px`;
    root.style.right = "auto";
  });

  titlebar.addEventListener("pointerup", () => {
    drag = null;
  });

  render();
})();
