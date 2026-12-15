"use strict";

// Solving bank. Reconstruction uses paired variants.
const arithmeticItems = [
  { id: "arith-01", expression: "3 × 7 − 5 + 2", cue: "none", answer: 18 },
  { id: "arith-02", expression: "4 ÷ 2 − 1 + 5", cue: "none", answer: 6 },
  { id: "arith-06", expression: "6 + 9 ÷ 3 − 7", cue: "none", answer: 2 },
  { id: "arith-07", expression: "9 + 7 × 4 − 5", cue: "none", answer: 32 },
  { id: "arith-08", expression: "8 + 4 ÷ 2 − 9", cue: "none", answer: 1 },
  { id: "arith-11", expression: "2 − 1 + 3 × 4", cue: "none", answer: 13 },
  { id: "arith-12", expression: "5 − 1 + 9 ÷ 3", cue: "none", answer: 7 },
  { id: "arith-13", expression: "4 − 1 + 2 × 8", cue: "none", answer: 19 },
  { id: "arith-16", expression: "6 ÷ 2 + 7 − 1", cue: "low", answer: 9 },
  { id: "arith-17", expression: "9 × 2 − 6 + 5", cue: "low", answer: 17 },
  { id: "arith-18", expression: "6 ÷ 3 − 1 + 5", cue: "low", answer: 6 },
  { id: "arith-21", expression: "1 + 3 × 5 − 7", cue: "low", answer: 9 },
  { id: "arith-22", expression: "7 + 4 ÷ 2 − 6", cue: "low", answer: 3 },
  { id: "arith-26", expression: "4 + 7 − 9 ÷ 3", cue: "low", answer: 8 },
  { id: "arith-27", expression: "3 − 2 + 9 × 4", cue: "low", answer: 37 },
  { id: "arith-28", expression: "3 − 1 + 8 ÷ 2", cue: "low", answer: 6 },
  { id: "arith-31", expression: "4 × 9 + 1 − 7", cue: "high", answer: 30 },
  { id: "arith-32", expression: "9 ÷ 3 − 2 + 1", cue: "high", answer: 2 },
  { id: "arith-33", expression: "4 × 2 + 8 − 7", cue: "high", answer: 9 },
  { id: "arith-36", expression: "7 − 4 ÷ 2 + 9", cue: "high", answer: 14 },
  { id: "arith-37", expression: "7 + 5 × 8 − 9", cue: "high", answer: 38 },
  { id: "arith-38", expression: "9 + 8 ÷ 2 − 1", cue: "high", answer: 12 },
  { id: "arith-41", expression: "8 − 3 + 4 × 6", cue: "high", answer: 29 },
  { id: "arith-42", expression: "8 + 7 − 6 ÷ 3", cue: "high", answer: 13 },
];
