"use client";

import { useState } from "react";

interface Zone {
  id: string;
  label: string;
  gridCol: number;
  gridRow: number;
  colSpan: number;
  rowSpan: number;
}

interface FieldData {
  id: string;
  fieldType: string;
  gridColumns: number;
  gridRows: number;
}

interface ZoneAssignment {
  zoneId: string;
  gameLabel?: string;
  color?: string;
}

interface FieldVisualizationProps {
  field: FieldData;
  zones: Zone[];
  assignments?: ZoneAssignment[];
  onZoneClick?: (zone: Zone) => void;
  selectedZoneIds?: string[];
  width?: number;
  height?: number;
}

const FIELD_COLORS: Record<string, { bg: string; stripe: string; border: string }> = {
  soccer_turf: { bg: "#1a5c2a", stripe: "#1d6830", border: "#145222" },
  grass: { bg: "#2d8a4e", stripe: "#339957", border: "#247a3f" },
  gravel: { bg: "#8B7355", stripe: "#9B8365", border: "#7B6345" },
  school_gym: { bg: "#C4A882", stripe: "#D4B892", border: "#B49872" },
};

const ZONE_COLORS = [
  "#3b82f6", "#ef4444", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899",
  "#06b6d4", "#f97316", "#14b8a6", "#6366f1",
];

export function FieldVisualization({
  field,
  zones,
  assignments = [],
  onZoneClick,
  selectedZoneIds = [],
  width = 400,
  height = 280,
}: FieldVisualizationProps) {
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);

  const colors = FIELD_COLORS[field.fieldType] || FIELD_COLORS.grass;
  const padding = 20;
  const fieldWidth = width - padding * 2;
  const fieldHeight = height - padding * 2;
  const cellWidth = fieldWidth / field.gridColumns;
  const cellHeight = fieldHeight / field.gridRows;

  const assignmentMap = new Map(assignments.map((a) => [a.zoneId, a]));

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="rounded-lg">
      {/* Background */}
      <rect x="0" y="0" width={width} height={height} fill={colors.bg} rx="8" />

      {/* Field stripes */}
      {field.fieldType !== "school_gym" && (
        <>
          {Array.from({ length: 8 }).map((_, i) => (
            i % 2 === 0 && (
              <rect
                key={`stripe-${i}`}
                x={padding}
                y={padding + (i * fieldHeight) / 8}
                width={fieldWidth}
                height={fieldHeight / 8}
                fill={colors.stripe}
                opacity="0.5"
              />
            )
          ))}
        </>
      )}

      {/* Gym court lines */}
      {field.fieldType === "school_gym" && (
        <>
          <rect x={padding} y={padding} width={fieldWidth} height={fieldHeight} fill="none" stroke="#8B7355" strokeWidth="2" />
          <line x1={padding} y1={padding + fieldHeight / 2} x2={padding + fieldWidth} y2={padding + fieldHeight / 2} stroke="#8B7355" strokeWidth="1.5" />
          <circle cx={padding + fieldWidth / 2} cy={padding + fieldHeight / 2} r={fieldHeight / 6} fill="none" stroke="#8B7355" strokeWidth="1.5" />
        </>
      )}

      {/* Soccer field markings */}
      {(field.fieldType === "soccer_turf" || field.fieldType === "grass") && (
        <>
          <rect x={padding + 2} y={padding + 2} width={fieldWidth - 4} height={fieldHeight - 4} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
          <line x1={padding + 2} y1={padding + fieldHeight / 2} x2={padding + fieldWidth - 2} y2={padding + fieldHeight / 2} stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
          <circle cx={padding + fieldWidth / 2} cy={padding + fieldHeight / 2} r={Math.min(fieldWidth, fieldHeight) / 6} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
          <circle cx={padding + fieldWidth / 2} cy={padding + fieldHeight / 2} r="3" fill="rgba(255,255,255,0.5)" />
          <rect x={padding + fieldWidth / 4} y={padding + 2} width={fieldWidth / 2} height={fieldHeight / 6} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
          <rect x={padding + fieldWidth / 4} y={padding + fieldHeight - fieldHeight / 6 - 2} width={fieldWidth / 2} height={fieldHeight / 6} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        </>
      )}

      {/* Grid zones */}
      {zones.map((zone) => {
        const x = padding + zone.gridCol * cellWidth;
        const y = padding + zone.gridRow * cellHeight;
        const w = zone.colSpan * cellWidth;
        const h = zone.rowSpan * cellHeight;
        const assignment = assignmentMap.get(zone.id);
        const isSelected = selectedZoneIds.includes(zone.id);
        const isHovered = hoveredZone === zone.id;
        const isClickable = !!onZoneClick;

        let fillColor = "transparent";
        let fillOpacity = 0;
        let strokeColor = "rgba(255,255,255,0.3)";
        let strokeDash = "6,4";

        if (assignment) {
          fillColor = assignment.color || ZONE_COLORS[zones.indexOf(zone) % ZONE_COLORS.length];
          fillOpacity = 0.45;
          strokeColor = fillColor;
          strokeDash = "";
        }

        if (isSelected) {
          fillColor = "#3b82f6";
          fillOpacity = 0.35;
          strokeColor = "#3b82f6";
          strokeDash = "";
        }

        if (isHovered && isClickable) {
          fillOpacity = Math.max(fillOpacity, 0.2);
        }

        return (
          <g
            key={zone.id}
            onMouseEnter={() => setHoveredZone(zone.id)}
            onMouseLeave={() => setHoveredZone(null)}
            onClick={() => onZoneClick?.(zone)}
            style={{ cursor: isClickable ? "pointer" : "default" }}
          >
            <rect
              x={x + 2}
              y={y + 2}
              width={w - 4}
              height={h - 4}
              fill={fillColor}
              fillOpacity={fillOpacity}
              stroke={strokeColor}
              strokeWidth={isSelected || isHovered ? 2 : 1.5}
              strokeDasharray={strokeDash}
              rx="4"
            />
            <text
              x={x + w / 2}
              y={y + h / 2 - (assignment?.gameLabel ? 6 : 0)}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="rgba(255,255,255,0.8)"
              fontSize="11"
              fontWeight="500"
            >
              {zone.label}
            </text>
            {assignment?.gameLabel && (
              <text
                x={x + w / 2}
                y={y + h / 2 + 10}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="white"
                fontSize="9"
                fontWeight="600"
              >
                {assignment.gameLabel}
              </text>
            )}
          </g>
        );
      })}

      {/* Tooltip */}
      {hoveredZone && (() => {
        const zone = zones.find((z) => z.id === hoveredZone);
        if (!zone) return null;
        const assignment = assignmentMap.get(zone.id);
        const tooltipText = assignment?.gameLabel
          ? `${zone.label}: ${assignment.gameLabel}`
          : zone.label;
        const tx = padding + zone.gridCol * cellWidth + (zone.colSpan * cellWidth) / 2;
        const ty = padding + zone.gridRow * cellHeight - 8;
        const textWidth = tooltipText.length * 6.5 + 16;

        return (
          <g>
            <rect
              x={tx - textWidth / 2}
              y={ty - 18}
              width={textWidth}
              height={22}
              fill="rgba(0,0,0,0.85)"
              rx="4"
            />
            <text
              x={tx}
              y={ty - 7}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="white"
              fontSize="11"
            >
              {tooltipText}
            </text>
          </g>
        );
      })()}
    </svg>
  );
}
