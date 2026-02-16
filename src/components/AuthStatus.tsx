import { LogIn, LogOut, UserCircle } from 'lucide-react';
import type { FC } from 'react';
import { useAuth } from '../context/AuthContext';

const AuthStatus: FC = () => {
  const { user, status, isEnabled, signIn, signOut } = useAuth();

  if (!isEnabled || status === 'disabled') {
    return (
      <div className="rounded-xl border border-white/50 bg-white/60 p-4 text-xs text-slate-500 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
        <p className="font-semibold text-slate-700 dark:text-slate-100">Account</p>
        <p className="mt-2">Local mode enabled</p>
        <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-400">Connect Firebase to sync across devices.</p>
      </div>
    );
  }

  if (status === 'authenticated' && user) {
    return (
      <div className="rounded-xl border border-white/50 bg-white/60 p-4 text-xs text-slate-500 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
        <p className="font-semibold text-slate-700 dark:text-slate-100">Account</p>
        <div className="mt-2 flex items-center gap-2 text-slate-600 dark:text-slate-200">
          <UserCircle size={14} />
          <span className="truncate">{user.displayName || user.email || 'Signed in'}</span>
        </div>
        <button
          type="button"
          onClick={() => signOut()}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-800 dark:bg-white dark:text-slate-900"
        >
          <LogOut size={14} />
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-white/50 bg-white/60 p-4 text-xs text-slate-500 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
      <p className="font-semibold text-slate-700 dark:text-slate-100">Account</p>
      <p className="mt-2">Sign in to sync habits</p>
      <button
        type="button"
        onClick={() => signIn()}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-800 dark:bg-white dark:text-slate-900"
      >
        <LogIn size={14} />
        Sign in with Google
      </button>
    </div>
  );
};

export default AuthStatus;
