// Each segment records the CPU and ready queues just after dispatch.
function schedule(rows, quantum = 4) {
  const jobs = rows.map(([name, arrival, burst, priority], id) =>
    ({ id, name, arrival, burst, priority, left: burst, level: 1 }))
  const ordered = [...jobs].sort((a,b) => a.priority - b.priority)
  const segments = [], queue = []
  let time = 0, current, finished = 0, reason = ''
  while (finished < jobs.length) {
    const ready = ordered.filter(p => p.level === 1 && p.arrival <= time)
    const nextArrival = Math.min(...jobs.filter(p => p.arrival > time).map(p => p.arrival))
    let p = ready[0], duration
    if (p) {
      if (current && current.priority === p.priority) p = current
      if (current && current !== p) {
        current.level = 2
        queue.push(current)
        reason = `${p.name} arrived with higher priority, so ${current.name} was preempted and moved to level 2.`
      } else if (!current) {
        reason += `${p.name} has the highest available priority in level 1.`
      }
      current = p
      duration = Math.min(p.left, nextArrival - time)
    } else if (queue.length) {
      p = queue.shift()
      duration = Math.min(p.left, quantum)
      reason += `Level 1 is empty, so ${p.name} gets ${duration} unit${duration === 1 ? '' : 's'} in level 2.`
    } else {
      duration = nextArrival - time
      reason += `CPU idle until time ${nextArrival}.`
    }
    segments.push({ start: time, end: time + duration, id: p?.id, level: p?.level,
      queue: queue.map(job => job.id), left: p?.left, reason })
    time += duration
    reason = ''
    if (!p) continue
    p.left -= duration
    if (!p.left) {
      p.completion = time
      p.turn = time - p.arrival
      p.wait = p.turn - p.burst
      p.level = 0
      finished++
      current = undefined
      reason = `${p.name} finished. `
    } else if (p.level === 2) {
      queue.push(p)
      reason = `${p.name} used its quantum and rejoined the queue. `
    } else {
      reason = `${p.name} keeps the CPU because no new arrival has higher priority.`
    }
  }
  const mean = key => (ordered.reduce((sum,p) => sum + p[key], 0) / jobs.length).toFixed(2)
  return { jobs, ordered, segments, time, waiting: mean('wait'), turnaround: mean('turn') }
}
if (typeof module !== 'undefined') module.exports = schedule
