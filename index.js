const typeChart = {
  fantasmagorico: { fantasmagorico: 1, abissal: 2, angelical: 0.5, bestial: 1, vital: 0 },
  abissal: { fantasmagorico: 1, abissal: 0.5, angelical: 2, bestial: 1, vital: 2 },
  angelical: { fantasmagorico: 2, abissal: 2, angelical: 0.5, bestial: 1, vital: 1 },
  bestial: { fantasmagorico: 1, abissal: 0.5, angelical: 1, bestial: 1, vital: 2 },
  vital: { fantasmagorico: 2, abissal: 1, angelical: 0.5, bestial: 2, vital: 1 }
}

function rollD20() {
  return Math.floor(Math.random() * 20) + 1
}

function animateDamage(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;

  el.animate([
    { transform: 'translateX(0px)', backgroundColor: 'white' },
    { transform: 'translateX(-5px)', backgroundColor: '#ffcccc' },
    { transform: 'translateX(5px)', backgroundColor: '#ffcccc' },
    { transform: 'translateX(-5px)', backgroundColor: '#ffcccc' },
    { transform: 'translateX(5px)', backgroundColor: '#ffcccc' },
    { transform: 'translateX(0px)', backgroundColor: 'white' }
  ], {
    duration: 300,
    iterations: 1
  });
}

function toggleInputs(disabled) {
  const elements = document.querySelectorAll("input, select, .btn-invert, .btn-reset, .btn-attack")
  elements.forEach(el => {
    el.disabled = disabled
    if (disabled) {
      el.style.opacity = "0.7"
      el.style.cursor = "not-allowed"
    } else {
      el.style.opacity = "1"
      el.style.cursor = "default"
    }
  })
}

async function log(text, delay = 15) {
  const logBox = document.getElementById("battle-log")
  const p = document.createElement("p")
  logBox.appendChild(p)
  for (let i = 0; i < text.length; i++) {
    p.textContent += text[i]
    logBox.scrollTop = logBox.scrollHeight
    await new Promise(res => setTimeout(res, delay))
  }
}

function getCharacter(prefix) {
  const header = document.querySelector(`.character-card.${prefix} h2`)
  const name = header && header.textContent ? header.textContent.trim() : (prefix === "attacker" ? "Atacante" : "Defensor")
  return {
    name,
    hp: +document.getElementById(`hp-${prefix}`).value,
    atk: +document.getElementById(`atk-${prefix}`).value,
    def: +document.getElementById(`def-${prefix}`).value,
    wis: +document.getElementById(`wis-${prefix}`).value,
    agi: +document.getElementById(`agi-${prefix}`).value,
    reflex: +document.getElementById(`reflex-${prefix}`).value,
    dex: +document.getElementById(`dex-${prefix}`).value,
    type: document.getElementById(`type-${prefix}`).value,
    prefix: prefix
  }
}

async function executeAttack(attacker, defender, isPhysical) {
  await log(`⚔️ ${attacker.name} utiliza um golpe ${isPhysical ? 'FÍSICO' : 'ESPECIAL'}!`)
  
  const d20Esquiva = rollD20()
  await log(`🎲 d20 de Precisão: ${d20Esquiva} vs Reflexo alvo: ${defender.reflex}`)

  if (d20Esquiva >= defender.reflex) {
    await log(`🛡️ ESQUIVA! ${defender.name} evadiu o ataque com sucesso!`)
    return false
  }

  const atkStat = isPhysical ? attacker.atk : attacker.wis
  const defStat = isPhysical ? defender.def : defender.wis
  const multiplier = typeChart[attacker.type][defender.type]

  if (multiplier === 0) {
    await log(`🚫 IMUNIDADE! O tipo ${attacker.type} não afeta o tipo ${defender.type}.`)
    return false
  }

  const d20Dano = rollD20()
  let damage = ((atkStat * 1.3) + (d20Dano) - (defStat * 0.6)) * multiplier
  
  if (multiplier > 1) await log("🔥 É SUPEREFETIVO!")
  if (multiplier < 1 && multiplier > 0) await log("🛡️ Não foi muito efetivo...")

  const critRoll = rollD20()
  if (critRoll >= attacker.dex) {
    await log(`💥 CRÍTICO! (d20: ${critRoll})`)
    damage *= 2
  }

  const finalDamage = Math.max(1, Math.floor(damage))
  defender.hp = Math.max(0, defender.hp - finalDamage)
  
  animateDamage(`hp-${defender.prefix}`);
  document.getElementById(`hp-${defender.prefix}`).value = defender.hp
  await log(`💥 Dano causado: ${finalDamage} | HP restante de ${defender.name}: ${defender.hp}`)
  
  return defender.hp <= 0
}

document.querySelector(".btn-attack").addEventListener("click", async () => {
  const typeSelect = document.getElementById("attack-type-attacker")
  
  toggleInputs(true)
  document.getElementById("battle-log").innerHTML = ""

  let p1 = getCharacter("attacker")
  let p2 = getCharacter("defender")
  const p1IsPhysical = typeSelect.value === "fisico"

  let first, second, fPhys, sPhys

  if (p1.agi >= p2.agi) {
    [first, second, fPhys] = [p1, p2, p1IsPhysical]
    sPhys = (second.atk - first.def) >= (second.wis - first.wis)
    await log(`⚡ ${first.name} é mais ágil e toma a frente!`)
  } else {
    [first, second, sPhys] = [p2, p1, p1IsPhysical]
    fPhys = (first.atk - second.def) >= (first.wis - second.wis)
    await log(`⚡ ${first.name} interceptou o ataque e golpeia primeiro!`)
  }

  const firstKilled = await executeAttack(first, second, fPhys)

  if (firstKilled) {
    await log(`🏆 VITÓRIA FATAL! ${first.name.toUpperCase()} VENCEU O COMBATE!`)
  } else {
    await log(`🔄 O embate continua! ${second.name} prepara o contra-ataque...`)
    const secondKilled = await executeAttack(second, first, sPhys)
    
    if (secondKilled) {
      await log(`🏆 VITÓRIA FATAL! ${second.name.toUpperCase()} VENCEU O COMBATE!`)
    } else {
      await log("⚖️ O turno encerra. Preparem-se!")
    }
  }

  toggleInputs(false)
})

document.querySelectorAll(".btn-invert")[0].addEventListener("click", () => {
  const fields = ["hp", "atk", "def", "wis", "agi", "reflex", "dex", "type"]
  fields.forEach(f => {
    const a = document.getElementById(`${f}-attacker`)
    const d = document.getElementById(`${f}-defender`)
    if (a && d) [a.value, d.value] = [d.value, a.value]
  })
})

document.querySelector(".button-container .btn-reset").addEventListener("click", () => {
  // limpa log
  document.getElementById("battle-log").innerHTML = ""

  document
    .querySelectorAll(".attacker input, .defender input")
    .forEach(i => {
      if (i.type === "number") i.value = i.defaultValue
    })

  document
    .querySelectorAll(".attacker select, .defender select")
    .forEach(s => s.selectedIndex = 0)
})
