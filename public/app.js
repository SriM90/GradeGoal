const $ = id => document.getElementById(id)
const key = 'gradegoal.v2'
const percent = x => x == null ? '—' : Number(x.toFixed(2))+'%'
const defaults = [['Homework','',20],['Quizzes','',15],['Midterm','',35],['Final exam','',30]]
let generation = 0
function addRow(values=['','','']) {
  const row = document.createElement('div')
  row.className = 'row'
  row.innerHTML = '<input required maxlength="80" placeholder="Assessment"><input type="number" min="0" max="100" step=".01" placeholder="—"><input type="number" required min=".01" max="100" step=".01"><button type="button">×</button>'
  values.forEach((v,i)=>row.children[i].value=v)
  row.lastElementChild.onclick = ()=>{row.remove(); edit()}
  $('rows').append(row)
  return row
}
function draft() {
  return {course:$('course').value,target:$('target').value,slider:$('slider').value,
    rows:Array.from($('rows').children,row=>Array.from(row.querySelectorAll('input'),el=>el.value))}
}
function save(){
  try {localStorage.setItem(key,JSON.stringify(draft())); $('saved').textContent='Saved in this browser'}
  catch {$('saved').textContent='Saving unavailable'}
}
function edit(persist=true) {
  generation++
  const total = draft().rows.reduce((sum,row)=>sum+Number(row[2]),0)
  $('total').textContent='Weight: '+percent(total)
  $('total').classList.toggle('invalid',Math.abs(total-100)>1e-8)
  $('add').disabled=$('rows').children.length>=50
  Array.from($('rows').children).forEach((row,i)=>Array.from(row.children).forEach((el,j)=>
    el.setAttribute('aria-label',['Assessment name','Grade percent','Weight percent','Remove assessment'][j]+' '+(i+1))))
  for(const id of ['average','score','projected']) $(id).textContent='—'
  $('dial').style.setProperty('--fill','0%')
  $('status').textContent='Ready to plan'
  $('error').textContent=$('note').textContent=''
  $('needed').textContent='Score needed'
  $('progress').textContent='Calculate to see your grades'
  $('slider').disabled=true
  $('value').textContent=$('slider').value+'%'
  if(persist) save()
}
function load(data={}) {
  $('rows').replaceChildren()
  $('course').value=data.course??''
  $('target').value=data.target??90
  $('slider').value=data.slider??85
  ;(data.rows??defaults).forEach(addRow)
  edit(false)
}
async function calculate() {
  const ticket=++generation
  const data=draft()
  $('error').textContent=''
  $('projected').textContent='…'
  try {
    const response=await fetch('/api/calculate',{
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({targetGrade:data.target===''?null:Number(data.target),scenarioScore:Number(data.slider),
        categories:data.rows.map(([name,score,weight])=>({name,score:score===''?null:Number(score),weight:Number(weight)}))})
    })
    const result=await response.json()
    if(ticket!==generation)return
    if(!response.ok) throw Error(result.error)
    $('status').textContent=result.status
    $('average').textContent=percent(result.currentAverage)
    $('dial').style.setProperty('--fill',(result.currentAverage??0)+'%')
    $('progress').textContent=percent(result.gradedWeight)+' graded · '+percent(100-result.gradedWeight)+' remaining'
    const count=result.remaining.length
    $('needed').textContent=count?'Score needed for '+data.target+'%':'Final course grade'
    $('score').textContent=percent(count?result.requiredScore:result.currentAverage)
    $('note').textContent=!count?'All work graded':result.status==='Out of reach'?'Highest possible grade is '+percent(result.maxPossible):
      count===1?'On '+result.remaining[0]:'Weighted average across '+count+' remaining assessments'
    $('slider').disabled=!count
    $('projected').textContent=percent(result.projectedGrade)
  } catch(error) {
    if(ticket!==generation)return
    $('projected').textContent='—'
    $('error').textContent=error instanceof TypeError?'Start the server and try again.':error.message
  }
}
$('planner').onsubmit=e=>{e.preventDefault(); calculate()}
$('planner').oninput=e=>e.target===$('course')?save():edit()
$('add').onclick=()=>{const row=addRow();edit();row.firstChild.focus()}
$('slider').oninput=()=>{$('value').textContent=$('slider').value+'%';save();calculate()}
$('clear').onclick=()=>{
  if(!confirm('Clear this course and its saved grades?'))return
  load()
  try {localStorage.removeItem(key);$('saved').textContent='Entries cleared'}
  catch {$('saved').textContent='Storage unavailable'}
}
$('example').onclick=()=>{
  if((draft().rows.some(row=>row[1]!=='')||$('course').value) && !confirm('Replace your entries with an example?'))return
  load({course:'Example course',rows:defaults.map(([name,,weight],i)=>[name,[94,86,88,''][i],weight])})
  save()
  calculate()
}
try {
  const stored=JSON.parse(localStorage.getItem(key))
  load(stored||{})
  if(stored && $('planner').checkValidity())calculate()
} catch {load()}
