export const genAiFoundations = [
  {
    title:'What generative AI can do',
    text:'A language model drafts responses from patterns it learned. It can explain a formula, draft SQL, or suggest tests. A confident explanation can still contain a made-up column or the wrong business rule. Your dataset and checks decide whether the answer is usable.',
    action:'Take one formula you understand. Ask an AI assistant to explain it in one sentence, then test the explanation on two rows yourself.'
  },
  {
    title:'Give it the same brief you would give a teammate',
    text:'Include the business goal, the column names, what counts in the result, and the output you want. Name the tool, such as SQLite or Excel. Give it a few synthetic rows and ask it to state assumptions.',
    example:'Draft a SQLite query for completed revenue by region. The table is sales(order_id, region, status, amount). Include only status = completed. Keep zero amounts, leave unknown amounts out of the sum, and report their count separately. Show the query, assumptions, and two test cases.',
    action:'Add one constraint to the brief, such as keeping inactive regions in the output. Ask for a revised query and identify which part changed.'
  },
  {
    title:'Verify the output before you trust it',
    text:'Run the generated code on a small example you can solve by hand. Read its filters and joins. Check a normal row, a blank, a zero, and a duplicate. Compare row counts and totals before sharing the result.',
    example:'North: completed 120, completed blank, canceled 60. East: completed 0. Expected known revenue is North 120 and East 0. North has one unknown amount. Canceled 60 never enters the calculation.',
    action:'Add a duplicate row to your example and check whether the query doubles the revenue. If it does, explain the uniqueness rule before changing the query.'
  },
  {
    title:'Keep data private and make your work reproducible',
    text:'Use synthetic data or a version approved for your AI tool. Keep customer names, contact details, company exports and credentials out of external prompts unless your organization permits that use. Save the prompt, the code you actually ran, and a short note on how you checked it.',
    action:'Make a small handoff with three parts: what you asked the model, what you changed in its answer, and the test results that support your final output.'
  },
  {
    title:'Understand the limits of automation',
    text:'A model can answer from documents supplied at run time. This approach is often called retrieval-augmented generation, or RAG. The retrieved source can be stale or irrelevant. Check the date, the relevant passage and whether the answer follows from it. If an assistant can take actions, preview the action and keep human approval on consequential steps.',
    action:'Give an assistant two synthetic metric definitions with different dates. Ask which definition it used and have it quote the supporting sentence. Check the citation yourself.'
  }
]
