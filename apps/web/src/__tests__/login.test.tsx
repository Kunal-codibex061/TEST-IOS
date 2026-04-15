import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LoginPage } from '../pages/LoginPage';

const requestOtp = vi.fn().mockResolvedValue(undefined);
const verifyOtp = vi.fn().mockResolvedValue(undefined);

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    requestOtp,
    verifyOtp
  })
}));

describe('LoginPage', () => {
  it('submits email to request otp', async () => {
    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'demo@roamana.com' }
    });

    fireEvent.click(screen.getByRole('button', { name: /send otp/i }));

    expect(requestOtp).toHaveBeenCalledWith('demo@roamana.com');
  });
});
