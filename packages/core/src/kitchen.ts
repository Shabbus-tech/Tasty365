import type { EquipmentNeed, Recipe } from './recipe';
import type { KitchenEquipment } from './vocabulary';

export const EQUIPMENT_NEED_LABELS: Record<EquipmentNeed, string> = {
  stove: 'Stove',
  oven: 'Oven',
  air_fryer: 'Air fryer',
  pressure_cooker: 'Pressure cooker',
  mixer_grinder: 'Mixer / blender',
  microwave: 'Microwave',
};

/** A picture for each piece of equipment, shown in cooking mode next to the steps that use it. */
export const EQUIPMENT_NEED_EMOJI: Record<EquipmentNeed, string> = {
  stove: '🔥',
  oven: '♨️',
  air_fryer: '💨',
  pressure_cooker: '🍲',
  mixer_grinder: '🌀',
  microwave: '📟',
};

const SATISFIED_BY: Record<EquipmentNeed, readonly KitchenEquipment[]> = {
  stove: ['gas_stove', 'induction'],
  oven: ['oven'],
  air_fryer: ['air_fryer'],
  pressure_cooker: ['pressure_cooker'],
  mixer_grinder: ['mixer_grinder'],
  microwave: ['microwave'],
};

/**
 * Essential equipment the user hasn't listed. Empty when the user skipped the equipment
 * question (we don't assume they lack everything).
 */
export function missingEquipment(recipe: Pick<Recipe, 'equipment'>, owned: readonly KitchenEquipment[]): EquipmentNeed[] {
  if (owned.length === 0) return [];
  return recipe.equipment.essential.filter((n) => !SATISFIED_BY[n].some((e) => owned.includes(e)));
}
