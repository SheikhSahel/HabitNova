import type { Meta, StoryObj } from '@storybook/react';
import ProgressRing from '../components/ProgressRing';

const meta: Meta<typeof ProgressRing> = {
  title: 'Charts/ProgressRing',
  component: ProgressRing,
  args: {
    progress: 65,
  },
};

export default meta;

type Story = StoryObj<typeof ProgressRing>;

export const Default: Story = {};

export const Empty: Story = {
  args: { progress: 0 },
};

export const Full: Story = {
  args: { progress: 100 },
};
