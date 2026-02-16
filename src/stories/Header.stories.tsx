import type { Meta, StoryObj } from '@storybook/react';
import Header from '../components/Header';

const meta: Meta<typeof Header> = {
  title: 'Layout/Header',
  component: Header,
  args: {
    onAdd: () => undefined,
  },
};

export default meta;

type Story = StoryObj<typeof Header>;

export const Default: Story = {};
