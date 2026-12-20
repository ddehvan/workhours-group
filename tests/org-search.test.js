"use strict";
const assert = require("assert");
const S = require("../org-search.js");
let n = 0;
function eq(a, b, m) { assert.deepStrictEqual(a, b, m); n++; }
const orgs = [
  {id:"1",name:"Berre"}, {id:"2",name:"Wood Dale"}, {id:"3",name:"Berre Storage"},
  {id:"4",name:"Çelik Mobilya"}, {id:"5",name:"مجموعه یک"}
];
eq(S.search(orgs,"ber",[],[],"2").matches.map(o=>o.id), ["1","3"], "prefix search");
eq(S.search([{id:"1",name:"Berre Furniture"},{id:"2",name:"Wood Dale Furniture"}],
  "berrre",[],[],"").matches.map(o=>o.id), ["1"], "repeated-letter typo finds only Berre");
eq(S.search(orgs,"bere",[],[],"").matches.map(o=>o.id), ["1","3"], "missing doubled letter");
eq(S.search(orgs,"celik",[],[],"").matches.map(o=>o.id), ["4"], "accent-insensitive");
eq(S.search(orgs,"يك",[],[],"").matches.map(o=>o.id), ["5"], "Arabic/Persian variants");
let r = S.search(orgs,"wood",[],[],"1");
eq(r.matches.map(o=>o.id), ["2"], "filtered matches");
eq(r.selected.id, "1", "selected retained separately");
eq(r.selectedVisible, false, "selected hidden by filter");
eq(S.search(orgs,"",["3"],["2","1"],"").matches.map(o=>o.id),
  ["3","2","1","4","5"], "pinned then recent ordering");
eq(S.togglePinned(["1"],"2"), ["2","1"], "pin");
eq(S.togglePinned(["2","1"],"2"), ["1"], "unpin");
eq(S.touchRecent(["1","2"],"2"), ["2","1"], "recent touch");
eq(S.normalize("  İSTANBUL  "), "istanbul", "Turkish normalize");
console.log("org-search tests passed:", n);
