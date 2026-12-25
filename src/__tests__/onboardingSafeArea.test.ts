import fs from 'node:fs';
import path from 'node:path';

describe('onboarding safe-area layout', () => {
  it('keeps the top actions in normal layout flow', () => {
    const source = fs.readFileSync(
      path.join(process.cwd(), 'src/app/onboarding.tsx'),
      'utf8',
    );

    expect(source).toContain('testID="onboarding-safe-actions"');
    expect(source).not.toContain('absolute top-4 left-4');
    expect(source).not.toContain('absolute top-4 right-4');

    const layoutSource = fs.readFileSync(
      path.join(process.cwd(), 'src/app/_layout.tsx'),
      'utf8',
    );
    expect(layoutSource).toContain('initialMetrics={initialWindowMetrics}');
  });
});
