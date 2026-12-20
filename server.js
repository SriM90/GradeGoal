const express = require('express')
const calculate = require('./grades')
const app = express()
app.use(express.json({limit:'16kb'}))
app.post('/api/calculate', (req,res) => {
  res.set('Cache-Control','no-store')
  if (!req.is('application/json')) return res.status(415).json({error:'Please send JSON.'})
  try { res.json(calculate(req.body)) }
  catch (error) { res.status(400).json({error:error.message}) }
})
app.get('/api/health', (_,res)=>res.json({status:'ok'}))
app.use(express.static(__dirname+'/public'))
app.use((error,req,res,next)=>{
  if (error.status===413) return res.status(413).json({error:'Request too large.'})
  res.status(error.status || 500).json({error:'Could not process this request. Check the input.'})
})
module.exports = app
if (require.main===module) {
  const port = process.env.PORT || 3000
  app.listen(port,()=>console.log('GradeGoal running at http://localhost:'+port))
}
