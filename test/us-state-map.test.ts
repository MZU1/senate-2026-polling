import assert from "node:assert/strict";
import { US_STATE_SHAPES } from "../web/src/us-state-paths";

const expected = new Set([
  "01","02","04","05","06","08","09","10","11","12","13","15","16","17","18","19","20","21","22","23","24","25","26","27","28","29","30","31","32","33","34","35","36","37","38","39","40","41","42","44","45","46","47","48","49","50","51","53","54","55","56",
]);
assert.equal(US_STATE_SHAPES.length, 51, "map must include the 50 states and DC");
assert.equal(new Set(US_STATE_SHAPES.map(s => s.id)).size, 51, "state FIPS IDs must be unique");
assert.deepEqual(new Set(US_STATE_SHAPES.map(s => s.id)), expected, "map must include every state and DC, with no territories");
for (const state of US_STATE_SHAPES) {
  assert.ok(state.name.length > 1, `state ${state.id} must have a name`);
  assert.ok(state.path.startsWith("M") && state.path.includes("Z"), `${state.name} must have a closed SVG path`);
  assert.ok(state.path.length > (state.id === "11" ? 40 : 80), `${state.name} path must contain usable geometry`);
}
console.log("U.S. state map geometry: 50 states + DC, unique FIPS IDs and closed SVG paths verified.");
