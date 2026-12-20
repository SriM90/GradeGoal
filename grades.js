// Work in hundredths of a percent to avoid rounding at grade boundaries.
function units(x, min = 0) {
  if (!Number.isFinite(x) || x < min || x > 100 || Math.abs(x*100-Math.round(x*100)) > 1e-8)
    throw Error('Enter percentages from '+min+' to 100 with up to two decimal places.')
  return Math.round(x*100)
}
module.exports = function calculate(data) {
  const {categories, targetGrade, scenarioScore = 85} = data || {}
  if (!Array.isArray(categories) || !categories.length || categories.length > 50)
    throw Error('Use between 1 and 50 assessments.')
  const target = units(targetGrade)
  const scenario = units(scenarioScore)
  let total = 0, graded = 0, points = 0
  const remaining = []
  for (const row of categories) {
    if (typeof row?.name !== 'string' || !row.name.trim() || row.name.length > 80)
      throw Error('Give each assessment a name of up to 80 characters.')
    const weight = units(row.weight, 0.01)
    total += weight
    if (row.score === null) remaining.push(row.name.trim())
    else {
      graded += weight
      points += units(row.score)*weight
    }
  }
  if (total !== 10000) throw Error('Weights total '+total/100+'%. Adjust them to 100%.')
  const left = total - graded
  const gap = target*10000 - points
  return {
    currentAverage: graded ? points/graded/100 : null,
    gradedWeight: graded/100, remaining,
    requiredScore: left ? Math.max(0, Math.ceil(gap/left))/100 : null,
    maxPossible: (points+left*10000)/1e6,
    projectedGrade: (points+left*scenario)/1e6,
    status: !left ? (gap<=0?'Target met':'Below target') :
      gap<=0?'Goal secured':gap>left*10000?'Out of reach':'Within reach'
  }
}
