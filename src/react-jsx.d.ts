/**
 * React component and module declarations
 * Allows importing .jsx files and provides type stubs for modules
 */

declare module '*.jsx' {
  import type { FC } from 'react';
  const Component: FC<any>;
  export default Component;
}

// Component imports with explicit any
declare module '../components/HabitCard' {
  import type { FC } from 'react';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Component: FC<any>;
  export default Component;
}
