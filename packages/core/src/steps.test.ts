import { describe, expect, it } from 'vitest';
import { cookingTermsIn, stepActions, stepIngredients } from './index';

const ing = (name: string, extra: Partial<{ aliases: string[]; hindi: string }> = {}) => ({ name, ...extra });

describe('stepIngredients', () => {
  const list = [
    ing('Brown rice (raw)'),
    ing('Water'),
    ing('Chicken breast (boneless, skinless)'),
    ing('Cumin seeds (jeera)'),
    ing('Olive oil'),
    ing('Coconut milk'),
    ing('Milk (whole)'),
    ing('Onion'),
    ing('Spring onion'),
    ing('Black beans (cooked)'),
  ];
  const steps = (text: string) => stepIngredients([{ text }], list)[0]!.map((i) => list[i]!.name);

  it('finds ingredients by name, key word and bracketed alternative', () => {
    expect(steps('Simmer the rice in the water, covered.')).toEqual(['Brown rice (raw)', 'Water']);
    expect(steps('Rub the chicken with jeera and half the oil.')).toEqual(['Chicken breast (boneless, skinless)', 'Cumin seeds (jeera)', 'Olive oil']);
  });
  it('lets the most specific name win', () => {
    expect(steps('Stir in the coconut milk.')).toEqual(['Coconut milk']);
    expect(steps('Add the onion.')).toEqual(['Onion']);
    expect(steps('Top with spring onion.')).toEqual(['Spring onion']);
  });
  it('reads plurals like tomatoes and chillies', () => {
    const l = [ing('Tomato'), ing('Green chilli'), ing('Dry red chilli')];
    expect(stepIngredients([{ text: 'Add the tomatoes, green chillies and dry red chillies.' }], l)[0]).toEqual([0, 1, 2]);
  });
  it('skips "while the … cooks" references to earlier steps', () => {
    expect(steps('While the rice cooks, rub the chicken with jeera.')).toEqual(['Chicken breast (boneless, skinless)', 'Cumin seeds (jeera)']);
  });
  it('ignores descriptive words like "cooked"', () => {
    expect(steps('Grill until cooked through.')).toEqual([]);
    expect(steps('Warm the beans.')).toEqual(['Black beans (cooked)']);
  });
});

describe('clear steps', () => {
  it('splits a step into single actions', () => {
    expect(stepActions('Rub the chicken. Grill for approx. 7 min a side until 74 °C. Rest.')).toEqual(['Rub the chicken.', 'Grill for approx. 7 min a side until 74 °C.', 'Rest.']);
    expect(stepActions('Cut into 1.5 cm cubes.')).toEqual(['Cut into 1.5 cm cubes.']);
  });
  it('explains the cooking words a recipe uses', () => {
    expect(cookingTermsIn([{ text: 'Simmer the dal.' }, { text: 'Make a tadka and rest it.' }]).map((t) => t.term)).toEqual(['Simmer', 'Tadka / tempering', 'Rest']);
    expect(cookingTermsIn([{ text: 'Add the rest of the water.' }])).toEqual([]);
  });
});
