import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginForm } from './login-form';

const mocks = vi.hoisted(() => ({
  execute: vi.fn(),
  login: vi.fn(),
  setError: vi.fn(),
  clearErrors: vi.fn(),
  ready: true,
  submit: undefined as unknown as (data: {
    email: string;
    password: string;
  }) => Promise<void>,
}));
vi.mock('@/hooks', () => ({ useAuth: () => ({ login: mocks.login }) }));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('react-google-recaptcha-v3', () => ({
  useGoogleReCaptcha: () => ({
    executeRecaptcha: mocks.ready ? mocks.execute : undefined,
  }),
}));
vi.mock('react-hook-form', () => ({
  Controller: () => null,
  useForm: () => ({
    handleSubmit: (callback: typeof mocks.submit) => {
      mocks.submit = callback;
      return () => {};
    },
    setError: mocks.setError,
    clearErrors: mocks.clearErrors,
    formState: { errors: {}, isSubmitting: false },
  }),
}));

const credentials = { email: 'test@example.com', password: 'secret123' };
beforeEach(() => {
  vi.clearAllMocks();
  mocks.ready = true;
});
function render() {
  renderToStaticMarkup(<LoginForm />);
}

describe('login form submission', () => {
  it('logs in without waiting for CAPTCHA while it is disabled', async () => {
    mocks.ready = false;
    mocks.login.mockResolvedValue(undefined);
    render();
    await mocks.submit(credentials);
    expect(mocks.execute).not.toHaveBeenCalled();
    expect(mocks.login).toHaveBeenCalledWith(credentials);
  });
  it('handles login rejection after the auth hook reports it', async () => {
    mocks.login.mockRejectedValue(new Error('invalid credentials'));
    render();
    await expect(mocks.submit(credentials)).resolves.toBeUndefined();
  });
});
