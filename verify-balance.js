const assignmentFor = require("./counterbalance.js");
const assert = require("node:assert/strict");
const rows = Array.from({length:72}, (_,i) => assignmentFor(i+1));
assert.equal(new Set(rows.map(r=>[r.order,r.solving,r.reconstruction].join("/"))).size,72);
for(let i=0;i<72;i+=6) {
  const batch=rows.slice(i,i+6);
  for (const task of ["solving","reconstruction"]) {
    const first=batch.filter(r=>r.order[0]===task);
    assert.equal(first.length,3);
    assert.equal(new Set(batch.map(r=>r[task].join())).size,6);
    for(const key of ["solving","reconstruction"])
      for(const pos of [0,1,2]) assert.equal(new Set(first.map(r=>r[key][pos])).size,3);
  }
}
console.log("Balanced",rows.length);

// Recruitment forecast assumes the first live condition is zero.
const plan = Array.from({length:100}, (_,i) => assignmentFor(i+1));
for (const task of ["solving", "reconstruction"]) {
  assert.equal(plan.filter(r => r.order[0] === task).length, 50);
  const counts = new Map();
  for (const row of plan) {
    const key = row[task].join(">");
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  assert.deepEqual([...counts.values()].sort(), [16,16,17,17,17,17]);
}
const forecast = ["planned_start,datapipe_condition,balance_slot,first_task,solving_order,reconstruction_order",
  ...plan.map((r,i) => [i+1,r.slot-1,r.slot,r.order[0],r.solving.join(">"),r.reconstruction.join(">")].join(","))
].join("\n") + "\n";
assert.equal(require("node:fs").readFileSync(__dirname + "/plan-100.csv","utf8"), forecast);
console.log("Verified 100 starts, 50 per task order.");
