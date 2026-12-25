import { BRAND, LITHE_LOOP } from '../constants/brand';

describe('brand identity contract', () => {
  it('exposes the selected public identity', () => {
    // Given the centralized brand contract
    // When a consumer reads the public identity
    // Then the approved launch name and category are available
    expect(BRAND.name).toBe('Lithe');
    expect(BRAND.storeName).toBe('Lithe: Daily Capacity Planner');
    expect(BRAND.descriptor).toBe('Daily capacity planner');
  });

  it('keeps the Lithe Loop in its approved order', () => {
    // Given the recurring product workflow
    // When its steps are rendered in product education
    // Then the workflow remains complete and ordered
    expect(LITHE_LOOP.map((step) => step.id)).toEqual([
      'capture',
      'weigh',
      'cut',
      'commit',
      'focus',
      'review',
    ]);
  });
});
