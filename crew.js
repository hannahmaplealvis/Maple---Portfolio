/* Original vector puppets. Put each moving part in its own coordinate space. */
(() => {
  const eye = (x, y, rx = 24, ry = 33, angle = 0, gaze = 0) => `
    <g transform="translate(${x} ${y}) rotate(${angle})">
      <g class="lid">
        <ellipse rx="${rx}" ry="${ry}" fill="#fffef5"/>
        <g class="pupil">
          <ellipse cx="${gaze}" cy="1" rx="${rx * .45}" ry="${ry * .53}" fill="#151526"/>
        </g>
      </g>
    </g>`;
  const ink = '#151526';
  const arm = (path, width = 10, color = ink) =>
    `<path class="arm" fill="none" stroke="${color}" stroke-width="${width}" d="${path}"/>`;
  const characters = {
    // A hanging, upside-down squish. The feelers dangle below its eyes.
    pip: [360, 243, `
      <path fill="#ffcf16" d="M69 -38Q90 -73 168 -68L284 -39C295 3 295 80 267 123C259 137 245 146 228 145C221 160 197 172 180 165C157 187 98 181 81 142C57 91 71 29 69 -38Z"/>
      <g transform="rotate(-10 177 100)">
        <path d="M150 60Q173 35 195 61" stroke="${ink}" stroke-width="9" fill="none"/>
        ${eye(142,106,23,32,0,1)}${eye(194,106,23,32,4,-2)}
        <path d="M104 88l-8 11m16-6-5 8m126 2 6-9m5 14 6-8" stroke="#f98335" stroke-width="6" fill="none"/>
      </g>
      ${arm('M80 47C-6 38 65 186 50 125C39 81 1 146 43 170C66 182 44 145 22 172C8 188 19 212 42 211',10)}
      ${arm('M282 37C365 30 301 139 314 88C326 40 369 84 330 118C303 143 328 91 343 119Q355 142 331 150',10)}
      <path d="M151 167C140 207 209 195 186 166C162 138 142 215 201 219" fill="none" stroke="${ink}" stroke-width="10"/>
      <path fill="#ef6338" d="M97 5Q104 0 112 7L111 20Q106 25 98 22ZM208 -13L225 -7 221 10Q210 19 201 7Z"/>
    `],
    // A noisy magenta cut with a spring arm and a pair of blue socks.
    pop: [448, 424, `
      <path fill="#2d56ed" d="M144 322Q154 312 170 322L166 373C237 337 237 412 204 412L130 411Q109 398 129 370Z"/>
      <path d="M140 372Q155 379 171 372" fill="none" stroke="#fffcee" stroke-width="6"/>
      <path fill="#ff649f" d="M78 77L163 92L217 22Q234 0 239 28L254 106L336 86Q366 81 352 107L311 178L364 218Q383 234 356 241L282 259L296 329Q300 354 275 344L205 307L167 365Q151 390 140 362L111 282L29 307Q3 314 14 286L51 213L-9 188Q-32 175-9 161L76 130L55 92Q47 73 78 77Z"/>
      <path d="M124 136l16 8m-32 16 15 7m-41 64 11 13m35-7 11 13M247 80l-7 10M276 287l-14-6m40-153 15-7m-3 103 14 5M175 285l7 13" stroke="#2657e9" stroke-width="10" fill="none"/>
      <g transform="rotate(12 213 168)">
        ${eye(190,162,24,33,-5,4)}${eye(244,162,24,34,5,4)}
        <path d="M203 208L240 204C244 242 206 250 203 208Z" fill="${ink}" stroke="${ink}" stroke-width="6"/>
        <path d="M214 227Q226 219 235 224Q227 240 214 227Z" fill="#ff8a64"/>
        <path d="M149 185l-6 11m20-9-5 11m119-8 10-9m2 14 8-8" stroke="#ed304c" stroke-width="7" fill="none"/>
      </g>
      <path d="M166 86Q136 15 173 15Q200 14 187 61Q143 55 135 11" fill="none" stroke="${ink}" stroke-width="11"/>
      ${arm('M252 282C315 275 321 373 355 354C388 337 337 309 330 349C322 404 403 376 390 335C381 312 351 361 391 367Q427 375 424 333',11)}
    `],
    // A green pear with a small beret, a wavy forelock and rubber fingers.
    skip: [443, 445, `
      <path fill="#7953e2" d="M306 352L303 401C250 377 228 425 252 434L323 435Q345 430 335 410L330 346Z"/>
      <path fill="#20c988" d="M96 164C104 86 156 53 230 65C304 78 313 147 365 184C452 251 430 373 314 394C222 410 77 376 70 283C66 243 91 213 96 164Z"/>
      <path d="M287 190Q307 218 332 226M280 218l20 17m-4 115 18-10m11-6 23-13m-129 27 13 4" fill="none" stroke="#067a67" stroke-width="11"/>
      <g transform="rotate(-12 206 204)">
        <path fill="#3151dd" d="M139 64C99 16 213 -10 250 30C290 76 216 99 179 86Q160 83 139 64Z"/>
        <path d="M155 33Q151 16 127 14M168 89C179 118 225 120 211 92C203 79 196 130 239 105Q261 92 276 111" fill="none" stroke="${ink}" stroke-width="10"/>
        ${eye(149,191,25,35,-5,-3)}${eye(207,189,25,35,4,-3)}
        <path d="M157 240Q180 273 211 239" fill="none" stroke="${ink}" stroke-width="10"/>
        <ellipse cx="117" cy="229" rx="16" ry="9" fill="#ff9f90"/><ellipse cx="241" cy="224" rx="17" ry="10" fill="#ff9f90"/>
      </g>
      ${arm('M119 288C66 338 70 246 40 276C12 304 70 324 65 281C60 237 6 230 13 272C18 303 57 254 32 232Q8 209 22 187',11)}
      <path d="M17 182Q-6 170 6 152Q17 145 29 162Q40 137 50 150Q62 163 41 180Q55 191 40 199Q17 207 17 182Z" fill="#ffcc1d"/>
    `],
    // Two joined violet puffs share headphones.
    loop: [476, 337, `
      <path fill="none" stroke="${ink}" stroke-width="18" d="M105 209C47 -20 369 -36 390 166"/>
      <path d="M109 132C80 22 260 -23 331 54" stroke="#3254ed" stroke-width="27" fill="none"/>
      <path fill="#9465ed" d="M99 160C108 95 190 64 236 107C264 48 353 54 388 109C431 179 381 231 420 303L83 349Q46 232 99 160Z"/>
      <g transform="rotate(-6 244 165)">
        ${eye(198,165,25,34,3,2)}${eye(255,164,25,34,7,2)}
        <path d="M216 211Q228 198 243 212" stroke="${ink}" stroke-width="9" fill="none"/>
        <path d="M145 178l8-10m6 10 8-10m133 3 7-10m8 11 6-10" stroke="#ff9ec6" stroke-width="8" fill="none"/>
      </g>
      <g transform="rotate(14 104 177)">
        <rect x="59" y="135" width="54" height="102" rx="26" fill="${ink}"/>
        <rect x="46" y="133" width="47" height="101" rx="23" fill="#ffcf19"/>
        <path d="M65 172v25" fill="none" stroke="#f27737" stroke-width="9"/>
      </g>
      <g transform="rotate(-16 393 147)">
        <rect x="365" y="105" width="60" height="105" rx="30" fill="${ink}"/>
        <rect x="388" y="107" width="45" height="101" rx="22" fill="#ffcf19"/>
        <path d="M410 142v25" fill="none" stroke="#f27737" stroke-width="9"/>
      </g>
      ${arm('M397 207C455 211 404 285 373 242C354 206 464 223 465 301',9)}
    `],
    // A furry orange clapper, with a two-frame toothy grin.
    zip: [475, 352, `
      <path fill="#ff783d" d="M67 322C34 277 39 231 85 214Q38 148 114 138C99 85 148 64 185 91C203 25 271 48 286 78C341 28 394 80 382 129Q454 121 428 197C476 207 476 274 450 315Z"/>
      <g transform="rotate(8 230 151)">
        ${eye(195,150,26,34,-4,-4)}${eye(252,150,26,34,5,-3)}
        <path d="M193 200Q221 213 258 201L248 222Q216 243 193 200Z" fill="${ink}" stroke="${ink}" stroke-width="7"/>
        <path d="M202 207L217 210 211 220ZM238 209L252 206 244 219Z" fill="white"/>
        <path d="M136 179l8-12m8 12 7-10m139 3 9-11m6 12 8-9" fill="none" stroke="#ffcb21" stroke-width="9"/>
      </g>
      <path d="M212 83C171 65 172 -6 225 23C272 49 229 86 230 45C232 13 314 -4 323 49" stroke="${ink}" stroke-width="11" fill="none"/>
      ${arm('M100 261C54 276 8 244 26 207C42 174 75 222 41 228C12 234 -8 184 20 168Q46 154 46 188Q9 196 15 134',10)}
      <path d="M293 242l11-15 7 21 19-17m-189 11 11 18 12-17" stroke="#df422b" stroke-width="9" fill="none"/>
    `],
    mochi: [300,300, `
      <path d="M57 124Q-5 29 41 18Q69 14 100 85Q135 54 186 77Q218 3 247 15Q292 34 244 118C311 246 225 277 155 264C51 291 -4 205 57 124Z" fill="#58e3ee"/>
      <path d="M56 141l20-15m-11 31 17-9m147 0 19-10" stroke="#2953cf" stroke-width="9"/>
      ${eye(119,145,25,33)}${eye(175,145,25,33)}
      <path d="M116 193Q148 242 180 193" fill="none" stroke="#141425" stroke-width="10"/>
      ${arm('M214 208C239 183 272 246 282 204Q278 176 260 197Q263 222 291 178',9)}
    `],
    sprig: [300, 300, `
      <path d="M143 59Q110 10 55 25Q54 81 143 78Q205 76 225 13Q160 4 143 59Z" fill="#1a9560"/>
      <path d="M76 220L77 261Q42 249 35 268Q27 291 69 288L102 287L99 216M189 213L193 282L247 285Q277 272 252 258L215 260L214 216" fill="#2953e6"/>
      <path d="M55 161C17 107 78 40 135 72C184 28 246 64 238 119C294 139 274 208 240 214Q195 272 145 232C94 269 28 220 55 161Z" fill="#ff668f"/>
      ${eye(115,131,20,28)}${eye(161,131,20,28)}
      <path d="M117 175Q142 209 170 174" fill="none" stroke="${ink}" stroke-width="9"/>
      ${arm('M75 165Q-2 197 16 145C24 122 53 174 21 152Q7 138 13 118',8)}
      ${arm('M220 164C264 209 314 166 278 145Q245 133 264 167Q299 170 281 111',8)}
    `]
  };

  // In the playground the three edge peekers need complete silhouettes.
  const full = {
    pip: {
      box:"0 -104 360 347",
      feet:'<path fill="#e36932" d="M122 -44V-91Q50 -116 65 -73L97 -72V-32ZM210 -37L215 -94Q287 -110 270 -75L239 -74 236 -30Z"/>'
    },
    loop: {
      box:"0 0 476 433",
      feet:'<path fill="#1dba80" d="M141 304L132 378Q79 360 75 409L177 417 189 308ZM300 304L312 420H403Q409 373 351 377L347 288Z"/>',
      hem:'<path fill="#9465ed" d="M83 349Q171 388 249 352Q388 380 420 303L372 235 101 270Z"/>'
    },
    zip: {
      box:"0 0 475 440",
      feet:'<path fill="#304de3" d="M142 313V413H57Q35 364 100 373L102 290ZM353 287L368 363Q440 360 410 409L323 414 312 311Z"/>',
      hem:'<path fill="#ff783d" d="M67 322Q94 364 166 345Q212 386 279 346Q322 376 365 339Q426 360 450 315L430 276 95 275Z"/>'
    }
  };
  document.querySelectorAll('[data-cast]').forEach(node => {
    const [w, h, parts] = characters[node.dataset.cast];
    const body = node.closest(".playground") && full[node.dataset.cast];
    const box = body?.box || `0 0 ${w} ${h}`;
    node.innerHTML = `<svg aria-hidden="true" viewBox="${box}" stroke-linecap="round" stroke-linejoin="round">${body?.feet || ""}${parts}${body?.hem || ""}</svg>`;
  });
})();
