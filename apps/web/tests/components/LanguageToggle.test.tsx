import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppShell } from '@/components/AppShell';

beforeEach(() => {
  localStorage.clear();
});

describe('language switching', () => {
  it('starts in English and switches the whole UI to Spanish', async () => {
    const user = userEvent.setup();
    render(<AppShell />);

    expect(screen.getByText(/Static analysis for JavaScript/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Analyze' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'ES' }));

    await waitFor(() =>
      expect(screen.getByText(/Análisis estático para JavaScript/)).toBeInTheDocument(),
    );
    expect(screen.getByRole('button', { name: 'Analizar' })).toBeInTheDocument();
  });

  it('persists the choice to localStorage', async () => {
    const user = userEvent.setup();
    render(<AppShell />);

    await user.click(screen.getByRole('button', { name: 'ES' }));
    await waitFor(() => expect(localStorage.getItem('vigil-lang')).toBe('es'));
  });

  it('marks the active language with aria-pressed', async () => {
    const user = userEvent.setup();
    render(<AppShell />);

    await user.click(screen.getByRole('button', { name: 'ES' }));
    expect(screen.getByRole('button', { name: 'ES' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute('aria-pressed', 'false');
  });
});
