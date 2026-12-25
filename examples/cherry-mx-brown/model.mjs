import * as p from "../../kit/parts.mjs";
import { M } from "./draw.mjs";
import "./cap.mjs";
import "./cover.mjs";
import "./stem.mjs";
import "./spring.mjs";
import "./contacts.mjs";
import "./base.mjs";

const across = [[-6.33, 0.5], [6.33, 0.5], [6.97, 3.5], [6.97, 5.0], [7.3, 6.0], [5.235, 10.749], [4.823, 11.05], [-4.823, 11.05], [-5.235, 10.749], [-7.3, 6.0], [-6.97, 5.0], [-6.97, 3.5]];
const along = [[-6.65, 0.5], [6.65, 0.5], [6.97, 3.5], [6.97, 5.0], [7.3, 6.0], [6.13, 10.04], [4.786, 11.05], [-3.504, 11.05], [-3.913, 10.837], [-7.3, 6.0], [-6.97, 5.0], [-6.97, 3.5]];
const upright = (points) => points.map(([u, z]) => [u, -z]);
export const ENVELOPE = [p.shell({
  top: { outline: [[-7.3, -7.3], [7.3, -7.3], [7.3, 7.3], [-7.3, 7.3]], depth: 10.55, from: 0.5, fillet: 0.4, smooth: false },
  side: { outline: upright(across), depth: 14.6, from: -7.3, fillet: 0.4, smooth: false },
  front: { outline: upright(along), depth: 14.6, from: -7.3, fillet: 0.4, smooth: false },
}, 0.6, "nylon")];
export { M };
export const EXPLODE = M.explode(["keycap", "top-housing", "stem", "spring", "contacts", "bottom-housing"], { damping: 26 }, { yaw: 0.3, pitch: 0.16 });
