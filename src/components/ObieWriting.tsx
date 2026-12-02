import { ObieFront } from "@/components/ObieFront";
import { Blob, FUR, LINE, fluff } from "@/components/ObieRig";

/**
 * Obie writing in a notebook — the empty history tab.
 *
 * ObieFront with an open notebook in front of him and a pencil in his paw
 * that scribbles now and then (globals.css, "Obie writing"). Decorative.
 */
export function ObieWriting({ className = "" }: { className?: string }) {
  return (
    <ObieFront className={`obie-act-rest ${className}`}>
      <g>
        {/* The open notebook, resting on his lap. */}
        <path d="M34 134 L80 140 L126 134 L124 160 L80 165 L36 160 Z" fill="#FBF4E4" stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
        <path d="M80 140 V165" stroke={LINE} strokeWidth={1.6} />
        <path d="M43 143 L72 146.5 M43 150 L72 153.5 M88 146.5 L116 143 M88 153.5 L110 151" stroke="#C9BBA0" strokeWidth={1.4} strokeLinecap="round" />
        <path className="obie-write-line" d="M88 160 L104 158.6" stroke="#5b8a6f" strokeWidth={1.6} strokeLinecap="round" pathLength={1} />
        {/* The pencil, in his right paw (on our right). */}
        <g className="obie-write-pencil" style={{ transformOrigin: "104px 150px" }}>
          <path d="M100 152 L114 124 L119 126.5 L105 154.5 Z" fill="#F2C14E" stroke={LINE} strokeWidth={1.6} strokeLinejoin="round" />
          <path d="M100 152 L102.5 147.6 L106.4 149.6 L105 154.5 Z" fill="#F6E3C4" stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M114 124 L115.4 121.2 L120.4 123.7 L119 126.5 Z" fill="#E88B8B" stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          {/* His paw, wrapped round the pencil. */}
          <Blob parts={fluff(109, 141, 8.5, 7, 7, 3.4)} fill={FUR} />
        </g>
        {/* The other paw, holding the page down. */}
        <Blob parts={fluff(56, 146, 8.5, 6.5, 7, 3.4)} fill={FUR} />
      </g>
    </ObieFront>
  );
}
