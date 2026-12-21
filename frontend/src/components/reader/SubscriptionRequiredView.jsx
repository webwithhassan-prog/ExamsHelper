import CheckoutModal from '../CheckoutModal';
import { Link } from 'react-router-dom';
import {
  Crown
} from 'lucide-react';

const SubscriptionRequiredView = ({ isCheckoutOpen, setIsCheckoutOpen }) => {
  return (
    <div className="max-w-2xl mx-auto my-12 p-8 rounded-3xl bg-white dark:bg-surface-darkcard border border-slate-200 dark:border-surface-darkborder shadow-xl text-center space-y-6">
      <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center mx-auto">
        <Crown className="w-8 h-8" />
      </div>
      <h2 className="text-2xl font-black text-slate-900 dark:text-white">
        Active Academic Pass Required
      </h2>
      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
        This lesson, its practice questions, cheat sheet and flashcards are part of a pass. You can pay by JazzCash, Easypaisa or Raast. Unit 1 of each course is free to try.
      </p>

      <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          onClick={() => setIsCheckoutOpen(true)}
          className="w-full sm:w-auto px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl shadow-lg transition active:scale-95"
        >
          Unlock Pass (from Rs. 499)
        </button>
        <Link
          to="/explore"
          className="w-full sm:w-auto px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-xl transition"
        >
          Browse Free Previews
        </Link>
      </div>

      <CheckoutModal isOpen={isCheckoutOpen} onClose={() => setIsCheckoutOpen(false)} />
    </div>
  );
};

export default SubscriptionRequiredView;
