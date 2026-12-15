// Each six-person cohort covers both task orders and all six orders per task.
// Across twelve cohorts, each joint assignment occurs once.
function assignmentFor(n) {
  if (!Number.isSafeInteger(n) || n < 1) throw new RangeError("Invalid assignment number");
  const slot = (n - 1) % 72;
  const cohort = Math.floor(slot / 6);
  const row = slot % 6;
  const colors = [
    ["none","low","high"], ["high","low","none"],
    ["low","high","none"], ["none","high","low"],
    ["high","none","low"], ["low","none","high"]
  ];
  return {
    slot: slot + 1,
    order: (row + cohort) % 2 ? ["reconstruction","solving"] : ["solving","reconstruction"],
    solving: colors[row],
    reconstruction: colors[(row + 2 + Math.floor(cohort / 2)) % 6]
  };
}

if (typeof module !== "undefined") module.exports = assignmentFor;
