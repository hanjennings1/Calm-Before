// Three color moods, like the mockup's cards (warm sunset, sage, dusk)
const PALETTES = [
    { sky: "#EBCB8B", sun: "#C8643F", far: "#A0583F", near: "#3E5E4C", ground: "#2F4A3A", trail: "#F3E4C0", trees: "#24382C", snow: "#F8EDD5" },
    { sky: "#DCD9B0", sun: "#D9A92E", far: "#8B9A6E", near: "#5E7A63", ground: "#3C5A47", trail: "#EFE6C6", trees: "#2A4033", snow: "#F8F1DA" },
    { sky: "#E3CFA8", sun: "#C8643F", far: "#7E5A66", near: "#4F6B57", ground: "#344C3D", trail: "#F3E4C0", trees: "#24382C", snow: "#F8EDD5" },
];

// Pine trees: x position, base y, height
const TREES = [
    [22, 116, 30], [38, 118, 22], [54, 116, 27],
    [268, 114, 24], [284, 116, 32], [300, 118, 22],
];

/** A small decorative mountain scene. `variant` picks one of the color moods. */
function Landscape({ variant = 0 }) {
    const c = PALETTES[variant % PALETTES.length];

    return (
        <svg
            viewBox="0 0 320 130"
            preserveAspectRatio="xMidYMid slice"
            className="block h-full w-full"
            aria-hidden="true"
        >
            <rect width="320" height="130" fill={c.sky} />
            <circle cx="238" cy="40" r="22" fill={c.sun} />

            {/* Far mountains with a snowcap on the tallest peak */}
            <polygon points="0,95 70,45 120,80 175,25 245,85 320,55 320,130 0,130" fill={c.far} />
            <polygon points="175,25 161,39 170,36 176,42 182,36 189,41" fill={c.snow} />

            {/* Near hills, ground and a winding trail */}
            <path d="M0,105 C60,85 110,95 160,100 C220,106 270,88 320,92 L320,130 L0,130 Z" fill={c.near} />
            <path d="M0,118 C80,108 200,124 320,112 L320,130 L0,130 Z" fill={c.ground} />
            <path
                d="M150,130 C150,118 186,113 176,104 C168,98 190,95 202,93"
                stroke={c.trail}
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
            />

            {/* Pines: a triangle plus a small trunk */}
            {TREES.map(([x, y, h]) => (
                <g key={`${x}-${y}`} fill={c.trees}>
                    <polygon points={`${x},${y - h} ${x - h * 0.35},${y} ${x + h * 0.35},${y}`} />
                    <rect x={x - 1.5} y={y} width="3" height="5" />
                </g>
            ))}
        </svg>
    );
}

export default Landscape;