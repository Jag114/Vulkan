#version 450

layout(binding = 0) uniform sampler2D screenTex;
layout(location = 0) in vec2 uv;
layout(location = 0) out vec4 outColor;

void main() {
    vec2 resolution = vec2(textureSize(screenTex, 0));
    vec2 texel = 1.0 / resolution;

    vec3 rgbNW = texture(screenTex, uv + vec2(-1.0, -1.0) * texel).rgb;
    vec3 rgbNE = texture(screenTex, uv + vec2( 1.0, -1.0) * texel).rgb;
    vec3 rgbSW = texture(screenTex, uv + vec2(-1.0,  1.0) * texel).rgb;
    vec3 rgbSE = texture(screenTex, uv + vec2( 1.0,  1.0) * texel).rgb;
    vec3 rgbM  = texture(screenTex, uv).rgb;

    vec3 luma = vec3(0.299, 0.587, 0.114);

    float lumaNW = dot(rgbNW, luma);
    float lumaNE = dot(rgbNE, luma);
    float lumaSW = dot(rgbSW, luma);
    float lumaSE = dot(rgbSE, luma);
    float lumaM  = dot(rgbM,  luma);

    float lumaMin = min(lumaM, min(min(lumaNW, lumaNE), min(lumaSW, lumaSE)));
    float lumaMax = max(lumaM, max(max(lumaNW, lumaNE), max(lumaSW, lumaSE)));

    vec2 dir;
    dir.x = -((lumaNW + lumaNE) - (lumaSW + lumaSE));
    dir.y =  ((lumaNW + lumaSW) - (lumaNE + lumaSE));

    float dirReduce = max(
        (lumaNW + lumaNE + lumaSW + lumaSE) * 0.25 * 0.5,
        1.0 / 128.0
    );

    float rcpDirMin = 1.0 / (min(abs(dir.x), abs(dir.y)) + dirReduce);
    dir = clamp(dir * rcpDirMin * texel, -8.0 * texel, 8.0 * texel);

    vec3 result = 0.5 * (
        texture(screenTex, uv + dir * (1.0 / 3.0 - 0.5)).rgb +
        texture(screenTex, uv + dir * (2.0 / 3.0 - 0.5)).rgb
    );

    outColor = vec4(result, 1.0);
}
