// tobattle.js — permite selecionar personagens na área inferior e atribuí-los como Atacante/Defensor

(function(){
  const chars = [
    // Valores base (1-5) que somam 21 — usados para marcar os rádios do conversor
    { name: 'Lyra', type: 'angelical', bases: { 'base-ataque':4, 'base-sabedoria':4, 'base-defesa':2, 'base-vida':3, 'base-reflexo':2, 'base-destreza':3, 'base-agi':3 } },
    { name: 'Rogerio', type: 'bestial', bases: { 'base-ataque':3, 'base-sabedoria':2, 'base-defesa':4, 'base-vida':4, 'base-reflexo':2, 'base-destreza':3, 'base-agi':3 } }
  ]

  let selectedIndex = null
  let attackerAssigned = null
  let defenderAssigned = null
  const skipInputChange = { attacker: false, defender: false }

  const cardEls = document.querySelectorAll('.down-section-main-chac')
  cardEls.forEach((el, i) => {
    // ensure position:relative for badge
    el.style.position = 'relative'
    el.addEventListener('click', () => selectCard(i))
  })

  function selectCard(i) {
    if (selectedIndex === i) {
      // toggle off
      cardEls[i].classList.remove('selected')
      selectedIndex = null
      return
    }
    cardEls.forEach((c, idx) => c.classList.toggle('selected', idx === i))
    selectedIndex = i
    // when selecting a card, reset the distribution area to defaults
    if (typeof resetConverterSelection === 'function') resetConverterSelection()
  }

  function setConverterBases(bases) {
    // bases: object with keys matching radio names and values 1-5
    const toDispatch = []
    Object.entries(bases).forEach(([name, v]) => {
      const radio = document.querySelector(`input[name="${name}"][value="${v}"]`)
      if (radio) {
        radio.checked = true
        toDispatch.push(radio)
      }
    })
    // dispatch change events after all radios are set to avoid transient totals > MAX_TOTAL
    toDispatch.forEach(r => r.dispatchEvent(new Event('change', { bubbles: true })))
    // update lastValid map in distribute.js if present
    if (window.lastValid && typeof window.lastValid.set === 'function') {
      document.querySelectorAll('.converter-section .radio-group').forEach(group => {
        const checked = group.querySelector('input:checked')
        if (checked) window.lastValid.set(group, checked.value)
      })
    }
  }
  function resetConverterSelection() {
    // reset all radio groups to default value '3'
    document.querySelectorAll('.converter-section .radio-group').forEach(group => {
      const radio = group.querySelector('input[value="3"]')
      if (radio) {
        radio.checked = true
        radio.dispatchEvent(new Event('change', { bubbles: true }))
      }
    })
  }
  function lockRoleInputs(prefix, locked) {
    const card = document.querySelector(`.character-card.${prefix}`)
    if (!card) return
    card.querySelectorAll('input, select').forEach(i => {
      // keep attack type select editable for attacker even when the role inputs are locked
      if (prefix === 'attacker' && i.id === 'attack-type-attacker') {
        // do not change disabled state here; it will be controlled by toggleInputs during the turn
        return
      }
      i.disabled = locked
      i.style.opacity = locked ? '0.7' : '1'
      i.style.cursor = locked ? 'not-allowed' : 'default'
    })
  }

  function updateHeader(prefix, name) {
    const h = document.querySelector(`.character-card.${prefix} h2`)
    if (!h) return
    h.textContent = name || (prefix === 'attacker' ? 'Atacante' : 'Defensor')
  }

  function clearBadgeFromCard(idx) {
    const c = cardEls[idx]
    if (!c) return
    c.classList.remove('assigned-attacker','assigned-defender')
    const old = c.querySelector('.assigned-badge')
    if (old) old.remove()
  }

  function setAssignment(prefix, cardIndex) {
    const current = prefix === 'attacker' ? attackerAssigned : defenderAssigned

    // unassign if requested or toggle
    if (cardIndex === null || current === cardIndex) {
      if (current !== null) {
        clearBadgeFromCard(current)
        if (prefix === 'attacker') attackerAssigned = null
        else defenderAssigned = null
        updateHeader(prefix, null)
        lockRoleInputs(prefix, false)
      }
      return
    }

    // if this card is assigned to the other role, remove from there first
    if (attackerAssigned === cardIndex) setAssignment('attacker', null)
    if (defenderAssigned === cardIndex) setAssignment('defender', null)

    // remove any previous badge for this prefix
    if (current !== null) clearBadgeFromCard(current)

    // apply converter bases and level, then fill fields
    const selected = chars[cardIndex]
    setConverterBases(selected.bases)
    const lvlInput = document.getElementById('levelpersonagens')
    const level = Number(lvlInput && lvlInput.value) || 1
    const lvlAtt = document.getElementById('lvl-attacker')
    if (lvlAtt) lvlAtt.value = level
    if (typeof apply === 'function') {
      // avoid reacting to the programmatic changes we are about to make
      skipInputChange[prefix] = true
      try {
        apply(prefix)
        // set the type select to the character's type (avoid triggering unassign)
        const typeEl = document.getElementById(`type-${prefix}`)
        if (typeEl && selected.type) {
          typeEl.value = selected.type
          typeEl.dispatchEvent(new Event('change', { bubbles: true }))
        }
      } finally {
        setTimeout(() => { skipInputChange[prefix] = false }, 50)
      }
    }

    // create badge and attach
    const badge = document.createElement('div')
    badge.className = 'assigned-badge'
    badge.textContent = prefix === 'attacker' ? 'Atacante' : 'Defensor'
    badge.dataset.role = prefix
    badge.addEventListener('click', e => { e.stopPropagation(); setAssignment(prefix, null) })

    const targetCard = cardEls[cardIndex]
    targetCard.classList.add(prefix === 'attacker' ? 'assigned-attacker' : 'assigned-defender')
    targetCard.appendChild(badge)

    // update header and lock inputs
    updateHeader(prefix, selected.name)
    lockRoleInputs(prefix, true)

    if (prefix === 'attacker') attackerAssigned = cardIndex
    else defenderAssigned = cardIndex

    // visual flash on filled inputs
    const targetInputs = document.querySelectorAll(`.${prefix} input[type='number']`)
    targetInputs.forEach(i => {
      i.animate([
        { boxShadow: '0 0 0px rgba(0,0,0,0)' },
        { boxShadow: '0 0 12px rgba(102,126,234,0.6)' },
        { boxShadow: '0 0 0px rgba(0,0,0,0)' }
      ], { duration: 600 })
    })
  }

  function assignTo(prefix) {
    if (selectedIndex === null) {
      alert('Selecione um personagem antes de atribuir.')
      return
    }
    setAssignment(prefix, selectedIndex)
  }

  // wire buttons
  const btnAttack = document.getElementById('tobecomeattack')
  const btnDef = document.getElementById('tobecomedefense')
  if (btnAttack) btnAttack.addEventListener('click', () => assignTo('attacker'))
  if (btnDef) btnDef.addEventListener('click', () => assignTo('defender'))

  // when global reset (above log) is clicked, remove assignments
  const globalReset = document.querySelector('.button-container .btn-reset')
  if (globalReset) globalReset.addEventListener('click', () => {
    setAssignment('attacker', null)
    setAssignment('defender', null)
    // clear selection
    cardEls.forEach(c => c.classList.remove('selected'))
    selectedIndex = null
  })

  // If inputs in attacker/defender are changed manually, unassign the character
  function watchRoleInputs(prefix) {
    const card = document.querySelector(`.character-card.${prefix}`)
    if (!card) return
    card.querySelectorAll('input, select').forEach(i => {
      i.addEventListener('input', () => {
        if ((prefix === 'attacker' ? attackerAssigned : defenderAssigned) !== null && !skipInputChange[prefix]) {
          setAssignment(prefix, null)
        }
      })
      i.addEventListener('change', () => {
        if ((prefix === 'attacker' ? attackerAssigned : defenderAssigned) !== null && !skipInputChange[prefix]) {
          setAssignment(prefix, null)
        }
      })
    })
  }
  watchRoleInputs('attacker')
  watchRoleInputs('defender')

  // keyboard support: number keys select cards
  window.addEventListener('keydown', e => {
    if (e.key >= '1' && e.key <= String(cardEls.length)) {
      const idx = Number(e.key) - 1
      selectCard(idx)
    }
  })

  // expose for testing
  window._tobattle = { selectCard, assignTo, chars }

})()
