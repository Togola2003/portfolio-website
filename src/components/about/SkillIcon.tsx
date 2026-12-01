import type { ComponentType, SVGProps } from "react";
import type { Family, ResolvedSkill } from "@/lib/skill-icons";
import {
  IconBadgeCheck,
  IconBolt,
  IconChip,
  IconCode,
  IconCube,
  IconGauge,
  IconLayers,
  IconTable,
  IconWave,
  IconWrench,
} from "@/components/icons";

type IconType = ComponentType<SVGProps<SVGSVGElement> & { label?: string }>;

const FAMILY_ICON: Record<Family, IconType> = {
  cube: IconCube,
  chip: IconChip,
  code: IconCode,
  wave: IconWave,
  gauge: IconGauge,
  badge: IconBadgeCheck,
  wrench: IconWrench,
  bolt: IconBolt,
  table: IconTable,
  layers: IconLayers,
};

/**
 * Logo officiel du logiciel quand il est identifié (Simple Icons, CC0),
 * sinon le pictogramme de sa famille technique. Les marques restent la
 * propriété de leurs détenteurs : elles identifient les outils réellement
 * utilisés, sans suggérer de partenariat.
 */
export function SkillIcon({ skill, size = 26 }: { skill: Pick<ResolvedSkill, "brand" | "family">; size?: number }) {
  if (skill.brand) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill={skill.brand.color} aria-hidden="true">
        <path d={skill.brand.path} />
      </svg>
    );
  }
  const Icon = FAMILY_ICON[skill.family];
  return <Icon className="text-signal" style={{ width: size, height: size }} />;
}
