import React from 'react';
import type { IllustrationId } from '../types/print';

export interface IllustrationOption {
  id: IllustrationId;
  label: string;
  caption: string;
}

export const ILLUSTRATION_OPTIONS: IllustrationOption[] = [
  {
    id: 'cake',
    label: 'Birthday Cake',
    caption: 'Pedestal cake with cherries',
  },
  {
    id: 'balloons',
    label: 'Balloons',
    caption: 'Festive ribbon bouquet',
  },
  {
    id: 'glasses',
    label: 'Toast Glasses',
    caption: 'Clinking party flutes',
  },
  {
    id: 'gift',
    label: 'Gift Box',
    caption: 'Wrapped present with bow',
  },
];

interface InvitationArtworkProps {
  illustrationId: IllustrationId;
  x: number;
  y: number;
  scale?: number;
  primaryInk: string;
  accentInk: string;
  pageFill: string;
}

/**
 * Pure vector hand-drawn ink-sketch illustrations in a normalized 220 x 190 coordinate space.
 * Uses only flat strokes/fills and explicit inline SVG attributes for 100% svg2pdf.js parity.
 */
export function InvitationArtwork({
  illustrationId,
  x,
  y,
  scale = 1,
  primaryInk,
  accentInk,
  pageFill,
}: InvitationArtworkProps) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {illustrationId === 'cake' ? (
        <BirthdayCakeSketch
          primaryInk={primaryInk}
          accentInk={accentInk}
          pageFill={pageFill}
        />
      ) : illustrationId === 'balloons' ? (
        <BalloonsBouquetSketch
          primaryInk={primaryInk}
          accentInk={accentInk}
          pageFill={pageFill}
        />
      ) : illustrationId === 'glasses' ? (
        <CelebrationGlassesSketch
          primaryInk={primaryInk}
          accentInk={accentInk}
          pageFill={pageFill}
        />
      ) : (
        <WrappedGiftSketch
          primaryInk={primaryInk}
          accentInk={accentInk}
          pageFill={pageFill}
        />
      )}
    </g>
  );
}

interface SketchPaletteProps {
  primaryInk: string;
  accentInk: string;
  pageFill: string;
}

/**
 * Pedestal birthday cake with scalloped dish, piped looped frosting garland,
 * cream rosettes, and four stemmed cherries (faithful to the editorial reference).
 */
function BirthdayCakeSketch({ primaryInk, accentInk, pageFill }: SketchPaletteProps) {
  return (
    <g
      fill="none"
      stroke={primaryInk}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Pedestal Foot Base */}
      <path
        d="M 88 171 C 86 179, 134 179, 132 171 C 127 165, 121 159, 118 153 L 102 153 C 99 159, 93 165, 88 171 Z"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.2}
      />
      {/* Base Rim Highlight & Shading Ticks */}
      <path
        d="M 91 174 C 102 179, 119 179, 129 174"
        stroke={primaryInk}
        strokeWidth={1.6}
      />
      <path
        d="M 116 159 C 118 164, 122 167, 125 169"
        stroke={accentInk}
        strokeWidth={1.3}
      />
      <path
        d="M 112 165 C 114 168, 116 170, 119 171"
        stroke={accentInk}
        strokeWidth={1.2}
      />
      <path
        d="M 104 160 C 102 164, 99 167, 96 169"
        stroke={accentInk}
        strokeWidth={1.2}
      />

      {/* Turned Pedestal Collar Rings */}
      <path
        d="M 103 148 C 101 153, 119 153, 117 148"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={1.9}
      />
      <ellipse
        cx={110}
        cy={142}
        rx={12}
        ry={4.2}
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.1}
      />

      {/* Tapered Upper Stem */}
      <path
        d="M 101 116 C 104 124, 105 131, 106 138 M 119 116 C 116 124, 115 131, 114 138"
        stroke={primaryInk}
        strokeWidth={2.1}
      />
      {/* Subtle Vertical Sketch Shading on Stem */}
      <path
        d="M 112 119 C 112 125, 111.5 131, 111 136"
        stroke={accentInk}
        strokeWidth={1.2}
      />
      <path
        d="M 106.5 120 C 107.5 125, 108 129, 108.5 133"
        stroke={accentInk}
        strokeWidth={1.1}
      />

      {/* Scalloped Pedestal Cake Platter */}
      <path
        d="M 41 101 C 37 109, 54 114, 68 116 C 85 119, 135 119, 152 116 C 166 114, 183 109, 179 101 C 176 94, 165 90, 154 88 L 66 88 C 55 90, 44 94, 41 101 Z"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.2}
      />
      {/* Platter Inner Dish Rim */}
      <path
        d="M 49 101 C 57 111, 163 111, 171 101"
        stroke={primaryInk}
        strokeWidth={1.5}
      />
      {/* Soft Ruffled Platter Under-Edge Accent */}
      <path
        d="M 55 113 C 68 117, 84 117, 97 118 C 110 119, 128 119, 146 117 C 156 116, 164 114, 170 111"
        stroke={accentInk}
        strokeWidth={1.2}
      />

      {/* Cake Body Cylinder */}
      <path
        d="M 54 64 L 56 97 C 66 107, 154 107, 164 97 L 166 64"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.2}
      />
      {/* Cake Top Rim Oval */}
      <ellipse
        cx={110}
        cy={64}
        rx={56}
        ry={14.5}
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.1}
      />

      {/* Cake Bottom Frosting Shadow Curve */}
      <path
        d="M 59 94 C 76 103, 144 103, 161 94"
        stroke={accentInk}
        strokeWidth={1.3}
      />

      {/* Continuous Looped Piped Frosting Garland Across Cake Belly */}
      <path
        d="M 55 82 C 62 91, 69 91, 69 83 C 69 78, 63 79, 64 85 C 66 93, 81 94, 83 85 C 84 80, 77 80, 78 86 C 80 94, 96 95, 98 86 C 99 81, 92 81, 93 87 C 95 95, 111 96, 113 87 C 114 81, 107 81, 108 87 C 110 95, 126 95, 128 86 C 129 80, 122 80, 123 86 C 125 94, 141 94, 143 85 C 144 80, 137 80, 138 85 C 140 92, 155 92, 158 83 C 159 78, 153 78, 154 83 C 155 88, 162 88, 165 81"
        stroke={primaryInk}
        strokeWidth={1.9}
      />

      {/* Piped Buttercream Rosettes Along Top Front Rim */}
      <path
        d="M 58 67 C 55 62, 62 58, 66 62 C 69 59, 75 63, 71 68 C 68 72, 61 71, 58 67 Z"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={1.8}
      />
      <path
        d="M 73 71 C 70 66, 77 62, 82 66 C 86 63, 91 67, 88 72 C 84 76, 76 75, 73 71 Z"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={1.8}
      />
      <path
        d="M 90 73 C 88 68, 96 64, 100 68 C 104 65, 110 69, 106 74 C 102 78, 93 77, 90 73 Z"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={1.8}
      />
      <path
        d="M 109 74 C 107 68, 115 65, 119 69 C 123 66, 129 70, 125 75 C 121 78, 112 78, 109 74 Z"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={1.8}
      />
      <path
        d="M 128 72 C 126 67, 134 63, 138 67 C 142 64, 148 68, 144 73 C 140 76, 131 76, 128 72 Z"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={1.8}
      />
      <path
        d="M 146 68 C 144 63, 151 59, 155 63 C 159 60, 165 64, 161 69 C 157 72, 149 72, 146 68 Z"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={1.8}
      />

      {/* Back Cherry (tucked behind front trio) */}
      <circle
        cx={103}
        cy={45}
        r={9.5}
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.1}
      />
      <path
        d="M 103 39 C 105 30, 108 24, 112 18"
        stroke={primaryInk}
        strokeWidth={1.8}
      />

      {/* Left Front Cherry */}
      <circle
        cx={87}
        cy={54}
        r={10.5}
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.2}
      />
      <path
        d="M 83 51 C 83 48, 86 47, 89 48"
        stroke={accentInk}
        strokeWidth={1.4}
      />
      <path
        d="M 86 48 C 85 38, 84 30, 84 22"
        stroke={primaryInk}
        strokeWidth={1.85}
      />

      {/* Center Front Cherry */}
      <circle
        cx={109}
        cy={56}
        r={10.5}
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.2}
      />
      <path
        d="M 105 53 C 105 50, 108 49, 111 50"
        stroke={accentInk}
        strokeWidth={1.4}
      />
      <path
        d="M 109 50 C 111 41, 115 34, 120 28"
        stroke={primaryInk}
        strokeWidth={1.85}
      />

      {/* Right Front Cherry */}
      <circle
        cx={131}
        cy={53}
        r={10.5}
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.2}
      />
      <path
        d="M 127 50 C 127 47, 130 46, 133 47"
        stroke={accentInk}
        strokeWidth={1.4}
      />
      <path
        d="M 131 47 C 130 35, 133 23, 139 14"
        stroke={primaryInk}
        strokeWidth={1.9}
      />
    </g>
  );
}

/**
 * Festive hand-drawn bouquet of five overlapping party balloons with curling strings,
 * tied ribbon bow, and delicate four-point sparkle stars.
 */
function BalloonsBouquetSketch({ primaryInk, accentInk, pageFill }: SketchPaletteProps) {
  return (
    <g
      fill="none"
      stroke={primaryInk}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Flowing Balloon Strings Converging to Bow */}
      <path
        d="M 68 103 C 73 122, 92 134, 109 148"
        stroke={primaryInk}
        strokeWidth={1.7}
      />
      <path
        d="M 152 103 C 146 122, 127 134, 111 148"
        stroke={primaryInk}
        strokeWidth={1.7}
      />
      <path
        d="M 90 112 C 95 126, 104 136, 110 148"
        stroke={primaryInk}
        strokeWidth={1.7}
      />
      <path
        d="M 131 112 C 125 126, 116 136, 110 148"
        stroke={primaryInk}
        strokeWidth={1.7}
      />
      <path
        d="M 110 96 C 109 116, 111 132, 110 148"
        stroke={primaryInk}
        strokeWidth={1.7}
      />

      {/* Loose Tied Bow & Curling Tails */}
      <path
        d="M 110 148 C 98 142, 91 151, 100 155 C 105 157, 108 152, 110 149"
        stroke={accentInk}
        strokeWidth={1.85}
      />
      <path
        d="M 110 148 C 122 142, 129 151, 120 155 C 115 157, 112 152, 110 149"
        stroke={accentInk}
        strokeWidth={1.85}
      />
      <path
        d="M 109 150 C 104 162, 96 168, 99 178"
        stroke={primaryInk}
        strokeWidth={1.75}
      />
      <path
        d="M 111 150 C 117 161, 125 167, 121 178"
        stroke={primaryInk}
        strokeWidth={1.75}
      />

      {/* Back-Left Balloon */}
      <path
        d="M 65 99 L 69 104 L 72 99"
        stroke={primaryInk}
        strokeWidth={1.8}
      />
      <ellipse
        cx={68}
        cy={72}
        rx={22}
        ry={27}
        transform="rotate(-14 68 72)"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.1}
      />
      <path
        d="M 55 62 C 56 54, 62 49, 68 49"
        stroke={accentInk}
        strokeWidth={1.4}
      />

      {/* Back-Right Balloon */}
      <path
        d="M 149 99 L 152 104 L 156 99"
        stroke={primaryInk}
        strokeWidth={1.8}
      />
      <ellipse
        cx={152}
        cy={72}
        rx={22}
        ry={27}
        transform="rotate(14 152 72)"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.1}
      />
      <path
        d="M 144 53 C 149 48, 156 49, 161 55"
        stroke={accentInk}
        strokeWidth={1.4}
      />

      {/* Center Tall Crown Balloon */}
      <path
        d="M 107 90 L 110 95 L 113 90"
        stroke={primaryInk}
        strokeWidth={1.8}
      />
      <ellipse
        cx={110}
        cy={55}
        rx={25}
        ry={32}
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.2}
      />
      <path
        d="M 96 44 C 97 35, 103 29, 111 29"
        stroke={accentInk}
        strokeWidth={1.5}
      />

      {/* Front-Left Balloon */}
      <path
        d="M 87 107 L 90 112 L 93 107"
        stroke={primaryInk}
        strokeWidth={1.8}
      />
      <ellipse
        cx={90}
        cy={81}
        rx={22}
        ry={27}
        transform="rotate(-7 90 81)"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.2}
      />
      <path
        d="M 78 72 C 79 65, 84 60, 90 60"
        stroke={accentInk}
        strokeWidth={1.4}
      />

      {/* Front-Right Balloon */}
      <path
        d="M 128 107 L 131 112 L 134 107"
        stroke={primaryInk}
        strokeWidth={1.8}
      />
      <ellipse
        cx={131}
        cy={81}
        rx={22}
        ry={27}
        transform="rotate(7 131 81)"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.2}
      />
      <path
        d="M 122 62 C 127 59, 134 61, 138 67"
        stroke={accentInk}
        strokeWidth={1.4}
      />

      {/* Delicate Hand-Drawn Sparkle Stars */}
      <path
        d="M 42 36 Q 42 43 35 43 Q 42 43 42 50 Q 42 43 49 43 Q 42 43 42 36 Z"
        stroke={accentInk}
        strokeWidth={1.4}
      />
      <path
        d="M 179 42 Q 179 48 173 48 Q 179 48 179 54 Q 179 48 185 48 Q 179 48 179 42 Z"
        stroke={accentInk}
        strokeWidth={1.4}
      />
      <circle cx={68} cy={28} r={2} fill={accentInk} stroke="none" />
      <circle cx={157} cy={29} r={1.8} fill={accentInk} stroke="none" />
      <circle cx={175} cy={96} r={1.8} fill={accentInk} stroke="none" />
    </g>
  );
}

/**
 * Two clinking celebration glasses tilted in a joyful toast with rising bubbles
 * and delicate radiating sparkle accents.
 */
function CelebrationGlassesSketch({ primaryInk, accentInk, pageFill }: SketchPaletteProps) {
  return (
    <g
      fill="none"
      stroke={primaryInk}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Left Tilted Flute */}
      <g transform="rotate(-14 96 112)">
        {/* Glass Bowl */}
        <path
          d="M 79 48 L 109 48 L 106 95 C 105 109, 83 109, 82 95 Z"
          fill={pageFill}
          stroke={primaryInk}
          strokeWidth={2.2}
        />
        {/* Rim Ellipse */}
        <ellipse
          cx={94}
          cy={48}
          rx={15}
          ry={3.8}
          fill={pageFill}
          stroke={primaryInk}
          strokeWidth={1.8}
        />
        {/* Liquid Level Wave */}
        <path
          d="M 81 71 C 88 74, 100 74, 107 71"
          stroke={accentInk}
          strokeWidth={1.5}
        />
        {/* Glass Highlight */}
        <path
          d="M 85 57 L 86 92"
          stroke={accentInk}
          strokeWidth={1.2}
        />
        {/* Slender Stem & Base */}
        <line x1={94} y1={106} x2={94} y2={162} stroke={primaryInk} strokeWidth={2.2} />
        <ellipse
          cx={94}
          cy={164}
          rx={19}
          ry={5.5}
          fill={pageFill}
          stroke={primaryInk}
          strokeWidth={2.1}
        />
      </g>

      {/* Right Tilted Flute */}
      <g transform="rotate(14 124 112)">
        {/* Glass Bowl */}
        <path
          d="M 111 48 L 141 48 L 138 95 C 137 109, 115 109, 114 95 Z"
          fill={pageFill}
          stroke={primaryInk}
          strokeWidth={2.2}
        />
        {/* Rim Ellipse */}
        <ellipse
          cx={126}
          cy={48}
          rx={15}
          ry={3.8}
          fill={pageFill}
          stroke={primaryInk}
          strokeWidth={1.8}
        />
        {/* Liquid Level Wave */}
        <path
          d="M 113 71 C 120 74, 132 74, 139 71"
          stroke={accentInk}
          strokeWidth={1.5}
        />
        {/* Glass Highlight */}
        <path
          d="M 134 57 L 133 92"
          stroke={accentInk}
          strokeWidth={1.2}
        />
        {/* Slender Stem & Base */}
        <line x1={126} y1={106} x2={126} y2={162} stroke={primaryInk} strokeWidth={2.2} />
        <ellipse
          cx={126}
          cy={164}
          rx={19}
          ry={5.5}
          fill={pageFill}
          stroke={primaryInk}
          strokeWidth={2.1}
        />
      </g>

      {/* Joyful Clink Burst & Rising Effervescent Bubbles */}
      <line x1={110} y1={31} x2={110} y2={20} stroke={accentInk} strokeWidth={1.7} />
      <line x1={101} y1={34} x2={93} y2={26} stroke={accentInk} strokeWidth={1.6} />
      <line x1={119} y1={34} x2={127} y2={26} stroke={accentInk} strokeWidth={1.6} />

      <circle cx={88} cy={41} r={2.2} stroke={accentInk} strokeWidth={1.4} />
      <circle cx={132} cy={40} r={2.4} stroke={accentInk} strokeWidth={1.4} />
      <circle cx={110} cy={41} r={1.8} fill={accentInk} stroke="none" />

      {/* Accent Sparkle Stars */}
      <path
        d="M 55 58 Q 55 64 49 64 Q 55 64 55 70 Q 55 64 61 64 Q 55 64 55 58 Z"
        stroke={accentInk}
        strokeWidth={1.4}
      />
      <path
        d="M 166 56 Q 166 62 160 62 Q 166 62 166 68 Q 166 62 172 62 Q 166 62 166 56 Z"
        stroke={accentInk}
        strokeWidth={1.4}
      />
    </g>
  );
}

/**
 * Hand-drawn birthday gift box with overhanging lid, crisp wrapping ribbon,
 * airy layered bow, and floating sparkle stars.
 */
function WrappedGiftSketch({ primaryInk, accentInk, pageFill }: SketchPaletteProps) {
  return (
    <g
      fill="none"
      stroke={primaryInk}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Gift Box Main Body */}
      <path
        d="M 65 88 L 66 165 C 66 168, 69 170, 72 170 L 148 170 C 151 170, 154 168, 154 165 L 155 88 Z"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.2}
      />

      {/* Horizontal Ribbon Band Across Box */}
      <path
        d="M 66 123 L 154 123 M 66 136 L 154 136"
        stroke={accentInk}
        strokeWidth={1.8}
      />

      {/* Vertical Ribbon Band Down Box */}
      <rect
        x={101}
        y={88}
        width={18}
        height={82}
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={1.9}
      />

      {/* Subtle Sketch Shading Lines Along Right Side of Box */}
      <line x1={146} y1={96} x2={146} y2={116} stroke={accentInk} strokeWidth={1.2} />
      <line x1={146} y1={143} x2={146} y2={162} stroke={accentInk} strokeWidth={1.2} />

      {/* Overhanging Gift Lid */}
      <path
        d="M 59 69 C 59 66, 61 65, 64 65 L 156 65 C 159 65, 161 66, 161 69 L 160 88 L 60 88 Z"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.2}
      />
      {/* Vertical Ribbon Across Lid */}
      <rect
        x={101}
        y={65}
        width={18}
        height={23}
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={1.9}
      />

      {/* Flowing Curling Ribbon Tails Draping Over Lid */}
      <path
        d="M 104 65 C 94 74, 86 85, 81 98 C 86 96, 89 98, 91 102 C 96 90, 102 78, 107 68"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={1.9}
      />
      <path
        d="M 116 65 C 126 74, 134 85, 139 98 C 134 96, 131 98, 129 102 C 124 90, 118 78, 113 68"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={1.9}
      />

      {/* Airy Hand-Tied Multi-Loop Bow */}
      <path
        d="M 106 62 C 88 57, 68 44, 75 30 C 82 18, 101 32, 108 56"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.2}
      />
      <path
        d="M 104 59 C 93 52, 83 43, 86 36 C 89 31, 98 38, 106 54"
        stroke={accentInk}
        strokeWidth={1.4}
      />
      <path
        d="M 114 62 C 132 57, 152 44, 145 30 C 138 18, 119 32, 112 56"
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.2}
      />
      <path
        d="M 116 59 C 127 52, 137 43, 134 36 C 131 31, 122 38, 114 54"
        stroke={accentInk}
        strokeWidth={1.4}
      />
      {/* Central Bow Knot */}
      <ellipse
        cx={110}
        cy={60}
        rx={7.5}
        ry={6.5}
        fill={pageFill}
        stroke={primaryInk}
        strokeWidth={2.1}
      />

      {/* Floating Sparkle Stars & Confetti Dots */}
      <path
        d="M 48 42 Q 48 48 42 48 Q 48 48 48 54 Q 48 48 54 48 Q 48 48 48 42 Z"
        stroke={accentInk}
        strokeWidth={1.4}
      />
      <path
        d="M 173 45 Q 173 51 167 51 Q 173 51 173 57 Q 173 51 179 51 Q 173 51 173 45 Z"
        stroke={accentInk}
        strokeWidth={1.4}
      />
      <circle cx={60} cy={29} r={1.9} fill={accentInk} stroke="none" />
      <circle cx={162} cy={31} r={2} fill={accentInk} stroke="none" />
      <circle cx={175} cy={83} r={1.8} fill={accentInk} stroke="none" />
    </g>
  );
}
