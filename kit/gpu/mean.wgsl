@group(0) @binding(0) var sum: texture_2d<f32>;
@group(0) @binding(1) var<uniform> count: f32;
@fragment fn fs_main(@builtin(position) at: vec4f) -> @location(0) vec4f { return textureLoad(sum, vec2i(at.xy), 0) / count; }
