export const aiQueryDraft = 'SELECT SUM(amount) AS completed_revenue\nFROM orders;'

export const aiQuerySolution = 'SELECT SUM(amount) AS completed_revenue\nFROM orders\nWHERE status = \'completed\';'

export const aiSourceCards = [
  {
    label:'November finance note',
    rule:'Include all order amounts and mark pending amounts separately.',
    consequence:'That older definition produces ₹1,120 from the sample. It answers the value of all recorded orders.'
  },
  {
    label:'December finance note',
    rule:'Recognise revenue from completed orders only. Report pending and canceled amounts separately.',
    consequence:'The current definition produces ₹770 from the sample. The report should cite December’s completed-only rule.'
  }
]

export const aiPromptOptions = {
  completed:{label:'Completed sales amount',rule:'Keep rows where status is completed. Sum the amount and report how many rows were included.',test:'Try a tiny check with a completed ₹120 order, a pending ₹80 order, and a canceled ₹60 order. The completed total is ₹120.'},
  pending:{label:'Pending order follow-up',rule:'Return order ID and amount for pending orders. Sort by order ID.',test:'Try a completed order and a pending order. Only the pending order should be returned.'},
  status:{label:'Amount by order status',rule:'Return one row per status with its order count and amount total.',test:'Try two completed orders and one canceled order. The two completed orders should be grouped together.'}
}

export function makePracticePrompt(goal) {
  if (!Object.hasOwn(aiPromptOptions,goal)) return ''
  const {label,rule,test} = aiPromptOptions[goal]
  return `Task: ${label}. Draft a SQLite query.
Table: orders(order_id, customer_id, order_date, status, amount).
Business rule: ${rule}
Verification: ${test}
Return the SQL, its assumptions, and the rows or total you expect before I run it.`
}
