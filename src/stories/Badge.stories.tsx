import type { Meta, StoryObj } from '@storybook/react';
import Badge from '../components/Badge';

const meta: Meta<typeof Badge> = {
  title: 'Elements/Badge',
  component: Badge,
  args: {
    tier: 'gold',
  },
};

export default meta;

type Story = StoryObj<typeof Badge>;

export const Gold: Story = {};

export const Silver: Story = {
  args: { tier: 'silver' },
};

export const Bronze: Story = {
  args: { tier: 'bronze' },
};
