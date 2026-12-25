struct Grid { lo: vec4f, cell: vec4f, energy: vec4f, key: vec4f }
@group(0) @binding(5) var<uniform> grid: Grid;
const N: u32 = 64u;
fn cellOf(p: vec3f) -> vec3f { return (p - grid.lo.xyz) / grid.cell.xyz; }
