export const setupSql = `CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  region TEXT NOT NULL
);

CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(customer_id),
  order_date TEXT NOT NULL,
  status TEXT NOT NULL,
  amount INTEGER NOT NULL
);

INSERT INTO customers VALUES
  (1, 'Asha', 'North'),
  (2, 'Bilal', 'South'),
  (3, 'Chitra', 'North'),
  (4, 'Dev', 'East'),
  (5, 'Esha', 'South');

INSERT INTO orders VALUES
  (101, 1, '2026-11-01', 'completed', 120),
  (102, 2, '2026-11-01', 'completed', 80),
  (103, 1, '2026-11-04', 'canceled', 60),
  (104, 3, '2026-11-05', 'completed', 150),
  (105, 2, '2026-11-05', 'completed', 170),
  (106, 1, '2026-11-08', 'completed', 220),
  (107, 3, '2026-11-08', 'pending', 90),
  (108, 5, '2026-11-09', 'canceled', 200),
  (109, 1, '2026-11-08', 'completed', 30);
`

export const sqlLabs = {
  sql: {
    title:'Find the sales that belong in the report',
    task:'Finance asks how much revenue came from completed orders and how many such orders were recorded. Canceled and pending orders are excluded.',
    query:`SELECT COUNT(*) AS orders, SUM(amount) AS revenue
FROM orders
WHERE status = 'completed';`,
    results:[[6,770]],
    why:'WHERE keeps the six completed rows before COUNT and SUM run. If the filter is removed, pending and canceled amounts enter the total.',
    challenge:'Group completed orders by customer ID and return customers whose completed revenue is at least ₹200. Sort by customer ID.',
    solution:`SELECT customer_id, SUM(amount) AS revenue
FROM orders
WHERE status = 'completed'
GROUP BY customer_id
HAVING SUM(amount) >= 200
ORDER BY customer_id;`,
    expected:[[1,370],[2,250]],
    review:'Customer 3 has ₹150 in completed revenue. Adding the pending ₹90 would incorrectly qualify that customer.'
  },
  sqljoins: {
    title:'Find the customers who never completed an order',
    task:'Build a customer-level report that retains people with no orders, including people who only have canceled orders.',
    query:`SELECT c.name, COUNT(o.order_id) AS completed_orders
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.customer_id AND o.status = 'completed'
GROUP BY c.customer_id, c.name
ORDER BY c.customer_id;`,
    results:[['Asha',3],['Bilal',2],['Chitra',1],['Dev',0],['Esha',0]],
    why:'Put the status condition in ON so unmatched customers remain. COUNT(o.order_id) counts matched order IDs and returns zero for an unmatched customer.',
    challenge:'Return only the names of customers with no completed orders. Sort them by customer ID.',
    solution:`SELECT c.name
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.customer_id AND o.status = 'completed'
WHERE o.order_id IS NULL
ORDER BY c.customer_id;`,
    expected:[['Dev'],['Esha']],
    review:'Dev has no orders at all. Esha has an order, but it was canceled. Both meet the actual definition.'
  },
  sqlcte: {
    title:'Build a summary that is easy to audit',
    task:'Find how much each region’s customers spent on completed orders. First compute one row per customer, then aggregate those customer totals.',
    query:`WITH customer_totals AS (
  SELECT customer_id, SUM(amount) AS revenue
  FROM orders
  WHERE status = 'completed'
  GROUP BY customer_id
)
SELECT c.region, SUM(t.revenue) AS revenue
FROM customer_totals AS t
JOIN customers AS c ON c.customer_id = t.customer_id
GROUP BY c.region
ORDER BY c.region;`,
    results:[['North',520],['South',250]],
    why:'Run SELECT * FROM customer_totals as the final statement first to verify the intermediate totals of ₹370, ₹250, and ₹150. The regional result should reconcile to ₹770.',
    challenge:'Use the same CTE to report every region, including regions with zero completed revenue. Sort by region.',
    solution:`WITH customer_totals AS (
  SELECT customer_id, SUM(amount) AS revenue
  FROM orders
  WHERE status = 'completed'
  GROUP BY customer_id
)
SELECT c.region, COALESCE(SUM(t.revenue), 0) AS revenue
FROM customers AS c
LEFT JOIN customer_totals AS t ON t.customer_id = c.customer_id
GROUP BY c.region
ORDER BY c.region;`,
    expected:[['East',0],['North',520],['South',250]],
    review:'East appears because the customer table drives the left join. COALESCE changes a group with no completed revenue from NULL to zero.'
  },
  sqlwindow: {
    title:'Track running customer revenue',
    task:'Show each completed order next to the customer’s total through that order. Two of Asha’s orders share a date, so the query needs a stable tie-breaker.',
    query:`SELECT order_id, customer_id, amount,
  SUM(amount) OVER (
    PARTITION BY customer_id
    ORDER BY order_date, order_id
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_revenue
FROM orders
WHERE status = 'completed'
ORDER BY customer_id, order_date, order_id;`,
    results:[[101,1,120,120],[106,1,220,340],[109,1,30,370],[102,2,80,80],[105,2,170,250],[104,3,150,150]],
    why:'The partition restarts for each customer. Ordering by date and order ID makes orders 106 and 109 accumulate in a predictable order.',
    challenge:'Return each customer’s most recent completed order ID and amount. For orders on the same date, choose the larger order ID.',
    solution:`WITH ranked_orders AS (
  SELECT customer_id, order_id, amount,
    ROW_NUMBER() OVER (
      PARTITION BY customer_id
      ORDER BY order_date DESC, order_id DESC
    ) AS position
  FROM orders
  WHERE status = 'completed'
)
SELECT customer_id, order_id, amount
FROM ranked_orders
WHERE position = 1
ORDER BY customer_id;`,
    expected:[[1,109,30],[2,105,170],[3,104,150]],
    review:'The ranking is over completed orders only. Filtering the ranking in the outer query keeps the first row per customer.'
  }
}
