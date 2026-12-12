const decision = (title,prompt,choices,correct,explanation) => ({type:'decision',title,prompt,choices,correct,explanation})
const calculation = (title,prompt,correct,unit,explanation) => ({type:'calculation',title,prompt,correct,unit,explanation})
const memo = (title,prompt,explanation) => ({type:'memo',title,prompt,explanation})

export const analystCases = {
  'missing-revenue': {
    title:'The missing revenue', skill:'SQL · Filtering and aggregation', time:15, icon:'code',
    brief:'Finance expects ₹1,100 in completed orders. The dashboard says ₹1,500. You have the export and one job before the meeting: explain the difference.',
    workedSql:`SELECT region, SUM(amount) AS completed_revenue
FROM orders
WHERE status = 'Completed'
GROUP BY region
ORDER BY region;`,
    columns:['Order','Region','Status','Amount (₹)'],
    rows:[['101','North','Completed',400],['102','South','Canceled',250],['103','North','Completed',300],['104','South','Completed',400],['105','East','Pending',150]],
    steps:[
      decision('Define the measure','Which records belong in completed revenue?', ['All orders with a positive amount','Only orders whose status is Completed','Completed and Pending orders'],1,'The KPI counts completed orders. Positive values in canceled or pending rows can still inflate a total.'),
      calculation('Check the size of the discrepancy','How much should the dashboard remove from the ₹1,500 total?',400,'₹','Canceled contributes ₹250 and Pending contributes ₹150. Removing both leaves ₹1,100.'),
      decision('Fix the SQL','You need completed revenue by region. Which sequence gives the correct result?', ['GROUP BY region, then remove rows with WHERE','ORDER BY status, then SUM(amount)','Filter status with WHERE, then GROUP BY region and SUM(amount)'],2,'WHERE filters individual orders before grouping. HAVING would filter grouped totals after aggregation.'),
      memo('Brief finance','Write a two-sentence note explaining what changed and which check you’ll add to prevent a repeat.','Completed revenue is ₹1,100. The old report included ₹400 from canceled and pending orders. We’ll compare totals by status after each refresh and reconcile the completed total before publishing.')
    ]
  },
  'duplicate-join': {
    title:'The join that doubled sales', skill:'SQL · Joins and data grain', time:20, icon:'code',
    brief:'A colleague joined order totals to shipment records. Finance wants to know why revenue got larger even though no orders were added.',
    workedSql:`WITH shipment_counts AS (
  SELECT order_id, COUNT(*) AS shipments
  FROM shipments
  GROUP BY order_id
)
SELECT o.order_id, o.order_total, COALESCE(s.shipments, 0) AS shipments
FROM orders AS o
LEFT JOIN shipment_counts AS s ON s.order_id = o.order_id;`,
    columns:['Order','Order total (₹)','Number of shipments'],
    rows:[['A17',1200,2],['A18',700,1],['A19',700,2],['A20',400,1]],
    steps:[
      decision('Find the grain','What does each row represent after an order is joined to each of its shipments?', ['One shipment belonging to one order','One unique order','One unique customer'],0,'The joined result has shipment-level grain. One order may occur more than once, with its full order total on each joined row.'),
      calculation('Reconcile sales','What is the correct total revenue across the four orders?',3000,'₹','Add each order once: ₹1,200 + ₹700 + ₹700 + ₹400 = ₹3,000. The raw join would produce ₹4,900.'),
      decision('Design a safer join','You need one row per order with total revenue and number of shipments. What should you do?', ['Use SUM(DISTINCT order_total) after joining','Aggregate shipments by order ID, then join to orders','Drop every order with multiple shipments'],1,'Grouping shipments by order ID restores one row per order. SUM(DISTINCT order_total) would accidentally collapse the two different orders worth ₹700.'),
      memo('Write a regression check','Describe how you would detect this bug the next time a shipment table changes.','Check that the output has exactly one row per order ID and reconcile summed order totals to the original order table. Include a multi-shipment order and two orders with equal totals in the check.')
    ]
  },
  'late-deliveries': {
    title:'The delivery KPI that misled leadership', skill:'Reporting · Weighted rates', time:15, icon:'screen',
    brief:'Two warehouses reported their on-time rates. A slide averages the percentages and claims 75% of deliveries were on time. Decide what leadership should see.',
    columns:['Warehouse','On time','Eligible deliveries','On-time rate'],
    rows:[['East',9,10,'90%'],['West',30,50,'60%']],
    steps:[
      decision('Choose a denominator','Leadership asks for the share of all eligible deliveries that arrived on time. Which denominator fits?', ['Number of warehouses','Total on-time deliveries','Total eligible deliveries'],2,'The unit is a delivery, so the combined denominator must count eligible deliveries across both warehouses.'),
      calculation('Recalculate the KPI','What is the combined on-time rate? Enter the percentage as a number.',65,'%','There were 39 on-time deliveries out of 60 eligible deliveries. That equals 65%, because the warehouses delivered different volumes.'),
      decision('Pick the right follow-up','What should an analyst check before proposing a fix at West?', ['Delay counts and reasons by route or shift','Which chart colors management prefers','Whether East’s percentage can be copied over'],0,'Breaking West’s delays down by route or shift helps find where to investigate. A comparison alone does not establish a cause.'),
      memo('Rewrite the slide','Write a headline and one follow-up action for the operations lead.','On-time delivery was 65% (39 of 60). West had 20 of the 21 late deliveries. Break West’s delays down by route and shift before choosing an intervention.')
    ]
  },
  'stockout': {
    title:'The stockout nobody ordered for', skill:'Excel · Inventory controls', time:18, icon:'sign',
    brief:'The store manager wants a purchase recommendation. Use the stock sheet to find an item that cannot cover expected demand during its supplier lead time.',
    columns:['SKU','On hand','Daily demand','Lead time (days)'],
    rows:[['A100',35,8,5],['B200',42,7,4],['C300',24,4,6],['D400',18,3,3]],
    steps:[
      decision('Build the spreadsheet rule','Which formula gives expected demand during lead time?', ['On hand × daily demand','Daily demand × lead time','Lead time ÷ on hand'],1,'Multiplying units per day by days gives expected units needed before a replenishment order arrives.'),
      calculation('Measure the gap','How many units is A100 short during lead time? Ignore safety stock and incoming orders.',5,'units','A100 needs 8 × 5 = 40 units during lead time and has 35, for an expected shortfall of 5 units.'),
      decision('Handle the boundary','C300 has exactly 24 units for 24 expected units of demand. How should you describe it?', ['It has a 24-unit surplus','It is already 24 units short','It covers expected demand but has zero buffer'],2,'Meeting expected demand exactly leaves no protection if demand rises or the delivery is late.'),
      memo('Send a purchase recommendation','Write a message naming the immediate priority and the inputs you would verify.','Prioritize A100 because the current forecast implies a five-unit shortfall. Confirm open purchase orders, supplier lead times, recent demand, and the safety-stock policy before setting the order quantity. Monitor C300 because it has no buffer.')
    ]
  },
  'refresh-failure': {
    title:'The report that doubled overnight', skill:'Reporting · Refresh quality', time:18, icon:'review',
    brief:'An automated refresh finished before the Monday review. The new row count looks suspicious, but the finance team is already waiting.',
    columns:['Imported file','Scope','Rows','Revenue (₹)'],
    rows:[['week-47.csv','Week 47',120,15000],['week-48.csv','Week 48',130,16500],['week-48-copy.csv','Week 48',130,16500]],
    steps:[
      decision('Triage the refresh','Which clue deserves attention first?', ['The two Week 48 extracts share scope, row count, and revenue','Week 47 has fewer rows than Week 48','The file names include hyphens'],0,'Matching scope and control totals suggest duplication. Confirm record IDs or file contents before excluding a file.'),
      calculation('Compute the verified total','You confirm the Week 48 files are identical. What is the correct revenue across both weeks?',31500,'₹','Keep one copy of Week 48. ₹15,000 + ₹16,500 = ₹31,500. Both copies would overstate revenue by ₹16,500.'),
      decision('Prevent recurrence','Which import control is best suited to this failure?', ['Publish earlier in the morning','Validate expected file periods and unique record keys before replacing the report','Round totals after the refresh'],1,'An input and record-key check can flag duplicate delivery before the new report overwrites the last verified figures.'),
      memo('Write an incident update','Tell finance what happened, which number is safe, and what you’ll change.','A copied Week 48 file was included in the refresh. The verified two-week revenue is ₹31,500. We’ll reject duplicate inputs and hold publication if the control totals fail.')
    ]
  },
  'campaign-lift': {
    title:'Did the campaign actually work?', skill:'Analysis · Conversion and experiments', time:20, icon:'target',
    brief:'Marketing claims the new campaign increased conversion. The audience mix changed at the same time. Check whether the headline survives a segment-level review.',
    columns:['Segment','Before visits','Before orders','After visits','After orders'],
    rows:[['New visitors',800,40,300,15],['Returning visitors',200,40,700,140]],
    steps:[
      calculation('Check the initial conversion rate','What was the overall conversion rate before the campaign? Enter the percentage as a number.',8,'%','There were 80 orders across 1,000 visits, so the before rate was 8%.'),
      calculation('Check the new conversion rate','What was the overall conversion rate after the campaign? Enter the percentage as a number.',15.5,'%','There were 155 orders across 1,000 visits, so the after rate was 15.5%.'),
      decision('Separate mix from performance','Both segments’ conversion rates stayed flat. Why did overall conversion rise?', ['The campaign raised conversion inside each segment','The after period contained more high-converting returning visitors','Visit totals decreased'],1,'New visitors converted at 5% and returning visitors at 20% in both periods. The overall rate increased because the after period had a greater share of returning visitors.'),
      memo('Recommend a better test','Write a short recommendation to a marketing manager who wants to scale the campaign.','Overall conversion rose from 8% to 15.5%, while both segment rates were unchanged. Before scaling, use a randomized holdout and compare conversion by segment, with an agreed measurement window and success metric.')
    ]
  }
}

export function caseAnswer(step,raw) {
  if (typeof raw !== 'string' || !raw.trim()) return null
  if (step.type === 'memo') return raw.trim().slice(0,1200)
  if (!/^-?\d+(?:\.\d+)?$/.test(raw.trim())) return null
  const value = Number(raw)
  if (!Number.isFinite(value)) return null
  if (step.type === 'decision' && (!Number.isInteger(value) || value < 0 || value >= step.choices.length)) return null
  return value
}

export function restoreCases(input) {
  if (!input || typeof input !== 'object') return {}
  const valid = []
  for (const [id,scenario] of Object.entries(analystCases)) {
    if (!Array.isArray(input[id])) continue
    const answers = []
    for (const [index,raw] of input[id].slice(0,scenario.steps.length).entries()) {
      if (!['number','string'].includes(typeof raw)) break
      const answer = caseAnswer(scenario.steps[index],String(raw))
      if (answer === null) break
      answers.push(answer)
    }
    if (answers.length) valid.push([id,answers])
  }
  return Object.fromEntries(valid)
}
