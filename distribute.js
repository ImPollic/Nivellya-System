
const tables = {
  hp: [
    [25,32,38,44,50],
    [32,40,48,56,65],
    [40,50,60,70,80],
    [48,60,72,85,90],
    [55,68,80,90,100]
  ],
  atk: [
    [7,9,11,13,15],
    [11,14,17,20,23],
    [15,19,23,27,31],
    [19,24,29,34,39],
    [23,29,35,41,47]
  ],
  def: [
    [6,8,10,12,14],
    [10,13,16,19,22],
    [14,18,22,26,30],
    [18,23,28,33,38],
    [22,28,34,40,46]
  ],
  wis: [
    [9,11,13,15,17],
    [13,17,21,25,29],
    [17,22,27,32,37],
    [22,28,34,40,46],
    [27,34,41,48,55]
  ],
  agi: [
    [6,7,8,9,10],
    [8,9,10,11,12],
    [11,13,15,17,19],
    [14,16,18,20,22],
    [17,19,21,23,25]
  ],
  reflex: [
    [18,18,17,17,17],
    [18,17,17,16,16],
    [17,17,16,16,15],
    [17,16,16,15,15],
    [16,16,15,15,15]
  ],
  dex: [
    [18,18,17,17,17],
    [18,17,17,16,16],
    [17,17,16,16,15],
    [17,16,16,15,14],
    [16,15,15,14,13]
  ]
}

function base(name) {
  return +document.querySelector(`input[name="${name}"]:checked`).value - 1
}

function level() {
  const input = document.getElementById("lvl-attacker")
  let v = +input.value
  if (v < 1) v = 1
  if (v > 5) v = 5
  input.value = v
  return v - 1
}

function apply(prefix) {
  const lvl = level()
  document.getElementById(`hp-${prefix}`).value     = tables.hp[base("base-vida")][lvl]
  document.getElementById(`atk-${prefix}`).value    = tables.atk[base("base-ataque")][lvl]
  document.getElementById(`def-${prefix}`).value    = tables.def[base("base-defesa")][lvl]
  document.getElementById(`wis-${prefix}`).value    = tables.wis[base("base-sabedoria")][lvl]
  document.getElementById(`agi-${prefix}`).value    = tables.agi[base("base-agi")][lvl]
  document.getElementById(`reflex-${prefix}`).value = tables.reflex[base("base-reflexo")][lvl]
  document.getElementById(`dex-${prefix}`).value    = tables.dex[base("base-destreza")][lvl]
}

const buttons = document.querySelectorAll(".converter-buttons button")
buttons[0].addEventListener("click", () => apply("attacker"))
buttons[1].addEventListener("click", () => apply("defender"))

const MAX_TOTAL = 21
let lastValid = new Map()

function totalPoints() {
  return [...document.querySelectorAll('.converter-section input[type="radio"]:checked')]
    .reduce((s, r) => s + Number(r.value), 0)
}

document.querySelectorAll('.converter-section .radio-group').forEach(group => {
  const checked = group.querySelector('input:checked')
  lastValid.set(group, checked.value)
})

document.querySelectorAll('.converter-section input[type="radio"]').forEach(radio => {
  radio.addEventListener('change', () => {
    const group = radio.closest('.radio-group')
    if (totalPoints() > MAX_TOTAL) {
      radio.checked = false
      group.querySelector(`input[value="${lastValid.get(group)}"]`).checked = true
      return
    }
    lastValid.set(group, radio.value)
  })
})

document.getElementById("lvl-attacker").addEventListener("change", level)

document.getElementById("resetar-conversor").addEventListener("click", () => {
  const converter = document.querySelector(".converter-section")
  converter.querySelector("#lvl-attacker").value = 1
  converter.querySelectorAll('input[type="radio"]').forEach(r => {
    r.checked = r.value === "3"
  })
  converter.querySelectorAll('.radio-group').forEach(group => {
    lastValid.set(group, "3")
  })
})

