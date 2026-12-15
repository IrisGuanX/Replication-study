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
