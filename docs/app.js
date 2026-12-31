const $ = id => document.getElementById(id)
const colors = ['#66e1ff','#ff91bb','#ffda68','#b399ff','#64ffbc','#ff9869','#99aaff','#cbf576','#fdaaff','#79bfff']
const demo = [['A',0,10,5],['B',3,8,3],['C',6,3,1],['D',7,4,4],['E',8,3,2],['F',9,4,3],['G',10,2,5]]
const workloads = {'Arcade demo': demo, ...presets}
for (const name of Object.keys(presets)) $('caseList').add(new Option(name,name))

// Draw the title and sprites on integer grids so they stay sharp at any size.
function pixels(rows, palette) {
  let content = ''
  rows.forEach((row,y) => [...row].forEach((key,x) => {
    if (palette[key]) content += `<rect x="${x}" y="${y}" width="1" height="1" fill="${palette[key]}"/>`
  }))
  return `<svg aria-hidden="true" viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges">${content}</svg>`
}
const glyphs = {
  M:[17,27,21,21,17,17,17],L:[16,16,16,16,16,16,31],F:[31,16,16,30,16,16,16],
  Q:[14,17,17,17,21,18,13],C:[15,16,16,16,16,16,15],P:[30,17,17,30,16,16,16],
  U:[17,17,17,17,17,17,14],S:[15,16,16,14,1,1,30],H:[17,17,17,31,17,17,17],
  E:[31,16,16,30,16,16,31],D:[30,17,17,17,17,17,30],R:[30,17,17,30,20,18,17]
}
document.querySelector('h1').innerHTML = pixels(Array.from({length:7},(_,y) =>
  [...'MLFQ CPU SCHEDULER'].map((c,i) => c === ' ' ? '000' :
    glyphs[c][y].toString(2).padStart(5,'0').replaceAll('1',i<4?'a':'b')).join('0')),
  {a:'#64ffbc',b:'#f3efff'})

function face(color, chip) {
  const rows = chip ? [
    '...s.s.s.s...','...s.s.s.s...','..#########..','ss#+++++++#ss',
    '..#+#####+#..','ss#+#.#.#+#ss','..#+#.#.#+#..','ss#+#####+#ss',
    '..#++###++#..','ss#+++++++#ss','..#########..','...s.s.s.s...','...s.s.s.s...'
  ] : ['..#...#..','...#.#...','..#####..','.#######.','##.+#+.##','#########','#.#####.#','..#...#..','.##...##.']
  return pixels(rows, {'#':color,'+':'#171731',s:'#aaa6cf'})
}
function token(p) {
  return `<span class="token" data-job="${p.id}" style="--c:${colors[p.id]}">${face(colors[p.id])}${p.name}</span>`
}

let sim, rows, quantum, now, timer, blocks, customQuantum
function pause() {
  clearInterval(timer)
  timer = null
  $('play').textContent = now === sim.time ? '↺ Replay' : '▶ Play'
}
function start(data, q = 4, at = 0) {
  rows = data
  quantum = q
  sim = schedule(rows,q)
  $('quantum').textContent = 'Quantum = ' + q
  $('seek').max = sim.time
  // Merge uninterrupted level 1 runs across lower-priority arrivals.
  blocks = []
  for (const s of sim.segments) {
    const prev = blocks.at(-1)
    if (s.level === 1 && prev?.id === s.id) prev.end = s.end
    else blocks.push({...s})
  }
  const track = $('track')
  track.replaceChildren()
  track.dataset.end = sim.time
  let last = -Infinity
  for (const b of blocks) {
    const el = document.createElement('div')
    const name = sim.jobs[b.id]?.name ?? 'Idle'
    const width = (b.end-b.start)/sim.time
    const px = track.clientWidth
    el.className = 'block'
    el.style.width = width*100+'%'
    el.style.setProperty('--c',colors[b.id] ?? '#a4a0ba')
    el.title = `${name} (${b.start} to ${b.end})`
    const position = b.start/sim.time*px
    const tick = position-last > 40 && px-position > 38
    if (tick) last = position
    const label = width*px > name.length*9 ? name : name.split('.')[0]
    el.innerHTML = '<span>' + (width*px > label.length*9 ? label : '') + '</span>' +
      (tick ? '<i>'+b.start+'</i>' : '')
    track.append(el)
    b.el = el
  }
  pause()
  render(at,false)
}
function render(t, animate = true) {
  now = Math.min(sim.time,t)
  const done = now === sim.time
  if (done) pause()
  else if (!timer) $('play').textContent = '▶ Play'
  $('seek').value = now
  $('clock').textContent = `T = ${now} / ${sim.time}`
  const s = sim.segments.find(b => b.end > now)
  const cpu = sim.jobs[s?.id]
  const low = s?.queue ?? []
  const finished = sim.jobs.filter(p => p.completion <= now)
  const high = sim.ordered.filter(p => p.arrival <= now && !finished.includes(p) && p !== cpu && !low.includes(p.id))
  const old = new Map()
  if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.machine [data-job]').forEach(el => old.set(el.dataset.job,el.getBoundingClientRect()))
  }
  for (const b of blocks) {
    const fraction = Math.min(1,Math.max(0,(now-b.start)/(b.end-b.start)))
    if (fraction === b.fraction) continue
    b.fraction = fraction
    b.el.style.setProperty('--fill',fraction*100+'%')
    b.el.style.color = fraction >= .5 ? '#101027' : 'white'
  }
  $('why').textContent = s?.reason ?? 'All processes finished. Final times are in the table.'
  $('chip').innerHTML = face(colors[cpu?.id] ?? '#9995af', true)
  $('running').innerHTML = cpu ? token(cpu) + '<br>' + (s.left-now+s.start)+' left · L'+s.level : done ? 'Done!' : 'Idle'
  $('high').innerHTML = high.map(token).join('') || 'Empty'
  $('low').innerHTML = low.map(id => token(sim.jobs[id])).join('') || 'Empty'
  document.querySelectorAll('.machine [data-job]').forEach(el => {
    const from = old.get(el.dataset.job)
    if (!from) return
    const to = el.getBoundingClientRect()
    el.animate([{transform:`translate(${from.x-to.x}px,${from.y-to.y}px)`},{transform:'none'}],{duration:260,easing:'ease-out'})
  })
  $('score').textContent = finished.length + '/' + rows.length + ' complete'
  // Recompute from the timeline so seeking backwards also restores live times.
  const used = sim.jobs.map(() => 0)
  for (const segment of sim.segments) {
    if (segment.start >= now) break
    if (segment.id != null) used[segment.id] += Math.min(now, segment.end) - segment.start
  }
  $('results').innerHTML = sim.jobs.map(p => {
    const complete = finished.includes(p)
    const state = complete ? 'Done' : p === cpu ? 'Running' : low.includes(p.id) ? 'Level 2' : now < p.arrival ? 'Pending' : 'Level 1'
    const elapsed = Math.min(now,p.completion) - p.arrival
    const values = [token(p),state,p.arrival,p.burst,p.priority,p.burst-used[p.id],
      complete ? p.completion : '·', complete ? p.turn : '·', elapsed < 0 ? '·' : elapsed-used[p.id]]
    return '<tr' + (p === cpu ? ' class="active"' : '') + '>'+values.map(v => '<td>'+v+'</td>').join('')+'</tr>'
  }).join('')
  $('averages').textContent = done ? `Average turnaround = ${sim.turnaround} · Average waiting = ${sim.waiting}` : ''
}
function play() {
  if (now === sim.time) render(0,false)
  $('play').textContent = 'Ⅱ Pause'
  const speed = parseFloat($('speed').value)
  const stride = Math.max(1,speed/4)
  timer = setInterval(() => render(now+stride),800*stride/speed)
}
$('play').onclick = () => timer ? pause() : play()
$('speed').onchange = () => { if (timer) { pause(); play() } }
$('step').onclick = () => { pause(); render(now+1) }
$('reset').onclick = () => { pause(); render(0,false) }
$('seek').oninput = e => { pause(); render(+e.target.value,false) }
$('caseList').onchange = e => start(workloads[e.target.value], e.target.value === 'Custom' ? customQuantum : 4)
const dialog = document.querySelector('dialog')
function addRow(values) {
  const row = document.createElement('div')
  row.className = 'fields'
  row.innerHTML = ['Name','Arrival','Burst','Priority'].map((label,i) =>
    `<input required aria-label="${label}" ${i ? 'type="number" min="'+[0,0,1,-2147483648][i]+'" max="'+(i===3?2147483647:5000)+'"' :
    'maxlength="12" pattern="[A-Za-z0-9._]{1,12}" title="Use letters, numbers, dots or underscores"'}>`
  ).join('')+'<button type="button" aria-label="Remove process">×</button>'
  row.querySelectorAll('input').forEach((el,i) => el.value = values[i])
  row.lastChild.onclick = () => { row.remove(); $('add').disabled = false }
  $('inputs').append(row)
  $('add').disabled = $('inputs').childElementCount >= colors.length
}
$('edit').onclick = () => {
  pause()
  $('inputs').replaceChildren()
  $('error').textContent = ''
  $('q').value = quantum
  rows.forEach(addRow)
  dialog.showModal()
}
$('add').onclick = () => addRow(['',0,4,1])
$('cancel').onclick = () => dialog.close()
dialog.querySelector('form').onsubmit = e => {
  e.preventDefault()
  const data = [...$('inputs').children].map(row => [...row.querySelectorAll('input')].map((el,i) => i ? +el.value : el.value))
  if (!data.length || new Set(data.map(r => r[0])).size !== data.length)
    return $('error').textContent = 'Enter at least one process and use unique names.'
  const q = +$('q').value
  if (data.reduce((n,r) => n+Math.ceil(r[2]/q),0)>3000)
    return $('error').textContent = 'Increase the quantum or reduce burst times to keep the chart under 3,000 slices.'
  if (!workloads.Custom) $('caseList').add(new Option('Custom','Custom'))
  workloads.Custom = data
  customQuantum = q
  $('caseList').value = 'Custom'
  dialog.close()
  start(data,q)
}
start(demo,4,10)
