import { useState } from "react";
import { Button, Card } from "./ui";
import { CreditCard, CheckCircle } from "lucide-react";

interface PaymentModalProps {
  amount: number;
  onSuccess: () => void;
  onClose: () => void;
}

export default function PaymentModal({ amount, onSuccess, onClose }: PaymentModalProps) {
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  const handlePayment = async () => {
    setProcessing(true);
    
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 1800));
    
    setProcessing(false);
    setSuccess(true);
    
    // Auto close after success
    setTimeout(() => {
      onSuccess();
      onClose();
    }, 1200);
  };

  if (success) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
        <Card className="w-full max-w-sm text-center py-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <CheckCircle className="w-9 h-9 text-emerald-400" />
            </div>
          </div>
          <h3 className="text-xl font-bold text-white">Payment Successful!</h3>
          <p className="text-slate-400 mt-1">Your ticket has been confirmed.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <Card className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center mb-3">
            <CreditCard className="w-6 h-6 text-emerald-400" />
          </div>
          <h3 className="text-xl font-bold text-white">Complete Payment</h3>
          <p className="text-slate-400 text-sm mt-1">Secure payment powered by UPI / Card</p>
        </div>

        <div className="bg-slate-950 rounded-xl p-4 mb-6 border border-slate-800">
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Total Amount</span>
            <span className="text-2xl font-bold text-emerald-400">₹{amount}</span>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-between px-4 py-3 rounded-lg border border-slate-700 hover:border-emerald-500/50 cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center text-xs font-bold">UPI</div>
              <span>Google Pay / PhonePe</span>
            </div>
            <div className="text-emerald-400 text-sm">Recommended</div>
          </div>
          
          <div className="flex items-center justify-between px-4 py-3 rounded-lg border border-slate-700 hover:border-emerald-500/50 cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-slate-700 flex items-center justify-center text-xs font-bold">CC</div>
              <span>Credit / Debit Card</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
          <Button onClick={handlePayment} disabled={processing} className="flex-1">
            {processing ? "Processing..." : `Pay ₹${amount}`}
          </Button>
        </div>
      </Card>
    </div>
  );
}
