import { FormEvent, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const LoginPage = () => {
  const { requestOtp, verifyOtp } = useAuth();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpRequested, setOtpRequested] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleRequestOtp = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      await requestOtp(email);
      setOtpRequested(true);
      setMessage('OTP sent to your email. Please check your inbox.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to request OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      await verifyOtp(email, otp);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to verify OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen px-4 py-10 md:py-16">
      <div className="mx-auto w-full max-w-5xl grid md:grid-cols-2 gap-8 items-center">
        <section className="space-y-4">
          <span className="inline-flex rounded-full bg-teal-100 px-4 py-1 text-sm font-medium text-teal-800">
            Roamana Travel Platform
          </span>
          <h1 className="text-4xl md:text-5xl font-semibold leading-tight">
            Plan, join and chat for your next unforgettable trip.
          </h1>
          <p className="text-slate-600 text-lg">
            One secure account across web and iOS. Discover curated trips, build your own itinerary, and talk
            live with your travel group.
          </p>
        </section>

        <section className="card-surface rounded-3xl p-6 md:p-8">
          <h2 className="text-2xl font-semibold mb-1">Sign in</h2>
          <p className="text-slate-500 mb-6">Use your email to receive a one-time passcode.</p>

          <form className="space-y-4" onSubmit={otpRequested ? handleVerifyOtp : handleRequestOtp}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="you@example.com"
              />
            </div>

            {otpRequested && (
              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-slate-700 mb-1">
                  OTP
                </label>
                <input
                  id="otp"
                  required
                  inputMode="numeric"
                  minLength={6}
                  maxLength={6}
                  value={otp}
                  onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 tracking-widest text-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="123456"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-teal-700 text-white py-3 font-medium transition hover:bg-teal-800 disabled:opacity-60"
            >
              {loading ? 'Please wait...' : otpRequested ? 'Verify and Login' : 'Send OTP'}
            </button>
          </form>

          {message && <p className="mt-4 text-sm text-teal-700">{message}</p>}
          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        </section>
      </div>
    </main>
  );
};
