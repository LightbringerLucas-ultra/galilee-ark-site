var s=[.476,.123,.855,.932],a=`
  float mastMask(vec2 ship) {
    vec2 base = vec2(0.33, 0.73);
    vec2 mast = vec2(0.90, 0.02) - base;
    vec2 delta = ship - base;
    float alongMast = clamp(dot(delta, mast) / dot(mast, mast), 0.0, 1.0);
    return 1.0 - smoothstep(0.055, 0.15, length(delta - mast * alongMast));
  }

  float shipMask(vec2 ship) {
    float hullCenter = mix(0.64, 0.97, ship.x);
    vec2 hull = vec2((ship.x - 0.56) / 0.55, (ship.y - hullCenter) / 0.17);
    float hullMask = 1.0 - smoothstep(0.70, 1.12, length(hull));
    float sailCenter = 0.78 - ship.y * 0.48;
    vec2 sails = vec2((ship.x - sailCenter) / 0.28, (ship.y - 0.51) / 0.35);
    float sailMask = 1.0 - smoothstep(0.70, 1.12, length(sails));
    return max(max(hullMask, sailMask), mastMask(ship));
  }
`;export{s as a,a as b};
