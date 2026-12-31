const assert = require('node:assert/strict')
const fs = require('node:fs')
const schedule = require('./docs/scheduler')
const cases = {}
for (const file of fs.readdirSync('tests').filter(f => f.endsWith('.in')).sort()) {
  const [count,...lines] = fs.readFileSync('tests/' + file,'utf8').trim().split(/\r?\n/)
  const rows = lines.map(line => line.split(/\s+/).map((v,i) => i ? Number(v) : v))
  assert.equal(rows.length, Number(count))
  const name = file.slice(0,-3)
  cases[name.replaceAll('_',' ')] = rows
  const { ordered, waiting, turnaround } = schedule(rows)
  const output = ordered.map(p => [p.name,p.arrival,p.burst,p.completion,p.turn,p.wait].join(' '))
  output.push('Average Waiting Time : ' + waiting, 'Average Turn Around Time : ' + turnaround)
  assert.equal(output.join('\n'), fs.readFileSync('tests/' + name + '.expected','utf8').trim(), name)
  console.log('PASS', name)
}
const data = 'const presets = ' + JSON.stringify(cases,null,0).replaceAll(']],"',']],\n"') + '\n'
if (process.argv.includes('--generate')) fs.writeFileSync('docs/presets.js',data)
assert.equal(fs.readFileSync('docs/presets.js','utf8'), data, 'Run node test-visualiser.js --generate')
const {segments} = schedule([['A',0,8,3],['B',1,1,2],['C',3,1,1]],3)
assert.deepEqual(segments.map(s => [s.id,s.start]), [[0,0],[1,1],[0,2],[2,5],[0,6],[0,9]])
