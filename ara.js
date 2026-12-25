// Coco, l'ara bleu et jaune du Brésil, avec sa coiffe de carnaval.
const plume = (x, y, a, l, c) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0C-11 ${-l * 0.35} -10 ${-l * 0.8} 0 ${-l}C10 ${-l * 0.8} 11 ${-l * 0.35} 0 0Z" fill="${c}"/><path d="M0 -4V${-l * 0.72}" stroke-width="2"/></g>`;
export const ara = (cls = '') => `<svg class="mascot ${cls}" viewBox="-11 -24 222 226" aria-hidden="true">
<g stroke="#1B1038" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
<path d="M66 140C50 160 36 178 22 196C42 194 58 184 70 170Z" fill="#FF4F5E"/><path d="M74 146C64 166 56 182 48 198C68 190 82 176 90 158Z" fill="#1E8BFF"/>
<path d="M98 168v16M118 168v16" stroke-width="12"/><path d="M98 168v16M118 168v16" stroke="#8A7F9E" stroke-width="5"/>
<path d="M58 118C54 84 74 58 106 58S152 84 150 116C148 150 130 174 106 174S62 152 58 118Z" fill="#FFC61A"/>
<g class="wing"><path d="M60 98C42 118 40 152 62 172C80 160 92 134 86 104Z" fill="#1E8BFF"/><path d="M52 130C60 134 70 132 78 124M52 148C60 150 68 147 74 140" fill="none" stroke-width="4"/></g>
<g class="crown">${plume(88, 54, -58, 60, '#9B5CFF')}${plume(132, 52, 56, 58, '#FF8A1F')}${plume(96, 50, -31, 68, '#FF4FA3')}${plume(124, 48, 31, 66, '#2FD07F')}${plume(110, 48, 0, 66, '#FF4F5E')}</g>
<path d="M70 78C66 46 86 30 112 30S152 50 150 78C148 104 130 112 110 112S72 104 70 78Z" fill="#1E8BFF"/>
<path d="M104 62C114 54 134 54 142 64C148 78 144 98 128 102C112 102 98 92 98 78C98 70 100 66 104 62Z" fill="#FFFDF6" stroke-width="4"/>
<path d="M106 88l10 5M112 82l10 4" fill="none" stroke-width="2.5"/>
<path d="M134 62C160 50 184 68 180 96C179 108 172 114 166 116C168 102 158 94 144 94C132 90 126 72 134 62Z" fill="#33264F"/>
<path d="M136 94C148 92 158 96 158 104C152 112 138 110 132 102Z" fill="#564774"/>
<path d="M74 52C92 38 128 36 148 52L144 62C126 50 98 50 80 64Z" fill="#FFC61A"/><circle cx="112" cy="47" r="6" fill="#FF4F5E" stroke-width="3"/><circle cx="92" cy="52" r="3.5" fill="#2FD07F" stroke-width="2.5"/><circle cx="132" cy="50" r="3.5" fill="#35B6FF" stroke-width="2.5"/>
</g>
<path d="M146 64C158 60 168 66 172 76" fill="none" stroke="#8D7DB0" stroke-width="4" stroke-linecap="round"/>
<g class="eye"><circle cx="118" cy="72" r="9" fill="#FFC61A" stroke="#1B1038" stroke-width="3.5"/><circle cx="119" cy="72" r="5" fill="#1B1038"/><circle cx="121" cy="70" r="2" fill="#fff"/></g>
</svg>`;
